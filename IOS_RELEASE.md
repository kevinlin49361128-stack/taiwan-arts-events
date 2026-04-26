# iOS App Store 上架檢查清單

**前提**：本 APP **完全不收集任何使用者資料**、**無第三方追蹤**、**無內購**、**免費**。

---

## 0. 認知前提

目前本 APP 是 React + Vite 純前端 PWA。要上 App Store **必須**包成 native iOS app（PWA 不能直接上架）。最務實作法：**Capacitor**（Ionic 出品，純 web 包成 native shell）。

需要：
- Apple Developer Program 會員資格 — **每年 USD$99**（個人或法人）。免費發布的 APP 也要這筆費用
- macOS + Xcode（最新版本）
- 個人 Apple ID 申請後審核 1-3 天

---

## 1. Capacitor 包裝步驟

```bash
# 在專案目錄
npm install @capacitor/core @capacitor/cli
npm install @capacitor/ios

# 初始化（指定 App ID 與名稱）
npx cap init "Taiwan Arts Events" "tw.kevin.arts" --web-dir=dist

# Build web → 注入 native
npm run build
npx cap add ios
npx cap copy ios

# 開 Xcode
npx cap open ios
```

`capacitor.config.ts` 範例：

```ts
import type { CapacitorConfig } from '@capacitor/cli';
const config: CapacitorConfig = {
  appId: 'tw.kevin.arts',
  appName: '藝文行事曆',
  webDir: 'dist',
  ios: {
    contentInset: 'automatic',
  },
};
export default config;
```

---

## 2. App Store Connect 必填欄位

### 2.1 基本資訊
- App 名稱：`藝文行事曆`（中）/`Taiwan Arts Events`（英）
- 副標題（30 字內）：建議「整合台灣藝文 · 地圖 · 行事曆」
- 主要分類：**Lifestyle** 或 **Reference**
- 次要分類：Music / Entertainment
- 年齡分級：**4+**（無暴力、無社群互動、無使用者生成內容）

### 2.2 截圖
6.7" iPhone（必填）+ 6.5"（必填）+ 5.5"（必填）+ 12.9" iPad（建議）。每組 3-10 張：
1. 地圖含 marker + cluster
2. 月曆 + 活動列表
3. EventDetailDialog
4. 4 套主題切換對比
5. ConfirmDialog 三種行事曆選項

可用 iOS 模擬器或實機截圖，加上中文／英文／日文 caption。

### 2.3 描述
建議重點：
- 「整合台灣 22 縣市藝文活動的地圖瀏覽工具」
- 「免費、無廣告、無追蹤、開源」
- 「資料來源：文化部全國藝文活動資訊系統」
- 「支援中／英／日，含 4 套美術館／音樂廳風格主題」

### 2.4 關鍵字
建議：`藝文,音樂會,展覽,衛武營,兩廳院,故宮,北美館,美術館,行事曆,Taiwan,arts,music,exhibition,calendar`

### 2.5 隱私資訊（這個非常重要）

App Store Connect 有專屬的「App Privacy」問卷，逐題誠實回答：

| 問題 | 答案 |
|---|---|
| Do you or your third-party partners collect data from this app? | **No** |
| 結果：「Data Not Collected」標籤 | ✓ |

注意：`localStorage` 不算「data collection」（Apple 定義是「向你或第三方伺服器傳輸」）。即使我們存 favorites/theme 等 local data，仍可選 No。但若有疑慮，可以在說明欄補：「All preferences are stored locally on device using browser localStorage; no data leaves the device.」

### 2.6 隱私權連結
**必填欄位 — Apple 強制要求 URL**。把 [`PRIVACY.md`](PRIVACY.md) 部署到任意公開網址（建議 GitHub Pages）：
- `https://kevinlin49361128-stack.github.io/taiwan-arts-events/privacy.html`

或直接 link 到 GitHub raw markdown：
- `https://github.com/kevinlin49361128-stack/taiwan-arts-events/blob/main/PRIVACY.md`

### 2.7 App Tracking Transparency (ATT)
本 APP **不需要** ATT 彈窗（沒做任何跨 app 追蹤），不用 import `AppTrackingTransparency` framework。

### 2.8 Export Compliance（加密申報）
APP 用了 HTTPS 連到 MOC、Wikipedia 等 API，這是「standard cryptography」屬於 exemption。
- App Store Connect → 隱私權 → 加密 → 選「Yes, uses standard cryptography」+「Qualifies for exemption」
- 不需要 ERN（Encryption Registration Number）

---

## 3. 上架前最後檢查

| 項目 | 狀態 |
|---|---|
| Privacy Policy URL（公開可訪問） | 必填 |
| Terms of Use URL（建議） | 建議 |
| App Icon（1024×1024 + 各小尺寸） | 必填 |
| Launch screen | Capacitor 預設可用 |
| iOS 18+ 相容性測試 | 在 iPhone 真機跑過 |
| iPad layout 不破版（RWD 已處理） | 建議檢查 |
| Dark Mode 支援（4 套主題已涵蓋） | ✓ |
| Network 不可用時不會 crash | EmptyState 已處理 |
| 無 console.error | 已驗證 |
| 文字無錯字 | 上架前最後一輪 |

---

## 4. 法律法規（台灣 + 國際）

### 台灣
- **個資法**：本 APP 不收集任何個資，不適用個資法第 5、6、8 條的告知/同意要求。但隱私政策仍清楚說明「不收集」是法律最佳實踐。
- **數位中介服務法**：本 APP 不適用（非平台型服務、非市場、非搜尋引擎）。
- **電子商務消費者保護綱領**：不適用（無電商交易）。

### EU GDPR
- 沒有「個資處理」就沒有 GDPR 義務。但若 EU 用戶使用，仍建議隱私政策中宣告：
  - "We do not process personal data within the meaning of GDPR Art. 4."
- 已在 PRIVACY.md 中以 plain language 說明。

### Apple App Store
- App Review Guideline 5.1（Privacy）：Privacy URL ✓、Privacy questionnaire ✓
- Guideline 4.0（Design）：原生 iOS UX、無 web view 看起來像網頁 → Capacitor 預設處理得不錯，但要確保關鍵互動（行事曆匯出、地圖手勢）流暢

---

## 5. 開源歸屬（侵權風險防範）

App 內 About 頁或 footer 必須列出：

- **OpenStreetMap** © OpenStreetMap contributors（ODbL）— 已在 footer
- **CartoDB** map tiles — 已在 footer
- **Wikimedia Maps** — 已在 footer
- **Leaflet** © Vladimir Agafonkin（BSD-2）— Leaflet attribution control 自動顯示
- **react-leaflet, react-leaflet-cluster** — 套件本身 MIT，列在 package.json
- **i18next, zustand, ics, fuse.js, @sentry/react** — MIT，無需 in-app 顯示但要保留 LICENSE
- **Google Fonts** — Cormorant Garamond / EB Garamond / Inter / Noto Serif TC / Noto Sans TC / Cinzel / Crimson Pro 全為 Open Font License，可商用
- **文化部 API**：政府資料開放授權條款－第 1 版，需標註資料來源（已在 footer）

---

## 6. 何時需要法人？

**個人開發者**完全可以做：
- Apple Developer Program 個人會員 USD$99/年
- 開發者名稱會顯示為你的本名

**改成公司開發者** 適用於：
- 想隱藏個人本名
- 多人共同維護
- 未來可能有商業合作（廣告、贊助）

本 APP 既然是「無收費、無廣告、純社群」，**個人開發者帳號完全足夠**。

---

## 7. 後續維護成本

| 項目 | 成本 |
|---|---|
| Apple Developer Program | USD$99/年 |
| App Store 上架 | 免費（含在會員費） |
| Cloudflare Pages（網頁版） | 免費 |
| Cloudflare Workers（OPENTIX scraper） | 免費 tier 即可 |
| GitHub | 免費（公開 repo） |
| Sentry / Plausible | 免費 tier 或自架 |
| **每年總成本** | **USD$99（約 NT$3,200）** |

完全沒有「per user」費用，使用者多寡都同樣便宜。
