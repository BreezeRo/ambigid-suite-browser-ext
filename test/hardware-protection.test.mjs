import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source = (name) => readFileSync(new URL(`../src/${name}`, import.meta.url), "utf8");

function createBackground(initial = {}, manifestVersion = 3) {
  let ready = false;
  let onChanged;
  let failRegistration = false;
  let failUpdate = false;
  let failAlarm = false;
  let alarm;
  let onMessage;
  let onAlarm;
  const stored = { ...initial };
  const scripts = new Map();
  const errors = [];
  const runtime = {
    getManifest: () => ({ manifest_version: manifestVersion }),
    getURL: (path) => `chrome-extension://test/${path}`,
    onMessage: { addListener(listener) { onMessage = listener; } }
  };
  const api = {
    runtime,
    alarms: {
      onAlarm: { addListener(listener) { onAlarm = listener; } },
      async create(name, info) {
        if (failAlarm) {
          throw new Error("Alarm failed");
        }
        alarm = { name, ...info };
      },
      async clear(name) {
        if (alarm?.name === name) alarm = undefined;
      }
    },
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
      onChanged: { addListener(listener) { onChanged = listener; } }
    },
    scripting: {
      getRegisteredContentScripts({ ids }, callback) {
        callback(ids.flatMap((id) => scripts.has(id) ? [scripts.get(id)] : []));
      },
      registerContentScripts(definitions, callback) {
        if (failRegistration) {
          runtime.lastError = { message: "Registration failed" };
          callback();
          delete runtime.lastError;
          return;
        }
        definitions.forEach((definition) => scripts.set(definition.id, definition));
        callback();
      },
      updateContentScripts(definitions, callback) {
        if (failUpdate) {
          runtime.lastError = { message: "Update failed" };
          callback();
          delete runtime.lastError;
          return;
        }
        definitions.forEach((definition) => {
          scripts.set(definition.id, { ...scripts.get(definition.id), ...definition });
        });
        callback();
      },
      unregisterContentScripts({ ids }, callback) {
        ids.forEach((id) => scripts.delete(id));
        callback();
      }
    }
  };
  const context = vm.createContext({
    chrome: api,
    console: { ...console, error(...args) { errors.push(args); } },
    URL, setTimeout, clearTimeout
  });
  context.importScripts = (...paths) => {
    paths.forEach((name) => vm.runInContext(source(name), context, { filename: name }));
  };
  const backgroundSource = source("background.js");
  const startupIndex = backgroundSource.lastIndexOf("\nrefreshUserAgentConfigFromSettings();");
  assert.notEqual(startupIndex, -1);
  vm.runInContext(backgroundSource.slice(0, startupIndex), context, { filename: "background.js" });
  ready = true;
  return {
    stored,
    scripts,
    errors,
    context,
    failRegistration() { failRegistration = true; },
    failUpdate() { failUpdate = true; },
    failAlarm() { failAlarm = true; },
    getAlarm() { return alarm; },
    sendMessage(message, senderUrl = "chrome-extension://test/src/popup.html") {
      return new Promise((resolve) => onMessage(message, { url: senderUrl }, resolve));
    },
    async fireAlarm() {
      onAlarm({ name: "fingerprint-site-override-expiry" });
      await vm.runInContext("siteProfileWork", context);
    },
    async setProfile(url, action, profile = "inherit") {
      return vm.runInContext(`queueSiteProfileWork(() => updateFingerprintSiteProfile(${JSON.stringify(url)}, ${JSON.stringify(action)}, ${JSON.stringify(profile)}))`, context);
    },
    async sync() {
      vm.runInContext("scheduleHardwareProtectionSync()", context);
      await vm.runInContext("hardwareProtectionSync", context);
    },
    async setEnabled(enabled) {
      stored.hardwareConcurrencyProtection = enabled;
      onChanged({ hardwareConcurrencyProtection: { newValue: enabled } }, "local");
      await vm.runInContext("hardwareProtectionSync", context);
    },
    async setDeviceMemoryEnabled(enabled) {
      stored.deviceMemoryProtection = enabled;
      onChanged({ deviceMemoryProtection: { newValue: enabled } }, "local");
      await vm.runInContext("deviceMemoryProtectionSync", context);
    },
    async setWebglRendererEnabled(enabled) {
      stored.webglRendererProtection = enabled;
      onChanged({ webglRendererProtection: { newValue: enabled } }, "local");
      await vm.runInContext("webglRendererProtectionSync", context);
    },
    async setWebglRendererMode(mode) {
      stored.webglRendererProtectionMode = mode;
      onChanged({ webglRendererProtectionMode: { newValue: mode } }, "local");
      await vm.runInContext("webglRendererProtectionSync", context);
    },
    async setWebglPixelEnabled(enabled) {
      stored.webglPixelProtection = enabled;
      onChanged({ webglPixelProtection: { newValue: enabled } }, "local");
      await vm.runInContext("webglPixelProtectionSync", context);
    },
    async setFontEnabled(enabled) {
      stored.fontProtection = enabled;
      onChanged({ fontProtection: { newValue: enabled } }, "local");
      await vm.runInContext("fontProtectionSync", context);
    },
    async setMouseEnabled(enabled) {
      stored.mouseMovementProtection = enabled;
      onChanged({ mouseMovementProtection: { newValue: enabled } }, "local");
      await vm.runInContext("mouseMovementProtectionSync", context);
    }
  };
}

test("mouse movement defaults on and site compatibility and global settings control registration", async () => {
  const background = createBackground();
  await background.setProfile("https://example.com", "profile", "compatibility");
  let definition = background.scripts.get("ambigid-mouse-movement");
  assert.equal(definition.world, "MAIN");
  assert.equal(definition.runAt, "document_start");
  assert.equal(definition.allFrames, true);
  assert.equal(definition.persistAcrossSessions, true);
  assert.deepEqual(Array.from(definition.matches), ["<all_urls>"]);
  assert.deepEqual(Array.from(definition.excludeMatches), ["https://example.com/*"]);
  assert.match(background.stored.mouseMovementProtectionStatus, /enabled/i);

  await background.setProfile("https://example.com", "profile", "balanced");
  definition = background.scripts.get("ambigid-mouse-movement");
  assert.deepEqual(Array.from(definition.excludeMatches), []);
  await background.setProfile("https://example.com", "relax");
  assert.deepEqual(Array.from(background.scripts.get("ambigid-mouse-movement").excludeMatches), ["https://example.com/*"]);
  await background.setProfile("https://example.com", "resume");
  assert.deepEqual(Array.from(background.scripts.get("ambigid-mouse-movement").excludeMatches), []);
  await background.setProfile("https://example.com", "profile", "inherit");
  await background.setMouseEnabled(false);
  assert.equal(background.scripts.has("ambigid-mouse-movement"), false);
  await background.setProfile("https://example.com", "profile", "maximum");
  assert.deepEqual(Array.from(background.scripts.get("ambigid-mouse-movement").matches), ["https://example.com/*"]);
});

test("mouse movement protection stops trusted mouse movement but not other input", () => {
  const listeners = new Map();
  const context = vm.createContext({
    window: { addEventListener(type, handler, capture) { assert.equal(capture, true); listeners.set(type, handler); } }
  });
  vm.runInContext(source("mouse-movement-protection.js"), context);
  for (const [type, pointerType, isTrusted, expected] of [
    ["mousemove", undefined, true, true],
    ["pointermove", "mouse", true, true],
    ["pointerrawupdate", "mouse", true, true],
    ["pointermove", "touch", true, false],
    ["pointermove", "pen", true, false],
    ["mousemove", undefined, false, false]
  ]) {
    let stopped = false;
    listeners.get(type)({ type, pointerType, isTrusted, stopImmediatePropagation() { stopped = true; } });
    assert.equal(stopped, expected, `${type} ${pointerType} ${isTrusted}`);
  }
  assert.equal(listeners.has("click"), false);
});

test("site profiles scope each fingerprint protection and preserve global defaults", async () => {
  const background = createBackground({ hardwareConcurrencyProtection: true, fontProtection: true });
  await background.setProfile("https://example.com:8443/path", "profile", "balanced");
  assert.deepEqual(Array.from(background.scripts.get("ambigid-hardware-concurrency").matches), ["<all_urls>"]);
  assert.deepEqual(Array.from(background.scripts.get("ambigid-device-memory").matches), ["https://example.com/*"]);
  assert.deepEqual(Array.from(background.scripts.get("ambigid-webgl-renderer").matches), ["https://example.com/*"]);
  assert.equal(background.scripts.has("ambigid-webgl-pixels"), false);
  assert.deepEqual(Array.from(background.scripts.get("ambigid-system-fonts").excludeMatches), ["https://example.com/*"]);

  await background.setProfile("https://example.com/", "profile", "maximum");
  assert.deepEqual(Array.from(background.scripts.get("ambigid-webgl-pixels").matches), ["https://example.com/*"]);
  assert.deepEqual(Array.from(background.scripts.get("ambigid-system-fonts").excludeMatches), []);

  await background.setProfile("https://example.com/", "profile", "inherit");
  assert.equal(background.scripts.has("ambigid-device-memory"), false);
  assert.equal(background.scripts.has("ambigid-webgl-renderer"), false);
  assert.equal(background.scripts.has("ambigid-webgl-pixels"), false);
  assert.deepEqual(Array.from(background.scripts.get("ambigid-system-fonts").matches), ["<all_urls>"]);
});

test("temporary compatibility restores the saved profile on expiry", async () => {
  const background = createBackground({ hardwareConcurrencyProtection: true });
  await background.setProfile("https://example.com", "profile", "maximum");
  const result = await background.setProfile("https://example.com", "relax");
  assert.ok(result.expiresAt > Date.now());
  assert.equal(background.getAlarm().when, result.expiresAt);
  assert.deepEqual(Array.from(background.scripts.get("ambigid-hardware-concurrency").excludeMatches), ["https://example.com/*"]);
  assert.equal(background.scripts.has("ambigid-webgl-pixels"), false);
  background.stored.fingerprintSiteOverrides["https://example.com"] = Date.now() - 1;
  await background.fireAlarm();
  assert.equal(background.getAlarm(), undefined);
  assert.equal(background.stored.fingerprintSiteProfiles["https://example.com"], "maximum");
  assert.deepEqual(Array.from(background.scripts.get("ambigid-hardware-concurrency").excludeMatches), []);
  assert.deepEqual(Array.from(background.scripts.get("ambigid-webgl-pixels").matches), ["https://example.com/*"]);
});

test("profile messages are restricted to extension pages and settings lists saved and temporary profiles", async () => {
  const background = createBackground();
  const forbidden = await background.sendMessage(
    { type: "SET_FINGERPRINT_SITE_PROFILE", url: "https://example.com", action: "profile", profile: "maximum" },
    "https://example.com/"
  );
  assert.equal(forbidden.ok, false);
  const saved = await background.sendMessage({
    type: "SET_FINGERPRINT_SITE_PROFILE", url: "https://example.com", action: "profile", profile: "balanced"
  });
  assert.equal(saved.ok, true);
  const loaded = await background.sendMessage({ type: "GET_FINGERPRINT_SITE_PROFILE", url: "https://example.com" });
  assert.equal(loaded.profile, "balanced");
  assert.equal(loaded.expiresAt, null);
  const settingsPage = "chrome-extension://test/src/options.html#fingerprint";
  const relaxed = await background.sendMessage({
    type: "SET_FINGERPRINT_SITE_PROFILE", url: "https://other.example", action: "relax"
  }, settingsPage);
  assert.equal(relaxed.ok, true);
  const list = await background.sendMessage({ type: "LIST_FINGERPRINT_SITE_PROFILES" }, settingsPage);
  assert.equal(list.ok, true);
  assert.equal(list.sites.length, 2);
  assert.equal(list.sites[0].site, "https://example.com");
  assert.equal(list.sites[0].profile, "balanced");
  assert.equal(list.sites[1].profile, "inherit");
  assert.equal(list.sites[1].expiresAt, relaxed.expiresAt);
  const denied = await background.sendMessage({ type: "LIST_FINGERPRINT_SITE_PROFILES" }, "https://example.com/");
  assert.equal(denied.ok, false);
});

test("Firefox reports fingerprint site profiles as unavailable", async () => {
  const background = createBackground({}, 2);
  const result = await background.sendMessage({ type: "GET_FINGERPRINT_SITE_PROFILE", url: "https://example.com" });
  assert.equal(result.ok, false);
  assert.match(result.error, /Chromium/);
});

test("multiple overrides retain the earliest timer and resume independently", async () => {
  const background = createBackground();
  await background.setProfile("https://example.com", "profile", "maximum");
  await background.setProfile("http://example.com", "profile", "balanced");
  const first = await background.setProfile("https://example.com", "relax");
  const second = await background.setProfile("http://example.com", "relax");
  assert.equal(background.getAlarm().when, first.expiresAt);
  await background.setProfile("https://example.com", "resume");
  assert.equal(background.getAlarm().when, second.expiresAt);
  assert.deepEqual(Array.from(background.scripts.get("ambigid-webgl-pixels").matches), ["https://example.com/*"]);
  assert.equal(background.stored.fingerprintSiteProfiles["http://example.com"], "balanced");
});

test("failed timers or registrations are reported instead of claiming profile success", async () => {
  const alarmFailure = createBackground();
  alarmFailure.failAlarm();
  await assert.rejects(alarmFailure.setProfile("https://example.com", "relax"), /Alarm failed/);
  assert.equal(alarmFailure.stored.fingerprintSiteOverrides, undefined);
  const registrationFailure = createBackground();
  registrationFailure.failRegistration();
  await assert.rejects(registrationFailure.setProfile("https://example.com", "profile", "maximum"), /Registration failed/);
  await assert.rejects(registrationFailure.setProfile("file:///example", "profile", "maximum"), /HTTP or HTTPS/);
});

test("hardware concurrency override reports 8 while preserving native receiver checks", () => {
  const context = vm.createContext({ console });
  vm.runInContext(`
    class Navigator {
      get hardwareConcurrency() {
        if (!(this instanceof Navigator)) throw new TypeError("Illegal invocation");
        return 16;
      }
      get deviceMemory() { return 4; }
    }
    globalThis.Navigator = Navigator;
    globalThis.navigator = new Navigator();
  `, context);

  assert.equal(vm.runInContext("navigator.hardwareConcurrency", context), 16);
  vm.runInContext(source("hardware-protection.js"), context);
  assert.equal(vm.runInContext("navigator.hardwareConcurrency", context), 8);
  assert.equal(vm.runInContext("navigator.deviceMemory", context), 4);
  assert.equal(vm.runInContext(`
    (() => {
      try {
        Object.getOwnPropertyDescriptor(Navigator.prototype, "hardwareConcurrency").get.call({});
        return false;
      } catch (error) {
        return error instanceof TypeError;
      }
    })()
  `, context), true);
});

test("registers on enable and unregisters on disable, ignoring legacy fingerprint settings", async () => {
  const background = createBackground({
    fingerprintProtectionEnabled: true,
    fingerprintSpoofHardware: true,
    forceDoNotTrackRequest: true
  });
  await background.sync();
  assert.equal(background.scripts.has("ambigid-hardware-concurrency"), false);
  assert.match(background.stored.hardwareProtectionStatus, /off/i);

  await background.setEnabled(true);
  const definition = background.scripts.get("ambigid-hardware-concurrency");
  assert.equal(definition.world, "MAIN");
  assert.equal(definition.runAt, "document_start");
  assert.equal(definition.allFrames, true);
  assert.equal(definition.persistAcrossSessions, true);
  assert.equal(definition.js[0], "src/hardware-protection.js");
  assert.match(background.stored.hardwareProtectionStatus, /enabled/i);

  await background.setEnabled(false);
  assert.equal(background.scripts.has("ambigid-hardware-concurrency"), false);
  assert.match(background.stored.hardwareProtectionStatus, /off/i);

  const settings = await background.context.AmbigidShared.getSettings();
  assert.equal(settings.forceDoNotTrackRequest, true);
  assert.equal("fingerprintSpoofHardware" in settings, false);
  assert.equal("hardwareConcurrencyProtection" in settings, false);
});

test("registration failures are reported rather than shown as enabled", async () => {
  const background = createBackground();
  background.failRegistration();
  await background.setEnabled(true);
  assert.match(background.stored.hardwareProtectionStatus, /failed.*Registration failed/i);
  assert.equal(background.scripts.has("ambigid-hardware-concurrency"), false);
  assert.ok(background.errors.length >= 1);
});

test("device memory override preserves receiver checks and leaves hardware concurrency unchanged", () => {
  const context = vm.createContext({ console });
  vm.runInContext(`
    class Navigator {
      get deviceMemory() {
        if (!(this instanceof Navigator)) throw new TypeError("Illegal invocation");
        return 4;
      }
      get hardwareConcurrency() { return 16; }
    }
    globalThis.Navigator = Navigator;
    globalThis.navigator = new Navigator();
  `, context);

  vm.runInContext(source("device-memory-protection.js"), context);
  assert.equal(vm.runInContext("navigator.deviceMemory", context), 8);
  assert.equal(vm.runInContext("navigator.hardwareConcurrency", context), 16);
  assert.equal(vm.runInContext(`
    (() => {
      try {
        Object.getOwnPropertyDescriptor(Navigator.prototype, "deviceMemory").get.call({});
        return false;
      } catch (error) {
        return error instanceof TypeError;
      }
    })()
  `, context), true);
});

test("device memory override does not expose an API absent from the page", () => {
  const context = vm.createContext({ console });
  vm.runInContext("globalThis.Navigator = class Navigator {}; globalThis.navigator = new Navigator();", context);
  vm.runInContext(source("device-memory-protection.js"), context);
  assert.equal(vm.runInContext('"deviceMemory" in navigator', context), false);
});

test("device memory override reports non-configurable browser properties", () => {
  const errors = [];
  const context = vm.createContext({ console: { error(message) { errors.push(message); } } });
  vm.runInContext(`
    globalThis.Navigator = class Navigator {};
    Object.defineProperty(Navigator.prototype, "deviceMemory", { get() { return 4; }, configurable: false });
    globalThis.navigator = new Navigator();
  `, context);
  vm.runInContext(source("device-memory-protection.js"), context);
  assert.equal(vm.runInContext("navigator.deviceMemory", context), 4);
  assert.equal(errors.length, 1);
});

test("device memory registration and status are independent of hardware concurrency", async () => {
  const background = createBackground();
  await background.setEnabled(true);
  await background.setDeviceMemoryEnabled(true);
  const memory = background.scripts.get("ambigid-device-memory");
  assert.equal(memory.world, "MAIN");
  assert.equal(memory.runAt, "document_start");
  assert.equal(memory.allFrames, true);
  assert.equal(memory.persistAcrossSessions, true);
  assert.equal(memory.js[0], "src/device-memory-protection.js");
  assert.match(background.stored.deviceMemoryProtectionStatus, /enabled/i);

  await background.setDeviceMemoryEnabled(false);
  assert.equal(background.scripts.has("ambigid-device-memory"), false);
  assert.equal(background.scripts.has("ambigid-hardware-concurrency"), true);
  assert.match(background.stored.deviceMemoryProtectionStatus, /off/i);
  assert.match(background.stored.hardwareProtectionStatus, /enabled/i);
});

test("device memory registration failure is reported independently", async () => {
  const background = createBackground();
  await background.setEnabled(true);
  background.failRegistration();
  await background.setDeviceMemoryEnabled(true);
  assert.match(background.stored.deviceMemoryProtectionStatus, /failed.*Registration failed/i);
  assert.equal(background.scripts.has("ambigid-device-memory"), false);
  assert.equal(background.scripts.has("ambigid-hardware-concurrency"), true);
  assert.match(background.stored.hardwareProtectionStatus, /enabled/i);
});

test("WebGL renderer protection conceals debug info for both context versions", () => {
  const context = vm.createContext({ console });
  vm.runInContext(`
    function createContextClass() {
      return class Context {
        constructor() { this.debugEnabled = false; this.lost = false; }
        getSupportedExtensions() {
          if (!(this instanceof Context)) throw new TypeError("Illegal invocation");
          return this.lost ? null : ["WEBGL_debug_renderer_info", "OES_texture_float"];
        }
        getExtension(name) {
          if (!(this instanceof Context)) throw new TypeError("Illegal invocation");
          if (arguments.length === 0 || typeof name === "symbol") throw new TypeError("Invalid name");
          if (this.lost) return null;
          if (String(name).toLowerCase() === "webgl_debug_renderer_info") {
            this.debugEnabled = true;
            return { UNMASKED_VENDOR_WEBGL: 0x9245, UNMASKED_RENDERER_WEBGL: 0x9246 };
          }
          return String(name) === "OES_texture_float" ? { available: true } : null;
        }
        getParameter(parameter) {
          if (!(this instanceof Context)) throw new TypeError("Illegal invocation");
          if (arguments.length === 0) throw new TypeError("Missing parameter");
          const value = (+parameter) >>> 0;
          if (value === 0x9245 || value === 0x9246) return this.debugEnabled ? "sensitive" : null;
          return value === 0x1f00 ? "WebKit" : 42;
        }
      };
    }
    globalThis.WebGLRenderingContext = createContextClass();
    globalThis.WebGL2RenderingContext = createContextClass();
    globalThis.existing = [new WebGLRenderingContext(), new WebGL2RenderingContext()];
    existing.forEach((gl) => gl.getExtension("WEBGL_debug_renderer_info"));
  `, context);

  vm.runInContext(source("webgl-renderer-protection.js"), context);
  const result = vm.runInContext(`
    [WebGLRenderingContext, WebGL2RenderingContext].every((Type, index) => {
      const gl = new Type();
      let conversions = 0;
      const debugName = { toString() { conversions++; return "WebGL_Debug_Renderer_Info"; } };
      const parameter = { valueOf() { conversions++; return 0x9246; } };
      const throwsTypeError = (fn) => { try { fn(); return false; } catch (error) { return error instanceof TypeError; } };
      const passed = !gl.getSupportedExtensions().includes("WEBGL_debug_renderer_info")
        && gl.getExtension(debugName) === null && !gl.debugEnabled
        && gl.getExtension("webgl_debug_renderer_info") === null && !gl.debugEnabled
        && gl.getExtension("OES_texture_float").available === true
        && gl.getParameter(0x1f00) === "WebKit"
        && existing[index].getParameter(0x9245) === null
        && existing[index].getParameter("37445") === null
        && existing[index].getParameter(parameter) === null
        && conversions === 2
        && throwsTypeError(() => gl.getExtension())
        && throwsTypeError(() => gl.getExtension(Symbol()))
        && throwsTypeError(() => gl.getParameter())
        && throwsTypeError(() => gl.getParameter(1n))
        && throwsTypeError(() => Type.prototype.getExtension.call({}, "WEBGL_debug_renderer_info"))
        && throwsTypeError(() => Type.prototype.getParameter.call({}, 0x9245));
      gl.lost = true;
      return passed && gl.getSupportedExtensions() === null && gl.getExtension("WEBGL_debug_renderer_info") === null;
    })
  `, context);
  assert.equal(result, true);
});

test("fixed WebGL renderer is reported only when native debug information is available", () => {
  const context = vm.createContext({ console });
  vm.runInContext(`
    function createContextClass() {
      return class Context {
        constructor() { this.debugEnabled = false; this.lost = false; }
        getSupportedExtensions() {
          if (!(this instanceof Context)) throw new TypeError("Illegal invocation");
          return this.lost ? null : ["WEBGL_debug_renderer_info", "OES_texture_float"];
        }
        getExtension(name) {
          if (!(this instanceof Context)) throw new TypeError("Illegal invocation");
          if (this.lost || name.toLowerCase() !== "webgl_debug_renderer_info") return null;
          this.debugEnabled = true;
          return { UNMASKED_VENDOR_WEBGL: 0x9245, UNMASKED_RENDERER_WEBGL: 0x9246 };
        }
        getParameter(parameter) {
          if (!(this instanceof Context)) throw new TypeError("Illegal invocation");
          if (arguments.length === 0) throw new TypeError("Missing parameter");
          const value = (+parameter) >>> 0;
          if (value === 0x9245 || value === 0x9246) return this.debugEnabled && !this.lost ? "native" : null;
          return value === 0x1f00 ? "WebKit" : 42;
        }
      };
    }
    globalThis.WebGLRenderingContext = createContextClass();
    globalThis.WebGL2RenderingContext = createContextClass();
  `, context);
  vm.runInContext(source("webgl-renderer-fixed-protection.js"), context);
  assert.equal(vm.runInContext(`
    [WebGLRenderingContext, WebGL2RenderingContext].every((Type) => {
      const gl = new Type();
      const throwsTypeError = (fn) => { try { fn(); return false; } catch (error) { return error instanceof TypeError; } };
      if (gl.getParameter(0x9245) !== null || !gl.getSupportedExtensions().includes("WEBGL_debug_renderer_info")) return false;
      const debug = gl.getExtension("WEBGL_debug_renderer_info");
      let conversions = 0;
      const renderer = { valueOf() { conversions++; return 0x9246; } };
      const passed = gl.getParameter(debug.UNMASKED_VENDOR_WEBGL) === "Google Inc. (Intel)"
        && gl.getParameter(renderer) === "ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00005917) Direct3D11 vs_5_0 ps_5_0, D3D11)"
        && gl.getParameter("37445") === "Google Inc. (Intel)"
        && conversions === 1 && gl.getParameter(0x1f00) === "WebKit"
        && throwsTypeError(() => gl.getParameter())
        && throwsTypeError(() => gl.getParameter(1n))
        && throwsTypeError(() => gl.getParameter(Symbol()))
        && throwsTypeError(() => Type.prototype.getParameter.call({}, 0x9245));
      gl.lost = true;
      return passed && gl.getParameter(0x9245) === null && gl.getSupportedExtensions() === null;
    })
  `, context), true);
});

test("WebGL registration and status are independent of other protections", async () => {
  const background = createBackground();
  await background.setEnabled(true);
  await background.setDeviceMemoryEnabled(true);
  await background.setWebglRendererEnabled(true);
  const webgl = background.scripts.get("ambigid-webgl-renderer");
  assert.equal(webgl.world, "MAIN");
  assert.equal(webgl.runAt, "document_start");
  assert.equal(webgl.allFrames, true);
  assert.equal(webgl.js[0], "src/webgl-renderer-protection.js");
  assert.match(background.stored.webglRendererProtectionStatus, /enabled/i);

  await background.setWebglRendererEnabled(false);
  assert.equal(background.scripts.has("ambigid-webgl-renderer"), false);
  assert.equal(background.scripts.has("ambigid-hardware-concurrency"), true);
  assert.equal(background.scripts.has("ambigid-device-memory"), true);
  assert.match(background.stored.webglRendererProtectionStatus, /off/i);
});

test("WebGL protection tolerates browsers without WebGL", () => {
  const context = vm.createContext({ console });
  assert.doesNotThrow(() => vm.runInContext(source("webgl-renderer-protection.js"), context));
});

test("WebGL registration failures are reported independently", async () => {
  const background = createBackground();
  await background.setDeviceMemoryEnabled(true);
  background.failRegistration();
  await background.setWebglRendererEnabled(true);
  assert.match(background.stored.webglRendererProtectionStatus, /failed.*Registration failed/i);
  assert.equal(background.scripts.has("ambigid-webgl-renderer"), false);
  assert.equal(background.scripts.has("ambigid-device-memory"), true);
  assert.match(background.stored.deviceMemoryProtectionStatus, /enabled/i);
});

test("WebGL renderer mode changes update the existing registration and preserve it on failure", async () => {
  const background = createBackground();
  await background.setWebglRendererEnabled(true);
  assert.equal(background.scripts.get("ambigid-webgl-renderer").js[0], "src/webgl-renderer-protection.js");
  await background.setWebglRendererMode("fixed");
  assert.equal(background.scripts.get("ambigid-webgl-renderer").js[0], "src/webgl-renderer-fixed-protection.js");
  assert.match(background.stored.webglRendererProtectionStatus, /enabled \(fixed profile\)/i);
  await background.setWebglRendererMode("conceal");
  assert.equal(background.scripts.get("ambigid-webgl-renderer").js[0], "src/webgl-renderer-protection.js");
  assert.match(background.stored.webglRendererProtectionStatus, /enabled \(concealment\)/i);
  await background.setWebglRendererMode("invalid");
  assert.match(background.stored.webglRendererProtectionStatus, /failed.*unrecognized/i);
  assert.equal(background.scripts.get("ambigid-webgl-renderer").js[0], "src/webgl-renderer-protection.js");
  background.failUpdate();
  await background.setWebglRendererMode("fixed");
  assert.match(background.stored.webglRendererProtectionStatus, /failed.*Update failed/i);
  assert.equal(background.scripts.get("ambigid-webgl-renderer").js[0], "src/webgl-renderer-protection.js");
});

test("WebGL pixel protection registers independently and reports failures", async () => {
  const background = createBackground();
  await background.setWebglRendererEnabled(true);
  await background.setWebglPixelEnabled(true);
  const pixels = background.scripts.get("ambigid-webgl-pixels");
  assert.equal(pixels.world, "MAIN");
  assert.equal(pixels.runAt, "document_start");
  assert.equal(pixels.allFrames, true);
  assert.equal(pixels.js[0], "src/webgl-pixel-protection.js");
  assert.match(background.stored.webglPixelProtectionStatus, /enabled/i);
  await background.setWebglPixelEnabled(false);
  assert.equal(background.scripts.has("ambigid-webgl-pixels"), false);
  assert.equal(background.scripts.has("ambigid-webgl-renderer"), true);
  background.failRegistration();
  await background.setWebglPixelEnabled(true);
  assert.match(background.stored.webglPixelProtectionStatus, /failed.*Registration failed/i);
  assert.match(background.stored.webglRendererProtectionStatus, /enabled/i);
});

test("font protection registers both script and stylesheet independently", async () => {
  const background = createBackground();
  await background.setWebglPixelEnabled(true);
  await background.setFontEnabled(true);
  const font = background.scripts.get("ambigid-system-fonts");
  assert.equal(font.world, "MAIN");
  assert.equal(font.runAt, "document_start");
  assert.equal(font.allFrames, true);
  assert.equal(font.js[0], "src/font-protection.js");
  assert.equal(font.css[0], "src/font-protection.css");
  assert.match(background.stored.fontProtectionStatus, /enabled/i);
  font.css = [];
  vm.runInContext("scheduleFontProtectionSync()", background.context);
  await vm.runInContext("fontProtectionSync", background.context);
  assert.equal(background.scripts.get("ambigid-system-fonts").css[0], "src/font-protection.css");
  await background.setFontEnabled(false);
  assert.equal(background.scripts.has("ambigid-system-fonts"), false);
  assert.equal(background.scripts.has("ambigid-webgl-pixels"), true);
  assert.match(background.stored.fontProtectionStatus, /off/i);
});

test("font registration failures are reported without changing other protections", async () => {
  const background = createBackground();
  await background.setEnabled(true);
  background.failRegistration();
  await background.setFontEnabled(true);
  assert.match(background.stored.fontProtectionStatus, /failed.*Registration failed/i);
  assert.equal(background.scripts.has("ambigid-system-fonts"), false);
  assert.equal(background.scripts.has("ambigid-hardware-concurrency"), true);
});

test("the separate Do Not Track setting still patches page-visible signals", () => {
  const context = vm.createContext({ console });
  vm.runInContext(`
    class Navigator {}
    globalThis.Navigator = Navigator;
    globalThis.navigator = new Navigator();
    globalThis.window = globalThis;
    globalThis.addEventListener = (name, listener) => { globalThis.listener = listener; };
  `, context);
  vm.runInContext(source("privacy-main.js"), context);
  vm.runInContext('listener({ detail: { forceDoNotTrackRequest: true } })', context);
  assert.equal(vm.runInContext("navigator.doNotTrack", context), "1");
  assert.equal(vm.runInContext("navigator.globalPrivacyControl", context), true);
});
