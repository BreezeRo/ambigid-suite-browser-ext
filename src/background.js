if (typeof importScripts === "function") {
  importScripts("shared.js", "constants.js");
}

const runtime = globalThis.browser?.runtime ?? globalThis.chrome.runtime;
const tabs = globalThis.browser?.tabs ?? globalThis.chrome.tabs;
const contextMenus = globalThis.browser?.contextMenus ?? globalThis.chrome.contextMenus;
const storage = globalThis.browser?.storage ?? globalThis.chrome.storage;
const webRequestApi = globalThis.browser?.webRequest ?? globalThis.chrome.webRequest;
const webNavigationApi = globalThis.browser?.webNavigation ?? globalThis.chrome.webNavigation;
const notificationsApi = globalThis.chrome?.notifications ?? globalThis.browser?.notifications;
const scripting = globalThis.browser?.scripting ?? globalThis.chrome.scripting;
const debuggerApi = globalThis.chrome?.debugger ?? globalThis.browser?.debugger;
const dnrApi = globalThis.chrome?.declarativeNetRequest ?? globalThis.browser?.declarativeNetRequest;
const FORCE_PRIVACY_MAIN_SCRIPT_ID = "ambigid-force-privacy-main";
const HARDWARE_PROTECTION_SCRIPT_ID = "ambigid-hardware-concurrency";
const DEVICE_MEMORY_PROTECTION_SCRIPT_ID = "ambigid-device-memory";
const WEBGL_RENDERER_PROTECTION_SCRIPT_ID = "ambigid-webgl-renderer";
const WEBGL_PIXEL_PROTECTION_SCRIPT_ID = "ambigid-webgl-pixels";
const FONT_PROTECTION_SCRIPT_ID = "ambigid-system-fonts";
const MOUSE_MOVEMENT_PROTECTION_SCRIPT_ID = "ambigid-mouse-movement";
const HARDWARE_PROTECTION = {
  id: HARDWARE_PROTECTION_SCRIPT_ID,
  setting: "hardwareConcurrencyProtection",
  status: "hardwareProtectionStatus",
  script: "src/hardware-protection.js",
  label: "hardware concurrency"
};
const DEVICE_MEMORY_PROTECTION = {
  id: DEVICE_MEMORY_PROTECTION_SCRIPT_ID,
  setting: "deviceMemoryProtection",
  status: "deviceMemoryProtectionStatus",
  script: "src/device-memory-protection.js",
  label: "device memory"
};
const WEBGL_RENDERER_PROTECTION = {
  id: WEBGL_RENDERER_PROTECTION_SCRIPT_ID,
  setting: "webglRendererProtection",
  status: "webglRendererProtectionStatus",
  script: "src/webgl-renderer-protection.js",
  modeSetting: "webglRendererProtectionMode",
  modeScripts: {
    conceal: "src/webgl-renderer-protection.js",
    fixed: "src/webgl-renderer-fixed-protection.js"
  },
  label: "WebGL renderer"
};
const WEBGL_PIXEL_PROTECTION = {
  id: WEBGL_PIXEL_PROTECTION_SCRIPT_ID,
  setting: "webglPixelProtection",
  status: "webglPixelProtectionStatus",
  script: "src/webgl-pixel-protection.js",
  label: "WebGL pixels"
};
const FONT_PROTECTION = {
  id: FONT_PROTECTION_SCRIPT_ID,
  setting: "fontProtection",
  status: "fontProtectionStatus",
  script: "src/font-protection.js",
  css: "src/font-protection.css",
  label: "system fonts"
};
const MOUSE_MOVEMENT_PROTECTION = {
  id: MOUSE_MOVEMENT_PROTECTION_SCRIPT_ID,
  setting: "mouseMovementProtection",
  status: "mouseMovementProtectionStatus",
  script: "src/mouse-movement-protection.js",
  label: "mouse movement",
  defaultEnabled: true
};
const FINGERPRINT_PROTECTIONS = [
  HARDWARE_PROTECTION, DEVICE_MEMORY_PROTECTION, WEBGL_RENDERER_PROTECTION,
  WEBGL_PIXEL_PROTECTION, FONT_PROTECTION, MOUSE_MOVEMENT_PROTECTION
];
const SITE_PROFILES_KEY = "fingerprintSiteProfiles";
const SITE_OVERRIDES_KEY = "fingerprintSiteOverrides";
const SITE_OVERRIDE_ALARM = "fingerprint-site-override-expiry";
const SITE_OVERRIDE_DURATION_MS = 10 * 60 * 1000;
const PROFILE_PROTECTIONS = {
  balanced: ["hardwareConcurrencyProtection", "deviceMemoryProtection", "webglRendererProtection", "mouseMovementProtection"],
  maximum: FINGERPRINT_PROTECTIONS.map((protection) => protection.setting),
  compatibility: []
};
const MANIFEST_VERSION = Number(runtime?.getManifest?.()?.manifest_version || 0);
const IS_CHROMIUM_MV3 = MANIFEST_VERSION >= 3 && Boolean(globalThis.chrome?.declarativeNetRequest);

const SESSION_PASSPHRASE_KEY = "vaultSessionPassphrase";
const MANAGER_DEBUG_KEY = "managerVaultDebugState";
const PENDING_VAULT_SAVES_KEY = "pendingVaultSaves";
const USER_AGENT_RUNTIME_STATUS_KEY = "userAgentRuntimeStatus";
const FIREWALL_CACHE_KEY = "firewallListCache";
const FIREWALL_STATS_KEY = "firewallStats";
const FIREWALL_LOG_KEY = "firewallLogEntries";
const CONTENTWALL_ALERT_LOG_KEY = "contentwallAlertLogEntries";
const CRYPTO_MALICIOUS_ETH_KEY = "cryptoMaliciousEthereumAddressReports";
const FIREWALL_INFORMATIVE_REDIRECT_COOLDOWN_MS = 3000;
const FIREWALL_RISK_BYPASS_TTL_MS = 30000;
const FIREWALL_RISK_DNR_RULE_ID_BASE = 246500;
const FIREWALL_RISK_DNR_RULE_ID_LIMIT = 256;
const FIREWALL_NOTIFY_COOLDOWN_MS = 6000;
const USER_AGENT_NOTIFY_COOLDOWN_MS = 7000;
const CREDENTIAL_NOTIFY_COOLDOWN_MS = 7000;
let memoryCachedVaultPassphrase = "";
let userAgentHookActive = false;
let lastRandomUserAgent = "";
let userAgentWorkQueue = Promise.resolve();
let userAgentConfigRevision = 0;
let userAgentConfig = {
  mode: "off",
  fixedUserAgentId: "",
  customUserAgent: "",
  userAgentCustomProfiles: [],
  userAgentPoolIds: [],
  userAgentIncludePatterns: [],
  userAgentExcludePatterns: [],
  userAgentStickMode: "none",
  userAgentStickRequests: 1,
  forceDoNotTrackRequest: false
};
const tabStickyAssignments = new Map();
const domainStickyAssignments = new Map();
const tabLastUserAgentProfile = new Map();
const tabLastAnnouncedUserAgent = new Map();
let cachedPublicIp = "";
let cachedPublicIpAt = 0;
const PUBLIC_IP_CACHE_MS = 45000;
const EXTENSION_ICON_URL = runtime?.getURL ? runtime.getURL("src/icons/icon-32.png") : "";
let userAgentSwitchSupported = true;
let debuggerFallbackEnabled = false;
let debuggerFallbackListenersBound = false;
const debuggerAttachedTabs = new Set();
let dnrFallbackEnabled = false;
let dnrFallbackListenersBound = false;
let dnrFallbackNavigationBound = false;
const DNR_TAB_RULE_ID_BASE = 130000;
const DNR_MAX_TAB_RULES = 200;
const DNR_GLOBAL_UA_RULE_ID = 130450;
const DNR_PRIVACY_HEADER_RULE_ID = 130500;
const FIREWALL_DNR_RULE_ID_BASE = 240000;
const FIREWALL_DNR_RULE_ID_LIMIT = 2000;
const CONTENTWALL_DNR_RULE_ID_BASE = 243000;
const CONTENTWALL_DNR_RULE_ID_LIMIT = 600;
const DNR_RESOURCE_TYPES = [
  "main_frame",
  "sub_frame",
  "stylesheet",
  "script",
  "image",
  "font",
  "xmlhttprequest",
  "ping",
  "media",
  "websocket",
  "other"
];

const FIREWALL_LIST_DEFINITIONS = {
  "state-sponsors-terrorism": {
    id: "state-sponsors-terrorism",
    label: "State Sponsors of Terrorism",
    source: {
      policy: "https://www.state.gov/state-sponsors-of-terrorism/",
      network: "https://www.ipdeny.com/ipblocks/"
    },
    countryCodes: ["cu", "ir", "kp", "sy"]
  },
  ofac: {
    id: "ofac",
    label: "OFAC (Office of Foreign Assets Control)",
    source: {
      policy: "https://ofac.treasury.gov/sanctions-programs-and-country-information",
      network: "https://www.ipdeny.com/ipblocks/"
    },
    // Country-network approximation for sanctions-focused blocking.
    countryCodes: ["cu", "ir", "kp", "sy", "ru", "by"]
  }
};

const FIREWALL_REGION_COUNTRY_MAP = {
  "north-america": ["ca", "us", "mx"],
  "south-america": ["ar", "bo", "br", "cl", "co", "ec", "gy", "pe", "py", "sr", "uy", "ve"],
  europe: ["at", "be", "bg", "ch", "cz", "de", "dk", "es", "fi", "fr", "gb", "gr", "hr", "hu", "ie", "it", "nl", "no", "pl", "pt", "ro", "rs", "se", "ua"],
  "northern-eurasia": ["by", "kz", "mn", "ru"],
  africa: ["ao", "dz", "eg", "et", "gh", "ke", "ma", "ng", "sn", "so", "sd", "tn", "za"],
  "middle-east": ["ae", "bh", "eg", "il", "iq", "ir", "jo", "kw", "lb", "om", "qa", "sa", "sy", "ye"],
  "central-asia": ["af", "kg", "kz", "tj", "tm", "uz"],
  "south-asia": ["bd", "in", "lk", "mv", "np", "pk"],
  "east-asia": ["cn", "hk", "jp", "kp", "kr", "mn", "mo", "tw"],
  oceania: ["au", "fj", "nz", "pg", "sb", "vu"]
};

let firewallHookActive = false;
let firewallErrorHookActive = false;
let firewallNavigationErrorHookActive = false;
let firewallDnrActive = false;
let firewallEnforcementMode = "inactive";
let firewallConfig = {
  firewallEnabled: true,
  firewallEnabledListIds: ["state-sponsors-terrorism", "ofac"],
  firewallBlockedCountries: [],
  firewallBlockedRegions: [],
  firewallBlockingMode: "hard",
  firewallLogEnabled: false,
  firewallLogMaxLines: 250,
  contentwallEnabled: false,
  contentwallScanPageText: true,
  contentwallBlockStrings: [],
  contentwallAutoInjectFirewallAlerts: false,
  contentwallAlertStrings: [],
  contentwallAlertLogEnabled: false,
  contentwallAlertLogMaxLines: 250,
  cryptoTrackMaliciousEthereumAddresses: false,
  cryptoLogMaliciousEthereumEncounters: true,
  cryptoAutoCreateContentwallAlertForMaliciousEthereumAddresses: false,
  cryptoAutoCreateContentwallBlockForMaliciousEthereumAddresses: false
};
let firewallRiskRuleCursor = 0;
let firewallCache = {
  updatedAt: null,
  lists: {}
};
let firewallStats = {
  blockedRequests: 0,
  blockedByList: {
    "state-sponsors-terrorism": 0,
    ofac: 0
  },
  lastBlockedHost: "",
  lastBlockedPageHost: "",
  lastBlockedListId: "",
  lastBlockedAt: null
};
let firewallLogEntries = [];
let contentwallAlertLogEntries = [];
const firewallNotifyKeyTime = new Map();
const firewallInformativeRedirectKeyTime = new Map();
const firewallOneTimeBypassTickets = new Map();
const firewallRiskDnrByTab = new Map();
const userAgentNotifyKeyTime = new Map();
const credentialNotifyKeyTime = new Map();

function normalizeFirewallBypassUrl(url) {
  try {
    const parsed = new URL(String(url || ""));
    if (!/^https?:$/i.test(parsed.protocol)) {
      return "";
    }
    parsed.hash = "";
    return parsed.toString();
  } catch {
    return "";
  }
}

function toFirewallBypassTicketKey(tabId, url) {
  return `${tabId}|${url}`;
}

function consumeFirewallBypassTicket(details, url) {
  const tabId = Number.isInteger(details?.tabId) && details.tabId >= 0 ? details.tabId : null;
  if (tabId === null) {
    return false;
  }

  const frameId = Number.isInteger(details?.frameId)
    ? details.frameId
    : (String(details?.type || "") === "main_frame" ? 0 : -1);
  if (frameId !== 0) {
    return false;
  }

  const normalized = normalizeFirewallBypassUrl(url);
  if (!normalized) {
    return false;
  }

  const key = toFirewallBypassTicketKey(tabId, normalized);
  const expiresAt = firewallOneTimeBypassTickets.get(key) || 0;
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    firewallOneTimeBypassTickets.delete(key);
    return false;
  }

  firewallOneTimeBypassTickets.delete(key);
  return true;
}

function isFirewallRiskDnrRuleId(ruleId) {
  return Number.isInteger(ruleId)
    && ruleId >= FIREWALL_RISK_DNR_RULE_ID_BASE
    && ruleId < (FIREWALL_RISK_DNR_RULE_ID_BASE + FIREWALL_RISK_DNR_RULE_ID_LIMIT);
}

function allocateFirewallRiskDnrRuleId() {
  const next = firewallRiskRuleCursor % FIREWALL_RISK_DNR_RULE_ID_LIMIT;
  firewallRiskRuleCursor = (firewallRiskRuleCursor + 1) % FIREWALL_RISK_DNR_RULE_ID_LIMIT;
  return FIREWALL_RISK_DNR_RULE_ID_BASE + next;
}

async function clearFirewallRiskDnrByTab(tabId) {
  const current = firewallRiskDnrByTab.get(tabId);
  if (current?.timeoutId) {
    clearTimeout(current.timeoutId);
  }

  if (current?.url) {
    firewallOneTimeBypassTickets.delete(toFirewallBypassTicketKey(tabId, current.url));
  }

  firewallRiskDnrByTab.delete(tabId);

  if (!current?.ruleId || !dnrApi?.updateSessionRules) {
    return;
  }

  try {
    await dnrUpdateSessionRules({
      removeRuleIds: [current.ruleId],
      addRules: []
    });
  } catch {
    // Ignore dynamic rule cleanup failure; best-effort.
  }
}

async function clearAllFirewallRiskDnrRules() {
  const entries = Array.from(firewallRiskDnrByTab.keys());
  for (const tabId of entries) {
    // eslint-disable-next-line no-await-in-loop
    await clearFirewallRiskDnrByTab(tabId);
  }

  firewallOneTimeBypassTickets.clear();

  if (!dnrApi?.getSessionRules || !dnrApi?.updateSessionRules) {
    return;
  }

  const sessionRules = await dnrGetSessionRules();
  const removeRuleIds = (sessionRules || [])
    .map((rule) => rule?.id)
    .filter((ruleId) => isFirewallRiskDnrRuleId(ruleId));

  if (removeRuleIds.length === 0) {
    return;
  }

  await dnrUpdateSessionRules({
    removeRuleIds,
    addRules: []
  });

  if (dnrApi?.getDynamicRules && dnrApi?.updateDynamicRules) {
    const dynamicRules = await dnrGetDynamicRules();
    const dynamicRiskRuleIds = (dynamicRules || [])
      .map((rule) => rule?.id)
      .filter((ruleId) => isFirewallRiskDnrRuleId(ruleId));
    if (dynamicRiskRuleIds.length > 0) {
      await dnrUpdateDynamicRules({
        removeRuleIds: dynamicRiskRuleIds,
        addRules: []
      });
    }
  }
}

function firewallOnNavigationCommitted(details) {
  const tabId = Number.isInteger(details?.tabId) && details.tabId >= 0 ? details.tabId : null;
  if (tabId === null) {
    return;
  }

  const frameId = Number.isInteger(details?.frameId) ? details.frameId : -1;
  if (frameId !== 0) {
    return;
  }

  const current = firewallRiskDnrByTab.get(tabId);
  if (!current) {
    return;
  }

  const committedUrl = normalizeFirewallBypassUrl(details?.url || "");
  if (!committedUrl || committedUrl !== current.url) {
    return;
  }

  clearFirewallRiskDnrByTab(tabId);
}

function registerFirewallNavigationCommitHook() {
  if (!webNavigationApi?.onCommitted?.addListener) {
    return false;
  }

  if (webNavigationApi.onCommitted.hasListener?.(firewallOnNavigationCommitted)) {
    return true;
  }

  try {
    webNavigationApi.onCommitted.addListener(
      firewallOnNavigationCommitted,
      { url: [{ schemes: ["http", "https"] }] }
    );
    return true;
  } catch {
    return false;
  }
}

async function grantFirewallOneTimeBypass(tabId, url) {
  if (!Number.isInteger(tabId) || tabId < 0) {
    return { ok: false, error: "No valid tab id." };
  }

  if (!isFirewallInformativeMode()) {
    return { ok: false, error: "Take Risk is available only in informative mode." };
  }

  const normalizedUrl = normalizeFirewallBypassUrl(url);
  if (!normalizedUrl) {
    return { ok: false, error: "No valid blocked URL to bypass." };
  }

  const ticketKey = toFirewallBypassTicketKey(tabId, normalizedUrl);
  firewallOneTimeBypassTickets.set(ticketKey, Date.now() + FIREWALL_RISK_BYPASS_TTL_MS);

  if (firewallDnrActive && dnrApi?.updateSessionRules && dnrApi?.getSessionRules) {
    await clearFirewallRiskDnrByTab(tabId);

    const ruleId = allocateFirewallRiskDnrRuleId();
    await dnrUpdateSessionRules({
      removeRuleIds: [ruleId],
      addRules: [
        {
          id: ruleId,
          priority: 10000,
          action: { type: "allow" },
          condition: {
            urlFilter: normalizedUrl,
            resourceTypes: ["main_frame"],
            tabIds: [tabId]
          }
        }
      ]
    });

    const timeoutId = setTimeout(() => {
      clearFirewallRiskDnrByTab(tabId);
    }, FIREWALL_RISK_BYPASS_TTL_MS);

    firewallRiskDnrByTab.set(tabId, {
      ruleId,
      url: normalizedUrl,
      timeoutId,
      expiresAt: Date.now() + FIREWALL_RISK_BYPASS_TTL_MS
    });

    registerFirewallNavigationCommitHook();
  }

  return { ok: true, url: normalizedUrl };
}

function isFirewallInformativeMode() {
  return String(firewallConfig.firewallBlockingMode || "hard").toLowerCase() === "informative";
}

function buildFirewallInformativePageUrl(details, result, source) {
  const params = new URLSearchParams();
  params.set("host", String(result?.host || getFirewallHostFromUrl(details?.url || "") || "unknown"));
  params.set("page", String(getFirewallPageHostFromDetails(details) || ""));
  params.set("rule", String(result?.listId || "firewall"));
  params.set("match", String(result?.matchType || "domain"));
  params.set("source", String(source || "firewall"));
  params.set("type", String(details?.type || "main_frame"));
  params.set("url", String(details?.url || ""));
  if (result?.matchedString) {
    params.set("matched", String(result.matchedString));
  }
  if (result?.matchedNote) {
    params.set("note", String(result.matchedNote));
  }
  params.set("at", new Date().toISOString());
  return runtime.getURL(`src/firewall-blocked.html?${params.toString()}`);
}

function maybeShowFirewallInformativePage(details, result, source) {
  if (!isFirewallInformativeMode() || !tabs?.update) {
    return;
  }

  const tabId = Number.isInteger(details?.tabId) && details.tabId >= 0 ? details.tabId : null;
  if (tabId === null) {
    return;
  }

  const frameId = Number.isInteger(details?.frameId) ? details.frameId : (String(details?.type || "") === "main_frame" ? 0 : -1);
  if (frameId !== 0) {
    return;
  }

  const blockedUrl = String(details?.url || "");
  if (!/^https?:\/\//i.test(blockedUrl)) {
    return;
  }

  const redirectKey = `${tabId}|${blockedUrl}|${String(result?.listId || "firewall")}`;
  if (!shouldNotifyWithCooldown(firewallInformativeRedirectKeyTime, redirectKey, FIREWALL_INFORMATIVE_REDIRECT_COOLDOWN_MS)) {
    return;
  }

  tabs.update(tabId, { url: buildFirewallInformativePageUrl(details, result, source) }, () => {
    void runtime?.lastError;
  });
}

function maybeBlockTabForContentwallMatch(sender, payload) {
  const tabId = Number.isInteger(sender?.tab?.id) ? sender.tab.id : null;
  if (tabId === null || !tabs?.update) {
    return { ok: false, error: "No valid tab for contentwall action." };
  }

  if (firewallConfig.contentwallEnabled !== true) {
    return { ok: false, error: "Contentwall is disabled." };
  }

  const url = String(payload?.url || sender?.tab?.url || "");
  if (!/^https?:\/\//i.test(url)) {
    return { ok: false, error: "Contentwall only applies to HTTP/HTTPS pages." };
  }

  const matchedString = String(payload?.matchedString || "").trim().toLowerCase();
  if (!matchedString) {
    return { ok: false, error: "No matching string supplied." };
  }

  const matchedRule = getContentwallRuleEntries().find((entry) => entry.value === matchedString);
  if (!matchedRule) {
    return { ok: false, error: "Matched string is not in current block list." };
  }

  const matchType = String(payload?.matchType || "content-page");
  const result = {
    blocked: true,
    listId: `contentwall:text:${matchedString.slice(0, 64)}`,
    host: getFirewallHostFromUrl(url),
    matchType: matchType === "content-url" ? "content-url" : "content-page",
    matchedString,
    matchedNote: matchedRule.note || ""
  };

  const details = {
    tabId,
    frameId: 0,
    url,
    type: "main_frame"
  };

  recordFirewallBlockEvent(details, result, "contentwall-overlay");

  const redirectKey = `${tabId}|${url}|${matchedString}|${result.matchType}`;
  if (!shouldNotifyWithCooldown(firewallInformativeRedirectKeyTime, redirectKey, FIREWALL_INFORMATIVE_REDIRECT_COOLDOWN_MS)) {
    return { ok: true, blocked: true, deduped: true };
  }

  const overlayPayload = {
    host: result.host || getFirewallHostFromUrl(url),
    pageHost: getFirewallPageHostFromDetails(details),
    listId: result.listId || "contentwall",
    matchType: result.matchType || "content-page",
    requestType: "main_frame",
    source: "contentwall",
    blockedAt: new Date().toISOString(),
    iconUrl: EXTENSION_ICON_URL,
    matchedString: result.matchedString || "",
    matchedNote: result.matchedNote || "",
    url
  };

  tabs.sendMessage(tabId, {
    type: "CONTENTWALL_BLOCKED_OVERLAY",
    payload: overlayPayload
  }, () => {
    const err = runtime?.lastError;
    if (!err) {
      return;
    }

    tabs.update(tabId, { url: buildFirewallInformativePageUrl(details, result, "contentwall") }, () => {
      void runtime?.lastError;
    });
  });

  return { ok: true, blocked: true };
}

function normalizeCredentialNickname(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().slice(0, 64);
}

function shouldNotifyWithCooldown(map, key, cooldownMs) {
  const now = Date.now();
  const previous = map.get(key) || 0;
  if (now - previous < cooldownMs) {
    return false;
  }

  map.set(key, now);
  return true;
}

function createDesktopNotification(idPrefix, title, message, iconUrl = EXTENSION_ICON_URL) {
  if (!notificationsApi?.create) {
    return;
  }

  const notificationId = `${idPrefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  notificationsApi.create(notificationId, {
    type: "basic",
    iconUrl: iconUrl || EXTENSION_ICON_URL,
    title,
    message
  }, () => {
    void runtime?.lastError;
  });
}

function setUserAgentRuntimeStatus(message) {
  return new Promise((resolve) => {
    storage.local.set({ [USER_AGENT_RUNTIME_STATUS_KEY]: message }, () => resolve(message));
  });
}

function getFirewallCountryZoneUrl(countryCode) {
  return `https://www.ipdeny.com/ipblocks/data/countries/${countryCode}.zone`;
}

function ipv4ToInt(ipAddress) {
  const parts = String(ipAddress || "").trim().split(".");
  if (parts.length !== 4) {
    return null;
  }

  let value = 0;
  for (const part of parts) {
    const octet = Number.parseInt(part, 10);
    if (!Number.isFinite(octet) || octet < 0 || octet > 255) {
      return null;
    }
    value = (value << 8) + octet;
  }

  return value >>> 0;
}

function cidrToRange(cidrValue) {
  const [baseIp, prefixRaw] = String(cidrValue || "").trim().split("/");
  const baseInt = ipv4ToInt(baseIp);
  const prefix = Number.parseInt(prefixRaw, 10);
  if (baseInt === null || !Number.isFinite(prefix) || prefix < 0 || prefix > 32) {
    return null;
  }

  const mask = prefix === 0 ? 0 : ((0xffffffff << (32 - prefix)) >>> 0);
  const start = (baseInt & mask) >>> 0;
  const end = (start | (~mask >>> 0)) >>> 0;
  return { start, end, cidr: `${baseIp}/${prefix}` };
}

function isIpv4Host(host) {
  return ipv4ToInt(host) !== null;
}

function hostMatchesDomainSuffix(host, suffixes) {
  const lowerHost = String(host || "").toLowerCase();
  if (!lowerHost) {
    return false;
  }

  return suffixes.some((suffix) => {
    const lowerSuffix = String(suffix || "").toLowerCase();
    if (!lowerSuffix) {
      return false;
    }

    const bare = lowerSuffix.startsWith(".") ? lowerSuffix.slice(1) : lowerSuffix;
    return lowerHost === bare || lowerHost.endsWith(lowerSuffix.startsWith(".") ? lowerSuffix : `.${bare}`);
  });
}

function ipInRanges(ipAddress, ranges) {
  const ipInt = ipv4ToInt(ipAddress);
  if (ipInt === null) {
    return false;
  }

  return ranges.some((range) => ipInt >= range.start && ipInt <= range.end);
}

function getFirewallHostFromUrl(url) {
  try {
    const parsed = new URL(String(url || ""));
    return String(parsed.hostname || "").toLowerCase();
  } catch {
    return "";
  }
}

function normalizePossibleHost(value) {
  const raw = String(value || "").trim();
  if (!raw) {
    return "";
  }

  try {
    return String(new URL(raw).hostname || "").toLowerCase();
  } catch {
    const candidate = raw.replace(/^\.+/, "").toLowerCase();
    return /^[a-z0-9.-]+$/.test(candidate) ? candidate : "";
  }
}

function getFirewallPageHostFromDetails(details) {
  const candidates = [
    details?.initiator,
    details?.documentUrl,
    details?.originUrl,
    details?.tabUrl,
    details?.frameUrl
  ];

  for (const candidate of candidates) {
    const host = normalizePossibleHost(candidate);
    if (host) {
      return host;
    }
  }

  if (String(details?.type || "") === "main_frame") {
    return getFirewallHostFromUrl(details?.url || "");
  }

  return "";
}

function normalizePossibleUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) {
    return "";
  }

  try {
    return String(new URL(raw).href || "");
  } catch {
    return "";
  }
}

function getFirewallPageUrlFromDetails(details) {
  const candidates = [
    details?.documentUrl,
    details?.tabUrl,
    details?.frameUrl,
    details?.originUrl,
    details?.initiator
  ];

  for (const candidate of candidates) {
    const url = normalizePossibleUrl(candidate);
    if (url) {
      return url;
    }
  }

  if (String(details?.type || "") === "main_frame") {
    return normalizePossibleUrl(details?.url || "");
  }

  return "";
}

function appendFirewallLogEntry(entry) {
  if (firewallConfig.firewallLogEnabled !== true) {
    return;
  }

  const maxLines = Number.isFinite(firewallConfig.firewallLogMaxLines)
    ? Math.max(25, Math.min(2000, firewallConfig.firewallLogMaxLines))
    : 250;

  const normalizedEntry = {
    blockedAt: entry?.blockedAt || new Date().toISOString(),
    blockedHost: String(entry?.blockedHost || ""),
    pageHost: String(entry?.pageHost || ""),
    pageUrl: String(entry?.pageUrl || ""),
    matchedNote: String(entry?.matchedNote || ""),
    listId: String(entry?.listId || "firewall"),
    matchType: String(entry?.matchType || "domain"),
    requestType: String(entry?.requestType || "other"),
    source: String(entry?.source || "firewall"),
    url: String(entry?.url || "")
  };

  const next = [...firewallLogEntries, normalizedEntry];
  firewallLogEntries = next.slice(Math.max(0, next.length - maxLines));
  storage.local.set({ [FIREWALL_LOG_KEY]: firewallLogEntries }, () => {
    void runtime?.lastError;
  });
}

function applyFirewallLogCap() {
  const maxLines = Number.isFinite(firewallConfig.firewallLogMaxLines)
    ? Math.max(25, Math.min(2000, firewallConfig.firewallLogMaxLines))
    : 250;

  if (!Array.isArray(firewallLogEntries)) {
    firewallLogEntries = [];
  }

  if (firewallLogEntries.length <= maxLines) {
    return;
  }

  firewallLogEntries = firewallLogEntries.slice(Math.max(0, firewallLogEntries.length - maxLines));
  storage.local.set({ [FIREWALL_LOG_KEY]: firewallLogEntries }, () => {
    void runtime?.lastError;
  });
}

function clearFirewallLogEntries() {
  firewallLogEntries = [];
  return new Promise((resolve) => {
    storage.local.set({ [FIREWALL_LOG_KEY]: [] }, () => resolve(true));
  });
}

function appendContentwallAlertLogEntry(entry) {
  if (firewallConfig.contentwallAlertLogEnabled !== true) {
    return;
  }

  const maxLines = Number.isFinite(firewallConfig.contentwallAlertLogMaxLines)
    ? Math.max(25, Math.min(2000, firewallConfig.contentwallAlertLogMaxLines))
    : 250;

  const normalizedEntry = {
    detectedAt: entry?.detectedAt || new Date().toISOString(),
    host: String(entry?.host || ""),
    pageHost: String(entry?.pageHost || ""),
    pageUrl: String(entry?.pageUrl || ""),
    listId: String(entry?.listId || "contentwall-alert"),
    matchType: String(entry?.matchType || "content-page"),
    matchedString: String(entry?.matchedString || ""),
    matchedNote: String(entry?.matchedNote || ""),
    url: String(entry?.url || "")
  };

  const next = [...contentwallAlertLogEntries, normalizedEntry];
  contentwallAlertLogEntries = next.slice(Math.max(0, next.length - maxLines));
  storage.local.set({ [CONTENTWALL_ALERT_LOG_KEY]: contentwallAlertLogEntries }, () => {
    void runtime?.lastError;
  });
}

function applyContentwallAlertLogCap() {
  const maxLines = Number.isFinite(firewallConfig.contentwallAlertLogMaxLines)
    ? Math.max(25, Math.min(2000, firewallConfig.contentwallAlertLogMaxLines))
    : 250;

  if (!Array.isArray(contentwallAlertLogEntries)) {
    contentwallAlertLogEntries = [];
  }

  if (contentwallAlertLogEntries.length <= maxLines) {
    return;
  }

  contentwallAlertLogEntries = contentwallAlertLogEntries.slice(Math.max(0, contentwallAlertLogEntries.length - maxLines));
  storage.local.set({ [CONTENTWALL_ALERT_LOG_KEY]: contentwallAlertLogEntries }, () => {
    void runtime?.lastError;
  });
}

function clearContentwallAlertLogEntries() {
  contentwallAlertLogEntries = [];
  return new Promise((resolve) => {
    storage.local.set({ [CONTENTWALL_ALERT_LOG_KEY]: [] }, () => resolve(true));
  });
}

async function loadContentwallAlertLogEntries() {
  const loaded = await new Promise((resolve) => {
    storage.local.get({ [CONTENTWALL_ALERT_LOG_KEY]: [] }, (result) => {
      resolve(Array.isArray(result?.[CONTENTWALL_ALERT_LOG_KEY]) ? result[CONTENTWALL_ALERT_LOG_KEY] : []);
    });
  });

  contentwallAlertLogEntries = loaded;
  return contentwallAlertLogEntries;
}

async function loadFirewallLogEntries() {
  const loaded = await new Promise((resolve) => {
    storage.local.get({ [FIREWALL_LOG_KEY]: [] }, (result) => {
      resolve(Array.isArray(result?.[FIREWALL_LOG_KEY]) ? result[FIREWALL_LOG_KEY] : []);
    });
  });

  firewallLogEntries = loaded;
  return firewallLogEntries;
}

function buildFirewallDomainSuffixes(countryCodes) {
  return countryCodes.map((countryCode) => `.${String(countryCode || "").toLowerCase()}`);
}

function getFirewallRegionCountryCodes(regionIds) {
  const set = new Set();
  (Array.isArray(regionIds) ? regionIds : []).forEach((regionId) => {
    const key = String(regionId || "").trim().toLowerCase();
    const countries = FIREWALL_REGION_COUNTRY_MAP[key] || [];
    countries.forEach((countryCode) => {
      const cc = String(countryCode || "").trim().toLowerCase();
      if (/^[a-z]{2}$/.test(cc)) {
        set.add(cc);
      }
    });
  });

  return Array.from(set.values());
}

function getEffectiveFirewallBlockedCountries() {
  const set = new Set();
  (Array.isArray(firewallConfig.firewallBlockedCountries) ? firewallConfig.firewallBlockedCountries : []).forEach((countryCode) => {
    const cc = String(countryCode || "").trim().toLowerCase();
    if (/^[a-z]{2}$/.test(cc)) {
      set.add(cc);
    }
  });

  getFirewallRegionCountryCodes(firewallConfig.firewallBlockedRegions).forEach((cc) => set.add(cc));
  return Array.from(set.values());
}

function getEnabledFirewallListCountryCodes() {
  const enabledIds = Array.isArray(firewallConfig.firewallEnabledListIds)
    ? firewallConfig.firewallEnabledListIds
    : [];
  const set = new Set();
  enabledIds.forEach((listId) => {
    const def = FIREWALL_LIST_DEFINITIONS[String(listId || "")];
    (Array.isArray(def?.countryCodes) ? def.countryCodes : []).forEach((countryCode) => {
      const cc = String(countryCode || "").trim().toLowerCase();
      if (/^[a-z]{2}$/.test(cc)) {
        set.add(cc);
      }
    });
  });
  return Array.from(set.values());
}

function getFirewallDnrCountryCodes() {
  const set = new Set();
  getEnabledFirewallListCountryCodes().forEach((cc) => set.add(cc));
  getEffectiveFirewallBlockedCountries().forEach((cc) => set.add(cc));
  return Array.from(set.values()).sort();
}

function normalizeContentwallBlockRules(value) {
  const source = Array.isArray(value)
    ? value
    : (typeof value === "string" ? value.split(/[\n,]+/) : []);
  const seen = new Set();
  const normalized = [];
  for (const item of source) {
    const isObject = item && typeof item === "object";
    const token = String(isObject ? item.value : item || "").trim().toLowerCase();
    const note = String(isObject ? item.note : "").trim().slice(0, 200);
    if (token.length < 2 || token.length > 160 || seen.has(token)) {
      continue;
    }
    seen.add(token);
    normalized.push({ value: token, note });
  }

  return normalized.slice(0, CONTENTWALL_DNR_RULE_ID_LIMIT);
}

function getContentwallRuleEntries() {
  return normalizeContentwallBlockRules(firewallConfig.contentwallBlockStrings);
}

function getContentwallRuleTokens() {
  return getContentwallRuleEntries().map((entry) => entry.value);
}

function getContentwallRuleNote(matchedString) {
  const key = String(matchedString || "").trim().toLowerCase();
  if (!key) {
    return "";
  }

  const matched = getContentwallRuleEntries().find((entry) => entry.value === key);
  return String(matched?.note || "").trim();
}

function normalizeContentwallAlertStrings(value) {
  const source = Array.isArray(value)
    ? value
    : (typeof value === "string" ? value.split(/\n+/) : []);
  const seen = new Set();
  const normalized = [];
  for (const item of source) {
    const isObject = item && typeof item === "object";
    const raw = String(isObject ? item.value : item || "").trim();
    if (!raw) {
      continue;
    }

    const [left, ...rest] = raw.split("|");
    const rawToken = String(left || "").trim().toLowerCase();
    const rawNote = String(rest.join("|") || "").trim().slice(0, 200);
    const autoSource = String(isObject ? item.autoSource : "").trim().toLowerCase();
    const autoKey = String(isObject ? item.autoKey : "").trim().toLowerCase().slice(0, 200);
    const note = String(isObject ? item.note : rawNote).trim().slice(0, 200);

    const pushRule = (tokenValue, noteValue) => {
      const token = String(tokenValue || "").trim().toLowerCase();
      if (token.length < 2 || token.length > 160 || seen.has(token)) {
        return;
      }
      seen.add(token);
      normalized.push({
        value: token,
        note: String(noteValue || "").trim().slice(0, 200),
        autoSource: autoSource || undefined,
        autoKey: autoKey || undefined
      });
    };

    if (rest.length > 0) {
      pushRule(rawToken, note);
      continue;
    }

    raw.split(",").forEach((fragment) => {
      pushRule(fragment, note);
    });
  }

  return normalized.slice(0, CONTENTWALL_DNR_RULE_ID_LIMIT);
}

function normalizeEthereumAddress(value) {
  const next = String(value || "").trim().toLowerCase();
  return /^0x[a-f0-9]{40}$/.test(next) ? next : "";
}

function normalizeEthereumAddressLoose(value) {
  const text = String(value || "").trim().toLowerCase();
  if (!text) {
    return "";
  }

  const exact = normalizeEthereumAddress(text);
  if (exact) {
    return exact;
  }

  const match = text.match(/(?:0x)?([a-f0-9]{40})/i);
  if (!match?.[1]) {
    return "";
  }

  return `0x${String(match[1]).toLowerCase()}`;
}

async function appendTrackedAddressEncounterFromContentwall(payload) {
  if (firewallConfig.cryptoLogMaliciousEthereumEncounters === false) {
    return { ok: true, skipped: true, reason: "encounter logging disabled" };
  }

  const canonicalAddress = normalizeEthereumAddressLoose(payload?.matchedString || "");
  if (!canonicalAddress) {
    return { ok: true, skipped: true, reason: "matched string is not an address" };
  }

  const existingMap = await new Promise((resolve) => {
    storage.local.get({ [CRYPTO_MALICIOUS_ETH_KEY]: {} }, (result) => {
      resolve(result?.[CRYPTO_MALICIOUS_ETH_KEY] && typeof result[CRYPTO_MALICIOUS_ETH_KEY] === "object"
        ? result[CRYPTO_MALICIOUS_ETH_KEY]
        : {});
    });
  });

  const tracked = existingMap[canonicalAddress] && typeof existingMap[canonicalAddress] === "object"
    ? existingMap[canonicalAddress]
    : null;
  if (!tracked) {
    return { ok: true, skipped: true, reason: "address not tracked" };
  }

  const now = new Date().toISOString();
  const previousEncounters = Array.isArray(tracked.encounters) ? tracked.encounters : [];
  const encounter = {
    seenAt: now,
    pageUrl: String(payload?.pageUrl || payload?.url || ""),
    pageHost: String(payload?.pageHost || getFirewallHostFromUrl(payload?.pageUrl || payload?.url || "") || ""),
    note: String(payload?.matchedNote || tracked.note || "").trim().slice(0, 220),
    source: String(payload?.source || "contentwall").trim().slice(0, 64),
    matchType: String(payload?.matchType || "content-page").trim().slice(0, 64),
    matchedString: String(payload?.matchedString || "").trim().slice(0, 220)
  };

  const encounters = [...previousEncounters, encounter].slice(-500);
  const nextMap = {
    ...existingMap,
    [canonicalAddress]: {
      ...tracked,
      address: canonicalAddress,
      lastSeenAt: now,
      sightings: Number.isFinite(tracked?.sightings) ? tracked.sightings + 1 : 1,
      encounters
    }
  };

  await new Promise((resolve) => {
    storage.local.set({ [CRYPTO_MALICIOUS_ETH_KEY]: nextMap }, () => resolve());
  });

  return { ok: true, tracked: true, address: canonicalAddress };
}

async function recordMaliciousEthereumAddressReport(payload) {
  const address = normalizeEthereumAddress(payload?.address || "");
  if (!address) {
    return { ok: false, error: "Invalid ethereum address." };
  }

  const url = String(payload?.url || "").trim();
  const maliciousPrefix = globalThis.AmbigidConstants.ETHERSCAN_MALICIOUS_PREFIX;
  const note = String(payload?.note || maliciousPrefix).trim().slice(0, 220)
    || maliciousPrefix;
  const now = new Date().toISOString();

  const existingMap = await new Promise((resolve) => {
    storage.local.get({ [CRYPTO_MALICIOUS_ETH_KEY]: {} }, (result) => {
      resolve(result?.[CRYPTO_MALICIOUS_ETH_KEY] && typeof result[CRYPTO_MALICIOUS_ETH_KEY] === "object"
        ? result[CRYPTO_MALICIOUS_ETH_KEY]
        : {});
    });
  });

  const previous = existingMap[address] && typeof existingMap[address] === "object"
    ? existingMap[address]
    : null;
  const shouldLogEncounters = firewallConfig.cryptoLogMaliciousEthereumEncounters !== false;
  const previousEncounters = Array.isArray(previous?.encounters) ? previous.encounters : [];
  let encounters = previousEncounters;
  if (shouldLogEncounters) {
    const pageHost = getFirewallHostFromUrl(url);
    encounters = [...previousEncounters, {
      seenAt: now,
      pageUrl: url,
      pageHost,
      note
    }].slice(-500);
  }

  const nextMap = {
    ...existingMap,
    [address]: {
      address,
      note,
      sourceUrl: url || String(previous?.sourceUrl || ""),
      firstSeenAt: String(previous?.firstSeenAt || now),
      lastSeenAt: now,
      sightings: Number.isFinite(previous?.sightings) ? previous.sightings + 1 : 1,
      encounters
    }
  };

  const limitedEntries = Object.values(nextMap)
    .sort((a, b) => String(b?.lastSeenAt || "").localeCompare(String(a?.lastSeenAt || "")))
    .slice(0, 2000);
  const limitedMap = {};
  limitedEntries.forEach((entry) => {
    if (!entry?.address) {
      return;
    }
    limitedMap[String(entry.address).toLowerCase()] = entry;
  });

  await new Promise((resolve) => {
    storage.local.set({ [CRYPTO_MALICIOUS_ETH_KEY]: limitedMap }, () => resolve());
  });

  return { ok: true, address, note };
}

function upsertContentwallRule(ruleList, address, note) {
  const normalized = normalizeContentwallAlertStrings(Array.isArray(ruleList) ? ruleList : []);
  const existing = normalized.find((entry) => entry.value === address);
  if (existing) {
    return normalized;
  }

  return [...normalized, { value: address, note: String(note || "").trim().slice(0, 200) }].slice(0, 500);
}

function upsertContentwallBlockRule(ruleList, address, note) {
  const normalized = normalizeContentwallBlockRules(Array.isArray(ruleList) ? ruleList : []);
  const existing = normalized.find((entry) => entry.value === address);
  if (existing) {
    return normalized;
  }

  return [...normalized, { value: address, note: String(note || "").trim().slice(0, 200) }].slice(0, 500);
}

function getContentwallAlertRuleEntries() {
  return normalizeContentwallAlertStrings(firewallConfig.contentwallAlertStrings);
}

function getContentwallAlertTokens() {
  return getContentwallAlertRuleEntries().map((entry) => entry.value);
}

function getContentwallAlertRuleNote(matchedString) {
  const key = String(matchedString || "").trim().toLowerCase();
  if (!key) {
    return "";
  }

  const matched = getContentwallAlertRuleEntries().find((entry) => entry.value === key);
  return String(matched?.note || "").trim();
}

function getFirewallRegionLabel(regionId) {
  return String(regionId || "")
    .split("-")
    .map((part) => part ? `${part[0].toUpperCase()}${part.slice(1)}` : "")
    .filter(Boolean)
    .join(" ");
}

function mergeContentwallAlertRulesByFirewallSync(baseRules, generatedRules) {
  const manualRules = [];
  const seenManual = new Set();
  const source = normalizeContentwallAlertStrings(baseRules);
  source.forEach((entry) => {
    const token = String(entry?.value || "").trim().toLowerCase();
    if (!token || seenManual.has(token)) {
      return;
    }

    if (String(entry?.autoSource || "").trim().toLowerCase() === "firewall") {
      return;
    }

    seenManual.add(token);
    manualRules.push({ value: token, note: String(entry?.note || "").trim().slice(0, 200) });
  });

  const merged = [...manualRules];
  const seen = new Set(manualRules.map((entry) => entry.value));
  normalizeContentwallAlertStrings(generatedRules).forEach((entry) => {
    const token = entry.value;
    if (!token || seen.has(token)) {
      return;
    }
    seen.add(token);
    merged.push(entry);
  });

  return merged.slice(0, 500);
}

function buildFirewallDerivedContentwallAlertRules() {
  const rules = [];
  const seen = new Set();
  const pushRule = (value, note, autoKey) => {
    const token = String(value || "").trim().toLowerCase();
    if (token.length < 2 || token.length > 160 || seen.has(token)) {
      return;
    }
    seen.add(token);
    rules.push({
      value: token,
      note: String(note || "").trim().slice(0, 200),
      autoSource: "firewall",
      autoKey: String(autoKey || "").trim().toLowerCase().slice(0, 200)
    });
  };

  const enabledListIds = Array.isArray(firewallConfig.firewallEnabledListIds)
    ? firewallConfig.firewallEnabledListIds
    : [];
  enabledListIds.forEach((listId) => {
    const key = String(listId || "").trim();
    const def = FIREWALL_LIST_DEFINITIONS[key];
    if (!def) {
      return;
    }
    const listLabel = String(def.label || key);
    const policySource = String(def.source?.policy || "");
    pushRule(
      key.replace(/_/g, "-").toLowerCase(),
      `Auto from firewall list ${listLabel}${policySource ? ` (${policySource})` : ""}`,
      `firewall-list:${key}`
    );
  });

  const manualCountrySet = new Set(
    (Array.isArray(firewallConfig.firewallBlockedCountries) ? firewallConfig.firewallBlockedCountries : [])
      .map((countryCode) => String(countryCode || "").trim().toLowerCase())
      .filter((countryCode) => /^[a-z]{2}$/.test(countryCode))
  );
  const selectedRegions = (Array.isArray(firewallConfig.firewallBlockedRegions) ? firewallConfig.firewallBlockedRegions : [])
    .map((regionId) => String(regionId || "").trim().toLowerCase())
    .filter((regionId) => Boolean(regionId));

  const countrySources = new Map();
  const attachSource = (countryCode, sourceNote) => {
    const cc = String(countryCode || "").trim().toLowerCase();
    if (!/^[a-z]{2}$/.test(cc)) {
      return;
    }

    const existing = countrySources.get(cc) || new Set();
    existing.add(sourceNote);
    countrySources.set(cc, existing);
  };

  manualCountrySet.forEach((cc) => attachSource(cc, "manual country block"));

  selectedRegions.forEach((regionId) => {
    const regionLabel = getFirewallRegionLabel(regionId);
    const regionCountries = FIREWALL_REGION_COUNTRY_MAP[regionId] || [];
    regionCountries.forEach((countryCode) => {
      attachSource(countryCode, `region block: ${regionLabel}`);
    });
  });

  enabledListIds.forEach((listId) => {
    const key = String(listId || "").trim();
    const def = FIREWALL_LIST_DEFINITIONS[key];
    const label = String(def?.label || key);
    const listSource = String(def?.source?.policy || "");
    (Array.isArray(def?.countryCodes) ? def.countryCodes : []).forEach((countryCode) => {
      attachSource(countryCode, `list block: ${label}${listSource ? ` (${listSource})` : ""}`);
    });
  });

  Array.from(countrySources.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .forEach(([countryCode, sourceSet]) => {
      const sources = Array.from(sourceSet.values());
      const note = `Auto from firewall country ${countryCode.toUpperCase()} via ${sources.join(" + ")}`;
      pushRule(`.${countryCode}`, note, `firewall-country:${countryCode}`);
    });

  return rules.slice(0, 500);
}

function shouldBlockByContentwallUrl(detailsOrUrl) {
  if (firewallConfig.contentwallEnabled !== true) {
    return { blocked: false, listId: "", host: "" };
  }

  const details = (detailsOrUrl && typeof detailsOrUrl === "object")
    ? detailsOrUrl
    : { url: String(detailsOrUrl || "") };
  const requestUrl = String(details?.url || "");
  const lowerUrl = requestUrl.toLowerCase();
  if (!lowerUrl) {
    return { blocked: false, listId: "", host: "" };
  }

  const ruleEntry = getContentwallRuleEntries().find((entry) => lowerUrl.includes(entry.value));
  if (!ruleEntry) {
    return { blocked: false, listId: "", host: getFirewallHostFromUrl(requestUrl) };
  }

  const token = ruleEntry.value;

  return {
    blocked: true,
    listId: `contentwall:url:${token.slice(0, 64)}`,
    host: getFirewallHostFromUrl(requestUrl),
    matchType: "content-url",
    matchedString: token,
    matchedNote: ruleEntry.note || ""
  };
}

function canUseFirewallDnr() {
  return Boolean(
    dnrApi?.updateDynamicRules
    && dnrApi?.getDynamicRules
  );
}

function isFirewallDnrRuleId(ruleId) {
  return Number.isInteger(ruleId)
    && ruleId >= FIREWALL_DNR_RULE_ID_BASE
    && ruleId < (FIREWALL_DNR_RULE_ID_BASE + FIREWALL_DNR_RULE_ID_LIMIT);
}

function isContentwallDnrRuleId(ruleId) {
  return Number.isInteger(ruleId)
    && ruleId >= CONTENTWALL_DNR_RULE_ID_BASE
    && ruleId < (CONTENTWALL_DNR_RULE_ID_BASE + CONTENTWALL_DNR_RULE_ID_LIMIT);
}

function buildFirewallCountryRegex(countryCode) {
  const cc = String(countryCode || "").toLowerCase();
  return `^https?:\\/\\/(?:[^\\/]+\\.)?${cc}(?:[\\/:?#]|$)`;
}

function buildFirewallDnrRules(countryCodes) {
  const normalized = Array.isArray(countryCodes)
    ? countryCodes
      .map((countryCode) => String(countryCode || "").trim().toLowerCase())
      .filter((cc) => /^[a-z]{2}$/.test(cc))
    : [];

  return normalized.slice(0, FIREWALL_DNR_RULE_ID_LIMIT).map((countryCode, index) => ({
    id: FIREWALL_DNR_RULE_ID_BASE + index,
    priority: 1,
    action: { type: "block" },
    condition: {
      regexFilter: buildFirewallCountryRegex(countryCode),
      resourceTypes: DNR_RESOURCE_TYPES
    }
  }));
}

function buildContentwallDnrRules(blockStrings) {
  const normalized = normalizeContentwallBlockRules(blockStrings);
  return normalized.slice(0, CONTENTWALL_DNR_RULE_ID_LIMIT).map((entry, index) => ({
    id: CONTENTWALL_DNR_RULE_ID_BASE + index,
    priority: 2,
    action: { type: "block" },
    condition: {
      urlFilter: entry.value,
      resourceTypes: DNR_RESOURCE_TYPES
    }
  }));
}

async function clearFirewallDnrRules() {
  if (!canUseFirewallDnr()) {
    firewallDnrActive = false;
    return false;
  }

  const dynamicRules = await dnrGetDynamicRules();
  const removeRuleIds = (dynamicRules || [])
    .map((rule) => rule?.id)
    .filter((ruleId) => isFirewallDnrRuleId(ruleId) || isContentwallDnrRuleId(ruleId));

  if (removeRuleIds.length > 0) {
    await dnrUpdateDynamicRules({
      removeRuleIds,
      addRules: []
    });
  }

  firewallDnrActive = false;
  return true;
}

async function clearContentwallDnrRules() {
  if (!canUseFirewallDnr()) {
    return false;
  }

  const dynamicRules = await dnrGetDynamicRules();
  const removeRuleIds = (dynamicRules || [])
    .map((rule) => rule?.id)
    .filter((ruleId) => isContentwallDnrRuleId(ruleId));

  if (removeRuleIds.length > 0) {
    await dnrUpdateDynamicRules({
      removeRuleIds,
      addRules: []
    });
  }

  return true;
}

async function applyFirewallDnrRules(countryCodes) {
  if (!canUseFirewallDnr()) {
    firewallDnrActive = false;
    return false;
  }

  const dynamicRules = await dnrGetDynamicRules();
  const removeRuleIds = (dynamicRules || [])
    .map((rule) => rule?.id)
    .filter((ruleId) => isFirewallDnrRuleId(ruleId));
  const addRules = buildFirewallDnrRules(countryCodes);

  await dnrUpdateDynamicRules({
    removeRuleIds,
    addRules
  });

  firewallDnrActive = addRules.length > 0;
  return firewallDnrActive;
}

async function applyContentwallDnrRules(blockStrings) {
  if (!canUseFirewallDnr()) {
    return false;
  }

  const dynamicRules = await dnrGetDynamicRules();
  const removeRuleIds = (dynamicRules || [])
    .map((rule) => rule?.id)
    .filter((ruleId) => isContentwallDnrRuleId(ruleId));
  const addRules = firewallConfig.contentwallEnabled === true
    ? buildContentwallDnrRules(blockStrings)
    : [];

  await dnrUpdateDynamicRules({
    removeRuleIds,
    addRules
  });

  return addRules.length > 0;
}

async function fetchCountryCidrRanges(countryCode) {
  const response = await fetch(getFirewallCountryZoneUrl(countryCode), { cache: "no-store" });
  if (!response.ok) {
    throw new Error(`Failed to fetch ${countryCode.toUpperCase()} zone list`);
  }

  const text = await response.text();
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const ranges = [];
  lines.forEach((cidr) => {
    const parsed = cidrToRange(cidr);
    if (parsed) {
      ranges.push(parsed);
    }
  });
  return ranges;
}

async function refreshFirewallCacheFromSources(extraCountryCodes = []) {
  const next = {
    updatedAt: new Date().toISOString(),
    lists: {},
    countryRangesByCode: {}
  };

  const countryCodesToFetch = new Set();
  const entries = Object.values(FIREWALL_LIST_DEFINITIONS);
  for (const definition of entries) {
    for (const countryCode of definition.countryCodes) {
      countryCodesToFetch.add(String(countryCode || "").toLowerCase());
    }
  }

  (Array.isArray(extraCountryCodes) ? extraCountryCodes : []).forEach((countryCode) => {
    const cc = String(countryCode || "").trim().toLowerCase();
    if (/^[a-z]{2}$/.test(cc)) {
      countryCodesToFetch.add(cc);
    }
  });

  for (const countryCode of countryCodesToFetch) {
    try {
      const countryRanges = await fetchCountryCidrRanges(countryCode);
      next.countryRangesByCode[countryCode] = countryRanges;
    } catch (error) {
      console.warn(`Firewall feed fetch failed for ${countryCode}`, error);
      next.countryRangesByCode[countryCode] = [];
    }
  }

  for (const definition of entries) {
    const allRanges = [];
    definition.countryCodes.forEach((countryCode) => {
      const cc = String(countryCode || "").toLowerCase();
      const ranges = next.countryRangesByCode[cc] || [];
      allRanges.push(...ranges);
    });

    next.lists[definition.id] = {
      id: definition.id,
      label: definition.label,
      source: definition.source,
      countryCodes: [...definition.countryCodes],
      domainSuffixes: buildFirewallDomainSuffixes(definition.countryCodes),
      ipRanges: allRanges
    };
  }

  firewallCache = next;
  await new Promise((resolve) => {
    storage.local.set({ [FIREWALL_CACHE_KEY]: firewallCache }, () => resolve(true));
  });

  return firewallCache;
}

async function ensureFirewallCacheLoaded() {
  if (firewallCache?.updatedAt && firewallCache?.lists && Object.keys(firewallCache.lists).length > 0) {
    return firewallCache;
  }

  const loaded = await new Promise((resolve) => {
    storage.local.get({ [FIREWALL_CACHE_KEY]: null }, (result) => {
      resolve(result?.[FIREWALL_CACHE_KEY] || null);
    });
  });

  if (loaded?.updatedAt && loaded?.lists && Object.keys(loaded.lists).length > 0) {
    firewallCache = loaded;
    return firewallCache;
  }

  return refreshFirewallCacheFromSources(getEffectiveFirewallBlockedCountries());
}

async function loadFirewallStats() {
  const loaded = await new Promise((resolve) => {
    storage.local.get({ [FIREWALL_STATS_KEY]: null }, (result) => {
      resolve(result?.[FIREWALL_STATS_KEY] || null);
    });
  });

  if (loaded && typeof loaded === "object") {
    const blockedByList = loaded.blockedByList && typeof loaded.blockedByList === "object"
      ? loaded.blockedByList
      : {};
    firewallStats = {
      blockedRequests: Number.isFinite(loaded.blockedRequests) ? loaded.blockedRequests : 0,
      blockedByList: {
        "state-sponsors-terrorism": Number.isFinite(blockedByList["state-sponsors-terrorism"])
          ? blockedByList["state-sponsors-terrorism"]
          : 0,
        ofac: Number.isFinite(blockedByList.ofac) ? blockedByList.ofac : 0
      },
      lastBlockedHost: String(loaded.lastBlockedHost || ""),
      lastBlockedPageHost: String(loaded.lastBlockedPageHost || ""),
      lastBlockedListId: String(loaded.lastBlockedListId || ""),
      lastBlockedAt: loaded.lastBlockedAt || null
    };
  }
}

function persistFirewallStats() {
  storage.local.set({ [FIREWALL_STATS_KEY]: firewallStats }, () => {
    void runtime?.lastError;
  });
}

function shouldBlockByFirewall(detailsOrUrl) {
  if (firewallConfig.firewallEnabled === false) {
    return false;
  }

  const details = (detailsOrUrl && typeof detailsOrUrl === "object")
    ? detailsOrUrl
    : { url: String(detailsOrUrl || "") };
  const requestUrl = String(details?.url || "");

  if (consumeFirewallBypassTicket(details, requestUrl)) {
    return { blocked: false, listId: "", host: getFirewallHostFromUrl(requestUrl), bypassed: true };
  }

  const host = getFirewallHostFromUrl(requestUrl);
  if (!host) {
    return false;
  }

  const listIds = Array.isArray(firewallConfig.firewallEnabledListIds)
    ? firewallConfig.firewallEnabledListIds
    : [];

  for (const listId of listIds) {
    const list = firewallCache?.lists?.[listId];
    if (!list) {
      continue;
    }

    if (hostMatchesDomainSuffix(host, Array.isArray(list.domainSuffixes) ? list.domainSuffixes : [])) {
      return { blocked: true, listId, host, matchType: "domain" };
    }

    if (isIpv4Host(host) && ipInRanges(host, Array.isArray(list.ipRanges) ? list.ipRanges : [])) {
      return { blocked: true, listId, host, matchType: "ip" };
    }
  }

  const effectiveCountries = getEffectiveFirewallBlockedCountries();
  for (const countryCode of effectiveCountries) {
    const suffix = `.${countryCode}`;
    if (hostMatchesDomainSuffix(host, [suffix])) {
      return { blocked: true, listId: `country:${countryCode}`, host, matchType: "country-domain" };
    }

    if (isIpv4Host(host)) {
      const ranges = firewallCache?.countryRangesByCode?.[countryCode] || [];
      if (ipInRanges(host, ranges)) {
        return { blocked: true, listId: `country:${countryCode}`, host, matchType: "country-ip" };
      }
    }
  }

  return { blocked: false, listId: "", host };
}

function shouldBlockByFirewallOrContent(detailsOrUrl) {
  const contentwallResult = shouldBlockByContentwallUrl(detailsOrUrl);
  if (contentwallResult?.blocked) {
    return contentwallResult;
  }

  return shouldBlockByFirewall(detailsOrUrl);
}

function isFirewallOrContentwallEnabled() {
  if (firewallConfig.contentwallEnabled === true && getContentwallRuleTokens().length > 0) {
    return true;
  }

  return firewallConfig.firewallEnabled !== false;
}

function firewallOnBeforeRequest(details) {
  const result = shouldBlockByFirewallOrContent(details);
  if (!result?.blocked) {
    return {};
  }

  const source = String(result?.matchType || "").startsWith("content-")
    ? "contentwall-url"
    : "webRequest";
  recordFirewallBlockEvent(details, result, source);
  return { cancel: true };
}

function recordFirewallBlockEvent(details, result, source = "firewall") {
  if (!result?.blocked) {
    return;
  }

  if (source === "contentwall-alert") {
    return;
  }

  const pageHost = getFirewallPageHostFromDetails(details);
  const pageUrl = getFirewallPageUrlFromDetails(details);
  const blockedHost = result.host || getFirewallHostFromUrl(details?.url || "");

  firewallStats.blockedRequests += 1;
  if (!firewallStats.blockedByList || typeof firewallStats.blockedByList !== "object") {
    firewallStats.blockedByList = {};
  }
  firewallStats.blockedByList[result.listId] = Number.isFinite(firewallStats.blockedByList[result.listId])
    ? firewallStats.blockedByList[result.listId] + 1
    : 1;
  firewallStats.lastBlockedHost = blockedHost;
  firewallStats.lastBlockedPageHost = pageHost;
  firewallStats.lastBlockedListId = result.listId || "";
  firewallStats.lastBlockedAt = new Date().toISOString();
  persistFirewallStats();
  appendFirewallLogEntry({
    blockedAt: firewallStats.lastBlockedAt,
    blockedHost,
    pageHost,
    pageUrl,
    matchedNote: String(result?.matchedNote || ""),
    listId: result.listId || "firewall",
    matchType: result.matchType || "domain",
    requestType: String(details?.type || "other"),
    source,
    url: String(details?.url || "")
  });
  if (String(result?.matchType || "").startsWith("content-")) {
    void appendTrackedAddressEncounterFromContentwall({
      matchedString: String(result?.matchedString || ""),
      matchedNote: String(result?.matchedNote || ""),
      pageUrl,
      pageHost,
      url: String(details?.url || ""),
      source: String(source || "contentwall-block"),
      matchType: String(result?.matchType || "content-page")
    });
  }
  maybeNotifyFirewallBlocked(details, result, source);
  if (source !== "contentwall-overlay") {
    maybeShowFirewallInformativePage(details, result, source);
  }
}

function recordContentwallAlertEvent(details, payload) {
  const pageHost = getFirewallPageHostFromDetails(details);
  const pageUrl = getFirewallPageUrlFromDetails(details) || String(payload?.url || details?.url || "");
  const matchedString = String(payload?.matchedString || "");
  const matchedNote = String(payload?.matchedNote || "");
  appendContentwallAlertLogEntry({
    detectedAt: new Date().toISOString(),
    host: getFirewallHostFromUrl(payload?.url || details?.url || ""),
    pageHost,
    pageUrl,
    listId: String(payload?.listId || "contentwall-alert"),
    matchType: String(payload?.matchType || "content-page"),
    matchedString,
    matchedNote,
    url: String(payload?.url || details?.url || "")
  });
  void appendTrackedAddressEncounterFromContentwall({
    matchedString,
    matchedNote,
    pageUrl,
    pageHost,
    url: String(payload?.url || details?.url || ""),
    source: "contentwall-alert",
    matchType: String(payload?.matchType || "content-page")
  });
}

function firewallOnRequestError(details) {
  if (!firewallDnrActive || !isFirewallOrContentwallEnabled()) {
    return;
  }

  const errorText = String(details?.error || "").toLowerCase();
  if (!errorText.includes("blocked")) {
    return;
  }

  const result = shouldBlockByFirewallOrContent(details);
  if (!result?.blocked) {
    return;
  }

  const source = String(result?.matchType || "").startsWith("content-")
    ? "contentwall-dnr-error"
    : "dnr-error";
  recordFirewallBlockEvent(details, result, source);
}

function firewallOnNavigationError(details) {
  if (!firewallDnrActive || !isFirewallOrContentwallEnabled()) {
    return;
  }

  if (!Number.isInteger(details?.tabId) || details.tabId < 0) {
    return;
  }

  const errorText = String(details?.error || "").toLowerCase();
  if (!errorText.includes("blocked")) {
    return;
  }

  const frameId = Number.isInteger(details?.frameId) ? details.frameId : -1;
  if (frameId !== 0) {
    return;
  }

  const result = shouldBlockByFirewallOrContent({
    tabId: details.tabId,
    frameId: details.frameId,
    url: details.url,
    type: "main_frame"
  });
  if (!result?.blocked) {
    return;
  }

  const source = String(result?.matchType || "").startsWith("content-")
    ? "contentwall-navigation-error"
    : "navigation-error";
  recordFirewallBlockEvent({
    tabId: details.tabId,
    url: details.url,
    type: "main_frame"
  }, result, source);
}

function renderInjectedFirewallBlockedPopup(payload) {
  const old = document.getElementById("ambigid-firewall-block-popup");
  if (old) {
    old.remove();
  }

  const wrapper = document.createElement("aside");
  wrapper.id = "ambigid-firewall-block-popup";
  wrapper.style.position = "fixed";
  wrapper.style.left = "16px";
  wrapper.style.top = "16px";
  wrapper.style.zIndex = "2147483647";
  wrapper.style.width = "380px";
  wrapper.style.maxWidth = "calc(100vw - 24px)";
  wrapper.style.border = "1px solid #f5c2c2";
  wrapper.style.borderRadius = "14px";
  wrapper.style.padding = "12px";
  wrapper.style.background = "#fff8f8";
  wrapper.style.boxShadow = "0 12px 26px rgba(88, 24, 24, 0.18)";
  wrapper.style.color = "#2f1515";
  wrapper.style.fontFamily = '"Segoe UI", sans-serif';

  const iconUrl = String(payload?.iconUrl || "").trim();
  const host = String(payload?.host || location.hostname || "unknown").trim();
  const pageHost = String(payload?.pageHost || "").trim();
  const listId = String(payload?.listId || "firewall").trim();
  const matchType = String(payload?.matchType || "domain").trim();
  const requestType = String(payload?.requestType || "other").trim();
  const blockedAt = payload?.blockedAt ? new Date(payload.blockedAt).toLocaleTimeString() : "just now";

  wrapper.innerHTML = [
    '<div style="display:flex;align-items:center;gap:8px;margin:0 0 8px;">',
    iconUrl
      ? `<img data-ambigid-popup-icon="1" src="${iconUrl}" alt="Ambigid" style="width:18px;height:18px;border-radius:5px;">`
      : "",
    '<div style="font-size:11px;font-weight:700;color:#b42318;letter-spacing:0.02em;text-transform:uppercase;">Ambigid Suite Firewall</div>',
    '</div>',
    '<div style="font-weight:700;font-size:14px;margin-bottom:6px;">Request blocked</div>',
    `<div style="font-size:11px;color:#7d3737;margin-bottom:8px;">Time: ${blockedAt} | Type: ${requestType}</div>`,
    `<div style="font-size:12px;line-height:1.4;margin-bottom:6px;"><strong>Host</strong>: ${host}</div>`,
    `<div style="font-size:12px;line-height:1.4;margin-bottom:6px;"><strong>Triggered by page</strong>: ${pageHost || "-"}</div>`,
    `<div style="font-size:12px;line-height:1.4;margin-bottom:6px;"><strong>Rule</strong>: ${listId}</div>`,
    `<div style="font-size:12px;line-height:1.4;margin-bottom:10px;"><strong>Match</strong>: ${matchType}</div>`,
    '<button id="ambigid-firewall-close" style="border:0;border-radius:10px;padding:8px;background:#b42318;color:#fff;width:100%;cursor:pointer;">Close</button>'
  ].join("");

  wrapper.querySelector("#ambigid-firewall-close")?.addEventListener("click", () => {
    wrapper.remove();
  });

  const iconElement = wrapper.querySelector("[data-ambigid-popup-icon='1']");
  iconElement?.addEventListener("error", () => {
    iconElement.remove();
  });

  document.body.appendChild(wrapper);
  setTimeout(() => {
    const current = document.getElementById("ambigid-firewall-block-popup");
    if (current) {
      current.remove();
    }
  }, 6000);
}

function shouldNotifyFirewallBlocked(tabId, result, requestType) {
  if (!Number.isInteger(tabId) || tabId < 0) {
    return false;
  }

  const host = String(result?.host || "").toLowerCase();
  const listId = String(result?.listId || "");
  const key = `${tabId}|${host}|${listId}|${String(requestType || "other")}`;
  const now = Date.now();
  const previous = firewallNotifyKeyTime.get(key) || 0;
  if (now - previous < FIREWALL_NOTIFY_COOLDOWN_MS) {
    return false;
  }

  firewallNotifyKeyTime.set(key, now);
  return true;
}

function showFirewallBlockedDesktopNotification(payload) {
  if (!notificationsApi?.create) {
    return;
  }

  const notificationId = `ambigid-firewall-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const message = `Blocked: ${payload.host || "unknown"}\nPage: ${payload.pageHost || "-"}\nRule: ${payload.listId || "firewall"}`;

  notificationsApi.create(notificationId, {
    type: "basic",
    iconUrl: payload.iconUrl || EXTENSION_ICON_URL,
    title: "Ambigid Suite Firewall blocked request",
    message
  }, () => {
    void runtime?.lastError;
  });
}

function maybeNotifyFirewallBlocked(details, result, source = "firewall") {
  const tabId = Number.isInteger(details?.tabId) && details.tabId >= 0 ? details.tabId : null;
  if (tabId === null) {
    return;
  }

  const requestType = String(details?.type || "other");
  if (!shouldNotifyFirewallBlocked(tabId, result, requestType)) {
    return;
  }

  const payload = {
    host: result.host || getFirewallHostFromUrl(details?.url || ""),
    pageHost: getFirewallPageHostFromDetails(details),
    listId: result.listId || "firewall",
    matchType: result.matchType || "domain",
    requestType,
    source,
    blockedAt: new Date().toISOString(),
    iconUrl: EXTENSION_ICON_URL
  };

  showFirewallBlockedDesktopNotification(payload);

  if (!tabs?.sendMessage) {
    return;
  }

  tabs.sendMessage(tabId, {
    type: "FIREWALL_BLOCKED",
    payload
  }, () => {
    const err = runtime?.lastError;
    if (!err || !scripting?.executeScript) {
      return;
    }

    scripting.executeScript({
      target: { tabId },
      func: renderInjectedFirewallBlockedPopup,
      args: [payload]
    }, () => {
      void runtime?.lastError;
    });
  });
}

function unregisterFirewallErrorHook() {
  if (!webRequestApi?.onErrorOccurred || !firewallErrorHookActive) {
    firewallErrorHookActive = false;
    return;
  }

  try {
    webRequestApi.onErrorOccurred.removeListener(firewallOnRequestError);
  } catch {
    // Ignore stale remove errors.
  }
  firewallErrorHookActive = false;
}

function registerFirewallErrorHook() {
  if (!webRequestApi?.onErrorOccurred?.addListener) {
    return false;
  }

  unregisterFirewallErrorHook();

  try {
    webRequestApi.onErrorOccurred.addListener(
      firewallOnRequestError,
      { urls: ["<all_urls>"] }
    );
    firewallErrorHookActive = true;
    return true;
  } catch {
    firewallErrorHookActive = false;
    return false;
  }
}

function unregisterFirewallNavigationErrorHook() {
  if (!webNavigationApi?.onErrorOccurred || !firewallNavigationErrorHookActive) {
    firewallNavigationErrorHookActive = false;
    return;
  }

  try {
    webNavigationApi.onErrorOccurred.removeListener(firewallOnNavigationError);
  } catch {
    // Ignore stale remove errors.
  }
  firewallNavigationErrorHookActive = false;
}

function registerFirewallNavigationErrorHook() {
  if (!webNavigationApi?.onErrorOccurred?.addListener) {
    return false;
  }

  unregisterFirewallNavigationErrorHook();

  try {
    webNavigationApi.onErrorOccurred.addListener(
      firewallOnNavigationError,
      { url: [{ schemes: ["http", "https"] }] }
    );
    firewallNavigationErrorHookActive = true;
    return true;
  } catch {
    firewallNavigationErrorHookActive = false;
    return false;
  }
}

function unregisterFirewallHook() {
  if (!webRequestApi?.onBeforeRequest || !firewallHookActive) {
    firewallHookActive = false;
    return;
  }

  try {
    webRequestApi.onBeforeRequest.removeListener(firewallOnBeforeRequest);
  } catch {
    // Ignore stale remove errors.
  }
  firewallHookActive = false;
}

function registerFirewallHook() {
  if (!webRequestApi?.onBeforeRequest?.addListener) {
    return false;
  }

  unregisterFirewallHook();

  try {
    webRequestApi.onBeforeRequest.addListener(
      firewallOnBeforeRequest,
      { urls: ["<all_urls>"] },
      ["blocking"]
    );
    firewallHookActive = true;
    return true;
  } catch {
    firewallHookActive = false;
    return false;
  }
}

async function refreshFirewallSettingsFromStorage() {
  const settings = await AmbigidShared.getSettings();
  firewallConfig = {
    firewallEnabled: settings.firewallEnabled !== false,
    firewallEnabledListIds: Array.isArray(settings.firewallEnabledListIds)
      ? settings.firewallEnabledListIds
      : [],
    firewallBlockedCountries: Array.isArray(settings.firewallBlockedCountries)
      ? settings.firewallBlockedCountries
      : [],
    firewallBlockedRegions: Array.isArray(settings.firewallBlockedRegions)
      ? settings.firewallBlockedRegions
      : [],
    firewallBlockingMode: settings.firewallBlockingMode === "informative"
      ? "informative"
      : (settings.firewallBlockingMode === "soft" ? "soft" : "hard"),
    firewallLogEnabled: settings.firewallLogEnabled === true,
    firewallLogMaxLines: Number.isFinite(settings.firewallLogMaxLines)
      ? settings.firewallLogMaxLines
      : 250,
    contentwallEnabled: settings.contentwallEnabled === true,
    contentwallScanPageText: settings.contentwallScanPageText !== false,
    contentwallBlockStrings: Array.isArray(settings.contentwallBlockStrings)
      ? settings.contentwallBlockStrings
      : [],
    contentwallAutoInjectFirewallAlerts: settings.contentwallAutoInjectFirewallAlerts === true,
    contentwallAlertStrings: Array.isArray(settings.contentwallAlertStrings)
      ? settings.contentwallAlertStrings
      : [],
    contentwallAlertLogEnabled: settings.contentwallAlertLogEnabled === true,
    contentwallAlertLogMaxLines: Number.isFinite(settings.contentwallAlertLogMaxLines)
      ? settings.contentwallAlertLogMaxLines
      : 250,
    cryptoTrackMaliciousEthereumAddresses: settings.cryptoTrackMaliciousEthereumAddresses === true,
    cryptoLogMaliciousEthereumEncounters: settings.cryptoLogMaliciousEthereumEncounters !== false,
    cryptoAutoCreateContentwallAlertForMaliciousEthereumAddresses: settings.cryptoAutoCreateContentwallAlertForMaliciousEthereumAddresses === true,
    cryptoAutoCreateContentwallBlockForMaliciousEthereumAddresses: settings.cryptoAutoCreateContentwallBlockForMaliciousEthereumAddresses === true
  };
  applyFirewallLogCap();
  applyContentwallAlertLogCap();
  return firewallConfig;
}

async function configureFirewallBlocking() {
  await refreshFirewallSettingsFromStorage();
  await refreshFirewallCacheFromSources(getEffectiveFirewallBlockedCountries());

  const hasEnabledLists = Array.isArray(firewallConfig.firewallEnabledListIds)
    && firewallConfig.firewallEnabledListIds.length > 0;
  const hasCountryBlocks = getEffectiveFirewallBlockedCountries().length > 0;
  const hasContentwallRules = firewallConfig.contentwallEnabled === true
    && getContentwallRuleTokens().length > 0;

  if (String(firewallConfig.firewallBlockingMode || "hard").toLowerCase() === "soft") {
    unregisterFirewallHook();
    unregisterFirewallErrorHook();
    unregisterFirewallNavigationErrorHook();
    await clearFirewallDnrRules();
    await clearAllFirewallRiskDnrRules();
    firewallEnforcementMode = "soft-pending";
    return false;
  }

  if ((firewallConfig.firewallEnabled === false && !hasContentwallRules) || (!hasEnabledLists && !hasCountryBlocks && !hasContentwallRules)) {
    unregisterFirewallHook();
    unregisterFirewallErrorHook();
    unregisterFirewallNavigationErrorHook();
    await clearFirewallDnrRules();
    await clearAllFirewallRiskDnrRules();
    firewallEnforcementMode = "inactive";
    return false;
  }

  const dnrCountries = getFirewallDnrCountryCodes();
  const contentwallTokens = getContentwallRuleTokens();
  let dnrActive = false;
  if (canUseFirewallDnr()) {
    try {
      const firewallDnrEnabled = await applyFirewallDnrRules(dnrCountries);
      const contentwallDnrEnabled = await applyContentwallDnrRules(contentwallTokens);
      dnrActive = firewallDnrEnabled || contentwallDnrEnabled;
    } catch (error) {
      console.warn("Failed to apply firewall DNR rules", error);
      dnrActive = false;
    }
  }

  let hookActive = false;
  if (IS_CHROMIUM_MV3) {
    unregisterFirewallHook();
  } else {
    hookActive = registerFirewallHook();
  }

  let errorHookActive = false;
  let navigationErrorHookActive = false;
  if (dnrActive) {
    errorHookActive = registerFirewallErrorHook();
    navigationErrorHookActive = registerFirewallNavigationErrorHook();
  } else {
    unregisterFirewallErrorHook();
    unregisterFirewallNavigationErrorHook();
  }

  firewallEnforcementMode = dnrActive && hookActive
    ? "dnr+webRequest"
    : (dnrActive ? "dnr" : (hookActive ? "webRequest" : "inactive"));
  return dnrActive || hookActive || errorHookActive || navigationErrorHookActive;
}

function getFirewallStatusPayload() {
  return {
    active: firewallHookActive || firewallDnrActive,
    enforcementMode: firewallEnforcementMode,
    settings: {
      firewallEnabled: firewallConfig.firewallEnabled !== false,
      firewallEnabledListIds: Array.isArray(firewallConfig.firewallEnabledListIds)
        ? firewallConfig.firewallEnabledListIds
        : [],
      firewallBlockedCountries: Array.isArray(firewallConfig.firewallBlockedCountries)
        ? firewallConfig.firewallBlockedCountries
        : [],
      firewallBlockedRegions: Array.isArray(firewallConfig.firewallBlockedRegions)
        ? firewallConfig.firewallBlockedRegions
        : [],
      firewallBlockingMode: String(firewallConfig.firewallBlockingMode || "hard"),
      firewallLogEnabled: firewallConfig.firewallLogEnabled === true,
      firewallLogMaxLines: Number.isFinite(firewallConfig.firewallLogMaxLines)
        ? firewallConfig.firewallLogMaxLines
        : 250,
      contentwallEnabled: firewallConfig.contentwallEnabled === true,
      contentwallScanPageText: firewallConfig.contentwallScanPageText !== false,
      contentwallBlockStrings: getContentwallRuleTokens(),
      contentwallAutoInjectFirewallAlerts: firewallConfig.contentwallAutoInjectFirewallAlerts === true,
      contentwallAlertStrings: getContentwallAlertTokens(),
      contentwallRules: getContentwallRuleEntries(),
      contentwallAlertRules: getContentwallAlertRuleEntries(),
      contentwallAlertLogEnabled: firewallConfig.contentwallAlertLogEnabled === true,
      contentwallAlertLogMaxLines: Number.isFinite(firewallConfig.contentwallAlertLogMaxLines)
        ? firewallConfig.contentwallAlertLogMaxLines
        : 250,
      cryptoTrackMaliciousEthereumAddresses: firewallConfig.cryptoTrackMaliciousEthereumAddresses === true,
      cryptoLogMaliciousEthereumEncounters: firewallConfig.cryptoLogMaliciousEthereumEncounters !== false,
      cryptoAutoCreateContentwallAlertForMaliciousEthereumAddresses: firewallConfig.cryptoAutoCreateContentwallAlertForMaliciousEthereumAddresses === true,
      cryptoAutoCreateContentwallBlockForMaliciousEthereumAddresses: firewallConfig.cryptoAutoCreateContentwallBlockForMaliciousEthereumAddresses === true
    },
    cache: {
      updatedAt: firewallCache?.updatedAt || null,
      lists: firewallCache?.lists || {}
    },
    stats: firewallStats,
    logs: firewallLogEntries,
    contentwallAlertLogs: contentwallAlertLogEntries,
    definitions: FIREWALL_LIST_DEFINITIONS,
    regionCountryMap: FIREWALL_REGION_COUNTRY_MAP
  };
}

function resolveUserAgentPool(config) {
  const selectedIds = Array.isArray(config.userAgentPoolIds) ? config.userAgentPoolIds : [];
  const fromSelected = selectedIds
    .map((id) => AmbigidShared.getUserAgentProfileById(id))
    .filter(Boolean);

  if (fromSelected.length > 0) {
    return fromSelected;
  }

  return AmbigidShared.USER_AGENT_PROFILES;
}

function getUserAgentProfileFromValue(value) {
  if (!value) {
    return null;
  }
  
  if (/^0x[0-9a-f]{254}$/i.test(String(value))) {
    return {
      id: "crypto-ua-256",
      label: "Cryptographic UA / 256-char",
      value: String(value)
    };
  }

  const found = AmbigidShared.getFixedUserAgentProfiles(userAgentConfig.userAgentCustomProfiles).find((profile) => profile.value === value);
  if (found) {
    return found;
  }

  const ua = String(value);
  const lower = ua.toLowerCase();
  let browser = "Browser";
  let version = "";
  let platform = "Unknown";

  if (/edg\/(\d+)/i.test(ua)) {
    browser = "Edge";
    version = ua.match(/edg\/(\d+)/i)?.[1] || "";
  } else if (/firefox\/(\d+)/i.test(ua)) {
    browser = "Firefox";
    version = ua.match(/firefox\/(\d+)/i)?.[1] || "";
  } else if (/chrome\/(\d+)/i.test(ua) && !/edg\//i.test(ua)) {
    browser = "Chrome";
    version = ua.match(/chrome\/(\d+)/i)?.[1] || "";
  } else if (/version\/(\d+(?:\.\d+)?).*safari/i.test(ua) && !/chrome\//i.test(ua)) {
    browser = "Safari";
    version = ua.match(/version\/(\d+(?:\.\d+)?)/i)?.[1] || "";
  }

  if (lower.includes("windows")) {
    platform = "Windows";
  } else if (lower.includes("mac os x") || lower.includes("macintosh")) {
    platform = "macOS";
  } else if (lower.includes("android")) {
    platform = "Android";
  } else if (lower.includes("iphone") || lower.includes("ipad") || lower.includes("ios")) {
    platform = "iOS";
  } else if (lower.includes("linux") || lower.includes("x11")) {
    platform = "Linux";
  }

  const versionLabel = version ? ` ${version}` : "";
  const inferredLabel = `${browser}${versionLabel} / ${platform}`;

  return {
    id: `detected-${browser.toLowerCase()}-${platform.toLowerCase()}`,
    label: inferredLabel,
    value: ua
  };
}

function toBrowserAgentMetadata(userAgentValue, modeOverride) {
  const profile = getUserAgentProfileFromValue(userAgentValue);
  if (!profile?.value) {
    return null;
  }

  return {
    id: profile.id || "",
    label: profile.label || "User-Agent",
    value: profile.value,
    mode: modeOverride || userAgentConfig.mode || "off"
  };
}

function captureLastUserAgentForTab(details, targetUserAgent) {
  const tabId = Number.isInteger(details?.tabId) && details.tabId >= 0 ? details.tabId : null;
  if (tabId === null || !targetUserAgent) {
    return;
  }

  const profile = getUserAgentProfileFromValue(targetUserAgent);
  if (!profile) {
    return;
  }

  tabLastUserAgentProfile.set(tabId, {
    id: profile.id || "",
    label: profile.label || "User-Agent",
    value: profile.value || targetUserAgent,
    mode: userAgentConfig.mode || "off",
    capturedAt: Date.now()
  });
}

async function getCurrentPublicIp() {
  const now = Date.now();
  if (cachedPublicIp && now - cachedPublicIpAt < PUBLIC_IP_CACHE_MS) {
    return cachedPublicIp;
  }

  try {
    const response = await fetch("https://api64.ipify.org?format=json", { cache: "no-store" });
    if (!response.ok) {
      return cachedPublicIp || "unavailable";
    }

    const data = await response.json();
    const ip = String(data?.ip || "").trim();
    if (!ip) {
      return cachedPublicIp || "unavailable";
    }

    cachedPublicIp = ip;
    cachedPublicIpAt = now;
    return ip;
  } catch {
    return cachedPublicIp || "unavailable";
  }
}

function maybeNotifyUserAgentSwitch(details, userAgentValue, source = "request") {
  const tabId = Number.isInteger(details?.tabId) && details.tabId >= 0 ? details.tabId : null;
  if (tabId === null || !userAgentValue || !tabs?.sendMessage) {
    return;
  }

  const previous = tabLastAnnouncedUserAgent.get(tabId) || "";
  if (previous === userAgentValue) {
    return;
  }
  tabLastAnnouncedUserAgent.set(tabId, userAgentValue);

  const profile = getUserAgentProfileFromValue(userAgentValue);
  const switchedAt = new Date().toISOString();
  getCurrentPublicIp().then((ipAddress) => {
    const payload = {
      label: profile?.label || "User-Agent",
      value: userAgentValue,
      mode: userAgentConfig.mode || "off",
      source,
      iconUrl: EXTENSION_ICON_URL,
      ipAddress: ipAddress || "unavailable",
      switchedAt
    };
    const notifyKey = `${tabId}|${payload.value}|${payload.mode}|${payload.source}`;
    if (shouldNotifyWithCooldown(userAgentNotifyKeyTime, notifyKey, USER_AGENT_NOTIFY_COOLDOWN_MS)) {
      createDesktopNotification(
        "ambigid-ua",
        "Ambigid Suite User-Agent switched",
        `Mode: ${payload.mode}\nAgent: ${payload.label}\nIP: ${payload.ipAddress}`,
        payload.iconUrl
      );
    }
    dispatchUserAgentSwitchedNotification(tabId, payload);
  });
}

function renderInjectedUserAgentPopup(payload) {
  const old = document.getElementById("ambigid-ua-switch-popup");
  if (old) {
    old.remove();
  }

  const wrapper = document.createElement("aside");
  wrapper.id = "ambigid-ua-switch-popup";
  wrapper.style.position = "fixed";
  wrapper.style.left = "16px";
  wrapper.style.bottom = "16px";
  wrapper.style.zIndex = "2147483647";
  wrapper.style.width = "360px";
  wrapper.style.maxWidth = "calc(100vw - 24px)";
  wrapper.style.border = "1px solid #b8d8d2";
  wrapper.style.borderRadius = "14px";
  wrapper.style.padding = "12px";
  wrapper.style.background = "#f8fff9";
  wrapper.style.boxShadow = "0 12px 26px rgba(8, 40, 36, 0.2)";
  wrapper.style.color = "#152026";
  wrapper.style.fontFamily = '"Segoe UI", sans-serif';

  const iconUrl = String(payload?.iconUrl || "").trim();
  const label = String(payload?.label || "User-Agent").trim();
  const value = String(payload?.value || "").trim();
  const mode = String(payload?.mode || "off").trim();
  const source = String(payload?.source || "request").trim();
  const note = String(payload?.note || "").trim();
  const ipAddress = String(payload?.ipAddress || "unavailable").trim();
  const switchedAt = payload?.switchedAt ? new Date(payload.switchedAt).toLocaleTimeString() : "just now";

  wrapper.innerHTML = [
    '<div style="display:flex;align-items:center;gap:8px;margin:0 0 8px;">',
    iconUrl
      ? `<img data-ambigid-popup-icon="1" src="${iconUrl}" alt="Ambigid" style="width:18px;height:18px;border-radius:5px;">`
      : "",
    '<div style="font-size:11px;font-weight:700;color:#0f766e;letter-spacing:0.02em;text-transform:uppercase;">Ambigid Suite</div>',
    '</div>',
    '<div style="font-weight:700;font-size:14px;margin-bottom:6px;">User-Agent switched</div>',
    `<div style="font-size:11px;color:#35515b;margin-bottom:8px;">Mode: ${mode} | Source: ${source} | Time: ${switchedAt}</div>`,
    `<div style="font-size:12px;line-height:1.4;margin-bottom:6px;"><strong>Agent</strong>: ${label}</div>`,
    `<div style="font-size:11px;line-height:1.4;word-break:break-all;margin-bottom:8px;">${value || "-"}</div>`,
    `<div style="font-size:12px;line-height:1.4;margin-bottom:10px;"><strong>Public IP</strong>: ${ipAddress}</div>`,
    note ? `<div style="font-size:11px;line-height:1.4;color:#9a3412;margin-bottom:10px;">${note}</div>` : "",
    '<button id="ambigid-ua-switch-close" style="border:0;border-radius:10px;padding:8px;background:#0f766e;color:#fff;width:100%;cursor:pointer;">Close</button>'
  ].join("");

  wrapper.querySelector("#ambigid-ua-switch-close")?.addEventListener("click", () => {
    wrapper.remove();
  });

  const iconElement = wrapper.querySelector("[data-ambigid-popup-icon='1']");
  iconElement?.addEventListener("error", () => {
    iconElement.remove();
  });

  document.body.appendChild(wrapper);
  setTimeout(() => {
    const current = document.getElementById("ambigid-ua-switch-popup");
    if (current) {
      current.remove();
    }
  }, 7000);
}

function dispatchUserAgentSwitchedNotification(tabId, payload) {
  if (!tabs?.sendMessage || !Number.isInteger(tabId) || tabId < 0) {
    return;
  }

  tabs.sendMessage(tabId, {
      type: "USER_AGENT_SWITCHED",
      payload
    }, () => {
      const err = runtime?.lastError;
      if (!err || !scripting?.executeScript) {
        return;
      }

      // Fallback for pages where the content script listener is unavailable.
      scripting.executeScript({
        target: { tabId },
        func: renderInjectedUserAgentPopup,
        args: [payload]
      }, () => {
        void runtime?.lastError;
      });
    });
}

function maybeNotifyUserAgentPreview(tabId, browserAgent) {
  if (!Number.isInteger(tabId) || tabId < 0 || !browserAgent?.value || !tabs?.sendMessage) {
    return;
  }

  const previous = tabLastAnnouncedUserAgent.get(tabId) || "";
  if (previous === browserAgent.value) {
    return;
  }
  tabLastAnnouncedUserAgent.set(tabId, browserAgent.value);

  const switchedAt = new Date().toISOString();
  getCurrentPublicIp().then((ipAddress) => {
    const payload = {
      label: browserAgent.label || "User-Agent",
      value: browserAgent.value,
      mode: browserAgent.mode || userAgentConfig.mode || "off",
      source: "preview",
      iconUrl: EXTENSION_ICON_URL,
      note: "webRequest blocking unavailable in this browser/runtime for this extension install.",
      ipAddress: ipAddress || "unavailable",
      switchedAt
    };
    const notifyKey = `${tabId}|${payload.value}|${payload.mode}|preview`;
    if (shouldNotifyWithCooldown(userAgentNotifyKeyTime, notifyKey, USER_AGENT_NOTIFY_COOLDOWN_MS)) {
      createDesktopNotification(
        "ambigid-ua-preview",
        "Ambigid Suite User-Agent preview",
        `Mode: ${payload.mode}\nAgent: ${payload.label}\nIP: ${payload.ipAddress}`,
        payload.iconUrl
      );
    }
    dispatchUserAgentSwitchedNotification(tabId, payload);
  });
}

function getBrowserAgentMetadataForMessage(sender, fallbackUrl, fallbackTabId, fallbackUserAgent) {
  const senderTabId = Number.isInteger(sender?.tab?.id) && sender.tab.id >= 0 ? sender.tab.id : null;
  const contextTabId = Number.isInteger(fallbackTabId) && fallbackTabId >= 0 ? fallbackTabId : null;
  const tabId = senderTabId ?? contextTabId;
  const contextUrl = String(sender?.tab?.url || fallbackUrl || "");
  const fallbackValue = String(fallbackUserAgent || "").trim();

  const requestContext = {
    url: contextUrl,
    tabId: tabId ?? -1
  };
  const shouldApply = contextUrl
    ? shouldApplyUserAgentForRequest(requestContext)
    : !hasUserAgentRules();

  if (shouldApply && userAgentConfig.mode === "custom") {
    const customMeta = toBrowserAgentMetadata(userAgentConfig.customUserAgent, "custom");
    if (customMeta) {
      return customMeta;
    }
  }

  if (shouldApply && userAgentConfig.mode === "fixed") {
    const fixed = AmbigidShared.getUserAgentProfileById(userAgentConfig.fixedUserAgentId, userAgentConfig.userAgentCustomProfiles);
    const fixedMeta = toBrowserAgentMetadata(fixed?.value || "", "fixed");
    if (fixedMeta && tabId !== null) {
      tabLastUserAgentProfile.set(tabId, {
        ...fixedMeta,
        capturedAt: Date.now()
      });
    }
    if (fixedMeta) {
      return fixedMeta;
    }
  }

  if (shouldApply && userAgentConfig.mode === "random") {
    if (tabId !== null && userAgentConfig.userAgentStickMode === "tab") {
      const tabAssignment = tabStickyAssignments.get(tabId);
      if (tabAssignment?.value) {
        const fromTabSticky = toBrowserAgentMetadata(tabAssignment.value, "random");
        if (fromTabSticky) {
          tabLastUserAgentProfile.set(tabId, {
            ...fromTabSticky,
            capturedAt: Date.now()
          });
          return fromTabSticky;
        }
      }
    }

    const host = getUrlHost(contextUrl);
    if (host && userAgentConfig.userAgentStickMode === "domain") {
      const domainAssignment = domainStickyAssignments.get(host);
      if (domainAssignment?.value) {
        const fromDomainSticky = toBrowserAgentMetadata(domainAssignment.value, "random");
        if (fromDomainSticky) {
          if (tabId !== null) {
            tabLastUserAgentProfile.set(tabId, {
              ...fromDomainSticky,
              capturedAt: Date.now()
            });
          }
          return fromDomainSticky;
        }
      }
    }

    if (tabId !== null && tabLastUserAgentProfile.has(tabId)) {
      const item = tabLastUserAgentProfile.get(tabId);
      if (item?.value && item.mode === "random") {
        return {
          id: item.id,
          label: item.label,
          value: item.value,
          mode: "random"
        };
      }
    }

    const pickedValue = pickRandomUserAgentValue(resolveUserAgentPool(userAgentConfig));
    const pickedMeta = toBrowserAgentMetadata(pickedValue, "random");
    if (pickedMeta) {
      if (tabId !== null && userAgentConfig.userAgentStickMode === "tab") {
        putStickyAssignment(tabStickyAssignments, tabId, pickedMeta.value);
      }
      if (host && userAgentConfig.userAgentStickMode === "domain") {
        putStickyAssignment(domainStickyAssignments, host, pickedMeta.value);
      }
      if (tabId !== null) {
        tabLastUserAgentProfile.set(tabId, {
          ...pickedMeta,
          capturedAt: Date.now()
        });
      }
      return pickedMeta;
    }
  }

  if (shouldApply && userAgentConfig.mode === "random-cryptographic") {
    if (tabId !== null && tabLastUserAgentProfile.has(tabId)) {
      const item = tabLastUserAgentProfile.get(tabId);
      if (item?.value && item.mode === "random-cryptographic") {
        return {
          id: item.id,
          label: item.label,
          value: item.value,
          mode: "random-cryptographic"
        };
      }
    }

    const generated = generateCryptographicUserAgentValue();
    const generatedMeta = toBrowserAgentMetadata(generated, "random-cryptographic");
    if (generatedMeta && tabId !== null) {
      tabLastUserAgentProfile.set(tabId, {
        ...generatedMeta,
        capturedAt: Date.now()
      });
    }
    return generatedMeta;
  }

  if (fallbackValue) {
    return toBrowserAgentMetadata(fallbackValue, "off");
  }

  return null;
}

function pickRandomUserAgentValue(pool) {
  if (!Array.isArray(pool) || pool.length === 0) {
    return "";
  }

  if (pool.length === 1) {
    return pool[0].value;
  }

  const alternatives = pool.filter((profile) => profile.value !== lastRandomUserAgent);
  const source = alternatives.length > 0 ? alternatives : pool;
  const choice = source[Math.floor(Math.random() * source.length)];
  lastRandomUserAgent = choice.value;
  return choice.value;
}
 
function generateCryptographicUserAgentValue() {
  // 0x + 254 hex chars = 256 total characters.
  return AmbigidShared.generateCredential(254, { mixedCase: true });
}

function wildcardToRegExp(pattern) {
  const escaped = pattern
    .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*");
  return new RegExp(`^${escaped}$`, "i");
}

function normalizeRulePattern(pattern) {
  return String(pattern || "").trim().toLowerCase();
}

function matchesRulePattern(url, host, rawPattern) {
  const pattern = normalizeRulePattern(rawPattern);
  if (!pattern) {
    return false;
  }

  const targetUrl = String(url || "").toLowerCase();
  const targetHost = String(host || "").toLowerCase();
  if (!targetUrl && !targetHost) {
    return false;
  }

  if (pattern.includes("://") || pattern.includes("/")) {
    const regex = wildcardToRegExp(pattern);
    return regex.test(targetUrl);
  }

  const regex = wildcardToRegExp(pattern);
  return regex.test(targetHost);
}

function getUrlHost(url) {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
}

function hasUserAgentRules() {
  const includes = Array.isArray(userAgentConfig.userAgentIncludePatterns)
    ? userAgentConfig.userAgentIncludePatterns
    : [];
  const excludes = Array.isArray(userAgentConfig.userAgentExcludePatterns)
    ? userAgentConfig.userAgentExcludePatterns
    : [];
  return includes.length > 0 || excludes.length > 0;
}

function shouldApplyUserAgentForRequest(details) {
  const requestUrl = String(details?.url || "");
  if (!requestUrl) {
    // Destination can be unknown during early tab lifecycle; prefer applying and let later URL-specific updates refine.
    return true;
  }

  const host = getUrlHost(requestUrl);

  const includes = Array.isArray(userAgentConfig.userAgentIncludePatterns)
    ? userAgentConfig.userAgentIncludePatterns
    : [];
  const excludes = Array.isArray(userAgentConfig.userAgentExcludePatterns)
    ? userAgentConfig.userAgentExcludePatterns
    : [];

  const includeHit = includes.length === 0
    ? true
    : includes.some((pattern) => matchesRulePattern(requestUrl, host, pattern));

  if (!includeHit) {
    return false;
  }

  const excludeHit = excludes.some((pattern) => matchesRulePattern(requestUrl, host, pattern));
  return !excludeHit;
}

function getStickyAssignmentFromMap(map, key) {
  if (!map.has(key)) {
    return null;
  }

  const current = map.get(key);
  if (!current || !current.value || current.remaining <= 0) {
    map.delete(key);
    return null;
  }

  current.remaining -= 1;
  if (current.remaining <= 0) {
    map.delete(key);
  } else {
    map.set(key, current);
  }
  return current.value;
}

function putStickyAssignment(map, key, value) {
  const requests = Number.isFinite(userAgentConfig.userAgentStickRequests)
    ? userAgentConfig.userAgentStickRequests
    : 1;
  const remaining = Math.max(1, requests) - 1;
  if (remaining <= 0) {
    return;
  }

  map.set(key, { value, remaining });
}

function getStickyRandomUserAgent(details) {
  const pool = resolveUserAgentPool(userAgentConfig);
  const next = pickRandomUserAgentValue(pool);
  if (!next) {
    return "";
  }

  if (userAgentConfig.userAgentStickMode === "tab") {
    const tabId = Number.isInteger(details?.tabId) && details.tabId >= 0 ? details.tabId : null;
    if (tabId !== null) {
      const cached = getStickyAssignmentFromMap(tabStickyAssignments, tabId);
      if (cached) {
        return cached;
      }

      putStickyAssignment(tabStickyAssignments, tabId, next);
      return next;
    }
  }

  if (userAgentConfig.userAgentStickMode === "domain") {
    const host = getUrlHost(details?.url);
    if (host) {
      const cached = getStickyAssignmentFromMap(domainStickyAssignments, host);
      if (cached) {
        return cached;
      }

      putStickyAssignment(domainStickyAssignments, host, next);
      return next;
    }
  }

  return next;
}

function getUserAgentForRequest(details) {
  if (!shouldApplyUserAgentForRequest(details)) {
    return "";
  }

  if (userAgentConfig.mode === "custom") {
    return String(userAgentConfig.customUserAgent || "").trim();
  }

  if (userAgentConfig.mode === "fixed") {
    const fixed = AmbigidShared.getUserAgentProfileById(userAgentConfig.fixedUserAgentId, userAgentConfig.userAgentCustomProfiles);
    return fixed?.value || "";
  }

  if (userAgentConfig.mode === "random") {
    if (userAgentConfig.userAgentStickMode === "tab" || userAgentConfig.userAgentStickMode === "domain") {
      return getStickyRandomUserAgent(details);
    }

    return pickRandomUserAgentValue(resolveUserAgentPool(userAgentConfig));
  }
 
  if (userAgentConfig.mode === "random-cryptographic") {
    return generateCryptographicUserAgentValue();
  }

  return "";
}

function upsertHeader(headers, name, value) {
  const headerName = String(name || "");
  const index = headers.findIndex((header) => String(header?.name || "").toLowerCase() === headerName.toLowerCase());
  if (value === null || value === undefined || value === "") {
    if (index >= 0) {
      headers.splice(index, 1);
    }
    return;
  }

  if (index >= 0) {
    headers[index] = {
      ...headers[index],
      value
    };
    return;
  }

  headers.push({ name: headerName, value });
}

function inferUaHintPreset(userAgentValue) {
  const ua = String(userAgentValue || "");
  const lower = ua.toLowerCase();

  if (lower.includes("edg/")) {
    const major = ua.match(/edg\/(\d+)/i)?.[1] || "120";
    return {
      isChromiumFamily: true,
      secChUa: `"Microsoft Edge";v="${major}", "Chromium";v="${major}", "Not=A?Brand";v="24"`,
      secChUaMobile: "?0",
      secChUaPlatform: "\"Windows\""
    };
  }

  if (lower.includes("chrome/")) {
    const major = ua.match(/chrome\/(\d+)/i)?.[1] || "120";
    const platform = lower.includes("mac") ? "\"macOS\"" : (lower.includes("linux") ? "\"Linux\"" : "\"Windows\"");
    return {
      isChromiumFamily: true,
      secChUa: `"Google Chrome";v="${major}", "Chromium";v="${major}", "Not=A?Brand";v="24"`,
      secChUaMobile: "?0",
      secChUaPlatform: platform
    };
  }

  return {
    isChromiumFamily: false,
    secChUa: "",
    secChUaMobile: "",
    secChUaPlatform: ""
  };
}

function applyClientHintHeaders(headers, targetUserAgent) {
  const hints = inferUaHintPreset(targetUserAgent);
  if (!hints.isChromiumFamily) {
    // For non-Chromium targets (e.g. Firefox/Safari), drop Chromium UA-CH headers to avoid contradiction.
    upsertHeader(headers, "sec-ch-ua", null);
    upsertHeader(headers, "sec-ch-ua-mobile", null);
    upsertHeader(headers, "sec-ch-ua-platform", null);
    return;
  }

  upsertHeader(headers, "sec-ch-ua", hints.secChUa);
  upsertHeader(headers, "sec-ch-ua-mobile", hints.secChUaMobile);
  upsertHeader(headers, "sec-ch-ua-platform", hints.secChUaPlatform);
}

function applyUserAgentHeader(details) {
  const targetUserAgent = getUserAgentForRequest(details);
  const forceDoNotTrackRequest = userAgentConfig.forceDoNotTrackRequest === true;
  if (!targetUserAgent && !forceDoNotTrackRequest) {
    return {};
  }

  const headers = Array.isArray(details.requestHeaders) ? [...details.requestHeaders] : [];

  if (targetUserAgent) {
    captureLastUserAgentForTab(details, targetUserAgent);
    maybeNotifyUserAgentSwitch(details, targetUserAgent);
    upsertHeader(headers, "User-Agent", targetUserAgent);
    applyClientHintHeaders(headers, targetUserAgent);
  }

  if (forceDoNotTrackRequest) {
    upsertHeader(headers, "DNT", "1");
    upsertHeader(headers, "Sec-GPC", "1");
  }

  return { requestHeaders: headers };
}

function unregisterUserAgentHook() {
  if (!webRequestApi?.onBeforeSendHeaders || !userAgentHookActive) {
    userAgentHookActive = false;
    return;
  }

  try {
    webRequestApi.onBeforeSendHeaders.removeListener(applyUserAgentHeader);
  } catch {
    // Ignore remove errors from stale state.
  }
  userAgentHookActive = false;
}

function canUseDebuggerFallback() {
  return Boolean(debuggerApi?.attach && debuggerApi?.sendCommand && tabs?.query);
}

function attachDebugger(tabId) {
  if (!canUseDebuggerFallback() || !Number.isInteger(tabId) || tabId < 0) {
    return Promise.resolve(false);
  }

  if (debuggerAttachedTabs.has(tabId)) {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    debuggerApi.attach({ tabId }, "1.3", () => {
      const err = runtime?.lastError;
      if (err) {
        const msg = String(err.message || "").toLowerCase();
        if (msg.includes("already attached")) {
          debuggerAttachedTabs.add(tabId);
          resolve(true);
          return;
        }

        resolve(false);
        return;
      }

      debuggerAttachedTabs.add(tabId);
      resolve(true);
    });
  });
}

function sendDebuggerCommand(tabId, method, params = {}) {
  return new Promise((resolve) => {
    if (!debuggerApi?.sendCommand) {
      resolve(false);
      return;
    }

    debuggerApi.sendCommand({ tabId }, method, params, () => {
      const err = runtime?.lastError;
      resolve(!err);
    });
  });
}

function detachDebugger(tabId) {
  if (!debuggerApi?.detach || !Number.isInteger(tabId) || tabId < 0) {
    debuggerAttachedTabs.delete(tabId);
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    debuggerApi.detach({ tabId }, () => {
      debuggerAttachedTabs.delete(tabId);
      resolve(true);
    });
  });
}

async function applyDebuggerUserAgentToTab(tabId, url) {
  if (!debuggerFallbackEnabled || !Number.isInteger(tabId) || tabId < 0) {
    return false;
  }

  const candidateUrl = String(url || "");
  if (candidateUrl && !/^https?:/i.test(candidateUrl)) {
    return false;
  }

  const targetUserAgent = getUserAgentForRequest({ tabId, url: candidateUrl });
  if (!targetUserAgent) {
    await detachDebugger(tabId);
    return false;
  }

  const attached = await attachDebugger(tabId);
  if (!attached) {
    return false;
  }

  const enabled = await sendDebuggerCommand(tabId, "Network.enable", {});
  if (!enabled) {
    return false;
  }

  const hints = inferUaHintPreset(targetUserAgent);
  const overrideParams = {
    userAgent: targetUserAgent,
    acceptLanguage: "en-US,en;q=0.9"
  };
  if (hints.isChromiumFamily) {
    overrideParams.platform = hints.secChUaPlatform.replace(/"/g, "");
  }

  const overridden = await sendDebuggerCommand(tabId, "Network.setUserAgentOverride", overrideParams);
  if (!overridden) {
    return false;
  }

  captureLastUserAgentForTab({ tabId }, targetUserAgent);
  maybeNotifyUserAgentSwitch({ tabId }, targetUserAgent, "debugger");
  return true;
}

async function applyDebuggerUserAgentToOpenTabs() {
  if (!debuggerFallbackEnabled || !tabs?.query) {
    return;
  }

  const allTabs = await new Promise((resolve, reject) => {
    tabs.query({}, (items) => {
      if (runtime?.lastError) {
        reject(new Error(runtime.lastError.message));
        return;
      }
      resolve(Array.isArray(items) ? items : []);
    });
  });
  await Promise.all(allTabs.map((tab) => {
    const tabId = Number.isInteger(tab?.id) ? tab.id : null;
    const url = String(tab?.url || "");
    if (tabId === null || (url && !/^https?:/i.test(url))) {
      return false;
    }
    return applyDebuggerUserAgentToTab(tabId, url);
  }));
}

function onDebuggerTabUpdated(tabId, changeInfo, tab) {
  if (!debuggerFallbackEnabled) {
    return;
  }

  const candidateUrl = String(changeInfo?.url || tab?.url || "");
  if (!candidateUrl || !/^https?:/i.test(candidateUrl)) {
    return;
  }

  if (changeInfo?.status === "loading" || changeInfo?.url) {
    scheduleUserAgentTabWork(() => applyDebuggerUserAgentToTab(tabId, candidateUrl));
  }
}

function onDebuggerTabActivated(activeInfo) {
  if (!debuggerFallbackEnabled || !tabs?.get || !Number.isInteger(activeInfo?.tabId)) {
    return;
  }

  const revision = userAgentConfigRevision;
  tabs.get(activeInfo.tabId, (tab) => {
    const err = runtime?.lastError;
    if (err) {
      return;
    }

    const url = String(tab?.url || "");
    if (!url || !/^https?:/i.test(url)) {
      return;
    }

    scheduleUserAgentTabWork(() => applyDebuggerUserAgentToTab(activeInfo.tabId, url), revision);
  });
}

function enableDebuggerFallbackListeners() {
  if (debuggerFallbackListenersBound || !tabs?.onUpdated || !tabs?.onActivated) {
    return;
  }

  tabs.onUpdated.addListener(onDebuggerTabUpdated);
  tabs.onActivated.addListener(onDebuggerTabActivated);
  debuggerFallbackListenersBound = true;
}

function disableDebuggerFallbackListeners() {
  if (!debuggerFallbackListenersBound || !tabs?.onUpdated || !tabs?.onActivated) {
    debuggerFallbackListenersBound = false;
    return;
  }

  tabs.onUpdated.removeListener(onDebuggerTabUpdated);
  tabs.onActivated.removeListener(onDebuggerTabActivated);
  debuggerFallbackListenersBound = false;
}

async function disableDebuggerFallback() {
  debuggerFallbackEnabled = false;
  disableDebuggerFallbackListeners();
  const attached = Array.from(debuggerAttachedTabs.values());
  for (const tabId of attached) {
    await detachDebugger(tabId);
  }
}

function canUseDnrFallback() {
  return Boolean(
    dnrApi?.updateDynamicRules
    && dnrApi?.getDynamicRules
    && dnrApi?.updateSessionRules
    && dnrApi?.getSessionRules
    && tabs?.query
  );
}

function callDnrApi(method, payload) {
  return new Promise((resolve, reject) => {
    if (!dnrApi || typeof dnrApi[method] !== "function") {
      reject(new Error(`declarativeNetRequest.${method} is unavailable`));
      return;
    }

    let settled = false;
    const done = (err, value) => {
      if (settled) {
        return;
      }
      settled = true;
      if (err) {
        reject(err);
        return;
      }
      resolve(value);
    };

    try {
      const callback = (result) => {
        const lastError = runtime?.lastError;
        if (lastError) {
          done(new Error(lastError.message || "DNR call failed"));
          return;
        }

        done(null, result);
      };

      const maybePromise = payload === undefined
        ? dnrApi[method](callback)
        : dnrApi[method](payload, callback);

      if (maybePromise && typeof maybePromise.then === "function") {
        maybePromise.then((result) => done(null, result)).catch((error) => done(error));
      }
    } catch (error) {
      done(error);
    }
  });
}

function dnrGetSessionRules() {
  return callDnrApi("getSessionRules").then((rules) => (Array.isArray(rules) ? rules : []));
}

function dnrGetDynamicRules() {
  return callDnrApi("getDynamicRules").then((rules) => (Array.isArray(rules) ? rules : []));
}

function dnrUpdateSessionRules(update) {
  return callDnrApi("updateSessionRules", update).then(() => true);
}

function dnrUpdateDynamicRules(update) {
  return callDnrApi("updateDynamicRules", update).then(() => true);
}

function canUseForcePrivacyMainScript() {
  return Boolean(scripting?.registerContentScripts && scripting?.unregisterContentScripts);
}

function callScriptingApi(method, payload) {
  return new Promise((resolve, reject) => {
    if (!scripting || typeof scripting[method] !== "function") {
      resolve(null);
      return;
    }

    try {
      scripting[method](payload, (result) => {
        const lastError = runtime?.lastError;
        if (lastError) {
          reject(new Error(lastError.message || `scripting.${method} failed`));
          return;
        }

        resolve(result);
      });
    } catch (error) {
      reject(error);
    }
  });
}

async function unregisterForcePrivacyMainScript() {
  if (!canUseForcePrivacyMainScript()) {
    return false;
  }

  try {
    await callScriptingApi("unregisterContentScripts", { ids: [FORCE_PRIVACY_MAIN_SCRIPT_ID] });
    return true;
  } catch {
    return false;
  }
}

async function registerForcePrivacyMainScript() {
  if (!canUseForcePrivacyMainScript()) {
    return false;
  }

  const definition = [{
    id: FORCE_PRIVACY_MAIN_SCRIPT_ID,
    matches: ["<all_urls>"],
    js: ["src/privacy-main.js"],
    runAt: "document_start",
    world: "MAIN",
    persistAcrossSessions: true
  }];

  try {
    await callScriptingApi("registerContentScripts", definition);
    return true;
  } catch (error) {
    const message = String(error?.message || "").toLowerCase();
    if (!message.includes("already") && !message.includes("exists")) {
      return false;
    }

    await unregisterForcePrivacyMainScript();
    await callScriptingApi("registerContentScripts", definition);
    return true;
  }
}

async function syncForcePrivacyMainScriptRegistration() {
  if (!canUseForcePrivacyMainScript()) {
    return false;
  }

  const settings = await AmbigidShared.getSettings();
  if (settings.forceDoNotTrackRequest === true) {
    return registerForcePrivacyMainScript();
  }

  await unregisterForcePrivacyMainScript();
  return true;
}

function setFingerprintProtectionStatus(protection, message) {
  return new Promise((resolve, reject) => {
    storage.local.set({ [protection.status]: message }, () => {
      if (runtime?.lastError) {
        reject(new Error(runtime.lastError.message));
        return;
      }
      resolve();
    });
  });
}

function fingerprintSiteKey(value) {
  const url = new URL(value);
  if (!["http:", "https:"].includes(url.protocol) || !url.hostname) {
    throw new Error("Open an HTTP or HTTPS website.");
  }
  return `${url.protocol}//${url.hostname}`;
}

function fingerprintSitePatterns(protection, settings, now = Date.now()) {
  const baseEnabled = settings[protection.setting] === true;
  const profiles = settings[SITE_PROFILES_KEY] || {};
  const overrides = settings[SITE_OVERRIDES_KEY] || {};
  const matches = baseEnabled ? ["<all_urls>"] : [];
  const excludeMatches = [];
  for (const site of new Set([...Object.keys(profiles), ...Object.keys(overrides)])) {
    let pattern;
    try {
      if (fingerprintSiteKey(site) !== site) {
        continue;
      }
      pattern = `${site}/*`;
    } catch {
      continue;
    }
    const profile = Number(overrides[site]) > now ? "compatibility" : profiles[site];
    if (!Object.hasOwn(PROFILE_PROTECTIONS, profile)) {
      continue;
    }
    const enabled = PROFILE_PROTECTIONS[profile].includes(protection.setting);
    if (enabled && !baseEnabled) {
      matches.push(pattern);
    } else if (!enabled && baseEnabled) {
      excludeMatches.push(pattern);
    }
  }
  return { matches, excludeMatches };
}

function getFingerprintSiteStorage() {
  return new Promise((resolve, reject) => {
    storage.local.get({ [SITE_PROFILES_KEY]: {}, [SITE_OVERRIDES_KEY]: {} }, (result) => {
      if (runtime?.lastError) {
        reject(new Error(runtime.lastError.message));
      } else {
        resolve(result);
      }
    });
  });
}

function setFingerprintSiteStorage(values) {
  return new Promise((resolve, reject) => {
    storage.local.set(values, () => {
      if (runtime?.lastError) {
        reject(new Error(runtime.lastError.message));
      } else {
        resolve();
      }
    });
  });
}

async function scheduleSiteOverrideAlarm(overrides) {
  const alarms = globalThis.chrome?.alarms;
  if (!alarms) {
    throw new Error("Timed compatibility mode is unavailable in this browser.");
  }
  const next = Object.values(overrides).filter((value) => Number.isFinite(value) && value > Date.now());
  if (next.length) {
    const creation = alarms.create(SITE_OVERRIDE_ALARM, { when: Math.min(...next) });
    if (!creation || typeof creation.then !== "function") {
      throw new Error("Timed compatibility mode requires Chromium 111 or later.");
    }
    await creation;
  } else {
    await alarms.clear(SITE_OVERRIDE_ALARM);
  }
}

let siteProfileWork = Promise.resolve();
function queueSiteProfileWork(work) {
  const next = siteProfileWork.then(work);
  siteProfileWork = next.catch((error) => console.error("Site profile update failed:", error));
  return next;
}

async function updateFingerprintSiteProfile(url, action, profile) {
  if (MANIFEST_VERSION !== 3 || !globalThis.chrome?.alarms) {
    throw new Error("Site fingerprint profiles are available only in supported Chromium browsers.");
  }
  const site = fingerprintSiteKey(url);
  const stored = await getFingerprintSiteStorage();
  const profiles = { ...stored[SITE_PROFILES_KEY] };
  const overrides = { ...stored[SITE_OVERRIDES_KEY] };
  if (action === "profile") {
    if (profile === "inherit") {
      delete profiles[site];
    } else if (Object.hasOwn(PROFILE_PROTECTIONS, profile)) {
      profiles[site] = profile;
    } else {
      throw new Error("Invalid fingerprint profile.");
    }
    delete overrides[site];
  } else if (action === "relax") {
    overrides[site] = Date.now() + SITE_OVERRIDE_DURATION_MS;
  } else if (action === "resume") {
    delete overrides[site];
  } else {
    throw new Error("Invalid site profile action.");
  }
  await scheduleSiteOverrideAlarm(overrides);
  try {
    await setFingerprintSiteStorage({ [SITE_PROFILES_KEY]: profiles, [SITE_OVERRIDES_KEY]: overrides });
  } catch (error) {
    try {
      await scheduleSiteOverrideAlarm(stored[SITE_OVERRIDES_KEY] || {});
    } catch (alarmError) {
      throw new Error(`Could not save the profile (${error.message}) or restore the previous timer (${alarmError.message}).`);
    }
    throw error;
  }
  try {
    await syncAllFingerprintProtections();
  } catch (error) {
    throw new Error(`Profile saved, but not fully applied: ${error.message}`);
  }
  return { site, profile: profiles[site] || "inherit", expiresAt: overrides[site] || null };
}

async function expireFingerprintSiteOverrides() {
  const stored = await getFingerprintSiteStorage();
  const overrides = { ...stored[SITE_OVERRIDES_KEY] };
  let changed = false;
  for (const [site, expiresAt] of Object.entries(overrides)) {
    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
      delete overrides[site];
      changed = true;
    }
  }
  await scheduleSiteOverrideAlarm(overrides);
  if (changed) {
    await setFingerprintSiteStorage({ [SITE_OVERRIDES_KEY]: overrides });
  }
  await syncAllFingerprintProtections();
}

async function syncFingerprintProtection(protection) {
  if (MANIFEST_VERSION !== 3) {
    return;
  }
  const defaults = { [protection.setting]: protection.defaultEnabled === true, [SITE_PROFILES_KEY]: {}, [SITE_OVERRIDES_KEY]: {} };
  if (protection.modeSetting) {
    defaults[protection.modeSetting] = "conceal";
  }
  const settings = await new Promise((resolve, reject) => {
    storage.local.get(defaults, (result) => {
      if (runtime?.lastError) {
        reject(new Error(runtime.lastError.message));
        return;
      }
      resolve(result);
    });
  });
  const { matches, excludeMatches } = fingerprintSitePatterns(protection, settings);
  const enabled = matches.length > 0;
  let script = protection.script;
  if (enabled && protection.modeSetting) {
    const mode = settings[protection.modeSetting];
    if (!Object.hasOwn(protection.modeScripts, mode)) {
      throw new Error("Unrecognized WebGL renderer protection mode.");
    }
    script = protection.modeScripts[mode];
  }
  if (!scripting?.getRegisteredContentScripts || !scripting?.registerContentScripts || !scripting?.unregisterContentScripts) {
    if (enabled) {
      throw new Error("Dynamic main-world content scripts are unavailable.");
    }
    await setFingerprintProtectionStatus(protection, "Protection status: unavailable in this browser.");
    return;
  }

  const scripts = await callScriptingApi("getRegisteredContentScripts", { ids: [protection.id] });
  const registered = scripts.find((entry) => entry.id === protection.id);
  if (enabled && !registered) {
    const definition = {
      id: protection.id,
      matches,
      excludeMatches,
      js: [script],
      runAt: "document_start",
      world: "MAIN",
      allFrames: true,
      persistAcrossSessions: true
    };
    if (protection.css) {
      definition.css = [protection.css];
    }
    await callScriptingApi("registerContentScripts", [definition]);
  } else if (enabled && registered && (registered.js?.length !== 1 || registered.js[0] !== script
    || JSON.stringify([...(registered.matches || [])].sort()) !== JSON.stringify([...matches].sort())
    || JSON.stringify([...(registered.excludeMatches || [])].sort()) !== JSON.stringify([...excludeMatches].sort())
    || (protection.css && (registered.css?.length !== 1 || registered.css[0] !== protection.css)))) {
    if (!scripting.updateContentScripts) {
      throw new Error("Updating dynamic main-world content scripts is unavailable.");
    }
    const update = { id: protection.id, js: [script], matches, excludeMatches };
    if (protection.css) {
      update.css = [protection.css];
    }
    await callScriptingApi("updateContentScripts", [update]);
  } else if (!enabled && registered) {
    await callScriptingApi("unregisterContentScripts", { ids: [protection.id] });
  }

  const modeLabel = protection.modeSetting
    ? ` (${settings[protection.modeSetting] === "fixed" ? "fixed profile" : "concealment"})`
    : "";
  const scopeLabel = settings[protection.setting] === true
    ? (excludeMatches.length ? " with site profile exceptions" : "")
    : " for selected site profiles";
  await setFingerprintProtectionStatus(protection, enabled
    ? `Protection status: enabled${modeLabel}${scopeLabel} for newly loaded eligible pages.`
    : "Protection status: off. Reload pages to remove the override.");
}

function queueFingerprintProtectionSync(previous, protection) {
  return previous.then(() => syncFingerprintProtection(protection)).catch(async (error) => {
    console.error(`Failed to update ${protection.label} protection:`, error);
    try {
      await setFingerprintProtectionStatus(protection, `Protection status: failed (${error.message}).`);
    } catch (statusError) {
      console.error(`Failed to report ${protection.label} protection status:`, statusError);
    }
  });
}

let hardwareProtectionSync = Promise.resolve();
function scheduleHardwareProtectionSync() {
  hardwareProtectionSync = queueFingerprintProtectionSync(hardwareProtectionSync, HARDWARE_PROTECTION);
  return hardwareProtectionSync;
}

let deviceMemoryProtectionSync = Promise.resolve();
function scheduleDeviceMemoryProtectionSync() {
  deviceMemoryProtectionSync = queueFingerprintProtectionSync(deviceMemoryProtectionSync, DEVICE_MEMORY_PROTECTION);
  return deviceMemoryProtectionSync;
}

let webglRendererProtectionSync = Promise.resolve();
function scheduleWebglRendererProtectionSync() {
  webglRendererProtectionSync = queueFingerprintProtectionSync(webglRendererProtectionSync, WEBGL_RENDERER_PROTECTION);
  return webglRendererProtectionSync;
}

let webglPixelProtectionSync = Promise.resolve();
function scheduleWebglPixelProtectionSync() {
  webglPixelProtectionSync = queueFingerprintProtectionSync(webglPixelProtectionSync, WEBGL_PIXEL_PROTECTION);
  return webglPixelProtectionSync;
}

let fontProtectionSync = Promise.resolve();
function scheduleFontProtectionSync() {
  fontProtectionSync = queueFingerprintProtectionSync(fontProtectionSync, FONT_PROTECTION);
  return fontProtectionSync;
}

let mouseMovementProtectionSync = Promise.resolve();
function scheduleMouseMovementProtectionSync() {
  mouseMovementProtectionSync = queueFingerprintProtectionSync(mouseMovementProtectionSync, MOUSE_MOVEMENT_PROTECTION);
  return mouseMovementProtectionSync;
}

async function syncAllFingerprintProtections() {
  await Promise.all([
    scheduleHardwareProtectionSync(), scheduleDeviceMemoryProtectionSync(),
    scheduleWebglRendererProtectionSync(), scheduleWebglPixelProtectionSync(), scheduleFontProtectionSync(),
    scheduleMouseMovementProtectionSync()
  ]);
  const statuses = await new Promise((resolve, reject) => {
    const defaults = Object.fromEntries(FINGERPRINT_PROTECTIONS.map(({ status }) => [status, ""]));
    storage.local.get(defaults, (result) => {
      if (runtime?.lastError) {
        reject(new Error(runtime.lastError.message));
      } else {
        resolve(result);
      }
    });
  });
  const failure = FINGERPRINT_PROTECTIONS.find(({ status }) => /^(Protection status: failed|Protection status: unavailable)/i.test(statuses[status] || ""));
  if (failure) {
    throw new Error(`${failure.label}: ${statuses[failure.status]}`);
  }
}

function getDnrRuleIdForTab(tabId) {
  return DNR_TAB_RULE_ID_BASE + (tabId % DNR_MAX_TAB_RULES);
}

function buildDnrGlobalUserAgentRule(targetUserAgent) {
  return {
    id: DNR_GLOBAL_UA_RULE_ID,
    priority: 2,
    action: {
      type: "modifyHeaders",
      requestHeaders: buildDnrHeaderOperations(targetUserAgent)
    },
    condition: {
      regexFilter: "^https?:\\/\\/",
      resourceTypes: DNR_RESOURCE_TYPES
    }
  };
}

async function setDnrGlobalUserAgentRule(targetUserAgent) {
  if (!canUseDnrFallback()) {
    return false;
  }

  if (!targetUserAgent) {
    await dnrUpdateSessionRules({
      removeRuleIds: [DNR_GLOBAL_UA_RULE_ID],
      addRules: []
    });
    return true;
  }

  await dnrUpdateSessionRules({
    removeRuleIds: [DNR_GLOBAL_UA_RULE_ID],
    addRules: [buildDnrGlobalUserAgentRule(targetUserAgent)]
  });
  return true;
}

function buildDnrPrivacyHeaderRule(config = userAgentConfig) {
  const operations = [];
  if (config.forceDoNotTrackRequest === true) {
    operations.push(
      { header: "dnt", operation: "set", value: "1" },
      { header: "sec-gpc", operation: "set", value: "1" }
    );
  }

  return {
    id: DNR_PRIVACY_HEADER_RULE_ID,
    priority: 3,
    action: {
      type: "modifyHeaders",
      requestHeaders: operations
    },
    condition: {
      regexFilter: "^https?:\\/\\/",
      resourceTypes: DNR_RESOURCE_TYPES
    }
  };
}

async function setDnrPrivacyHeaderRule(config = userAgentConfig) {
  if (!canUseDnrFallback()) {
    return false;
  }

  const enabled = config.forceDoNotTrackRequest === true;

  if (!enabled) {
    await dnrUpdateSessionRules({
      removeRuleIds: [DNR_PRIVACY_HEADER_RULE_ID],
      addRules: []
    });
    return true;
  }

  await dnrUpdateSessionRules({
    removeRuleIds: [DNR_PRIVACY_HEADER_RULE_ID],
    addRules: [buildDnrPrivacyHeaderRule(config)]
  });
  return true;
}

function buildDnrHeaderOperations(targetUserAgent) {
  const operations = [{
    header: "user-agent",
    operation: "set",
    value: targetUserAgent
  }];

  const hints = inferUaHintPreset(targetUserAgent);
  const chromiumHeaders = [
    "sec-ch-ua-platform",
    "sec-ch-ua",
    "sec-ch-ua-mobile",
    "sec-ch-ua-arch",
    "sec-ch-ua-bitness",
    "sec-ch-ua-full-version",
    "sec-ch-ua-full-version-list",
    "sec-ch-ua-model",
    "sec-ch-ua-platform-version"
  ];

  if (hints.isChromiumFamily) {
    operations.push(
      {
        header: "sec-ch-ua-platform",
        operation: "set",
        value: hints.secChUaPlatform
      },
      {
        header: "sec-ch-ua",
        operation: "set",
        value: hints.secChUa
      },
      {
        header: "sec-ch-ua-mobile",
        operation: "set",
        value: hints.secChUaMobile
      }
    );
  }

  chromiumHeaders.forEach((header) => {
    if (hints.isChromiumFamily && ["sec-ch-ua-platform", "sec-ch-ua", "sec-ch-ua-mobile"].includes(header)) {
      return;
    }
    operations.push({ header, operation: "remove" });
  });

  return operations;
}

async function clearDnrRules() {
  if (!canUseDnrFallback()) {
    return;
  }

  const sessionRules = await dnrGetSessionRules();
  const sessionRuleIds = (sessionRules || [])
    .map((rule) => rule.id)
    .filter((ruleId) => Number.isInteger(ruleId)
      && ruleId >= DNR_TAB_RULE_ID_BASE
      && ruleId < (DNR_TAB_RULE_ID_BASE + DNR_MAX_TAB_RULES));
  if (Number.isInteger(DNR_GLOBAL_UA_RULE_ID)) {
    sessionRuleIds.push(DNR_GLOBAL_UA_RULE_ID);
  }
  if (sessionRuleIds.length > 0) {
    await dnrUpdateSessionRules({
      removeRuleIds: sessionRuleIds,
      addRules: []
    });
  }
}

async function setDnrTabRule(tabId, targetUserAgent) {
  if (!canUseDnrFallback() || !Number.isInteger(tabId) || tabId < 0 || !targetUserAgent) {
    return false;
  }

  const ruleId = getDnrRuleIdForTab(tabId);
  const rule = {
    id: ruleId,
    priority: 2,
    action: {
      type: "modifyHeaders",
      requestHeaders: buildDnrHeaderOperations(targetUserAgent)
    },
    condition: {
      tabIds: [tabId],
      resourceTypes: DNR_RESOURCE_TYPES
    }
  };

  await dnrUpdateSessionRules({
    removeRuleIds: [ruleId],
    addRules: [rule]
  });
  return true;
}

async function removeDnrTabRule(tabId) {
  if (!canUseDnrFallback() || !Number.isInteger(tabId) || tabId < 0) {
    return;
  }

  const ruleId = getDnrRuleIdForTab(tabId);
  await dnrUpdateSessionRules({
    removeRuleIds: [ruleId],
    addRules: []
  });
}

async function applyDnrUserAgentToTab(tabId, url) {
  if (!dnrFallbackEnabled) {
    return false;
  }
  const targetUserAgent = getUserAgentForRequest({ tabId, url: url || "" });
  if (!targetUserAgent) {
    await removeDnrTabRule(tabId);
    return false;
  }

  const applied = await setDnrTabRule(tabId, targetUserAgent);
  if (!applied) {
    return false;
  }

  captureLastUserAgentForTab({ tabId }, targetUserAgent);
  maybeNotifyUserAgentSwitch({ tabId }, targetUserAgent, "dnr");
  return true;
}

function onDnrTabUpdated(tabId, changeInfo, tab) {
  if (!dnrFallbackEnabled) {
    return;
  }

  const candidateUrl = String(changeInfo?.url || tab?.url || "");
  if (!candidateUrl || !/^https?:/i.test(candidateUrl)) {
    return;
  }

  if (changeInfo?.status === "loading" || changeInfo?.url) {
    scheduleUserAgentTabWork(() => applyDnrUserAgentToTab(tabId, candidateUrl));
  }
}

function onDnrTabActivated(activeInfo) {
  if (!dnrFallbackEnabled || !tabs?.get || !Number.isInteger(activeInfo?.tabId)) {
    return;
  }

  const revision = userAgentConfigRevision;
  tabs.get(activeInfo.tabId, (tab) => {
    const err = runtime?.lastError;
    if (err) {
      return;
    }

    const url = String(tab?.url || "");
    if (!url || !/^https?:/i.test(url)) {
      return;
    }

    scheduleUserAgentTabWork(() => applyDnrUserAgentToTab(activeInfo.tabId, url), revision);
  });
}

function onDnrBeforeNavigate(details) {
  if (!dnrFallbackEnabled) {
    return;
  }

  const tabId = Number.isInteger(details?.tabId) ? details.tabId : null;
  if (tabId === null || tabId < 0) {
    return;
  }

  const frameId = Number.isInteger(details?.frameId) ? details.frameId : -1;
  if (frameId !== 0) {
    return;
  }

  const url = String(details?.url || "");
  if (!url || !/^https?:/i.test(url)) {
    return;
  }

  scheduleUserAgentTabWork(() => applyDnrUserAgentToTab(tabId, url));
}

function enableDnrFallbackListeners() {
  if (dnrFallbackListenersBound || !tabs?.onUpdated || !tabs?.onActivated) {
    return;
  }

  tabs.onUpdated.addListener(onDnrTabUpdated);
  tabs.onActivated.addListener(onDnrTabActivated);
  dnrFallbackListenersBound = true;

  if (webNavigationApi?.onBeforeNavigate?.addListener && !dnrFallbackNavigationBound) {
    webNavigationApi.onBeforeNavigate.addListener(
      onDnrBeforeNavigate,
      { url: [{ schemes: ["http", "https"] }] }
    );
    dnrFallbackNavigationBound = true;
  }
}

function disableDnrFallbackListeners() {
  if (!dnrFallbackListenersBound || !tabs?.onUpdated || !tabs?.onActivated) {
    dnrFallbackListenersBound = false;
    return;
  }

  tabs.onUpdated.removeListener(onDnrTabUpdated);
  tabs.onActivated.removeListener(onDnrTabActivated);
  dnrFallbackListenersBound = false;

  if (webNavigationApi?.onBeforeNavigate?.removeListener && dnrFallbackNavigationBound) {
    webNavigationApi.onBeforeNavigate.removeListener(onDnrBeforeNavigate);
    dnrFallbackNavigationBound = false;
  }
}

async function applyDnrUserAgentToOpenTabs() {
  if (!dnrFallbackEnabled || !tabs?.query) {
    return;
  }

  const allTabs = await new Promise((resolve) => {
    tabs.query({}, (items) => {
      const err = runtime?.lastError;
      if (err) {
        resolve([]);
        return;
      }
      resolve(Array.isArray(items) ? items : []);
    });
  });

  const tasks = [];
  allTabs.forEach((tab) => {
    const tabId = Number.isInteger(tab?.id) ? tab.id : null;
    if (tabId === null) {
      return;
    }

    const url = String(tab?.url || "");
    if (!url || !/^https?:/i.test(url)) {
      return;
    }

    tasks.push(applyDnrUserAgentToTab(tabId, url));
  });

  if (tasks.length > 0) {
    await Promise.all(tasks);
  }
}

async function applyDnrUserAgentToActiveTab() {
  if (!dnrFallbackEnabled || !tabs?.query) {
    return false;
  }

  const activeTab = await new Promise((resolve) => {
    tabs.query({ active: true, currentWindow: true }, (items) => {
      const err = runtime?.lastError;
      if (err || !Array.isArray(items) || items.length === 0) {
        resolve(null);
        return;
      }

      resolve(items[0]);
    });
  });

  const tabId = Number.isInteger(activeTab?.id) ? activeTab.id : null;
  const url = String(activeTab?.url || "");
  if (tabId === null || !url || !/^https?:/i.test(url)) {
    return false;
  }

  return applyDnrUserAgentToTab(tabId, url);
}

async function disableDnrFallback() {
  dnrFallbackEnabled = false;
  disableDnrFallbackListeners();
  await clearDnrRules();
}

async function registerUserAgentHook() {
  if (!webRequestApi?.onBeforeSendHeaders?.addListener) {
    userAgentSwitchSupported = false;
    await setUserAgentRuntimeStatus("User-Agent module status: unsupported (webRequest API unavailable).");
    return false;
  }

  unregisterUserAgentHook();

  const filter = { urls: ["<all_urls>"] };
  try {
    webRequestApi.onBeforeSendHeaders.addListener(
      applyUserAgentHeader,
      filter,
      ["blocking", "requestHeaders", "extraHeaders"]
    );
    userAgentHookActive = true;
    userAgentSwitchSupported = true;
    await setUserAgentRuntimeStatus("User-Agent module status: active (per-request rotation enabled).");
    return true;
  } catch {
    try {
      webRequestApi.onBeforeSendHeaders.addListener(
        applyUserAgentHeader,
        filter,
        ["blocking", "requestHeaders"]
      );
      userAgentHookActive = true;
      userAgentSwitchSupported = true;
      await setUserAgentRuntimeStatus("User-Agent module status: active (per-request rotation enabled).");
      return true;
    } catch {
      userAgentHookActive = false;
      userAgentSwitchSupported = false;
      await setUserAgentRuntimeStatus("User-Agent module status: unavailable (MV3 blocking webRequest requires enterprise force-install in Chromium-based browsers).");
      return false;
    }
  }
}

function queueUserAgentWork(work) {
  const result = userAgentWorkQueue.then(work);
  userAgentWorkQueue = result.catch((error) => {
    console.error("Failed to update User-Agent settings:", error);
  });
  return result;
}

function scheduleUserAgentTabWork(work, revision = userAgentConfigRevision) {
  void queueUserAgentWork(() => revision === userAgentConfigRevision ? work() : false);
}

function refreshUserAgentConfigFromSettings() {
  return queueUserAgentWork(syncUserAgentConfigFromSettings);
}

async function syncUserAgentConfigFromSettings() {
  userAgentConfigRevision += 1;
  const settings = await AmbigidShared.getSettings();
  userAgentConfig = {
    mode: settings.userAgentMode || "off",
    fixedUserAgentId: settings.fixedUserAgentId || "",
    customUserAgent: String(settings.customUserAgent || ""),
    userAgentCustomProfiles: settings.userAgentCustomProfiles,
    userAgentPoolIds: Array.isArray(settings.userAgentPoolIds) ? settings.userAgentPoolIds : [],
    userAgentIncludePatterns: Array.isArray(settings.userAgentIncludePatterns) ? settings.userAgentIncludePatterns : [],
    userAgentExcludePatterns: Array.isArray(settings.userAgentExcludePatterns) ? settings.userAgentExcludePatterns : [],
    userAgentStickMode: settings.userAgentStickMode || "none",
    userAgentStickRequests: Number.parseInt(settings.userAgentStickRequests, 10) || 1,
    forceDoNotTrackRequest: settings.forceDoNotTrackRequest === true
  };

  tabStickyAssignments.clear();
  domainStickyAssignments.clear();
  tabLastUserAgentProfile.clear();

  if (canUseDnrFallback()) {
    try {
      await setDnrPrivacyHeaderRule(userAgentConfig);
    } catch {
      // Continue; webRequest path may still apply headers.
    }
  }

  const forcePrivacyHeaders = userAgentConfig.forceDoNotTrackRequest === true;

  if (userAgentConfig.mode === "off" && forcePrivacyHeaders !== true) {
    unregisterUserAgentHook();
    await disableDnrFallback();
    await disableDebuggerFallback();
    userAgentSwitchSupported = true;
    await setUserAgentRuntimeStatus("User-Agent module status: off.");
    return;
  }

  if (userAgentConfig.mode === "off" && forcePrivacyHeaders === true) {
    await disableDebuggerFallback();

    if (canUseDnrFallback()) {
      unregisterUserAgentHook();
      dnrFallbackEnabled = false;
      disableDnrFallbackListeners();
      await clearDnrRules();
      try {
        await setDnrPrivacyHeaderRule(userAgentConfig);
        await setUserAgentRuntimeStatus("User-Agent module status: off. Privacy header normalization active (declarative rules).");
        return;
      } catch {
        // Fall back to webRequest-based header normalization.
      }
    }

    await disableDnrFallback();
    const active = await registerUserAgentHook();
    if (active) {
      await setUserAgentRuntimeStatus("User-Agent module status: off. Privacy header normalization active (webRequest).");
      return;
    }

    await setUserAgentRuntimeStatus("User-Agent module status: off. Privacy header normalization unavailable in this browser mode.");
    return;
  }

  const includeCount = userAgentConfig.userAgentIncludePatterns.length;
  const excludeCount = userAgentConfig.userAgentExcludePatterns.length;
  const sticky = userAgentConfig.mode === "random"
    ? `, sticky=${userAgentConfig.userAgentStickMode}(${userAgentConfig.userAgentStickRequests})`
    : "";
  const dntSuffix = userAgentConfig.forceDoNotTrackRequest ? " DNT=forced." : "";
  const statusPrefix = `User-Agent module status: ${userAgentConfig.mode} mode, include=${includeCount}, exclude=${excludeCount}${sticky}.${dntSuffix}`;

  // Chromium/Edge: prefer declarativeNetRequest to avoid MV3 webRequest blocking limitations.
  if (canUseDnrFallback()) {
    try {
      unregisterUserAgentHook();
      dnrFallbackEnabled = true;
      enableDnrFallbackListeners();
      await clearDnrRules();
      const canUseGlobalFixedRule = (userAgentConfig.mode === "fixed" || userAgentConfig.mode === "custom")
        && userAgentConfig.userAgentIncludePatterns.length === 0
        && userAgentConfig.userAgentExcludePatterns.length === 0;

      if (canUseGlobalFixedRule) {
        let fixedValue = "";
        if (userAgentConfig.mode === "custom") {
          fixedValue = String(userAgentConfig.customUserAgent || "");
        } else {
          const fixedProfile = AmbigidShared.getUserAgentProfileById(userAgentConfig.fixedUserAgentId, userAgentConfig.userAgentCustomProfiles);
          fixedValue = String(fixedProfile?.value || "");
        }
        await setDnrGlobalUserAgentRule(fixedValue.trim() || null);
      } else {
        await setDnrGlobalUserAgentRule(null);
        await applyDnrUserAgentToActiveTab();
        await applyDnrUserAgentToOpenTabs();
      }
      await disableDebuggerFallback();
      userAgentSwitchSupported = true;
      const ruleDescription = canUseGlobalFixedRule
        ? "global fixed"
        : (userAgentConfig.mode === "random" || userAgentConfig.mode === "random-cryptographic"
          ? "tab-scoped, rotates on navigation/activation"
          : "tab-scoped");
      await setUserAgentRuntimeStatus(`${statusPrefix} DeclarativeNetRequest primary path active (${ruleDescription}, Chromium-compatible).`);
      return;
    } catch (error) {
      console.warn("Failed to activate declarativeNetRequest fallback", error);
      await disableDnrFallback();
    }
  }

  const active = await registerUserAgentHook();
  if (active) {
    await disableDnrFallback();
    await disableDebuggerFallback();
    userAgentSwitchSupported = true;
    await setUserAgentRuntimeStatus(statusPrefix);
    return;
  }

  if (canUseDebuggerFallback()) {
    await disableDnrFallback();
    debuggerFallbackEnabled = true;
    enableDebuggerFallbackListeners();
    await applyDebuggerUserAgentToOpenTabs();
    userAgentSwitchSupported = true;
    const rotation = userAgentConfig.mode === "random" || userAgentConfig.mode === "random-cryptographic"
      ? ", rotates on navigation/activation"
      : "";
    await setUserAgentRuntimeStatus(`${statusPrefix} Debugger fallback active (per-tab${rotation}).`);
    return;
  }

  await disableDebuggerFallback();
  userAgentSwitchSupported = false;
  await setUserAgentRuntimeStatus(`${statusPrefix} No supported override mechanism in this runtime.`);
}

const MENU_IDS = {
  fillBoth: "ambigid-fill-both",
  fillUsername: "ambigid-fill-username",
  fillPassword: "ambigid-fill-password"
};

function createContextMenus() {
  if (!contextMenus?.create) {
    return;
  }

  contextMenus.removeAll(() => {
    contextMenus.create({
      id: MENU_IDS.fillBoth,
      title: "Ambigid: Fill 0x Username + Password",
      contexts: ["editable"]
    });
    contextMenus.create({
      id: MENU_IDS.fillUsername,
      title: "Ambigid: Fill 0x Username",
      contexts: ["editable"]
    });
    contextMenus.create({
      id: MENU_IDS.fillPassword,
      title: "Ambigid: Fill 0x Password",
      contexts: ["editable"]
    });
  });
}

async function generatePayload(overrides = {}) {
  const settings = await AmbigidShared.getSettings();
  const usernameHexLength = overrides.usernameHexLength
    ? AmbigidShared.clampHexLength(overrides.usernameHexLength, settings.usernameHexLength)
    : settings.usernameHexLength;
  const passwordHexLength = overrides.passwordHexLength
    ? AmbigidShared.clampHexLength(overrides.passwordHexLength, settings.passwordHexLength)
    : settings.passwordHexLength;

  return {
    username: AmbigidShared.generateCredential(usernameHexLength),
    password: AmbigidShared.generateCredential(passwordHexLength, { mixedCase: true }),
    autoFillOnGenerate: settings.autoFillOnGenerate
  };
}

function sendContextFill(tabId, mode) {
  generatePayload().then((payload) => {
    tabs.sendMessage(tabId, {
      type: "CONTEXT_AUTOFILL",
      mode,
      payload
    });
  });
}

function getSessionStorageArea() {
  if (storage?.session) {
    return storage.session;
  }

  return null;
}

function cacheVaultPassphrase(passphrase) {
  memoryCachedVaultPassphrase = String(passphrase || "");
  const area = getSessionStorageArea();
  if (!area) {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    area.set({ [SESSION_PASSPHRASE_KEY]: passphrase }, () => resolve(true));
  });
}

function clearCachedVaultPassphrase() {
  memoryCachedVaultPassphrase = "";
  const area = getSessionStorageArea();
  if (!area) {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    area.remove([SESSION_PASSPHRASE_KEY], () => resolve(true));
  });
}

function getCachedVaultPassphrase() {
  if (memoryCachedVaultPassphrase) {
    return Promise.resolve(memoryCachedVaultPassphrase);
  }

  const area = getSessionStorageArea();
  if (!area) {
    return Promise.resolve("");
  }

  return new Promise((resolve) => {
    area.get({ [SESSION_PASSPHRASE_KEY]: "" }, (result) => {
      resolve(String(result?.[SESSION_PASSPHRASE_KEY] || ""));
    });
  });
}

function getWebOrigin(url) {
  if (!url) {
    return null;
  }

  try {
    const parsed = new URL(url);
    if (!/^https?:$/.test(parsed.protocol)) {
      return null;
    }

    return parsed.origin;
  } catch {
    return null;
  }
}

function maybeNotifyCredentialGenerated(sender, payloadWithMeta, source) {
  const pageUrl = String(sender?.tab?.url || "");
  const host = getFirewallHostFromUrl(pageUrl) || "unknown";
  const usernameLength = String(payloadWithMeta?.username || "").startsWith("0x")
    ? Math.max(0, String(payloadWithMeta.username).length - 2)
    : String(payloadWithMeta?.username || "").length;
  const passwordLength = String(payloadWithMeta?.password || "").startsWith("0x")
    ? Math.max(0, String(payloadWithMeta.password).length - 2)
    : String(payloadWithMeta?.password || "").length;
  const mode = String(source || "popup-generate");
  const notifyKey = `${host}|${mode}|${usernameLength}|${passwordLength}`;

  if (!shouldNotifyWithCooldown(credentialNotifyKeyTime, notifyKey, CREDENTIAL_NOTIFY_COOLDOWN_MS)) {
    return;
  }

  createDesktopNotification(
    "ambigid-credential",
    "Ambigid Suite credentials created",
    `Site: ${host}\nUsername length: ${usernameLength}\nPassword length: ${passwordLength}`,
    EXTENSION_ICON_URL
  );
}

function focusOptionsSection(sendResponse) {
  const baseOptionsUrl = runtime.getURL("src/options.html");
  const targetUrl = `${baseOptionsUrl}#website-manager-section`;

  tabs.query({ url: `${baseOptionsUrl}*` }, (matches) => {
    const existing = Array.isArray(matches) && matches.length > 0 ? matches[0] : null;
    if (existing?.id) {
      tabs.update(existing.id, { active: true, url: targetUrl }, () => sendResponse({ ok: true }));
      return;
    }

    tabs.create({ url: targetUrl }, () => sendResponse({ ok: true }));
  });
}

function writeManagerDebugState(nextState) {
  return new Promise((resolve) => {
    storage.local.get({ [MANAGER_DEBUG_KEY]: {} }, (result) => {
      const current = result?.[MANAGER_DEBUG_KEY] || {};
      const updated = {
        ...current,
        ...nextState,
        updatedAt: new Date().toISOString()
      };
      storage.local.set({ [MANAGER_DEBUG_KEY]: updated }, () => resolve(updated));
    });
  });
}

function getPendingVaultSaves() {
  return new Promise((resolve) => {
    storage.local.get({ [PENDING_VAULT_SAVES_KEY]: [] }, (result) => {
      const list = Array.isArray(result?.[PENDING_VAULT_SAVES_KEY]) ? result[PENDING_VAULT_SAVES_KEY] : [];
      resolve(list);
    });
  });
}

function savePendingVaultSaves(list) {
  return new Promise((resolve) => {
    storage.local.set({ [PENDING_VAULT_SAVES_KEY]: list }, () => resolve(list));
  });
}

async function queuePendingVaultSave(origin, payload, source) {
  if (!origin || !payload?.username || !payload?.password) {
    return 0;
  }

  const nickname = normalizeCredentialNickname(payload.nickname);
  const queue = await getPendingVaultSaves();
  const existingMatch = queue.find((item) => item?.origin === origin && item?.payload?.username === payload.username);
  const next = queue.filter((item) => !(item?.origin === origin && item?.payload?.username === payload.username));
  next.push({
    origin,
    payload: {
      username: payload.username,
      password: payload.password,
      nickname,
      browserAgent: payload.browserAgent || existingMatch?.payload?.browserAgent || null
    },
    source: source || "unknown",
    createdAt: new Date().toISOString()
  });

  await savePendingVaultSaves(next);
  return next.length;
}

async function flushPendingVaultSaves(passphrase) {
  if (!passphrase) {
    return { flushed: 0, kept: 0, failed: 0 };
  }

  const queue = await getPendingVaultSaves();
  if (queue.length === 0) {
    return { flushed: 0, kept: 0, failed: 0 };
  }

  const remaining = [];
  let flushed = 0;
  let failed = 0;

  for (const item of queue) {
    const origin = String(item?.origin || "");
    const payload = item?.payload || null;
    if (!origin || !payload?.username || !payload?.password) {
      failed += 1;
      continue;
    }

    try {
      await AmbigidShared.saveCredentialForHostSecure(origin, payload, passphrase);
      flushed += 1;
    } catch {
      failed += 1;
      remaining.push(item);
    }
  }

  await savePendingVaultSaves(remaining);
  return { flushed, kept: remaining.length, failed };
}

runtime.onInstalled?.addListener(() => {
  createContextMenus();
  refreshUserAgentConfigFromSettings();
  syncForcePrivacyMainScriptRegistration();
  scheduleHardwareProtectionSync();
  scheduleDeviceMemoryProtectionSync();
  scheduleWebglRendererProtectionSync();
  scheduleWebglPixelProtectionSync();
  scheduleFontProtectionSync();
  loadFirewallStats();
  loadFirewallLogEntries();
  loadContentwallAlertLogEntries();
  configureFirewallBlocking();
});

runtime.onStartup?.addListener(() => {
  createContextMenus();
  refreshUserAgentConfigFromSettings();
  syncForcePrivacyMainScriptRegistration();
  scheduleHardwareProtectionSync();
  scheduleDeviceMemoryProtectionSync();
  scheduleWebglRendererProtectionSync();
  scheduleWebglPixelProtectionSync();
  scheduleFontProtectionSync();
  loadFirewallStats();
  loadFirewallLogEntries();
  loadContentwallAlertLogEntries();
  configureFirewallBlocking();
});

storage.onChanged?.addListener((changes, areaName) => {
  if (areaName !== "local") {
    return;
  }

  if (
    changes.userAgentMode
    || changes.fixedUserAgentId
    || changes.customUserAgent
    || changes.userAgentCustomProfiles
    || changes.userAgentPoolIds
    || changes.userAgentIncludePatterns
    || changes.userAgentExcludePatterns
    || changes.userAgentStickMode
    || changes.userAgentStickRequests
    || changes.forceDoNotTrackRequest
  ) {
    refreshUserAgentConfigFromSettings();
  }

  if (changes.forceDoNotTrackRequest) {
    syncForcePrivacyMainScriptRegistration();
  }

  if (changes.hardwareConcurrencyProtection) {
    scheduleHardwareProtectionSync();
  }

  if (changes.deviceMemoryProtection) {
    scheduleDeviceMemoryProtectionSync();
  }

  if (changes.webglRendererProtection || changes.webglRendererProtectionMode) {
    scheduleWebglRendererProtectionSync();
  }

  if (changes.webglPixelProtection) {
    scheduleWebglPixelProtectionSync();
  }

  if (changes.fontProtection) {
    scheduleFontProtectionSync();
  }

  if (changes.mouseMovementProtection) {
    scheduleMouseMovementProtectionSync();
  }

  if (changes[SITE_PROFILES_KEY] || changes[SITE_OVERRIDES_KEY]) {
    void syncAllFingerprintProtections().catch((error) => console.error("Site profile synchronization failed:", error));
  }

  if (
    changes.firewallEnabled
    || changes.firewallEnabledListIds
    || changes.firewallBlockedCountries
    || changes.firewallBlockedRegions
    || changes.contentwallEnabled
    || changes.contentwallScanPageText
    || changes.contentwallBlockStrings
    || changes.contentwallAutoInjectFirewallAlerts
    || changes.contentwallAlertLogEnabled
    || changes.contentwallAlertLogMaxLines
    || changes.contentwallAlertStrings
  ) {
    configureFirewallBlocking();
  }

  if (changes.firewallBlockingMode) {
    configureFirewallBlocking();
  }
});

tabs?.onRemoved?.addListener((tabId) => {
  tabStickyAssignments.delete(tabId);
  tabLastUserAgentProfile.delete(tabId);
  tabLastAnnouncedUserAgent.delete(tabId);
  void queueUserAgentWork(() => removeDnrTabRule(tabId));
  clearFirewallRiskDnrByTab(tabId);
  const tabPrefix = `${tabId}|`;
  Array.from(firewallOneTimeBypassTickets.keys()).forEach((key) => {
    if (key.startsWith(tabPrefix)) {
      firewallOneTimeBypassTickets.delete(key);
    }
  });
  if (debuggerAttachedTabs.has(tabId)) {
    detachDebugger(tabId);
  }
});

contextMenus?.onClicked?.addListener((info, tab) => {
  if (!tab?.id) {
    return;
  }

  if (info.menuItemId === MENU_IDS.fillBoth) {
    sendContextFill(tab.id, "both");
    return;
  }

  if (info.menuItemId === MENU_IDS.fillUsername) {
    sendContextFill(tab.id, "username");
    return;
  }

  if (info.menuItemId === MENU_IDS.fillPassword) {
    sendContextFill(tab.id, "password");
  }
});

runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || !message.type) {
    sendResponse({ ok: false, error: "Invalid message" });
    return;
  }

  if (["GET_FINGERPRINT_SITE_PROFILE", "SET_FINGERPRINT_SITE_PROFILE", "LIST_FINGERPRINT_SITE_PROFILES"].includes(message.type)) {
    const senderPage = String(sender?.url || "").split(/[?#]/, 1)[0];
    if (![runtime.getURL("src/popup.html"), runtime.getURL("src/options.html")].includes(senderPage)) {
      sendResponse({ ok: false, error: "Site profiles are available only in the extension popup or settings." });
      return;
    }
    queueSiteProfileWork(async () => {
      if (MANIFEST_VERSION !== 3 || !globalThis.chrome?.alarms) {
        throw new Error("Site fingerprint profiles are available only in supported Chromium browsers.");
      }
      if (message.type === "SET_FINGERPRINT_SITE_PROFILE") {
        return updateFingerprintSiteProfile(message.url, message.action, message.profile);
      }
      if (message.type === "LIST_FINGERPRINT_SITE_PROFILES") {
        let stored = await getFingerprintSiteStorage();
        if (Object.values(stored[SITE_OVERRIDES_KEY]).some((expiry) => !Number.isFinite(expiry) || expiry <= Date.now())) {
          await expireFingerprintSiteOverrides();
          stored = await getFingerprintSiteStorage();
        }
        const profiles = stored[SITE_PROFILES_KEY];
        const overrides = stored[SITE_OVERRIDES_KEY];
        const sites = [...new Set([...Object.keys(profiles), ...Object.keys(overrides)])].sort();
        return { sites: sites.map((site) => ({
          site,
          profile: profiles[site] || "inherit",
          expiresAt: overrides[site] || null
        })) };
      }
      const site = fingerprintSiteKey(message.url);
      let stored = await getFingerprintSiteStorage();
      if (Number.isFinite(stored[SITE_OVERRIDES_KEY]?.[site]) && stored[SITE_OVERRIDES_KEY][site] <= Date.now()) {
        await expireFingerprintSiteOverrides();
        stored = await getFingerprintSiteStorage();
      }
      const expiresAt = stored[SITE_OVERRIDES_KEY]?.[site];
      return {
        site,
        profile: stored[SITE_PROFILES_KEY]?.[site] || "inherit",
        expiresAt: Number.isFinite(expiresAt) && expiresAt > Date.now() ? expiresAt : null
      };
    }).then((result) => sendResponse({ ok: true, ...result }))
      .catch((error) => sendResponse({ ok: false, error: error.message }));
    return true;
  }

  if (message.type === "GET_FIREWALL_STATUS") {
    (async () => {
      await refreshFirewallSettingsFromStorage();
      await ensureFirewallCacheLoaded();
      await loadFirewallLogEntries();
      await loadContentwallAlertLogEntries();
      sendResponse({ ok: true, ...getFirewallStatusPayload() });
    })();
    return true;
  }

  if (message.type === "REFRESH_USER_AGENT_SETTINGS") {
    refreshUserAgentConfigFromSettings()
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: error?.message || "Failed to refresh user-agent settings." }));
    return true;
  }

  if (message.type === "TAKE_FIREWALL_RISK") {
    (async () => {
      const tabId = Number.isInteger(message.contextTabId)
        ? message.contextTabId
        : (Number.isInteger(sender?.tab?.id) ? sender.tab.id : null);
      const blockedUrl = String(message?.payload?.url || "");
      const bypass = await grantFirewallOneTimeBypass(tabId, blockedUrl);
      sendResponse(bypass);
    })().catch((error) => {
      sendResponse({ ok: false, error: error?.message || "Failed to grant one-time bypass." });
    });
    return true;
  }

  if (message.type === "CLOSE_CURRENT_TAB") {
    const tabId = Number.isInteger(message.contextTabId)
      ? message.contextTabId
      : (Number.isInteger(sender?.tab?.id) ? sender.tab.id : null);

    if (!Number.isInteger(tabId) || tabId < 0 || !tabs?.remove) {
      sendResponse({ ok: false, error: "No closable tab context available." });
      return;
    }

    tabs.remove(tabId, () => {
      const err = runtime?.lastError;
      if (err) {
        sendResponse({ ok: false, error: err.message || "Failed to close tab." });
        return;
      }

      sendResponse({ ok: true });
    });

    return true;
  }

  if (message.type === "CONTENTWALL_PAGE_MATCH") {
    (async () => {
      await refreshFirewallSettingsFromStorage();
      const result = maybeBlockTabForContentwallMatch(sender, message.payload || {});
      sendResponse(result);
    })().catch((error) => {
      sendResponse({ ok: false, error: error?.message || "Failed to handle contentwall match." });
    });
    return true;
  }

  if (message.type === "CONTENTWALL_PAGE_ALERT_MATCH") {
    (async () => {
      await refreshFirewallSettingsFromStorage();
      const payload = message.payload || {};
      const tabId = Number.isInteger(sender?.tab?.id) ? sender.tab.id : null;
      const tabUrl = String(payload.url || sender?.tab?.url || "");
      const matchedString = String(payload.matchedString || "").trim().toLowerCase().slice(0, 160);
      const matchType = String(payload.matchType || "content-page").toLowerCase();
      if (!matchedString || !tabUrl || !Number.isInteger(tabId) || tabId < 0) {
        sendResponse({ ok: false, error: "Invalid contentwall alert payload." });
        return;
      }

      const alertTokens = getContentwallAlertTokens();
      if (!alertTokens.includes(matchedString)) {
        sendResponse({ ok: false, ignored: true, error: "Alert token is no longer enabled." });
        return;
      }

      const overlayPayload = {
        url: tabUrl,
        host: getFirewallHostFromUrl(tabUrl),
        listId: `contentwall:alert:${matchedString.slice(0, 64)}`,
        source: "contentwall-alert",
        mode: "alert",
        matchedString,
        matchedNote: getContentwallAlertRuleNote(matchedString),
        matchType
      };

      recordContentwallAlertEvent({ tabId, frameId: 0, url: tabUrl, type: "main_frame" }, overlayPayload);

      if (!tabs?.sendMessage) {
        sendResponse({ ok: false, error: "Tab messaging is unavailable for contentwall alert overlay." });
        return;
      }

      tabs.sendMessage(tabId, {
        type: "CONTENTWALL_ALERT_OVERLAY",
        payload: overlayPayload
      }, () => {
        const err = runtime?.lastError;
        if (err) {
          sendResponse({ ok: false, error: err.message || "Failed to show contentwall alert overlay." });
          return;
        }
        sendResponse({ ok: true, overlay: true, mode: "alert" });
      });
    })().catch((error) => {
      sendResponse({ ok: false, error: error?.message || "Failed to handle contentwall alert." });
    });
    return true;
  }

  if (message.type === "CRYPTO_ETHERSCAN_REPORT") {
    (async () => {
      await refreshFirewallSettingsFromStorage();
      if (firewallConfig.cryptoTrackMaliciousEthereumAddresses !== true) {
        sendResponse({ ok: true, ignored: true, reason: "crypto tracking disabled" });
        return;
      }

      const reportResult = await recordMaliciousEthereumAddressReport(message.payload || {});
      if (!reportResult?.ok) {
        sendResponse(reportResult || { ok: false, error: "Failed to store report." });
        return;
      }

      const settings = await AmbigidShared.getSettings();
      let changed = false;
      let nextAlertRules = Array.isArray(settings.contentwallAlertStrings) ? settings.contentwallAlertStrings : [];
      let nextBlockRules = Array.isArray(settings.contentwallBlockStrings) ? settings.contentwallBlockStrings : [];

      if (firewallConfig.cryptoAutoCreateContentwallAlertForMaliciousEthereumAddresses === true) {
        const withAlert = upsertContentwallRule(nextAlertRules, reportResult.address, reportResult.note);
        if (withAlert.length !== normalizeContentwallAlertStrings(nextAlertRules).length) {
          nextAlertRules = withAlert;
          changed = true;
        }
      }

      if (firewallConfig.cryptoAutoCreateContentwallBlockForMaliciousEthereumAddresses === true) {
        const withBlock = upsertContentwallBlockRule(nextBlockRules, reportResult.address, reportResult.note);
        if (withBlock.length !== normalizeContentwallBlockRules(nextBlockRules).length) {
          nextBlockRules = withBlock;
          changed = true;
        }
      }

      if (changed) {
        await AmbigidShared.saveSettings({
          ...settings,
          contentwallAlertStrings: nextAlertRules,
          contentwallBlockStrings: nextBlockRules
        });
        await configureFirewallBlocking();
      }

      sendResponse({ ok: true, trackedAddress: reportResult.address, updatedRules: changed });
    })().catch((error) => {
      sendResponse({ ok: false, error: error?.message || "Failed to process crypto report." });
    });
    return true;
  }

  if (message.type === "SET_FIREWALL_SETTINGS") {
    (async () => {
      const settings = await AmbigidShared.getSettings();
      const payload = message.payload || {};
      const nextConfigForAutoRules = {
        firewallEnabledListIds: Array.isArray(payload.firewallEnabledListIds)
          ? payload.firewallEnabledListIds
          : settings.firewallEnabledListIds,
        firewallBlockedCountries: Array.isArray(payload.firewallBlockedCountries)
          ? payload.firewallBlockedCountries
          : settings.firewallBlockedCountries,
        firewallBlockedRegions: Array.isArray(payload.firewallBlockedRegions)
          ? payload.firewallBlockedRegions
          : settings.firewallBlockedRegions,
        contentwallAutoInjectFirewallAlerts: typeof payload.contentwallAutoInjectFirewallAlerts === "boolean"
          ? payload.contentwallAutoInjectFirewallAlerts
          : settings.contentwallAutoInjectFirewallAlerts
      };

      const baseAlertRules = Array.isArray(payload.contentwallAlertStrings)
        ? payload.contentwallAlertStrings
        : settings.contentwallAlertStrings;

      const previousFirewallConfig = firewallConfig;
      firewallConfig = {
        ...firewallConfig,
        firewallEnabledListIds: Array.isArray(nextConfigForAutoRules.firewallEnabledListIds)
          ? nextConfigForAutoRules.firewallEnabledListIds
          : [],
        firewallBlockedCountries: Array.isArray(nextConfigForAutoRules.firewallBlockedCountries)
          ? nextConfigForAutoRules.firewallBlockedCountries
          : [],
        firewallBlockedRegions: Array.isArray(nextConfigForAutoRules.firewallBlockedRegions)
          ? nextConfigForAutoRules.firewallBlockedRegions
          : []
      };

      const derivedAlertRules = nextConfigForAutoRules.contentwallAutoInjectFirewallAlerts === true
        ? buildFirewallDerivedContentwallAlertRules()
        : [];
      const mergedAlertRules = mergeContentwallAlertRulesByFirewallSync(baseAlertRules, derivedAlertRules);
      firewallConfig = previousFirewallConfig;

      await AmbigidShared.saveSettings({
        ...settings,
        firewallEnabled: payload.firewallEnabled !== false,
        firewallBlockingMode: payload.firewallBlockingMode === "informative"
          ? "informative"
          : (payload.firewallBlockingMode === "soft" ? "soft" : "hard"),
        firewallEnabledListIds: Array.isArray(payload.firewallEnabledListIds)
          ? payload.firewallEnabledListIds
          : settings.firewallEnabledListIds,
        firewallBlockedCountries: Array.isArray(payload.firewallBlockedCountries)
          ? payload.firewallBlockedCountries
          : settings.firewallBlockedCountries,
        firewallBlockedRegions: Array.isArray(payload.firewallBlockedRegions)
          ? payload.firewallBlockedRegions
          : settings.firewallBlockedRegions,
        firewallLogEnabled: typeof payload.firewallLogEnabled === "boolean"
          ? payload.firewallLogEnabled
          : settings.firewallLogEnabled,
        firewallLogMaxLines: Number.isFinite(Number.parseInt(payload.firewallLogMaxLines, 10))
          ? Number.parseInt(payload.firewallLogMaxLines, 10)
          : settings.firewallLogMaxLines,
        contentwallAlertLogEnabled: typeof payload.contentwallAlertLogEnabled === "boolean"
          ? payload.contentwallAlertLogEnabled
          : settings.contentwallAlertLogEnabled,
        contentwallAlertLogMaxLines: Number.isFinite(Number.parseInt(payload.contentwallAlertLogMaxLines, 10))
          ? Number.parseInt(payload.contentwallAlertLogMaxLines, 10)
          : settings.contentwallAlertLogMaxLines,
        contentwallEnabled: typeof payload.contentwallEnabled === "boolean"
          ? payload.contentwallEnabled
          : settings.contentwallEnabled,
        contentwallScanPageText: typeof payload.contentwallScanPageText === "boolean"
          ? payload.contentwallScanPageText
          : settings.contentwallScanPageText,
        contentwallAutoInjectFirewallAlerts: typeof payload.contentwallAutoInjectFirewallAlerts === "boolean"
          ? payload.contentwallAutoInjectFirewallAlerts
          : settings.contentwallAutoInjectFirewallAlerts,
        contentwallBlockStrings: Array.isArray(payload.contentwallBlockStrings)
          ? payload.contentwallBlockStrings
          : settings.contentwallBlockStrings,
        contentwallAlertStrings: mergedAlertRules
      });

      await configureFirewallBlocking();
      await loadFirewallLogEntries();
      await loadContentwallAlertLogEntries();
      sendResponse({ ok: true, ...getFirewallStatusPayload() });
    })();
    return true;
  }

  if (message.type === "CLEAR_FIREWALL_LOG") {
    (async () => {
      await clearFirewallLogEntries();
      sendResponse({ ok: true, ...getFirewallStatusPayload() });
    })();
    return true;
  }

  if (message.type === "CLEAR_CONTENTWALL_ALERT_LOG") {
    (async () => {
      await clearContentwallAlertLogEntries();
      sendResponse({ ok: true, ...getFirewallStatusPayload() });
    })();
    return true;
  }

  if (message.type === "REFRESH_FIREWALL_LISTS") {
    (async () => {
      await refreshFirewallSettingsFromStorage();
      await refreshFirewallCacheFromSources(getEffectiveFirewallBlockedCountries());
      await configureFirewallBlocking();
      sendResponse({ ok: true, ...getFirewallStatusPayload() });
    })().catch((error) => {
      sendResponse({ ok: false, error: error?.message || "Failed to refresh firewall lists." });
    });
    return true;
  }

  if (message.type === "OPEN_SETTINGS_PAGE") {
    if (runtime.openOptionsPage) {
      runtime.openOptionsPage(() => sendResponse({ ok: true }));
      return true;
    }

    tabs.create({ url: runtime.getURL("src/options.html") }, () => sendResponse({ ok: true }));
    return true;
  }

  if (message.type === "OPEN_ACCOUNT_LIST") {
    if (runtime.openOptionsPage) {
      runtime.openOptionsPage(() => {
        focusOptionsSection(sendResponse);
      });
      return true;
    }

    focusOptionsSection(sendResponse);
    return true;
  }

  if (message.type === "CACHE_VAULT_PASSPHRASE") {
    const passphrase = String(message.payload?.passphrase || "").trim();
    if (!passphrase) {
      sendResponse({ ok: false, error: "Passphrase required" });
      return;
    }

    cacheVaultPassphrase(passphrase).then(async (cached) => {
      const flushResult = await flushPendingVaultSaves(passphrase);
      writeManagerDebugState({
        cachePresent: true,
        cacheSource: "runtime-message",
        pendingQueued: flushResult.kept,
        pendingFlushed: flushResult.flushed,
        pendingFailed: flushResult.failed
      });
      sendResponse({ ok: true, cached, flushResult });
    });
    return true;
  }

  if (message.type === "CLEAR_VAULT_PASSPHRASE") {
    clearCachedVaultPassphrase().then((cleared) => {
      writeManagerDebugState({
        cachePresent: false,
        cacheSource: "cleared",
        pendingQueued: 0,
        pendingFlushed: 0,
        pendingFailed: 0
      });
      sendResponse({ ok: true, cleared });
    });
    return true;
  }

  if (message.type === "GET_VAULT_PASSPHRASE_STATUS") {
    getCachedVaultPassphrase().then((passphrase) => {
      sendResponse({ ok: true, cached: Boolean(passphrase) });
    });
    return true;
  }

  if (message.type === "GET_CACHED_VAULT_PASSPHRASE") {
    getCachedVaultPassphrase().then((passphrase) => {
      sendResponse({ ok: true, passphrase });
    });
    return true;
  }

  if (message.type === "SAVE_CREDENTIAL_NICKNAME") {
    const nickname = normalizeCredentialNickname(message.payload?.nickname || "");
    const origin = getWebOrigin(message.payload?.origin || sender.tab?.url);
    const username = String(message.payload?.username || "");
    const password = String(message.payload?.password || "");

    if (!origin) {
      sendResponse({ ok: false, error: "No valid website origin." });
      return;
    }

    const payload = {
      username,
      password,
      nickname,
      browserAgent: getBrowserAgentMetadataForMessage(sender, origin, message.contextTabId, message.pageUserAgent)
    };

    (async () => {
      const queue = await getPendingVaultSaves();
      const hasQueuedForOrigin = queue.some((item) => item?.origin === origin);
      if (hasQueuedForOrigin && username && password) {
        await queuePendingVaultSave(origin, payload, "nickname-update");
      }

      const passphrase = await getCachedVaultPassphrase();
      if (!passphrase) {
        await writeManagerDebugState({
          cachePresent: false,
          saveAttempted: false,
          saveSucceeded: false,
          saveError: "Vault locked; nickname queued for later.",
          queuedForLater: true,
          source: "nickname-update",
          lastOrigin: origin
        });
        sendResponse({ ok: true, queued: true, saved: false });
        return;
      }

      try {
        await AmbigidShared.updateLatestCredentialNicknameSecure(origin, nickname, passphrase);
      } catch {
        if (username && password) {
          await queuePendingVaultSave(origin, payload, "nickname-update");
        }
      }

      const flushResult = await flushPendingVaultSaves(passphrase);
      await writeManagerDebugState({
        cachePresent: true,
        saveAttempted: true,
        saveSucceeded: true,
        queuedForLater: flushResult.kept > 0,
        pendingQueued: flushResult.kept,
        pendingFlushed: flushResult.flushed,
        pendingFailed: flushResult.failed,
        source: "nickname-update",
        lastOrigin: origin
      });
      sendResponse({ ok: true, queued: flushResult.kept > 0, saved: true });
    })();

    return true;
  }

  if (message.type === "GENERATE_CREDENTIALS") {
    AmbigidShared.getSettings().then((settings) => {
      generatePayload(message.payload || {}).then(async (payload) => {
        const browserAgent = getBrowserAgentMetadataForMessage(
          sender,
          message.contextUrl || sender?.tab?.url,
          message.contextTabId,
          message.pageUserAgent
        );
        if (!userAgentSwitchSupported && browserAgent?.value) {
          const previewTabId = Number.isInteger(message.contextTabId)
            ? message.contextTabId
            : (Number.isInteger(sender?.tab?.id) ? sender.tab.id : null);
          maybeNotifyUserAgentPreview(previewTabId, browserAgent);
        }
        const payloadWithMeta = {
          ...payload,
          browserAgent
        };
        const shouldAttemptAutoStore = settings.enableCredentialStorage || message.source === "registration-prompt";
        const origin = getWebOrigin(sender.tab?.url);
        const passphrase = await getCachedVaultPassphrase();
        const cachePresent = Boolean(passphrase);
        let saveAttempted = false;
        let saveSucceeded = false;
        let saveError = "";
        let queuedForLater = false;
        let pendingCount = 0;

        if (origin && shouldAttemptAutoStore && passphrase) {
          saveAttempted = true;
          try {
            await AmbigidShared.saveCredentialForHostSecure(origin, payloadWithMeta, passphrase);
            saveSucceeded = true;
          } catch (error) {
            saveError = error?.message || "save failed";
          }
        }

        if (origin && shouldAttemptAutoStore && !saveSucceeded) {
          pendingCount = await queuePendingVaultSave(origin, payloadWithMeta, message.source || "popup-generate");
          queuedForLater = true;
        }

        await writeManagerDebugState({
          cachePresent,
          saveAttempted,
          saveSucceeded,
          saveError,
          queuedForLater,
          pendingQueued: pendingCount,
          lastOrigin: origin || "",
          source: message.source || "popup-generate",
          storageEnabled: settings.enableCredentialStorage === true
        });

        maybeNotifyCredentialGenerated(sender, payloadWithMeta, message.source || "popup-generate");

        sendResponse({ ok: true, payload: payloadWithMeta, browserAgent });

        if (sender.tab?.id && settings.autoFillOnGenerate) {
          tabs.sendMessage(sender.tab.id, {
            type: "AUTOFILL_CREDENTIALS",
            payload: payloadWithMeta
          });
        }
      });
    });

    return true;
  }

  if (message.type === "AUTOFILL_CREDENTIALS") {
    if (!sender.tab?.id) {
      sendResponse({ ok: false, error: "No active tab" });
      return;
    }

    tabs.sendMessage(sender.tab.id, {
      type: "AUTOFILL_CREDENTIALS",
      payload: message.payload
    }, () => {
      sendResponse({ ok: true });
    });

    return true;
  }

  sendResponse({ ok: false, error: "Unsupported message type" });
});

globalThis.chrome?.alarms?.onAlarm?.addListener((alarm) => {
  if (alarm.name === SITE_OVERRIDE_ALARM) {
    void queueSiteProfileWork(expireFingerprintSiteOverrides)
      .catch((error) => console.error("Failed to expire site compatibility mode:", error));
  }
});
if (MANIFEST_VERSION === 3 && globalThis.chrome?.alarms) {
  void queueSiteProfileWork(expireFingerprintSiteOverrides)
    .catch((error) => console.error("Failed to restore site compatibility timers:", error));
}

refreshUserAgentConfigFromSettings();
syncForcePrivacyMainScriptRegistration();
scheduleHardwareProtectionSync();
scheduleDeviceMemoryProtectionSync();
scheduleWebglRendererProtectionSync();
scheduleWebglPixelProtectionSync();
scheduleFontProtectionSync();
scheduleMouseMovementProtectionSync();
loadFirewallStats();
loadFirewallLogEntries();
loadContentwallAlertLogEntries();
configureFirewallBlocking();

