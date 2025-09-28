#!/bin/bash

# 恢复脚本
# 用于从备份恢复应用数据和数据库

set -e

BACKUP_DIR="./backups"

echo "🔄 开始恢复..."

# 检查备份目录
if [ ! -d "$BACKUP_DIR" ]; then
    echo "❌ 备份目录不存在: $BACKUP_DIR"
    exit 1
fi

# 显示可用备份
echo "📋 可用备份:"
ls -la "$BACKUP_DIR"/chat-ai-backup-*.db 2>/dev/null || echo "⚠️  没有找到数据库备份"

if [ $? -ne 0 ]; then
    echo "❌ 没有找到可用的备份"
    exit 1
fi

# 让用户选择备份
echo ""
read -p "请输入要恢复的备份文件名（例如: chat-ai-backup-20231201_120000.db）: " BACKUP_FILE

if [ -z "$BACKUP_FILE" ]; then
    echo "❌ 未指定备份文件"
    exit 1
fi

BACKUP_PATH="$BACKUP_DIR/$BACKUP_FILE"

if [ ! -f "$BACKUP_PATH" ]; then
    echo "❌ 备份文件不存在: $BACKUP_PATH"
    exit 1
fi

# 确认恢复
echo ""
echo "⚠️  警告：这将覆盖当前的数据！"
echo "备份文件: $BACKUP_PATH"
read -p "确认恢复吗？(y/N): " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ 恢复已取消"
    exit 1
fi

# 停止服务
echo "🛑 停止服务..."
docker-compose down

# 创建数据库目录
mkdir -p db

# 恢复数据库
echo "💾 恢复数据库..."
cp "$BACKUP_PATH" "db/custom.db"
chmod 644 "db/custom.db"
echo "✅ 数据库恢复完成"

# 恢复上传文件（如果存在）
UPLOADS_BACKUP="${BACKUP_FILE%.db}-uploads.tar.gz"
UPLOADS_PATH="$BACKUP_DIR/$UPLOADS_BACKUP"

if [ -f "$UPLOADS_PATH" ]; then
    echo "📁 恢复上传文件..."
    mkdir -p public/uploads
    tar -xzf "$UPLOADS_PATH" -C public/
    echo "✅ 上传文件恢复完成"
else
    echo "⚠️  未找到上传文件备份，跳过"
fi

# 恢复配置文件（如果存在）
CONFIG_BACKUP="${BACKUP_FILE%.db}-config.tar.gz"
CONFIG_PATH="$BACKUP_DIR/$CONFIG_BACKUP"

if [ -f "$CONFIG_PATH" ]; then
    echo "⚙️  恢复配置文件..."
    tar -xzf "$CONFIG_PATH" -C ./
    echo "✅ 配置文件恢复完成"
else
    echo "⚠️  未找到配置文件备份，跳过"
fi

# 设置权限
echo "🔐 设置权限..."
chmod -R 755 db
chmod -R 755 public/uploads

# 重启服务
echo "🚀 重启服务..."
docker-compose up -d

# 等待服务启动
echo "⏳ 等待服务启动..."
sleep 10

# 检查服务状态
echo "🔍 检查服务状态..."
if docker-compose ps | grep -q "healthy"; then
    echo "✅ 服务运行正常"
else
    echo "⚠️  服务可能还在启动中"
fi

echo ""
echo "🎉 恢复完成！"
echo "📍 访问地址: http://localhost:3000"
echo ""