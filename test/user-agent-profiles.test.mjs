import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

test("the Chrome 159 fixed profile survives settings round trips without changing the random pool", async () => {
  const stored = {
    userAgentMode: "fixed",
    fixedUserAgentId: "chrome-159-win",
    userAgentPoolIds: ["chrome-win"]
  };
  const context = vm.createContext({
    chrome: {
      storage: {
        local: {
          get(defaults, callback) { callback({ ...defaults, ...stored }); },
          set(values, callback) { Object.assign(stored, values); callback(); }
        }
      }
    }
  });
  vm.runInContext(readFileSync(new URL("../src/shared.js", import.meta.url), "utf8"), context);
  const shared = context.AmbigidShared;
  const settings = await shared.getSettings();
  assert.equal(settings.fixedUserAgentId, "chrome-159-win");
  assert.match(shared.getUserAgentProfileById(settings.fixedUserAgentId).value, /Chrome\/159\.0\.0\.0/);
  assert.equal(shared.FIXED_USER_AGENT_PROFILES[0].id, "chrome-159-win");
  assert.equal(shared.USER_AGENT_PROFILES.some((profile) => profile.id === "chrome-159-win"), false);
  assert.equal(shared.getUserAgentProfileById("chrome-win").value.includes("Chrome/138.0.0.0"), true);
  await shared.saveSettings(settings);
  assert.equal((await shared.getSettings()).fixedUserAgentId, "chrome-159-win");
  assert.deepEqual(Array.from(stored.userAgentPoolIds), ["chrome-win"]);
});

test("custom fixed agents survive settings round trips and reject invalid lists", async () => {
  const first = "Mozilla/5.0 CustomBrowser/1.0";
  const second = "Mozilla/5.0 CustomBrowser/2.0";
  const stored = {
    userAgentMode: "fixed",
    fixedUserAgentId: `custom:${second}`,
    userAgentCustomProfiles: [first, second]
  };
  const context = vm.createContext({
    chrome: { storage: { local: {
      get(defaults, callback) { callback({ ...defaults, ...stored }); },
      set(values, callback) { Object.assign(stored, values); callback(); }
    } } }
  });
  vm.runInContext(readFileSync(new URL("../src/shared.js", import.meta.url), "utf8"), context);
  const shared = context.AmbigidShared;
  const settings = await shared.getSettings();
  assert.equal(settings.fixedUserAgentId, `custom:${second}`);
  assert.equal(shared.getUserAgentProfileById(settings.fixedUserAgentId, settings.userAgentCustomProfiles).value, second);
  await shared.saveSettings(settings);
  assert.equal((await shared.getSettings()).fixedUserAgentId, `custom:${second}`);
  stored.userAgentCustomProfiles = [first, second, "Mozilla/5.0 AddedElsewhere/3.0"];
  await shared.saveSettings(settings);
  assert.equal(stored.userAgentCustomProfiles.length, 3);
  assert.deepEqual(Array.from(shared.parseCustomUserAgentList(` ${first} \n${second}`)), [first, second]);
  assert.throws(() => shared.parseCustomUserAgentList(`${first}\n${first}`), /duplicates/);
  assert.throws(() => shared.parseCustomUserAgentList("invalid\u0001agent"), /printable ASCII/);
  assert.throws(() => shared.parseCustomUserAgentList("x".repeat(1025)), /1024/);
  assert.equal(shared.USER_AGENT_PROFILES.some((profile) => profile.value === first), false);
});

function createUserAgentBackground() {
  const stored = { userAgentMode: "off", firewallEnabled: false };
  const rules = new Map();
  let blockedUpdate;
  let blockNextUserAgentRule = false;
  const listener = () => ({ addListener() {}, removeListener() {} });
  const api = {
    runtime: { getManifest: () => ({ manifest_version: 3 }), onMessage: listener() },
    storage: {
      local: {
        get(defaults, callback) { callback({ ...defaults, ...stored }); },
        set(values, callback) { Object.assign(stored, values); callback?.(); }
      },
      onChanged: listener()
    },
    tabs: {
      query(_query, callback) { callback([{ id: 7, url: "https://local.test/" }]); },
      onUpdated: listener(), onActivated: listener(), onRemoved: listener()
    },
    declarativeNetRequest: {
      getDynamicRules(callback) { callback([]); },
      updateDynamicRules(_update, callback) { callback(); },
      getSessionRules(callback) { callback(Array.from(rules.values())); },
      updateSessionRules(update, callback) {
        const apply = () => {
          update.removeRuleIds?.forEach((id) => rules.delete(id));
          update.addRules?.forEach((rule) => rules.set(rule.id, rule));
          callback();
        };
        if (blockNextUserAgentRule && update.addRules?.some((rule) =>
          rule.action.requestHeaders?.some((header) => header.header === "user-agent")
        )) {
          blockNextUserAgentRule = false;
          blockedUpdate = apply;
          return;
        }
        apply();
      }
    }
  };
  const context = vm.createContext({ chrome: api, console, URL, setTimeout, clearTimeout });
  const source = (name) => readFileSync(new URL(`../src/${name}`, import.meta.url), "utf8");
  context.importScripts = (...paths) => paths.forEach((name) => vm.runInContext(source(name), context));
  const background = source("background.js");
  const startupIndex = background.lastIndexOf("\nrefreshUserAgentConfigFromSettings();");
  assert.notEqual(startupIndex, -1);
  vm.runInContext(background.slice(0, startupIndex), context);
  return {
    context, stored, rules,
    blockNextRule() { blockNextUserAgentRule = true; },
    hasBlockedUpdate() { return Boolean(blockedUpdate); },
    releaseUpdate() { const release = blockedUpdate; blockedUpdate = null; release(); },
    run(code) { return vm.runInContext(code, context); }
  };
}

test("switching away from random waits for in-flight rules and clears stale agent metadata", async () => {
  const background = createUserAgentBackground();
  background.stored.userAgentMode = "random";
  await background.run("refreshUserAgentConfigFromSettings()");
  background.blockNextRule();
  background.run('onDnrBeforeNavigate({ tabId: 7, frameId: 0, url: "https://local.test/" })');
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(background.hasBlockedUpdate(), true);
  background.stored.userAgentMode = "off";
  const refresh = background.run("refreshUserAgentConfigFromSettings()");
  background.releaseUpdate();
  await refresh;
  assert.equal(Array.from(background.rules.values()).some((rule) =>
    rule.action.requestHeaders?.some((header) => header.header === "user-agent")
  ), false);
  const result = background.run(`(() => {
    tabLastUserAgentProfile.set(7, { value: "stale-random", mode: "random", label: "old" });
    return getBrowserAgentMetadataForMessage({ tab: { id: 7, url: "https://local.test/" } }, "", null, "native-agent");
  })()`);
  assert.equal(result.value, "native-agent");
  assert.equal(result.mode, "off");
});

test("fixed and custom modes use their configured values without reporting rotation", async () => {
  const background = createUserAgentBackground();
  const custom = "Mozilla/5.0 LocalBrowser/1.0";
  background.stored.userAgentMode = "fixed";
  background.stored.userAgentCustomProfiles = [custom];
  background.stored.fixedUserAgentId = `custom:${custom}`;
  await background.run("refreshUserAgentConfigFromSettings()");
  const agentRules = Array.from(background.rules.values()).flatMap((rule) => rule.action.requestHeaders || [])
    .filter((header) => header.header === "user-agent");
  assert.equal(agentRules.length, 1);
  assert.equal(agentRules[0].value, custom);
  assert.doesNotMatch(background.stored.userAgentRuntimeStatus, /rotat/i);
  background.stored.userAgentMode = "custom";
  background.stored.customUserAgent = "Mozilla/5.0 AnotherBrowser/2.0";
  await background.run("refreshUserAgentConfigFromSettings()");
  const meta = background.run('getBrowserAgentMetadataForMessage({ tab: { id: 7, url: "https://local.test/" } }, "", null, "native-agent")');
  assert.equal(meta.value, "Mozilla/5.0 AnotherBrowser/2.0");
  assert.equal(meta.mode, "custom");
  assert.doesNotMatch(background.stored.userAgentRuntimeStatus, /rotat/i);
});
