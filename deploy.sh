#!/bin/bash
# ============================================
# API Key Store — 一键部署脚本
# 适用: Ubuntu 20.04+ / Debian / AutoDL
# 用法: chmod +x deploy.sh && ./deploy.sh
# ============================================

set -e

GITHUB_REPO="https://github.com/zyjshb/api-moseko-kkkooo.git"
PROJECT_DIR="api-moseko-kkkooo"

echo "=========================================="
echo " API Key Store — 一键部署"
echo "=========================================="
echo ""

# ---------- 1. 安装 Node.js ----------
if ! command -v node &> /dev/null; then
  echo "[1/6] 安装 Node.js 20.x ..."
  curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
  sudo apt install -y nodejs
  echo "Node.js $(node -v) 安装完成"
else
  echo "[1/6] Node.js $(node -v) 已安装，跳过"
fi

# ---------- 2. 安装编译工具（better-sqlite3 需要）----------
echo "[2/6] 安装编译工具 ..."
sudo apt install -y build-essential git

# ---------- 3. 克隆 / 更新项目 ----------
if [ -d "$PROJECT_DIR" ]; then
  echo "[3/6] 项目目录已存在，执行 git pull ..."
  cd "$PROJECT_DIR"
  git pull
else
  echo "[3/6] 克隆项目 ..."
  git clone "$GITHUB_REPO"
  cd "$PROJECT_DIR"
fi

# ---------- 4. 安装依赖 + 构建 ----------
echo "[4/6] 安装依赖并构建前端 ..."
npm install
npm run build

# ---------- 5. 安装 pm2 ----------
if ! command -v pm2 &> /dev/null; then
  echo "[5/6] 安装 PM2 进程守护 ..."
  npm install -g pm2
else
  echo "[5/6] PM2 已安装，跳过"
fi

# ---------- 6. 启动服务 ----------
echo "[6/6] 启动服务 ..."

# 如果已有同名进程，先重启
pm2 delete apikey 2>/dev/null || true
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup | tail -1 | bash 2>/dev/null || true

echo ""
echo "=========================================="
echo " 部署完成！"
echo "=========================================="
echo ""
echo "访问地址:"
echo "  本地:    http://localhost:3001"
echo "  AutoDL:  http://<实例公网IP>:<映射端口>"
echo ""
echo "常用命令:"
echo "  pm2 status           查看状态"
echo "  pm2 logs apikey      查看日志"
echo "  pm2 restart apikey   重启服务"
echo "  ./update.sh          更新代码"
echo ""
echo "默认管理员: admin@api.com / admin"
echo "⚠ 请立即登录修改密码！"
echo ""
