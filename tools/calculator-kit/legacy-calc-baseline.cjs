'use strict';

// Indonesia 2025-2026 PPN calculation engine (UU HPP No. 7/2021 & PMK No. 131/2024).
// General goods/services: 12% statutory rate x DPP Nilai Lain (11/12) = effective 11%.
// Luxury goods (PPnBM): 12% statutory rate x full DPP (12/12) = effective 12%.
const STATUTORY_RATE = 0.12;
const MAX_AMOUNT_IDR = 1e15;

const DEFAULT_CONFIG = Object.freeze({
  schemaVersion: 1,
  amount: 1000000,
  mode: 'excl', // 'excl' (Belum PPN) | 'incl' (Sudah Termasuk PPN)
  category: 'general', // 'general' (11% effective) | 'luxury' (12% full PPnBM)
  rounding: 'round' // 'round' (nearest IDR) | 'floor' (Faktur Pajak truncate down)
});

function clampNumber(val, min, max, fallback) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function normalizeConfig(raw = {}) {
  const amount = Math.round(clampNumber(raw.amount, 0, MAX_AMOUNT_IDR, DEFAULT_CONFIG.amount));
  const mode = raw.mode === 'incl' ? 'incl' : 'excl';
  const category = raw.category === 'luxury' ? 'luxury' : 'general';
  const rounding = raw.rounding === 'floor' ? 'floor' : 'round';
  return {
    schemaVersion: 1,
    amount,
    mode,
    category,
    rounding
  };
}

function applyRounding(value, rounding) {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return rounding === 'floor' ? Math.floor(value + 1e-9) : Math.round(value);
}

function computeForCategory(amount, mode, category, rounding) {
  const dppRatio = category === 'luxury' ? 1 : 11 / 12;
  const effectiveRate = STATUTORY_RATE * dppRatio; // 0.11 for general, 0.12 for luxury

  if (amount <= 0) {
    return {
      category,
      statutoryRate: STATUTORY_RATE,
      dppRatio,
      effectiveRate,
      base: 0,
      dpp: 0,
      ppn: 0,
      total: 0
    };
  }

  let base;
  let ppn;
  let total;

  if (mode === 'incl') {
    total = amount;
    // Derive PPN first and subtract from Total so base + ppn === total with zero 1-IDR drift.
    const rawPpn = (total * effectiveRate) / (1 + effectiveRate);
    ppn = applyRounding(rawPpn, rounding);
    base = Math.max(0, total - ppn);
  } else {
    base = amount;
    const rawPpn = base * effectiveRate;
    ppn = applyRounding(rawPpn, rounding);
    total = base + ppn;
  }

  const dpp = applyRounding(base * dppRatio, rounding);

  return {
    category,
    statutoryRate: STATUTORY_RATE,
    dppRatio,
    effectiveRate,
    base,
    dpp,
    ppn,
    total
  };
}

function calculatePpn(rawConfig = {}) {
  const config = normalizeConfig(rawConfig);
  const primary = computeForCategory(config.amount, config.mode, config.category, config.rounding);
  const altCategory = config.category === 'general' ? 'luxury' : 'general';
  const alternate = computeForCategory(config.amount, config.mode, altCategory, config.rounding);

  return {
    config,
    ...primary,
    alt: {
      ...alternate,
      ppnDelta: alternate.ppn - primary.ppn,
      totalDelta: alternate.total - primary.total
    }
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

if (typeof module !== 'undefined') {
  module.exports = {
    STATUTORY_RATE,
    MAX_AMOUNT_IDR,
    DEFAULT_CONFIG,
    normalizeConfig,
    calculatePpn,
    formatNumberDots,
    formatIdr
  };
}
