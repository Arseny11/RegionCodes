const countrySelect = document.getElementById("country");
const tabsEl = document.getElementById("tabs");
const codeInput = document.getElementById("code");
const resultEl = document.getElementById("result");
const metaEl = document.getElementById("meta");

const cache = {};
let current = null;
let selectedCategoryId = null;

async function fetchJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
  return res.json();
}

async function loadCountry(iso) {
  if (!cache[iso]) cache[iso] = await fetchJSON(`data/${iso}.json`);
  return cache[iso];
}

function normalize(value) {
  return value.trim().toUpperCase();
}

function stripZeros(value) {
  const stripped = value.replace(/^0+/, "");
  return stripped === "" && value !== "" ? "0" : stripped;
}

function getCategory() {
  return current && current.categories.find(c => c.id === selectedCategoryId);
}

function applyColors() {
  const cat = getCategory();
  const root = document.documentElement.style;
  root.setProperty("--plate-bg", (cat && cat.plateColor) || "#ffffff");
  root.setProperty("--plate-fg", (cat && cat.textColor) || "#111111");
}

function renderTabs() {
  tabsEl.innerHTML = "";
  for (const cat of current.categories) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tab" + (cat.id === selectedCategoryId ? " active" : "");
    btn.textContent = cat.label;
    btn.addEventListener("click", () => {
      selectedCategoryId = cat.id;
      renderTabs();
      applyColors();
      showResult();
      codeInput.focus();
    });
    tabsEl.appendChild(btn);
  }
}

function showResult() {
  resultEl.textContent = "";
  metaEl.textContent = "";
  const raw = normalize(codeInput.value);
  const category = getCategory();
  if (!current || !category || !raw) return;

  const target = stripZeros(raw);
  const match = Object.entries(category.codes)
  .find(([key]) => key.split(",").some(c => stripZeros(normalize(c)) === target));

  if (match) {
    const [code, entry] = match;
    let text = `${code} = ${entry.name}`;
    if (entry.notes) text += ` (${entry.notes})`;
    resultEl.textContent = text;
  } else {
    resultEl.textContent = `Code "${raw}" not found in ${category.label}.`;
  }

  const parts = [current.country];
  if (category.description) parts.push(category.description);
  if (current.lastReviewed) parts.push(`Data reviewed: ${current.lastReviewed}`);
  metaEl.textContent = parts.join(" · ");
}

async function onCountryChange() {
  try {
    current = await loadCountry(countrySelect.value);
    selectedCategoryId = current.categories[0].id;
    renderTabs();
    applyColors();
    showResult();
  } catch (err) {
    current = null;
    tabsEl.innerHTML = "";
    resultEl.textContent = err.message;
  }
}

const DEFAULT_COUNTRY = "FR";

function pickInitialCountry(isoList) {
  const region = (navigator.language || "").split("-")[1];
  if (region && isoList.includes(region.toUpperCase())) return region.toUpperCase();

  return isoList.includes(DEFAULT_COUNTRY) ? DEFAULT_COUNTRY : isoList[0];
}

async function init() {
  try {
    const countries = await fetchJSON("data/index.json");
    countrySelect.innerHTML = "";
    for (const c of countries) {
      const opt = document.createElement("option");
      opt.value = c.iso;
      opt.textContent = c.name;
      countrySelect.appendChild(opt);
    }
    countrySelect.value = pickInitialCountry(countries.map(c => c.iso));
    await onCountryChange();
    codeInput.focus();
  } catch (err) {
    resultEl.textContent = err.message;
  }
}

countrySelect.addEventListener("change", onCountryChange);
codeInput.addEventListener("input", showResult);

init();