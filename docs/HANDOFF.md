# ca-t2125-home 接手紀錄

## 發布與建倉狀態（重要）

- **狀態**：**待 GH 發布員統一建倉發布**（本輪採開發與 GH 發布分離原則，僅完成本機實作、自動化驗收、`catalog.mjs --add` 登記與乾淨本機 `git commit`，未執行 `gh repo create`、`git push` 或 `publish-app.mjs`）。
- **版本標記**：`v001 · Beta`（`version.js` 為 `const RELEASE = 'v001';`，頁首顯示 `v001 · Beta`）。
- **地區分類**：**(A) 硬法規／硬格式地區限定 App**，地區代碼 `data-region="CA"`（適用加拿大 CRA Form T2125 Part 7 居家辦公費分攤試算）。
- **語系設定**：Beta 期介面僅提供加拿大官方雙語 `en`（en-CA）與 `fr`（fr-CA）；`tools/directory-names.json` 已填齊全部 18 語系簡短公開名稱（註明加拿大／Canada），可直接供 GH 發布員與公開目錄 `webApps` 批次收錄。
- **目標遠端與正式網址**：
  - GitHub 儲存庫：`peterkuo/ca-t2125-home`（Public，分支 `main`，Pages 來源 `main` 根目錄 `/`）
  - 正式網址：`https://peterkuo.github.io/ca-t2125-home/`

## 施工前查核與適用條件

- **查核日期**：2026-12-26（依 `webapp-kit` `AGENTS.md`、`languages.md`、`publishing.md`、`docs/TASTE.md`、`docs/KNOWLEDGE.md`）。
- **目標裝置**：全裝置（手機 `390×844` 直向優先檢查單手點擊與無溢位 + 桌面 `1280×800` 雙欄配置 + 列印／另存 PDF 專用工作表）。
- **無硬體依賴**：純運算與文字／CSV／列印匯出工具，無須相機、麥克風或定位權限；支援 100% 離線與 `file://` 開啟 `offline.html`。
- **專案例外／Beta 暫緩項**：
  - 依 `publishing.md` §5 與開發授權，Beta 期 UI 語系僅實作 `en` (en-CA) 與 `fr` (fr-CA)；轉正移除 `Beta` 標記前需補齊全 18 語系 UI 並通過 5 角色黑盒假人驗貨（Persona QA）。

## 檔案分工、資料保存與離線機制

- `index.html`、`style.css`、`app.js`、`locales.js`、`version.js`：核心計算與雙語介面。
- `localStorage` 僅於本機儲存語系偏好（`ca-t2125-home.language`）與表單輸入狀態（`ca-t2125-home.state`），所有 `JSON.parse` 與 `localStorage.setItem` 皆有 `try/catch` 容錯；`Clear all` 附 4.5 秒可點擊 `Undo` 復原。
- `offline.html`：由 `tools/prepare-preview.mjs`／`tools/offline.mjs` 內嵌 CSS 與核心 JS 產生，不含 `site.js`、`download.js`、`versions.js` 與外部相依；保留完整 MIT `LICENSE` 與統一意見箱連結。
- `icons/app-{180,192,512}.png`：由 `tools/icons.mjs` 繪製原創房屋與辦公室分區格線圖示。

## 已測項目與結果、實機待測項目

- `node tools/prepare-preview.mjs`：產生 `v001` 與 `offline.html`（PASS）。
- `node --test tools/verify.mjs`：20/20 PASS（含模板合規檢查、雙語備援、離線單檔、`history.mjs` 封存相容性、18 語目錄名稱驗證、GoatCounter 隱私隔離、以及 CRA T2125 共用／專用空間、跨月比例、Internet 比例、淨利上限結轉與邊界夾限單元測試）。
- `node tools/stability-lint.mjs ca-t2125-home --strict`：PASS（0 error, 0 warn）。
- `node tools/stability-smoke.mjs ca-t2125-home`：PASS（5/5 gates：clean-load、corrupt-storage 自癒、3 視窗零水平溢位、斷網互動、連點防呆）。
- 無頭瀏覽器 E2E 與 Hit-Test 實測：於 `1280×800` 與 `390×844` 驗證無水平溢位、全部可見控件中心點 `elementFromPoint` 無遮擋、行動端按鈕 ≥ 44×44px、範例帶入（`$977.14` / `3.57%`）→ 切換 Dedicated（`15.00%`）→ 自訂網路比例（`$4,440.00`）→ 清除與 Undo 復原 → 切換法語與重整持久化還原、`file://` 開啟 `offline.html` 正常運算，全程 0 筆 `console.error`/`pageerror`。
- **實機待測項目**：iPhone Safari / Android Chrome 實機加入主畫面圖示、iOS Safari 列印／儲存 PDF 預覽、線上 Pages 部署後之真實 GoatCounter 請求與 PWA 更新流程（待 GH 發布員上線後驗證）。

## 下一步（交接給 GH 發布員與轉正階段）

1. **GH 發布員接手**：依排隊順序建立 `peterkuo/ca-t2125-home`（Public）、推送本機 `main`、啟用 GitHub Pages（`main` `/`）、驗收正式網址 `https://peterkuo.github.io/ca-t2125-home/`、並投遞 `directory-queue`（帶 `data-region="CA"` 與 `Beta` 標記）同步至 `webApps`。
2. **後續轉正（移除 Beta 前）**：補齊 18 語系 UI 翻譯、通過 5 角色黑盒假人驗貨（Persona QA），再編下一版正式發布。

## GitHub 發布紀錄（GH 發布員）
- **發布時間**：2026-12-26T11:42:38.896Z
- **GitHub 儲存庫**：https://github.com/peterkuo/ca-t2125-home（Public，分支 `main`）
- **Pages 來源**：`main` 根目錄（`/`）
- **正式網址**：https://peterkuo.github.io/ca-t2125-home/
- **發布版號**：v001
- **公關佇列**：已透過 `publish-app.mjs ca-t2125-home --sync --queue` 投遞至 `webApps` 待合批收錄。

- 2026-12-27 (v002): 依 R105/R154 補齊 `[hidden] { display: none !important; }` / `#toast:not(:popover-open):not(.show)` 防護，`stability-lint` 0 錯誤與 `stability-smoke` 8/8 通過。
