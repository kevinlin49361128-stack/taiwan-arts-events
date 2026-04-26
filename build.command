#!/bin/bash
# 雙擊此檔案會 production build 並用本機 server 提供（不熱重載、體驗較快）
#
# 適合：日常使用、給朋友連 IP 看
# 跟 start.command 差別：
#   start = dev 熱重載，慢但改 code 即時看
#   build = 壓縮優化版，快但每次改完要重建

cd "$(dirname "$0")" || exit 1

echo ""
echo "🎼 藝文活動 · Taiwan Arts Events  (production)"
echo "============================================="
echo ""

if ! command -v node >/dev/null 2>&1; then
  echo "❌ 找不到 Node.js — 請先安裝 (brew install node)"
  read -n 1 -s -r -p "按任意鍵關閉..."
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "📦 安裝依賴..."
  npm install --silent || exit 1
fi

echo "🔨 Building..."
npm run build || {
  echo "❌ Build 失敗"
  read -n 1 -s -r -p "按任意鍵關閉..."
  exit 1
}

echo ""
echo "✓ Build 完成 → ./dist"
echo "🚀 啟動 preview server"
echo ""

(sleep 2 && open "http://localhost:5180") &

# Vite preview 也走 5180（vite.config.ts 有設）
npm run preview -- --port 5180
