# Cloudflare Workers

三個 Workers，全部走 Cloudflare 免費 tier。**寫好了 code，部署在你選擇上線時做。**

## 3. opentix-scraper.ts（補完音樂活動完整度）
MOC API 對許多音樂活動只給標題＋場館＋售票連結；完整節目單／演出者／曲目都在 OPENTIX。
此 Worker 抓 OPENTIX program 頁面，解析 `__NEXT_DATA__` JSON 拿出結構化資料。

URL: `GET /program/{id}` 回傳 JSON。EventDetailDialog 開啟有 OPENTIX URL 的活動時會 lazy 呼叫。

設定 `.env.local`：`VITE_OPENTIX_SCRAPER_URL=https://opentix-scraper.your-domain.workers.dev`


## 1. cors-proxy.ts（備用，目前不需）
MOC API 自帶 `Access-Control-Allow-Origin: *`，可直接從瀏覽器呼叫。
這個 worker 是預留：之後若接其他縣市 API 沒設 CORS，就走這個。

## 2. ical-feed.ts（killer feature）
產生 `webcal://feed.your-domain.tw/khh/music.ics` 這種 URL，
使用者一次訂閱整個城市/類別的活動到 Google/Apple Calendar，**自動每日更新**。

URL pattern：`/{city}/{category}.ics`
- `/KHH/music.ics` 高雄音樂
- `/KHH/all.ics`   高雄全部類別
- 城市代碼見 `src/data/cities.ts`

## 部署步驟

```bash
# 1. 安裝 wrangler
npm install -g wrangler
wrangler login

# 2. 建立 wrangler.toml（在 workers/ 目錄）
cat > wrangler.toml <<'EOF'
name = "taiwan-arts-feed"
main = "ical-feed.ts"
compatibility_date = "2025-01-01"

[[kv_namespaces]]
binding = "ICAL_CACHE"
id = "YOUR_KV_ID_HERE"

[triggers]
crons = ["0 3 * * *"]   # 每日 03:00 UTC = 11:00 台灣
EOF

# 3. 建立 KV namespace
wrangler kv:namespace create ICAL_CACHE
# 把回傳的 id 貼進 wrangler.toml

# 4. 部署
wrangler deploy

# 5. 設定自訂 route（在 Cloudflare dashboard）
# Routes: feed.your-domain.tw/* → taiwan-arts-feed worker
```

## 使用者怎麼訂閱

- **Google Calendar**: 設定 → 新增日曆 → 從 URL 加入 → 貼上 `https://feed.your-domain.tw/khh/music.ics`
- **Apple Calendar**: 檔案 → 新增日曆訂閱 → 貼上同樣 URL
- 兩者每天都會自動更新

## 自架 vs 不部署

不部署也可以——使用者能用 app 內的「下載 .ics」逐一匯入單一活動。
iCal feed 是「進階使用者一勞永逸」的選擇。
