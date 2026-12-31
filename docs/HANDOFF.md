# id-ppn-calc 接手紀錄

## 專案定位與地區標記
- **產品名稱**：ID PPN 11%/12% VAT Calc（印尼 PPN 增值稅拆算 / `Kalkulator PPN 11% / 12%`）
- **Slug / Repo**：`id-ppn-calc` / `peterkuo/id-ppn-calc`（Public，主分支 `main`）
- **地區分類**：**(A) 類硬法規／硬格式地區限定 App**，ISO 3166-1 alpha-2 地區代碼：**`ID`**（Indonesia，公開清單 `webApps` 標記 `data-region="ID"`）。
- **語系政策**：依 `webapp-kit/languages.md` 規範，Beta 期產品內文 UI 提供 `id` + `en`（其餘語系回退 `en`）；`tools/directory-names.json` 已填齊全 18 語系簡短名稱並附印尼地區標示。
- **目前版本**：`v003 · Beta`（`version.js` 為 `v003`，頁首低調顯示 `v003 · Beta by TaiOne`）。
- **計算引擎**：A 軌 **`calculator-kit` v1.1.0**（UI runtime `1.2.0` / compiler `1.1.0`）單一核心同位取代完成，描述檔 `tools/calculator-kit/descriptor.json`、獨立 Oracle `tools/oracles/index.json`、鎖檔 `tools/calculator-kit/calculator-kit.lock.json`、離線可用 `calc-kit.js` / `calc-descriptor.js`。

## Parity Matrix（零功能閹割核對）
| ID | 原有能力 / 賣點 | 處置 | 驗證證據 |
|---|---|---|---|
| ID-01 | 一般商品／服務 `12% × DPP Nilai Lain (11/12)` = 有效 `11%`（含／未稅） | `preserved` | 三方對拍 2,512 組 + `LAW-SPEC.md` 5 筆 + 12 筆獨立 Oracle |
| ID-02 | 奢侈品 PPnBM `12% × DPP Penuh (12/12)` = 全額 `12%`（含／未稅） | `preserved` | 三方對拍 2,512 組 + Oracle |
| ID-03 | 含稅拆算零 1 Rp 尾差（`base + ppn === total`） | `preserved` | 10,048 次不變量檢查 0 失敗 |
| ID-04 | 「？」內四捨五入（`HALF_UP`）vs Faktur Pajak 無條件捨去（`FLOOR`）切換 | `preserved` | Oracle + 突變測試 `M2` 攔截 |
| ID-05 | 修復舊版浮點缺陷：`0.12 * (11 / 12) = 0.10999999999999999` 導致 `excl+general+round` 的 `50+100k` 少 1 Rp，及 `Rp 500.000.000` `excl+general+floor` 得 `54.999.999`（正解 `55.000.000`） | `corrected` | 三方對拍抓出並修復 **267 筆**舊版浮點誤差（`legacyBugsFixed=267`, `regressions=0`） |
| ID-06 | 即時對照一般 / 奢侈品 PPN 差額 | `preserved` | 描述檔 `alt*` 節點與雙端截圖 |
| ID-07 | `ID-PPN-CALC-P2-001` 負值／空值／小數／超界離焦保留草稿、撤回衍生結果為 `—`（零版面跳動）、禁用複製、雙語 `role="alert"`、改正／重設／清除／預設鍵自動恢復 | `improved` | `parseStrictInputNumber` + Chrome 雙端實測截圖 |
| ID-08 | `id-ppn-calc.state.v1` + `id-ppn-calc.language` 無損遷移至 `state.v2` 並雙向鏡像回寫 | `improved` | `createRevisionSafeStorage` 雙向回退演練 PASS + `corrupt-v2-preserved` |
| ID-09 | `LAW_META` 齊備與 `reviewDue`（`2027-01-01`，未擅自順延）跨期提醒黃條 | `improved` | `stability-lint --strict` 0 error / 0 warn |
| ID-10 | 桌機 `1280×800` 雙欄一屏（`scrollH=800` 零捲軸）、手機 `390×844` 44px 單行頁首、語言選單收進「？」頂端、`#share` / `#moreApps` 歸位、`offline.html` 單檔、SW 雙快取隔離、`history/v001.html` 封存不動 | `preserved` / `improved` | `verify.mjs` 20/20 + `stability-smoke` 8/8 + 雙端截圖 |
| ID-11 | 保留既有 UI 預設 `amount: 1000000`（`LAW-SPEC.md` Case 1 之 `100000000` 已納入 Oracle 與 `presets`） | `preserved` | `descriptor.json` / `oracles/index.json` |

## 驗收紀錄（v003 A 軌換代）
- **R0 雙核閘門**：`node tools/check-law-spec.mjs id-ppn-calc --require-r0-verified` → PASS（`R0-VERIFIED`, 2 valid log rows, 5 spot checks, 0 errors/warnings）
- **三方對拍（2,512 組，舊版 `legacy-calc-baseline.cjs` × `calculator-kit` × 獨立 BigInt Oracle）**：
  - `passed: true` / `oracleVerifiedCount: 2512` / `matched: 2245` / `legacyBugsFixed: 267` / `regressions: 0` / `bothWrong: 0` / `unresolved: 0` / `invariantChecked: 10048`（0 失敗）
- **8 類雙向突變測試**：8/8 攔截（`M1` 稅率 11→12、`M2` FLOOR→HALF_UP、`M3` 負數放行、`M4` 2027 套舊表、`M5` 缺 Oracle、`M6` DAG 循環、`M7` 缺 R230 探針、`M8` 私密金額外洩分享欄）
- **資料遷移與回退演練**：`v1 -> v2 -> 編輯 -> 回退 v1 -> v1 編輯 -> 再升 v2` PASS；損毀 `v2` 回報 `corrupt-v2-preserved` 不覆蓋原資料
- **`node tools/prepare-preview.mjs`**：PASS（`Preview v003`，重建 `offline.html`）
- **`node --test tools/verify.mjs`**：20/20 PASS
- **`node tools/verify-calc-app.mjs id-ppn-calc --require-law-spec --smoke`**：PASS（12 Oracle、6 R230 checks、`stability-lint --strict` **0 error / 0 warn**、`stability-smoke` **8/8 gates**）
- **Chrome 無頭雙端截圖自評（評審團 2.1）**：**95 / 100**（0 P0 / 0 P1）
  - 桌機 `1280×800`：header `44px`、雙欄一屏 `scrollH=800` 零捲軸、零溢位、R203 最短路徑
  - 手機 `390×844`：header `44px`、零溢位、最小按鈕 `44×44px`、印尼語 `id` 切換與「？」彈窗清晰
  - `file://offline.html`：`50 -> Rp 56 (PPN Rp 6, DPP Rp 46)` 零錯誤運作

## 本機預覽、測試與發布指令
```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node C:\projects\webApp\webapp-kit\tools\verify-calc-app.mjs id-ppn-calc --require-law-spec --smoke
node C:\projects\webApp\webapp-kit\tools\stability-lint.mjs id-ppn-calc --strict
node C:\projects\webApp\webapp-kit\tools\stability-smoke.mjs id-ppn-calc
```

## GitHub 儲存庫與待辦提醒
- **GitHub 儲存庫**：https://github.com/peterkuo/id-ppn-calc（Public，分支 `main`）
- **Pages 正式網址**：https://peterkuo.github.io/id-ppn-calc/
- **年度法規覆核提醒（重要）**：`LAW_META.effectiveTo` 為 `2026-12-31`、`reviewDue` 為 `2027-01-01`（換代不自動順延）。自 `2027-01-02` 起系統將自動顯示低調提醒黃條並維持開放試算；請於後續獨立查核印尼 2027 年 DJP / Coretax 最新 PMK 規定後再新增 `2027` `ruleSet`。
- **工作區備註**：`webapp-kit/tools/regional-inventory.json` 依本任務單案隔離原則未代改，由主控批次統一刷新。
- **已知歷史紀錄**：`v001`（2026-12-27 首發）、`v002`（R105/R154 CSS 防護）、`v003`（本次 A 軌 `calculator-kit` 同位取代 + 舊版浮點修復 + `ID-PPN-CALC-P2-001` 撤回防護 + 桌機雙欄一屏）。
