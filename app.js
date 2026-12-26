'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'ca-t2125-home.language';
const stateStorageKey = 'ca-t2125-home.state';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
let toastTimer = 0;
let undoTimer = 0;
let undoSnapshot = null;

const DEFAULT_STATE = Object.freeze({
  unit: 'sqft',
  officeArea: '',
  totalArea: '',
  spaceMode: 'shared',
  hoursPerWeek: '40',
  months: '12',
  rent: '',
  utilities: '',
  internet: '',
  internetMode: 'same',
  internetCustomPct: '50',
  netIncomeCap: '',
  insurance: '',
  maintenance: '',
  mortgageInterest: '',
  propertyTax: ''
});

function showToast(message, durationMs = 1800) {
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = String(message ?? '');
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}
el('version').textContent = RELEASE + ' · Beta';
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function loadState() {
  let raw = null;
  try { raw = localStorage.getItem(stateStorageKey); } catch {}
  if (!raw) return { ...DEFAULT_STATE };
  let parsed = null;
  try { parsed = JSON.parse(raw); } catch { return { ...DEFAULT_STATE }; }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { ...DEFAULT_STATE };
  const next = { ...DEFAULT_STATE };
  next.unit = parsed.unit === 'sqm' ? 'sqm' : 'sqft';
  next.spaceMode = parsed.spaceMode === 'dedicated' ? 'dedicated' : 'shared';
  next.internetMode = parsed.internetMode === 'custom' ? 'custom' : 'same';
  const numericKeys = [
    'officeArea', 'totalArea', 'hoursPerWeek', 'months',
    'rent', 'utilities', 'internet', 'internetCustomPct',
    'netIncomeCap', 'insurance', 'maintenance', 'mortgageInterest', 'propertyTax'
  ];
  for (const k of numericKeys) {
    if (typeof parsed[k] === 'string' && parsed[k].length <= 24) next[k] = parsed[k];
  }
  return next;
}

let state = loadState();

function saveState() {
  try { localStorage.setItem(stateStorageKey, JSON.stringify(state)); } catch {}
}

function hasActiveWork() {
  return Boolean(
    state.officeArea || state.totalArea || state.rent || state.utilities ||
    state.internet || state.insurance || state.maintenance ||
    state.mortgageInterest || state.propertyTax || state.netIncomeCap
  );
}

function numVal(str) {
  if (typeof str !== 'string' || !str.trim()) return 0;
  const n = Number(str);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function parseOptionalCap(str) {
  if (typeof str !== 'string' || !str.trim()) return null;
  const n = Number(str);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function computeT2125(s) {
  const office = numVal(s.officeArea);
  const total = numVal(s.totalArea);
  const areaExceeded = total > 0 && office > total;
  const areaRatio = total > 0 ? Math.min(1, office / total) : 0;

  const rawHours = s.hoursPerWeek === '' ? 40 : numVal(s.hoursPerWeek);
  const hoursExceeded = s.spaceMode === 'shared' && rawHours > 168;
  const hoursCapped = Math.min(168, Math.max(0, rawHours));
  const timeFactor = s.spaceMode === 'dedicated' ? 1 : hoursCapped / 168;

  const rawMonths = s.months === '' ? 12 : numVal(s.months);
  const monthsCapped = Math.min(12, Math.max(1, Math.round(rawMonths || 12)));
  const periodFactor = monthsCapped / 12;

  const effectivePct = areaRatio * timeFactor * periodFactor;

  const rentPaid = numVal(s.rent);
  const utilitiesPaid = numVal(s.utilities);
  const internetPaid = numVal(s.internet);
  const insurancePaid = numVal(s.insurance);
  const maintenancePaid = numVal(s.maintenance);
  const mortgagePaid = numVal(s.mortgageInterest);
  const propertyTaxPaid = numVal(s.propertyTax);

  const customNetPct = Math.min(100, Math.max(0, s.internetCustomPct === '' ? 50 : numVal(s.internetCustomPct))) / 100;
  const internetPct = s.internetMode === 'custom' ? customNetPct * periodFactor : effectivePct;

  const rentDed = rentPaid * effectivePct;
  const utilitiesDed = utilitiesPaid * effectivePct;
  const internetDed = internetPaid * internetPct;
  const insuranceDed = insurancePaid * effectivePct;
  const maintenanceDed = maintenancePaid * effectivePct;
  const mortgageDed = mortgagePaid * effectivePct;
  const propertyTaxDed = propertyTaxPaid * effectivePct;
  const otherDed = insuranceDed + maintenanceDed + mortgageDed + propertyTaxDed;

  const totalDeductible = rentDed + utilitiesDed + internetDed + otherDed;
  const cap = parseOptionalCap(s.netIncomeCap);
  const hasCap = cap !== null;
  const claimable = hasCap ? Math.min(totalDeductible, cap) : totalDeductible;
  const carryForward = hasCap ? Math.max(0, totalDeductible - claimable) : 0;

  return {
    office,
    total,
    areaExceeded,
    areaRatio,
    hoursCapped,
    hoursExceeded,
    timeFactor,
    monthsCapped,
    periodFactor,
    effectivePct,
    internetPct,
    rentPaid,
    utilitiesPaid,
    internetPaid,
    insurancePaid,
    maintenancePaid,
    mortgagePaid,
    propertyTaxPaid,
    rentDed,
    utilitiesDed,
    internetDed,
    insuranceDed,
    maintenanceDed,
    mortgageDed,
    propertyTaxDed,
    otherDed,
    totalDeductible,
    hasCap,
    cap,
    claimable,
    carryForward
  };
}

function fmtMoney(n) {
  const lang = currentLang() === 'fr' ? 'fr-CA' : 'en-CA';
  try {
    return new Intl.NumberFormat(lang, {
      style: 'currency',
      currency: 'CAD',
      currencyDisplay: 'narrowSymbol',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(n);
  } catch {
    return '$' + n.toFixed(2);
  }
}

function fmtPct(fraction) {
  return (fraction * 100).toFixed(2) + '%';
}

function syncControlsFromState() {
  const fields = [
    'officeArea', 'totalArea', 'hoursPerWeek', 'months',
    'rent', 'utilities', 'internet', 'internetCustomPct',
    'netIncomeCap', 'insurance', 'maintenance', 'mortgageInterest', 'propertyTax'
  ];
  for (const id of fields) el(id).value = state[id];

  el('unitSqft').classList.toggle('active', state.unit === 'sqft');
  el('unitSqm').classList.toggle('active', state.unit === 'sqm');
  el('unitSqft').setAttribute('aria-pressed', String(state.unit === 'sqft'));
  el('unitSqm').setAttribute('aria-pressed', String(state.unit === 'sqm'));

  const unitLabel = messages[currentLang()][state.unit === 'sqm' ? 'unitSqm' : 'unitSqft'];
  for (const suffix of document.querySelectorAll('.field-pair .unit-suffix')) {
    if (suffix.closest('#hoursField') || suffix.closest('label')?.querySelector('#months')) continue;
    suffix.textContent = unitLabel;
  }

  const isDedicated = state.spaceMode === 'dedicated';
  el('modeShared').classList.toggle('active', !isDedicated);
  el('modeDedicated').classList.toggle('active', isDedicated);
  el('modeShared').setAttribute('aria-pressed', String(!isDedicated));
  el('modeDedicated').setAttribute('aria-pressed', String(isDedicated));
  el('hoursPerWeek').disabled = isDedicated;
  el('hoursField').style.opacity = isDedicated ? '0.55' : '1';

  const isCustomNet = state.internetMode === 'custom';
  el('internetSame').classList.toggle('active', !isCustomNet);
  el('internetCustom').classList.toggle('active', isCustomNet);
  el('internetSame').setAttribute('aria-pressed', String(!isCustomNet));
  el('internetCustom').setAttribute('aria-pressed', String(isCustomNet));
  el('internetCustomWrap').hidden = !isCustomNet;

  el('emptyPrompt').hidden = hasActiveWork();
}

function renderCalculation() {
  const calc = computeT2125(state);
  const t = messages[currentLang()];

  el('effectivePct').textContent = fmtPct(calc.effectivePct);
  el('totalDeductible').textContent = fmtMoney(calc.totalDeductible);

  const areaStr = fmtPct(calc.areaRatio);
  const timeStr = fmtPct(calc.timeFactor);
  const periodStr = fmtPct(calc.periodFactor);
  el('formulaDetail').textContent = `${areaStr} × ${timeStr} × ${periodStr} = ${fmtPct(calc.effectivePct)}`;

  el('outRent').textContent = fmtMoney(calc.rentDed);
  el('outUtilities').textContent = fmtMoney(calc.utilitiesDed);
  el('outInternet').textContent = fmtMoney(calc.internetDed);
  el('outOther').textContent = fmtMoney(calc.otherDed);

  el('areaWarning').hidden = !calc.areaExceeded;
  el('hoursWarning').hidden = !calc.hoursExceeded;

  el('capRow').hidden = !calc.hasCap;
  if (calc.hasCap) {
    el('outClaimable').textContent = fmtMoney(calc.claimable);
    el('outCarryForward').textContent = fmtMoney(calc.carryForward);
  }

  el('emptyPrompt').hidden = hasActiveWork();
  renderPrintSheet(calc, t);
}

function renderPrintSheet(calc, t) {
  const unitLabel = t[state.unit === 'sqm' ? 'unitSqm' : 'unitSqft'];
  const modeLabel = state.spaceMode === 'dedicated' ? t.modeDedicated : `${t.modeShared} (${calc.hoursCapped}/168 h)`;
  el('printMeta').textContent = `${t.printGenerated} · ${calc.office} / ${calc.total} ${unitLabel} · ${modeLabel} · ${calc.monthsCapped}/12 mo · ${t.areaFormulaLabel}: ${fmtPct(calc.effectivePct)}`;

  const rows = [
    [t.rentLabel, 'Part 7 · 7G', fmtMoney(calc.rentPaid), fmtPct(calc.effectivePct), fmtMoney(calc.rentDed)],
    [t.utilitiesLabel, 'Part 7 · 7A/7B', fmtMoney(calc.utilitiesPaid), fmtPct(calc.effectivePct), fmtMoney(calc.utilitiesDed)],
    [t.internetLabel, state.internetMode === 'custom' ? 'Line 9220' : 'Part 7 · Other', fmtMoney(calc.internetPaid), fmtPct(calc.internetPct), fmtMoney(calc.internetDed)],
    [t.insuranceLabel, 'Part 7 · 7C', fmtMoney(calc.insurancePaid), fmtPct(calc.effectivePct), fmtMoney(calc.insuranceDed)],
    [t.maintenanceLabel, 'Part 7 · 7D', fmtMoney(calc.maintenancePaid), fmtPct(calc.effectivePct), fmtMoney(calc.maintenanceDed)],
    [t.mortgageInterestLabel, 'Part 7 · 7E', fmtMoney(calc.mortgagePaid), fmtPct(calc.effectivePct), fmtMoney(calc.mortgageDed)],
    [t.propertyTaxLabel, 'Part 7 · 7F', fmtMoney(calc.propertyTaxPaid), fmtPct(calc.effectivePct), fmtMoney(calc.propertyTaxDed)]
  ];

  const tbody = el('printRows');
  tbody.replaceChildren();
  for (const [label, ref, paid, pct, ded] of rows) {
    const tr = document.createElement('tr');
    const cells = [label, ref, paid, pct, ded];
    cells.forEach((val, idx) => {
      const td = document.createElement('td');
      td.textContent = val;
      if (idx >= 2) td.className = 'num';
      tr.append(td);
    });
    tbody.append(tr);
  }

  const totalTr = document.createElement('tr');
  totalTr.className = 'total-row';
  [t.heroLabel, 'Line 9945', '', fmtPct(calc.effectivePct), fmtMoney(calc.totalDeductible)].forEach((val, idx) => {
    const td = document.createElement('td');
    td.textContent = val;
    if (idx >= 2) td.className = 'num';
    totalTr.append(td);
  });
  tbody.append(totalTr);

  if (calc.hasCap) {
    for (const [label, val] of [
      [t.claimableLabel, fmtMoney(calc.claimable)],
      [t.carryForwardLabel, fmtMoney(calc.carryForward)]
    ]) {
      const tr = document.createElement('tr');
      [label, 'Line 9945', fmtMoney(calc.cap), '', val].forEach((cell, idx) => {
        const td = document.createElement('td');
        td.textContent = cell;
        if (idx >= 2) td.className = 'num';
        tr.append(td);
      });
      tbody.append(tr);
    }
  }
}

function buildSummaryText() {
  const t = messages[currentLang()];
  const calc = computeT2125(state);
  const unitLabel = t[state.unit === 'sqm' ? 'unitSqm' : 'unitSqft'];
  const lines = [
    t.printHeading,
    `${t.officeAreaLabel}: ${calc.office} ${unitLabel} / ${calc.total} ${unitLabel} (${fmtPct(calc.areaRatio)})`,
    `${t.spaceModeLabel}: ${state.spaceMode === 'dedicated' ? t.modeDedicated : t.modeShared + ' (' + calc.hoursCapped + '/168 h)'}`,
    `${t.monthsLabel}: ${calc.monthsCapped}/12 (${fmtPct(calc.periodFactor)})`,
    `${t.areaFormulaLabel}: ${fmtPct(calc.effectivePct)}`,
    '---',
    `${t.breakdownRent}: ${fmtMoney(calc.rentPaid)} -> ${fmtMoney(calc.rentDed)}`,
    `${t.breakdownUtilities}: ${fmtMoney(calc.utilitiesPaid)} -> ${fmtMoney(calc.utilitiesDed)}`,
    `${t.breakdownInternet} (${fmtPct(calc.internetPct)}): ${fmtMoney(calc.internetPaid)} -> ${fmtMoney(calc.internetDed)}`,
    `${t.breakdownOther}: ${fmtMoney(calc.insurancePaid + calc.maintenancePaid + calc.mortgagePaid + calc.propertyTaxPaid)} -> ${fmtMoney(calc.otherDed)}`,
    '---',
    `${t.heroLabel}: ${fmtMoney(calc.totalDeductible)}`
  ];
  if (calc.hasCap) {
    lines.push(`${t.claimableLabel}: ${fmtMoney(calc.claimable)}`);
    lines.push(`${t.carryForwardLabel}: ${fmtMoney(calc.carryForward)}`);
  }
  lines.push('', t.disclaimer);
  return lines.join('\n');
}

function csvCell(value) {
  const str = String(value ?? '');
  return /[",\n\r]/.test(str) ? '"' + str.replaceAll('"', '""') + '"' : str;
}

function buildCsvContent() {
  const t = messages[currentLang()];
  const calc = computeT2125(state);
  const unitLabel = t[state.unit === 'sqm' ? 'unitSqm' : 'unitSqft'];
  const rows = [
    [t.printColItem, t.printColRef, t.printColPaid, t.printColPct, t.printColDeductible],
    [t.rentLabel, 'Part 7 - 7G', calc.rentPaid.toFixed(2), (calc.effectivePct * 100).toFixed(2) + '%', calc.rentDed.toFixed(2)],
    [t.utilitiesLabel, 'Part 7 - 7A/7B', calc.utilitiesPaid.toFixed(2), (calc.effectivePct * 100).toFixed(2) + '%', calc.utilitiesDed.toFixed(2)],
    [t.internetLabel, state.internetMode === 'custom' ? 'Line 9220' : 'Part 7 - Other', calc.internetPaid.toFixed(2), (calc.internetPct * 100).toFixed(2) + '%', calc.internetDed.toFixed(2)],
    [t.insuranceLabel, 'Part 7 - 7C', calc.insurancePaid.toFixed(2), (calc.effectivePct * 100).toFixed(2) + '%', calc.insuranceDed.toFixed(2)],
    [t.maintenanceLabel, 'Part 7 - 7D', calc.maintenancePaid.toFixed(2), (calc.effectivePct * 100).toFixed(2) + '%', calc.maintenanceDed.toFixed(2)],
    [t.mortgageInterestLabel, 'Part 7 - 7E', calc.mortgagePaid.toFixed(2), (calc.effectivePct * 100).toFixed(2) + '%', calc.mortgageDed.toFixed(2)],
    [t.propertyTaxLabel, 'Part 7 - 7F', calc.propertyTaxPaid.toFixed(2), (calc.effectivePct * 100).toFixed(2) + '%', calc.propertyTaxDed.toFixed(2)],
    [t.heroLabel, 'Line 9945', '', (calc.effectivePct * 100).toFixed(2) + '%', calc.totalDeductible.toFixed(2)],
    [],
    ['Workspace Area', unitLabel, calc.office, 'Total Home Area', calc.total],
    ['Space Mode', state.spaceMode, 'Hours/Week', calc.hoursCapped, 'Months: ' + calc.monthsCapped]
  ];
  if (calc.hasCap) {
    rows.push([t.netIncomeLabel, 'Line 9945', calc.cap.toFixed(2), t.claimableLabel, calc.claimable.toFixed(2)]);
    rows.push([t.carryForwardLabel, 'Line 9945', '', '', calc.carryForward.toFixed(2)]);
  }
  rows.push([t.disclaimer]);
  return rows.map(r => r.map(csvCell).join(',')).join('\r\n');
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'ca-t2125-home', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  syncControlsFromState();
  renderCalculation();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(langStorageKey, choice);
    else localStorage.removeItem(langStorageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const inputIds = [
  'officeArea', 'totalArea', 'hoursPerWeek', 'months',
  'rent', 'utilities', 'internet', 'internetCustomPct',
  'netIncomeCap', 'insurance', 'maintenance', 'mortgageInterest', 'propertyTax'
];

for (const id of inputIds) {
  el(id).addEventListener('input', () => {
    state[id] = el(id).value;
    saveState();
    renderCalculation();
  });
}

el('unitSqft').onclick = () => { state.unit = 'sqft'; saveState(); syncControlsFromState(); renderCalculation(); };
el('unitSqm').onclick = () => { state.unit = 'sqm'; saveState(); syncControlsFromState(); renderCalculation(); };
el('modeShared').onclick = () => { state.spaceMode = 'shared'; saveState(); syncControlsFromState(); renderCalculation(); };
el('modeDedicated').onclick = () => { state.spaceMode = 'dedicated'; saveState(); syncControlsFromState(); renderCalculation(); };
el('internetSame').onclick = () => { state.internetMode = 'same'; saveState(); syncControlsFromState(); renderCalculation(); };
el('internetCustom').onclick = () => { state.internetMode = 'custom'; saveState(); syncControlsFromState(); renderCalculation(); };

el('loadSample').onclick = () => {
  state = {
    ...DEFAULT_STATE,
    unit: 'sqft',
    officeArea: '150',
    totalArea: '1000',
    spaceMode: 'shared',
    hoursPerWeek: '40',
    months: '12',
    rent: '24000',
    utilities: '2400',
    internet: '960',
    internetMode: 'same',
    internetCustomPct: '50'
  };
  saveState();
  syncControlsFromState();
  renderCalculation();
  showToast(messages[currentLang()].sampleLoadedToast);
};

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const text = buildSummaryText();
  const fallback = el('copyFallback');
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      fallback.hidden = true;
      showToast(t.copiedToast);
      return;
    } catch { /* Fall through to selectable textarea fallback. */ }
  }
  fallback.value = text;
  fallback.hidden = false;
  fallback.focus();
  fallback.select();
  showToast(t.copyFallbackToast, 2600);
};

el('exportCsv').onclick = () => {
  const csv = '\ufeff' + buildCsvContent();
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.download = 't2125-home-office-ca.csv';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(messages[currentLang()].csvExportedToast);
};

el('printSummary').onclick = () => {
  window.print();
};

el('copyShareUrl').onclick = async () => {
  const t = messages[currentLang()];
  const baseUrl = location.protocol === 'file:'
    ? 'https://peterkuo.github.io/ca-t2125-home/'
    : location.origin + location.pathname;
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(baseUrl);
      showToast(t.linkCopiedToast);
      return;
    } catch { /* Ignore clipboard denial on restricted origins. */ }
  }
  showToast(baseUrl, 2600);
};

el('reset').onclick = () => {
  const t = messages[currentLang()];
  undoSnapshot = { ...state };
  state = { ...DEFAULT_STATE };
  el('copyFallback').hidden = true;
  saveState();
  syncControlsFromState();
  renderCalculation();
  el('undoClear').hidden = false;
  clearTimeout(undoTimer);
  undoTimer = setTimeout(() => {
    el('undoClear').hidden = true;
    undoSnapshot = null;
  }, 4500);
  showToast(t.clearedToast);
};

el('undoClear').onclick = () => {
  if (!undoSnapshot) return;
  clearTimeout(undoTimer);
  state = { ...undoSnapshot };
  undoSnapshot = null;
  el('undoClear').hidden = true;
  saveState();
  syncControlsFromState();
  renderCalculation();
  showToast(messages[currentLang()].restoredToast);
};

translate();
