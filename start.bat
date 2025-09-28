@echo off
chcp 65001 >nul
echo 🚀 开始启动项目...

:: 检查 Node.js 是否安装
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js 未安装，请先安装 Node.js
    pause
    exit /b 1
)

:: 检查 npm 是否安装
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ npm 未安装，请先安装 npm
    pause
    exit /b 1
)

echo ✅ Node.js 版本: 
node --version
echo ✅ npm 版本: 
npm --version

echo 📦 安装项目依赖...
npm install

:: 检查是否有 Prisma 配置
if exist "prisma" (
    echo 🗄️ 设置 Prisma 数据库...
    
    :: 生成 Prisma 客户端
    npx prisma generate
    
    :: 推送数据库架构
    npx prisma db push
    
    :: 检查是否有种子文件
    if exist "seed.ts" (
        echo 🌱 运行种子数据...
        npx tsx seed.ts
    )
)

echo 🔥 启动开发服务器...
npm run dev

pause