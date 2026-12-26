# ca-t2125-home 專案知識庫

> 最後壓縮日期：2026-12-26
> 本檔為 `ca-t2125-home` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後建議 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 專案願景與「為什麼要做」
- 讓加拿大自僱與個人獨資申報者（T2125）在 100% 本機離線環境下，快速、安心地依空間比例、工時與營運月數分攤居家辦公費用，並一鍵匯出乾淨的摘要、CSV 與列印工作表。

### 🏛️ 不可動憲法原則
- **地區限定歸屬**：屬 **(A) 硬法規／硬格式地區限定 App**，地區代碼 `data-region="CA"`，嚴格依加拿大國稅局（CRA）Form T2125 Part 7 規則計算（168 小時／週基準、共用與專用房間區分、Line 9945 淨利上限結轉）。
- **財務隱私底線**：所有面積、租金、帳單與淨利金額只留存於本機 `localStorage`，絕不塞進 URL 參數、分享連結或 GoatCounter 統計請求。
- **法規免責聲明**：結果區與「？」說明頁必保留「僅供本機試算參考，非正式法律／稅務意見」及 CRA T2125 法規來源與 GST/HST ITC 提醒。
- **TASTE 極簡美學**：無印良品式低彩度紙感排版、等寬數字防抖動（`tabular-nums`）、手機單手 ≥ 44×44px 觸控區、破壞性清除附 4.5 秒 Undo。

### 🗣️ 真人關鍵原話摘錄
- `2026-12-26`：「Calculates eligible CRA T2125 business-use-of-home percentages (floor area × hours) across rent, utilities, and internet with CSV/print summary.」
- `2026-12-26`：「地區代碼（ISO 3166-1 alpha-2）：`CA`（標註為 (A) 類硬地區限定、`data-region="CA"`）；介面語系僅提供目標地區英文（`en`，符合 CA 當地拼字與術語，可選附法文 `fr`），公開清單 `tools/directory-names.json` 仍須填齊 18 語系簡短名稱。」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-26`｜Beta 雙語與轉正條件｜目前 UI 僅實作加拿大官方雙語 `en`（en-CA）與 `fr`（fr-CA），若要移除 `Beta` 標記轉為正式版，需依 `languages.md` 補齊 18 語系 UI 並通過 Persona QA。
- `2026-12-26`｜Internet 費用分攤口徑｜CRA 實務上房租與水電（Part 7）須按面積×時間分攤，網路（Line 9220）可採合理商業使用比例；本工具預設「Same %」保守口徑並提供「Custom %」切換，兩者同時受營運月數（`months / 12`）按比例調整。
- `2026-12-26`｜歷史版本封存的 `href=` 靜態檢查｜`tools/history.mjs` 的 `fixedHTML` 會拒絕內含 `href=` 或 `src=` 字樣的離線程式碼；因此在 `app.js` 動態產生 CSV 下載連結時必須使用 `a.setAttribute('href', url)` 而非 `a.href = url`，否則未來封存舊版會失敗。`[promote:global]`

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-26`｜80/20 雙層費用設計｜主頁預設只顯示 Rent、Utilities、Internet 與選填 Net Income Cap，將屋主細項（7C 保險、7D 維修、7E 房貸利息、7F 地稅）收進可展開 `<details>`，兼顧租屋族極簡體驗與屋主完整 T2125 Part 7 需求。
- `2026-12-26`｜語系選單收折於「？」頂端（R100）｜主頁頂列只保留標題、`CA · CRA` 標籤、`v001 · Beta`、`by TaiOne` 與 `?`，避免手機 `390×844` 頂列擁擠。

### 踩坑與解法（防重踩）
- `2026-12-26`｜`a.href = url` 觸發 `history.mjs` 安全檢查｜改用 `a.setAttribute('href', url)`，通過 `verify.mjs` 的 `archive builder` 測試。

### 🚫 故意不做／已否決方案（Anti-Patterns）
- `2026-12-26`｜不把計算數字編碼進分享網址｜保護使用者財務隱私（租金、收入等敏感資訊絕不入網址）；「？」內的「Copy tool link」只複製純淨工具網址。
- `2026-12-26`｜不自動估算省級稅率或 T1 退稅額｜本工具專注 T2125 Part 7 居家辦公費用分攤，避免跨入複雜各省所得稅階梯估算導致誤導。

## 📥 第四層：近期討論收件區（待壓縮）

（目前無）
