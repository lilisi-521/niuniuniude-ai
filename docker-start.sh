#!/bin/bash

# 等待数据库初始化
echo "Waiting for database to be ready..."
sleep 2

# 运行数据库迁移
echo "Running database migrations..."
npx prisma db push

# 启动应用
echo "Starting the application..."
exec node server.js