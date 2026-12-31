# id-ppn-calc 專案知識庫

> 最後壓縮日期：2027-01-01
> 本檔為 `id-ppn-calc` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓印尼商家、會計人員、自由工作者與消費者，1 秒拆算印尼 2025–2026 新制 PPN（12% 法定稅率 × `DPP Nilai Lain` 11/12 = 有效 11% 一般貨品，對比 12% 全額 PPnBM 奢侈品），並在開立 e-Faktur / Coretax 發票時直接拿到精確的 `Harga Jual`、`DPP Nilai Lain` 與 `PPN`。

### 🏛️ 不可動憲法原則
- **(A) 類硬地區限定 (`ID`)**：僅針對印尼（Indonesia / `ID`）PPN 稅制設計，公開清單標記 `data-region="ID"`。
- **語系規則**：Beta 期產品內文 UI 維護 `id`（印尼文）＋ `en`（英文），其餘語言依規範回退 `en`；公開清單 `tools/directory-names.json` 維持全 18 語系。
- **100% 本機試算＋明確免責**：所有金額與設定只存本機 `localStorage`，零上傳、零外部 CDN，並在結果區與「？」頁面明示「僅供本機試算參考，非正式法律／稅務／財務意見」及 2025–2026 官方常數來源。
- **雙導流按鈕（R053）**：`#moreApps` 只放「？」彈窗底部；純個人即時計算工具將 `#share` 放「？」彈窗頂端，守住主頁極簡。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-27`：「Indonesia 2025 PPN rule: 12% x DPP Nilai Lain (11/12) = effective 11% for general goods vs full 12% for luxury goods (PPnBM), inclusive/exclusive split」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-27`｜2025 印尼 PPN 雙軌制與 Coretax 痛點｜印尼自 2025 年 1 月 1 日起依 PMK No. 131/2024 正式將法定 PPN 稅率調為 12%，但一般非奢侈品改以「其他計稅基礎（DPP Nilai Lain）」= `11/12 × 售價` 課徵 12%，使實際有效稅率維持 **11%**；僅受 PPnBM 規範的奢侈品採 100% DPP 課徵 **12%**。開發票時 Coretax 欄位必須填入 `DPP Nilai Lain (11/12)`，單純乘 11% 會少一個給會計核對的中間值。｜因此在 4 格明細中直接將 `DPP Nilai Lain (11/12)` / `DPP Penuh (12/12)` 作為獨立欄位呈現，並提供「？」內「四捨五入 vs 無條件捨去（Faktur Pajak Floor）」切換。
- `2026-12-27`｜含稅反推零誤差原則｜在「含稅總額反推（Incl. VAT）」模式下，先依有效稅率反推 `PPN` 並進位／捨去取整，再用 `Base = Total - PPN` 得出未稅售價，確保任何情況下 `Base + PPN === Total` 不出現 1 印尼盾尾差。

## ⭐ 第三層：核心決策與踩坑解法

### 關鍵決策
- `2026-12-27`｜金額格式採手動正規表達式千分位（`.` 分隔）｜印尼盾慣用點號分隔千分位（如 `Rp 1.110.000`），採不依賴系統 ICU locale 的純字串千分位函式 `formatIdr()`，確保 Node、各瀏覽器與離線單檔輸出完全一致。
- `2026-12-27`｜僅使用標準 `localStorage.getItem/setItem/removeItem`｜配合 `tools/history.mjs` 的離線歸檔安全檢查，禁止 `localStorage.clear()` 或 `Object.keys(localStorage)`。
- `2027-01-01`｜A 軌 `calculator-kit` 同位取代與舊版浮點缺陷修復｜改由 `tools/calculator-kit/descriptor.json` 編譯產出 `calc-kit.js`、`calc-descriptor.js` 與精確 BigInt 引擎，`calc.js` 退化為薄轉接層。三方對拍抓出舊版 JS 浮點誤差：`0.12 * (11 / 12) = 0.10999999999999999` 導致 `excl + general + round` 於 `50 + 100k` 少 1 Rp（如 `50` 算成 `5` 而非 `6`），以及 `excl + general + floor` 於 `500.000.000` 算成 `54.999.999`（正解 `55.000.000`）；BigInt 有理數運算（`11/100`、`11/111`、`12/112`）徹底歸零。
- `2027-01-01`｜`history.mjs` 靜態正則踩坑｜`fixedHTML()` 會檢查 `/(?:href|src)\s*=/i`，一般 JS 變數名 `const src = ...` 也會被誤攔截；避免使用 `src` 作為變數名即可保持嚴格封存檢查不放鬆。
- `2027-01-01`｜無損雙向遷移與 `reviewDue` 嚴守原則｜透過 `createRevisionSafeStorage` 保留既有 `id-ppn-calc.state.v1` 與 `id-ppn-calc.language`，同步寫入 `state.v2` 並回寫 `v1` 鏡像（支援回退演練且損毀 `v2` 不覆蓋）；`LAW_META.reviewDue` 嚴格保持 `2027-01-01` 不因換代自動順延，自 `2027-01-02` 起顯示提醒黃條並維持開放試算。

### 🚫 故意不做／已否決方案
- 不內建特定品項（如汽車、珠寶、豪宅）之 PPnBM 稅率查詢表，避免超過 80/20 極簡原則並造成法定稅目誤判；由使用者依實際貨品類別直接切換「一般 (11%) / 奢侈品 PPnBM (12%)」。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
