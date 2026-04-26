#!/bin/bash
# 雙擊此檔案即可啟動藝文活動 APP（開發模式 / 含熱重載）
#
# 第一次啟動會自動安裝依賴（約 30 秒）
# 啟動後瀏覽器會自動打開 http://localhost:5180

cd "$(dirname "$0")" || exit 1

echo ""
echo "🎼 藝文活動 · Taiwan Arts Events"
echo "================================="
echo ""

# 確保 Node.js 存在
if ! command -v node >/dev/null 2>&1; then
  echo "❌ 找不到 Node.js — 請先安裝："
  echo "   brew install node"
  echo "   或到 https://nodejs.org/ 下載"
  echo ""
  read -n 1 -s -r -p "按任意鍵關閉..."
  exit 1
fi

# 第一次啟動：安裝依賴
if [ ! -d node_modules ]; then
  echo "📦 第一次啟動，安裝依賴中（約 30 秒）..."
  npm install --silent || {
    echo "❌ 安裝失敗"
    read -n 1 -s -r -p "按任意鍵關閉..."
    exit 1
  }
  echo "✓ 依賴安裝完成"
  echo ""
fi

# 等 Vite 起來後自動開瀏覽器
(sleep 2 && open "http://localhost:5180") &

echo "🚀 啟動開發伺服器於 http://localhost:5180"
echo "   按 Ctrl+C 可關閉"
echo ""

npm run dev
