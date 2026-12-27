'use strict';

const el = id => document.getElementById(id);
const storageKey = 'id-ppn-calc.language';
const stateKey = 'id-ppn-calc.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_CONFIG);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_CONFIG);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_CONFIG);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  const clearBtn = el('clearAmount');
  if (clearBtn) clearBtn.setAttribute('aria-label', t.clearAmount);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'id-ppn-calc', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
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

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(summary);
        showToast(t.shareCopied);
        return;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = summary;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? t.shareCopied : t.shareFailed);
    } catch {
      showToast(t.shareFailed);
    }
  };
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = calculatePpn(state);
  state = res.config;

  const isLuxury = state.category === 'luxury';
  const isIncl = state.mode === 'incl';
  const rateText = isLuxury ? '12%' : '11%';

  el('heroLabel').textContent = isIncl ? t.heroLabelIncl : t.heroLabelExcl;
  const pill = el('statusPill');
  pill.dataset.category = state.category;
  pill.textContent = isLuxury ? t.statusLuxury : t.statusGeneral;

  el('heroAmount').textContent = formatIdr(isIncl ? res.base : res.total);
  el('heroSub').textContent = (isIncl ? t.heroSubIncl : t.heroSubExcl)
    .replace('{ppn}', formatIdr(res.ppn))
    .replace('{rate}', rateText);

  el('bdBase').textContent = formatIdr(res.base);
  el('bdDppLabel').textContent = isLuxury ? t.bdDppLuxury : t.bdDppGeneral;
  el('bdDpp').textContent = formatIdr(res.dpp);
  el('bdPpn').textContent = formatIdr(res.ppn);
  el('bdTotal').textContent = formatIdr(res.total);

  const deltaStr = res.alt.ppnDelta >= 0
    ? formatIdr(res.alt.ppnDelta)
    : '−' + formatIdr(Math.abs(res.alt.ppnDelta));
  el('compareText').textContent = (isLuxury ? t.compareToGeneral : t.compareToLuxury)
    .replace('{ppn}', formatIdr(res.alt.ppn))
    .replace('{delta}', deltaStr);

  const amountInput = el('amount');
  if (document.activeElement !== amountInput) {
    amountInput.value = String(state.amount);
  }

  for (const btn of document.querySelectorAll('[data-preset]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.preset) === state.amount));
  }
  for (const btn of document.querySelectorAll('[data-mode]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.mode === state.mode));
  }
  for (const btn of document.querySelectorAll('[data-category]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.category === state.category));
  }
  for (const btn of document.querySelectorAll('[data-rounding]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.rounding === state.rounding));
  }
}

el('amount').oninput = () => {
  const raw = el('amount').value;
  if (raw === '') {
    state = normalizeConfig({ ...state, amount: 0 });
    saveState();
    render();
    return;
  }
  const num = Number(raw);
  if (Number.isFinite(num) && num >= 0) {
    state = normalizeConfig({ ...state, amount: num });
    saveState();
    render();
  }
};

el('amount').onblur = () => {
  el('amount').value = String(state.amount);
};

el('clearAmount').onclick = () => {
  state = normalizeConfig({ ...state, amount: 0 });
  saveState();
  render();
  el('amount').focus();
};

for (const btn of document.querySelectorAll('[data-preset]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, amount: Number(btn.dataset.preset) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-mode]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, mode: btn.dataset.mode });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-category]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, category: btn.dataset.category });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-rounding]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, rounding: btn.dataset.rounding });
    saveState();
    render();
  };
}

el('copySummary').onclick = async () => {
  const t = messages[currentLang()];
  const res = calculatePpn(state);
  const text = t.summaryTemplate
    .replace('{cat}', state.category === 'luxury' ? t.catLuxury : t.catGeneral)
    .replace('{mode}', state.mode === 'incl' ? t.modeIncl : t.modeExcl)
    .replace('{base}', formatIdr(res.base))
    .replace('{dppLabel}', state.category === 'luxury' ? t.bdDppLuxury : t.bdDppGeneral)
    .replace('{dpp}', formatIdr(res.dpp))
    .replace('{ppn}', formatIdr(res.ppn))
    .replace('{total}', formatIdr(res.total));

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(t.copied);
      return;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? t.copied : t.copyFallback);
  } catch {
    showToast(t.copyFallback);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_CONFIG);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();
