function setNativeValue(element, value) {
  const valueSetter = Object.getOwnPropertyDescriptor(element.__proto__, "value")?.set;
  valueSetter?.call(element, value);
  element.dispatchEvent(new Event("input", { bubbles: true }));
  element.dispatchEvent(new Event("change", { bubbles: true }));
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
  const visible = inputs.filter((input) => {
    const style = window.getComputedStyle(input);
    return style.display !== "none" && style.visibility !== "hidden" && !input.disabled && !input.readOnly;
  });

  if (visible.length === 0) {
    return null;
  }

  const ranked = visible
    .map((input) => ({ input, score: scoreField(input, kind) }))
    .sort((a, b) => b.score - a.score);

  return ranked[0].input;
}

function isVisibleAndEditable(input) {
  const style = window.getComputedStyle(input);
  return style.display !== "none" && style.visibility !== "hidden" && !input.disabled && !input.readOnly;
}

function isUsernameField(input) {
  if (!input) {
    return false;
  }

  if (input.type === "email" || input.type === "text" || input.autocomplete === "username") {
    return true;
  }

  const attrs = `${input.name} ${input.id} ${input.getAttribute("placeholder") || ""}`.toLowerCase();
  return /user|email|login/.test(attrs);
}

function isPasswordField(input) {
  if (!input) {
    return false;
  }

  return input.type === "password" || input.autocomplete === "current-password" || input.autocomplete === "new-password";
}

function getFieldLengthHint(input) {
  if (!input) {
    return null;
  }

  const maxLength = Number.parseInt(input.maxLength, 10);
  if (Number.isFinite(maxLength) && maxLength >= 4 && maxLength <= 1024) {
    return maxLength;
  }

  return null;
}

function extractMaxLengthFromText(message, keywords) {
  if (!message) {
    return null;
  }

  const lower = message.toLowerCase();
  if (!keywords.some((word) => lower.includes(word))) {
    return null;
  }

  const patterns = [
    /(\d{1,4})\s*(?:characters?|chars?)\s*(?:or\s*fewer|or\s*less)/i,
    /(?:max(?:imum)?|at\s*most)\s*(\d{1,4})\s*(?:characters?|chars?)/i,
    /(?:use|enter)\s*(\d{1,4})\s*(?:characters?|chars?)\s*(?:or\s*fewer|or\s*less)/i
  ];

  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (!match) {
      continue;
    }

    const value = Number.parseInt(match[1], 10);
    if (Number.isFinite(value) && value >= 4 && value <= 1024) {
      return value;
    }
  }

  return null;
}

function inferLengthHintsFromPageText() {
  const textSources = [];
  const bodyText = document.body?.innerText || "";
  if (bodyText) {
    textSources.push(bodyText);
  }

  const ariaMessages = Array.from(document.querySelectorAll('[aria-live], [role="alert"], .error, .errors, .form-error, .input-error'))
    .map((node) => node.textContent || "")
    .filter(Boolean);
  textSources.push(...ariaMessages);

  let usernameHexLength = null;
  let passwordHexLength = null;

  for (const source of textSources) {
    const lines = source
      .split(/[\n\r]+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 400);

    for (const line of lines) {
      if (!passwordHexLength) {
        passwordHexLength = extractMaxLengthFromText(line, ["password", "passcode"]);
      }

      if (!usernameHexLength) {
        usernameHexLength = extractMaxLengthFromText(line, ["username", "user name", "email", "login"]);
      }

      if (usernameHexLength && passwordHexLength) {
        return { usernameHexLength, passwordHexLength };
      }
    }
  }

  return { usernameHexLength, passwordHexLength };
}

function detectCredentialFieldLengths(root = document) {
  const allInputs = Array.from(root.querySelectorAll("input"));
  const usernameCandidates = allInputs.filter((input) => isUsernameField(input));
  const passwordCandidates = allInputs.filter((input) => isPasswordField(input));

  const bestUsername = pickBestField(usernameCandidates, "username");
  const bestPassword = pickBestField(passwordCandidates, "password");

  const fieldHints = {
    usernameHexLength: getFieldLengthHint(bestUsername),
    passwordHexLength: getFieldLengthHint(bestPassword)
  };

  if (fieldHints.usernameHexLength && fieldHints.passwordHexLength) {
    return {
      usernameHexLength: fieldHints.usernameHexLength,
      passwordHexLength: fieldHints.passwordHexLength,
      usernameSource: "input",
      passwordSource: "input"
    };
  }

  const inferred = inferLengthHintsFromPageText();
  const usernameHexLength = fieldHints.usernameHexLength || inferred.usernameHexLength;
  const passwordHexLength = fieldHints.passwordHexLength || inferred.passwordHexLength;

  return {
    usernameHexLength,
    passwordHexLength,
    usernameSource: fieldHints.usernameHexLength ? "input" : (inferred.usernameHexLength ? "validation" : "default"),
    passwordSource: fieldHints.passwordHexLength ? "input" : (inferred.passwordHexLength ? "validation" : "default")
  };
}

function countAccountsForCurrentSite(vault) {
  const entries = vault && typeof vault === "object" ? Object.entries(vault) : [];
  const currentHost = location.hostname;
  let count = 0;

  for (const [key, value] of entries) {
    if (!value || typeof value !== "object") {
      continue;
    }

    let host = "";
    try {
      if (key.includes("://")) {
        host = new URL(key).hostname;
      } else if (key.includes("/")) {
        host = key.split("/")[0];
      } else {
        host = key;
      }
    } catch {
      host = key;
    }

    if (host === currentHost) {
      if (Array.isArray(value.items)) {
        count += value.items.filter((item) => Boolean(item?.encrypted)).length;
      } else if (value.encrypted) {
        count += 1;
      }
    }
  }

  return count;
}

function autofillCredentials(payload, root = document) {
  const allInputs = Array.from(root.querySelectorAll("input"));

  const usernameCandidates = allInputs.filter((input) => {
    return isUsernameField(input);
  });

  const passwordCandidates = allInputs.filter((input) => {
    return isPasswordField(input);
  });

  const userField = pickBestField(usernameCandidates, "username");
  const passField = pickBestField(passwordCandidates, "password");
  const visiblePasswordFields = passwordCandidates.filter((input) => isVisibleAndEditable(input));

  if (userField) {
    setNativeValue(userField, payload.username);
  }

  if (passField) {
    setNativeValue(passField, payload.password);
  }

  for (const field of visiblePasswordFields) {
    if (field !== passField) {
      setNativeValue(field, payload.password);
    }
  }

  return {
    usernameFilled: Boolean(userField),
    passwordFilled: visiblePasswordFields.length > 0
  };
}

let lastFocusedInput = null;

function setFocusedIfSupported(target) {
  if (!(target instanceof HTMLInputElement)) {
    return;
  }

  if (!isVisibleAndEditable(target)) {
    return;
  }

  if (!isUsernameField(target) && !isPasswordField(target)) {
    return;
  }

  lastFocusedInput = target;
}

function fillFromContextMenu(payload, mode) {
  const scope = lastFocusedInput?.form ?? document;

  if (mode === "both") {
    return autofillCredentials(payload, scope);
  }

  if (mode === "username") {
    let target = lastFocusedInput;
    if (!target || !isUsernameField(target)) {
      const all = Array.from(scope.querySelectorAll("input")).filter((input) => isUsernameField(input));
      target = pickBestField(all, "username");
    }

    if (target) {
      setNativeValue(target, payload.username);
      return { usernameFilled: true, passwordFilled: false };
    }

    return { usernameFilled: false, passwordFilled: false };
  }

  if (mode === "password") {
    let target = lastFocusedInput;
    if (!target || !isPasswordField(target)) {
      const all = Array.from(scope.querySelectorAll("input")).filter((input) => isPasswordField(input));
      target = pickBestField(all, "password");
    }

    if (!target) {
      return { usernameFilled: false, passwordFilled: false };
    }

    setNativeValue(target, payload.password);

    const allPass = Array.from(scope.querySelectorAll("input")).filter((input) => isPasswordField(input) && isVisibleAndEditable(input));
    for (const field of allPass) {
      if (field !== target) {
        setNativeValue(field, payload.password);
      }
    }

    return { usernameFilled: false, passwordFilled: true };
  }

  return { usernameFilled: false, passwordFilled: false };
}

const runtime = globalThis.browser?.runtime ?? globalThis.chrome.runtime;
const storage = globalThis.browser?.storage ?? globalThis.chrome.storage;

function sendRuntimeMessage(message) {
  return new Promise((resolve) => {
    runtime.sendMessage(message, (response) => resolve(response));
  });
}

function getLocalStorage(defaults) {
  return new Promise((resolve) => {
    storage.local.get(defaults, (result) => resolve(result));
  });
}

function setLocalStorage(values) {
  return new Promise((resolve) => {
    storage.local.set(values, () => resolve());
  });
}

function getSessionStorage(defaults) {
  const sessionArea = storage.session ?? storage.local;
  return new Promise((resolve) => {
    sessionArea.get(defaults, (result) => resolve(result));
  });
}

function setSessionStorage(values) {
  const sessionArea = storage.session ?? storage.local;
  return new Promise((resolve) => {
    sessionArea.set(values, () => resolve());
  });
}

function bytesToBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(base64Url) {
  const normalized = String(base64Url || "").replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "===".slice((normalized.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function utf8Encode(value) {
  return new TextEncoder().encode(String(value || ""));
}

function utf8Decode(bytes) {
  return new TextDecoder().decode(bytes);
}

function stableStringify(value) {
  return JSON.stringify(value, Object.keys(value || {}).sort());
}

async function sha256Bytes(input) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", input));
}













const CONTENTWALL_MAX_TEXT_SCAN_CHARS = 300000;
const ETHERSCAN_MALICIOUS_PREFIX = globalThis.AmbigidConstants.ETHERSCAN_MALICIOUS_PREFIX;
let contentwallSettingsLoaded = false;
let contentwallScanTimer = null;
const contentwallReportedMatches = new Set();
const cryptoReportedMatches = new Set();
const contentwallRuntimeSettings = {
  contentwallEnabled: false,
  contentwallScanPageText: true,
  contentwallBlockStrings: [],
  contentwallAlertStrings: [],
  cryptoTrackMaliciousEthereumAddresses: false
};

function normalizeContentwallStringList(value) {
  const source = Array.isArray(value)
    ? value
    : (typeof value === "string" ? value.split(/\n+/) : []);
  const seen = new Set();
  const normalized = [];
  for (const item of source) {
    const raw = String(item && typeof item === "object" ? item.value : item || "").trim();
    if (!raw) {
      continue;
    }

    const [left, ...rest] = raw.split("|");

    const pushToken = (candidate) => {
      const next = String(candidate || "").trim().toLowerCase();
      if (next.length < 2 || next.length > 160 || seen.has(next)) {
        return;
      }
      seen.add(next);
      normalized.push(next);
    };

    if (rest.length > 0) {
      pushToken(left);
      continue;
    }

    raw.split(",").forEach((fragment) => {
      pushToken(fragment);
    });
  }
  return normalized.slice(0, 500);
}

function applyContentwallSettings(settings) {
  contentwallRuntimeSettings.contentwallEnabled = settings.contentwallEnabled === true;
  contentwallRuntimeSettings.contentwallScanPageText = settings.contentwallScanPageText !== false;
  contentwallRuntimeSettings.contentwallBlockStrings = normalizeContentwallStringList(settings.contentwallBlockStrings);
  contentwallRuntimeSettings.contentwallAlertStrings = normalizeContentwallStringList(settings.contentwallAlertStrings);
  contentwallRuntimeSettings.cryptoTrackMaliciousEthereumAddresses = settings.cryptoTrackMaliciousEthereumAddresses === true;
}

async function refreshContentwallSettings() {
  const loaded = await getLocalStorage({
    contentwallEnabled: false,
    contentwallScanPageText: true,
    contentwallBlockStrings: [],
    contentwallAlertStrings: [],
    cryptoTrackMaliciousEthereumAddresses: false
  });
  applyContentwallSettings(loaded || {});
  contentwallSettingsLoaded = true;
}







































































































































async function ensureContentwallSettingsLoaded() {
  if (contentwallSettingsLoaded) {
    return;
  }
  await refreshContentwallSettings();
}

function getContentwallProtocolAllowed() {
  return /^https?:$/i.test(String(location.protocol || ""));
}

function isContentwallExcludedHost() {
  const host = String(location.hostname || "").toLowerCase();
  return host === "etherscan.io" || host.endsWith(".etherscan.io");
}

function parseEtherscanAddressFromPathname(pathname) {
  const match = String(pathname || "").match(/^\/address\/(0x[a-fA-F0-9]{40})(?:[/?#]|$)/);
  return match ? String(match[1]).toLowerCase() : "";
}

function detectEtherscanMaliciousReport() {
  if (contentwallRuntimeSettings.cryptoTrackMaliciousEthereumAddresses !== true) {
    return null;
  }

  const host = String(location.hostname || "").toLowerCase();
  if (host !== "etherscan.io" && host !== "www.etherscan.io") {
    return null;
  }

  const address = parseEtherscanAddressFromPathname(location.pathname || "");
  if (!address) {
    return null;
  }

  const bodyText = String(document.body?.innerText || "");
  if (!bodyText) {
    return null;
  }

  const lower = bodyText.toLowerCase();
  const marker = ETHERSCAN_MALICIOUS_PREFIX.toLowerCase();
  const index = lower.indexOf(marker);
  if (index < 0) {
    return null;
  }

  const snippet = bodyText.slice(index, index + 260).split(/\n+/)[0].trim();
  const note = snippet || ETHERSCAN_MALICIOUS_PREFIX;
  return { address, note };
}

async function maybeReportEtherscanMaliciousAddress() {
  const report = detectEtherscanMaliciousReport();
  if (!report) {
    return;
  }

  const reportKey = `${report.address}|${location.href}`;
  if (cryptoReportedMatches.has(reportKey)) {
    return;
  }
  cryptoReportedMatches.add(reportKey);

  try {
    const response = await new Promise((resolve, reject) => {
      runtime.sendMessage({
        type: "CRYPTO_ETHERSCAN_REPORT",
        payload: {
          address: report.address,
          note: report.note,
          url: location.href
        }
      }, (result) => {
        const error = runtime.lastError;
        if (error) {
          reject(new Error(error.message));
        } else {
          resolve(result);
        }
      });
    });
    if (!response?.ok || response.ignored) {
      throw new Error(response?.error || response?.reason || "No confirmation from background.");
    }
  } catch (error) {
    cryptoReportedMatches.delete(reportKey);
    console.error("Could not report Etherscan address:", error);
  }
}

function findContentwallBlockMatch() {
  if (contentwallRuntimeSettings.contentwallEnabled !== true) {
    return null;
  }

  const tokens = contentwallRuntimeSettings.contentwallBlockStrings;
  if (!Array.isArray(tokens) || tokens.length === 0) {
    return null;
  }

  const lowerUrl = String(location.href || "").toLowerCase();
  for (const token of tokens) {
    if (lowerUrl.includes(token)) {
      return {
        matchedString: token,
        matchType: "content-url"
      };
    }
  }

  if (contentwallRuntimeSettings.contentwallScanPageText !== true) {
    return null;
  }

  const bodyText = String(document.body?.innerText || "")
    .toLowerCase()
    .slice(0, CONTENTWALL_MAX_TEXT_SCAN_CHARS);
  if (!bodyText) {
    return null;
  }

  for (const token of tokens) {
    if (bodyText.includes(token)) {
      return {
        matchedString: token,
        matchType: "content-page"
      };
    }
  }

  return null;
}

function findContentwallAlertMatch() {
  if (contentwallRuntimeSettings.contentwallEnabled !== true) {
    return null;
  }

  const tokens = contentwallRuntimeSettings.contentwallAlertStrings;
  if (!Array.isArray(tokens) || tokens.length === 0) {
    return null;
  }

  const lowerUrl = String(location.href || "").toLowerCase();
  for (const token of tokens) {
    if (lowerUrl.includes(token)) {
      return {
        matchedString: token,
        matchType: "content-url"
      };
    }
  }

  if (contentwallRuntimeSettings.contentwallScanPageText !== true) {
    return null;
  }

  const bodyText = String(document.body?.innerText || "")
    .toLowerCase()
    .slice(0, CONTENTWALL_MAX_TEXT_SCAN_CHARS);
  if (!bodyText) {
    return null;
  }

  for (const token of tokens) {
    if (bodyText.includes(token)) {
      return {
        matchedString: token,
        matchType: "content-page"
      };
    }
  }

  return null;
}

async function runContentwallScan() {
  if (!getContentwallProtocolAllowed()) {
    return;
  }

  await ensureContentwallSettingsLoaded();
  void maybeReportEtherscanMaliciousAddress();
  if (isContentwallExcludedHost()) {
    return;
  }

  const blockMatch = findContentwallBlockMatch();
  if (blockMatch) {
    const key = `block|${location.href}|${blockMatch.matchType}|${blockMatch.matchedString}`;
    if (contentwallReportedMatches.has(key)) {
      return;
    }
    contentwallReportedMatches.add(key);

    sendRuntimeMessage({
      type: "CONTENTWALL_PAGE_MATCH",
      payload: {
        url: location.href,
        matchedString: blockMatch.matchedString,
        matchType: blockMatch.matchType
      }
    });
    return;
  }

  const alertMatch = findContentwallAlertMatch();
  if (!alertMatch) {
    return;
  }

  const alertKey = `alert|${location.href}|${alertMatch.matchType}|${alertMatch.matchedString}`;
  if (contentwallReportedMatches.has(alertKey)) {
    return;
  }
  contentwallReportedMatches.add(alertKey);

  sendRuntimeMessage({
    type: "CONTENTWALL_PAGE_ALERT_MATCH",
    payload: {
      url: location.href,
      matchedString: alertMatch.matchedString,
      matchType: alertMatch.matchType
    }
  });
}

function scheduleContentwallScan(delayMs = 350) {
  if (contentwallScanTimer) {
    clearTimeout(contentwallScanTimer);
  }

  contentwallScanTimer = setTimeout(() => {
    runContentwallScan();
  }, delayMs);
}

storage?.onChanged?.addListener((changes, areaName) => {
  if (areaName !== "local") {
    return;
  }

  if (!changes.contentwallEnabled
    && !changes.contentwallScanPageText
    && !changes.contentwallBlockStrings
    && !changes.contentwallAlertStrings
    && !changes.cryptoTrackMaliciousEthereumAddresses) {
    return;
  }

  applyContentwallSettings({
    contentwallEnabled: changes.contentwallEnabled ? changes.contentwallEnabled.newValue : contentwallRuntimeSettings.contentwallEnabled,
    contentwallScanPageText: changes.contentwallScanPageText ? changes.contentwallScanPageText.newValue : contentwallRuntimeSettings.contentwallScanPageText,
    contentwallBlockStrings: changes.contentwallBlockStrings ? changes.contentwallBlockStrings.newValue : contentwallRuntimeSettings.contentwallBlockStrings,
    contentwallAlertStrings: changes.contentwallAlertStrings ? changes.contentwallAlertStrings.newValue : contentwallRuntimeSettings.contentwallAlertStrings,
    cryptoTrackMaliciousEthereumAddresses: changes.cryptoTrackMaliciousEthereumAddresses
      ? changes.cryptoTrackMaliciousEthereumAddresses.newValue
      : contentwallRuntimeSettings.cryptoTrackMaliciousEthereumAddresses
  });
  contentwallSettingsLoaded = true;
  scheduleContentwallScan(200);
});

function detectRegistrationForm() {
  const pageHint = `${document.title} ${location.pathname} ${document.body?.innerText || ""}`.toLowerCase();
  const hasGlobalRegistrationWords = /sign\s*up|register|create\s*account|join|create\s*profile/.test(pageHint);

  function classifyScope(scope, scopeHint) {
    const inputs = Array.from(scope.querySelectorAll("input")).filter((input) => isVisibleAndEditable(input));
    if (inputs.length === 0) {
      return false;
    }

    const passwordInputs = inputs.filter((input) => input.type === "password");
    const usernameLikeInputs = inputs.filter((input) => {
      const nameBlob = `${input.name} ${input.id} ${input.placeholder || ""} ${input.getAttribute("autocomplete") || ""}`.toLowerCase();
      return input.type === "email" || input.type === "text" || /user|email|login/.test(nameBlob);
    });

    const hasConfirmPassword = passwordInputs.length >= 2 || inputs.some((input) => {
      const nameBlob = `${input.name} ${input.id} ${input.placeholder || ""} ${input.getAttribute("aria-label") || ""}`.toLowerCase();
      return input.type === "password" && /confirm|repeat/.test(nameBlob);
    });

    const hasSignupPasswordHints = passwordInputs.some((input) => {
      const blob = `${input.name} ${input.id} ${input.placeholder || ""} ${input.getAttribute("aria-label") || ""} ${input.getAttribute("autocomplete") || ""}`.toLowerCase();
      return /new-password|create|choose|set|confirm|repeat/.test(blob);
    });

    const scopeText = `${scopeHint || ""}`.toLowerCase();
    const hasScopedRegistrationWords = /sign\s*up|register|create\s*account|join|new\s*account/.test(scopeText);

    // Classic registration form: username + password with register context.
    if (passwordInputs.length > 0 && usernameLikeInputs.length > 0 && (hasScopedRegistrationWords || hasGlobalRegistrationWords || hasConfirmPassword)) {
      return true;
    }

    // Wizard password step: password-only page that still signals account creation.
    if (passwordInputs.length > 0 && (hasSignupPasswordHints || hasScopedRegistrationWords || hasGlobalRegistrationWords)) {
      return true;
    }

    // Wizard first step: username/email-only page with explicit registration context.
    if (passwordInputs.length === 0 && usernameLikeInputs.length > 0 && (hasScopedRegistrationWords || hasGlobalRegistrationWords)) {
      return true;
    }

    return false;
  }

  const forms = Array.from(document.forms);
  for (const form of forms) {
    const formHint = `${form.id} ${form.className} ${form.action} ${form.getAttribute("aria-label") || ""}`;
    if (classifyScope(form, formHint)) {
      return true;
    }
  }

  // Some modern signup flows are built without a native <form>.
  return classifyScope(document, pageHint);
}

function removePrompt() {
  const existing = document.getElementById("ambigid-registration-prompt");
  if (existing) {
    existing.remove();
  }
}

function removeGenerationConfirm() {
  const existing = document.getElementById("ambigid-generation-confirm");
  if (existing) {
    existing.remove();
  }
}

function removeUserAgentSwitchPopup() {
  const existing = document.getElementById("ambigid-ua-switch-popup");
  if (existing) {
    existing.remove();
  }
}

function removeFirewallBlockedPopup() {
  const existing = document.getElementById("ambigid-firewall-block-popup");
  if (existing) {
    existing.remove();
  }
}

function removeContentwallBlockedOverlay() {
  const existing = document.getElementById("ambigid-contentwall-block-overlay");
  if (existing) {
    existing.remove();
  }
}

function showUserAgentSwitchPopup(payload) {
  removeUserAgentSwitchPopup();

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

  const iconUrl = String(payload?.iconUrl || runtime.getURL("src/icons/icon-32.png") || "").trim();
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
    removeUserAgentSwitchPopup();
  });

  const iconElement = wrapper.querySelector("[data-ambigid-popup-icon='1']");
  iconElement?.addEventListener("error", () => {
    iconElement.remove();
  });

  document.body.appendChild(wrapper);

  setTimeout(() => {
    removeUserAgentSwitchPopup();
  }, 7000);
}

function showFirewallBlockedPopup(payload) {
  removeFirewallBlockedPopup();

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

  const iconUrl = String(payload?.iconUrl || runtime.getURL("src/icons/icon-32.png") || "").trim();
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
    removeFirewallBlockedPopup();
  });

  const iconElement = wrapper.querySelector("[data-ambigid-popup-icon='1']");
  iconElement?.addEventListener("error", () => {
    iconElement.remove();
  });

  document.body.appendChild(wrapper);

  setTimeout(() => {
    removeFirewallBlockedPopup();
  }, 6000);
}

function showContentwallBlockedOverlay(payload) {
  removeContentwallBlockedOverlay();

  const escapeHtml = (value) => String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");

  const overlay = document.createElement("aside");
  overlay.id = "ambigid-contentwall-block-overlay";
  overlay.style.position = "fixed";
  overlay.style.inset = "0";
  overlay.style.zIndex = "2147483647";
  overlay.style.display = "flex";
  overlay.style.alignItems = "center";
  overlay.style.justifyContent = "center";
  overlay.style.padding = "20px";
  overlay.style.background = "rgba(12, 20, 28, 0.34)";
  overlay.style.backdropFilter = "blur(8px)";
  overlay.style.webkitBackdropFilter = "blur(8px)";

  const card = document.createElement("section");
  card.style.width = "min(720px, calc(100vw - 24px))";
  card.style.maxHeight = "calc(100vh - 24px)";
  card.style.overflow = "auto";
  card.style.border = "1px solid #f3c9c9";
  card.style.borderRadius = "16px";
  card.style.padding = "16px";
  card.style.background = "#fff8f8";
  card.style.boxShadow = "0 20px 46px rgba(39, 10, 10, 0.25)";
  card.style.color = "#2f1515";
  card.style.fontFamily = '"Segoe UI", sans-serif';

  const iconUrl = String(payload?.iconUrl || runtime.getURL("src/icons/icon-32.png") || "").trim();
  const host = String(payload?.host || location.hostname || "unknown").trim();
  const pageHost = String(payload?.pageHost || "").trim();
  const listId = String(payload?.listId || "contentwall").trim();
  const mode = String(payload?.mode || "blocked").trim().toLowerCase();
  const isAlert = mode === "alert";
  const matchType = String(payload?.matchType || "content-page").trim();
  const requestType = String(payload?.requestType || "main_frame").trim();
  const blockedAt = payload?.blockedAt ? new Date(payload.blockedAt).toLocaleString() : "just now";
  const matchedString = String(payload?.matchedString || "").trim();
  const matchedNote = String(payload?.matchedNote || "").trim();
  const blockedUrl = String(payload?.url || location.href || "").trim();

  const safeHost = escapeHtml(host || "-");
  const safePageHost = escapeHtml(pageHost || "-");
  const safeListId = escapeHtml(listId || "-");
  const safeMatchType = escapeHtml(matchType || "-");
  const safeRequestType = escapeHtml(requestType || "-");
  const safeBlockedAt = escapeHtml(blockedAt || "-");
  const safeMatchedString = escapeHtml(matchedString || "-");
  const safeMatchedNote = escapeHtml(matchedNote || "-");
  const safeBlockedUrl = escapeHtml(blockedUrl || "-");

  const titleColor = isAlert ? "#9a6700" : "#b42318";
  const panelBg = isAlert ? "#fff9ed" : "#fff8f8";
  const panelBorder = isAlert ? "#efcf9a" : "#f3c9c9";
  const subColor = isAlert ? "#7a4a00" : "#6a2e2e";
  card.style.border = `1px solid ${panelBorder}`;
  card.style.background = panelBg;

  card.innerHTML = [
    '<div style="display:flex;align-items:center;gap:8px;margin:0 0 8px;">',
    iconUrl
      ? `<img data-ambigid-popup-icon="1" src="${iconUrl}" alt="Ambigid" style="width:18px;height:18px;border-radius:5px;">`
      : "",
    `<div style="font-size:11px;font-weight:700;color:${titleColor};letter-spacing:0.02em;text-transform:uppercase;">Ambigid Suite Firewall</div>`,
    '</div>',
    `<div style="font-weight:700;font-size:24px;line-height:1.2;margin-bottom:6px;">${isAlert ? "Content Alert" : "Navigation Blocked"}</div>`,
    `<div style="font-size:13px;line-height:1.45;color:${subColor};margin-bottom:12px;">${isAlert ? "Matched an alert string from your contentwall policy. This is informational and non-blocking." : "This destination was blocked by your configured contentwall policy."}</div>`,
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-bottom:12px;">',
    `<div><div style="font-size:11px;color:#7d3737;text-transform:uppercase;">Blocked host</div><div style="font-size:13px;font-weight:600;word-break:break-word;">${safeHost}</div></div>`,
    `<div><div style="font-size:11px;color:#7d3737;text-transform:uppercase;">Triggered by page</div><div style="font-size:13px;font-weight:600;word-break:break-word;">${safePageHost}</div></div>`,
    `<div><div style="font-size:11px;color:#7d3737;text-transform:uppercase;">Rule</div><div style="font-size:13px;font-weight:600;word-break:break-word;">${safeListId}</div></div>`,
    `<div><div style="font-size:11px;color:#7d3737;text-transform:uppercase;">Match type</div><div style="font-size:13px;font-weight:600;word-break:break-word;">${safeMatchType}</div></div>`,
    `<div><div style="font-size:11px;color:#7d3737;text-transform:uppercase;">Request type</div><div style="font-size:13px;font-weight:600;word-break:break-word;">${safeRequestType}</div></div>`,
    `<div><div style="font-size:11px;color:#7d3737;text-transform:uppercase;">Blocked at</div><div style="font-size:13px;font-weight:600;word-break:break-word;">${safeBlockedAt}</div></div>`,
    `<div><div style="font-size:11px;color:#7d3737;text-transform:uppercase;">Matched string</div><div style="font-size:13px;font-weight:600;word-break:break-word;">${safeMatchedString}</div></div>`,
    `<div><div style="font-size:11px;color:#7d3737;text-transform:uppercase;">Rule note</div><div style="font-size:13px;font-weight:600;word-break:break-word;">${safeMatchedNote}</div></div>`,
    '</div>',
    '<label style="display:block;font-size:11px;color:#7d3737;text-transform:uppercase;margin:0 0 4px;">Blocked URL</label>',
    `<textarea readonly style="width:100%;min-height:72px;border:1px solid #e8b9b9;border-radius:10px;padding:8px;background:#fff;resize:vertical;">${safeBlockedUrl}</textarea>`,
    '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-top:12px;">',
    '<button id="ambigid-contentwall-go-back" style="border:1px solid #dcb0b0;border-radius:10px;padding:9px;background:#fff;cursor:pointer;">Go Back</button>',
    (isAlert ? "" : '<button id="ambigid-contentwall-take-risk" style="border:0;border-radius:10px;padding:9px;background:#b42318;color:#fff;cursor:pointer;">Take Risk</button>'),
    '<button id="ambigid-contentwall-settings" style="border:1px solid #dcb0b0;border-radius:10px;padding:9px;background:#fff;cursor:pointer;">Open Settings</button>',
    '<button id="ambigid-contentwall-close" style="border:1px solid #dcb0b0;border-radius:10px;padding:9px;background:#fff;cursor:pointer;">Close</button>',
    '</div>',
    '<p id="ambigid-contentwall-action" style="min-height:16px;font-size:12px;color:#7d3737;margin:10px 0 0;"></p>'
  ].join("");

  overlay.appendChild(card);
  document.documentElement.appendChild(overlay);

  const actionEl = card.querySelector("#ambigid-contentwall-action");
  const setAction = (message, isError = false) => {
    if (!actionEl) {
      return;
    }
    actionEl.textContent = String(message || "");
    actionEl.style.color = isError ? "#991b1b" : "#7d3737";
  };

  card.querySelector("#ambigid-contentwall-close")?.addEventListener("click", () => {
    if (isAlert) {
      removeContentwallBlockedOverlay();
      return;
    }

    sendRuntimeMessage({ type: "CLOSE_CURRENT_TAB" }).then((response) => {
      if (response?.ok) {
        return;
      }

      setAction(response?.error || "Could not close this tab. You can close it manually.", true);
    });
  });

  card.querySelector("#ambigid-contentwall-go-back")?.addEventListener("click", () => {
    if (globalThis.history.length > 1) {
      globalThis.history.back();
      return;
    }
    removeContentwallBlockedOverlay();
  });

  card.querySelector("#ambigid-contentwall-settings")?.addEventListener("click", () => {
    sendRuntimeMessage({ type: "OPEN_SETTINGS_PAGE" });
  });

  card.querySelector("#ambigid-contentwall-take-risk")?.addEventListener("click", () => {
    if (!blockedUrl) {
      setAction("No blocked URL available for bypass.", true);
      return;
    }

    sendRuntimeMessage({
      type: "TAKE_FIREWALL_RISK",
      payload: { url: blockedUrl }
    }).then((response) => {
      if (!response?.ok) {
        setAction(response?.error || "Bypass request failed.", true);
        return;
      }
      setAction("Bypass granted for this navigation. Overlay dismissed.");
      removeContentwallBlockedOverlay();
    });
  });

  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) {
      removeContentwallBlockedOverlay();
    }
  });

  const onEscape = (event) => {
    if (event.key === "Escape") {
      removeContentwallBlockedOverlay();
      document.removeEventListener("keydown", onEscape, true);
    }
  };
  document.addEventListener("keydown", onEscape, true);
}

function createGenerationConfirmUi(payload, metadata = {}) {
  removeGenerationConfirm();

  const wrapper = document.createElement("aside");
  wrapper.id = "ambigid-generation-confirm";
  wrapper.style.position = "fixed";
  wrapper.style.right = "16px";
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
  const iconUrl = runtime.getURL("src/icons/icon-32.png");

  const usernameLength = payload?.username?.startsWith("0x") ? payload.username.length - 2 : (payload?.username || "").length;
  const passwordLength = payload?.password?.startsWith("0x") ? payload.password.length - 2 : (payload?.password || "").length;
  const browserAgentLabel = String(payload?.browserAgent?.label || payload?.browserAgent?.value || "").trim();
  const browserAgentLine = browserAgentLabel
    ? `<div style="font-size:12px;line-height:1.4;margin-bottom:10px;"><strong>Browser Agent</strong>: ${browserAgentLabel}</div>`
    : '<div style="font-size:12px;line-height:1.4;margin-bottom:10px;"><strong>Browser Agent</strong>: -</div>';
  const sourceLine = metadata.sourceSummary ? `<div style="font-size:11px;color:#35515b;margin:0 0 8px;">Detection: ${metadata.sourceSummary}</div>` : "";

  wrapper.innerHTML = [
    '<div style="display:flex;align-items:center;gap:8px;margin:0 0 8px;">',
    `<img src="${iconUrl}" alt="Ambigid Suite" style="width:18px;height:18px;border-radius:5px;">`,
    '<div style="font-size:11px;font-weight:700;color:#0f766e;letter-spacing:0.02em;text-transform:uppercase;">Ambigid Suite</div>',
    '</div>',
    '<div style="font-weight:700;font-size:14px;margin-bottom:8px;">Ambigid Suite credentials created</div>',
    `<div style="font-size:11px;color:#35515b;margin:0 0 8px;">Site: ${location.hostname}</div>`,
    metadata.firstTimeUse
      ? '<div style="font-size:11px;color:#9a3412;margin:0 0 8px;">First-time mode: complete extension setup to enable secure vault save/load.</div>'
      : "",
    sourceLine,
    `<div style="font-size:12px;line-height:1.4;margin-bottom:4px;"><strong>Username</strong> (${usernameLength}): ${payload?.username || "-"}</div>`,
    `<div style="font-size:12px;line-height:1.4;margin-bottom:4px;"><strong>Password</strong> (${passwordLength}): hidden</div>`,
    browserAgentLine,
    '<label for="ambigid-nickname" style="display:block;font-size:11px;color:#35515b;margin:0 0 4px;">Nickname (optional)</label>',
    '<div style="display:grid;grid-template-columns:1fr auto;gap:8px;margin:0 0 10px;">',
    '<input id="ambigid-nickname" type="text" maxlength="64" placeholder="e.g. personal signup" style="border:1px solid #c8d2dd;border-radius:10px;padding:8px;background:#fff;">',
    '<button id="ambigid-save-nickname" style="border:1px solid #c8d2dd;border-radius:10px;padding:8px;background:#fff;cursor:pointer;white-space:nowrap;">Save Nickname</button>',
    '</div>',
    '<div id="ambigid-nickname-status" style="font-size:11px;color:#35515b;margin:0 0 8px;min-height:14px;"></div>',
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">',
    '<button id="ambigid-copy-user" style="border:1px solid #c8d2dd;border-radius:10px;padding:8px;background:#fff;cursor:pointer;">Copy User</button>',
    '<button id="ambigid-open-settings" style="border:1px solid #c8d2dd;border-radius:10px;padding:8px;background:#fff;cursor:pointer;">Account List</button>',
    '</div>',
    '<button id="ambigid-confirm-close" style="margin-top:8px;border:0;border-radius:10px;padding:8px;background:#0f766e;color:#fff;width:100%;cursor:pointer;">Close</button>'
  ].join("");

  wrapper.querySelector("#ambigid-copy-user")?.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(payload?.username || "");
    } catch {
      return;
    }
  });

  wrapper.querySelector("#ambigid-open-settings")?.addEventListener("click", async () => {
    await sendRuntimeMessage({ type: "OPEN_ACCOUNT_LIST" });
  });

  wrapper.querySelector("#ambigid-save-nickname")?.addEventListener("click", async () => {
    const input = wrapper.querySelector("#ambigid-nickname");
    const status = wrapper.querySelector("#ambigid-nickname-status");
    const nickname = String(input?.value || "").trim();
    const response = await sendRuntimeMessage({
      type: "SAVE_CREDENTIAL_NICKNAME",
      payload: {
        origin: location.origin,
        username: payload?.username || "",
        password: payload?.password || "",
        nickname
      }
    });

    if (!response?.ok) {
      if (status) {
        status.textContent = response?.error || "Failed to save nickname.";
      }
      return;
    }

    if (status) {
      status.textContent = response.saved
        ? "Nickname saved."
        : "Nickname queued until vault unlock.";
    }
  });

  wrapper.querySelector("#ambigid-confirm-close")?.addEventListener("click", () => {
    removeGenerationConfirm();
  });

  document.body.appendChild(wrapper);
}

function createPromptUi(onUse, onDismiss, onNever, onSettings, detailLine) {
  removePrompt();

  const wrapper = document.createElement("aside");
  wrapper.id = "ambigid-registration-prompt";
  wrapper.style.position = "fixed";
  wrapper.style.right = "16px";
  wrapper.style.bottom = "16px";
  wrapper.style.zIndex = "2147483647";
  wrapper.style.width = "330px";
  wrapper.style.maxWidth = "calc(100vw - 24px)";
  wrapper.style.border = "1px solid #b8d8d2";
  wrapper.style.borderRadius = "14px";
  wrapper.style.padding = "12px";
  wrapper.style.background = "#fffdf8";
  wrapper.style.boxShadow = "0 12px 26px rgba(8, 40, 36, 0.2)";
  wrapper.style.color = "#152026";
  wrapper.style.fontFamily = '"Segoe UI", sans-serif';
  const iconUrl = runtime.getURL("src/icons/icon-32.png");

  wrapper.innerHTML = [
    '<div style="display:flex;align-items:center;gap:8px;margin:0 0 8px;">',
    `<img src="${iconUrl}" alt="Ambigid Suite" style="width:18px;height:18px;border-radius:5px;">`,
    '<div style="font-size:11px;font-weight:700;color:#0f766e;letter-spacing:0.02em;text-transform:uppercase;">Ambigid Suite</div>',
    '</div>',
    '<div style="font-weight:700;font-size:14px;margin-bottom:6px;">Use Ambigid Suite credentials here?</div>',
    '<div style="font-size:12px;line-height:1.4;margin-bottom:10px;color:#35515b;">Registration form detected on this new site. Generate and autofill now.</div>',
    `<div style="font-size:11px;line-height:1.3;margin:-4px 0 10px;color:#49616c;">${detailLine || ""}</div>`,
    '<button id="ambigid-settings" style="margin:-2px 0 8px;border:1px solid #c8d2dd;border-radius:10px;padding:7px;background:#f7fafc;width:100%;cursor:pointer;">Settings</button>',
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">',
    '<button id="ambigid-use" style="border:0;border-radius:10px;padding:8px;background:#0f766e;color:#fff;cursor:pointer;">Use Ambigid Suite Credentials</button>',
    '<button id="ambigid-dismiss" style="border:1px solid #c8d2dd;border-radius:10px;padding:8px;background:#fff;cursor:pointer;">Not now</button>',
    '</div>',
    '<button id="ambigid-never" style="margin-top:8px;border:1px solid #d8e0e7;border-radius:10px;padding:7px;background:#f9fbfd;width:100%;cursor:pointer;">Never prompt on this site</button>'
  ].join("");

  wrapper.querySelector("#ambigid-use")?.addEventListener("click", onUse);
  wrapper.querySelector("#ambigid-dismiss")?.addEventListener("click", onDismiss);
  wrapper.querySelector("#ambigid-never")?.addEventListener("click", onNever);
  wrapper.querySelector("#ambigid-settings")?.addEventListener("click", onSettings);

  document.body.appendChild(wrapper);
}

function getSitePromptKey() {
  return `${location.hostname}${location.pathname}`;
}

async function markHostSeen(host, key) {
  const current = await getLocalStorage({ [key]: {} });
  const map = current[key] || {};
  map[host] = true;
  await setLocalStorage({ [key]: map });
}

async function shouldPromptForCurrentSite() {
  const host = location.hostname;
  const siteKey = getSitePromptKey();
  const current = await getLocalStorage({
    promptOnRegistration: true,
    alwaysPromptOnRegistration: false,
    ignoredHosts: {},
    promptedSites: {},
    ignoredSites: {}
  });

  if (current.promptOnRegistration === false) {
    return false;
  }

  if (current.alwaysPromptOnRegistration === true) {
    return true;
  }

  if (current.ignoredHosts?.[host]) {
    return false;
  }

  if (current.ignoredSites?.[siteKey]) {
    return false;
  }

  if (current.promptedSites?.[siteKey]) {
    return false;
  }

  return true;
}

let registrationPromptRendered = false;

async function initRegistrationPrompt() {
  if (registrationPromptRendered) {
    return;
  }

  if (!detectRegistrationForm()) {
    return;
  }

  if (!(await shouldPromptForCurrentSite())) {
    return;
  }

  const host = location.hostname;
  const siteKey = getSitePromptKey();
  const settings = await getLocalStorage({ autoDetectFieldLengths: false });
  const setupStateResult = await getLocalStorage({
    setupState: {
      isCompleted: false,
      completedAt: null,
      method: null
    }
  });
  const firstTimeUse = setupStateResult?.setupState?.isCompleted !== true;
  const vaultState = await getLocalStorage({ credentialVault: {} });
  const accountCount = countAccountsForCurrentSite(vaultState.credentialVault);
  const lengthHint = settings.autoDetectFieldLengths ? detectCredentialFieldLengths() : {};
  const hasUserHint = Number.isFinite(lengthHint.usernameHexLength);
  const hasPassHint = Number.isFinite(lengthHint.passwordHexLength);
  const userSource = lengthHint.usernameSource || "default";
  const passSource = lengthHint.passwordSource || "default";
  const lengthLine = settings.autoDetectFieldLengths
    ? (hasUserHint || hasPassHint
      ? `Detected lengths: username ${hasUserHint ? `${lengthHint.usernameHexLength} (${userSource})` : "default"}, password ${hasPassHint ? `${lengthHint.passwordHexLength} (${passSource})` : "default"}.`
      : "Auto-detect is on, but no field limits were found. Saved defaults will be used.")
    : "Auto-detect is off. Saved defaults will be used.";
  const firstTimeLine = firstTimeUse
    ? "First-time use detected: generate/autofill works now; finish setup in the extension popup for secure vault features. "
    : "";
  const detailLine = `${firstTimeLine}${lengthLine} Accounts detected for this site: ${accountCount}.`;
  const sourceSummary = `username ${hasUserHint ? userSource : "default"}, password ${hasPassHint ? passSource : "default"}`;
  registrationPromptRendered = true;

  createPromptUi(
    async () => {
      const response = await sendRuntimeMessage({
        type: "GENERATE_CREDENTIALS",
        source: "registration-prompt",
        pageUserAgent: navigator.userAgent || "",
        payload: settings.autoDetectFieldLengths ? lengthHint : undefined
      });
      if (response?.ok && response.payload) {
        autofillCredentials(response.payload);
        createGenerationConfirmUi(response.payload, { sourceSummary, firstTimeUse });
      }

      await markHostSeen(siteKey, "promptedSites");
      removePrompt();
    },
    async () => {
      await markHostSeen(siteKey, "promptedSites");
      removePrompt();
    },
    async () => {
      await markHostSeen(host, "ignoredHosts");
      await markHostSeen(siteKey, "ignoredSites");
      await markHostSeen(siteKey, "promptedSites");
      removePrompt();
    },
    async () => {
      await sendRuntimeMessage({ type: "OPEN_SETTINGS_PAGE" });
    },
    detailLine
  );
}

let promptCheckTimer = null;

function schedulePromptCheck() {
  if (promptCheckTimer) {
    clearTimeout(promptCheckTimer);
  }

  promptCheckTimer = setTimeout(() => {
    initRegistrationPrompt();
  }, 350);
}

runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "USER_AGENT_SWITCHED") {
    showUserAgentSwitchPopup(message.payload || {});
    sendResponse({ ok: true });
    return true;
  }

  if (message?.type === "FIREWALL_BLOCKED") {
    showFirewallBlockedPopup(message.payload || {});
    sendResponse({ ok: true });
    return true;
  }

  if (message?.type === "CONTENTWALL_BLOCKED_OVERLAY") {
    showContentwallBlockedOverlay(message.payload || {});
    sendResponse({ ok: true });
    return true;
  }

  if (message?.type === "CONTENTWALL_ALERT_OVERLAY") {
    showContentwallBlockedOverlay({ ...(message.payload || {}), mode: "alert" });
    sendResponse({ ok: true });
    return true;
  }

  if (message?.type === "DETECT_FIELD_LENGTHS") {
    sendResponse({ ok: true, payload: detectCredentialFieldLengths() });
    return true;
  }

  if (message?.type === "DETECT_PAGE_USER_AGENT") {
    sendResponse({ ok: true, payload: navigator.userAgent || "" });
    return true;
  }

  if (!message?.payload) {
    return;
  }

  if (message.type === "AUTOFILL_CREDENTIALS") {
    const result = autofillCredentials(message.payload);
    sendResponse({ ok: true, result });
    return true;
  }

  if (message.type === "CONTEXT_AUTOFILL") {
    const result = fillFromContextMenu(message.payload, message.mode);
    sendResponse({ ok: true, result });
    return true;
  }

  return;
});

document.addEventListener("focusin", (event) => {
  setFocusedIfSupported(event.target);
  schedulePromptCheck();
}, true);

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    initRegistrationPrompt();
    scheduleContentwallScan(200);
  }, { once: true });
} else {
  initRegistrationPrompt();
  scheduleContentwallScan(200);
}

const observer = new MutationObserver(() => {
  schedulePromptCheck();
  scheduleContentwallScan(600);
});

observer.observe(document.documentElement, {
  childList: true,
  subtree: true
});
