# 隱私權政策 · Privacy Policy

**生效日期**：2026-04-26 · **Effective**: 2026-04-26

---

## 中文

### 一、資料收集（簡要結論）
**本 APP 完全不收集任何個人識別資料（PII）、不追蹤使用者行為、不使用 Cookie、不傳送資料到我方伺服器**。我方沒有伺服器接收使用者資料。

### 二、本機儲存
為提供基本功能，APP 在你的裝置 localStorage 中保存以下「僅供本機使用」的資料：

| 項目 | 內容 | 用途 |
|---|---|---|
| `theme:v1` | 你選的主題（gallery / concert / bauhaus / secession） | 下次開啟保留 |
| `lang:v1` | 你選的語言（中／英／日） | 同上 |
| `favorites:v1` | 你按 ⭐ 收藏的活動 ID 清單 | 顯示「我的收藏」tab |
| `geocode:v1` | Nominatim 補位後的地址 → 座標對應 | 加速重複載入 |
| `opentix:v1` | OPENTIX 查到的節目資訊 | 同上 |
| `wiki:v1` | Wikipedia 查到的人物/場館介紹 | 同上 |

這些資料**只存在你的裝置**，從不傳送到我方或第三方。可隨時透過瀏覽器設定 → 清除網站資料完全刪除。

### 三、第三方服務（資料流向）
APP 在執行時會請求下列第三方公開服務以取得內容：

| 服務 | 取得內容 | 你的資料是否傳送 |
|---|---|---|
| 文化部全國藝文活動資訊系統（cloud.culture.tw） | 活動列表 JSON | 僅傳送 IP（HTTP 標準） |
| OpenStreetMap / CartoDB / Wikimedia Maps | 地圖 tile 圖檔 | 僅 IP + 你瀏覽的地圖區域 |
| Nominatim (OSM) | 地址→座標補位 | 僅 IP + 查詢的地址 |
| Wikipedia | 人物/場館百科摘要 | 僅 IP + 你 hover 的詞彙 |
| Google Translate（你主動點翻譯按鈕才會） | 翻譯文字 | 僅 IP + 你選擇翻譯的文字 |
| Google Calendar / Outlook（你主動點「加入行事曆」） | 開啟其新增事件頁 | 預填的活動資訊 + 你登入該服務的身份 |
| OPENTIX（透過自架 Worker，部署後）| 節目資訊 | 僅 IP（Worker 不記錄） |

**我方不從以上服務取得任何使用者資料**。各服務有其自己的隱私政策，建議參閱。

### 四、無分析、無追蹤
本 APP **不使用** Google Analytics、Facebook Pixel、廣告追蹤、Cookie 同意彈窗等任何使用者行為追蹤工具。

### 五、年齡限制
本 APP 內容適合所有年齡層（4+）。不收集兒童資料（無資料收集即無此問題）。

### 六、變更
若隱私政策有變更，會更新此文件的「生效日期」並透過 GitHub commits 公開可追溯。

### 七、聯絡
GitHub Issues：https://github.com/kevin/taiwan-arts-events/issues

---

## English

### 1. Data Collection (TL;DR)
**This app collects ZERO personally identifiable information (PII), does NOT track user behavior, uses NO cookies, and sends NO data to our servers.** We do not operate a server that receives user data.

### 2. Local Storage
For basic functionality, the app stores the following on your device's localStorage (local-only, never transmitted):

| Key | Content | Purpose |
|---|---|---|
| `theme:v1` | Theme choice (gallery / concert / bauhaus / secession) | Persist preference |
| `lang:v1` | Language (zh/en/ja) | Same |
| `favorites:v1` | List of favorited event IDs | "My Favorites" tab |
| `geocode:v1` | Address→coordinate lookups (Nominatim) | Speed |
| `opentix:v1` | OPENTIX program info | Speed |
| `wiki:v1` | Wikipedia summaries | Speed |

This data lives **only on your device** and is never sent to us or any third party. You can erase it anytime via browser settings.

### 3. Third-Party Services
At runtime, the app requests public services to fetch content:

| Service | Content fetched | Data sent |
|---|---|---|
| Taiwan MOC (cloud.culture.tw) | Event listings JSON | IP only (HTTP standard) |
| OpenStreetMap / CartoDB / Wikimedia Maps | Map tile images | IP + viewed map area |
| Nominatim (OSM) | Address→coordinate geocoding | IP + queried address |
| Wikipedia | Person/venue summaries | IP + hovered term |
| Google Translate (only when you tap Translate) | Translation | IP + selected text |
| Google Calendar / Outlook (only when you tap Add to Calendar) | Opens their event-create page | Pre-filled event info + your login at that service |
| OPENTIX (via self-hosted Worker, after deploy) | Programme info | IP only (Worker logs nothing) |

**We receive no user data from any of these.** Each service has its own privacy policy; consult them for details.

### 4. No Analytics, No Tracking
This app uses **NO** Google Analytics, Facebook Pixel, ad tracking, cookie consent banners, or any user behavior tracking.

### 5. Age
Suitable for all ages (4+). No child data is collected (since no data is collected at all).

### 6. Changes
Changes to this policy update the "Effective" date and are publicly auditable in GitHub commits.

### 7. Contact
GitHub Issues: https://github.com/kevin/taiwan-arts-events/issues

---

## 日本語

### 1. データ収集（要点）
本アプリは個人情報（PII）を**一切収集しません**。ユーザー行動を追跡せず、Cookie を使用せず、当方のサーバーへデータを送信しません。

### 2. ローカルストレージ
基本機能のため、ブラウザの localStorage に以下のデータをローカル限定で保存します。

| Key | 内容 | 目的 |
|---|---|---|
| `theme:v1` | テーマ選択 | 設定保持 |
| `lang:v1` | 言語選択 | 同上 |
| `favorites:v1` | お気に入りイベント ID | 「お気に入り」タブ表示 |
| `geocode:v1` 等 | キャッシュ | 高速化 |

これらは**端末内のみ**に存在し、当方や第三者へ送信されることはありません。

### 3. 第三方サービス
実行時に文化部 API、OSM/Carto 地図タイル、Wikipedia などの公開サービスを利用します。各サービスへの送信は IP と取得 URL のみです。

### 4. 解析・追跡なし
Google Analytics 等の追跡ツールは一切使用していません。

### 5. 年齢
全年齢対象（4+）。子供のデータも一切収集しません。

### 6. 連絡先
GitHub Issues。
