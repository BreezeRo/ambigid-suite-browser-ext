let currentCreds = null;

const runtime = globalThis.browser?.runtime ?? globalThis.chrome.runtime;
const tabs = globalThis.browser?.tabs ?? globalThis.chrome.tabs;
const permissions = globalThis.browser?.permissions ?? globalThis.chrome.permissions;
const scripting = globalThis.browser?.scripting ?? globalThis.chrome.scripting;
const storage = globalThis.browser?.storage ?? globalThis.chrome.storage;
const PRESET_VALUES = [8, 16, 18, 20, 24, 32, 64];

const usernameOut = document.getElementById("usernameOut");
const passwordOut = document.getElementById("passwordOut");
const statusEl = document.getElementById("status");
const lengthDetectStatusEl = document.getElementById("lengthDetectStatus");
const usernameLengthPresetEl = document.getElementById("usernameLengthPreset");
const passwordLengthPresetEl = document.getElementById("passwordLengthPreset");
const credentialOutputSectionEl = document.getElementById("credentialOutputSection");
const siteAccessNoticeEl = document.getElementById("siteAccessNotice");
const vaultPassphraseEl = document.getElementById("vaultPassphrase");
const setupPanelEl = document.getElementById("setupPanel");
const appPanelEl = document.getElementById("appPanel");
const setupPassphraseEl = document.getElementById("setupPassphrase");
const setupPassphraseConfirmEl = document.getElementById("setupPassphraseConfirm");
const setupProfileNameEl = document.getElementById("setupProfileName");
const setupImportAreaEl = document.getElementById("setupImportArea");
const setupImportPassphraseEl = document.getElementById("setupImportPassphrase");
const setupImportFileEl = document.getElementById("setupImportFile");
const setupStatusEl = document.getElementById("setupStatus");
const lockVaultBtnEl = document.getElementById("lockVaultBtn");
const generatedBrowserAgentEl = document.getElementById("generatedBrowserAgent");
const tabButtons = Array.from(document.querySelectorAll(".tab-icon-btn[data-tab]"));
const tabPanels = {
  credentials: document.getElementById("tab-credentials"),
  "user-agent": document.getElementById("tab-user-agent"),
  "website-manager": document.getElementById("tab-website-manager"),
  firewall: document.getElementById("tab-firewall"),
  misc: document.getElementById("tab-misc"),
  privacy: document.getElementById("tab-privacy")
};
const privacySiteEl = document.getElementById("privacySite");
const privacyProfileEl = document.getElementById("privacyProfile");
const privacyProfileStatusEl = document.getElementById("privacyProfileStatus");
const savePrivacyProfileBtnEl = document.getElementById("savePrivacyProfileBtn");
const pausePrivacyProfileBtnEl = document.getElementById("pausePrivacyProfileBtn");
const resumePrivacyProfileBtnEl = document.getElementById("resumePrivacyProfileBtn");
let privacyTabId = null;
let privacySiteKey = null;
const popupUserAgentModeEl = document.getElementById("popupUserAgentMode");
const popupCustomUserAgentRowEl = document.getElementById("popupCustomUserAgentRow");
const popupCustomUserAgentEl = document.getElementById("popupCustomUserAgent");
const popupFixedUserAgentRowEl = document.getElementById("popupFixedUserAgentRow");
const popupFixedUserAgentIdEl = document.getElementById("popupFixedUserAgentId");
const popupUserAgentPoolListEl = document.getElementById("popupUserAgentPoolList");
const saveUserAgentBtnEl = document.getElementById("saveUserAgentBtn");
const popupUserAgentRuntimeStatusEl = document.getElementById("popupUserAgentRuntimeStatus");
const popupManagerSiteSummaryEl = document.getElementById("popupManagerSiteSummary");
const popupManagerVaultSummaryEl = document.getElementById("popupManagerVaultSummary");
const popupRefreshManagerBtnEl = document.getElementById("popupRefreshManagerBtn");
const popupOpenManagerBtnEl = document.getElementById("popupOpenManagerBtn");
const popupFirewallEnabledEl = document.getElementById("popupFirewallEnabled");
const popupFirewallListSstEl = document.getElementById("popupFirewallListSst");
const popupFirewallListOfacEl = document.getElementById("popupFirewallListOfac");
const popupContentwallEnabledEl = document.getElementById("popupContentwallEnabled");
const popupContentwallScanPageTextEl = document.getElementById("popupContentwallScanPageText");
const popupContentwallBlockStringsEl = document.getElementById("popupContentwallBlockStrings");
const popupContentwallAlertStringsEl = document.getElementById("popupContentwallAlertStrings");
const popupContentwallAutoInjectFirewallAlertsEl = document.getElementById("popupContentwallAutoInjectFirewallAlerts");
const popupFirewallSaveBtnEl = document.getElementById("popupFirewallSaveBtn");
const popupFirewallRefreshBtnEl = document.getElementById("popupFirewallRefreshBtn");
const popupFirewallRuntimeStatusEl = document.getElementById("popupFirewallRuntimeStatus");
const popupForceDoNotTrackRequestEl = document.getElementById("popupForceDoNotTrackRequest");
const saveMiscBtnEl = document.getElementById("saveMiscBtn");
const popupMiscStatusEl = document.getElementById("popupMiscStatus");

const AUTO_LOCK_MS = 90000;
const POPUP_AUTO_SAVE_DELAY_MS = 750;
let autoLockTimer = null;
let vaultAuthenticated = false;
let passphraseVerifyTimer = null;
let popupTabsReady = false;
let popupUserAgentControlsReady = false;
let popupAutoSaveTimer = null;
let popupAutoSaveInFlight = false;
const pendingPopupAutoSaveSections = new Set();

function evaluatePassphrase(passphrase) {
  return AmbigidShared.assessPassphrase(passphrase);
}

function updatePassphraseMeter() {
  return evaluatePassphrase(vaultPassphraseEl.value);
}

function showSetupStatus(message) {
  setupStatusEl.textContent = message;
}

function isPassphraseAcceptable(passphrase) {
  return evaluatePassphrase(passphrase).acceptable;
}

function ensurePassphraseIsAcceptable() {
  const result = updatePassphraseMeter();
  if (!result.acceptable) {
    showStatus("Use a strong passphrase for vault actions.");
    return false;
  }

  return true;
}

function clearSensitiveFields() {
  vaultPassphraseEl.value = "";
  setupPassphraseEl.value = "";
  setupPassphraseConfirmEl.value = "";
  setupProfileNameEl.value = "";
  setupImportPassphraseEl.value = "";
}

function getSetupProfileName() {
  return (setupProfileNameEl.value || "").trim();
}

function lockVaultNow() {
  clearSensitiveFields();
  syncSessionPassphrase("");
  vaultAuthenticated = false;
  currentCreds = null;
  usernameOut.value = "";
  passwordOut.value = "";
  if (generatedBrowserAgentEl) {
    generatedBrowserAgentEl.textContent = "Browser agent: -";
  }
  updateCredentialOutputVisibility();
  updateLockButtonState();
  showStatus("Vault locked. Sensitive values cleared from memory.");
}

function isVaultLocked() {
  return !vaultAuthenticated;
}

function updateLockButtonState() {
  const locked = isVaultLocked();
  lockVaultBtnEl.disabled = locked;
  lockVaultBtnEl.classList.toggle("hidden", locked);
}

async function verifyPassphraseAgainstVault(passphrase) {
  const vault = await AmbigidShared.getVault();
  const encryptedSites = Object.entries(vault || {}).filter(([, entry]) => {
    if (entry?.encrypted) {
      return true;
    }

    if (Array.isArray(entry?.items)) {
      return entry.items.some((item) => Boolean(item?.encrypted));
    }

    return false;
  });

  if (encryptedSites.length === 0) {
    return true;
  }

  const sampleSite = encryptedSites[0][0];
  try {
    await AmbigidShared.getCredentialForHostSecure(sampleSite, passphrase);
    return true;
  } catch {
    return false;
  }
}

async function ensureVaultAuthFromInput() {
  const passphrase = String(vaultPassphraseEl.value || "").trim();
  if (!passphrase) {
    vaultAuthenticated = false;
    updateLockButtonState();
    return false;
  }

  if (!ensurePassphraseIsAcceptable()) {
    vaultAuthenticated = false;
    updateLockButtonState();
    return false;
  }

  const verified = await verifyPassphraseAgainstVault(passphrase);
  vaultAuthenticated = verified;
  if (verified) {
    await syncSessionPassphrase(passphrase);
  }
  updateLockButtonState();
  return verified;
}

async function getEffectiveVaultPassphrase() {
  const direct = String(vaultPassphraseEl.value || "").trim();
  if (direct) {
    return direct;
  }

  const response = await sendMessage({ type: "GET_CACHED_VAULT_PASSPHRASE" });
  const cached = String(response?.passphrase || "").trim();
  return cached;
}

async function restoreVaultSessionAuth() {
  const status = await sendMessage({ type: "GET_VAULT_PASSPHRASE_STATUS" });
  vaultAuthenticated = status?.ok && status.cached === true;
  updateLockButtonState();
}

function restartAutoLockTimer() {
  if (autoLockTimer) {
    clearTimeout(autoLockTimer);
  }

  autoLockTimer = setTimeout(() => {
    lockVaultNow();
  }, AUTO_LOCK_MS);
}

function getActiveTab() {
  return new Promise((resolve) => {
    tabs.query({ active: true, currentWindow: true }, (result) => {
      resolve(result[0]);
    });
  });
}

function getOriginPattern(url) {
  try {
    const parsed = new URL(url);
    if (!/^https?:$/.test(parsed.protocol)) {
      return null;
    }

    return `${parsed.protocol}//${parsed.host}/*`;
  } catch {
    return null;
  }
}

function getWebOrigin(url) {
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

function checkPermissionForOrigin(originPattern) {
  if (!permissions || !originPattern) {
    return Promise.resolve(true);
  }

  return new Promise((resolve) => {
    permissions.contains({ origins: [originPattern] }, (result) => {
      resolve(Boolean(result));
    });
  });
}

function requestPermissionForOrigin(originPattern) {
  if (!permissions || !originPattern) {
    return Promise.resolve(false);
  }

  return new Promise((resolve) => {
    permissions.request({ origins: [originPattern] }, (granted) => {
      resolve(Boolean(granted));
    });
  });
}

async function refreshSiteAccessNotice() {
  const tab = await getActiveTab();
  const originPattern = getOriginPattern(tab?.url);
  if (!originPattern) {
    siteAccessNoticeEl.classList.add("hidden");
    return;
  }

  const hasAccess = await checkPermissionForOrigin(originPattern);
  siteAccessNoticeEl.classList.toggle("hidden", hasAccess);
}

function setSetupModeImportVisible(visible) {
  setupImportAreaEl.classList.toggle("hidden", !visible);
}

function setActivePopupTab(tabId) {
  tabButtons.forEach((button) => {
    const isActive = button.dataset.tab === tabId;
    button.classList.toggle("active", isActive);
  });

  Object.entries(tabPanels).forEach(([key, panel]) => {
    panel?.classList.toggle("hidden", key !== tabId);
  });
}

function initializePopupTabs() {
  if (popupTabsReady) {
    return;
  }

  tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const tabId = button.dataset.tab || "credentials";
      setActivePopupTab(tabId);
      if (tabId === "privacy") {
        void loadPrivacyProfile();
      }
    });
  });

  setActivePopupTab("credentials");
  popupTabsReady = true;
}

function popupPrivacySiteKey(url) {
  try {
    const parsed = new URL(url);
    return ["http:", "https:"].includes(parsed.protocol) ? `${parsed.protocol}//${parsed.hostname}` : null;
  } catch {
    return null;
  }
}

function setPrivacyControls(enabled, temporary = false) {
  privacyProfileEl.disabled = !enabled;
  savePrivacyProfileBtnEl.disabled = !enabled;
  pausePrivacyProfileBtnEl.disabled = !enabled;
  resumePrivacyProfileBtnEl.disabled = !enabled || !temporary;
}

async function loadPrivacyProfile() {
  setPrivacyControls(false);
  privacyProfileStatusEl.textContent = "Checking profile...";
  const tab = await getActiveTab();
  const site = popupPrivacySiteKey(tab?.url);
  privacyTabId = tab?.id ?? null;
  privacySiteKey = site;
  privacySiteEl.textContent = site ? `Site: ${site} (all ports)` : "Open an HTTP or HTTPS website.";
  if (!site) {
    privacyProfileStatusEl.textContent = "Site profiles are unavailable on this page.";
    return;
  }
  const response = await sendMessage({ type: "GET_FINGERPRINT_SITE_PROFILE", url: tab.url });
  if (!response?.ok) {
    privacyProfileStatusEl.textContent = response?.error || "Could not load the site profile.";
    return;
  }
  privacyProfileEl.value = response.profile;
  setPrivacyControls(true, Boolean(response.expiresAt));
  privacyProfileStatusEl.textContent = response.expiresAt
    ? `Temporary compatibility mode until ${new Date(response.expiresAt).toLocaleTimeString()}. Reload after expiry to restore protection.`
    : "Profile loaded. Reload pages after changing it.";
}

async function changePrivacyProfile(action) {
  setPrivacyControls(false);
  const tab = await getActiveTab();
  if (tab?.id !== privacyTabId || popupPrivacySiteKey(tab?.url) !== privacySiteKey) {
    privacyProfileStatusEl.textContent = "The active site changed. Reopen Privacy to refresh.";
    return;
  }
  const response = await sendMessage({
    type: "SET_FINGERPRINT_SITE_PROFILE",
    url: tab.url,
    action,
    profile: privacyProfileEl.value
  });
  if (!response?.ok) {
    const error = response?.error || "Could not update the site profile.";
    await loadPrivacyProfile();
    privacyProfileStatusEl.textContent = error;
    return;
  }
  await loadPrivacyProfile();
  if (!response.expiresAt) {
    privacyProfileStatusEl.textContent = "Profile updated. Reload affected pages to apply it.";
  }
}

function ensurePopupUserAgentControlsRendered(customProfiles = []) {
  if (popupUserAgentControlsReady) {
    return;
  }

  if (!popupFixedUserAgentIdEl || !popupUserAgentPoolListEl) {
    return;
  }

  if (popupFixedUserAgentIdEl.options.length === 0) {
    const blank = document.createElement("option");
    blank.value = "";
    blank.textContent = "Choose a profile";
    popupFixedUserAgentIdEl.appendChild(blank);

    AmbigidShared.getFixedUserAgentProfiles(customProfiles).forEach((profile) => {
      const option = document.createElement("option");
      option.value = profile.id;
      option.textContent = profile.label;
      popupFixedUserAgentIdEl.appendChild(option);
    });
  }

  if (popupUserAgentPoolListEl.childElementCount === 0) {
    AmbigidShared.USER_AGENT_PROFILES.forEach((profile) => {
      const label = document.createElement("label");
      label.className = "popup-pool-row";

      const input = document.createElement("input");
      input.type = "checkbox";
      input.dataset.profileId = profile.id;

      const text = document.createElement("span");
      text.textContent = profile.label;

      label.append(input, text);
      popupUserAgentPoolListEl.appendChild(label);
    });
  }

  popupUserAgentControlsReady = true;
}

function applyPopupUserAgentModeVisibility(mode) {
  if (!popupFixedUserAgentRowEl || !popupCustomUserAgentRowEl || !popupUserAgentPoolListEl) {
    return;
  }

  popupFixedUserAgentRowEl.classList.toggle("hidden", mode !== "fixed");
  popupCustomUserAgentRowEl.classList.toggle("hidden", mode !== "custom");
  popupUserAgentPoolListEl.classList.toggle("hidden", mode !== "random");
  document.getElementById("popupUserAgentPoolLabel").classList.toggle("hidden", mode !== "random");
}

function queuePopupAutoSave(section) {
  pendingPopupAutoSaveSections.add(section);
  if (popupAutoSaveTimer) {
    clearTimeout(popupAutoSaveTimer);
  }

  popupAutoSaveTimer = setTimeout(() => {
    void runPopupAutoSave();
  }, POPUP_AUTO_SAVE_DELAY_MS);
}

async function runPopupAutoSave() {
  if (popupAutoSaveInFlight) {
    return;
  }

  if (pendingPopupAutoSaveSections.size === 0) {
    return;
  }

  popupAutoSaveInFlight = true;
  const sections = Array.from(pendingPopupAutoSaveSections);
  pendingPopupAutoSaveSections.clear();

  try {
    if (sections.includes("user-agent")) {
      await savePopupUserAgentSettings({ silent: true });
    }

    if (sections.includes("firewall")) {
      await savePopupFirewallSettings({ silent: true });
    }

    if (sections.includes("misc")) {
      await savePopupMiscSettings({ silent: true });
    }
  } finally {
    popupAutoSaveInFlight = false;
    if (pendingPopupAutoSaveSections.size > 0) {
      if (popupAutoSaveTimer) {
        clearTimeout(popupAutoSaveTimer);
      }
      popupAutoSaveTimer = setTimeout(() => {
        void runPopupAutoSave();
      }, POPUP_AUTO_SAVE_DELAY_MS);
    }
  }
}

async function refreshPopupUserAgentStatus() {
  if (!popupUserAgentRuntimeStatusEl) {
    return;
  }

  const status = await new Promise((resolve) => {
    storage.local.get({ userAgentRuntimeStatus: "User-Agent module status: pending." }, (result) => {
      resolve(result.userAgentRuntimeStatus || "User-Agent module status: pending.");
    });
  });
  popupUserAgentRuntimeStatusEl.textContent = String(status);
}

async function loadPopupUserAgentSettings() {
  if (!popupUserAgentModeEl || !popupFixedUserAgentIdEl || !popupUserAgentPoolListEl) {
    return;
  }

  const settings = await AmbigidShared.getSettings();
  ensurePopupUserAgentControlsRendered(settings.userAgentCustomProfiles);
  popupUserAgentModeEl.value = settings.userAgentMode || "off";
  popupFixedUserAgentIdEl.value = settings.fixedUserAgentId || "";
  if (popupCustomUserAgentEl) {
    popupCustomUserAgentEl.value = settings.customUserAgent || "";
  }
  const selected = new Set(settings.userAgentPoolIds || []);
  popupUserAgentPoolListEl.querySelectorAll("input[type=checkbox][data-profile-id]").forEach((checkbox) => {
    checkbox.checked = selected.has(checkbox.dataset.profileId);
  });

  applyPopupUserAgentModeVisibility(popupUserAgentModeEl.value);
  await refreshPopupUserAgentStatus();
}

async function savePopupUserAgentSettings({ silent = false } = {}) {
  if (!popupUserAgentModeEl || !popupFixedUserAgentIdEl || !popupUserAgentPoolListEl) {
    return;
  }

  const settings = await AmbigidShared.getSettings();
  const userAgentPoolIds = Array.from(
    popupUserAgentPoolListEl.querySelectorAll("input[type=checkbox][data-profile-id]:checked")
  )
    .map((item) => item.dataset.profileId)
    .filter(Boolean);

  await AmbigidShared.saveSettings({
    ...settings,
    userAgentMode: popupUserAgentModeEl.value || "off",
    fixedUserAgentId: popupFixedUserAgentIdEl.value || "",
    customUserAgent: popupCustomUserAgentEl?.value || "",
    userAgentPoolIds
  });

  const refreshResponse = await sendMessage({ type: "REFRESH_USER_AGENT_SETTINGS" });
  if (!refreshResponse?.ok) {
    showStatus(refreshResponse?.error || "Saved, but failed to refresh active User-Agent rules.");
    await refreshPopupUserAgentStatus();
    return;
  }

  if (!silent) {
    showStatus("User-Agent settings saved.");
  }
  await refreshPopupUserAgentStatus();
}

function extractHostFromUrl(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

function countVaultCredentials(vault) {
  const entries = Object.values(vault || {});
  let total = 0;

  entries.forEach((entry) => {
    if (!entry || typeof entry !== "object") {
      return;
    }

    if (Array.isArray(entry.items)) {
      total += entry.items.filter((item) => Boolean(item?.encrypted)).length;
      return;
    }

    if (entry.encrypted) {
      total += 1;
    }
  });

  return total;
}

function countHostCredentials(vault, host) {
  if (!host) {
    return 0;
  }

  let total = 0;
  Object.entries(vault || {}).forEach(([siteKey, entry]) => {
    const siteHost = extractHostFromUrl(siteKey) || String(siteKey).split("/")[0] || "";
    if (siteHost !== host) {
      return;
    }

    if (Array.isArray(entry?.items)) {
      total += entry.items.filter((item) => Boolean(item?.encrypted)).length;
      return;
    }

    if (entry?.encrypted) {
      total += 1;
    }
  });

  return total;
}

async function refreshPopupManagerSummary() {
  if (!popupManagerSiteSummaryEl || !popupManagerVaultSummaryEl) {
    return;
  }

  const tab = await getActiveTab();
  const host = extractHostFromUrl(tab?.url || "");
  const vault = await AmbigidShared.getVault();
  const siteKeys = Object.keys(vault || {});
  const totalCredentials = countVaultCredentials(vault);
  const hostCredentials = countHostCredentials(vault, host);

  popupManagerSiteSummaryEl.textContent = `Site: ${host || "no active website"} | Entries: ${hostCredentials}`;
  popupManagerVaultSummaryEl.textContent = `Vault summary: ${totalCredentials} credential entries across ${siteKeys.length} sites.`;
}

function setPopupFirewallStatus(message) {
  if (!popupFirewallRuntimeStatusEl) {
    return;
  }

  popupFirewallRuntimeStatusEl.textContent = String(message || "Firewall status: pending.");
}

function normalizeContentwallStringList(value) {
  const source = Array.isArray(value)
    ? value
    : (typeof value === "string" ? value.split(/\n+/) : []);
  const seen = new Set();
  const normalized = [];
  for (const item of source) {
    const raw = String(item || "").trim();
    if (!raw) {
      continue;
    }

    const [left, ...rest] = raw.split("|");
    if (rest.length > 0) {
      const token = String(left || "").trim().toLowerCase();
      const note = String(rest.join("|") || "").trim().slice(0, 200);
      if (token.length < 2 || token.length > 160 || seen.has(token)) {
        continue;
      }
      seen.add(token);
      normalized.push({ value: token, note });
      continue;
    }

    const fragments = raw.split(",");
    for (const fragment of fragments) {
      const token = String(fragment || "").trim().toLowerCase();
      if (token.length < 2 || token.length > 160 || seen.has(token)) {
        continue;
      }
      seen.add(token);
      normalized.push({ value: token, note: "" });
    }
  }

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

function normalizeContentwallAlertStringList(value) {
  const source = Array.isArray(value)
    ? value
    : (typeof value === "string" ? value.split(/\n+/) : []);
  const seen = new Set();
  const normalized = [];
  for (const item of source) {
    const raw = String(item || "").trim();
    if (!raw) {
      continue;
    }

    const [left, ...rest] = raw.split("|");
    if (rest.length > 0) {
      const token = String(left || "").trim().toLowerCase();
      const note = String(rest.join("|") || "").trim().slice(0, 200);
      if (token.length < 2 || token.length > 160 || seen.has(token)) {
        continue;
      }
      seen.add(token);
      normalized.push({ value: token, note });
      continue;
    }

    const fragments = raw.split(",");
    for (const fragment of fragments) {
      const token = String(fragment || "").trim().toLowerCase();
      if (token.length < 2 || token.length > 160 || seen.has(token)) {
        continue;
      }
      seen.add(token);
      normalized.push({ value: token, note: "" });
    }
  }

  return normalized.slice(0, 500);
}

function setPopupMiscStatus(message) {
  if (!popupMiscStatusEl) {
    return;
  }

  popupMiscStatusEl.textContent = String(message || "Misc status: pending.");
}

async function loadPopupMiscSettings() {
  if (!popupForceDoNotTrackRequestEl) {
    return;
  }

  const settings = await AmbigidShared.getSettings();
  popupForceDoNotTrackRequestEl.checked = settings.forceDoNotTrackRequest === true;
  setPopupMiscStatus(`Misc status: Do Not Track forcing is ${popupForceDoNotTrackRequestEl.checked ? "enabled" : "disabled"}.`);
}

async function savePopupMiscSettings({ silent = false } = {}) {
  if (!popupForceDoNotTrackRequestEl) {
    return;
  }

  const settings = await AmbigidShared.getSettings();
  await AmbigidShared.saveSettings({
    ...settings,
    forceDoNotTrackRequest: popupForceDoNotTrackRequestEl.checked === true
  });

  if (!silent) {
    showStatus("Misc settings saved.");
  }
  await loadPopupMiscSettings();
}

async function loadPopupFirewallSettings() {
  if (!popupFirewallEnabledEl || !popupFirewallListSstEl || !popupFirewallListOfacEl) {
    return;
  }

  const response = await sendMessage({ type: "GET_FIREWALL_STATUS" });
  if (!response?.ok) {
    setPopupFirewallStatus(response?.error || "Firewall status: unavailable.");
    return;
  }

  const settings = response.settings || {};
  const enabledListIds = new Set(Array.isArray(settings.firewallEnabledListIds) ? settings.firewallEnabledListIds : []);
  popupFirewallEnabledEl.checked = settings.firewallEnabled !== false;
  popupFirewallListSstEl.checked = enabledListIds.has("state-sponsors-terrorism");
  popupFirewallListOfacEl.checked = enabledListIds.has("ofac");
  if (popupContentwallEnabledEl) {
    popupContentwallEnabledEl.checked = settings.contentwallEnabled === true;
  }
  if (popupContentwallScanPageTextEl) {
    popupContentwallScanPageTextEl.checked = settings.contentwallScanPageText !== false;
  }
  if (popupContentwallBlockStringsEl) {
    const rules = Array.isArray(settings.contentwallRules)
      ? settings.contentwallRules
      : normalizeContentwallStringList(Array.isArray(settings.contentwallBlockStrings) ? settings.contentwallBlockStrings.join("\n") : "");
    popupContentwallBlockStringsEl.value = formatContentwallRulesToText(rules);
  }
  if (popupContentwallAlertStringsEl) {
    const alertRules = Array.isArray(settings.contentwallAlertRules)
      ? settings.contentwallAlertRules
      : normalizeContentwallAlertStringList(settings.contentwallAlertStrings || []);
    popupContentwallAlertStringsEl.value = formatContentwallRulesToText(alertRules);
  }
  if (popupContentwallAutoInjectFirewallAlertsEl) {
    popupContentwallAutoInjectFirewallAlertsEl.checked = settings.contentwallAutoInjectFirewallAlerts === true;
  }

  const blockedCount = Number.isFinite(response.stats?.blockedRequests) ? response.stats.blockedRequests : 0;
  const lastBlockedHost = String(response.stats?.lastBlockedHost || "-");
  const lastBlockedPageHost = String(response.stats?.lastBlockedPageHost || "-");
  const refreshedAt = response.cache?.updatedAt
    ? new Date(response.cache.updatedAt).toLocaleTimeString()
    : "never";
  setPopupFirewallStatus(
    `Firewall status: ${response.active ? "active" : "inactive"} | blocked=${blockedCount} | last=${lastBlockedHost} | page=${lastBlockedPageHost} | lists refreshed=${refreshedAt}`
  );
}

async function savePopupFirewallSettings({ silent = false } = {}) {
  if (!popupFirewallEnabledEl || !popupFirewallListSstEl || !popupFirewallListOfacEl) {
    return;
  }

  const enabledListIds = [];
  if (popupFirewallListSstEl.checked) {
    enabledListIds.push("state-sponsors-terrorism");
  }
  if (popupFirewallListOfacEl.checked) {
    enabledListIds.push("ofac");
  }

  const response = await sendMessage({
    type: "SET_FIREWALL_SETTINGS",
    payload: {
      firewallEnabled: popupFirewallEnabledEl.checked,
      firewallEnabledListIds: enabledListIds,
      contentwallEnabled: popupContentwallEnabledEl?.checked === true,
      contentwallScanPageText: popupContentwallScanPageTextEl?.checked !== false,
      contentwallAutoInjectFirewallAlerts: popupContentwallAutoInjectFirewallAlertsEl?.checked === true,
      contentwallBlockStrings: normalizeContentwallStringList(popupContentwallBlockStringsEl?.value || ""),
      contentwallAlertStrings: normalizeContentwallAlertStringList(popupContentwallAlertStringsEl?.value || "")
    }
  });

  if (!response?.ok) {
    setPopupFirewallStatus(response?.error || "Failed to apply firewall settings.");
    return;
  }

  if (!silent) {
    showStatus("Firewall settings applied.");
    await loadPopupFirewallSettings();
    return;
  }

  const blockedCount = Number.isFinite(response.stats?.blockedRequests) ? response.stats.blockedRequests : 0;
  const lastBlockedHost = String(response.stats?.lastBlockedHost || "-");
  const lastBlockedPageHost = String(response.stats?.lastBlockedPageHost || "-");
  const refreshedAt = response.cache?.updatedAt
    ? new Date(response.cache.updatedAt).toLocaleTimeString()
    : "never";
  setPopupFirewallStatus(
    `Firewall status: ${response.active ? "active" : "inactive"} | blocked=${blockedCount} | last=${lastBlockedHost} | page=${lastBlockedPageHost} | lists refreshed=${refreshedAt}`
  );
}

async function refreshPopupFirewallLists() {
  const response = await sendMessage({ type: "REFRESH_FIREWALL_LISTS" });
  if (!response?.ok) {
    setPopupFirewallStatus(response?.error || "Failed to refresh firewall lists.");
    return;
  }

  showStatus("Firewall lists refreshed.");
  await loadPopupFirewallSettings();
}

function openWebsiteManagerFromPopup() {
  sendMessage({ type: "OPEN_ACCOUNT_LIST" });
}

async function activateAppPanel() {
  setupPanelEl.classList.add("hidden");
  appPanelEl.classList.remove("hidden");
  initializePopupTabs();
  const settings = await AmbigidShared.getSettings();
  await loadPresetFromSettings(settings);
  updateLengthDetectStatusFromSettings(settings);
  await loadPopupUserAgentSettings();
  await refreshPopupManagerSummary();
  await loadPopupFirewallSettings();
  await loadPopupMiscSettings();
  await refreshSiteAccessNotice();
  await restoreVaultSessionAuth();
  updateLockButtonState();
  restartAutoLockTimer();
}

function activateSetupPanel() {
  setupPanelEl.classList.remove("hidden");
  appPanelEl.classList.add("hidden");
  setSetupModeImportVisible(false);
  updateLockButtonState();
  showSetupStatus("Complete setup to unlock vault and autofill tools.");
}

async function completeSetupWithNewVault() {
  const passphrase = setupPassphraseEl.value;
  const confirm = setupPassphraseConfirmEl.value;

  if (!isPassphraseAcceptable(passphrase)) {
    showSetupStatus("Use a strong passphrase for setup.");
    return;
  }

  if (passphrase !== confirm) {
    showSetupStatus("Passphrase confirmation does not match.");
    return;
  }

  await AmbigidShared.saveVault({});
  const settings = await AmbigidShared.getSettings();
  const profileName = getSetupProfileName();
  await AmbigidShared.saveSettings({
    ...settings,
    enableCredentialStorage: true,
    profileName: profileName || settings.profileName || ""
  });
  await AmbigidShared.markSetupCompleted("new-vault");
  clearSensitiveFields();
  await activateAppPanel();
  showStatus("Setup complete. Vault created. Enter passphrase to unlock vault actions.");
}

async function completeSetupWithImport() {
  const passphrase = setupImportPassphraseEl.value;
  const file = setupImportFileEl.files?.[0];

  if (!isPassphraseAcceptable(passphrase)) {
    showSetupStatus("Use a strong import passphrase.");
    return;
  }

  if (!file) {
    showSetupStatus("Select an encrypted vault file to import.");
    return;
  }

  const fileText = await file.text();
  try {
    await AmbigidShared.importVaultEncrypted(fileText, passphrase, "replace");
  } catch {
    showSetupStatus("Import failed. Check passphrase and file.");
    return;
  }

  const settings = await AmbigidShared.getSettings();
  const profileName = getSetupProfileName();
  await AmbigidShared.saveSettings({
    ...settings,
    enableCredentialStorage: true,
    profileName: profileName || settings.profileName || ""
  });
  await AmbigidShared.markSetupCompleted("imported-vault");
  clearSensitiveFields();
  await activateAppPanel();
  showStatus("Setup complete. Vault imported. Enter passphrase to unlock vault actions.");
}

async function runFirstTimeSetupCheck() {
  const setupState = await AmbigidShared.getSetupState();
  if (setupState?.isCompleted) {
    await activateAppPanel();
    return;
  }

  const [vault, settings] = await Promise.all([
    AmbigidShared.getVault(),
    AmbigidShared.getSettings()
  ]);

  if (Object.keys(vault || {}).length > 0 || settings.enableCredentialStorage) {
    await AmbigidShared.markSetupCompleted("migrated-existing");
    await activateAppPanel();
    return;
  }

  activateSetupPanel();
}

async function loadPresetFromSettings(existingSettings) {
  const settings = existingSettings || await AmbigidShared.getSettings();
  if (PRESET_VALUES.includes(settings.usernameHexLength)) {
    usernameLengthPresetEl.value = String(settings.usernameHexLength);
  }

  if (PRESET_VALUES.includes(settings.passwordHexLength)) {
    passwordLengthPresetEl.value = String(settings.passwordHexLength);
  }
}

function updateCredentialOutputVisibility() {
  if (!credentialOutputSectionEl) {
    return;
  }

  credentialOutputSectionEl.classList.toggle("hidden", !currentCreds);
}

function showStatus(message) {
  statusEl.textContent = message;
}

function syncSessionPassphrase(passphrase) {
  const value = String(passphrase || "").trim();
  if (!value) {
    return sendMessage({ type: "CLEAR_VAULT_PASSPHRASE" });
  }

  const strength = evaluatePassphrase(value);
  if (!strength.acceptable) {
    return Promise.resolve(null);
  }

  return sendMessage({
    type: "CACHE_VAULT_PASSPHRASE",
    payload: { passphrase: value }
  });
}

function setLengthDetectStatus(message) {
  if (lengthDetectStatusEl) {
    lengthDetectStatusEl.textContent = message;
  }
}

function resolveEffectiveLengths(settings, lengthPayload) {
  const detectedUsername = Number.isFinite(lengthPayload?.usernameHexLength)
    ? lengthPayload.usernameHexLength
    : null;
  const detectedPassword = Number.isFinite(lengthPayload?.passwordHexLength)
    ? lengthPayload.passwordHexLength
    : null;

  return {
    username: detectedUsername || settings.usernameHexLength,
    password: detectedPassword || settings.passwordHexLength,
    detectedUsername,
    detectedPassword
  };
}

function updateLengthDetectStatusFromSettings(settings) {
  if (!settings.autoDetectFieldLengths) {
    setLengthDetectStatus("Length detection: off, using saved defaults.");
    return;
  }

  setLengthDetectStatus("Length detection: on (uses page field limits when available).");
}

function sendMessage(message) {
  return new Promise((resolve) => {
    runtime.sendMessage(message, (response) => resolve(response));
  });
}

function requestDetectedFieldLengths(tabId) {
  if (!tabId || !tabs?.sendMessage) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    tabs.sendMessage(tabId, { type: "DETECT_FIELD_LENGTHS" }, (response) => {
      const lastError = runtime.lastError;
      if (lastError || !response?.ok) {
        resolve(null);
        return;
      }

      resolve(response.payload || null);
    });
  });
}

function requestPageUserAgent(tabId) {
  if (!tabId || !tabs?.sendMessage) {
    return Promise.resolve("");
  }

  return new Promise((resolve) => {
    tabs.sendMessage(tabId, { type: "DETECT_PAGE_USER_AGENT" }, (response) => {
      const lastError = runtime.lastError;
      if (lastError || !response?.ok) {
        resolve("");
        return;
      }

      resolve(String(response.payload || ""));
    });
  });
}

function withActiveTab(callback) {
  return new Promise((resolve) => {
    getActiveTab().then((activeTab) => {
      resolve(callback(activeTab));
    });
  });
}

function fillCredentialsInPage(payload) {
  function setNativeValue(element, value) {
    const prototype = Object.getPrototypeOf(element);
    const valueSetter = Object.getOwnPropertyDescriptor(prototype, "value")?.set;
    valueSetter?.call(element, value);
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function isVisibleAndEditable(input) {
    const style = window.getComputedStyle(input);
    return style.display !== "none" && style.visibility !== "hidden" && !input.disabled && !input.readOnly;
  }

  function scoreField(element, kind) {
    const attrs = [
      element.name,
      element.id,
      element.getAttribute("autocomplete"),
      element.getAttribute("placeholder"),
      element.getAttribute("aria-label")
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    let score = 0;

    if (kind === "username") {
      if (element.type === "email" || element.type === "text") score += 2;
      if (attrs.includes("user")) score += 4;
      if (attrs.includes("email")) score += 2;
      if (attrs.includes("login")) score += 2;
    }

    if (kind === "password") {
      if (element.type === "password") score += 5;
      if (attrs.includes("pass")) score += 3;
      if (attrs.includes("secret")) score += 2;
    }

    return score;
  }

  function pickBestField(inputs, kind) {
    const visible = inputs.filter((input) => isVisibleAndEditable(input));
    if (visible.length === 0) {
      return null;
    }

    const ranked = visible
      .map((input) => ({ input, score: scoreField(input, kind) }))
      .sort((a, b) => b.score - a.score);

    return ranked[0].input;
  }

  const allInputs = Array.from(document.querySelectorAll("input"));
  const usernameCandidates = allInputs.filter((input) => input.type === "email" || input.type === "text" || input.autocomplete === "username");
  const passwordCandidates = allInputs.filter((input) => input.type === "password" || input.autocomplete === "current-password" || input.autocomplete === "new-password");

  const userField = pickBestField(usernameCandidates, "username");
  const visiblePasswordFields = passwordCandidates.filter((input) => isVisibleAndEditable(input));

  if (userField) {
    setNativeValue(userField, payload.username);
  }

  for (const field of visiblePasswordFields) {
    setNativeValue(field, payload.password);
  }

  return {
    usernameFilled: Boolean(userField),
    passwordFilled: visiblePasswordFields.length > 0,
    passwordFieldsCount: visiblePasswordFields.length
  };
}

async function generate() {
  restartAutoLockTimer();
  const tab = await getActiveTab();
  const settings = await AmbigidShared.getSettings();
  let lengthPayload = null;
  let pageUserAgent = "";
  if (settings.autoDetectFieldLengths) {
    lengthPayload = await requestDetectedFieldLengths(tab?.id);
  }
  pageUserAgent = await requestPageUserAgent(tab?.id);

  const response = await sendMessage({
    type: "GENERATE_CREDENTIALS",
    contextUrl: tab?.url || "",
    contextTabId: Number.isInteger(tab?.id) ? tab.id : null,
    pageUserAgent,
    payload: lengthPayload || undefined
  });
  if (!response?.ok) {
    showStatus("Generation failed.");
    return;
  }

  currentCreds = response.payload;
  usernameOut.value = currentCreds.username;
  passwordOut.value = currentCreds.password;
  if (generatedBrowserAgentEl) {
    const browserAgentLabel = String(currentCreds?.browserAgent?.label || currentCreds?.browserAgent?.value || "").trim();
    generatedBrowserAgentEl.textContent = `Browser agent: ${browserAgentLabel || "-"}`;
  }
  updateCredentialOutputVisibility();
  updateLockButtonState();

  const effective = resolveEffectiveLengths(settings, lengthPayload);
  if (!settings.autoDetectFieldLengths) {
    setLengthDetectStatus(`Length detection: off, using saved defaults (${effective.username}/${effective.password}).`);
  } else if (effective.detectedUsername || effective.detectedPassword) {
    const userTag = effective.detectedUsername ? `detected ${effective.username}` : `default ${effective.username}`;
    const passTag = effective.detectedPassword ? `detected ${effective.password}` : `default ${effective.password}`;
    setLengthDetectStatus(`Length detection: user ${userTag}, pass ${passTag}.`);
  } else {
    setLengthDetectStatus(`Length detection: no page limits found, using defaults (${effective.username}/${effective.password}).`);
  }

  const origin = getWebOrigin(tab?.url);
  if (settings.enableCredentialStorage && origin && ensurePassphraseIsAcceptable()) {
    try {
      await AmbigidShared.saveCredentialForHostSecure(origin, currentCreds, vaultPassphraseEl.value);
    } catch {
      showStatus("Generated. Auto-save skipped (vault passphrase invalid). ");
      return;
    }
  }

  showStatus(currentCreds.autoFillOnGenerate ? "Generated and autofill sent." : "Generated.");
}

async function autofill() {
  if (!currentCreds) {
    showStatus("Generate credentials first.");
    return;
  }

  await withActiveTab(async (tab) => {
    if (!tab?.id) {
      showStatus("No active tab.");
      return;
    }

    const response = await sendMessage({
      type: "AUTOFILL_CREDENTIALS",
      payload: currentCreds
    });

    if (!response?.ok) {
      showStatus("Autofill failed.");
      return;
    }

    showStatus("Autofill sent to page.");
  });
}

async function forceFill() {
  restartAutoLockTimer();
  if (!currentCreds) {
    await generate();
  }

  if (!currentCreds) {
    showStatus("Could not generate credentials.");
    return;
  }

  const tab = await getActiveTab();
  if (!tab?.id) {
    showStatus("No active tab.");
    return;
  }

  if (!scripting?.executeScript) {
    await autofill();
    return;
  }

  try {
    const result = await new Promise((resolve, reject) => {
      scripting.executeScript({
        target: { tabId: tab.id },
        func: fillCredentialsInPage,
        args: [currentCreds]
      }, (injectionResult) => {
        const lastError = globalThis.chrome?.runtime?.lastError;
        if (lastError) {
          reject(new Error(lastError.message));
          return;
        }

        resolve(injectionResult?.[0]?.result);
      });
    });

    if (result?.usernameFilled || result?.passwordFilled) {
      showStatus("Force fill applied on current page.");
      return;
    }

    showStatus("Force fill ran, but no editable login fields found.");
  } catch {
    showStatus("Force fill failed. Try Enable For This Site first.");
  }
}

async function copyValue(value, label) {
  restartAutoLockTimer();
  if (!value) {
    showStatus(`No ${label.toLowerCase()} to copy.`);
    return;
  }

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
}

async function applyPreset(target) {
  restartAutoLockTimer();
  const selectedLength = Number.parseInt(
    target === "password" ? passwordLengthPresetEl.value : usernameLengthPresetEl.value,
    10
  );
  const existingSettings = await AmbigidShared.getSettings();

  const nextSettings = {
    ...existingSettings,
    usernameHexLength: target === "username" ? selectedLength : existingSettings.usernameHexLength,
    passwordHexLength: target === "password" ? selectedLength : existingSettings.passwordHexLength
  };

  await AmbigidShared.saveSettings(nextSettings);

  showStatus(`${target === "password" ? "Password" : "Username"} preset ${selectedLength} applied.`);
  await generate();
}

async function saveForCurrentSite() {
  restartAutoLockTimer();
  if (!currentCreds) {
    showStatus("Generate credentials first.");
    return;
  }

  const passphrase = await getEffectiveVaultPassphrase();
  if (!passphrase) {
    showStatus("Enter vault passphrase first.");
    return;
  }

  if (!vaultAuthenticated && !(await ensureVaultAuthFromInput())) {
    showStatus("Vault passphrase did not authenticate.");
    return;
  }

  const tab = await getActiveTab();
  const origin = getWebOrigin(tab?.url);
  if (!origin) {
    showStatus("Open a supported website tab first.");
    return;
  }

  try {
    await AmbigidShared.saveCredentialForHostSecure(origin, currentCreds, passphrase);
    await syncSessionPassphrase(passphrase);
    vaultAuthenticated = true;
    updateLockButtonState();
  } catch {
    showStatus("Failed to save securely.");
    return;
  }

  showStatus(`Saved encrypted credentials for ${origin}.`);
  vaultPassphraseEl.value = "";
}

async function loadStoredForCurrentSite() {
  restartAutoLockTimer();
  const passphrase = await getEffectiveVaultPassphrase();
  if (!passphrase) {
    showStatus("Enter vault passphrase first.");
    return;
  }

  if (!vaultAuthenticated && !(await ensureVaultAuthFromInput())) {
    showStatus("Vault passphrase did not authenticate.");
    return;
  }

  const tab = await getActiveTab();
  const origin = getWebOrigin(tab?.url);
  if (!origin) {
    showStatus("Open a supported website tab first.");
    return;
  }

  let stored;
  try {
    stored = await AmbigidShared.getCredentialForHostSecure(origin, passphrase);
  } catch {
    showStatus("Could not decrypt stored credentials.");
    return;
  }

  if (!stored) {
    showStatus("No stored credentials for this site.");
    return;
  }

  currentCreds = {
    username: stored.username,
    password: stored.password,
    autoFillOnGenerate: false
  };
  usernameOut.value = currentCreds.username;
  passwordOut.value = currentCreds.password;
  updateCredentialOutputVisibility();
  vaultAuthenticated = true;
  updateLockButtonState();
  await forceFill();
  vaultPassphraseEl.value = "";
  updateLockButtonState();
}

function openSettingsPage() {
  if (runtime.openOptionsPage) {
    runtime.openOptionsPage();
    return;
  }

  window.open("src/options.html", "_blank", "noopener");
}

async function grantSiteAccess() {
  const tab = await getActiveTab();
  const originPattern = getOriginPattern(tab?.url);
  if (!originPattern) {
    showStatus("Open a website tab first.");
    return;
  }

  const granted = await requestPermissionForOrigin(originPattern);
  if (granted) {
    showStatus("Site access granted.");
  } else {
    showStatus("Site access not granted.");
  }

  await refreshSiteAccessNotice();
}

document.getElementById("generateBtn").addEventListener("click", generate);
document.getElementById("forceFillBtn").addEventListener("click", forceFill);
document.getElementById("copyUserBtn").addEventListener("click", () => copyValue(usernameOut.value, "Username"));
document.getElementById("copyPassBtn").addEventListener("click", () => copyValue(passwordOut.value, "Password"));
document.getElementById("saveSiteBtn").addEventListener("click", saveForCurrentSite);
document.getElementById("loadSiteBtn").addEventListener("click", loadStoredForCurrentSite);
document.getElementById("applyUsernamePresetBtn").addEventListener("click", () => applyPreset("username"));
document.getElementById("applyPasswordPresetBtn").addEventListener("click", () => applyPreset("password"));
document.getElementById("grantAccessBtn").addEventListener("click", grantSiteAccess);
document.getElementById("setupCreateBtn").addEventListener("click", completeSetupWithNewVault);
document.getElementById("setupSkipToImportBtn").addEventListener("click", () => setSetupModeImportVisible(true));
document.getElementById("setupImportBtn").addEventListener("click", completeSetupWithImport);
popupUserAgentModeEl?.addEventListener("change", () => {
  applyPopupUserAgentModeVisibility(popupUserAgentModeEl.value);
  queuePopupAutoSave("user-agent");
});
popupRefreshManagerBtnEl?.addEventListener("click", refreshPopupManagerSummary);
popupOpenManagerBtnEl?.addEventListener("click", openWebsiteManagerFromPopup);
savePrivacyProfileBtnEl?.addEventListener("click", () => void changePrivacyProfile("profile"));
pausePrivacyProfileBtnEl?.addEventListener("click", () => void changePrivacyProfile("relax"));
resumePrivacyProfileBtnEl?.addEventListener("click", () => void changePrivacyProfile("resume"));
popupFirewallRefreshBtnEl?.addEventListener("click", refreshPopupFirewallLists);
popupCustomUserAgentEl?.addEventListener("input", () => queuePopupAutoSave("user-agent"));
popupCustomUserAgentEl?.addEventListener("change", () => queuePopupAutoSave("user-agent"));
popupFixedUserAgentIdEl?.addEventListener("change", () => queuePopupAutoSave("user-agent"));
popupUserAgentPoolListEl?.addEventListener("change", (event) => {
  const target = event.target;
  if (target instanceof HTMLInputElement && target.matches("input[type=checkbox][data-profile-id]")) {
    queuePopupAutoSave("user-agent");
  }
});
popupFirewallEnabledEl?.addEventListener("change", () => queuePopupAutoSave("firewall"));
popupFirewallListSstEl?.addEventListener("change", () => queuePopupAutoSave("firewall"));
popupFirewallListOfacEl?.addEventListener("change", () => queuePopupAutoSave("firewall"));
popupContentwallEnabledEl?.addEventListener("change", () => queuePopupAutoSave("firewall"));
popupContentwallScanPageTextEl?.addEventListener("change", () => queuePopupAutoSave("firewall"));
popupContentwallAutoInjectFirewallAlertsEl?.addEventListener("change", () => queuePopupAutoSave("firewall"));
popupContentwallBlockStringsEl?.addEventListener("input", () => queuePopupAutoSave("firewall"));
popupContentwallBlockStringsEl?.addEventListener("change", () => queuePopupAutoSave("firewall"));
popupContentwallAlertStringsEl?.addEventListener("input", () => queuePopupAutoSave("firewall"));
popupContentwallAlertStringsEl?.addEventListener("change", () => queuePopupAutoSave("firewall"));
popupForceDoNotTrackRequestEl?.addEventListener("change", () => queuePopupAutoSave("misc"));
vaultPassphraseEl.addEventListener("input", () => {
  vaultAuthenticated = false;
  updateLockButtonState();
  if (passphraseVerifyTimer) {
    clearTimeout(passphraseVerifyTimer);
  }
  passphraseVerifyTimer = setTimeout(() => {
    ensureVaultAuthFromInput();
  }, 220);
});
lockVaultBtnEl.addEventListener("click", lockVaultNow);
document.getElementById("openSettingsBtn").addEventListener("click", openSettingsPage);
document.addEventListener("pointerdown", restartAutoLockTimer);
document.addEventListener("keydown", restartAutoLockTimer);

runFirstTimeSetupCheck();
updateCredentialOutputVisibility();
