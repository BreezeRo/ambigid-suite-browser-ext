const statusEl = document.getElementById("status");
const storage = globalThis.browser?.storage ?? globalThis.chrome.storage;
const runtime = globalThis.browser?.runtime ?? globalThis.chrome.runtime;
const passphraseInputEl = document.getElementById("vaultPassphrase");
const passphraseMeterFillEl = document.getElementById("passphraseMeterFill");
const passphraseMeterTextEl = document.getElementById("passphraseMeterText");
const siteManagerListEl = document.getElementById("siteManagerList");
const managerPassphraseEl = document.getElementById("managerPassphrase");
const websiteSearchInputEl = document.getElementById("websiteSearchInput");
const transferAuthNoticeEl = document.getElementById("transferAuthNotice");
const managerAuthNoticeEl = document.getElementById("managerAuthNotice");
const managerDebugNoticeEl = document.getElementById("managerDebugNotice");
const settingsActionNoticeEl = document.getElementById("settingsActionNotice");
const unsavedChangesNoticeEl = document.getElementById("unsavedChangesNotice");
const optionsDarkModeEl = document.getElementById("optionsDarkMode");
const userAgentModeEl = document.getElementById("userAgentMode");
const fixedUserAgentIdEl = document.getElementById("fixedUserAgentId");
const userAgentCustomProfilesEl = document.getElementById("userAgentCustomProfiles");
const userAgentCustomProfilesStatusEl = document.getElementById("userAgentCustomProfilesStatus");
const fixedUserAgentRowEl = document.getElementById("fixedUserAgentRow");
const customUserAgentRowEl = document.getElementById("customUserAgentRow");
const customUserAgentEl = document.getElementById("customUserAgent");
const userAgentStickyRowEl = document.getElementById("userAgentStickyRow");
const userAgentPoolListEl = document.getElementById("userAgentPoolList");
const userAgentStickModeEl = document.getElementById("userAgentStickMode");
const userAgentStickRequestsEl = document.getElementById("userAgentStickRequests");
const userAgentIncludePatternsEl = document.getElementById("userAgentIncludePatterns");
const userAgentExcludePatternsEl = document.getElementById("userAgentExcludePatterns");
const userAgentRuntimeNoticeEl = document.getElementById("userAgentRuntimeNotice");
const firewallEnabledEl = document.getElementById("firewallEnabled");
const firewallBlockingModeEl = document.getElementById("firewallBlockingMode");
const firewallListSstEl = document.getElementById("firewallListSst");
const firewallListOfacEl = document.getElementById("firewallListOfac");
const firewallSstStatsEl = document.getElementById("firewallSstStats");
const firewallOfacStatsEl = document.getElementById("firewallOfacStats");
const firewallRuntimeNoticeEl = document.getElementById("firewallRuntimeNotice");
const contentwallRuntimeNoticeEl = document.getElementById("contentwallRuntimeNotice");
const firewallCountryCodesEl = document.getElementById("firewallCountryCodes");
const firewallRegionMapEl = document.getElementById("firewallRegionMap");
const firewallRegionSummaryEl = document.getElementById("firewallRegionSummary");
const firewallBlockedCountriesSummaryEl = document.getElementById("firewallBlockedCountriesSummary");
const firewallLogEnabledEl = document.getElementById("firewallLogEnabled");
const firewallLogMaxLinesEl = document.getElementById("firewallLogMaxLines");
const clearFirewallLogBtnEl = document.getElementById("clearFirewallLogBtn");
const toggleFirewallLogViewBtnEl = document.getElementById("toggleFirewallLogViewBtn");
const firewallLogOutputEl = document.getElementById("firewallLogOutput");
const firewallLogParsedWrapEl = document.getElementById("firewallLogParsedWrap");
const firewallLogRawWrapEl = document.getElementById("firewallLogRawWrap");
const firewallLogListEl = document.getElementById("firewallLogList");
const firewallCountryMapEl = document.getElementById("firewallCountryMap");
const contentwallEnabledEl = document.getElementById("contentwallEnabled");
const contentwallScanPageTextEl = document.getElementById("contentwallScanPageText");
const contentwallBlockStringsEl = document.getElementById("contentwallBlockStrings");
const toggleContentwallBlockStringsViewBtnEl = document.getElementById("toggleContentwallBlockStringsViewBtn");
const contentwallBlockStringsParsedWrapEl = document.getElementById("contentwallBlockStringsParsedWrap");
const contentwallBlockStringsRawWrapEl = document.getElementById("contentwallBlockStringsRawWrap");
const contentwallBlockStringsListEl = document.getElementById("contentwallBlockStringsList");
const contentwallAlertStringsEl = document.getElementById("contentwallAlertStrings");
const toggleContentwallAlertStringsViewBtnEl = document.getElementById("toggleContentwallAlertStringsViewBtn");
const contentwallAlertStringsParsedWrapEl = document.getElementById("contentwallAlertStringsParsedWrap");
const contentwallAlertStringsRawWrapEl = document.getElementById("contentwallAlertStringsRawWrap");
const contentwallAlertStringsListEl = document.getElementById("contentwallAlertStringsList");
const contentwallAutoInjectFirewallAlertsEl = document.getElementById("contentwallAutoInjectFirewallAlerts");
const contentwallAlertLogEnabledEl = document.getElementById("contentwallAlertLogEnabled");
const contentwallAlertLogMaxLinesEl = document.getElementById("contentwallAlertLogMaxLines");
const clearContentwallAlertLogBtnEl = document.getElementById("clearContentwallAlertLogBtn");
const toggleContentwallAlertLogViewBtnEl = document.getElementById("toggleContentwallAlertLogViewBtn");
const contentwallAlertLogOutputEl = document.getElementById("contentwallAlertLogOutput");
const contentwallAlertLogParsedWrapEl = document.getElementById("contentwallAlertLogParsedWrap");
const contentwallAlertLogRawWrapEl = document.getElementById("contentwallAlertLogRawWrap");
const contentwallAlertLogListEl = document.getElementById("contentwallAlertLogList");
const cryptoMaliciousAddressListEl = document.getElementById("cryptoMaliciousAddressList");
const cryptoTrackMaliciousEthereumAddressesEl = document.getElementById("cryptoTrackMaliciousEthereumAddresses");
const cryptoLogMaliciousEthereumEncountersEl = document.getElementById("cryptoLogMaliciousEthereumEncounters");
const cryptoAutoCreateContentwallAlertForMaliciousEthereumAddressesEl = document.getElementById("cryptoAutoCreateContentwallAlertForMaliciousEthereumAddresses");
const cryptoAutoCreateContentwallBlockForMaliciousEthereumAddressesEl = document.getElementById("cryptoAutoCreateContentwallBlockForMaliciousEthereumAddresses");
const refreshDashboardBtnEl = document.getElementById("refreshDashboardBtn");
const dashboardFirewallStatusEl = document.getElementById("dashboardFirewallStatus");
const dashboardFirewallDetailEl = document.getElementById("dashboardFirewallDetail");
const dashboardContentwallStatusEl = document.getElementById("dashboardContentwallStatus");
const dashboardContentwallDetailEl = document.getElementById("dashboardContentwallDetail");
const dashboardFingerprintStatusEl = document.getElementById("dashboardFingerprintStatus");
const dashboardFingerprintDetailEl = document.getElementById("dashboardFingerprintDetail");
const dashboardVaultStatusEl = document.getElementById("dashboardVaultStatus");
const dashboardVaultDetailEl = document.getElementById("dashboardVaultDetail");
const dashboardActivityListEl = document.getElementById("dashboardActivityList");
const dashboardUpdatedAtEl = document.getElementById("dashboardUpdatedAt");
const fingerprintSiteUrlEl = document.getElementById("fingerprintSiteUrl");
const fingerprintSiteProfileEl = document.getElementById("fingerprintSiteProfile");
const fingerprintSiteProfileStatusEl = document.getElementById("fingerprintSiteProfileStatus");
const fingerprintSiteProfileListEl = document.getElementById("fingerprintSiteProfileList");
const saveFingerprintSiteProfileBtnEl = document.getElementById("saveFingerprintSiteProfileBtn");
const relaxFingerprintSiteProfileBtnEl = document.getElementById("relaxFingerprintSiteProfileBtn");
const resumeFingerprintSiteProfileBtnEl = document.getElementById("resumeFingerprintSiteProfileBtn");
let fingerprintSiteProfileBusy = false;
let fingerprintSiteProfileRequest = 0;
let fingerprintSiteProfileAvailable = false;
const fingerprintProtections = [
  {
    input: document.getElementById("hardwareConcurrencyProtection"),
    status: document.getElementById("hardwareProtectionStatus"),
    settingKey: "hardwareConcurrencyProtection",
    statusKey: "hardwareProtectionStatus",
    label: "hardware concurrency"
  },
  {
    input: document.getElementById("deviceMemoryProtection"),
    status: document.getElementById("deviceMemoryProtectionStatus"),
    settingKey: "deviceMemoryProtection",
    statusKey: "deviceMemoryProtectionStatus",
    label: "device memory"
  },
  {
    input: document.getElementById("webglRendererProtection"),
    status: document.getElementById("webglRendererProtectionStatus"),
    settingKey: "webglRendererProtection",
    statusKey: "webglRendererProtectionStatus",
    label: "WebGL renderer"
  },
  {
    input: document.getElementById("webglPixelProtection"),
    status: document.getElementById("webglPixelProtectionStatus"),
    settingKey: "webglPixelProtection",
    statusKey: "webglPixelProtectionStatus",
    label: "WebGL pixels"
  },
  {
    input: document.getElementById("fontProtection"),
    status: document.getElementById("fontProtectionStatus"),
    settingKey: "fontProtection",
    statusKey: "fontProtectionStatus",
    label: "system fonts"
  },
  {
    input: document.getElementById("mouseMovementProtection"),
    status: document.getElementById("mouseMovementProtectionStatus"),
    settingKey: "mouseMovementProtection",
    statusKey: "mouseMovementProtectionStatus",
    label: "mouse movement",
    defaultEnabled: true
  }
];
const webglRendererProtectionModeEl = document.getElementById("webglRendererProtectionMode");
let savedWebglRendererProtectionMode = "conceal";
const firewallPanelEl = document.querySelector('.settings-panel[data-settings-tab="firewall"]');
const contentwallPanelEl = document.querySelector('.settings-panel[data-settings-tab="contentwall"]');
const settingsNavButtons = Array.from(document.querySelectorAll(".settings-nav-btn[data-settings-tab]"));
const settingsPanels = Array.from(document.querySelectorAll(".settings-panel[data-settings-tab]"));

const OPTIONS_AUTO_LOCK_MS = 120000;
let optionsAutoLockTimer = null;
let transferAuthTimer = null;
let managerAuthTimer = null;
const DEFAULT_FIREWALL_REGION_COUNTRY_MAP = {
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
let firewallRegionCountryMap = { ...DEFAULT_FIREWALL_REGION_COUNTRY_MAP };
let firewallListDefinitions = {};
let firewallCountryMapInstance = null;
const selectedFirewallRegions = new Set();
const coveredFirewallRegions = new Set();
const dirtySettingsSections = new Set();
let showFirewallLogRaw = false;
let showContentwallAlertLogRaw = false;
let showContentwallBlockStringsRaw = false;
let showContentwallAlertStringsRaw = false;
const AUTO_SAVE_DELAY_MS = 900;
const GENERAL_AUTO_SAVE_SECTIONS = new Set(["credentials", "user-agent", "misc"]);
const pendingAutoSaveSections = new Set();
let autoSaveTimer = null;
let autoSaveInFlight = false;
const CRYPTO_MALICIOUS_ETH_KEY = "cryptoMaliciousEthereumAddressReports";

function setDashboardCardState(cardName, active, status, detail) {
  const card = document.querySelector(`[data-dashboard-card="${cardName}"]`);
  card?.classList.toggle("active", active === true);
  card?.classList.toggle("warning", active === false);
}

function countVaultEntries(vault) {
  let sites = 0;
  let entries = 0;
  Object.entries(vault || {}).forEach(([siteKey, value]) => {
    const items = Array.isArray(value?.items)
      ? value.items.filter((item) => Boolean(item?.encrypted))
      : [];
    if (value?.encrypted || items.length > 0) {
      sites += 1;
    }
    if (Array.isArray(value?.items)) {
      entries += items.length;
    } else if (value?.encrypted) {
      entries += 1;
    }
    if (!siteKey) {
      return;
    }
  });
  return { sites, entries };
}

function getStorageValue(keys) {
  return new Promise((resolve) => {
    storage.local.get(keys, (result) => resolve(result || {}));
  });
}

function dashboardTimestamp(value) {
  const date = value ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleString() : "-";
}

async function refreshDashboard() {
  if (!dashboardActivityListEl) {
    return;
  }

  try {
    const [settings, vault, statusPayload, localValues] = await Promise.all([
      AmbigidShared.getSettings(),
      AmbigidShared.getVault(),
      sendRuntimeMessage({ type: "GET_FIREWALL_STATUS" }),
      getStorageValue({
        hardwareConcurrencyProtection: false,
        deviceMemoryProtection: false,
        webglRendererProtection: false,
        webglPixelProtection: false,
        fontProtection: false,
        mouseMovementProtection: runtime?.getManifest?.().manifest_version === 3,
        [CRYPTO_MALICIOUS_ETH_KEY]: {}
      })
    ]);

    const firewallSettings = statusPayload?.settings || settings;
    const firewallActive = statusPayload?.active === true || firewallSettings.firewallEnabled === true;
    const blockedTotal = Number.isFinite(statusPayload?.stats?.blockedRequests)
      ? statusPayload.stats.blockedRequests
      : 0;
    if (dashboardFirewallStatusEl) {
      dashboardFirewallStatusEl.textContent = firewallSettings.firewallEnabled === false ? "Off" : "Active";
    }
    if (dashboardFirewallDetailEl) {
      dashboardFirewallDetailEl.textContent = `${blockedTotal} blocked requests`;
    }
    setDashboardCardState("firewall", firewallSettings.firewallEnabled !== false, "Active", `${blockedTotal} blocked`);

    const contentwallActive = firewallSettings.contentwallEnabled === true;
    const contentwallRuleCount = Array.isArray(firewallSettings.contentwallRules)
      ? firewallSettings.contentwallRules.length
      : (Array.isArray(settings.contentwallBlockStrings) ? settings.contentwallBlockStrings.length : 0);
    if (dashboardContentwallStatusEl) {
      dashboardContentwallStatusEl.textContent = contentwallActive ? "Active" : "Off";
    }
    if (dashboardContentwallDetailEl) {
      dashboardContentwallDetailEl.textContent = `${contentwallRuleCount} block rules`;
    }
    setDashboardCardState("contentwall", contentwallActive, "Active", `${contentwallRuleCount} rules`);

    const fingerprintKeys = [
      "hardwareConcurrencyProtection",
      "deviceMemoryProtection",
      "webglRendererProtection",
      "webglPixelProtection",
      "fontProtection",
      "mouseMovementProtection"
    ];
    const activeFingerprintCount = fingerprintKeys.filter((key) => localValues[key] === true).length;
    if (dashboardFingerprintStatusEl) {
      dashboardFingerprintStatusEl.textContent = activeFingerprintCount > 0
        ? `${activeFingerprintCount} active`
        : "Off";
    }
    if (dashboardFingerprintDetailEl) {
      dashboardFingerprintDetailEl.textContent = `${fingerprintKeys.length - activeFingerprintCount} available controls off`;
    }
    setDashboardCardState("fingerprint", activeFingerprintCount > 0, "Active", `${activeFingerprintCount} active`);

    const vaultCounts = countVaultEntries(vault);
    if (dashboardVaultStatusEl) {
      dashboardVaultStatusEl.textContent = vaultCounts.entries > 0 ? "Protected" : "Empty";
    }
    if (dashboardVaultDetailEl) {
      dashboardVaultDetailEl.textContent = `${vaultCounts.entries} entries across ${vaultCounts.sites} sites`;
    }
    setDashboardCardState("vault", vaultCounts.entries > 0, "Protected", `${vaultCounts.entries} entries`);

    const events = [];
    (Array.isArray(statusPayload?.logs) ? statusPayload.logs : []).forEach((entry) => {
      events.push({
        timestamp: entry.blockedAt,
        type: "Firewall",
        title: String(entry.blockedHost || entry.host || "Blocked request"),
        detail: `list=${String(entry.listId || "-")} | page=${String(entry.pageHost || "-")}`
      });
    });
    (Array.isArray(statusPayload?.contentwallAlertLogs) ? statusPayload.contentwallAlertLogs : []).forEach((entry) => {
      events.push({
        timestamp: entry.detectedAt,
        type: "Contentwall",
        title: String(entry.matchedString || "Content match"),
        detail: `host=${String(entry.host || entry.pageHost || "-")} | ${String(entry.note || "-")}`
      });
    });
    const maliciousReports = localValues[CRYPTO_MALICIOUS_ETH_KEY];
    if (maliciousReports && typeof maliciousReports === "object") {
      Object.entries(maliciousReports).forEach(([address, report]) => {
        events.push({
          timestamp: report.lastSeenAt || report.firstSeenAt,
          type: "Crypto",
          title: address,
          detail: `sightings=${Number(report.sightings || 1)} | ${String(report.note || "-")}`
        });
      });
    }

    events.sort((a, b) => {
      const aTime = new Date(a.timestamp || 0).getTime();
      const bTime = new Date(b.timestamp || 0).getTime();
      return bTime - aTime;
    });

    dashboardActivityListEl.innerHTML = "";
    if (events.length === 0) {
      const empty = document.createElement("div");
      empty.className = "dashboard-empty";
      empty.textContent = "No recent activity yet.";
      dashboardActivityListEl.appendChild(empty);
    } else {
      events.slice(0, 12).forEach((event) => {
        const row = document.createElement("div");
        row.className = "dashboard-activity-row";
        const time = document.createElement("em");
        time.textContent = dashboardTimestamp(event.timestamp);
        const type = document.createElement("strong");
        type.textContent = event.type;
        const detail = document.createElement("span");
        detail.textContent = `${event.title} | ${event.detail}`;
        row.append(time, type, detail);
        dashboardActivityListEl.appendChild(row);
      });
    }
    if (dashboardUpdatedAtEl) {
      dashboardUpdatedAtEl.textContent = `Updated: ${new Date().toLocaleTimeString()}`;
    }
  } catch (error) {
    dashboardActivityListEl.innerHTML = "";
    const empty = document.createElement("div");
    empty.className = "dashboard-empty";
    empty.textContent = `Dashboard unavailable: ${String(error?.message || error)}`;
    dashboardActivityListEl.appendChild(empty);
  }
}

function createLogStack(lines, className = "") {
  const stack = document.createElement("div");
  stack.className = className ? `log-cell-stack ${className}` : "log-cell-stack";
  const values = (Array.isArray(lines) ? lines : [])
    .map((line) => String(line || "").trim())
    .filter(Boolean);

  if (values.length === 0) {
    values.push("-");
  }

  values.forEach((value, index) => {
    const lineEl = document.createElement("div");
    lineEl.className = index === 0
      ? "log-cell-primary"
      : (index === 1 ? "log-cell-secondary" : "log-cell-tertiary");
    lineEl.textContent = value;
    stack.appendChild(lineEl);
  });

  return stack;
}

function buildRuleNoteMapFromText(rawText) {
  const map = new Map();
  String(rawText || "")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean)
    .forEach((line) => {
      const [left, ...rest] = line.split("|");
      const token = String(left || "").trim().toLowerCase();
      const note = String(rest.join("|") || "").trim();
      if (!token || !note) {
        return;
      }
      if (!map.has(token)) {
        map.set(token, note);
      }
    });
  return map;
}

function resolveNoteFromLogEntry(entry, mode = "block") {
  const embedded = String(entry?.matchedNote || "").trim();
  if (embedded) {
    return embedded;
  }

  const blockMap = buildRuleNoteMapFromText(contentwallBlockStringsEl?.value || "");
  const alertMap = buildRuleNoteMapFromText(contentwallAlertStringsEl?.value || "");
  const matchedToken = String(entry?.matchedString || "").trim().toLowerCase();
  const listId = String(entry?.listId || "").trim().toLowerCase();

  const listTokenMatch = listId.match(/^contentwall:(?:text|url|alert):(.+)$/i);
  const listToken = String(listTokenMatch?.[1] || "").trim().toLowerCase();
  const token = matchedToken || listToken;
  if (!token) {
    return "";
  }

  if (mode === "alert") {
    return String(alertMap.get(token) || "").trim();
  }

  if (listId.startsWith("contentwall:alert:")) {
    return String(alertMap.get(token) || "").trim();
  }

  return String(blockMap.get(token) || "").trim();
}

function renderFirewallLogTable(entries) {
  if (!firewallLogListEl) {
    return;
  }

  firewallLogListEl.innerHTML = "";
  if (!Array.isArray(entries) || entries.length === 0) {
    const empty = document.createElement("div");
    empty.className = "log-empty";
    empty.textContent = "No firewall log entries yet.";
    firewallLogListEl.appendChild(empty);
    return;
  }

  entries.forEach((entry) => {
    const row = document.createElement("div");
    row.className = "log-row";
    const timestamp = entry?.blockedAt ? new Date(entry.blockedAt).toLocaleString() : "time?";
    const blockedHost = String(entry?.blockedHost || "-");
    const pageHost = String(entry?.pageHost || "-");
    const listId = String(entry?.listId || "firewall");
    const matchType = String(entry?.matchType || "domain");
    const requestType = String(entry?.requestType || "other");
    const note = resolveNoteFromLogEntry(entry, "block");
    const pageUrl = String(entry?.pageUrl || "-");
    const requestUrl = String(entry?.url || "-");

    row.appendChild(createLogStack([
      timestamp,
      `rule: ${listId}`,
      `match: ${matchType} | request: ${requestType}`
    ]));
    row.appendChild(createLogStack([
      blockedHost,
      `page host: ${pageHost}`,
      `note: ${note || "-"}`
    ]));
    row.appendChild(createLogStack([
      `page: ${pageUrl}`,
      `request: ${requestUrl}`
    ], "log-url"));

    firewallLogListEl.appendChild(row);
  });
}

function renderContentwallAlertLogTable(entries) {
  if (!contentwallAlertLogListEl) {
    return;
  }

  contentwallAlertLogListEl.innerHTML = "";
  if (!Array.isArray(entries) || entries.length === 0) {
    const empty = document.createElement("div");
    empty.className = "log-empty";
    empty.textContent = "No contentwall alert log entries yet.";
    contentwallAlertLogListEl.appendChild(empty);
    return;
  }

  entries.forEach((entry) => {
    const row = document.createElement("div");
    row.className = "log-row";
    const timestamp = entry?.detectedAt ? new Date(entry.detectedAt).toLocaleString() : "time?";
    const matchType = String(entry?.matchType || "content-page");
    const matched = String(entry?.matchedString || "-");
    const note = resolveNoteFromLogEntry(entry, "alert") || "-";
    const host = String(entry?.host || "-");
    const pageHost = String(entry?.pageHost || "-");
    const pageUrl = String(entry?.pageUrl || "-");
    const matchedUrl = String(entry?.url || "-");

    row.appendChild(createLogStack([
      timestamp,
      `type: ${matchType}`
    ]));
    row.appendChild(createLogStack([
      matched,
      `note: ${note}`,
      `host: ${host} | page host: ${pageHost}`
    ]));
    row.appendChild(createLogStack([
      `page: ${pageUrl}`,
      `matched URL: ${matchedUrl}`
    ], "log-url"));

    contentwallAlertLogListEl.appendChild(row);
  });
}

function setFirewallLogView(rawViewEnabled) {
  showFirewallLogRaw = rawViewEnabled === true;
  firewallLogParsedWrapEl?.classList.toggle("hidden", showFirewallLogRaw);
  firewallLogRawWrapEl?.classList.toggle("hidden", !showFirewallLogRaw);
  if (toggleFirewallLogViewBtnEl) {
    toggleFirewallLogViewBtnEl.textContent = showFirewallLogRaw ? "View Parsed" : "View Raw";
    toggleFirewallLogViewBtnEl.setAttribute("aria-pressed", showFirewallLogRaw ? "true" : "false");
  }
}

function setContentwallAlertLogView(rawViewEnabled) {
  showContentwallAlertLogRaw = rawViewEnabled === true;
  contentwallAlertLogParsedWrapEl?.classList.toggle("hidden", showContentwallAlertLogRaw);
  contentwallAlertLogRawWrapEl?.classList.toggle("hidden", !showContentwallAlertLogRaw);
  if (toggleContentwallAlertLogViewBtnEl) {
    toggleContentwallAlertLogViewBtnEl.textContent = showContentwallAlertLogRaw ? "View Parsed" : "View Raw";
    toggleContentwallAlertLogViewBtnEl.setAttribute("aria-pressed", showContentwallAlertLogRaw ? "true" : "false");
  }
}

function renderContentwallRuleTable(listElement, entries, emptyMessage) {
  if (!listElement) {
    return;
  }

  listElement.innerHTML = "";
  if (!Array.isArray(entries) || entries.length === 0) {
    const empty = document.createElement("div");
    empty.className = "log-empty";
    empty.textContent = emptyMessage;
    listElement.appendChild(empty);
    return;
  }

  entries.forEach((entry) => {
    const row = document.createElement("div");
    row.className = "log-row two-col";
    const value = String(entry?.value || "-");
    const note = String(entry?.note || "").trim();
    row.appendChild(createLogStack([value]));
    row.appendChild(createLogStack([note || "-"]));
    listElement.appendChild(row);
  });
}

function refreshContentwallRuleViews() {
  const blockEntries = normalizeContentwallTextToList(contentwallBlockStringsEl?.value || "");
  const alertEntries = normalizeContentwallAlertTextToList(contentwallAlertStringsEl?.value || "");
  renderContentwallRuleTable(contentwallBlockStringsListEl, blockEntries, "No blocked string rules configured.");
  renderContentwallRuleTable(contentwallAlertStringsListEl, alertEntries, "No alert string rules configured.");
}

function setContentwallBlockStringsView(rawViewEnabled) {
  showContentwallBlockStringsRaw = rawViewEnabled === true;
  contentwallBlockStringsParsedWrapEl?.classList.toggle("hidden", showContentwallBlockStringsRaw);
  contentwallBlockStringsRawWrapEl?.classList.toggle("hidden", !showContentwallBlockStringsRaw);
  if (toggleContentwallBlockStringsViewBtnEl) {
    toggleContentwallBlockStringsViewBtnEl.textContent = showContentwallBlockStringsRaw ? "View Parsed" : "View Raw";
    toggleContentwallBlockStringsViewBtnEl.setAttribute("aria-pressed", showContentwallBlockStringsRaw ? "true" : "false");
  }
}

function setContentwallAlertStringsView(rawViewEnabled) {
  showContentwallAlertStringsRaw = rawViewEnabled === true;
  contentwallAlertStringsParsedWrapEl?.classList.toggle("hidden", showContentwallAlertStringsRaw);
  contentwallAlertStringsRawWrapEl?.classList.toggle("hidden", !showContentwallAlertStringsRaw);
  if (toggleContentwallAlertStringsViewBtnEl) {
    toggleContentwallAlertStringsViewBtnEl.textContent = showContentwallAlertStringsRaw ? "View Parsed" : "View Raw";
    toggleContentwallAlertStringsViewBtnEl.setAttribute("aria-pressed", showContentwallAlertStringsRaw ? "true" : "false");
  }
}

function getSettingsSectionLabel(sectionId) {
  if (sectionId === "user-agent") {
    return "User Agent";
  }
  if (sectionId === "firewall") {
    return "Firewall";
  }
  if (sectionId === "contentwall") {
    return "Contentwall";
  }
  if (sectionId === "misc") {
    return "Misc";
  }
  return "Credentials";
}

function renderUnsavedChangesNotice() {
  if (!unsavedChangesNoticeEl) {
    return;
  }

  if (dirtySettingsSections.size === 0) {
    unsavedChangesNoticeEl.textContent = "";
    unsavedChangesNoticeEl.classList.add("hidden");
    return;
  }

  const labels = Array.from(dirtySettingsSections.values()).map((sectionId) => getSettingsSectionLabel(sectionId));
  unsavedChangesNoticeEl.textContent = `Unsaved changes: ${labels.join(", ")}. Auto-save is pending.`;
  unsavedChangesNoticeEl.classList.remove("hidden");
}

function markSettingsDirty(sectionId) {
  const next = String(sectionId || "credentials").trim().toLowerCase();
  dirtySettingsSections.add(next);
  renderUnsavedChangesNotice();
}

function markSettingsDirtyAndAutoSave(sectionId) {
  markSettingsDirty(sectionId);
  scheduleAutoSave(sectionId);
}

function clearSettingsDirty(sectionId) {
  if (!sectionId) {
    dirtySettingsSections.clear();
    renderUnsavedChangesNotice();
    return;
  }

  dirtySettingsSections.delete(String(sectionId || "").trim().toLowerCase());
  renderUnsavedChangesNotice();
}

function scheduleAutoSave(sectionId) {
  const next = String(sectionId || "credentials").trim().toLowerCase();
  if (!next) {
    return;
  }

  pendingAutoSaveSections.add(next);
  if (autoSaveTimer) {
    clearTimeout(autoSaveTimer);
  }

  autoSaveTimer = setTimeout(() => {
    void runAutoSave();
  }, AUTO_SAVE_DELAY_MS);
}

async function runAutoSave() {
  if (autoSaveInFlight || pendingAutoSaveSections.size === 0) {
    return;
  }

  autoSaveInFlight = true;
  const sections = Array.from(pendingAutoSaveSections.values());
  pendingAutoSaveSections.clear();

  try {
    const needsGeneralSave = sections.some((section) => GENERAL_AUTO_SAVE_SECTIONS.has(section));
    if (needsGeneralSave) {
      const saved = await saveSettingsSilently({ showFeedback: false, clearDirtySections: false });
      if (saved) {
        sections
          .filter((section) => GENERAL_AUTO_SAVE_SECTIONS.has(section))
          .forEach((section) => clearSettingsDirty(section));
      }
    }

    if (sections.includes("firewall")) {
      await saveFirewallSettings();
    }

    if (sections.includes("contentwall")) {
      await saveContentwallSettings();
    }

    setSettingsActionNotice("Changes auto-saved.", "auth-ok");
  } finally {
    autoSaveInFlight = false;
    if (pendingAutoSaveSections.size > 0) {
      if (autoSaveTimer) {
        clearTimeout(autoSaveTimer);
      }
      autoSaveTimer = setTimeout(() => {
        void runAutoSave();
      }, AUTO_SAVE_DELAY_MS);
    }
  }
}

function sendRuntimeMessage(message) {
  if (!runtime?.sendMessage) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    runtime.sendMessage(message, (response) => resolve(response));
  });
}

function setFingerprintSiteProfileControls(enabled) {
  [
    fingerprintSiteUrlEl, fingerprintSiteProfileEl, saveFingerprintSiteProfileBtnEl,
    relaxFingerprintSiteProfileBtnEl, resumeFingerprintSiteProfileBtnEl
  ].forEach((element) => { element.disabled = !enabled; });
}

async function refreshFingerprintSiteProfiles() {
  const request = ++fingerprintSiteProfileRequest;
  let response;
  try {
    response = await sendRuntimeMessage({ type: "LIST_FINGERPRINT_SITE_PROFILES" });
  } catch (error) {
    response = { ok: false, error: error.message };
  }
  if (request !== fingerprintSiteProfileRequest) {
    return false;
  }
  if (!response?.ok || !Array.isArray(response.sites)) {
    fingerprintSiteProfileAvailable = false;
    setFingerprintSiteProfileControls(false);
    fingerprintSiteProfileStatusEl.textContent = response?.error || "Could not load site profiles.";
    return false;
  }

  setFingerprintSiteProfileControls(!fingerprintSiteProfileBusy);
  fingerprintSiteProfileListEl.replaceChildren();
  if (response.sites.length === 0) {
    const empty = document.createElement("p");
    empty.className = "auth-notice";
    empty.textContent = "No saved site profiles or temporary overrides.";
    fingerprintSiteProfileListEl.appendChild(empty);
  }
  const labels = {
    inherit: "Use global settings",
    balanced: "Balanced",
    maximum: "Maximum",
    compatibility: "Compatibility"
  };
  response.sites.forEach(({ site, profile, expiresAt }) => {
    const row = document.createElement("div");
    row.className = "site-profile-row";
    const details = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = site;
    const summary = document.createElement("p");
    summary.className = "auth-notice";
    summary.textContent = `Saved: ${labels[profile] || profile}${expiresAt
      ? ` | Relaxed until ${new Date(expiresAt).toLocaleString()}`
      : ""}`;
    details.append(title, summary);
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "secondary-btn";
    edit.textContent = "Select";
    edit.setAttribute("aria-label", `Select profile for ${site}`);
    edit.addEventListener("click", () => {
      fingerprintSiteUrlEl.value = site;
      fingerprintSiteProfileEl.value = profile;
      fingerprintSiteProfileStatusEl.textContent = `Selected ${site}.`;
    });
    row.append(details, edit);
    fingerprintSiteProfileListEl.appendChild(row);
  });
  if (!fingerprintSiteProfileAvailable) {
    fingerprintSiteProfileStatusEl.textContent = "Enter a website URL or select a saved profile.";
  }
  fingerprintSiteProfileAvailable = true;
  return true;
}

async function changeFingerprintSiteProfile(action) {
  const url = fingerprintSiteUrlEl.value.trim();
  if (!url) {
    fingerprintSiteProfileStatusEl.textContent = "Enter an HTTP or HTTPS website URL.";
    return;
  }
  fingerprintSiteProfileBusy = true;
  setFingerprintSiteProfileControls(false);
  fingerprintSiteProfileStatusEl.textContent = "Applying profile...";
  let response;
  try {
    response = await sendRuntimeMessage({
      type: "SET_FINGERPRINT_SITE_PROFILE",
      url,
      action,
      profile: fingerprintSiteProfileEl.value
    });
  } catch (error) {
    response = { ok: false, error: error.message };
  }
  const refreshed = await refreshFingerprintSiteProfiles();
  fingerprintSiteProfileBusy = false;
  if (refreshed) {
    setFingerprintSiteProfileControls(true);
  }
  if (!response?.ok) {
    fingerprintSiteProfileStatusEl.textContent = response?.error || "Could not update the site profile.";
    return;
  }
  if (!refreshed) {
    return;
  }
  fingerprintSiteUrlEl.value = response.site;
  fingerprintSiteProfileEl.value = response.profile;
  fingerprintSiteProfileStatusEl.textContent = response.expiresAt
    ? `Temporary compatibility mode until ${new Date(response.expiresAt).toLocaleString()}. Reload after expiry.`
    : "Profile updated. Reload affected pages to apply it.";
}

function syncSessionPassphrase(passphrase) {
  const value = String(passphrase || "").trim();
  if (!value) {
    return sendRuntimeMessage({ type: "CLEAR_VAULT_PASSPHRASE" });
  }

  const strength = evaluatePassphrase(value);
  if (!strength.acceptable) {
    return Promise.resolve(null);
  }

  return sendRuntimeMessage({
    type: "CACHE_VAULT_PASSPHRASE",
    payload: { passphrase: value }
  });
}

function evaluatePassphrase(passphrase) {
  return AmbigidShared.assessPassphrase(passphrase);
}

function updatePassphraseMeter() {
  const result = evaluatePassphrase(passphraseInputEl.value);
  if (passphraseMeterFillEl) {
    passphraseMeterFillEl.className = `meter-fill ${result.cssClass}`.trim();
    passphraseMeterFillEl.style.width = `${result.pct}%`;
  }
  if (passphraseMeterTextEl) {
    passphraseMeterTextEl.textContent = `Strength: ${result.label}`;
  }
  return result;
}

function ensurePassphraseIsAcceptable() {
  const result = updatePassphraseMeter();
  if (!result.acceptable) {
    showStatus("Use a strong passphrase for vault operations.");
    return false;
  }

  return true;
}

function clearOptionsPassphrase() {
  passphraseInputEl.value = "";
  managerPassphraseEl.value = "";
  syncSessionPassphrase("");
  transferAuthNoticeEl.textContent = "Vault transfer status: locked";
  transferAuthNoticeEl.className = "auth-notice auth-warn";
  managerAuthNoticeEl.textContent = "Website Manager status: locked";
  managerAuthNoticeEl.className = "auth-notice auth-warn";
  updatePassphraseMeter();
  renderWebsiteManager();
}

function restartOptionsAutoLockTimer() {
  if (optionsAutoLockTimer) {
    clearTimeout(optionsAutoLockTimer);
  }

  optionsAutoLockTimer = setTimeout(() => {
    clearOptionsPassphrase();
    showStatus("Vault passphrase cleared after inactivity.");
  }, OPTIONS_AUTO_LOCK_MS);
}

function showStatus(message) {
  statusEl.textContent = message;
}

function applyOptionsTheme(enabled) {
  const isDark = enabled === true;
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  optionsDarkModeEl.checked = isDark;
}

function loadOptionsTheme() {
  storage.local.get({ optionsDarkMode: false }, (result) => {
    if (runtime?.lastError) {
      showStatus(`Could not load theme preference: ${runtime.lastError.message}`);
      return;
    }
    applyOptionsTheme(result.optionsDarkMode);
  });
}

function setTransferAuthNotice(message, cssClass) {
  transferAuthNoticeEl.textContent = message;
  transferAuthNoticeEl.className = `auth-notice ${cssClass || ""}`.trim();
}

function setManagerAuthNotice(message, cssClass) {
  managerAuthNoticeEl.textContent = message;
  managerAuthNoticeEl.className = `auth-notice ${cssClass || ""}`.trim();
}

function setSettingsActionNotice(message, cssClass) {
  if (!settingsActionNoticeEl) {
    return;
  }

  settingsActionNoticeEl.textContent = message;
  settingsActionNoticeEl.className = `auth-notice ${cssClass || ""}`.trim();
}

function applySettingsTab(tabId) {
  const target = String(tabId || "credentials").trim().toLowerCase();

  settingsNavButtons.forEach((button) => {
    const buttonTabId = String(button.dataset.settingsTab || "").trim().toLowerCase();
    const active = buttonTabId === target;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });

  settingsPanels.forEach((panel) => {
    const panelTabId = String(panel.dataset.settingsTab || "").trim().toLowerCase();
    panel.classList.toggle("hidden", panelTabId !== target);
  });

  if (target === "firewall") {
    initializeFirewallCountryMap();
    globalThis.requestAnimationFrame(() => {
      refreshFirewallMapLayout();
    });
  }

  if (target === "misc") {
    void refreshCryptoMaliciousAddressList();
  }

  if (target === "dashboard") {
    void refreshDashboard();
  }
  if (target === "fingerprint" && !fingerprintSiteProfileBusy) {
    void refreshFingerprintSiteProfiles();
  }
}

function initializeSettingsTabLayout() {
  if (settingsNavButtons.length === 0 || settingsPanels.length === 0) {
    return;
  }

  settingsNavButtons.forEach((button) => {
    button.addEventListener("click", () => {
      applySettingsTab(button.dataset.settingsTab || "credentials");
    });
  });

  const hash = String(globalThis.location?.hash || "").toLowerCase();
  if (hash === "#website-manager-section") {
    applySettingsTab("credentials");
    return;
  }

  const activeButton = settingsNavButtons.find((button) => button.classList.contains("active"));
  applySettingsTab(activeButton?.dataset.settingsTab || "credentials");
}

function ensureUserAgentProfilesRendered(customProfiles = []) {
  if (!fixedUserAgentIdEl || !userAgentPoolListEl) {
    return;
  }

  const selected = fixedUserAgentIdEl.value;
  fixedUserAgentIdEl.replaceChildren();
  const blank = document.createElement("option");
  blank.value = "";
  blank.textContent = "Choose a profile";
  fixedUserAgentIdEl.appendChild(blank);

  AmbigidShared.getFixedUserAgentProfiles(customProfiles).forEach((profile) => {
    const option = document.createElement("option");
    option.value = profile.id;
    option.textContent = profile.label;
    fixedUserAgentIdEl.appendChild(option);
  });
  fixedUserAgentIdEl.value = selected;

  if (userAgentPoolListEl.childElementCount === 0) {
    AmbigidShared.USER_AGENT_PROFILES.forEach((profile) => {
      const label = document.createElement("label");
      label.className = "checkbox-row";

      const input = document.createElement("input");
      input.type = "checkbox";
      input.dataset.profileId = profile.id;

      label.append(input, document.createTextNode(profile.label));
      userAgentPoolListEl.appendChild(label);
    });
  }
}

function applyUserAgentModeVisibility(mode) {
  if (!fixedUserAgentRowEl || !customUserAgentRowEl || !userAgentPoolListEl || !userAgentStickyRowEl) {
    return;
  }

  fixedUserAgentRowEl.classList.toggle("hidden", mode !== "fixed");
  customUserAgentRowEl.classList.toggle("hidden", mode !== "custom");
  userAgentPoolListEl.classList.toggle("hidden", mode !== "random");
  document.getElementById("userAgentPoolLabel").classList.toggle("hidden", mode !== "random");
  userAgentStickyRowEl.classList.toggle("hidden", mode !== "random");
}

function setUserAgentControlsFromSettings(settings) {
  ensureUserAgentProfilesRendered(settings.userAgentCustomProfiles);
  if (!userAgentModeEl || !fixedUserAgentIdEl || !userAgentPoolListEl) {
    return;
  }

  userAgentModeEl.value = settings.userAgentMode || "off";
  fixedUserAgentIdEl.value = settings.fixedUserAgentId || "";
  userAgentCustomProfilesEl.value = settings.userAgentCustomProfiles.join("\n");
  if (customUserAgentEl) {
    customUserAgentEl.value = settings.customUserAgent || "";
  }
  userAgentStickModeEl.value = settings.userAgentStickMode || "none";
  userAgentStickRequestsEl.value = String(settings.userAgentStickRequests || 1);
  userAgentIncludePatternsEl.value = (settings.userAgentIncludePatterns || []).join("\n");
  userAgentExcludePatternsEl.value = (settings.userAgentExcludePatterns || []).join("\n");

  const selected = new Set(settings.userAgentPoolIds || []);
  userAgentPoolListEl.querySelectorAll("input[type=checkbox][data-profile-id]").forEach((checkbox) => {
    checkbox.checked = selected.has(checkbox.dataset.profileId);
  });

  applyUserAgentModeVisibility(userAgentModeEl.value);
}

async function saveCustomUserAgentProfiles() {
  let customProfiles;
  try {
    customProfiles = AmbigidShared.parseCustomUserAgentList(userAgentCustomProfilesEl.value);
  } catch (error) {
    userAgentCustomProfilesStatusEl.textContent = error.message;
    return;
  }

  const settings = await AmbigidShared.getSettings();
  const selected = fixedUserAgentIdEl.value;
  if ([selected, settings.fixedUserAgentId].some((id) =>
    id.startsWith("custom:") && !AmbigidShared.getUserAgentProfileById(id, customProfiles)
  )) {
    userAgentCustomProfilesStatusEl.textContent = "Select another fixed profile before removing the selected custom agent.";
    return;
  }

  try {
    await new Promise((resolve, reject) => {
      storage.local.set({ userAgentCustomProfiles: customProfiles }, () => {
        if (runtime?.lastError) {
          reject(new Error(runtime.lastError.message));
          return;
        }
        resolve();
      });
    });
  } catch (error) {
    console.error("Failed to save custom User-Agent profiles:", error);
    userAgentCustomProfilesStatusEl.textContent = `Could not save custom agents: ${error.message}`;
    return;
  }

  ensureUserAgentProfilesRendered(customProfiles);
  fixedUserAgentIdEl.value = selected;
  userAgentCustomProfilesEl.value = customProfiles.join("\n");
  userAgentCustomProfilesStatusEl.textContent = "Custom agents updated.";
}

function updateFirewallControlsEnabledState() {
  if (!firewallPanelEl || !firewallEnabledEl) {
    return;
  }

  const firewallEnabled = firewallEnabledEl.checked === true;
  const dependentControls = firewallPanelEl.querySelectorAll("input, select, textarea, button");
  dependentControls.forEach((control) => {
    if (control === firewallEnabledEl) {
      return;
    }
    control.disabled = !firewallEnabled;
  });

  firewallPanelEl.classList.toggle("firewall-controls-disabled", !firewallEnabled);
}

function updateContentwallControlsEnabledState() {
  if (!contentwallPanelEl || !contentwallEnabledEl) {
    return;
  }

  const contentwallEnabled = contentwallEnabledEl.checked === true;
  const dependentControls = contentwallPanelEl.querySelectorAll("input, select, textarea, button");
  dependentControls.forEach((control) => {
    if (control === contentwallEnabledEl) {
      return;
    }
    control.disabled = !contentwallEnabled;
  });

  contentwallPanelEl.classList.toggle("contentwall-controls-disabled", !contentwallEnabled);
}

function setCryptoControlsFromSettings(settings) {
  if (cryptoTrackMaliciousEthereumAddressesEl) {
    cryptoTrackMaliciousEthereumAddressesEl.checked = settings.cryptoTrackMaliciousEthereumAddresses === true;
  }
  if (cryptoLogMaliciousEthereumEncountersEl) {
    cryptoLogMaliciousEthereumEncountersEl.checked = settings.cryptoLogMaliciousEthereumEncounters !== false;
  }
  if (cryptoAutoCreateContentwallAlertForMaliciousEthereumAddressesEl) {
    cryptoAutoCreateContentwallAlertForMaliciousEthereumAddressesEl.checked = settings.cryptoAutoCreateContentwallAlertForMaliciousEthereumAddresses === true;
  }
  if (cryptoAutoCreateContentwallBlockForMaliciousEthereumAddressesEl) {
    cryptoAutoCreateContentwallBlockForMaliciousEthereumAddressesEl.checked = settings.cryptoAutoCreateContentwallBlockForMaliciousEthereumAddresses === true;
  }
}

function formatCryptoDateLabel(value) {
  const parsed = Date.parse(String(value || ""));
  if (!Number.isFinite(parsed)) {
    return "-";
  }
  return new Date(parsed).toLocaleString();
}

function renderCryptoMaliciousAddressList(entries) {
  if (!cryptoMaliciousAddressListEl) {
    return;
  }

  cryptoMaliciousAddressListEl.innerHTML = "";
  if (!Array.isArray(entries) || entries.length === 0) {
    const empty = document.createElement("div");
    empty.className = "crypto-address-list-empty";
    empty.textContent = "No malicious address reports captured yet.";
    cryptoMaliciousAddressListEl.appendChild(empty);
    return;
  }

  entries.forEach((entry) => {
    const row = document.createElement("div");
    row.className = "crypto-address-row";

    const addressValue = String(entry?.address || "-");
    const addressLink = document.createElement("a");
    addressLink.className = "crypto-address-link";
    addressLink.textContent = addressValue;
    addressLink.href = runtime?.getURL
      ? runtime.getURL(`src/crypto-encounters.html?address=${encodeURIComponent(addressValue)}`)
      : `src/crypto-encounters.html?address=${encodeURIComponent(addressValue)}`;
    addressLink.target = "_blank";
    addressLink.rel = "noopener noreferrer";

    const addressEl = document.createElement("div");
    addressEl.className = "crypto-address-value";
    addressEl.appendChild(addressLink);

    const noteEl = document.createElement("div");
    noteEl.className = "crypto-address-note";
    noteEl.textContent = String(entry?.note || "-");

    const sightings = Number.isFinite(entry?.sightings) ? entry.sightings : 1;
    const firstSeen = formatCryptoDateLabel(entry?.firstSeenAt);
    const lastSeen = formatCryptoDateLabel(entry?.lastSeenAt);
    const sourceUrl = String(entry?.sourceUrl || "-");
    const metaEl = document.createElement("div");
    metaEl.className = "crypto-address-meta";
    metaEl.textContent = `Sightings: ${sightings} | First seen: ${firstSeen} | Last seen: ${lastSeen} | Source: ${sourceUrl}`;

    row.append(addressEl, noteEl, metaEl);
    cryptoMaliciousAddressListEl.appendChild(row);
  });
}

async function refreshCryptoMaliciousAddressList() {
  if (!cryptoMaliciousAddressListEl) {
    return;
  }

  const reportMap = await new Promise((resolve) => {
    storage.local.get({ [CRYPTO_MALICIOUS_ETH_KEY]: {} }, (result) => {
      const value = result?.[CRYPTO_MALICIOUS_ETH_KEY];
      if (!value || typeof value !== "object") {
        resolve({});
        return;
      }
      resolve(value);
    });
  });

  const entries = Object.values(reportMap || {})
    .filter((entry) => entry && typeof entry === "object")
    .sort((a, b) => String(b?.lastSeenAt || "").localeCompare(String(a?.lastSeenAt || "")))
    .slice(0, 500);
  renderCryptoMaliciousAddressList(entries);
}

async function refreshUserAgentRuntimeNotice() {
  if (!userAgentRuntimeNoticeEl) {
    return;
  }

  const value = await new Promise((resolve) => {
    storage.local.get({ userAgentRuntimeStatus: "User-Agent module status: pending." }, (result) => {
      resolve(result.userAgentRuntimeStatus || "User-Agent module status: pending.");
    });
  });

  userAgentRuntimeNoticeEl.textContent = value;
}

function setFirewallRuntimeNotice(message) {
  if (!firewallRuntimeNoticeEl) {
    return;
  }

  firewallRuntimeNoticeEl.textContent = String(message || "Firewall status: pending.");
}

function setContentwallRuntimeNotice(message) {
  if (!contentwallRuntimeNoticeEl) {
    return;
  }

  contentwallRuntimeNoticeEl.textContent = String(message || "Contentwall status: pending.");
}

function setFirewallListStat(element, label, listPayload, blockedCount) {
  if (!element) {
    return;
  }

  const domainCount = Array.isArray(listPayload?.domainSuffixes) ? listPayload.domainSuffixes.length : 0;
  const ipCount = Array.isArray(listPayload?.ipRanges) ? listPayload.ipRanges.length : 0;
  element.textContent = `${label}: domains=${domainCount}, cidr=${ipCount}, blocked=${blockedCount}`;
}

function normalizeCountryCodeTextToList(text) {
  const seen = new Set();
  const normalized = [];
  String(text || "")
    .split(/[\n,\s]+/)
    .map((item) => item.trim().toLowerCase())
    .forEach((countryCode) => {
      if (!/^[a-z]{2}$/.test(countryCode) || seen.has(countryCode)) {
        return;
      }
      seen.add(countryCode);
      normalized.push(countryCode);
    });

  return normalized;
}

function normalizeContentwallTextToList(text) {
  const lines = String(text || "")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const seen = new Set();
  const normalized = [];

  lines.forEach((line) => {
    const [left, ...rest] = line.split("|");
    if (rest.length > 0) {
      const token = String(left || "").trim().toLowerCase();
      const note = String(rest.join("|") || "").trim().slice(0, 200);
      if (token.length < 2 || token.length > 160 || seen.has(token)) {
        return;
      }
      seen.add(token);
      normalized.push({ value: token, note });
      return;
    }

    line.split(",").forEach((fragment) => {
      const token = String(fragment || "").trim().toLowerCase();
      if (token.length < 2 || token.length > 160 || seen.has(token)) {
        return;
      }
      seen.add(token);
      normalized.push({ value: token, note: "" });
    });
  });

  return normalized.slice(0, 500);
}

function formatContentwallRulesToText(rules) {
  return (Array.isArray(rules) ? rules : [])
    .map((rule) => {
      const value = String(rule?.value || "").trim();
      const note = String(rule?.note || "").trim();
      if (!value) {
        return "";
      }
      return note ? `${value} | ${note}` : value;
    })
    .filter(Boolean)
    .join("\n");
}

function normalizeContentwallAlertTextToList(text) {
  const lines = String(text || "")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const seen = new Set();
  const normalized = [];
  lines.forEach((line) => {
    const [left, ...rest] = line.split("|");
    if (rest.length > 0) {
      const token = String(left || "").trim().toLowerCase();
      const note = String(rest.join("|") || "").trim().slice(0, 200);
      if (token.length < 2 || token.length > 160 || seen.has(token)) {
        return;
      }
      seen.add(token);
      normalized.push({ value: token, note });
      return;
    }

    line.split(",").forEach((fragment) => {
      const token = String(fragment || "").trim().toLowerCase();
      if (token.length < 2 || token.length > 160 || seen.has(token)) {
        return;
      }
      seen.add(token);
      normalized.push({ value: token, note: "" });
    });
  });

  return normalized.slice(0, 500);
}

function setFirewallCountryCodesText(countryCodes) {
  if (!firewallCountryCodesEl) {
    return;
  }

  const normalized = normalizeCountryCodeTextToList(Array.isArray(countryCodes) ? countryCodes.join(",") : countryCodes);
  firewallCountryCodesEl.value = normalized.join(", ");
}

function syncCountryMapSelectionFromField() {
  if (!firewallCountryMapInstance) {
    return;
  }

  const selected = new Set(
    normalizeCountryCodeTextToList(firewallCountryCodesEl?.value || "")
      .map((countryCode) => countryCode.toUpperCase())
  );

  getRegionDerivedCountryCodes().forEach((countryCode) => {
    selected.add(String(countryCode || "").toUpperCase());
  });

  firewallCountryMapInstance.setSelectedRegions(Array.from(selected.values()));
}

function refreshFirewallMapLayout() {
  if (!firewallCountryMapInstance || !firewallCountryMapEl?.clientWidth || !firewallCountryMapEl.clientHeight) {
    return;
  }

  try {
    if (typeof firewallCountryMapInstance.updateSize === "function") {
      firewallCountryMapInstance.updateSize();
    }
    syncCountryMapSelectionFromField();
  } catch (error) {
    console.warn("Failed to refresh firewall map layout:", error);
  }
}

function refreshCoveredRegionsFromCountryCodes() {
  coveredFirewallRegions.clear();

  const blockedCountries = new Set(normalizeCountryCodeTextToList(firewallCountryCodesEl?.value || ""));
  Object.entries(firewallRegionCountryMap || {}).forEach(([regionId, countryCodes]) => {
    const normalizedCountries = (Array.isArray(countryCodes) ? countryCodes : [])
      .map((countryCode) => String(countryCode || "").trim().toLowerCase())
      .filter((countryCode) => /^[a-z]{2}$/.test(countryCode));

    if (normalizedCountries.length === 0) {
      return;
    }

    const allCovered = normalizedCountries.every((countryCode) => blockedCountries.has(countryCode));
    if (allCovered) {
      coveredFirewallRegions.add(String(regionId || "").trim().toLowerCase());
    }
  });
}

function initializeFirewallCountryMap() {
  if (!firewallCountryMapEl || firewallCountryMapInstance) {
    return;
  }

  if (typeof globalThis.jsVectorMap !== "function") {
    return;
  }

  try {
    firewallCountryMapInstance = new globalThis.jsVectorMap({
      selector: "#firewallCountryMap",
      map: "world_merc",
      regionsSelectable: true,
      regionsSelectableOne: false,
      zoomButtons: true,
      zoomOnScroll: true,
      showTooltip: true,
      regionStyle: {
        initial: {
          fill: "#dce7f2",
          stroke: "#8aa3ba",
          strokeWidth: 0.7,
          fillOpacity: 1
        },
        hover: {
          fill: "#bfd3e6",
          cursor: "pointer",
          fillOpacity: 1
        },
        selected: {
          fill: "#0d9488",
          stroke: "#0b7c72",
          strokeWidth: 1.1,
          fillOpacity: 1
        }
      },
      onRegionSelected(code, isSelected) {
        const cc = String(code || "").trim().toLowerCase();
        if (!/^[a-z]{2}$/.test(cc)) {
          return;
        }

        const current = new Set(normalizeCountryCodeTextToList(firewallCountryCodesEl?.value || ""));
        if (isSelected) {
          current.add(cc);
        } else {
          current.delete(cc);
        }

        setFirewallCountryCodesText(Array.from(current.values()).sort());
        markSettingsDirtyAndAutoSave("firewall");
        refreshCoveredRegionsFromCountryCodes();
        renderFirewallRegionMap();
        updateFirewallRegionSummary();
        updateBlockedCountriesSummary();
      }
    });

    refreshCoveredRegionsFromCountryCodes();
    renderFirewallRegionMap();
    updateFirewallRegionSummary();
    syncCountryMapSelectionFromField();
  } catch (error) {
    console.warn("Failed to initialize firewall country map:", error);
  }
}

function renderFirewallRegionMap() {
  if (!firewallRegionMapEl) {
    return;
  }

  firewallRegionMapEl.querySelectorAll(".region-tile[data-region]").forEach((button) => {
    const regionId = String(button.dataset.region || "").trim().toLowerCase();
    const active = selectedFirewallRegions.has(regionId) || coveredFirewallRegions.has(regionId);
    const autoActive = !selectedFirewallRegions.has(regionId) && coveredFirewallRegions.has(regionId);
    button.classList.toggle("active", active);
    button.classList.toggle("auto-active", autoActive);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });
}

function updateFirewallRegionSummary() {
  if (!firewallRegionSummaryEl) {
    return;
  }

  const regions = Array.from(selectedFirewallRegions.values());
  const autoRegions = Array.from(coveredFirewallRegions.values()).filter((regionId) => !selectedFirewallRegions.has(regionId));
  const countrySet = new Set();
  regions.forEach((regionId) => {
    (firewallRegionCountryMap[regionId] || []).forEach((countryCode) => {
      const cc = String(countryCode || "").toLowerCase();
      if (/^[a-z]{2}$/.test(cc)) {
        countrySet.add(cc);
      }
    });
  });

  if (regions.length === 0 && autoRegions.length === 0) {
    firewallRegionSummaryEl.textContent = "Regions selected: none.";
    return;
  }

  const selectedLabel = regions.length > 0 ? regions.join(", ") : "none";
  const autoLabel = autoRegions.length > 0 ? autoRegions.join(", ") : "none";
  firewallRegionSummaryEl.textContent = `Regions selected: ${selectedLabel} | auto-highlighted from country coverage: ${autoLabel} | mapped countries: ${countrySet.size}`;
}

function getRegionDerivedCountryCodes() {
  const regionCountries = new Set();
  Array.from(selectedFirewallRegions.values()).forEach((regionId) => {
    (firewallRegionCountryMap[regionId] || []).forEach((countryCode) => {
      const cc = String(countryCode || "").toLowerCase();
      if (/^[a-z]{2}$/.test(cc)) {
        regionCountries.add(cc);
      }
    });
  });
  return regionCountries;
}

function updateBlockedCountriesSummary() {
  if (!firewallBlockedCountriesSummaryEl) {
    return;
  }

  const manualCountries = new Set(normalizeCountryCodeTextToList(firewallCountryCodesEl?.value || ""));
  const regionCountries = getRegionDerivedCountryCodes();
  const listCountries = new Set();

  const enabledListIds = [];
  if (firewallListSstEl?.checked) {
    enabledListIds.push("state-sponsors-terrorism");
  }
  if (firewallListOfacEl?.checked) {
    enabledListIds.push("ofac");
  }

  enabledListIds.forEach((listId) => {
    const listPayload = firewallListDefinitions[listId];
    (Array.isArray(listPayload?.countryCodes) ? listPayload.countryCodes : []).forEach((countryCode) => {
      const cc = String(countryCode || "").toLowerCase();
      if (/^[a-z]{2}$/.test(cc)) {
        listCountries.add(cc);
      }
    });
  });

  const effective = new Set([...manualCountries, ...regionCountries, ...listCountries]);
  if (effective.size === 0) {
    firewallBlockedCountriesSummaryEl.textContent = "Blocked countries: none.";
    return;
  }

  const codes = Array.from(effective.values()).sort();
  firewallBlockedCountriesSummaryEl.textContent = `Blocked countries (${codes.length}): ${codes.join(", ")}`;
}

function formatFirewallLogEntries(entries) {
  if (!Array.isArray(entries) || entries.length === 0) {
    return "No firewall log entries yet.";
  }

  return entries.map((entry) => {
    const timestamp = entry?.blockedAt ? new Date(entry.blockedAt).toLocaleString() : "time?";
    const blockedHost = String(entry?.blockedHost || "-");
    const pageHost = String(entry?.pageHost || "-");
    const pageUrl = String(entry?.pageUrl || "-");
    const requestUrl = String(entry?.url || "-");
    const note = String(entry?.matchedNote || "-");
    const listId = String(entry?.listId || "firewall");
    const matchType = String(entry?.matchType || "domain");
    const requestType = String(entry?.requestType || "other");
    return `${timestamp} | blocked=${blockedHost} | page=${pageHost} | note=${note} | pageUrl=${pageUrl} | requestUrl=${requestUrl} | rule=${listId} | match=${matchType} | type=${requestType}`;
  }).join("\n");
}

function formatContentwallAlertLogEntries(entries) {
  if (!Array.isArray(entries) || entries.length === 0) {
    return "No contentwall alert log entries yet.";
  }

  return entries.map((entry) => {
    const timestamp = entry?.detectedAt ? new Date(entry.detectedAt).toLocaleString() : "time?";
    const host = String(entry?.host || "-");
    const pageHost = String(entry?.pageHost || "-");
    const pageUrl = String(entry?.pageUrl || "-");
    const matchedUrl = String(entry?.url || "-");
    const matched = String(entry?.matchedString || "-");
    const note = String(entry?.matchedNote || "-");
    const matchType = String(entry?.matchType || "content-page");
    return `${timestamp} | host=${host} | page=${pageHost} | pageUrl=${pageUrl} | matchedUrl=${matchedUrl} | matched=${matched} | note=${note} | type=${matchType}`;
  }).join("\n");
}

function renderFirewallStatusPayload(payload) {
  if (!payload) {
    setFirewallRuntimeNotice("Firewall status: unavailable.");
    setContentwallRuntimeNotice("Contentwall status: unavailable.");
    return;
  }

  const settings = payload.settings || {};
  firewallRegionCountryMap = {
    ...DEFAULT_FIREWALL_REGION_COUNTRY_MAP,
    ...(payload.regionCountryMap && typeof payload.regionCountryMap === "object"
      ? payload.regionCountryMap
      : {})
  };
  firewallListDefinitions = payload.definitions && typeof payload.definitions === "object"
    ? payload.definitions
    : {};

  const enabledListIds = new Set(Array.isArray(settings.firewallEnabledListIds) ? settings.firewallEnabledListIds : []);
  if (firewallEnabledEl) {
    firewallEnabledEl.checked = settings.firewallEnabled !== false;
  }
  if (firewallBlockingModeEl) {
    const nextMode = String(settings.firewallBlockingMode || "hard").toLowerCase();
    firewallBlockingModeEl.value = nextMode === "informative" ? "informative" : "hard";
  }
  if (firewallListSstEl) {
    firewallListSstEl.checked = enabledListIds.has("state-sponsors-terrorism");
  }
  if (firewallListOfacEl) {
    firewallListOfacEl.checked = enabledListIds.has("ofac");
  }
  if (firewallCountryCodesEl) {
    const countryCodes = Array.isArray(settings.firewallBlockedCountries) ? settings.firewallBlockedCountries : [];
    setFirewallCountryCodesText(countryCodes);
  }
  if (firewallLogEnabledEl) {
    firewallLogEnabledEl.checked = settings.firewallLogEnabled === true;
  }
  if (firewallLogMaxLinesEl) {
    firewallLogMaxLinesEl.value = String(Number.isFinite(settings.firewallLogMaxLines) ? settings.firewallLogMaxLines : 250);
  }
  if (contentwallEnabledEl) {
    contentwallEnabledEl.checked = settings.contentwallEnabled === true;
  }
  if (contentwallScanPageTextEl) {
    contentwallScanPageTextEl.checked = settings.contentwallScanPageText !== false;
  }
  if (contentwallBlockStringsEl) {
    const rules = Array.isArray(settings.contentwallRules)
      ? settings.contentwallRules
      : normalizeContentwallTextToList(Array.isArray(settings.contentwallBlockStrings) ? settings.contentwallBlockStrings.join("\n") : "");
    contentwallBlockStringsEl.value = formatContentwallRulesToText(rules);
  }
  if (contentwallAlertStringsEl) {
    const alertRules = Array.isArray(settings.contentwallAlertRules)
      ? settings.contentwallAlertRules
      : normalizeContentwallAlertTextToList(settings.contentwallAlertStrings || []);
    contentwallAlertStringsEl.value = formatContentwallRulesToText(alertRules);
  }
  if (contentwallAutoInjectFirewallAlertsEl) {
    contentwallAutoInjectFirewallAlertsEl.checked = settings.contentwallAutoInjectFirewallAlerts === true;
  }
  if (contentwallAlertLogEnabledEl) {
    contentwallAlertLogEnabledEl.checked = settings.contentwallAlertLogEnabled === true;
  }
  if (contentwallAlertLogMaxLinesEl) {
    contentwallAlertLogMaxLinesEl.value = String(Number.isFinite(settings.contentwallAlertLogMaxLines) ? settings.contentwallAlertLogMaxLines : 250);
  }
  updateFirewallControlsEnabledState();
  updateContentwallControlsEnabledState();
  if (firewallLogOutputEl) {
    firewallLogOutputEl.value = formatFirewallLogEntries(payload.logs || []);
  }
  if (contentwallAlertLogOutputEl) {
    contentwallAlertLogOutputEl.value = formatContentwallAlertLogEntries(payload.contentwallAlertLogs || []);
  }
  renderFirewallLogTable(payload.logs || []);
  renderContentwallAlertLogTable(payload.contentwallAlertLogs || []);
  refreshContentwallRuleViews();
  setFirewallLogView(showFirewallLogRaw);
  setContentwallBlockStringsView(showContentwallBlockStringsRaw);
  setContentwallAlertStringsView(showContentwallAlertStringsRaw);
  setContentwallAlertLogView(showContentwallAlertLogRaw);

  selectedFirewallRegions.clear();
  (Array.isArray(settings.firewallBlockedRegions) ? settings.firewallBlockedRegions : []).forEach((regionId) => {
    selectedFirewallRegions.add(String(regionId || "").trim().toLowerCase());
  });
  refreshCoveredRegionsFromCountryCodes();
  renderFirewallRegionMap();
  updateFirewallRegionSummary();
  syncCountryMapSelectionFromField();
  updateBlockedCountriesSummary();

  const blockedTotal = Number.isFinite(payload.stats?.blockedRequests) ? payload.stats.blockedRequests : 0;
  const blockedByList = payload.stats?.blockedByList || {};
  const blockedSst = Number.isFinite(blockedByList["state-sponsors-terrorism"]) ? blockedByList["state-sponsors-terrorism"] : 0;
  const blockedOfac = Number.isFinite(blockedByList.ofac) ? blockedByList.ofac : 0;
  setFirewallListStat(
    firewallSstStatsEl,
    "State Sponsors of Terrorism",
    payload.cache?.lists?.["state-sponsors-terrorism"],
    blockedSst
  );
  setFirewallListStat(
    firewallOfacStatsEl,
    "OFAC",
    payload.cache?.lists?.ofac,
    blockedOfac
  );

  const refreshedAt = payload.cache?.updatedAt
    ? new Date(payload.cache.updatedAt).toLocaleTimeString()
    : "never";
  const lastBlockedHost = String(payload.stats?.lastBlockedHost || "-");
  const lastBlockedPageHost = String(payload.stats?.lastBlockedPageHost || "-");
  const lastList = String(payload.stats?.lastBlockedListId || "-");
  const enforcementMode = String(payload.enforcementMode || "unknown");
  setFirewallRuntimeNotice(
    `Firewall status: ${payload.active ? "active" : "inactive"} (${enforcementMode}) | total blocked=${blockedTotal} | last host=${lastBlockedHost} | page=${lastBlockedPageHost} | last list=${lastList} | refreshed=${refreshedAt}`
  );

  const contentwallRules = Array.isArray(settings.contentwallRules) ? settings.contentwallRules : [];
  const contentwallAlertRules = Array.isArray(settings.contentwallAlertRules) ? settings.contentwallAlertRules : [];
  setContentwallRuntimeNotice(
    `Contentwall status: ${settings.contentwallEnabled === true ? "enabled" : "disabled"} | scan-page-text=${settings.contentwallScanPageText !== false ? "on" : "off"} | block-rules=${contentwallRules.length} | alert-rules=${contentwallAlertRules.length} | auto-firewall-alerts=${settings.contentwallAutoInjectFirewallAlerts === true ? "on" : "off"}`
  );
}

async function loadFirewallSettings() {
  if (!firewallEnabledEl || !firewallListSstEl || !firewallListOfacEl) {
    return;
  }

  const response = await sendRuntimeMessage({ type: "GET_FIREWALL_STATUS" });
  if (!response?.ok) {
    setFirewallRuntimeNotice(response?.error || "Firewall status: unavailable.");
    return;
  }

  renderFirewallStatusPayload(response);
}

async function saveFirewallSettings() {
  if (!firewallEnabledEl || !firewallListSstEl || !firewallListOfacEl) {
    return;
  }

  const current = await sendRuntimeMessage({ type: "GET_FIREWALL_STATUS" });
  if (!current?.ok) {
    setFirewallRuntimeNotice(current?.error || "Failed to load current settings before apply.");
    return;
  }

  const currentSettings = current.settings || {};

  const enabledListIds = [];
  if (firewallListSstEl.checked) {
    enabledListIds.push("state-sponsors-terrorism");
  }
  if (firewallListOfacEl.checked) {
    enabledListIds.push("ofac");
  }

  const blockedCountries = normalizeCountryCodeTextToList(firewallCountryCodesEl?.value || "");
  const blockedRegions = Array.from(selectedFirewallRegions.values());
  const firewallLogMaxLines = Number.parseInt(firewallLogMaxLinesEl?.value || "250", 10);
  const firewallBlockingMode = String(firewallBlockingModeEl?.value || "hard").toLowerCase();
  const response = await sendRuntimeMessage({
    type: "SET_FIREWALL_SETTINGS",
    payload: {
      firewallEnabled: firewallEnabledEl.checked,
      firewallBlockingMode: firewallBlockingMode === "informative" ? "informative" : "hard",
      firewallEnabledListIds: enabledListIds,
      firewallBlockedCountries: blockedCountries,
      firewallBlockedRegions: blockedRegions,
      firewallLogEnabled: firewallLogEnabledEl?.checked === true,
      firewallLogMaxLines: Number.isFinite(firewallLogMaxLines) ? firewallLogMaxLines : 250,
      contentwallAlertLogEnabled: currentSettings.contentwallAlertLogEnabled === true,
      contentwallAlertLogMaxLines: Number.isFinite(currentSettings.contentwallAlertLogMaxLines)
        ? currentSettings.contentwallAlertLogMaxLines
        : 250,
      contentwallEnabled: currentSettings.contentwallEnabled === true,
      contentwallScanPageText: currentSettings.contentwallScanPageText !== false,
      contentwallAutoInjectFirewallAlerts: currentSettings.contentwallAutoInjectFirewallAlerts === true,
      contentwallBlockStrings: Array.isArray(currentSettings.contentwallRules)
        ? currentSettings.contentwallRules
        : (Array.isArray(currentSettings.contentwallBlockStrings) ? currentSettings.contentwallBlockStrings : []),
      contentwallAlertStrings: Array.isArray(currentSettings.contentwallAlertRules)
        ? currentSettings.contentwallAlertRules
        : (Array.isArray(currentSettings.contentwallAlertStrings) ? currentSettings.contentwallAlertStrings : [])
    }
  });

  if (!response?.ok) {
    setFirewallRuntimeNotice(response?.error || "Failed to apply firewall settings.");
    return;
  }

  setSettingsActionNotice("Firewall settings applied.", "auth-ok");
  showStatus("Firewall settings applied.");
  renderFirewallStatusPayload(response);
  clearSettingsDirty("firewall");
}

async function saveContentwallSettings() {
  const current = await sendRuntimeMessage({ type: "GET_FIREWALL_STATUS" });
  if (!current?.ok) {
    setContentwallRuntimeNotice(current?.error || "Failed to load current settings before apply.");
    return;
  }

  const settings = current.settings || {};
  const contentwallBlockStrings = normalizeContentwallTextToList(contentwallBlockStringsEl?.value || "");
  const contentwallAlertStrings = normalizeContentwallAlertTextToList(contentwallAlertStringsEl?.value || "");

  const response = await sendRuntimeMessage({
    type: "SET_FIREWALL_SETTINGS",
    payload: {
      firewallEnabled: settings.firewallEnabled !== false,
      firewallBlockingMode: String(settings.firewallBlockingMode || "hard").toLowerCase() === "informative" ? "informative" : "hard",
      firewallEnabledListIds: Array.isArray(settings.firewallEnabledListIds) ? settings.firewallEnabledListIds : [],
      firewallBlockedCountries: Array.isArray(settings.firewallBlockedCountries) ? settings.firewallBlockedCountries : [],
      firewallBlockedRegions: Array.isArray(settings.firewallBlockedRegions) ? settings.firewallBlockedRegions : [],
      firewallLogEnabled: settings.firewallLogEnabled === true,
      firewallLogMaxLines: Number.isFinite(settings.firewallLogMaxLines) ? settings.firewallLogMaxLines : 250,
      contentwallAlertLogEnabled: contentwallAlertLogEnabledEl?.checked === true,
      contentwallAlertLogMaxLines: Number.parseInt(contentwallAlertLogMaxLinesEl?.value || "250", 10),
      contentwallEnabled: contentwallEnabledEl?.checked === true,
      contentwallScanPageText: contentwallScanPageTextEl?.checked !== false,
      contentwallAutoInjectFirewallAlerts: contentwallAutoInjectFirewallAlertsEl?.checked === true,
      contentwallBlockStrings,
      contentwallAlertStrings
    }
  });

  if (!response?.ok) {
    setContentwallRuntimeNotice(response?.error || "Failed to apply contentwall settings.");
    return;
  }

  setSettingsActionNotice("Contentwall settings applied.", "auth-ok");
  showStatus("Contentwall settings applied.");
  renderFirewallStatusPayload(response);
  clearSettingsDirty("contentwall");
}

async function clearContentwallAlertLog() {
  const response = await sendRuntimeMessage({ type: "CLEAR_CONTENTWALL_ALERT_LOG" });
  if (!response?.ok) {
    setContentwallRuntimeNotice(response?.error || "Failed to clear contentwall alert log.");
    return;
  }

  showStatus("Contentwall alert log cleared.");
  renderFirewallStatusPayload(response);
  clearSettingsDirty("contentwall");
}

async function clearFirewallLog() {
  const response = await sendRuntimeMessage({ type: "CLEAR_FIREWALL_LOG" });
  if (!response?.ok) {
    setFirewallRuntimeNotice(response?.error || "Failed to clear firewall log.");
    return;
  }

  showStatus("Firewall log cleared.");
  renderFirewallStatusPayload(response);
  clearSettingsDirty("firewall");
}

async function refreshFirewallLists() {
  const response = await sendRuntimeMessage({ type: "REFRESH_FIREWALL_LISTS" });
  if (!response?.ok) {
    setFirewallRuntimeNotice(response?.error || "Failed to refresh firewall lists.");
    return;
  }

  showStatus("Firewall lists refreshed.");
  renderFirewallStatusPayload(response);
}

async function updateManagerDebugNotice() {
  if (!managerDebugNoticeEl) {
    return;
  }

  const debugState = await new Promise((resolve) => {
    storage.local.get({ managerVaultDebugState: null }, (result) => {
      resolve(result.managerVaultDebugState || null);
    });
  });

  if (!debugState) {
    managerDebugNoticeEl.textContent = "Debug: awaiting generation telemetry.";
    managerDebugNoticeEl.className = "auth-notice auth-warn";
    return;
  }

  const updatedLabel = debugState.updatedAt ? new Date(debugState.updatedAt).toLocaleTimeString() : "n/a";
  const saveStatus = debugState.saveSucceeded
    ? "saved"
    : (debugState.saveAttempted ? `failed (${debugState.saveError || "unknown"})` : "not attempted");
  const queueInfo = `queued=${Number.isFinite(debugState.pendingQueued) ? debugState.pendingQueued : 0}, flushed=${Number.isFinite(debugState.pendingFlushed) ? debugState.pendingFlushed : 0}, failed=${Number.isFinite(debugState.pendingFailed) ? debugState.pendingFailed : 0}`;

  managerDebugNoticeEl.textContent = `Debug: cache=${debugState.cachePresent ? "yes" : "no"}, attempt=${debugState.saveAttempted ? "yes" : "no"}, result=${saveStatus}, ${queueInfo}, origin=${debugState.lastOrigin || "n/a"}, source=${debugState.source || "n/a"}, at=${updatedLabel}`;
  managerDebugNoticeEl.className = `auth-notice ${debugState.saveSucceeded ? "auth-ok" : "auth-warn"}`;
}

async function verifyPassphraseAgainstVault(passphrase) {
  const vault = await AmbigidShared.getVault();
  const totalEntries = Object.keys(vault || {}).length;
  const encryptedEntries = [];
  Object.entries(vault || {}).forEach(([siteKey, value]) => {
    if (value?.encrypted) {
      encryptedEntries.push({ siteKey, itemIndex: null });
      return;
    }

    if (Array.isArray(value?.items)) {
      value.items.forEach((item, itemIndex) => {
        if (item?.encrypted) {
          encryptedEntries.push({ siteKey, itemIndex });
        }
      });
    }
  });

  if (encryptedEntries.length === 0) {
    return { ok: false, empty: true, totalEntries, encryptedEntries: 0 };
  }

  if (!passphrase) {
    return { ok: false, empty: false, totalEntries, encryptedEntries: encryptedEntries.length };
  }

  const sampleSite = encryptedEntries[0]?.siteKey;
  try {
    await AmbigidShared.getCredentialForHostSecure(sampleSite, passphrase);
    return { ok: true, empty: false, totalEntries, encryptedEntries: encryptedEntries.length };
  } catch {
    return { ok: false, empty: false, totalEntries, encryptedEntries: encryptedEntries.length };
  }
}

async function updateManagerAuthState() {
  const passphrase = managerPassphraseEl.value;
  if (!passphrase) {
    await syncSessionPassphrase("");
    setManagerAuthNotice("Website Manager status: locked", "auth-warn");
    await renderWebsiteManager();
    return;
  }

  const strength = evaluatePassphrase(passphrase);
  if (!strength.acceptable) {
    setManagerAuthNotice("Website Manager status: passphrase too weak", "auth-error");
    await renderWebsiteManager();
    return;
  }

  await syncSessionPassphrase(passphrase);

  const state = await getWebsiteManagerState();
  const hasPromptDecisions = Object.keys(state.promptedSites).length > 0
    || Object.keys(state.promptedHosts).length > 0
    || Object.keys(state.ignoredSites).length > 0
    || Object.keys(state.ignoredHosts).length > 0;

  const verified = await verifyPassphraseAgainstVault(passphrase);
  if (verified.empty) {
    const message = hasPromptDecisions
      ? "Website Manager status: prompt decisions found, but no encrypted vault credentials yet"
      : "Website Manager status: no websites stored yet";
    setManagerAuthNotice(message, "auth-warn");
  } else if (verified.ok) {
    setManagerAuthNotice("Website Manager status: authenticated", "auth-ok");
  } else {
    setManagerAuthNotice("Website Manager status: authentication failed", "auth-error");
  }

  await renderWebsiteManager();
  await updateManagerDebugNotice();
}

async function updateTransferAuthState() {
  const passphrase = passphraseInputEl.value;
  if (!passphrase) {
    await syncSessionPassphrase("");
    setTransferAuthNotice("Vault transfer status: locked", "auth-warn");
    return;
  }

  const strength = evaluatePassphrase(passphrase);
  if (!strength.acceptable) {
    setTransferAuthNotice("Vault transfer status: passphrase too weak", "auth-error");
    return;
  }

  await syncSessionPassphrase(passphrase);

  const verified = await verifyPassphraseAgainstVault(passphrase);
  if (verified.empty) {
    const message = verified.totalEntries > 0
      ? "Vault transfer status: no encrypted vault credentials yet"
      : "Vault transfer status: ready (no vault entries yet)";
    setTransferAuthNotice(message, "auth-warn");
    managerPassphraseEl.value = passphrase;
    await updateManagerAuthState();
  } else if (verified.ok) {
    setTransferAuthNotice("Vault transfer status: authenticated", "auth-ok");
    managerPassphraseEl.value = passphrase;
    await updateManagerAuthState();
  } else {
    setTransferAuthNotice("Vault transfer status: authentication failed", "auth-error");
  }
}

function applyPresetLength(target, length) {
  const fieldId = target === "password" ? "passwordLength" : "usernameLength";
  document.getElementById(fieldId).value = String(length);
  markSettingsDirtyAndAutoSave("credentials");
  showStatus(`${target === "password" ? "Password" : "Username"} preset ${length} selected.`);
}

function applyManualPresetLength(target) {
  const manualInput = document.getElementById(target === "password" ? "manualPasswordPresetLength" : "manualUsernamePresetLength");
  const rawValue = Number.parseInt(manualInput.value, 10);

  if (!Number.isFinite(rawValue)) {
    showStatus(`Enter a manual ${target === "password" ? "password" : "username"} length between 4 and 1024.`);
    return;
  }

  const length = Math.min(1024, Math.max(4, rawValue));
  applyPresetLength(target, length);
  manualInput.value = String(length);
}

function attachUnsavedChangeTracking() {
  const credentialsIds = [
    "usernameLength",
    "passwordLength",
    "profileName",
    "autoFillOnGenerate",
    "promptOnRegistration",
    "alwaysPromptOnRegistration",
    "autoDetectFieldLengths",
    "enableCredentialStorage"
  ];
  credentialsIds.forEach((id) => {
    const element = document.getElementById(id);
    element?.addEventListener("input", () => markSettingsDirtyAndAutoSave("credentials"));
    element?.addEventListener("change", () => markSettingsDirtyAndAutoSave("credentials"));
  });

  const userAgentIds = [
    "userAgentMode",
    "fixedUserAgentId",
    "customUserAgent",
    "userAgentStickMode",
    "userAgentStickRequests",
    "userAgentIncludePatterns",
    "userAgentExcludePatterns"
  ];
  userAgentIds.forEach((id) => {
    const element = document.getElementById(id);
    element?.addEventListener("input", () => markSettingsDirtyAndAutoSave("user-agent"));
    element?.addEventListener("change", () => markSettingsDirtyAndAutoSave("user-agent"));
  });

  userAgentPoolListEl?.addEventListener("change", (event) => {
    const target = event.target;
    if (target instanceof HTMLInputElement && target.matches("input[type=checkbox][data-profile-id]")) {
      markSettingsDirtyAndAutoSave("user-agent");
    }
  });

  const firewallIds = [
    "firewallEnabled",
    "firewallBlockingMode",
    "firewallListSst",
    "firewallListOfac",
    "firewallCountryCodes",
    "firewallLogEnabled",
    "firewallLogMaxLines"
  ];
  firewallIds.forEach((id) => {
    const element = document.getElementById(id);
    element?.addEventListener("input", () => markSettingsDirtyAndAutoSave("firewall"));
    element?.addEventListener("change", () => markSettingsDirtyAndAutoSave("firewall"));
  });

  const contentwallIds = [
    "contentwallEnabled",
    "contentwallScanPageText",
    "contentwallAutoInjectFirewallAlerts",
    "contentwallAlertLogEnabled",
    "contentwallAlertLogMaxLines",
    "contentwallBlockStrings",
    "contentwallAlertStrings"
  ];
  contentwallIds.forEach((id) => {
    const element = document.getElementById(id);
    element?.addEventListener("input", () => markSettingsDirtyAndAutoSave("contentwall"));
    element?.addEventListener("change", () => markSettingsDirtyAndAutoSave("contentwall"));
  });

  fingerprintProtections.forEach(({ input, status, settingKey, label }) => {
    input.addEventListener("change", () => {
      const enabled = input.checked;
      status.textContent = "Protection status: applying.";
      storage.local.set({ [settingKey]: enabled }, () => {
        if (runtime?.lastError) {
          const message = runtime.lastError.message;
          console.error(`Failed to save ${label} protection:`, message);
          status.textContent = `Protection status: failed (${message}).`;
          if (input.checked === enabled) {
            input.checked = !enabled;
          }
        }
      });
    });
  });

  webglRendererProtectionModeEl.addEventListener("change", () => {
    const mode = webglRendererProtectionModeEl.value;
    const previous = savedWebglRendererProtectionMode;
    storage.local.set({ webglRendererProtectionMode: mode }, () => {
      if (runtime?.lastError) {
        const message = runtime.lastError.message;
        console.error("Failed to save WebGL renderer protection mode:", message);
        document.getElementById("webglRendererProtectionStatus").textContent = `Protection status: failed (${message}).`;
        if (webglRendererProtectionModeEl.value === mode) {
          webglRendererProtectionModeEl.value = previous;
        }
        return;
      }
      savedWebglRendererProtectionMode = mode;
    });
  });

  const cryptoIds = [
    "cryptoTrackMaliciousEthereumAddresses",
    "cryptoLogMaliciousEthereumEncounters",
    "cryptoAutoCreateContentwallAlertForMaliciousEthereumAddresses",
    "cryptoAutoCreateContentwallBlockForMaliciousEthereumAddresses"
  ];
  cryptoIds.forEach((id) => {
    const element = document.getElementById(id);
    element?.addEventListener("input", () => markSettingsDirtyAndAutoSave("misc"));
    element?.addEventListener("change", () => markSettingsDirtyAndAutoSave("misc"));
  });

}

async function loadSettings() {
  const maliciousPrefixEl = document.getElementById("etherscanMaliciousPrefix");
  if (maliciousPrefixEl) {
    maliciousPrefixEl.textContent = globalThis.AmbigidConstants.ETHERSCAN_MALICIOUS_PREFIX;
  }
  const settings = await AmbigidShared.getSettings();
  document.getElementById("usernameLength").value = settings.usernameHexLength;
  document.getElementById("passwordLength").value = settings.passwordHexLength;
  document.getElementById("profileName").value = settings.profileName || "";
  document.getElementById("autoFillOnGenerate").checked = settings.autoFillOnGenerate;
  document.getElementById("promptOnRegistration").checked = settings.promptOnRegistration;
  document.getElementById("alwaysPromptOnRegistration").checked = settings.alwaysPromptOnRegistration;
  document.getElementById("autoDetectFieldLengths").checked = settings.autoDetectFieldLengths;
  document.getElementById("enableCredentialStorage").checked = settings.enableCredentialStorage;
  setUserAgentControlsFromSettings(settings);
  fingerprintProtections.forEach(({ input, status, settingKey, statusKey, defaultEnabled }) => {
    if (runtime?.getManifest?.().manifest_version !== 3) {
      input.disabled = true;
      status.textContent = "Protection status: unavailable in this browser.";
      return;
    }
    storage.local.get({ [settingKey]: defaultEnabled === true, [statusKey]: "Protection status: checking." }, (result) => {
      if (runtime?.lastError) {
        status.textContent = `Protection status: ${runtime.lastError.message}`;
        return;
      }
      input.checked = result[settingKey] === true;
      status.textContent = result[statusKey];
      input.disabled = false;
    });
  });
  if (runtime?.getManifest?.().manifest_version === 3) {
    storage.local.get({ webglRendererProtectionMode: "conceal" }, (result) => {
      if (runtime?.lastError) {
        document.getElementById("webglRendererProtectionStatus").textContent = `Protection status: ${runtime.lastError.message}`;
        return;
      }
      savedWebglRendererProtectionMode = result.webglRendererProtectionMode;
      webglRendererProtectionModeEl.value = savedWebglRendererProtectionMode;
      webglRendererProtectionModeEl.disabled = false;
    });
  }
  setCryptoControlsFromSettings(settings);
  await refreshCryptoMaliciousAddressList();
  await refreshUserAgentRuntimeNotice();
  await loadFirewallSettings();
  await refreshDashboard();
  clearSettingsDirty();
}

async function saveSettings() {
  const approved = globalThis.confirm("Save current settings changes?");
  if (!approved) {
    setSettingsActionNotice("Save canceled.", "auth-warn");
    showStatus("Save canceled.");
    return;
  }

  await saveSettingsSilently({ showFeedback: true, clearDirtySections: true });
}

async function saveSettingsSilently({ showFeedback = true, clearDirtySections = true } = {}) {

  const usernameHexLength = document.getElementById("usernameLength").value;
  const passwordHexLength = document.getElementById("passwordLength").value;
  const profileName = document.getElementById("profileName").value;
  const autoFillOnGenerate = document.getElementById("autoFillOnGenerate").checked;
  const promptOnRegistration = document.getElementById("promptOnRegistration").checked;
  const alwaysPromptOnRegistration = document.getElementById("alwaysPromptOnRegistration").checked;
  const autoDetectFieldLengths = document.getElementById("autoDetectFieldLengths").checked;
  const enableCredentialStorage = document.getElementById("enableCredentialStorage").checked;
  const userAgentMode = userAgentModeEl?.value || "off";
  const fixedUserAgentId = fixedUserAgentIdEl?.value || "";
  const customUserAgent = customUserAgentEl?.value || "";
  const userAgentPoolIds = userAgentPoolListEl
    ? Array.from(userAgentPoolListEl.querySelectorAll("input[type=checkbox][data-profile-id]:checked"))
      .map((item) => item.dataset.profileId)
      .filter(Boolean)
    : [];
  const userAgentStickMode = userAgentStickModeEl?.value || "none";
  const userAgentStickRequests = userAgentStickRequestsEl?.value || 1;
  const userAgentIncludePatterns = (userAgentIncludePatternsEl?.value || "")
    .split(/\n+/)
    .map((item) => item.trim())
    .filter(Boolean);
  const userAgentExcludePatterns = (userAgentExcludePatternsEl?.value || "")
    .split(/\n+/)
    .map((item) => item.trim())
    .filter(Boolean);
  const contentwallAlertLogEnabled = contentwallAlertLogEnabledEl?.checked === true;
  const contentwallAlertLogMaxLines = Number.parseInt(contentwallAlertLogMaxLinesEl?.value || "250", 10);
  const cryptoTrackMaliciousEthereumAddresses = cryptoTrackMaliciousEthereumAddressesEl?.checked === true;
  const cryptoLogMaliciousEthereumEncounters = cryptoLogMaliciousEthereumEncountersEl?.checked !== false;
  const cryptoAutoCreateContentwallAlertForMaliciousEthereumAddresses = cryptoAutoCreateContentwallAlertForMaliciousEthereumAddressesEl?.checked === true;
  const cryptoAutoCreateContentwallBlockForMaliciousEthereumAddresses = cryptoAutoCreateContentwallBlockForMaliciousEthereumAddressesEl?.checked === true;

  const existingSettings = await AmbigidShared.getSettings();

  await AmbigidShared.saveSettings({
    ...existingSettings,
    usernameHexLength,
    passwordHexLength,
    profileName,
    autoFillOnGenerate,
    promptOnRegistration,
    alwaysPromptOnRegistration,
    autoDetectFieldLengths,
    enableCredentialStorage,
    userAgentMode,
    fixedUserAgentId,
    customUserAgent,
    userAgentPoolIds,
    userAgentStickMode,
    userAgentStickRequests,
    userAgentIncludePatterns,
    userAgentExcludePatterns,
    contentwallAlertLogEnabled,
    contentwallAlertLogMaxLines: Number.isFinite(contentwallAlertLogMaxLines)
      ? contentwallAlertLogMaxLines
      : existingSettings.contentwallAlertLogMaxLines,
    cryptoTrackMaliciousEthereumAddresses,
    cryptoLogMaliciousEthereumEncounters,
    cryptoAutoCreateContentwallAlertForMaliciousEthereumAddresses,
    cryptoAutoCreateContentwallBlockForMaliciousEthereumAddresses,
  });

  if (showFeedback) {
    setSettingsActionNotice("Settings saved successfully.", "auth-ok");
    showStatus("Settings saved successfully.");
  }
  await refreshUserAgentRuntimeNotice();
  if (clearDirtySections) {
    clearSettingsDirty("credentials");
    clearSettingsDirty("user-agent");
    clearSettingsDirty("contentwall");
    clearSettingsDirty("misc");
  }

  return true;
}

async function resetPromptMemory() {
  const approved = globalThis.confirm("Reset prompt memory for all websites?");
  if (!approved) {
    setSettingsActionNotice("Prompt memory reset canceled.", "auth-warn");
    showStatus("Prompt memory reset canceled.");
    return;
  }

  await new Promise((resolve) => {
    storage.local.remove(["promptedHosts", "ignoredHosts", "promptedSites", "ignoredSites"], () => resolve());
  });

  setSettingsActionNotice("Prompt memory reset complete.", "auth-ok");
  showStatus("Prompt memory reset complete. Reload test page and prompt will show again.");
}

function getPassphrase() {
  return passphraseInputEl.value;
}

function triggerDownload(fileName, content) {
  const blob = new Blob([content], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

async function exportVault() {
  const passphrase = getPassphrase();
  if (!passphrase || !ensurePassphraseIsAcceptable()) {
    return;
  }

  let fileText;
  try {
    fileText = await AmbigidShared.exportVaultEncrypted(passphrase);
  } catch (error) {
    showStatus(error?.message || "Export failed.");
    return;
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  triggerDownload(`ambigid-vault-${stamp}.json`, fileText);
  showStatus("Encrypted vault exported.");
  await updateTransferAuthState();
}

async function importVault() {
  const passphrase = getPassphrase();
  if (!passphrase || !ensurePassphraseIsAcceptable()) {
    return;
  }

  const fileInput = document.getElementById("importVaultFile");
  const file = fileInput.files?.[0];
  if (!file) {
    showStatus("Select a vault JSON file first.");
    return;
  }

  const mode = document.getElementById("importReplaceMode").checked ? "replace" : "merge";
  const fileText = await file.text();
  let result;
  try {
    result = await AmbigidShared.importVaultEncrypted(fileText, passphrase, mode);
  } catch (error) {
    showStatus(error?.message || "Import failed.");
    return;
  }

  showStatus(`Imported ${result.importedCount} entries. Vault now has ${result.totalCount} entries.`);
  await renderWebsiteManager();
  await updateTransferAuthState();
}

function getManagerPassphrase() {
  return managerPassphraseEl.value;
}

function getManagerSearchText() {
  return (websiteSearchInputEl.value || "").trim().toLowerCase();
}

function syncTransferPassphraseToManager() {
  managerPassphraseEl.value = passphraseInputEl.value;
  restartOptionsAutoLockTimer();
  updateManagerAuthState();
}

function authenticateManagerManually() {
  if (!managerPassphraseEl.value && passphraseInputEl.value) {
    managerPassphraseEl.value = passphraseInputEl.value;
  }

  restartOptionsAutoLockTimer();
  updateManagerAuthState();
}

function unionSiteKeys(...maps) {
  const keys = new Set();
  maps.forEach((map) => {
    Object.keys(map || {}).forEach((key) => keys.add(key));
  });
  return Array.from(keys).sort((a, b) => a.localeCompare(b));
}

function extractHostFromSiteKey(siteKey) {
  if (!siteKey) {
    return "";
  }

  try {
    if (siteKey.includes("://")) {
      return new URL(siteKey).hostname;
    }
  } catch {
    return "";
  }

  if (siteKey.includes("/")) {
    return siteKey.split("/")[0].trim().toLowerCase();
  }

  return String(siteKey).trim().toLowerCase();
}

function hasPromptStateForKey(state, siteKey) {
  const host = extractHostFromSiteKey(siteKey);
  if (!host) {
    return Boolean(state.promptedSites[siteKey] || state.promptedHosts[siteKey]);
  }

  if (state.promptedSites[siteKey] || state.promptedHosts[siteKey] || state.promptedHosts[host]) {
    return true;
  }

  return Object.keys(state.promptedSites).some((key) => extractHostFromSiteKey(key) === host);
}

function hasIgnoredStateForKey(state, siteKey) {
  const host = extractHostFromSiteKey(siteKey);
  if (!host) {
    return Boolean(state.ignoredSites[siteKey] || state.ignoredHosts[siteKey]);
  }

  if (state.ignoredSites[siteKey] || state.ignoredHosts[siteKey] || state.ignoredHosts[host]) {
    return true;
  }

  return Object.keys(state.ignoredSites).some((key) => extractHostFromSiteKey(key) === host);
}

function createCopyButton(label, value) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", async () => {
    restartOptionsAutoLockTimer();
    try {
      await navigator.clipboard.writeText(value);
      showStatus(`${label} copied.`);
      setTimeout(async () => {
        try {
          const current = await navigator.clipboard.readText();
          if (current === value) {
            await navigator.clipboard.writeText("");
          }
        } catch {
          return;
        }
      }, 20000);
    } catch {
      showStatus(`Failed to copy ${label.toLowerCase()}.`);
    }
  });

  return button;
}

async function copyPasswordOnDemand(siteKey, itemIndex) {
  restartOptionsAutoLockTimer();
  const passphrase = getManagerPassphrase();
  if (!passphrase) {
    showStatus("Enter vault passphrase to copy password.");
    return;
  }

  try {
    const vault = await AmbigidShared.getVault();
    const siteEntry = vault[siteKey];
    let encryptedBlob = null;

    if (Array.isArray(siteEntry?.items)) {
      const selected = Number.isInteger(itemIndex) ? siteEntry.items[itemIndex] : siteEntry.items[siteEntry.items.length - 1];
      encryptedBlob = selected?.encrypted || null;
    } else {
      encryptedBlob = siteEntry?.encrypted || null;
    }

    if (!encryptedBlob) {
      showStatus("No encrypted password found for this entry.");
      return;
    }

    const decrypted = await AmbigidShared.decryptJsonWithPassphrase(encryptedBlob, passphrase);
    const password = decrypted?.password || "";
    if (!password) {
      showStatus("No password found for this entry.");
      return;
    }

    await navigator.clipboard.writeText(password);
    showStatus("Pass copied.");
    setTimeout(async () => {
      try {
        const current = await navigator.clipboard.readText();
        if (current === password) {
          await navigator.clipboard.writeText("");
        }
      } catch {
        return;
      }
    }, 20000);
  } catch {
    showStatus("Failed to decrypt password. Check vault passphrase.");
  }
}

async function decryptVaultEntry(siteKey, passphrase) {
  if (!passphrase) {
    return { locked: true };
  }

  try {
    const entry = await AmbigidShared.getCredentialForHostSecure(siteKey, passphrase);
    if (!entry) {
      return { locked: false, missing: true };
    }

    return {
      locked: false,
      missing: false,
      username: entry.username,
      password: entry.password,
      updatedAt: entry.updatedAt
    };
  } catch {
    return { locked: true };
  }
}

async function getWebsiteManagerState() {
  const vault = await AmbigidShared.getVault();
  const promptState = await new Promise((resolve) => {
    storage.local.get({ promptedSites: {}, promptedHosts: {}, ignoredSites: {}, ignoredHosts: {} }, (result) => resolve(result));
  });

  return {
    vault,
    promptedSites: promptState.promptedSites || {},
    promptedHosts: promptState.promptedHosts || {},
    ignoredSites: promptState.ignoredSites || {},
    ignoredHosts: promptState.ignoredHosts || {}
  };
}

function getVaultItemInfosForSite(vaultEntry) {
  if (!vaultEntry) {
    return [];
  }

  if (Array.isArray(vaultEntry.items)) {
    return vaultEntry.items
      .map((item, index) => ({ item, itemIndex: index }))
      .filter(({ item }) => Boolean(item?.encrypted));
  }

  if (vaultEntry.encrypted) {
    return [{ item: vaultEntry, itemIndex: null }];
  }

  return [];
}

async function removeWebsiteEntry(siteKey, itemIndex = null) {
  const { vault, promptedSites, promptedHosts, ignoredSites, ignoredHosts } = await getWebsiteManagerState();
  const currentEntry = vault[siteKey];
  let removedWholeSite = true;

  if (itemIndex !== null && Array.isArray(currentEntry?.items)) {
    currentEntry.items.splice(itemIndex, 1);
    if (currentEntry.items.length > 0) {
      currentEntry.updatedAt = new Date().toISOString();
      vault[siteKey] = currentEntry;
      removedWholeSite = false;
    } else {
      delete vault[siteKey];
    }
  } else {
    delete vault[siteKey];
  }

  if (removedWholeSite) {
    delete promptedSites[siteKey];
    delete promptedHosts[siteKey];
    delete ignoredSites[siteKey];
    delete ignoredHosts[siteKey];
  }

  try {
    if (siteKey.includes("://")) {
      const host = new URL(siteKey).hostname;
      if (removedWholeSite) {
        delete ignoredHosts[host];
        delete promptedHosts[host];
        delete promptedSites[`${host}/`];
        delete ignoredSites[`${host}/`];
      }
    }
  } catch {
    if (siteKey.includes("/")) {
      const host = siteKey.split("/")[0];
      if (removedWholeSite) {
        delete ignoredHosts[host];
        delete promptedHosts[host];
      }
    }
  }

  await AmbigidShared.saveVault(vault);
  await new Promise((resolve) => {
    storage.local.set({ promptedSites, promptedHosts, ignoredSites, ignoredHosts }, () => resolve());
  });
}

async function clearAllWebsiteEntries() {
  await AmbigidShared.saveVault({});
  await new Promise((resolve) => {
    storage.local.remove(["promptedSites", "promptedHosts", "ignoredSites", "ignoredHosts"], () => resolve());
  });
}

function createMaskedPassword(value) {
  if (!value) {
    return "";
  }

  const maskedBody = "•".repeat(Math.max(0, value.length - 4));
  const suffix = value.slice(-4);
  return `${maskedBody}${suffix}`;
}

function splitBrowserAgentLabel(label) {
  const text = String(label || "").trim();
  if (!text) {
    return { primary: "", secondary: "" };
  }

  if (text.includes("/")) {
    const [left, right] = text.split("/", 2).map((part) => part.trim());
    return {
      primary: left || text,
      secondary: right || ""
    };
  }

  return { primary: text, secondary: "" };
}

function toSortableTimestamp(value) {
  if (!value) {
    return 0;
  }

  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatDisplayTimestamp(value) {
  const parsed = Date.parse(value || "");
  if (!Number.isFinite(parsed)) {
    return "";
  }

  return new Date(parsed).toLocaleString();
}

async function makeWebsiteRow(siteKey, flags, passphrase, searchText) {
  const itemIndex = Number.isInteger(flags.itemIndex) ? flags.itemIndex : null;
  const displaySiteKey = itemIndex === null ? siteKey : `${siteKey} #${itemIndex + 1}`;
  const row = document.createElement("div");
  row.className = "site-row";

  const origin = document.createElement("div");
  origin.className = "site-origin";
  origin.textContent = displaySiteKey;

  const usernameCell = document.createElement("div");
  usernameCell.className = "credential-block";
  const passwordCell = document.createElement("div");
  passwordCell.className = "credential-block";

  let usernameValue = "";
  let passwordValue = "";
  let nicknameValue = "";
  let browserAgentLabel = "";
  let createdAtLabel = "";
  let strengthValue = null;

  const labels = [];
  if (flags.vault) labels.push("vault");
  if (flags.latest) labels.push("latest");
  if (flags.prompted) labels.push("prompted");
  if (flags.ignored) labels.push("ignored");
  const stateMeta = document.createElement("div");
  stateMeta.className = "site-meta";
  stateMeta.textContent = labels.join(" | ") || "state";
  origin.appendChild(stateMeta);

  if (flags.vault) {
    const vault = await AmbigidShared.getVault();
    const siteItems = getVaultItemInfosForSite(vault[siteKey]);
    const selected = itemIndex === null ? siteItems[0] : siteItems[itemIndex];
    const selectedEncrypted = selected?.item?.encrypted;

    let vaultDetails;
    if (!selectedEncrypted) {
      vaultDetails = { locked: false, missing: true };
    } else if (!passphrase) {
      vaultDetails = { locked: true };
    } else {
      try {
        const entry = await AmbigidShared.decryptJsonWithPassphrase(selectedEncrypted, passphrase);
        vaultDetails = {
          locked: false,
          missing: false,
          username: entry.username,
          nickname: entry.nickname,
          browserAgent: entry.browserAgent,
          password: entry.password,
          updatedAt: entry.updatedAt
        };
      } catch {
        vaultDetails = { locked: true };
      }
    }

    if (vaultDetails.locked) {
      usernameCell.textContent = passphrase ? "Locked" : "Enter passphrase";
      passwordCell.textContent = passphrase ? "Locked" : "Enter passphrase";

      const uaMeta = document.createElement("div");
      uaMeta.className = "site-meta";
      uaMeta.textContent = `Browser Agent: ${passphrase ? "Locked" : "Enter passphrase"}`;
      origin.appendChild(uaMeta);

      const createdMeta = document.createElement("div");
      createdMeta.className = "site-meta";
      createdMeta.textContent = `Created: ${passphrase ? "Locked" : "Enter passphrase"}`;
      origin.appendChild(createdMeta);
    } else if (vaultDetails.missing) {
      usernameCell.textContent = "Missing";
      passwordCell.textContent = "Missing";

      const uaMeta = document.createElement("div");
      uaMeta.className = "site-meta";
      uaMeta.textContent = "Browser Agent: -";
      origin.appendChild(uaMeta);

      const createdMeta = document.createElement("div");
      createdMeta.className = "site-meta";
      createdMeta.textContent = "Created: -";
      origin.appendChild(createdMeta);
    } else {
      usernameValue = vaultDetails.username || "";
      nicknameValue = String(vaultDetails.nickname || "").trim();
      browserAgentLabel = String(vaultDetails.browserAgent?.label || vaultDetails.browserAgent?.value || "").trim();
      createdAtLabel = formatDisplayTimestamp(vaultDetails.updatedAt || selected?.item?.updatedAt || "");
      passwordValue = vaultDetails.password || "";
      strengthValue = AmbigidShared.assessSecretStrength(passwordValue);

      if (nicknameValue) {
        const nicknameEl = document.createElement("div");
        nicknameEl.className = "site-meta";
        nicknameEl.textContent = `Nickname: ${nicknameValue}`;
        const usernameEl = document.createElement("div");
        usernameEl.className = "site-cell-primary";
        usernameEl.title = usernameValue;
        usernameEl.textContent = usernameValue;
        usernameCell.append(nicknameEl, usernameEl);
      } else {
        const usernameEl = document.createElement("div");
        usernameEl.className = "site-cell-primary";
        usernameEl.title = usernameValue;
        usernameEl.textContent = usernameValue;
        usernameCell.appendChild(usernameEl);
      }

      const masked = document.createElement("span");
      masked.className = "masked-password site-cell-primary";
      masked.textContent = createMaskedPassword(passwordValue);
      if (strengthValue?.label && strengthValue.label !== "not set") {
        const strengthLabelEl = document.createElement("div");
        strengthLabelEl.className = "site-meta";
        strengthLabelEl.textContent = `Strength: ${strengthValue.label} (${strengthValue.bits} bits)`;

        const strengthMeterWrap = document.createElement("div");
        strengthMeterWrap.className = "site-strength-meter";
        const strengthFill = document.createElement("div");
        strengthFill.className = `site-strength-fill ${strengthValue.cssClass}`.trim();
        strengthFill.style.width = `${strengthValue.pct}%`;
        strengthMeterWrap.appendChild(strengthFill);
        passwordCell.append(strengthLabelEl, strengthMeterWrap);
      }
      passwordCell.appendChild(masked);

      const uaMeta = document.createElement("div");
      uaMeta.className = "site-meta";
      const uaMode = vaultDetails.browserAgent?.mode ? ` (${vaultDetails.browserAgent.mode})` : "";
      uaMeta.textContent = `Browser Agent: ${browserAgentLabel || "-"}${uaMode}`;
      uaMeta.title = browserAgentLabel || "";
      origin.appendChild(uaMeta);

      const createdMeta = document.createElement("div");
      createdMeta.className = "site-meta";
      createdMeta.textContent = `Created: ${createdAtLabel || "-"}`;
      origin.appendChild(createdMeta);
    }
  } else {
    usernameCell.textContent = "prompt only";
    passwordCell.textContent = "prompt only";

    const uaMeta = document.createElement("div");
    uaMeta.className = "site-meta";
    uaMeta.textContent = "Browser Agent: -";
    origin.appendChild(uaMeta);

    const createdMeta = document.createElement("div");
    createdMeta.className = "site-meta";
    createdMeta.textContent = "Created: -";
    origin.appendChild(createdMeta);
  }

  if (searchText) {
    const searchable = `${displaySiteKey} ${usernameValue} ${nicknameValue} ${browserAgentLabel} ${createdAtLabel} ${strengthValue?.label || ""} ${labels.join(" ")}`.toLowerCase();
    if (!searchable.includes(searchText)) {
      return null;
    }
  }

  const actions = document.createElement("div");
  actions.className = "site-actions";

  if (usernameValue) {
    actions.appendChild(createCopyButton("User", usernameValue));
  }

  if (passwordValue) {
    let revealed = false;
    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "secondary-btn";
    toggleBtn.textContent = "Reveal";
    toggleBtn.addEventListener("click", () => {
      revealed = !revealed;
      toggleBtn.textContent = revealed ? "Hide" : "Reveal";
      passwordCell.textContent = revealed ? passwordValue : createMaskedPassword(passwordValue);
      if (!revealed) {
        const maskedEl = document.createElement("span");
        maskedEl.className = "masked-password";
        maskedEl.textContent = passwordCell.textContent;
        passwordCell.textContent = "";
        passwordCell.appendChild(maskedEl);
      }
    });
    actions.appendChild(toggleBtn);
    const copyPassBtn = document.createElement("button");
    copyPassBtn.type = "button";
    copyPassBtn.className = "secondary-btn";
    copyPassBtn.textContent = "Copy Pass";
    copyPassBtn.addEventListener("click", () => copyPasswordOnDemand(siteKey, itemIndex));
    actions.appendChild(copyPassBtn);
  }

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "danger-btn";
  removeBtn.textContent = "Remove";
  removeBtn.addEventListener("click", async () => {
    await removeWebsiteEntry(siteKey, itemIndex);
    await renderWebsiteManager();
    showStatus(`Removed website entry: ${displaySiteKey}`);
  });

  actions.appendChild(removeBtn);
  row.append(origin, usernameCell, passwordCell, actions);
  return row;
}

async function renderWebsiteManager() {
  const state = await getWebsiteManagerState();
  const siteKeys = unionSiteKeys(state.vault, state.promptedSites, state.promptedHosts, state.ignoredSites, state.ignoredHosts);
  const passphrase = getManagerPassphrase();
  const searchText = getManagerSearchText();
  const vaultHosts = new Set(
    Object.keys(state.vault || {})
      .filter((siteKey) => getVaultItemInfosForSite(state.vault[siteKey]).length > 0)
      .map((siteKey) => extractHostFromSiteKey(siteKey))
      .filter(Boolean)
  );

  siteManagerListEl.innerHTML = "";
  if (siteKeys.length === 0) {
    const empty = document.createElement("div");
    empty.className = "site-empty";
    empty.textContent = "No websites stored yet.";
    siteManagerListEl.appendChild(empty);
    await updateManagerDebugNotice();
    return;
  }

  let visibleCount = 0;
  for (const siteKey of siteKeys) {
    const vaultItemInfos = getVaultItemInfosForSite(state.vault[siteKey]);
    if (vaultItemInfos.length > 0) {
      const latestIndex = vaultItemInfos[vaultItemInfos.length - 1]?.itemIndex;
      const orderedInfos = [...vaultItemInfos].sort((a, b) => {
        const aTime = toSortableTimestamp(a.item?.updatedAt || state.vault[siteKey]?.updatedAt);
        const bTime = toSortableTimestamp(b.item?.updatedAt || state.vault[siteKey]?.updatedAt);
        if (aTime !== bTime) {
          return bTime - aTime;
        }

        const aIndex = Number.isInteger(a.itemIndex) ? a.itemIndex : -1;
        const bIndex = Number.isInteger(b.itemIndex) ? b.itemIndex : -1;
        return bIndex - aIndex;
      });

      for (const info of orderedInfos) {
        const row = await makeWebsiteRow(
          siteKey,
          {
            vault: true,
            itemIndex: info.itemIndex,
            latest: info.itemIndex === latestIndex,
            prompted: hasPromptStateForKey(state, siteKey),
            ignored: hasIgnoredStateForKey(state, siteKey)
          },
          passphrase,
          searchText
        );
        if (row) {
          siteManagerListEl.appendChild(row);
          visibleCount += 1;
        }
      }
      continue;
    }

    const siteHost = extractHostFromSiteKey(siteKey);
    if (siteHost && vaultHosts.has(siteHost)) {
      continue;
    }

    const row = await makeWebsiteRow(
      siteKey,
      {
        vault: Boolean(state.vault[siteKey]),
        itemIndex: null,
        prompted: hasPromptStateForKey(state, siteKey),
        ignored: hasIgnoredStateForKey(state, siteKey)
      },
      passphrase,
      searchText
    );
    if (row) {
      siteManagerListEl.appendChild(row);
      visibleCount += 1;
    }
  }

  if (visibleCount === 0) {
    const empty = document.createElement("div");
    empty.className = "site-empty";
    empty.textContent = "No matching websites for the current search.";
    siteManagerListEl.appendChild(empty);
  }

  await updateManagerDebugNotice();
}

document.getElementById("saveBtn").addEventListener("click", saveSettings);
document.getElementById("saveUserAgentRulesBtn")?.addEventListener("click", saveSettings);
document.getElementById("saveUserAgentCustomProfilesBtn").addEventListener("click", saveCustomUserAgentProfiles);
document.getElementById("saveMiscSettingsBtn")?.addEventListener("click", saveSettings);
document.getElementById("resetPromptMemoryBtn").addEventListener("click", resetPromptMemory);
document.getElementById("exportVaultBtn").addEventListener("click", exportVault);
document.getElementById("importVaultBtn").addEventListener("click", importVault);
document.getElementById("authenticateManagerBtn").addEventListener("click", authenticateManagerManually);
document.getElementById("refreshSiteManagerBtn").addEventListener("click", renderWebsiteManager);
document.getElementById("clearAllSitesBtn").addEventListener("click", async () => {
  restartOptionsAutoLockTimer();
  await clearAllWebsiteEntries();
  await renderWebsiteManager();
  await refreshDashboard();
  showStatus("Cleared all website entries and prompt decisions.");
});
passphraseInputEl.addEventListener("input", () => {
  updatePassphraseMeter();
  restartOptionsAutoLockTimer();
  if (transferAuthTimer) {
    clearTimeout(transferAuthTimer);
  }
  transferAuthTimer = setTimeout(() => {
    updateTransferAuthState();
  }, 220);
});
managerPassphraseEl.addEventListener("input", () => {
  restartOptionsAutoLockTimer();
  if (managerAuthTimer) {
    clearTimeout(managerAuthTimer);
  }
  managerAuthTimer = setTimeout(() => {
    updateManagerAuthState();
  }, 220);
});
websiteSearchInputEl.addEventListener("input", renderWebsiteManager);
document.addEventListener("pointerdown", restartOptionsAutoLockTimer);
document.addEventListener("keydown", restartOptionsAutoLockTimer);
document.querySelectorAll(".preset-btn").forEach((button) => {
  button.addEventListener("click", () => {
    const length = Number.parseInt(button.dataset.length, 10);
    const target = button.dataset.target === "password" ? "password" : "username";
    applyPresetLength(target, length);
  });
});
document.getElementById("applyManualUsernamePresetBtn").addEventListener("click", () => applyManualPresetLength("username"));
document.getElementById("applyManualPasswordPresetBtn").addEventListener("click", () => applyManualPresetLength("password"));
userAgentModeEl?.addEventListener("change", () => {
  applyUserAgentModeVisibility(userAgentModeEl.value);
});
firewallEnabledEl?.addEventListener("change", () => {
  updateFirewallControlsEnabledState();
});
contentwallEnabledEl?.addEventListener("change", () => {
  updateContentwallControlsEnabledState();
});
firewallRegionMapEl?.querySelectorAll(".region-tile[data-region]").forEach((button) => {
  button.addEventListener("click", () => {
    const regionId = String(button.dataset.region || "").trim().toLowerCase();
    if (!regionId) {
      return;
    }

    if (selectedFirewallRegions.has(regionId)) {
      selectedFirewallRegions.delete(regionId);
    } else {
      selectedFirewallRegions.add(regionId);
    }

    markSettingsDirtyAndAutoSave("firewall");
    refreshCoveredRegionsFromCountryCodes();
    renderFirewallRegionMap();
    updateFirewallRegionSummary();
    syncCountryMapSelectionFromField();
    updateBlockedCountriesSummary();
  });
});

firewallCountryCodesEl?.addEventListener("input", () => {
  markSettingsDirtyAndAutoSave("firewall");
  refreshCoveredRegionsFromCountryCodes();
  renderFirewallRegionMap();
  updateFirewallRegionSummary();
  syncCountryMapSelectionFromField();
  updateBlockedCountriesSummary();
});

firewallListSstEl?.addEventListener("change", () => {
  markSettingsDirtyAndAutoSave("firewall");
  updateBlockedCountriesSummary();
});

firewallListOfacEl?.addEventListener("change", () => {
  markSettingsDirtyAndAutoSave("firewall");
  updateBlockedCountriesSummary();
});
document.getElementById("saveFirewallBtn")?.addEventListener("click", saveFirewallSettings);
document.getElementById("refreshFirewallBtn")?.addEventListener("click", refreshFirewallLists);
document.getElementById("saveContentwallBtn")?.addEventListener("click", saveContentwallSettings);
document.getElementById("refreshContentwallBtn")?.addEventListener("click", loadFirewallSettings);
optionsDarkModeEl?.addEventListener("change", () => {
  const previousThemeIsDark = document.documentElement.dataset.theme === "dark";
  const nextThemeIsDark = optionsDarkModeEl.checked;
  applyOptionsTheme(nextThemeIsDark);
  storage.local.set({ optionsDarkMode: nextThemeIsDark }, () => {
    if (runtime?.lastError) {
      applyOptionsTheme(previousThemeIsDark);
      showStatus(`Could not save theme preference: ${runtime.lastError.message}`);
      return;
    }
    showStatus(`Dark mode ${nextThemeIsDark ? "enabled" : "disabled"}.`);
  });
});
clearFirewallLogBtnEl?.addEventListener("click", clearFirewallLog);
clearContentwallAlertLogBtnEl?.addEventListener("click", clearContentwallAlertLog);
toggleFirewallLogViewBtnEl?.addEventListener("click", () => {
  setFirewallLogView(!showFirewallLogRaw);
});
toggleContentwallBlockStringsViewBtnEl?.addEventListener("click", () => {
  setContentwallBlockStringsView(!showContentwallBlockStringsRaw);
});
toggleContentwallAlertStringsViewBtnEl?.addEventListener("click", () => {
  setContentwallAlertStringsView(!showContentwallAlertStringsRaw);
});
toggleContentwallAlertLogViewBtnEl?.addEventListener("click", () => {
  setContentwallAlertLogView(!showContentwallAlertLogRaw);
});
contentwallBlockStringsEl?.addEventListener("input", refreshContentwallRuleViews);
contentwallBlockStringsEl?.addEventListener("change", refreshContentwallRuleViews);
contentwallAlertStringsEl?.addEventListener("input", refreshContentwallRuleViews);
contentwallAlertStringsEl?.addEventListener("change", refreshContentwallRuleViews);
saveFingerprintSiteProfileBtnEl.addEventListener("click", () => void changeFingerprintSiteProfile("profile"));
relaxFingerprintSiteProfileBtnEl.addEventListener("click", () => void changeFingerprintSiteProfile("relax"));
resumeFingerprintSiteProfileBtnEl.addEventListener("click", () => void changeFingerprintSiteProfile("resume"));
storage.onChanged?.addListener((changes, area) => {
  if (area === "local") {
    if (changes.optionsDarkMode) {
      applyOptionsTheme(changes.optionsDarkMode.newValue);
    }
    fingerprintProtections.forEach(({ status, statusKey }) => {
      if (changes[statusKey]) {
        status.textContent = changes[statusKey].newValue;
      }
    });
    if (changes.webglRendererProtectionMode) {
      savedWebglRendererProtectionMode = changes.webglRendererProtectionMode.newValue;
      webglRendererProtectionModeEl.value = savedWebglRendererProtectionMode;
    }
    if ((changes.fingerprintSiteProfiles || changes.fingerprintSiteOverrides) && !fingerprintSiteProfileBusy
      && !document.querySelector('.settings-panel[data-settings-tab="fingerprint"]')?.classList.contains("hidden")) {
      void refreshFingerprintSiteProfiles();
    }
    void refreshDashboard();
  }
});
refreshDashboardBtnEl?.addEventListener("click", refreshDashboard);
attachUnsavedChangeTracking();
initializeSettingsTabLayout();
loadOptionsTheme();
globalThis.addEventListener("resize", () => {
  refreshFirewallMapLayout();
});
loadSettings();
updatePassphraseMeter();
updateTransferAuthState();
updateManagerAuthState();
renderWebsiteManager();
restartOptionsAutoLockTimer();
