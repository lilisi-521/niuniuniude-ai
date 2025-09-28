#!/bin/bash

# Docker 部署脚本
# 这个脚本会帮助您构建和部署 Docker 容器

set -e

echo "🚀 开始 Docker 部署流程..."

# 检查 Docker 是否安装
if ! command -v docker &> /dev/null; then
    echo "❌ Docker 未安装，请先安装 Docker"
    echo "   Ubuntu/Debian: sudo apt-get install docker.io"
    echo "   CentOS/RHEL: sudo yum install docker"
    echo "   macOS: https://docs.docker.com/desktop/mac/install/"
    exit 1
fi

# 检查 Docker Compose 是否安装
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose 未安装，请先安装 Docker Compose"
    echo "   Ubuntu/Debian: sudo apt-get install docker-compose"
    echo "   其他系统: https://docs.docker.com/compose/install/"
    exit 1
fi

# 检查 Docker 是否运行
if ! docker info &> /dev/null; then
    echo "❌ Docker 未运行，请启动 Docker 服务"
    echo "   Ubuntu/Debian: sudo systemctl start docker"
    echo "   CentOS/RHEL: sudo systemctl start docker"
    echo "   macOS: 打开 Docker Desktop"
    exit 1
fi

echo "✅ Docker 环境检查通过"

# 创建必要的目录
echo "📁 创建数据目录..."
mkdir -p db
mkdir -p public/uploads

# 设置权限
echo "🔐 设置目录权限..."
chmod -R 755 db
chmod -R 755 public/uploads

# 停止现有容器（如果有）
echo "🛑 停止现有容器..."
docker-compose down --remove-orphans

# 构建镜像
echo "🏗️  构建 Docker 镜像..."
docker-compose build --no-cache

# 启动服务
echo "🚀 启动服务..."
docker-compose up -d

# 等待服务启动
echo "⏳ 等待服务启动..."
sleep 10

# 检查服务状态
echo "🔍 检查服务状态..."
docker-compose ps

# 检查健康状态
echo "💓 检查健康状态..."
if docker-compose ps | grep -q "healthy"; then
    echo "✅ 服务运行正常"
else
    echo "⚠️  服务可能还在启动中，请稍等片刻"
fi

# 显示访问信息
echo ""
echo "🎉 部署完成！"
echo "📍 访问地址: http://localhost:3000"
echo "📊 查看日志: docker-compose logs -f"
echo "🛑 停止服务: docker-compose down"
echo "🔄 重启服务: docker-compose restart"
echo ""

# 显示容器信息
echo "📦 容器信息:"
docker-compose ps

echo ""
echo "📋 有用的命令:"
echo "  查看实时日志: docker-compose logs -f app"
echo "  查看应用日志: docker-compose logs app"
echo "  进入容器: docker-compose exec app sh"
echo "  数据库管理: docker-compose exec app npx prisma studio"
echo ""