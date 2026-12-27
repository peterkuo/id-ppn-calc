# id-ppn-calc 接手紀錄

## 專案定位與地區標記
- **產品名稱**：ID PPN 11%/12% VAT Calc（印尼 PPN 增值稅拆算 / `Kalkulator PPN 11% / 12%`）
- **Slug / Repo**：`id-ppn-calc` / `peterkuo/id-ppn-calc`（Public，主分支 `main`）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`ID`**（Indonesia，公開清單 `webApps` 標記 `data-region="ID"`）。
- **語系政策**：依 `webapp-kit/languages.md` 規範，Beta 期產品內文 UI 提供 `id` + `en`（其餘語系回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附印尼地區標示。
- **目前版本**：`v001 · Beta`（`version.js` 為 `v001`，頁首低調顯示 `v001 · Beta by TaiOne`）。

## 預覽編號與離線單檔
- 已執行 `node tools/icons.mjs` 產生圖示（`icons/app-180.png`、`192`、`512`）、`node tools/prepare-preview.mjs` 確認 `v001` 並建置單檔 `offline.html`。
- `offline.html` 為零 CDN 單檔離線包，僅保留 `#moreApps`（`https://peterkuo.github.io/webApps/`）與 `#feedback`（`https://peterkuo.github.io/webApps/feedback/`）精確白名單連結，含完整 MIT License。

## 本機預覽、測試與發布指令
```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```
共用庫品質閘門：
```sh
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs id-ppn-calc --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs id-ppn-calc
```

## GitHub 儲存庫、Pages 與公開目錄狀態
- **目前狀態**：本機獨立 Git（`main` 分支）已完成驗收並乾淨提交；**待 GH 發布員統一建倉、推送、啟用 Pages 與投遞 `directory-queue`**。
- **預期遠端規格**：
  - GitHub Repo：`peterkuo/id-ppn-calc`（Public，`main` 分支）
  - Pages 正式網址：`https://peterkuo.github.io/id-ppn-calc/`（`main` `/` 根目錄部署，HTTPS 強制）
  - `webApps` 公開清單投遞標記：`data-region="ID"`、`Beta` 標籤
- **Local 測試清單**：已透過 `catalog.mjs --add id-ppn-calc "ID PPN 11%/12% VAT Calc"` 登記至 `webapp-kit/catalog.local`。

## 已測項目與結果
- `node tools/icons.mjs`：PASS（產出 180/192/512 PNG 圖示）
- `node tools/prepare-preview.mjs`：PASS（`Preview v001`，同步建置 `offline.html`）
- `node --test tools/verify.mjs`：19/19 PASS（含 `calc.js` 一般貨品 `12% × DPP 11/12 = 11%` vs PPnBM 奢侈品 `12%`、含／未稅拆算、Faktur 捨去／四捨五入、`[id, en]` 語系回退、18 語 `directory-names.json`、雙導流白名單與 SW 一致性）
- `node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs id-ppn-calc --strict`：PASS（0 error(s), 0 warn(s)）
- `node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs id-ppn-calc`（於 `concurrency-gate` 槽位保護下執行）：PASS（5/5 gates）
- 無頭 Edge 深度互動與 Hit-Test（`1280x800` 與 `390x844`、14 個可見控件全數通過 `elementFromPoint`、手機按鈕全數 ≥ 44×44px、`id`/`en` 切換、Reset + Undo、Help `#share` 與 `#moreApps` 檢查、`file://offline.html` 實測）：PASS（0 溢位、0 遮擋、0 錯誤）

## 免責與法規常數依據
- 主畫面結果區與「？」說明頁均明示「僅供本機試算參考，非正式法律／稅務／財務意見」。
- 法規依據：印尼 **UU No. 7/2021 (UU HPP)** 與 **PMK No. 131 Tahun 2024**（2025–2026 年適用：一般商品／服務採 `12% × DPP Nilai Lain (11/12)` = 有效 11%；PPnBM 奢侈品採 `12% × 100% DPP` = 全額 12%）。

## 已知限制與下一步
- 特殊免稅／零稅率項目（如特定戰略物資 PPN Dibebaskan / 出口 0%）未納入單一開關，需依實際稅目認定。
- 待 **GH 發布員**單線建倉、推送 `main`、啟用 Pages 並投遞 `directory-queue`（標註 `data-region="ID"` 與 `Beta`）。
- 日後轉正（移除 `Beta`）前須補齊全 18 語系 UI（若取消豁免）與 5 角色黑盒假人驗貨（Persona QA）。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-27T02:04:34.707Z
- **GitHub 儲存庫**：https://github.com/peterkuo/id-ppn-calc（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/id-ppn-calc/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs id-ppn-calc --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
