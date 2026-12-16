#!/bin/bash
set -euo pipefail

PROFILE_DIR="$HOME/ChromeGardenProfile"
GAME_URL="https://www.wanyiwan.top/login/xjskp"

if ! open -n -a "Google Chrome" --args \
  --user-data-dir="$PROFILE_DIR" \
  --disable-backgrounding-occluded-windows \
  --disable-renderer-backgrounding \
  --disable-background-timer-throttling \
  "$GAME_URL"; then
  echo "未找到 Google Chrome，请确认已安装 Google Chrome。"
  read -r -p "按回车键退出..."
  exit 1
fi
