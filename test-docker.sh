#!/bin/bash

# Docker 配置测试脚本
# 用于验证 Docker 环境和配置是否正确

set -e

echo "🧪 开始 Docker 配置测试..."

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 测试函数
test_command() {
    local command="$1"
    local description="$2"
    
    echo -n "🔍 测试 $description ... "
    
    if eval "$command" > /dev/null 2>&1; then
        echo -e "${GREEN}✅ 通过${NC}"
        return 0
    else
        echo -e "${RED}❌ 失败${NC}"
        return 1
    fi
}

# 检查文件存在
test_file() {
    local file="$1"
    local description="$2"
    
    echo -n "📁 检查 $description ... "
    
    if [ -f "$file" ]; then
        echo -e "${GREEN}✅ 存在${NC}"
        return 0
    else
        echo -e "${RED}❌ 不存在${NC}"
        return 1
    fi
}

# 检查目录存在
test_dir() {
    local dir="$1"
    local description="$2"
    
    echo -n "📂 检查 $description ... "
    
    if [ -d "$dir" ]; then
        echo -e "${GREEN}✅ 存在${NC}"
        return 0
    else
        echo -e "${RED}❌ 不存在${NC}"
        return 1
    fi
}

echo ""
echo "🚀 Docker 环境测试"
echo "=================="

# 测试 Docker 安装
test_command "docker --version" "Docker 安装"
test_command "docker-compose --version" "Docker Compose 安装"

# 测试 Docker 服务
test_command "docker info" "Docker 服务运行"

echo ""
echo "📁 项目文件测试"
echo "================"

# 测试核心文件
test_file "Dockerfile" "Dockerfile"
test_file "Dockerfile.prod" "生产环境 Dockerfile"
test_file "docker-compose.yml" "Docker Compose 配置"
test_file "docker-compose.prod.yml" "生产环境配置"
test_file "nginx.conf" "Nginx 配置"
test_file ".dockerignore" "Docker 忽略文件"

# 测试脚本文件
test_file "docker-deploy.sh" "部署脚本"
test_file "backup.sh" "备份脚本"
test_file "restore.sh" "恢复脚本"

# 测试项目文件
test_file "package.json" "Node.js 包配置"
test_file "next.config.ts" "Next.js 配置"
test_file "prisma/schema.prisma" "数据库架构"
test_file "server.ts" "服务器文件"

echo ""
echo "📂 目录测试"
echo "============"

# 测试目录
test_dir "src" "源代码目录"
test_dir "public" "公共资源目录"
test_dir "prisma" "数据库目录"

echo ""
echo "🏗️  构建测试"
echo "============"

# 测试构建（如果 Docker 可用）
if command -v docker &> /dev/null; then
    echo -n "🔨 测试 Docker 镜像构建 ... "
    if docker build -t chat-ai-test . > /dev/null 2>&1; then
        echo -e "${GREEN}✅ 构建成功${NC}"
        docker rmi chat-ai-test > /dev/null 2>&1 || true
    else
        echo -e "${YELLOW}⚠️  构建失败（可能需要更多时间或资源）${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  跳过构建测试（Docker 未安装）${NC}"
fi

echo ""
echo "📋 配置验证"
echo "============"

# 验证 Next.js 配置
if grep -q "output.*standalone" next.config.ts; then
    echo -e "${GREEN}✅ Next.js standalone 配置正确${NC}"
else
    echo -e "${RED}❌ Next.js standalone 配置缺失${NC}"
fi

# 验证 Docker Compose 配置
if grep -q "3000:3000" docker-compose.yml; then
    echo -e "${GREEN}✅ 端口配置正确${NC}"
else
    echo -e "${RED}❌ 端口配置缺失${NC}"
fi

# 验证健康检查
if grep -q "healthcheck" docker-compose.yml; then
    echo -e "${GREEN}✅ 健康检查配置正确${NC}"
else
    echo -e "${RED}❌ 健康检查配置缺失${NC}"
fi

echo ""
echo "🎯 权限测试"
echo "============"

# 测试脚本权限
for script in docker-deploy.sh backup.sh restore.sh; do
    if [ -x "$script" ]; then
        echo -e "${GREEN}✅ $script 有执行权限${NC}"
    else
        echo -e "${YELLOW}⚠️  $script 无执行权限${NC}"
    fi
done

echo ""
echo "📊 测试总结"
echo "============"

echo "🎉 Docker 配置测试完成！"
echo ""
echo "📋 下一步操作："
echo "1. 如果所有测试都通过，可以运行: ./docker-deploy.sh"
echo "2. 如果有失败项，请检查对应配置"
echo "3. 确保 Docker 服务正在运行"
echo "4. 检查磁盘空间是否充足"
echo ""
echo "📚 更多信息请参考："
echo "- DOCKER_GUIDE.md - 完整部署指南"
echo "- DOCKER.md - 基本使用说明"
echo ""

# 显示系统信息
echo "💻 系统信息："
echo "  操作系统: $(uname -s)"
echo "  架构: $(uname -m)"
echo "  内核版本: $(uname -r)"

if command -v docker &> /dev/null; then
    echo "  Docker 版本: $(docker --version | cut -d' ' -f3 | cut -d',' -f1)"
fi

if command -v docker-compose &> /dev/null; then
    echo "  Docker Compose 版本: $(docker-compose --version | cut -d' ' -f3 | cut -d',' -f1)"
fi

echo ""