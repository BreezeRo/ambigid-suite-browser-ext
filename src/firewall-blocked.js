const runtime = globalThis.browser?.runtime ?? globalThis.chrome.runtime;

function getQueryValue(params, key, fallback = "") {
  const value = String(params.get(key) || "").trim();
  return value || fallback;
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (!element) {
    return;
  }
  element.textContent = String(value || "-");
}

function setBlockedUrl(value) {
  const element = document.getElementById("blockedUrl");
  if (!element) {
    return;
  }
  element.value = String(value || "-");
}

function setActionNotice(message, isError = false) {
  const element = document.getElementById("actionNotice");
  if (!element) {
    return;
  }

  element.textContent = String(message || "");
  element.style.color = isError ? "#991b1b" : "#8b5a4a";
}

function parseBlockedAt(rawValue) {
  if (!rawValue) {
    return "-";
  }

  const date = new Date(rawValue);
  if (Number.isNaN(date.getTime())) {
    return String(rawValue);
  }

  return date.toLocaleString();
}

function initializePage() {
  const params = new URLSearchParams(globalThis.location.search || "");
  const blockedUrl = getQueryValue(params, "url", "");
  setText("blockedHost", getQueryValue(params, "host", "unknown"));
  setText("triggerPageHost", getQueryValue(params, "page", "-"));
  setText("ruleId", getQueryValue(params, "rule", "firewall"));
  setText("matchType", getQueryValue(params, "match", "domain"));
  setText("requestType", getQueryValue(params, "type", "main_frame"));
  setText("matchedString", getQueryValue(params, "matched", "-"));
  setText("matchedNote", getQueryValue(params, "note", "-"));
  setText("blockedAt", parseBlockedAt(getQueryValue(params, "at", "")));
  setBlockedUrl(blockedUrl);

  document.getElementById("goBackBtn")?.addEventListener("click", () => {
    if (globalThis.history.length > 1) {
      globalThis.history.back();
      return;
    }

    globalThis.close();
  });

  document.getElementById("openSettingsBtn")?.addEventListener("click", () => {
    if (!runtime?.sendMessage) {
      return;
    }

    runtime.sendMessage({ type: "OPEN_SETTINGS_PAGE" }, () => {
      void runtime?.lastError;
    });
  });

  document.getElementById("takeRiskBtn")?.addEventListener("click", () => {
    if (!runtime?.sendMessage) {
      setActionNotice("Cannot contact extension background to grant bypass.", true);
      return;
    }

    if (!blockedUrl) {
      setActionNotice("No blocked URL was provided for bypass.", true);
      return;
    }

    const button = document.getElementById("takeRiskBtn");
    if (button) {
      button.disabled = true;
      button.textContent = "Granting bypass...";
    }

    runtime.sendMessage({
      type: "TAKE_FIREWALL_RISK",
      payload: { url: blockedUrl }
    }, (response) => {
      const err = runtime?.lastError;
      if (err || !response?.ok) {
        if (button) {
          button.disabled = false;
          button.innerHTML = [
            '<span class="risk-icon" aria-hidden="true">',
            '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">',
            '<path d="M8 21V8a2 2 0 1 1 4 0v6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path>',
            '<path d="M12 14V7a2 2 0 1 1 4 0v7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path>',
            '<path d="M16 14V9a2 2 0 1 1 4 0v8c0 2.2-1.8 4-4 4h-4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path>',
            '<path d="M5 10l3.2 3.2" fill="none" stroke="#8b1d0d" stroke-width="2" stroke-linecap="round"></path>',
            '<path d="M8.2 10L5 13.2" fill="none" stroke="#8b1d0d" stroke-width="2" stroke-linecap="round"></path>',
            '</svg>',
            '</span>',
            '<span>Take Risk</span>'
          ].join("");
        }
        setActionNotice((response?.error || err?.message || "Bypass request failed."), true);
        return;
      }

      setActionNotice("One-time bypass granted. Retrying the blocked navigation...");
      globalThis.location.href = blockedUrl;
    });
  });
}

initializePage();
