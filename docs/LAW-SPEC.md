# LAW-SPEC: Indonesia VAT / PPN 12% & PMK 131/2024 DPP 11/12 (`id-ppn-calc`)

## 1. Metadata & Effective Window
- **App Slug**: `id-ppn-calc`
- **Jurisdiction**: Indonesia (ID)
- **Statute / Scheme**: UU HPP No. 7 Tahun 2021 (12% statutory VAT rate) & PMK No. 131 Tahun 2024 (11/12 *DPP Nilai Lain* -> effective 11% for non-luxury goods/services; full 12% for luxury PPnBM goods)
- **Active Law Window**: `2025-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: IDR (Rp); DPP and PPN rounded to nearest integer rupiah.
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Direktorat Jenderal Pajak (DJP) | PMK No. 131 Tahun 2024 — Pengenaan PPN 12% dan DPP Nilai Lain 11/12 (Efektif 11% Non-Mewah) | https://www.pajak.go.id/id/ppn |
| S2 | JDIH Kementerian Keuangan | PMK Nomor 131 Tahun 2024 tentang Perlakuan PPN atas Impor/Penyerahan BKP Mewah dan Non-Mewah | https://jdih.kemenkeu.go.id/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `basePriceIdr` | number | `>= 0` | `100000000` | VAT-exclusive selling price (*Harga Jual / Penggantian*) in IDR. |
| `isLuxuryPpnbm` | boolean | `true` \| `false` | `false` | `false` = standard non-luxury goods/services (DPP = `11/12 × basePrice`, PPN = `12% × DPP` = effective **`11%`**); `true` = luxury BKP subject to PPnBM (full **`12%`**). |

### 3.2 Core Statutory Constants (PMK 131/2024, Effective `2025-01-01`)
1. **Standard Non-Luxury Goods & Services** (S1, S2):
   - Statutory rate: `12%` applied to *DPP Nilai Lain* = **`11/12`** of selling price → exact effective PPN = **`11%`** (`12% × 11/12`).
2. **Luxury Goods Subject to PPnBM** (S1, S2):
   - Statutory rate: full **`12%`** applied to `100%` of selling price.

### 3.3 Exact Calculation Algorithm
```text
dppNilaiLain = isLuxuryPpnbm ? basePriceIdr : round0(basePriceIdr * (11 / 12))
ppnIdr = isLuxuryPpnbm ? round0(basePriceIdr * 0.12) : round0(basePriceIdr * 0.11)
totalInclPpn = basePriceIdr + ppnIdr
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (General Rp 100M -> DPP 11/12 = Rp 91,666,667, PPN = Rp 11,000,000)**: `basePriceIdr=100000000, isLuxuryPpnbm=false, dppNilaiLain=91666667, ppnIdr=11000000, totalInclPpn=111000000` (S1).
2. **Case 2 (Luxury PPnBM Rp 100M -> full 12% = Rp 12,000,000)**: `basePriceIdr=100000000, isLuxuryPpnbm=true, dppNilaiLain=100000000, ppnIdr=12000000, totalInclPpn=112000000` (S1).
3. **Case 3 (General Rp 1,000,000 -> PPN Rp 110,000)**: `basePriceIdr=1000000, isLuxuryPpnbm=false, dppNilaiLain=916667, ppnIdr=110000, totalInclPpn=1110000` (S1).
4. **Case 4 (Luxury Rp 500,000,000 -> PPN Rp 60,000,000)**: `basePriceIdr=500000000, isLuxuryPpnbm=true, dppNilaiLain=500000000, ppnIdr=60000000, totalInclPpn=560000000` (S2).
5. **Case 5 (General Rp 12,000,000 -> exact DPP Rp 11,000,000, PPN Rp 1,320,000)**: `basePriceIdr=12000000, isLuxuryPpnbm=false, dppNilaiLain=11000000, ppnIdr=1320000, totalInclPpn=13320000` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified UU HPP 12% PPN and PMK 131/2024 11/12 DPP Nilai Lain (effective 11% general vs 12% luxury PPnBM) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-auditor-p2t1b3 | `verified-enacted-in-force` | Independent read-only audit vs `calc.js`: 12% statutory rate, 11/12 DPP Nilai Lain (effective 11% general vs 12% luxury), and default rounding all match PMK 131/2024. | S1, S2 |
