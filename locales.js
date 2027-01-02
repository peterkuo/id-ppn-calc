'use strict';

// (A)-class Indonesia-specific app: UI supports Indonesian (id) + English (en).
// Unsupported primary browser languages fall back to English per webapp-kit/languages.md.
const messages = {
  "en": {
    "name": "English",
    "appTitle": "ID PPN 11%/12% VAT Calc",
    "regionBadge": "ID Only",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help & Rules",
    "close": "Close",
    "share": "Share",
    "shareCopied": "Link copied.",
    "shareFailed": "Unable to share or copy the link.",
    "heroLabelExcl": "Total Incl. PPN",
    "heroLabelIncl": "Base Price Excl. PPN",
    "heroSubExcl": "+ PPN {ppn} ({rate} effective)",
    "heroSubIncl": "Includes PPN {ppn} ({rate} effective)",
    "statusGeneral": "General · Effective 11%",
    "statusLuxury": "Luxury (PPnBM) · Full 12%",
    "bdBase": "Selling Price (Base 100%)",
    "bdDppGeneral": "DPP Nilai Lain (11/12)",
    "bdDppLuxury": "Full DPP (12/12)",
    "bdPpn": "PPN (12% × DPP)",
    "bdTotal": "Grand Total (Incl. PPN)",
    "compareToLuxury": "If Luxury (12%): PPN {ppn} (+{delta})",
    "compareToGeneral": "If General (11%): PPN {ppn} ({delta})",
    "amountLabel": "Amount (IDR / Rp)",
    "clearAmount": "Clear amount to zero",
    "preset100k": "100k",
    "preset500k": "500k",
    "preset1m": "1M",
    "preset10m": "10M",
    "modeLabel": "Calculation mode",
    "modeExcl": "Excl. VAT (+ PPN)",
    "modeExclSub": "Base → Add PPN",
    "modeIncl": "Incl. VAT (Split)",
    "modeInclSub": "Total → Extract Base & PPN",
    "categoryLabel": "Goods / Service category (PMK 131/2024)",
    "catGeneral": "General Goods & Services",
    "catGeneralSub": "12% × DPP 11/12 = Effective 11%",
    "catLuxury": "Luxury Goods (PPnBM)",
    "catLuxurySub": "12% × Full DPP 100% = 12%",
    "copySummary": "Copy Faktur breakdown",
    "reset": "Reset",
    "copied": "Faktur breakdown copied.",
    "copyFallback": "Copy failed. Please select and copy from screen.",
    "resetDone": "Inputs reset.",
    "undo": "Undo",
    "disclaimerShort": "Local estimate only (Indonesia 2025–2026 PPN, PMK 131/2024). Not official tax, accounting, or legal advice.",
    "roundingHeading": "Rupiah Rounding (e-Faktur / Coretax)",
    "roundStandard": "Nearest Rupiah (Standard Round)",
    "roundFloor": "Truncate Down (Faktur Pajak Floor)",
    "roundingNote": "Per Indonesian tax administration practice, Faktur Pajak totals often truncate decimal Rupiah down, whereas retail POS systems round to the nearest Rupiah.",
    "regionHeading": "Applicable Region & Official Basis (ID)",
    "regionNotice": "Built strictly for Indonesian Value Added Tax (PPN) under UU HPP No. 7/2021 and PMK No. 131 Tahun 2024 (effective 2025–2026). General non-luxury goods/services use DPP Nilai Lain (11/12 × Base) taxed at 12% (effective 11%), while PPnBM luxury goods use 100% DPP taxed at 12%. For local estimation reference only — confirm official filings in Coretax / DJP or with a licensed tax consultant.",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "The HTML file never updates itself, even online. Download it again for a newer version.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "moreApps": "More apps by TaiOne ↗",
    "moreAppsAria": "More apps by TaiOne (opens in a new tab)",
    "feedback": "Report issue / suggestion / wish",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online.",
    "summaryTemplate": "ID PPN Calculation ({cat} · {mode})\nSelling Price (Base): {base}\n{dppLabel}: {dpp}\nPPN (12% × DPP): {ppn}\nTotal Incl. PPN: {total}",
    "reviewDueBanner": "2025–2026 PPN constants (verified through {effectiveTo}; review due {reviewDue}). Calculator stays open — confirm current rates in DJP / Coretax.",
    "pendingPill": "Paused · Check amount",
    "pendingSub": "Enter a valid amount to update calculation.",
    "amountErrorEmpty": "Enter an amount (0 or higher) to calculate.",
    "amountErrorNegative": "Amount cannot be negative. Enter 0 or higher.",
    "amountErrorDecimal": "Enter a whole Rupiah amount without decimals.",
    "amountErrorRange": "Amount must be between 0 and 1.000.000.000.000.000.",
    "amountErrorInvalid": "Enter a valid whole Rupiah amount.",
    "storageConflict": "Another tab updated the saved settings. Reloaded latest state."
  },
  "id": {
    "name": "Bahasa Indonesia",
    "appTitle": "Kalkulator PPN 11% / 12%",
    "regionBadge": "Khusus ID",
    "language": "Bahasa",
    "auto": "Otomatis",
    "help": "Bantuan & Aturan",
    "close": "Tutup",
    "share": "Bagikan",
    "shareCopied": "Tautan disalin.",
    "shareFailed": "Tidak dapat membagikan atau menyalin tautan.",
    "heroLabelExcl": "Total Termasuk PPN",
    "heroLabelIncl": "Harga Jual / Dasar (Belum PPN)",
    "heroSubExcl": "+ PPN {ppn} (tarif efektif {rate})",
    "heroSubIncl": "Termasuk PPN {ppn} (tarif efektif {rate})",
    "statusGeneral": "Umum · Efektif 11%",
    "statusLuxury": "Barang Mewah (PPnBM) · 12%",
    "bdBase": "Harga Jual / Dasar (100%)",
    "bdDppGeneral": "DPP Nilai Lain (11/12)",
    "bdDppLuxury": "DPP Penuh (12/12)",
    "bdPpn": "PPN (12% × DPP)",
    "bdTotal": "Total Tagihan",
    "compareToLuxury": "Jika Mewah (12%): PPN {ppn} (+{delta})",
    "compareToGeneral": "Jika Umum (11%): PPN {ppn} ({delta})",
    "amountLabel": "Nominal (IDR / Rp)",
    "clearAmount": "Kosongkan nominal menjadi nol",
    "preset100k": "100 rb",
    "preset500k": "500 rb",
    "preset1m": "1 jt",
    "preset10m": "10 jt",
    "modeLabel": "Mode perhitungan",
    "modeExcl": "Belum PPN (+ PPN)",
    "modeExclSub": "Harga Dasar → Tambah PPN",
    "modeIncl": "Sudah Termasuk PPN (Pisah)",
    "modeInclSub": "Total → Pisah Dasar & PPN",
    "categoryLabel": "Jenis Barang / Jasa (PMK 131/2024)",
    "catGeneral": "Barang / Jasa Umum (Non-Mewah)",
    "catGeneralSub": "12% × DPP 11/12 = Efektif 11%",
    "catLuxury": "Barang Mewah (PPnBM)",
    "catLuxurySub": "12% × DPP Penuh 100% = 12%",
    "copySummary": "Salin rincian Faktur",
    "reset": "Reset",
    "copied": "Rincian Faktur disalin ke papan klip.",
    "copyFallback": "Gagal menyalin. Silakan pilih dan salin teks dari layar.",
    "resetDone": "Nominal dan pengaturan dikembalikan.",
    "undo": "Urungkan",
    "disclaimerShort": "Hanya simulasi lokal (PPN Indonesia 2025–2026, PMK 131/2024). Bukan nasihat pajak, akuntansi, atau hukum resmi.",
    "roundingHeading": "Pembulatan Rupiah (e-Faktur / Coretax)",
    "roundStandard": "Pembulatan Terdekat (Standar)",
    "roundFloor": "Pembulatan ke Bawah (Faktur Pajak)",
    "roundingNote": "Dalam praktik administrasi Faktur Pajak di Indonesia, nilai Rupiah desimal sering dibulatkan ke bawah, sedangkan kasir ritel umumnya membulatkan ke Rupiah terdekat.",
    "regionHeading": "Wilayah Berlaku & Dasar Hukum (ID)",
    "regionNotice": "Dirancang khusus untuk PPN Indonesia sesuai UU HPP No. 7/2021 dan PMK No. 131 Tahun 2024 (berlaku 2025–2026). Barang/jasa umum non-mewah memakai DPP Nilai Lain (11/12 × Harga Jual) dikali 12% (efektif 11%), sedangkan barang mewah PPnBM memakai DPP 100% dikali 12%. Hanya sebagai referensi simulasi lokal — pastikan pelaporan resmi melalui Coretax DJP atau konsultan pajak berizin.",
    "pastTitle": "Riwayat versi",
    "pastCurrent": "Versi saat ini",
    "pastHint": "Buka versi tetap di tab baru dengan pengaturan terpisah atau unduh file HTML. Versi saat ini tidak berubah.",
    "openPast": "Buka",
    "savePast": "Unduh",
    "pastAll": "Tampilkan semua versi",
    "pastLoading": "Memuat…",
    "pastEmpty": "Belum ada versi sebelumnya.",
    "pastUnavailable": "Periksa koneksi internet dan buka kembali riwayat versi.",
    "installApple": "Di Safari, ketuk Bagikan → Tambah ke Layar Utama → Tambah.",
    "installAndroid": "Di Chrome, buka menu ⋮, pilih Instal atau Tambahkan ke layar utama, lalu ikuti petunjuknya.",
    "download": "Unduh HTML untuk penggunaan offline",
    "browserUpdates": "Browser memeriksa pembaruan setiap kali dibuka.",
    "updates": "Untuk memperbarui aplikasi terinstal, pilih “Periksa dan instal pembaruan”. Versi baru berlaku saat aplikasi dibuka kembali.",
    "downloadHelp": "Simpan versi saat ini sebagai HTML luring. Unduhan tidak memperbarui aplikasi terinstal. Unduh kembali setelah memperbarui aplikasi.",
    "fixedVersion": "File HTML tidak diperbarui otomatis meskipun terhubung ke internet. Unduh lagi untuk mendapatkan versi yang lebih baru.",
    "author": "TaiOne terdengar seperti Taiwan. Jika Anda menyukai alat-alat kecil ini, semoga Anda juga makin menyukai Taiwan.",
    "moreApps": "Aplikasi TaiOne lainnya ↗",
    "moreAppsAria": "Aplikasi TaiOne lainnya (terbuka di tab baru)",
    "feedback": "Laporkan masalah / saran / ide aplikasi",
    "checkUpdate": "Periksa dan instal pembaruan",
    "checking": "Memeriksa…",
    "latest": "Versi sudah terbaru.",
    "updated": "Pembaruan akan diterapkan saat aplikasi dibuka kembali.",
    "updateFailed": "Pembaruan gagal. Periksa koneksi dan coba lagi.",
    "summaryTemplate": "Simulasi PPN Indonesia ({cat} · {mode})\nHarga Jual (Dasar): {base}\n{dppLabel}: {dpp}\nPPN (12% × DPP): {ppn}\nTotal Termasuk PPN: {total}",
    "reviewDueBanner": "Konstanta PPN 2025–2026 (diverifikasi hingga {effectiveTo}; jadwal tinjau {reviewDue}). Kalkulator tetap terbuka — pastikan tarif terbaru di DJP / Coretax.",
    "pendingPill": "Dijeda · Periksa nominal",
    "pendingSub": "Masukkan nominal yang valid untuk menghitung ulang.",
    "amountErrorEmpty": "Masukkan nominal (0 atau lebih) untuk menghitung.",
    "amountErrorNegative": "Nominal tidak boleh negatif. Masukkan 0 atau lebih.",
    "amountErrorDecimal": "Masukkan nominal Rupiah bulat tanpa desimal.",
    "amountErrorRange": "Nominal harus antara 0 dan 1.000.000.000.000.000.",
    "amountErrorInvalid": "Masukkan nominal Rupiah bulat yang valid.",
    "storageConflict": "Tab lain memperbarui pengaturan tersimpan. Status terbaru dimuat."
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const [base] = String(tag).toLowerCase().replaceAll('_', '-').split('-');
  if (Object.hasOwn(messages, base)) return base;
}

function detectLanguage(preferences, language) {
  const primary = preferences?.[0] || language;
  return matchLanguage(primary) || 'en';
}


/* taione-share-result-i18n */
;(function(){
  var _sr = {"en":{"shareResult":"Share Result","shareCopied":"Result & link copied"},"zh-TW":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-HK":{"shareResult":"分享結果","shareCopied":"已複製試算結果與連結"},"zh-CN":{"shareResult":"分享结果","shareCopied":"已复制试算结果与链接"},"ja":{"shareResult":"結果を共有","shareCopied":"試算結果とリンクをコピーしました"},"ko":{"shareResult":"결과 공유","shareCopied":"계산 결과와 링크를 복사했습니다"},"de":{"shareResult":"Ergebnis teilen","shareCopied":"Ergebnis & Link kopiert"},"fr":{"shareResult":"Partager le résultat","shareCopied":"Résultat et lien copiés"},"es":{"shareResult":"Compartir resultado","shareCopied":"Resultado y enlace copiados"},"pt":{"shareResult":"Compartilhar resultado","shareCopied":"Resultado e link copiados"},"it":{"shareResult":"Condividi risultato","shareCopied":"Risultato e link copiati"},"nl":{"shareResult":"Resultaat delen","shareCopied":"Resultaat en link gekopieerd"},"sv":{"shareResult":"Dela resultat","shareCopied":"Resultat och länk kopierade"},"da":{"shareResult":"Del resultat","shareCopied":"Resultat og link kopieret"},"nb":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"no":{"shareResult":"Del resultat","shareCopied":"Resultat og lenke kopiert"},"pl":{"shareResult":"Udostępnij wynik","shareCopied":"Skopiowano wynik i link"},"ar":{"shareResult":"مشاركة النتيجة","shareCopied":"تم نسخ النتيجة والرابط"},"hi":{"shareResult":"परिणाम साझा करें","shareCopied":"परिणाम और लिंक कॉपी किए गए"},"id":{"shareResult":"Bagikan Hasil","shareCopied":"Hasil & tautan disalin"},"ms":{"shareResult":"Kongsi Hasil","shareCopied":"Hasil & pautan disalin"},"th":{"shareResult":"แชร์ผลลัพธ์","shareCopied":"คัดลอกผลลัพธ์และลิงก์แล้ว"},"vi":{"shareResult":"Chia sẻ kết quả","shareCopied":"Đã sao chép kết quả và liên kết"},"fil":{"shareResult":"Ibahagi ang Resulta","shareCopied":"Nakopya ang resulta at link"},"ru":{"shareResult":"Поделиться","shareCopied":"Результат и ссылка скопированы"},"tr":{"shareResult":"Sonucu Paylaş","shareCopied":"Sonuç ve bağlantı kopyalandı"},"bn":{"shareResult":"ফলাফল শেয়ার করুন","shareCopied":"ফলাফল ও লিঙ্ক কপি হয়েছে"}};
  if (typeof messages === 'object' && messages) {
    for (var _k in messages) {
      if (!Object.prototype.hasOwnProperty.call(messages, _k)) continue;
      var _t = _sr[_k] || _sr[_k.split('-')[0]] || _sr.en;
      var _o = messages[_k];
      if (!_o || typeof _o !== 'object') continue;
      var _add = {};
      if (!_o.shareResult) _add.shareResult = _t.shareResult;
      if (!_o.shareCopied) _add.shareCopied = _t.shareCopied;
      if (Object.keys(_add).length) {
        if (Object.isExtensible(_o)) Object.assign(_o, _add);
        else if (Object.isExtensible(messages)) messages[_k] = Object.freeze(Object.assign({}, _o, _add));
      }
    }
  }
})();
if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
