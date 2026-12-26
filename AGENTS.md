# ca-t2125-home 專案規則

此為獨立的 GitHub Pages Web App。先讀全域指示指定的共用庫，或相鄰的 ../webapp-kit/AGENTS.md 及其共用章節。無法存取時，讀 [完整規則快照](docs/WEBAPP-RULES.md)。本專案的具體例外優先。用繁體中文溝通。

- 每次施工先依共用開工流程檢查規範更新。已登記時從共用庫執行 `node tools/audit.mjs changes ca-t2125-home`，核對收件匣和適用範圍。無可靠基準時重讀完整原文。再按固定順序查本專案的 `README.md`、`docs/HANDOFF.md`、`docs/KNOWLEDGE.md`（**必先完整讀完第一層「願景／憲法／真人原話」與第二層「給人看的技術真相」，絕不擅改真人原話與憲法**）、`docs/RIGHTS.md` 和 Git 工作區；預設嚴格隔離不讀其他專案。保留既有修改。討論定案、出現隱性技術取捨、解坑或換題時依共用庫 `docs/KNOWLEDGE.md` 自動記錄重點並定期壓縮；使用者說「`收尾`」時依共用庫標準收尾 SOP 一次完成交接、知識更新、未提交盤點、釋鎖與共通規範建議。
- App 交付內容修改後先核對 origin/main，第一次預覽前執行 `node tools/prepare-preview.mjs` 編下一版並建置單檔，再跑 `node --test tools/verify.mjs`、共用庫 `stability-lint.mjs ca-t2125-home` 與 `stability-smoke.mjs ca-t2125-home`，確認離線檔與來源同步。
- 明確同意 Git 與 GH 後才依共用流程存檔並發布；批次產線模式下，本專案只完成本機驗證與本機 `git commit`，建倉、推送與公開目錄統一由「GH 發布員」處理。

## 本專案特有需求與地區定位

- **地區限定分類**：**(A) 硬法規／硬格式地區限定 App**，地區代碼（ISO 3166-1 alpha-2）：`CA`，公開清單標記 `data-region="CA"`。
- **語系政策（Beta 期例外）**：依產品定位與 `publishing.md` Beta 期條款，目前 UI 僅提供加拿大官方雙語 `en`（en-CA）與 `fr`（fr-CA），免硬翻 18 語 UI；轉正式版（移除 `Beta` 標記）前須依 `languages.md` 補齊全 18 語系 UI 並通過 5 角色黑盒假人驗貨（Persona QA）。
- **公開目錄名稱**：`tools/directory-names.json` 維持填齊 18 語系簡短名稱並註明加拿大適用地區，供公開清單與 GH 發布員收錄。
- **隱私與免責底線**：所有面積、租金、帳單與淨利金額僅留存於本機 `localStorage`（絕不寫入 URL 參數或統計請求）；結果區與「？」說明頁須保留 CRA T2125 估算免責聲明與法規來源。
- **目標遠端與正式網址**：`peterkuo/ca-t2125-home` · `https://peterkuo.github.io/ca-t2125-home/`。
