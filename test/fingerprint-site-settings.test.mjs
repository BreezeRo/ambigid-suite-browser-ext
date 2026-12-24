import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

class Element {
  constructor() {
    this.children = [];
    this.value = "";
    this.textContent = "";
    this.disabled = false;
    this.listeners = {};
  }
  append(...children) { this.children.push(...children); }
  appendChild(child) { this.children.push(child); }
  replaceChildren(...children) { this.children = children; }
  setAttribute() {}
  addEventListener(type, handler) { this.listeners[type] = handler; }
  click() { this.listeners.click?.(); }
}

function createSettingsPage() {
  const elements = new Map();
  const site = { site: "https://example.com", profile: "balanced", expiresAt: null };
  let listError = false;
  const document = {
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, new Element());
      return elements.get(id);
    },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    createElement() { return new Element(); }
  };
  const chrome = {
    storage: {},
    runtime: {
      sendMessage(message, callback) {
        if (message.type === "LIST_FINGERPRINT_SITE_PROFILES") {
          callback(listError ? { ok: false, error: "Unavailable" } : { ok: true, sites: [{ ...site }] });
          return;
        }
        if (message.type === "SET_FINGERPRINT_SITE_PROFILE") {
          if (message.action === "profile") site.profile = message.profile;
          if (message.action === "relax") site.expiresAt = Date.now() + 600000;
          if (message.action === "resume") site.expiresAt = null;
          callback({ ok: true, ...site });
        }
      }
    }
  };
  const context = vm.createContext({ document, chrome, console, URL, setTimeout, clearTimeout });
  const source = readFileSync(new URL("../src/options.js", import.meta.url), "utf8");
  const end = source.indexOf('\ndocument.getElementById("saveBtn").addEventListener');
  assert.notEqual(end, -1);
  vm.runInContext(source.slice(0, end), context);
  return {
    element: (id) => document.getElementById(id),
    run: (code) => vm.runInContext(code, context),
    failList() { listError = true; }
  };
}

test("settings lists profiles and saves, relaxes, and resumes the selected site", async () => {
  const page = createSettingsPage();
  await page.run("refreshFingerprintSiteProfiles()");
  const list = page.element("fingerprintSiteProfileList");
  assert.equal(list.children[0].children[0].children[0].textContent, "https://example.com");
  list.children[0].children[1].click();
  assert.equal(page.element("fingerprintSiteProfile").value, "balanced");
  page.element("fingerprintSiteProfile").value = "maximum";
  await page.run('changeFingerprintSiteProfile("profile")');
  assert.match(list.children[0].children[0].children[1].textContent, /Maximum/);
  await page.run('changeFingerprintSiteProfile("relax")');
  assert.match(list.children[0].children[0].children[1].textContent, /Relaxed until/);
  await page.run('changeFingerprintSiteProfile("resume")');
  assert.doesNotMatch(list.children[0].children[0].children[1].textContent, /Relaxed until/);
});

test("settings disables profile controls and reports list failures", async () => {
  const page = createSettingsPage();
  page.failList();
  await page.run("refreshFingerprintSiteProfiles()");
  assert.equal(page.element("fingerprintSiteUrl").disabled, true);
  assert.equal(page.element("fingerprintSiteProfileStatus").textContent, "Unavailable");
});
