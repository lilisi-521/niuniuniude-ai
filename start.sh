#!/bin/bash

# 项目启动脚本 for macOS/Linux
echo "🚀 开始启动项目..."

# 检查 Node.js 是否安装
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js"
    exit 1
fi

# 检查 npm 是否安装
if ! command -v npm &> /dev/null; then
    echo "❌ npm 未安装，请先安装 npm"
    exit 1
fi

echo "✅ Node.js 版本: $(node -v)"
echo "✅ npm 版本: $(npm -v)"

# 安装依赖
echo "📦 安装项目依赖..."
npm install

# 检查是否有 Prisma 配置
if [ -d "prisma" ]; then
    echo "🗄️ 设置 Prisma 数据库..."
    
    # 生成 Prisma 客户端
    npx prisma generate
    
    # 推送数据库架构（如果数据库不存在会创建）
    npx prisma db push
    
    # 检查是否有种子文件
    if [ -f "seed.ts" ]; then
        echo "🌱 运行种子数据..."
        npx tsx seed.ts
    fi
fi

# 启动开发服务器
echo "🔥 启动开发服务器..."
npm run dev