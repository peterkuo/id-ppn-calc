'use strict';

const el = id => document.getElementById(id);
const storageKey = STORAGE_KEYS.language;
const stateStore = createStateStorage();
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DERIVED_OUTPUT_IDS = ['heroAmount', 'heroSub', 'bdBase', 'bdDpp', 'bdPpn', 'bdTotal', 'compareText'];

let state = loadState();
let activeDraftError = null; // null | 'empty' | 'negative' | 'decimal' | 'range' | 'invalid'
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
  const loaded = stateStore.load();
  if (loaded && loaded.state) {
    return normalizeConfig(loaded.state);
  }
  return normalizeConfig(DEFAULT_CONFIG);
}

function saveState() {
  const res = stateStore.save(normalizeStateV2(state));
  if (res && res.conflict && res.externalState) {
    state = normalizeConfig(res.externalState);
    render();
    showToast(messages[currentLang()].storageConflict, { durationMs: 2600 });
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

function draftErrorText(reason, t) {
  switch (reason) {
    case 'empty': return t.amountErrorEmpty;
    case 'negative': return t.amountErrorNegative;
    case 'decimal': return t.amountErrorDecimal;
    case 'range': return t.amountErrorRange;
    default: return t.amountErrorInvalid;
  }
}

function renderReviewBanner(t) {
  const banner = el('reviewBanner');
  if (!banner) return;
  const notice = getReviewNotice(new Date());
  if (notice && notice.due) {
    banner.textContent = t.reviewDueBanner
      .replace('{effectiveTo}', LAW_META.effectiveTo)
      .replace('{reviewDue}', LAW_META.reviewDue);
    banner.hidden = false;
  } else {
    banner.textContent = '';
    banner.hidden = true;
  }
}

function render() {
  const code = currentLang();
  const t = messages[code];
  renderReviewBanner(t);

  const amountInput = el('amount');
  const errNote = el('amountDraftError');
  const heroCard = el('heroCard');
  const copyBtn = el('copySummary');
  const pill = el('statusPill');
  const isLuxury = state.category === 'luxury';
  const isIncl = state.mode === 'incl';

  el('heroLabel').textContent = isIncl ? t.heroLabelIncl : t.heroLabelExcl;
  el('bdDppLabel').textContent = isLuxury ? t.bdDppLuxury : t.bdDppGeneral;

  for (const btn of document.querySelectorAll('[data-preset]')) {
    btn.setAttribute('aria-pressed', String(!activeDraftError && Number(btn.dataset.preset) === state.amount));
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

  if (activeDraftError) {
    if (heroCard) heroCard.classList.add('pending-input');
    if (pill) {
      pill.dataset.category = 'pending';
      pill.textContent = t.pendingPill;
    }
    if (typeof CalculatorKit !== 'undefined' && CalculatorKit.retractDerivedOutputs) {
      CalculatorKit.retractDerivedOutputs(DERIVED_OUTPUT_IDS, { placeholder: '—', doc: document });
    } else {
      for (const id of DERIVED_OUTPUT_IDS) {
        const node = el(id);
        if (node) node.textContent = '—';
      }
    }
    el('heroSub').textContent = t.pendingSub;
    if (copyBtn) copyBtn.disabled = true;
    if (amountInput) {
      amountInput.setAttribute('aria-invalid', 'true');
      amountInput.setAttribute('aria-errormessage', 'amountDraftError');
    }
    if (errNote) {
      errNote.textContent = draftErrorText(activeDraftError, t);
      errNote.hidden = false;
    }
    return;
  }

  if (heroCard) heroCard.classList.remove('pending-input');
  if (copyBtn) copyBtn.disabled = false;
  if (amountInput) {
    amountInput.removeAttribute('aria-invalid');
    amountInput.removeAttribute('aria-errormessage');
  }
  if (errNote) {
    errNote.textContent = '';
    errNote.hidden = true;
  }

  const res = calculatePpn(state);
  state = res.config;
  const rateText = isLuxury ? '12%' : '11%';

  pill.dataset.category = state.category;
  pill.textContent = isLuxury ? t.statusLuxury : t.statusGeneral;

  el('heroAmount').textContent = formatIdr(isIncl ? res.base : res.total);
  el('heroSub').textContent = (isIncl ? t.heroSubIncl : t.heroSubExcl)
    .replace('{ppn}', formatIdr(res.ppn))
    .replace('{rate}', rateText);

  el('bdBase').textContent = formatIdr(res.base);
  el('bdDpp').textContent = formatIdr(res.dpp);
  el('bdPpn').textContent = formatIdr(res.ppn);
  el('bdTotal').textContent = formatIdr(res.total);

  const deltaStr = res.alt.ppnDelta >= 0
    ? formatIdr(res.alt.ppnDelta)
    : '−' + formatIdr(Math.abs(res.alt.ppnDelta));
  el('compareText').textContent = (isLuxury ? t.compareToGeneral : t.compareToLuxury)
    .replace('{ppn}', formatIdr(res.alt.ppn))
    .replace('{delta}', deltaStr);

  if (document.activeElement !== amountInput) {
    amountInput.value = String(state.amount);
  }
}

el('amount').oninput = () => {
  const inputEl = el('amount');
  const parsed = parseAmountDraft(inputEl.value, { badInput: Boolean(inputEl.validity?.badInput) });
  if (!parsed.ok) {
    activeDraftError = parsed.reason;
    render();
    return;
  }
  activeDraftError = null;
  state = normalizeConfig({ ...state, amount: parsed.value });
  saveState();
  render();
};

el('amount').onblur = () => {
  if (activeDraftError) return;
  el('amount').value = String(state.amount);
};

el('clearAmount').onclick = () => {
  activeDraftError = null;
  state = normalizeConfig({ ...state, amount: 0 });
  el('amount').value = '0';
  saveState();
  render();
  el('amount').focus();
};

for (const btn of document.querySelectorAll('[data-preset]')) {
  btn.onclick = () => {
    activeDraftError = null;
    state = normalizeConfig({ ...state, amount: Number(btn.dataset.preset) });
    el('amount').value = String(state.amount);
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
  if (activeDraftError) return;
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
  activeDraftError = null;
  state = normalizeConfig(DEFAULT_CONFIG);
  el('amount').value = String(state.amount);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  activeDraftError = null;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  el('amount').value = String(state.amount);
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

window.addEventListener('storage', event => {
  if (event.key === STORAGE_KEYS.stateV2 || event.key === STORAGE_KEYS.stateV1) {
    if (!activeDraftError) {
      const reloaded = stateStore.reloadFromExternal();
      if (reloaded && reloaded.state) {
        state = normalizeConfig(reloaded.state);
        render();
      }
    }
  }
});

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

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined' || typeof document.getElementById !== 'function') return;
  function getFields() {
    var form = (document.querySelector && (document.querySelector('main form') || document.querySelector('form') || document.querySelector('main'))) || document.body;
    if (!form || typeof form.querySelectorAll !== 'function') return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el || !el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    if (typeof location === 'undefined') return;
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        if (typeof el.dispatchEvent === 'function' && typeof Event === 'function') el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = typeof v.closest === 'function' ? v.closest('.kpi, .kpi-card, .metric, div') : null;
      var lblEl = card && typeof card.querySelector === 'function' ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1 && typeof document.querySelectorAll === 'function') {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol || '');
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = (document.documentElement && document.documentElement.lang) || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn || typeof btn.addEventListener !== 'function') return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      try {
        btn.disabled = !!copyBtn.disabled;
        new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
          .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
      } catch (_) {}
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      if (typeof area.focus === 'function') area.focus();
      if (typeof area.select === 'function') area.select();
    }
  }
  try {
    if (document.readyState === 'loading' && typeof document.addEventListener === 'function') {
      document.addEventListener('DOMContentLoaded', initShareResult);
    } else {
      initShareResult();
    }
  } catch (_) {}
})();
