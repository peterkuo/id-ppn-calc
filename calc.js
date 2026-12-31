'use strict';

// Single-engine adapter for Indonesia 2025-2026 PPN (UU HPP No. 7/2021 & PMK No. 131/2024).
// Backed directly by compiled calc-kit.js + calc-descriptor.js (zero duplicate formula logic).
(function (root) {
  const isNode = typeof module !== 'undefined' && module.exports;
  const CK = isNode ? require('./calc-kit.js') : root.CalculatorKit;
  const DESC = isNode ? require('./calc-descriptor.js') : root.CalculatorDescriptor;

  if (!CK || !DESC) {
    throw new Error('id-ppn-calc: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
  }

  const engine = CK.createCalculatorEngine(DESC);

  const LAW_META = Object.freeze({
    region: DESC.LAW_META.region,
    jurisdiction: DESC.LAW_META.jurisdiction,
    taxYear: DESC.LAW_META.taxYear,
    effectiveFrom: DESC.LAW_META.effectiveFrom,
    effectiveTo: DESC.LAW_META.effectiveTo,
    reviewDue: DESC.LAW_META.reviewDue,
    authority: DESC.LAW_META.authority,
    officialUrl: DESC.LAW_META.officialUrl,
    checkedAt: DESC.LAW_META.checkedAt,
    timeZone: DESC.LAW_META.timeZone
  });

  const STORAGE_KEYS = Object.freeze({
    stateV1: 'id-ppn-calc.state.v1',
    stateV2: 'id-ppn-calc.state.v2',
    language: 'id-ppn-calc.language'
  });

  const STATUTORY_RATE = 0.12;
  const MAX_AMOUNT_IDR = 1000000000000000;
  const MAX_AMOUNT_BIGINT = BigInt(MAX_AMOUNT_IDR);
  const DEFAULT_EVAL_DATE = DESC.LAW_META.effectiveFrom || '2025-01-01';

  const DEFAULT_CONFIG = Object.freeze({
    schemaVersion: 1,
    amount: 1000000,
    mode: 'excl', // 'excl' (Belum PPN) | 'incl' (Sudah Termasuk PPN)
    category: 'general', // 'general' (11% effective) | 'luxury' (12% full PPnBM)
    rounding: 'round' // 'round' (HALF_UP nearest IDR) | 'floor' (Faktur Pajak truncate down)
  });

  function clampNumber(val, min, max, fallback) {
    const num = Number(val);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(max, Math.max(min, num));
  }

  function normalizeConfig(raw = {}) {
    const inputObj = raw && typeof raw === 'object' ? raw : {};
    const amount = Math.round(clampNumber(inputObj.amount, 0, MAX_AMOUNT_IDR, DEFAULT_CONFIG.amount));
    const mode = inputObj.mode === 'incl' ? 'incl' : 'excl';
    const category = inputObj.category === 'luxury' ? 'luxury' : 'general';
    const rounding = inputObj.rounding === 'floor' ? 'floor' : 'round';
    return {
      schemaVersion: 1,
      amount,
      mode,
      category,
      rounding
    };
  }

  function normalizeStateV2(raw = {}) {
    const base = normalizeConfig(raw);
    return {
      schemaVersion: 2,
      amount: String(base.amount),
      mode: base.mode,
      category: base.category,
      rounding: base.rounding
    };
  }

  function parseAmountDraft(raw, { badInput = false } = {}) {
    if (badInput) {
      return { ok: false, reason: 'invalid', value: null };
    }
    const str = raw === undefined || raw === null ? '' : String(raw);
    const trimmed = str.trim();
    if (trimmed === '') {
      return { ok: false, reason: 'empty', value: null };
    }
    if (/^[-\uFF0D\u2212]/.test(trimmed)) {
      return { ok: false, reason: 'negative', value: null };
    }
    const parsed = CK.parseStrictInputNumber(trimmed, {
      digits: 0,
      decimal: '.',
      group: ',',
      allowGrouping: true,
      signed: false,
      min: 0n,
      max: MAX_AMOUNT_BIGINT
    });
    if (parsed.status === 'ok') {
      return { ok: true, reason: null, value: CK.toSafeIntegerOrThrow(parsed.value) };
    }
    if (parsed.reason === 'fractional-not-allowed') {
      return { ok: false, reason: 'decimal', value: null };
    }
    if (parsed.status === 'outOfRange') {
      return { ok: false, reason: 'range', value: null };
    }
    return { ok: false, reason: 'invalid', value: null };
  }

  function isValidStateV2(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
    if (raw.schemaVersion !== 2) return false;
    if (!['excl', 'incl'].includes(raw.mode)) return false;
    if (!['general', 'luxury'].includes(raw.category)) return false;
    if (!['round', 'floor'].includes(raw.rounding)) return false;
    if (typeof raw.amount !== 'string') return false;
    const amt = parseAmountDraft(raw.amount);
    return amt.ok;
  }

  function transformV1ToV2(v1) {
    if (!v1 || typeof v1 !== 'object' || Array.isArray(v1)) {
      throw new Error('Invalid v1 state');
    }
    const norm = normalizeConfig(v1);
    return {
      schemaVersion: 2,
      amount: String(norm.amount),
      mode: norm.mode,
      category: norm.category,
      rounding: norm.rounding
    };
  }

  function projectV2ToV1(v2) {
    if (!isValidStateV2(v2)) return { lossless: false, v1State: null };
    return {
      lossless: true,
      v1State: {
        schemaVersion: 1,
        amount: Number(v2.amount),
        mode: v2.mode,
        category: v2.category,
        rounding: v2.rounding
      }
    };
  }

  function createStateStorage(adapter) {
    return CK.createRevisionSafeStorage({
      appId: DESC.id,
      legacyKey: STORAGE_KEYS.stateV1,
      v2Key: STORAGE_KEYS.stateV2,
      targetSchemaVersion: 2,
      defaultState: normalizeStateV2(DEFAULT_CONFIG),
      validateV2: isValidStateV2,
      transformV1ToV2,
      projectV2ToV1,
      adapter: adapter || CK.createBrowserStorageAdapter()
    });
  }

  function getReviewNotice(now = new Date()) {
    return CK.checkLawReviewDue(LAW_META, now);
  }

  function toNum(v) {
    return typeof v === 'bigint' ? CK.toSafeIntegerOrThrow(v) : Number(v);
  }

  function calculatePpn(rawConfig = {}, options = {}) {
    const config = normalizeConfig(rawConfig);
    const evalDate = options.evaluationDate !== undefined ? options.evaluationDate : DEFAULT_EVAL_DATE;
    const res = engine.evaluate(
      {
        amount: String(config.amount),
        mode: config.mode,
        category: config.category,
        rounding: config.rounding
      },
      { evaluationDate: evalDate, now: options.now || new Date() }
    );

    if (!res.actionsAllowed || !res.snapshot) {
      const err = new Error(`PPN evaluation retracted: ${res.reason || res.status}`);
      err.code = res.reason || res.status;
      err.errorField = res.errorField;
      throw err;
    }

    const out = res.snapshot.outputs;
    const isLuxury = config.category === 'luxury';
    const altCategory = isLuxury ? 'general' : 'luxury';

    return {
      config,
      category: config.category,
      statutoryRate: STATUTORY_RATE,
      dppRatio: isLuxury ? 1 : 11 / 12,
      effectiveRate: isLuxury ? 0.12 : 0.11,
      base: toNum(out.base),
      dpp: toNum(out.dpp),
      ppn: toNum(out.ppn),
      total: toNum(out.total),
      alt: {
        category: altCategory,
        statutoryRate: STATUTORY_RATE,
        dppRatio: isLuxury ? 11 / 12 : 1,
        effectiveRate: isLuxury ? 0.11 : 0.12,
        base: toNum(out.altBase),
        dpp: toNum(out.altDpp),
        ppn: toNum(out.altPpn),
        total: toNum(out.altTotal),
        ppnDelta: toNum(out.altPpnDelta),
        totalDelta: toNum(out.altTotalDelta)
      },
      ruleSetId: res.snapshot.ruleSetId,
      evaluationDate: res.snapshot.evaluationDate,
      reviewNotice: res.snapshot.reviewNotice
    };
  }

  function formatNumberDots(amount) {
    const n = Math.round(Number(amount) || 0);
    const sign = n < 0 ? '−' : '';
    const abs = Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return sign + abs;
  }

  function formatIdr(amount) {
    const n = Math.round(Number(amount) || 0);
    const sign = n < 0 ? '−' : '';
    const abs = Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return sign + 'Rp ' + abs;
  }

  const api = {
    LAW_META,
    STORAGE_KEYS,
    STATUTORY_RATE,
    MAX_AMOUNT_IDR,
    DEFAULT_EVAL_DATE,
    DEFAULT_CONFIG,
    normalizeConfig,
    normalizeStateV2,
    parseAmountDraft,
    isValidStateV2,
    transformV1ToV2,
    projectV2ToV1,
    createStateStorage,
    getReviewNotice,
    calculatePpn,
    formatNumberDots,
    formatIdr
  };

  if (isNode) {
    module.exports = api;
  } else {
    Object.assign(root, api);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
