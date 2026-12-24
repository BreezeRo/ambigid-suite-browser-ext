const storage = globalThis.browser?.storage ?? globalThis.chrome.storage;
const CRYPTO_MALICIOUS_ETH_KEY = "cryptoMaliciousEthereumAddressReports";

function getAddressFromQuery() {
  const params = new URLSearchParams(globalThis.location.search);
  return String(params.get("address") || "").trim().toLowerCase();
}

function formatDateLabel(value) {
  const parsed = Date.parse(String(value || ""));
  if (!Number.isFinite(parsed)) {
    return "-";
  }
  return new Date(parsed).toLocaleString();
}

function addCell(row, content, asLink = false) {
  const cell = document.createElement("td");
  if (asLink && content && content !== "-") {
    const link = document.createElement("a");
    link.href = content;
    link.textContent = content;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    cell.appendChild(link);
  } else {
    cell.textContent = content;
  }
  row.appendChild(cell);
}

function renderRows(encounters) {
  const tbody = document.getElementById("encounterRows");
  tbody.innerHTML = "";

  if (!Array.isArray(encounters) || encounters.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 6;
    cell.className = "empty";
    cell.textContent = "No encounters logged for this address yet.";
    row.appendChild(cell);
    tbody.appendChild(row);
    return;
  }

  encounters.forEach((entry) => {
    const row = document.createElement("tr");
    addCell(row, formatDateLabel(entry?.seenAt));
    addCell(row, String(entry?.source || "-") + (entry?.matchType ? ` (${String(entry.matchType)})` : ""));
    addCell(row, String(entry?.pageHost || "-"));
    addCell(row, String(entry?.pageUrl || "-"), true);
    addCell(row, String(entry?.matchedString || "-"));
    addCell(row, String(entry?.note || "-"));
    tbody.appendChild(row);
  });
}

async function loadPage() {
  const summaryEl = document.getElementById("addressSummary");
  const address = getAddressFromQuery();
  if (!address) {
    summaryEl.textContent = "No address specified.";
    renderRows([]);
    return;
  }

  const reportMap = await new Promise((resolve) => {
    storage.local.get({ [CRYPTO_MALICIOUS_ETH_KEY]: {} }, (result) => {
      const value = result?.[CRYPTO_MALICIOUS_ETH_KEY];
      resolve(value && typeof value === "object" ? value : {});
    });
  });

  const entry = reportMap[address] && typeof reportMap[address] === "object"
    ? reportMap[address]
    : null;

  if (!entry) {
    summaryEl.textContent = `Address: ${address} | No tracked data found.`;
    renderRows([]);
    return;
  }

  const sightings = Number.isFinite(entry?.sightings) ? entry.sightings : 0;
  summaryEl.textContent = `Address: ${address} | Sightings: ${sightings} | First seen: ${formatDateLabel(entry?.firstSeenAt)} | Last seen: ${formatDateLabel(entry?.lastSeenAt)}`;

  const encounters = Array.isArray(entry.encounters)
    ? [...entry.encounters].sort((a, b) => String(b?.seenAt || "").localeCompare(String(a?.seenAt || "")))
    : [];
  renderRows(encounters);
}

loadPage();
