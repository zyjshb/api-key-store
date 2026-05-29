#!/bin/bash
# ============================================
# API Key Store — 更新脚本
# 用法: ./update.sh
# ============================================

set -e

echo "=========================================="
echo " API Key Store — 代码更新"
echo "=========================================="
echo ""

echo "[1/3] 拉取最新代码 ..."
git pull

echo "[2/3] 安装依赖并重新构建 ..."
npm install
npm run build

echo "[3/3] 重启服务 ..."
pm2 restart apikey

echo ""
echo "更新完成！"
echo "pm2 logs apikey  # 查看日志确认"
echo ""
