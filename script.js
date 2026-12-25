const countrySelect = document.getElementById("country");
const categorySelect = document.getElementById("category");
const codeInput = document.getElementById("code");
const resultEl = document.getElementById("result");
const metaEl = document.getElementById("meta");

const cache = {};
let current = null;

async function fetchJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
  return res.json();
}

async function loadCountry(iso) {
  if (!cache[iso]) cache[iso] = await fetchJSON(`data/${iso}.json`);
  return cache[iso];
}

function fillSelect(select, items, getValue, getLabel) {
  select.innerHTML = "";
  for (const item of items) {
    const opt = document.createElement("option");
    opt.value = getValue(item);
    opt.textContent = getLabel(item);
    select.appendChild(opt);
  }
}

function normalize(value) {
  return value.trim().toUpperCase();
}

function stripZeros(value) {
  const stripped = value.replace(/^0+/, "");
  return stripped === "" && value !== "" ? "0" : stripped;
}

function showResult() {
  resultEl.textContent = "";
  const raw = normalize(codeInput.value);

  if (!current) return;
  if (!raw) {
    metaEl.textContent = "";
    return;
  }

  const category = current.categories.find(c => c.id === categorySelect.value);
  if (!category) return;

  const target = stripZeros(raw);
  const match = Object.entries(category.codes)
    .find(([code]) => stripZeros(normalize(code)) === target);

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
    fillSelect(categorySelect, current.categories, c => c.id, c => c.label);
    showResult();
  } catch (err) {
    current = null;
    categorySelect.innerHTML = "";
    resultEl.textContent = err.message;
  }
}

async function init() {
  try {
    const countries = await fetchJSON("data/index.json");
    fillSelect(countrySelect, countries, c => c.iso, c => c.name);
    await onCountryChange();
  } catch (err) {
    resultEl.textContent = err.message;
  }
}

countrySelect.addEventListener("change", onCountryChange);
categorySelect.addEventListener("change", showResult);
codeInput.addEventListener("input", showResult);

init();