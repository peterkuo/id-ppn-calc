# ID PPN 11%/12% VAT Calc (`id-ppn-calc`)

**Live App**: https://peterkuo.github.io/id-ppn-calc/ · **Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable Indonesian Value Added Tax (PPN) calculator (`ID` region only). Designed around Indonesia's **2025–2026 PPN rule** (**UU No. 7/2021 HPP** & **PMK No. 131 Tahun 2024**), splitting Base Selling Price, **DPP Nilai Lain (11/12)**, and **12% PPN** for general non-luxury goods/services (effective **11%**) vs. full **12%** for luxury goods subject to PPnBM.

> **Disclaimer**: For local estimation reference only — not official tax, accounting, or legal advice. Always verify official tax invoices (*Faktur Pajak*) and filings in DJP Coretax or with a licensed tax consultant.

## Features

- **General 11% (DPP Nilai Lain 11/12) vs. Luxury 12% (PPnBM)**: Switch between general goods/services (`12% × 11/12 = 11%` effective) and luxury goods (`12% × 100% = 12%`), with a live side-by-side PPN delta comparison.
- **Inclusive / Exclusive Split**: Calculate **Total Incl. PPN** from a base selling price, or split **Base Price**, **DPP Nilai Lain**, and **PPN** out of a tax-inclusive total.
- **e-Faktur / Coretax Rounding Option (`?`)**: Toggle between standard nearest-Rupiah rounding and Faktur Pajak floor truncation inside Help (`?`).
- **100% Local & Offline**: All inputs and preferences stay in browser `localStorage` on your device. Zero tracking of inputs, zero runtime CDN dependencies.
- **Languages**: Supports Indonesian (`id`) and English (`en`) UI per `(A)`-class region-specific Beta rules (`ID`).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/id-ppn-calc/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
