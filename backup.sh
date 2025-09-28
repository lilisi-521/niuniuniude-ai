#!/bin/bash

# 备份脚本
# 用于备份应用数据和数据库

set -e

BACKUP_DIR="./backups"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_NAME="chat-ai-backup-$DATE"

echo "🔄 开始备份..."

# 创建备份目录
mkdir -p "$BACKUP_DIR"

# 停止服务
echo "🛑 停止服务..."
docker-compose down

# 备份数据库
echo "💾 备份数据库..."
if [ -f "db/custom.db" ]; then
    cp "db/custom.db" "$BACKUP_DIR/${BACKUP_NAME}.db"
    echo "✅ 数据库备份完成: $BACKUP_DIR/${BACKUP_NAME}.db"
else
    echo "⚠️  数据库文件不存在，跳过数据库备份"
fi

# 备份上传文件
echo "📁 备份上传文件..."
if [ -d "public/uploads" ]; then
    tar -czf "$BACKUP_DIR/${BACKUP_NAME}-uploads.tar.gz" -C public uploads/
    echo "✅ 上传文件备份完成: $BACKUP_DIR/${BACKUP_NAME}-uploads.tar.gz"
else
    echo "⚠️  上传目录不存在，跳过上传文件备份"
fi

# 备份配置文件
echo "⚙️  备份配置文件..."
tar -czf "$BACKUP_DIR/${BACKUP_NAME}-config.tar.gz" \
    docker-compose.yml \
    docker-compose.prod.yml \
    nginx.conf \
    .env 2>/dev/null || echo "⚠️  部分配置文件不存在"

# 清理旧备份（保留最近7天）
echo "🧹 清理旧备份..."
find "$BACKUP_DIR" -name "chat-ai-backup-*" -type f -mtime +7 -delete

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
echo "🎉 备份完成！"
echo "📦 备份文件位置: $BACKUP_DIR"
echo "📋 备份内容:"
ls -la "$BACKUP_DIR/"*"$BACKUP_NAME"*
echo ""

# 显示备份文件大小
echo "📊 备份文件大小:"
for file in "$BACKUP_DIR/"*"$BACKUP_NAME"*; do
    if [ -f "$file" ]; then
        size=$(du -h "$file" | cut -f1)
        echo "  $file: $size"
    fi
done