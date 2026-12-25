import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readFile as readFileAsync } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const constants = await readFileAsync(new URL("../src/constants.js", import.meta.url), "utf8");
const content = await readFileAsync(new URL("../src/content.js", import.meta.url), "utf8");
const address = "0x" + "a".repeat(40);
const warning = "Public Note: There are reports that funds were maliciously diverted to this account by the MultiSig Blackhat Exploiters.";

function createPage({
  hostname = "etherscan.io",
  pathname = `/address/${address}`,
  text = warning,
  enabled = true,
  contentwallEnabled = false,
  contentwallBlockStrings = [],
  responses = [{ ok: true }]
} = {}) {
  const messages = [];
  const errors = [];
  const runtime = {
    onMessage: { addListener() {} },
    sendMessage(message, callback) {
      messages.push(message);
      callback(responses.shift());
    }
  };
  const context = vm.createContext({
    chrome: {
      runtime,
      storage: {
        local: {
          get(defaults, callback) {
            callback({
              ...defaults,
              cryptoTrackMaliciousEthereumAddresses: enabled,
              contentwallEnabled,
              contentwallBlockStrings
            });
          }
        },
        onChanged: { addListener() {} }
      }
    },
    location: { protocol: "https:", hostname, pathname, href: `https://${hostname}${pathname}` },
    document: {
      readyState: "loading",
      body: { innerText: text },
      documentElement: {},
      addEventListener() {}
    },
    MutationObserver: class { observe() {} },
    console: { error(...args) { errors.push(args); } },
    setTimeout,
    clearTimeout
  });
  vm.runInContext(constants, context);
  vm.runInContext(content, context);
  return {
    messages,
    errors,
    async scan() {
      await vm.runInContext("runContentwallScan()", context);
      await new Promise((resolve) => setImmediate(resolve));
    }
  };
}

test("reports the Etherscan public note once, including a case-insensitive match", async () => {
  const page = createPage({ text: warning.replace("There are", "there are") });
  await page.scan();
  await page.scan();
  assert.equal(page.messages.length, 1);
  assert.equal(page.messages[0].type, "CRYPTO_ETHERSCAN_REPORT");
  assert.equal(page.messages[0].payload.address, address);
  assert.equal(page.messages[0].payload.note, warning.slice(warning.indexOf("There are")).replace("There are", "there are"));
});

test("ignores disabled tracking, other hosts, invalid addresses and pages without the warning", async () => {
  for (const options of [
    { enabled: false },
    { hostname: "example.com" },
    { pathname: "/address/not-an-address" },
    { text: "Public Note: No reports found." }
  ]) {
    const page = createPage(options);
    await page.scan();
    assert.equal(page.messages.length, 0);
  }
});

test("retries on a later scan after the background rejects a report", async () => {
  const page = createPage({ responses: [{ ok: false, error: "Storage unavailable" }, { ok: true }] });
  await page.scan();
  await page.scan();
  await page.scan();
  assert.equal(page.messages.length, 2);
  assert.equal(page.errors.length, 1);
});

test("excludes Etherscan hosts from Contentwall while preserving Etherscan reporting", async () => {
  for (const hostname of ["etherscan.io", "www.etherscan.io", "subdomain.etherscan.io"]) {
    const page = createPage({
      hostname,
      text: "blocked-token",
      contentwallEnabled: true,
      contentwallBlockStrings: ["blocked-token"]
    });
    await page.scan();
    assert.equal(page.messages.some((message) => message.type === "CONTENTWALL_PAGE_MATCH"), false);
  }

  const trackedPage = createPage({
    hostname: "etherscan.io",
    text: `${warning} blocked-token`,
    contentwallEnabled: true,
    contentwallBlockStrings: ["blocked-token"]
  });
  await trackedPage.scan();
  assert.deepEqual(trackedPage.messages.map((message) => message.type), ["CRYPTO_ETHERSCAN_REPORT"]);

  const otherSite = createPage({
    hostname: "example.com",
    text: "blocked-token",
    contentwallEnabled: true,
    contentwallBlockStrings: ["blocked-token"]
  });
  await otherSite.scan();
  assert.equal(otherSite.messages[0].type, "CONTENTWALL_PAGE_MATCH");
});

test("Chromium and Firefox background scripts accept and store an Etherscan report", async () => {
  for (const browser of ["chrome", "firefox"]) {
    let messageListener;
    let ready = false;
    const stored = { cryptoTrackMaliciousEthereumAddresses: true };
    const runtime = {
      getManifest: () => ({ manifest_version: browser === "chrome" ? 3 : 2 }),
      onMessage: { addListener(listener) { messageListener = listener; } }
    };
    const api = {
      runtime,
      storage: {
        local: {
          get(defaults, callback) {
            if (ready) callback({ ...defaults, ...stored });
          },
          set(values, callback) {
            Object.assign(stored, values);
            callback?.();
          }
        },
        onChanged: { addListener() {} }
      }
    };
    const context = vm.createContext({
      chrome: api,
      ...(browser === "firefox" ? { browser: api } : {}),
      console, URL, setTimeout, clearTimeout
    });
    const load = (path) => vm.runInContext(readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8"), context, { filename: path });
    const manifest = JSON.parse(readFileSync(new URL(`../manifest.${browser}.json`, import.meta.url), "utf8"));
    if (browser === "chrome") {
      context.importScripts = (...paths) => paths.forEach(load);
      assert.equal(manifest.background.service_worker, "src/background.js");
      load("background.js");
    } else {
      for (const path of manifest.background.scripts) {
        assert.ok(path.startsWith("src/"));
        load(path.slice(4));
      }
    }
    assert.equal(typeof messageListener, "function");
    ready = true;
    const result = await new Promise((resolve) => {
      messageListener({
        type: "CRYPTO_ETHERSCAN_REPORT",
        payload: { address, note: warning, url: `https://etherscan.io/address/${address}` }
      }, {}, resolve);
    });
    assert.equal(result.ok, true);
    assert.equal(stored.cryptoMaliciousEthereumAddressReports[address].note, warning);
  }
});
