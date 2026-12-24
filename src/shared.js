const DEFAULT_SETTINGS = {
  usernameHexLength: 24,
  passwordHexLength: 24,
  autoFillOnGenerate: true,
  promptOnRegistration: true,
  enableCredentialStorage: false,
  autoDetectFieldLengths: false,
  alwaysPromptOnRegistration: true,
  profileName: "",
  userAgentMode: "off",
  fixedUserAgentId: "",
  customUserAgent: "",
  userAgentCustomProfiles: [],
  userAgentPoolIds: [],
  userAgentIncludePatterns: [],
  userAgentExcludePatterns: [],
  userAgentStickMode: "none",
  userAgentStickRequests: 1,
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
  cryptoAutoCreateContentwallBlockForMaliciousEthereumAddresses: false,
  forceDoNotTrackRequest: false
};

const USER_AGENT_PROFILES = [
  {
    id: "chrome-win",
    label: "Chrome 138 / Windows 10",
    value: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36"
  },
  {
    id: "chrome-mac",
    label: "Chrome 138 / macOS 14",
    value: "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36"
  },
  {
    id: "firefox-win",
    label: "Firefox 141 / Windows 10",
    value: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:141.0) Gecko/20100101 Firefox/141.0"
  },
  {
    id: "firefox-linux",
    label: "Firefox 141 / Linux",
    value: "Mozilla/5.0 (X11; Linux x86_64; rv:141.0) Gecko/20100101 Firefox/141.0"
  },
  {
    id: "safari-mac",
    label: "Safari 18 / macOS 14",
    value: "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15"
  },
  {
    id: "edge-win",
    label: "Edge 138 / Windows 10",
    value: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Safari/537.36 Edg/138.0.0.0"
  }
];

const FIXED_USER_AGENT_PROFILES = [
  {
    id: "chrome-159-win",
    label: "Chrome 159 / Windows",
    value: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36"
  },
  ...USER_AGENT_PROFILES
];

function parseCustomUserAgentList(text) {
  const profiles = [];
  const seen = new Set();
  for (const [index, raw] of String(text).split(/\r?\n/).entries()) {
    const value = raw.trim();
    if (!value) {
      continue;
    }
    if (value.length > 1024 || !/^[\x20-\x7e]+$/.test(value)) {
      throw new Error(`Line ${index + 1} must contain at most 1024 printable ASCII characters.`);
    }
    if (seen.has(value)) {
      throw new Error(`Line ${index + 1} duplicates another agent.`);
    }
    seen.add(value);
    profiles.push(value);
  }
  return profiles;
}

function normalizeCustomUserAgentProfiles(value) {
  if (!Array.isArray(value)) {
    console.error("Custom User-Agent profiles must be a list.");
    return [];
  }
  try {
    if (!value.every((item) => typeof item === "string" && !/[\r\n]/.test(item))) {
      throw new Error("Custom User-Agent profiles must be single-line strings.");
    }
    return parseCustomUserAgentList(value.join("\n"));
  } catch (error) {
    console.error("Invalid custom User-Agent profiles:", error);
    return [];
  }
}

function getFixedUserAgentProfiles(customProfiles = []) {
  return [
    ...FIXED_USER_AGENT_PROFILES,
    ...normalizeCustomUserAgentProfiles(customProfiles).map((value) => ({
      id: `custom:${value}`,
      label: `Custom: ${value}`,
      value
    }))
  ];
}

function getUserAgentProfileById(profileId, customProfiles = []) {
  return getFixedUserAgentProfiles(customProfiles).find((profile) => profile.id === profileId) || null;
}

function normalizeUserAgentMode(value) {
  if (value === "fixed" || value === "custom" || value === "random" || value === "random-cryptographic") {
    return value;
  }

  return "off";
}

function normalizeUserAgentPoolIds(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  const validIds = new Set(USER_AGENT_PROFILES.map((profile) => profile.id));
  const seen = new Set();
  const normalized = [];
  for (const item of value) {
    const id = String(item || "").trim();
    if (!id || !validIds.has(id) || seen.has(id)) {
      continue;
    }
    seen.add(id);
    normalized.push(id);
  }

  return normalized;
}

function normalizeFixedUserAgentId(value, customProfiles) {
  const id = String(value || "").trim();
  return getUserAgentProfileById(id, customProfiles) ? id : "";
}

function normalizeCustomUserAgent(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.replace(/\s+/g, " ").trim().slice(0, 1024);
}

function normalizeUserAgentPatternList(value) {
  const source = Array.isArray(value)
    ? value
    : (typeof value === "string" ? value.split(/[\n,]+/) : []);
  const seen = new Set();
  const normalized = [];
  for (const item of source) {
    const next = String(item || "").trim().toLowerCase();
    if (!next || seen.has(next)) {
      continue;
    }
    seen.add(next);
    normalized.push(next);
  }

  return normalized;
}

function normalizeUserAgentStickMode(value) {
  return value === "tab" || value === "domain" ? value : "none";
}

function normalizeUserAgentStickRequests(value) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || Number.isNaN(parsed)) {
    return 1;
  }

  return Math.max(1, Math.min(100, parsed));
}

function normalizeFirewallEnabled(value) {
  return value !== false;
}

function normalizeFirewallEnabledListIds(value) {
  const valid = new Set(["state-sponsors-terrorism", "ofac"]);
  const source = Array.isArray(value) ? value : DEFAULT_SETTINGS.firewallEnabledListIds;
  const seen = new Set();
  const normalized = [];
  for (const item of source) {
    const id = String(item || "").trim();
    if (!valid.has(id) || seen.has(id)) {
      continue;
    }
    seen.add(id);
    normalized.push(id);
  }

  return normalized.length > 0 ? normalized : [...DEFAULT_SETTINGS.firewallEnabledListIds];
}

function normalizeFirewallBlockedCountries(value) {
  const source = Array.isArray(value)
    ? value
    : (typeof value === "string" ? value.split(/[\n,]+/) : []);
  const seen = new Set();
  const normalized = [];
  for (const item of source) {
    const next = String(item || "").trim().toLowerCase();
    if (!/^[a-z]{2}$/.test(next) || seen.has(next)) {
      continue;
    }
    seen.add(next);
    normalized.push(next);
  }

  return normalized.slice(0, 180);
}

function normalizeFirewallBlockedRegions(value) {
  const source = Array.isArray(value)
    ? value
    : (typeof value === "string" ? value.split(/[\n,]+/) : []);
  const seen = new Set();
  const normalized = [];
  for (const item of source) {
    const next = String(item || "").trim().toLowerCase();
    if (!/^[a-z0-9-]{2,40}$/.test(next) || seen.has(next)) {
      continue;
    }
    seen.add(next);
    normalized.push(next);
  }

  return normalized.slice(0, 60);
}

function normalizeFirewallBlockingMode(value) {
  const mode = String(value || "").trim().toLowerCase();
  if (mode === "informative" || mode === "soft") {
    return mode;
  }
  return "hard";
}

function normalizeFirewallLogEnabled(value) {
  return value === true;
}

function normalizeFirewallLogMaxLines(value) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || Number.isNaN(parsed)) {
    return DEFAULT_SETTINGS.firewallLogMaxLines;
  }

  return Math.max(25, Math.min(2000, parsed));
}

function normalizeContentwallEnabled(value) {
  return value === true;
}

function normalizeContentwallScanPageText(value) {
  return value !== false;
}

function normalizeContentwallBlockStrings(value) {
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

  return normalized.slice(0, 500);
}

function normalizeContentwallAutoInjectFirewallAlerts(value) {
  return value === true;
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

  return normalized.slice(0, 500);
}

function normalizeContentwallAlertLogEnabled(value) {
  return value === true;
}

function normalizeContentwallAlertLogMaxLines(value) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || Number.isNaN(parsed)) {
    return DEFAULT_SETTINGS.contentwallAlertLogMaxLines;
  }

  return Math.max(25, Math.min(2000, parsed));
}

function normalizeCryptoTrackMaliciousEthereumAddresses(value) {
  return value === true;
}

function normalizeCryptoLogMaliciousEthereumEncounters(value) {
  return value !== false;
}

function normalizeCryptoAutoCreateContentwallAlertForMaliciousEthereumAddresses(value) {
  return value === true;
}

function normalizeCryptoAutoCreateContentwallBlockForMaliciousEthereumAddresses(value) {
  return value === true;
}

function normalizeForceDoNotTrackRequest(value) {
  return value === true;
}

function normalizeProfileName(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().slice(0, 64);
}

function normalizeCredentialNickname(value) {
  if (typeof value !== "string") {
    return "";
  }

  return value.trim().slice(0, 64);
}

function normalizeBrowserAgentMetadata(value) {
  if (!value || typeof value !== "object") {
    return null;
  }

  const id = String(value.id || "").trim();
  const label = String(value.label || "").trim().slice(0, 128);
  const agentValue = String(value.value || "").trim().slice(0, 512);
  const mode = String(value.mode || "").trim().slice(0, 24);
  if (!label && !agentValue) {
    return null;
  }

  return {
    id,
    label,
    value: agentValue,
    mode
  };
}

const VAULT_STORAGE_KEY = "credentialVault";
const SETUP_STATE_KEY = "setupState";
const CRYPTO_ITERATIONS = 310000;
const MIN_SECURE_PASSPHRASE_LENGTH = 14;
const COMMON_WEAK_TOKENS = ["password", "123456", "qwerty", "letmein", "admin"];

function containsSequence(secret) {
  const lowered = String(secret || "").toLowerCase();
  const sequences = [
    "abcdefghijklmnopqrstuvwxyz",
    "0123456789",
    "qwertyuiopasdfghjklzxcvbnm"
  ];

  return sequences.some((source) => {
    for (let index = 0; index <= source.length - 3; index += 1) {
      const token = source.slice(index, index + 3);
      const reversed = token.split("").reverse().join("");
      if (lowered.includes(token) || lowered.includes(reversed)) {
        return true;
      }
    }
    return false;
  });
}

function estimateEntropyBits(secret) {
  const value = String(secret || "");
  const length = value.length;
  if (length === 0) {
    return {
      bits: 0,
      poolSize: 0,
      penalties: 0,
      uniqueRatio: 0
    };
  }

  let poolSize = 0;
  if (/[a-z]/.test(value)) poolSize += 26;
  if (/[A-Z]/.test(value)) poolSize += 26;
  if (/\d/.test(value)) poolSize += 10;
  if (/[^A-Za-z0-9]/.test(value)) poolSize += 33;
  if (/[\u0080-\uFFFF]/.test(value)) poolSize += 50;

  const safePool = Math.max(poolSize, 1);
  const uniqueChars = new Set(value).size;
  const uniqueRatio = uniqueChars / length;

  let penalties = 0;
  const repeatedRuns = value.match(/(.)\1{2,}/g) || [];
  penalties += repeatedRuns.reduce((sum, run) => sum + Math.max(0, run.length - 2) * 1.5, 0);

  if (uniqueRatio < 0.6) {
    penalties += (0.6 - uniqueRatio) * length * 2.8;
  }

  const lowered = value.toLowerCase();
  const weakTokenHits = COMMON_WEAK_TOKENS.filter((token) => lowered.includes(token)).length;
  penalties += weakTokenHits * 18;

  if (containsSequence(value)) {
    penalties += 10;
  }

  const rawBits = length * Math.log2(safePool);
  const bits = Math.max(0, rawBits - penalties);

  return {
    bits,
    poolSize,
    penalties,
    uniqueRatio
  };
}

function assessSecretStrength(secret) {
  const value = String(secret || "");
  if (!value) {
    return {
      bits: 0,
      pct: 0,
      label: "not set",
      cssClass: "",
      poolSize: 0,
      warnings: ["Enter a value."]
    };
  }

  const entropy = estimateEntropyBits(value);
  let label = "weak";
  let cssClass = "strength-weak";
  if (entropy.bits >= 100) {
    label = "very strong";
    cssClass = "strength-strong";
  } else if (entropy.bits >= 80) {
    label = "strong";
    cssClass = "strength-strong";
  } else if (entropy.bits >= 64) {
    label = "good";
    cssClass = "strength-medium";
  } else if (entropy.bits >= 45) {
    label = "fair";
    cssClass = "strength-medium";
  }

  const pct = Math.max(5, Math.min(100, Math.round((entropy.bits / 100) * 100)));
  const warnings = [];
  if (entropy.uniqueRatio < 0.6) warnings.push("Increase character variety.");
  if (containsSequence(value)) warnings.push("Avoid common sequences.");
  if (COMMON_WEAK_TOKENS.some((token) => value.toLowerCase().includes(token))) {
    warnings.push("Avoid common password words.");
  }

  return {
    bits: Number(entropy.bits.toFixed(1)),
    pct,
    label,
    cssClass,
    poolSize: entropy.poolSize,
    warnings
  };
}

function clampHexLength(value, fallback) {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || Number.isNaN(parsed)) {
    return fallback;
  }

  return Math.min(1024, Math.max(4, parsed));
}

function randomHex(byteLength) {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);

  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function applyMixedCaseToHex(hexValue) {
  const bytes = new Uint8Array(hexValue.length);
  crypto.getRandomValues(bytes);

  let result = "";
  for (let index = 0; index < hexValue.length; index += 1) {
    const character = hexValue[index];
    if (/[a-f]/.test(character) && bytes[index] % 2 === 0) {
      result += character.toUpperCase();
    } else {
      result += character;
    }
  }

  return result;
}

function assessPassphrase(passphrase) {
  const base = assessSecretStrength(passphrase);
  if (!passphrase) {
    return {
      score: 0,
      pct: 0,
      label: "not set",
      cssClass: "",
      acceptable: false,
      reasons: ["Enter a passphrase."],
      entropyBits: 0
    };
  }

  const reasons = [];
  if (passphrase.length < MIN_SECURE_PASSPHRASE_LENGTH) {
    reasons.push(`Use at least ${MIN_SECURE_PASSPHRASE_LENGTH} characters.`);
  }
  if (!/[a-z]/.test(passphrase) || !/[A-Z]/.test(passphrase)) {
    reasons.push("Add mixed upper/lower case.");
  }
  if (!/\d/.test(passphrase)) {
    reasons.push("Add at least one number.");
  }
  if (!/[^A-Za-z0-9]/.test(passphrase)) {
    reasons.push("Add at least one symbol.");
  }
  reasons.push(...base.warnings);

  const acceptable = passphrase.length >= MIN_SECURE_PASSPHRASE_LENGTH && base.bits >= 72 && reasons.length === 0;
  const score = Math.max(0, Math.min(6, Math.round(base.bits / 16)));

  return {
    score,
    pct: base.pct,
    label: base.label,
    cssClass: base.cssClass,
    acceptable,
    reasons,
    entropyBits: base.bits
  };
}

function generateCredential(hexLength, options = {}) {
  const normalizedLength = clampHexLength(hexLength, 16);
  const byteLength = Math.ceil(normalizedLength / 2);
  const hexValue = randomHex(byteLength).slice(0, normalizedLength);
  const output = options.mixedCase ? applyMixedCaseToHex(hexValue) : hexValue;
  return `0x${output}`;
}

function toBase64(bytes) {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return btoa(binary);
}

function fromBase64(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

async function deriveAesKey(passphrase, salt) {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(passphrase),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt,
      iterations: CRYPTO_ITERATIONS
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

async function encryptJsonWithPassphrase(data, passphrase) {
  if (!passphrase || passphrase.length < 8) {
    throw new Error("Passphrase must be at least 8 characters.");
  }

  const passphraseAssessment = assessPassphrase(passphrase);
  if (!passphraseAssessment.acceptable) {
    throw new Error("Passphrase must be strong.");
  }

  const encoder = new TextEncoder();
  const plainBytes = encoder.encode(JSON.stringify(data));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const aad = crypto.getRandomValues(new Uint8Array(16));
  const key = await deriveAesKey(passphrase, salt);

  const cipherBuffer = await crypto.subtle.encrypt(
    {
      name: "AES-GCM",
      iv,
      additionalData: aad
    },
    key,
    plainBytes
  );

  return {
    format: "ambigid-vault",
    version: 1,
    kdf: {
      name: "PBKDF2",
      hash: "SHA-256",
      iterations: CRYPTO_ITERATIONS,
      salt: toBase64(salt)
    },
    cipher: {
      name: "AES-GCM",
      iv: toBase64(iv),
      aad: toBase64(aad)
    },
    data: toBase64(new Uint8Array(cipherBuffer)),
    createdAt: new Date().toISOString()
  };
}

async function decryptJsonWithPassphrase(encryptedBlob, passphrase) {
  if (!encryptedBlob || encryptedBlob.format !== "ambigid-vault" || encryptedBlob.version !== 1) {
    throw new Error("Invalid vault file format.");
  }

  const salt = fromBase64(encryptedBlob.kdf?.salt || "");
  const iv = fromBase64(encryptedBlob.cipher?.iv || "");
  const aad = fromBase64(encryptedBlob.cipher?.aad || "");
  const cipherBytes = fromBase64(encryptedBlob.data || "");
  const key = await deriveAesKey(passphrase, salt);

  const plainBuffer = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv,
      additionalData: aad
    },
    key,
    cipherBytes
  );

  const decoder = new TextDecoder();
  const plainText = decoder.decode(new Uint8Array(plainBuffer));
  return JSON.parse(plainText);
}

async function getSettings() {
  const storage = globalThis.browser?.storage ?? globalThis.chrome.storage;
  return new Promise((resolve) => {
    storage.local.get(DEFAULT_SETTINGS, (result) => {
      const userAgentCustomProfiles = normalizeCustomUserAgentProfiles(result.userAgentCustomProfiles);
      resolve({
        usernameHexLength: clampHexLength(result.usernameHexLength, DEFAULT_SETTINGS.usernameHexLength),
        passwordHexLength: clampHexLength(result.passwordHexLength, DEFAULT_SETTINGS.passwordHexLength),
        autoFillOnGenerate: Boolean(result.autoFillOnGenerate),
        promptOnRegistration: result.promptOnRegistration !== false,
        enableCredentialStorage: result.enableCredentialStorage === true,
        autoDetectFieldLengths: result.autoDetectFieldLengths === true,
        alwaysPromptOnRegistration: result.alwaysPromptOnRegistration === true,
        profileName: normalizeProfileName(result.profileName),
        userAgentMode: normalizeUserAgentMode(result.userAgentMode),
        fixedUserAgentId: normalizeFixedUserAgentId(result.fixedUserAgentId, userAgentCustomProfiles),
        customUserAgent: normalizeCustomUserAgent(result.customUserAgent),
        userAgentCustomProfiles,
        userAgentPoolIds: normalizeUserAgentPoolIds(result.userAgentPoolIds),
        userAgentIncludePatterns: normalizeUserAgentPatternList(result.userAgentIncludePatterns),
        userAgentExcludePatterns: normalizeUserAgentPatternList(result.userAgentExcludePatterns),
        userAgentStickMode: normalizeUserAgentStickMode(result.userAgentStickMode),
        userAgentStickRequests: normalizeUserAgentStickRequests(result.userAgentStickRequests),
        firewallEnabled: normalizeFirewallEnabled(result.firewallEnabled),
        firewallEnabledListIds: normalizeFirewallEnabledListIds(result.firewallEnabledListIds),
        firewallBlockedCountries: normalizeFirewallBlockedCountries(result.firewallBlockedCountries),
        firewallBlockedRegions: normalizeFirewallBlockedRegions(result.firewallBlockedRegions),
        firewallBlockingMode: normalizeFirewallBlockingMode(result.firewallBlockingMode),
        firewallLogEnabled: normalizeFirewallLogEnabled(result.firewallLogEnabled),
        firewallLogMaxLines: normalizeFirewallLogMaxLines(result.firewallLogMaxLines),
        contentwallEnabled: normalizeContentwallEnabled(result.contentwallEnabled),
        contentwallScanPageText: normalizeContentwallScanPageText(result.contentwallScanPageText),
        contentwallBlockStrings: normalizeContentwallBlockStrings(result.contentwallBlockStrings),
        contentwallAutoInjectFirewallAlerts: normalizeContentwallAutoInjectFirewallAlerts(result.contentwallAutoInjectFirewallAlerts),
        contentwallAlertStrings: normalizeContentwallAlertStrings(result.contentwallAlertStrings),
        contentwallAlertLogEnabled: normalizeContentwallAlertLogEnabled(result.contentwallAlertLogEnabled),
        contentwallAlertLogMaxLines: normalizeContentwallAlertLogMaxLines(result.contentwallAlertLogMaxLines),
        cryptoTrackMaliciousEthereumAddresses: normalizeCryptoTrackMaliciousEthereumAddresses(result.cryptoTrackMaliciousEthereumAddresses),
        cryptoLogMaliciousEthereumEncounters: normalizeCryptoLogMaliciousEthereumEncounters(result.cryptoLogMaliciousEthereumEncounters),
        cryptoAutoCreateContentwallAlertForMaliciousEthereumAddresses: normalizeCryptoAutoCreateContentwallAlertForMaliciousEthereumAddresses(result.cryptoAutoCreateContentwallAlertForMaliciousEthereumAddresses),
        cryptoAutoCreateContentwallBlockForMaliciousEthereumAddresses: normalizeCryptoAutoCreateContentwallBlockForMaliciousEthereumAddresses(result.cryptoAutoCreateContentwallBlockForMaliciousEthereumAddresses),
        forceDoNotTrackRequest: normalizeForceDoNotTrackRequest(result.forceDoNotTrackRequest)
      });
    });
  });
}

async function saveSettings(settings) {
  const storage = globalThis.browser?.storage ?? globalThis.chrome.storage;
  const userAgentCustomProfiles = normalizeCustomUserAgentProfiles(settings.userAgentCustomProfiles ?? []);
  const normalized = {
    usernameHexLength: clampHexLength(settings.usernameHexLength, DEFAULT_SETTINGS.usernameHexLength),
    passwordHexLength: clampHexLength(settings.passwordHexLength, DEFAULT_SETTINGS.passwordHexLength),
    autoFillOnGenerate: Boolean(settings.autoFillOnGenerate),
    promptOnRegistration: settings.promptOnRegistration !== false,
    enableCredentialStorage: settings.enableCredentialStorage === true,
    autoDetectFieldLengths: settings.autoDetectFieldLengths === true,
    alwaysPromptOnRegistration: settings.alwaysPromptOnRegistration === true,
    profileName: normalizeProfileName(settings.profileName),
    userAgentMode: normalizeUserAgentMode(settings.userAgentMode),
    fixedUserAgentId: normalizeFixedUserAgentId(settings.fixedUserAgentId, userAgentCustomProfiles),
    customUserAgent: normalizeCustomUserAgent(settings.customUserAgent),
    userAgentPoolIds: normalizeUserAgentPoolIds(settings.userAgentPoolIds),
    userAgentIncludePatterns: normalizeUserAgentPatternList(settings.userAgentIncludePatterns),
    userAgentExcludePatterns: normalizeUserAgentPatternList(settings.userAgentExcludePatterns),
    userAgentStickMode: normalizeUserAgentStickMode(settings.userAgentStickMode),
    userAgentStickRequests: normalizeUserAgentStickRequests(settings.userAgentStickRequests),
    firewallEnabled: normalizeFirewallEnabled(settings.firewallEnabled),
    firewallEnabledListIds: normalizeFirewallEnabledListIds(settings.firewallEnabledListIds),
    firewallBlockedCountries: normalizeFirewallBlockedCountries(settings.firewallBlockedCountries),
    firewallBlockedRegions: normalizeFirewallBlockedRegions(settings.firewallBlockedRegions),
    firewallBlockingMode: normalizeFirewallBlockingMode(settings.firewallBlockingMode),
    firewallLogEnabled: normalizeFirewallLogEnabled(settings.firewallLogEnabled),
    firewallLogMaxLines: normalizeFirewallLogMaxLines(settings.firewallLogMaxLines),
    contentwallEnabled: normalizeContentwallEnabled(settings.contentwallEnabled),
    contentwallScanPageText: normalizeContentwallScanPageText(settings.contentwallScanPageText),
    contentwallBlockStrings: normalizeContentwallBlockStrings(settings.contentwallBlockStrings),
    contentwallAutoInjectFirewallAlerts: normalizeContentwallAutoInjectFirewallAlerts(settings.contentwallAutoInjectFirewallAlerts),
    contentwallAlertStrings: normalizeContentwallAlertStrings(settings.contentwallAlertStrings),
    contentwallAlertLogEnabled: normalizeContentwallAlertLogEnabled(settings.contentwallAlertLogEnabled),
    contentwallAlertLogMaxLines: normalizeContentwallAlertLogMaxLines(settings.contentwallAlertLogMaxLines),
    cryptoTrackMaliciousEthereumAddresses: normalizeCryptoTrackMaliciousEthereumAddresses(settings.cryptoTrackMaliciousEthereumAddresses),
    cryptoLogMaliciousEthereumEncounters: normalizeCryptoLogMaliciousEthereumEncounters(settings.cryptoLogMaliciousEthereumEncounters),
    cryptoAutoCreateContentwallAlertForMaliciousEthereumAddresses: normalizeCryptoAutoCreateContentwallAlertForMaliciousEthereumAddresses(settings.cryptoAutoCreateContentwallAlertForMaliciousEthereumAddresses),
    cryptoAutoCreateContentwallBlockForMaliciousEthereumAddresses: normalizeCryptoAutoCreateContentwallBlockForMaliciousEthereumAddresses(settings.cryptoAutoCreateContentwallBlockForMaliciousEthereumAddresses),
    forceDoNotTrackRequest: normalizeForceDoNotTrackRequest(settings.forceDoNotTrackRequest)
  };

  return new Promise((resolve) => {
    storage.local.set(normalized, () => resolve(normalized));
  });
}

async function getVault() {
  const storage = globalThis.browser?.storage ?? globalThis.chrome.storage;
  return new Promise((resolve) => {
    storage.local.get({ [VAULT_STORAGE_KEY]: {} }, (result) => {
      resolve(result[VAULT_STORAGE_KEY] || {});
    });
  });
}

async function saveVault(vault) {
  const storage = globalThis.browser?.storage ?? globalThis.chrome.storage;
  return new Promise((resolve) => {
    storage.local.set({ [VAULT_STORAGE_KEY]: vault }, () => {
      resolve(vault);
    });
  });
}

async function saveCredentialForHost(host, payload) {
  if (!host) {
    throw new Error("Host is required.");
  }

  throw new Error("saveCredentialForHost requires passphrase in secure mode.");
}

async function saveCredentialForHostSecure(host, payload, passphrase) {
  if (!host) {
    throw new Error("Host is required.");
  }

  if (!passphrase || passphrase.length < 8) {
    throw new Error("Passphrase must be at least 8 characters.");
  }

  const vault = await getVault();
  const now = new Date().toISOString();
  const nickname = normalizeCredentialNickname(payload.nickname);
  const browserAgent = normalizeBrowserAgentMetadata(payload.browserAgent);
  const encrypted = await encryptJsonWithPassphrase(
    {
      username: payload.username,
      password: payload.password,
      nickname,
      browserAgent,
      updatedAt: now
    },
    passphrase
  );

  const current = vault[host];
  if (current?.items && Array.isArray(current.items)) {
    current.items.push({ encrypted, updatedAt: now });
    current.updatedAt = now;
    vault[host] = current;
  } else if (current?.encrypted) {
    vault[host] = {
      items: [
        { encrypted: current.encrypted, updatedAt: current.updatedAt || now },
        { encrypted, updatedAt: now }
      ],
      updatedAt: now
    };
  } else {
    vault[host] = {
      items: [{ encrypted, updatedAt: now }],
      updatedAt: now
    };
  }

  await saveVault(vault);
  return vault[host].items?.[vault[host].items.length - 1] || vault[host];
}

async function updateLatestCredentialNicknameSecure(host, nickname, passphrase) {
  if (!host) {
    throw new Error("Host is required.");
  }

  if (!passphrase || passphrase.length < 8) {
    throw new Error("Passphrase must be at least 8 characters.");
  }

  const vault = await getVault();
  const siteEntry = vault[host];
  if (!siteEntry) {
    throw new Error("No stored credentials for host.");
  }

  const normalizedNickname = normalizeCredentialNickname(nickname);
  const now = new Date().toISOString();

  if (Array.isArray(siteEntry.items) && siteEntry.items.length > 0) {
    const targetIndex = siteEntry.items.length - 1;
    const targetItem = siteEntry.items[targetIndex];
    if (!targetItem?.encrypted) {
      throw new Error("Latest credential entry missing encrypted data.");
    }

    const decrypted = await decryptJsonWithPassphrase(targetItem.encrypted, passphrase);
    const reEncrypted = await encryptJsonWithPassphrase(
      {
        username: decrypted.username,
        password: decrypted.password,
        nickname: normalizedNickname,
        browserAgent: normalizeBrowserAgentMetadata(decrypted.browserAgent),
        updatedAt: now
      },
      passphrase
    );

    siteEntry.items[targetIndex] = {
      encrypted: reEncrypted,
      updatedAt: now
    };
    siteEntry.updatedAt = now;
    vault[host] = siteEntry;
    await saveVault(vault);
    return true;
  }

  if (siteEntry.encrypted) {
    const decrypted = await decryptJsonWithPassphrase(siteEntry.encrypted, passphrase);
    const reEncrypted = await encryptJsonWithPassphrase(
      {
        username: decrypted.username,
        password: decrypted.password,
        nickname: normalizedNickname,
        browserAgent: normalizeBrowserAgentMetadata(decrypted.browserAgent),
        updatedAt: now
      },
      passphrase
    );

    vault[host] = {
      encrypted: reEncrypted,
      updatedAt: now
    };
    await saveVault(vault);
    return true;
  }

  throw new Error("Stored entry uses deprecated insecure format. Re-save credentials.");
}

async function getCredentialForHost(host) {
  throw new Error("getCredentialForHost requires passphrase in secure mode.");
}

async function getCredentialForHostSecure(host, passphrase) {
  if (!host) {
    throw new Error("Host is required.");
  }

  if (!passphrase || passphrase.length < 8) {
    throw new Error("Passphrase must be at least 8 characters.");
  }

  const vault = await getVault();
  const entry = vault[host] || null;
  if (!entry) {
    return null;
  }

  if (entry.items && Array.isArray(entry.items)) {
    const lastEncryptedItem = [...entry.items].reverse().find((item) => Boolean(item?.encrypted));
    if (!lastEncryptedItem) {
      return null;
    }

    return decryptJsonWithPassphrase(lastEncryptedItem.encrypted, passphrase);
  }

  if (!entry.encrypted) {
    throw new Error("Stored entry uses deprecated insecure format. Re-save credentials.");
  }

  return decryptJsonWithPassphrase(entry.encrypted, passphrase);
}

async function exportVaultEncrypted(passphrase) {
  const vault = await getVault();
  const encrypted = await encryptJsonWithPassphrase({ vault }, passphrase);
  return JSON.stringify(encrypted, null, 2);
}

async function importVaultEncrypted(fileText, passphrase, mode = "merge") {
  const parsed = JSON.parse(fileText);
  const decrypted = await decryptJsonWithPassphrase(parsed, passphrase);
  const incomingVault = decrypted.vault && typeof decrypted.vault === "object" ? decrypted.vault : {};
  const existing = await getVault();

  const merged = mode === "replace"
    ? incomingVault
    : {
        ...existing,
        ...incomingVault
      };

  await saveVault(merged);
  return {
    importedCount: Object.keys(incomingVault).length,
    totalCount: Object.keys(merged).length
  };
}

async function getSetupState() {
  const storage = globalThis.browser?.storage ?? globalThis.chrome.storage;
  return new Promise((resolve) => {
    storage.local.get({
      [SETUP_STATE_KEY]: {
        isCompleted: false,
        completedAt: null,
        method: null
      }
    }, (result) => {
      resolve(result[SETUP_STATE_KEY]);
    });
  });
}

async function saveSetupState(state) {
  const storage = globalThis.browser?.storage ?? globalThis.chrome.storage;
  return new Promise((resolve) => {
    storage.local.set({ [SETUP_STATE_KEY]: state }, () => resolve(state));
  });
}

async function markSetupCompleted(method) {
  return saveSetupState({
    isCompleted: true,
    completedAt: new Date().toISOString(),
    method: method || "unknown"
  });
}

globalThis.AmbigidShared = {
  DEFAULT_SETTINGS,
  USER_AGENT_PROFILES,
  FIXED_USER_AGENT_PROFILES,
  parseCustomUserAgentList,
  getFixedUserAgentProfiles,
  getUserAgentProfileById,
  VAULT_STORAGE_KEY,
  SETUP_STATE_KEY,
  MIN_SECURE_PASSPHRASE_LENGTH,
  clampHexLength,
  generateCredential,
  getSettings,
  saveSettings,
  getVault,
  saveVault,
  saveCredentialForHost,
  getCredentialForHost,
  saveCredentialForHostSecure,
  updateLatestCredentialNicknameSecure,
  getCredentialForHostSecure,
  exportVaultEncrypted,
  importVaultEncrypted,
  getSetupState,
  saveSetupState,
  markSetupCompleted,
  encryptJsonWithPassphrase,
  decryptJsonWithPassphrase
  ,
  assessPassphrase,
  assessSecretStrength
};
