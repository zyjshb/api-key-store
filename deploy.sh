#!/bin/bash
set -e

GITHUB_REPO="https://github.com/zyjshb/api-moseko-kkkooo.git"
PROJECT_DIR="api-moseko-kkkooo"
PORT="${PORT:-3001}"

# 自动检测 root
if [ "$(id -u)" -eq 0 ]; then
  SUDO=""
else
  SUDO="sudo"
fi

echo "=========================================="
echo " API Key Store — 一键部署"
echo "=========================================="

# 1. Node.js
if ! command -v node &> /dev/null; then
  echo "[1/6] 安装 Node.js 20.x ..."
  curl -fsSL https://deb.nodesource.com/setup_20.x | $SUDO bash -
  $SUDO apt install -y nodejs
  echo "Node.js $(node -v)"
else
  echo "[1/6] Node.js $(node -v) 已安装"
fi

# 2. 编译工具
echo "[2/6] 安装编译工具 ..."
$SUDO apt install -y build-essential git

# 3. 克隆
if [ -d "$PROJECT_DIR" ]; then
  echo "[3/6] 项目已存在，更新 ..."
  cd "$PROJECT_DIR"
  git pull
else
  echo "[3/6] 克隆项目 ..."
  git clone "$GITHUB_REPO"
  cd "$PROJECT_DIR"
fi

# 4. 依赖 + 构建
echo "[4/6] 安装依赖并构建 ..."
npm install
npm run build

# 5. PM2
if ! command -v pm2 &> /dev/null; then
  echo "[5/6] 安装 PM2 ..."
  npm install -g pm2
else
  echo "[5/6] PM2 已安装"
fi

# 6. 启动
echo "[6/6] 启动服务 (端口: $PORT) ..."
pm2 delete apikey 2>/dev/null || true
PORT=$PORT pm2 start server/index.js --name apikey
pm2 save
$SUDO pm2 startup 2>/dev/null | tail -1 | bash 2>/dev/null || true

echo ""
echo "=========================================="
echo " 部署完成！"
echo " 访问: http://$(curl -s ifconfig.me 2>/dev/null || echo '服务器IP'):$PORT"
echo ""
echo " 账号: admin@api.com  密码: admin"
echo " pm2 logs apikey    # 查看日志"
echo " pm2 restart apikey # 重启"
echo "=========================================="
