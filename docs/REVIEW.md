# 產品評審報告（多觀點評審團 2.0）— `ca-t2125-home`

- **評審日期**：2026-12-27（批次 B6-A｜英語系地區特化 CA）
- **綜合評分**：**85 / 100**（🟡 **堪用待打磨 `polish`**｜介面俐落且隱私設計佳，待補 `R110`/`R105`）
- **核心定位**：加拿大（`CA`）自僱 CRA Form T2125 Part 7 居家辦公費用分攤（空間 × 工時 × 營運月數、Line 9945 淨利上限結轉）與 CSV／列印工作表匯出。

## 五維評分表

| 維度 | 分數 | 關鍵依據 |
|---|---:|---|
| 價值與痛點 | 90 | 嚴格依 CRA T2125 Part 7（168 小時基準、共用／專用房間、Internet 獨立口徑）並提供 CSV 與列印表 |
| 視覺與品味 | 88 | 無印紙感極簡、手機頂列僅 `54px` 超俐落；初次開啟預設 `$0.00` 搭配 `Load sample` 略顯素白 |
| 互動與易用 | 88 | 80/20 雙層費用設計（屋主 7C–7F 收折）、`sq ft / m²` 與 `Same % / Custom %` 切換順手、`smallBtn=0` |
| 工程與穩定 | 88 | 0 錯誤、0 CDN、EN/FR 雙語、離線完整；缺全域 `R105 !important`（live 0 違規） |
| 合規與導流 | 73 | **❌ 漏放 `R110 #moreApps`**（`moreApps=[NONE]`）；純網址分享收於「？」內守住財務隱私 |

## 規範底線核查（R105 / R110 / R042 / 地區策略）
- **R105 (`[hidden]`)**：⚠️ 缺全域 `[hidden] { display: none !important; }`（實機 `hidViol=0`）。
- **R110 / R042 雙導流**：❌ **缺 `https://peterkuo.github.io/webApps/`（`#moreApps`）於「？」彈窗底部**；`#copyShareUrl` 置「？」內合乎隱私原則。
- **硬地區策略**：✅ 尊重 `data-region="CA"` EN/FR 雙語與 `KNOWLEDGE.md` 不將租金收入編進 URL 的隱私憲法。

## 實機截圖觀察（桌機 1280×800 ＋ 手機 390×844）
- **桌機**：頂列 44px，上方結果卡清楚陳列 `$0.00`、`Load sample` 與 Copy/CSV/Print 三鍵，下方雙欄為 Workspace Ratio 與 Household Expenses，排版工整。
- **手機**：`ovX=false`，頂列 54px 非常乾淨，`smallBtn=0`，首屏完整容納摘要卡與三顆輸出按鈕。

## Top 3 高槓桿建議（優先序）
1. **立即補上 `R110 #moreApps`（高優先）**：在「？」彈窗底部補上回 `https://peterkuo.github.io/webApps/` 連結並納入離線白名單。
2. **補上全域 `R105`**：於 `style.css` 加入 `[hidden] { display: none !important; }`。
3. **評估預設帶入示意值**：目前佔位提示已寫 `150` / `1000` / `$24000`，若預設即有可編輯範例值（或明顯一鍵體驗），首次開啟的即時回饋感會更強。
