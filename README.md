# Ambigid Suite Browser Extension

Ambigid Suite is a browser extension for generating and autofilling `0x`-prefixed credentials. It also provides an encrypted credential vault, configurable network and content rules, an activity dashboard, and optional Chromium fingerprint controls. Settings and vault data remain in the browser's extension storage; there is no native host or external vault reader.

## Requirements and setup

1. Install Node.js 18 or newer. From the project directory, install dependencies and build both packages:

   ```powershell
   npm ci
   npm run build
   ```

2. Load the appropriate build:
   - **Edge, Chrome, or Brave:** open the browser's extensions page, enable Developer mode, select **Load unpacked**, and choose `dist/chrome`.
   - **Firefox:** open `about:debugging#/runtime/this-firefox`, select **Load Temporary Add-on**, and choose `dist/firefox/manifest.json`.
3. Open the extension popup and create a vault or import an encrypted vault. New vault passphrases must be at least 14 characters and pass the extension's strength checks. Keep the passphrase and an exported backup safe: losing the passphrase prevents recovery.
4. Open **Settings** from the popup to configure credential generation, the firewall, contentwall, and other features. Reload the extension after rebuilding it or changing its permissions; reload affected websites after changing fingerprint controls.

Firefox's temporary installation does not survive a browser restart. Fingerprint controls and per-site fingerprint profiles are available only in supported Chromium-based browsers.

## Credentials and vault

The generator uses `crypto.getRandomValues` to produce hexadecimal usernames and mixed-case hexadecimal passwords with an `0x` prefix. Lengths and registration prompts are configurable. The popup can generate, copy, and fill credentials on eligible pages. Some pages, frames, or browser-protected URLs may not permit the extension to find or fill fields.

Enable credential storage in Settings to save credentials by exact origin: scheme, hostname, and port. The Website Manager lists saved entries and remembered prompt decisions. In **Vault Transfer**, export an encrypted JSON backup or import one with merge or replace mode. Keep an independent backup before replacing or clearing entries.

Credential entries saved to the vault use AES-256-GCM. Key derivation uses PBKDF2-HMAC-SHA256 with a per-encryption random salt. Vault exports use the same encrypted format. Origin keys, entry timestamps, settings, and prompt decisions are not encrypted by the vault.

**Important storage limitation:** when automatic saving is attempted but no cached passphrase is available, or encryption/save fails, the extension can queue the generated username and password in plaintext in local extension storage for a later save. Registration-prompt generation can attempt this even when optional credential storage is disabled. The encrypted vault therefore does not guarantee that all generated credentials exist only in encrypted form.

The passphrase can be cached in extension memory and, where supported, browser session storage to support vault actions. The popup provides a lock action and an inactivity timer while it is open; do not assume closing it immediately clears a cached passphrase. Clipboard clearing is best effort: the popup tries to clear a copied value after 20 seconds only if it can read the clipboard and the value is unchanged. Clipboard history, other applications, browser storage, backups, and operating-system copies are outside the extension's control.

## Fingerprint controls and site profiles

In Chromium, Settings > **Fingerprint** contains global controls for hardware concurrency, device memory, WebGL renderer information, supported WebGL pixel reads/exports, page fonts, and mouse movement. Mouse movement blocking is on by default; the other controls are optional. Controls apply to newly loaded eligible pages and frames; changing them does not undo modifications already installed in an open page.

The popup's **Privacy** tab controls the current site. Settings > **Fingerprint** also lists saved profiles and allows editing them using an HTTP or HTTPS URL:

- **Use global settings:** remove the site's saved profile.
- **Balanced:** enable hardware concurrency, device memory, WebGL renderer, and mouse movement controls.
- **Maximum:** enable all six fingerprint controls.
- **Compatibility:** disable those six controls for the site.
- **Relax for 10 minutes:** temporarily use Compatibility, then return to the saved profile. **End temporary relaxation** restores it sooner. Timed relaxation requires Chromium 111 or newer.

Select an existing site in Settings to edit its profile or end its temporary relaxation. Profile matching uses scheme and hostname across all ports, not subdomains. A matching frame receives its own profile even when embedded on another site; third-party frames follow their own matching profiles or the global settings. Renderer protection uses the globally selected renderer mode. Profiles do not change firewall, contentwall, User-Agent, or Do Not Track settings.

Existing Balanced and Maximum profiles also enable mouse movement blocking. To make an exception, choose Compatibility in the popup's Privacy tab or in Settings; this disables the other fingerprint controls for that site as well.

Reload affected pages after changing a profile and again after a temporary relaxation expires. Browser alarms can be delayed, including while the device sleeps. A loaded page can retain the previous behavior until it is reloaded.

### Coverage and compatibility

Hardware and device-memory normalization report fixed values where the corresponding APIs are available. WebGL renderer protection can conceal debug renderer information or report a fixed example profile. WebGL pixel protection affects HTML canvas exports and supported RGBA/unsigned-byte reads of the default framebuffer; copied canvases and other read formats or framebuffer configurations are not covered. Font protection overrides page fonts and can break layouts or icons.

Mouse movement protection attempts to stop trusted mousemove, mouse pointermove, and mouse pointerrawupdate events before page handlers receive them. It can break menus, drawing, drag-and-drop, and games. It does not hide the visible cursor or block clicks, hover state, touch or pen pointer events, or other signals that can reveal position. Earlier page listeners, inaccessible pages or frames, and page interference can also limit protection. Use Compatibility or temporarily relax a site's profile if it breaks, and reload the affected page. A matching embedded frame uses its own profile, so excluding a top-level site does not automatically exclude third-party frames. It is unavailable in Firefox.

These controls do not cover every fingerprinting surface, workers, WebGPU, or device-memory request headers. Fixed profiles are approximations, not verified common configurations. A changed value can itself be distinctive. The extension does not guarantee anonymity or a lower fingerprinting score.

## Firewall and contentwall

The firewall applies configured network rules using sanctions-focused lists and selected countries. Settings provides hard blocking and an informative mode that can show an Ambigid warning for blocked top-level navigations; soft mode is listed as coming soon. The list sources and runtime status are displayed in the firewall settings. Country-based IP lists are approximations and do not establish a site's identity or legal status.

Contentwall rules are separate from network lists. Block and alert strings can be configured for URLs and, when enabled, page text. Alerts can be logged without blocking. Both features can affect normal sites, and browser request APIs, available rules, page access, and timing limit what they can observe or block.

Firewall and contentwall logging are optional and bounded by the configured limits. Logs can contain page URLs, request URLs, hostnames, matched strings, notes, and timestamps in local extension storage. Clear the respective logs from Settings when they are no longer needed. Logs and dashboard totals are not a complete record of all requests or matches.

## User-Agent and other controls

The User-Agent utility changes outgoing User-Agent headers according to its selected mode, profiles, and include/exclude rules. It does not change the User-Agent or client hints exposed to page JavaScript. Built-in fixed profiles are examples; their real-world prevalence has not been verified. This mismatch can affect compatibility or fingerprinting.

The optional Etherscan feature records Ethereum address pages that contain the configured warning phrase. It can log encounters and optionally create contentwall alert or block rules. Detection depends on the page text and is not a comprehensive or independent assessment of an address. The popup also exposes a separate Do Not Track setting; websites are not required to honor it.

## Activity dashboard

Settings opens to an overview of firewall, contentwall, fingerprint, and vault status, with a combined recent-activity list. The dashboard reads existing local statistics, optional logs, tracked address data, and vault metadata. A missing event does not prove that no activity occurred: logging can be disabled or limited, and browser enforcement and observation differ.

Use the individual Firewall, Contentwall, Fingerprint, and Credentials sections for settings and detailed status. Dashboard values summarize available information and do not prove protection on a particular page.

## Privacy and permissions

The manifests request access to websites, tabs, storage, request handling, and other browser APIs for the features above. The Chromium build also requests scripting, debugger, declarative network rules, and alarms. Review the browser's extension permissions before installing; site and browser restrictions can prevent some functionality.

Settings, site profile keys, prompt decisions, firewall data, optional logs, tracked addresses, and vault metadata are stored locally by the extension. The vault encrypts credential entries, but the pending-save limitation above can leave generated credentials in plaintext. Extension data and browser backups should therefore be treated as sensitive. The extension does not clear the browser's own history, cookies, or storage.

## Development

```powershell
npm run build:chrome
npm run build:firefox
npm run build
node --test test/*.test.mjs
```

`src/` contains the extension, `scripts/` the build script, and `test/` the Node test suite. The manifests are `manifest.chrome.json` and `manifest.firefox.json`; generated packages are written to `dist/chrome` and `dist/firefox`. Build outputs and dependencies are not committed.
