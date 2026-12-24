# Ambigid Suite Browser Extension

Ambigid Suite is a cross-browser privacy and identity utility for Chromium and Firefox-based browsers. It combines configurable credential generation and autofill with an encrypted local vault, network and content controls, browser fingerprint controls, and a single activity dashboard.

## Features

### Credentials

- Generate `0x`-prefixed hexadecimal usernames and passwords
- Configure username and password lengths
- Apply quick length presets
- Detect registration form fields and prompt on first use
- Automatically fill eligible fields when enabled
- Save, load, and manage credentials per exact website origin
- Use a passphrase-protected AES-256-GCM encrypted vault
- Export or import an encrypted vault, with merge or replace options

### Vault and website management

- First-time vault setup in the popup
- Dedicated passphrase fields for transfer and website management
- Searchable website and credential manager
- Remove individual entries or all stored site data
- Remembered registration prompt and ignored-site decisions
- Passphrase inactivity clearing and clipboard auto-clear protections

### Security controls

- Sanctions-focused firewall lists for networks and countries
- Hard, informative, and soft firewall modes
- Optional content URL and page-text blocking rules
- Non-blocking contentwall alerts
- Optional malicious Ethereum address detection on Etherscan pages
- Mirrored address rules for contentwall alert or block policies

### Fingerprint controls

Chromium-based browsers can optionally limit these fingerprinting surfaces:

- Hardware-concurrency reporting
- Device-memory reporting
- WebGL vendor and renderer reporting
- WebGL canvas pixel read noise
- System-font rendering
- Separate Do Not Track request forcing

These controls are not guaranteed to prevent fingerprinting. They can affect compatibility and only cover the surfaces listed in Settings.

### Activity dashboard

The settings dashboard provides:

- Firewall and blocked-request status
- Contentwall status and rule count
- Active fingerprint protection count
- Encrypted vault entry and website totals
- Recent firewall, contentwall, and cryptocurrency activity

## Installation

Prerequisite: Node.js 18 or newer.

```powershell
npm install
npm run build
```

### Edge, Chrome, and Brave

1. Open `edge://extensions`, `chrome://extensions`, or `brave://extensions`.
2. Enable **Developer mode**.
3. Select **Load unpacked**.
4. Choose `dist/chrome`.

### Firefox

1. Open `about:debugging#/runtime/this-firefox`.
2. Select **Load Temporary Add-on**.
3. Choose `dist/firefox/manifest.json`.

## Development

```powershell
npm run build:chrome
npm run build:firefox
npm run build
node --test test/*.test.mjs
```

The build script copies the source files and selected vendor assets into:

- `dist/chrome`
- `dist/firefox`

Reload open pages after changing fingerprint or protection settings.

## Project structure

```text
src/                 Extension source files
scripts/             Cross-browser build script
test/                Node test suite
manifest.chrome.json Chromium manifest
manifest.firefox.json Firefox manifest
dist/                Generated extension packages
```

## Security and privacy notes

- Generated credentials use the Web Crypto API with `crypto.getRandomValues`.
- Settings remain in browser local extension storage.
- Credential data is encrypted using AES-256-GCM with passphrase-protected key derivation.
- Vault exports use AES-256-GCM with PBKDF2-SHA256.
- Credential storage is keyed by exact origin: scheme, host, and port.
- The vault passphrase is not persisted and is cleared after inactivity or sensitive operations.
- The extension pages use a strict content security policy.
- The UI describes coverage boundaries for every optional fingerprint protection.

Protection modules can alter website behavior or display, and no privacy feature should be treated as a guarantee of anonymity.
