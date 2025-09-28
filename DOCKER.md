# Docker 部署指南

本项目支持使用 Docker 进行容器化部署。

## 快速开始

### 1. 构建并运行容器

```bash
# 构建镜像
docker build -t chat-ai-app .

# 运行容器
docker run -d -p 3000:3000 --name chat-ai chat-ai-app
```

### 2. 使用 Docker Compose（推荐）

```bash
# 启动服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

## 配置说明

### 环境变量

- `NODE_ENV`: 运行环境（production/development）
- `DATABASE_URL`: 数据库连接字符串
- `NEXT_TELEMETRY_DISABLED`: 禁用 Next.js 遥测（推荐设置为 1）

### 端口配置

- 容器内部端口：3000
- 主机端口：3000（可通过 docker-compose.yml 修改）

### 数据持久化

项目使用以下卷来持久化数据：

- `db`: 存储 SQLite 数据库文件
- `public/uploads`: 存储用户上传的文件

## 健康检查

容器包含健康检查，会定期检查 `/api/health` 端点：

```bash
# 检查容器健康状态
docker ps
docker inspect chat-ai_app_1
```

## 日志查看

```bash
# 查看实时日志
docker-compose logs -f app

# 查看特定时间段的日志
docker-compose logs --since 1h app

# 查看错误日志
docker-compose logs app | grep ERROR
```

## 数据库管理

如果需要直接操作数据库：

```bash
# 进入容器
docker exec -it chat-ai_app_1 sh

# 运行 Prisma 命令
npx prisma studio
npx prisma db push
```

## 更新部署

```bash
# 拉取最新代码
git pull origin main

# 重新构建并启动
docker-compose down
docker-compose up -d --build
```

## 故障排除

### 常见问题

1. **端口冲突**
   ```bash
   # 修改 docker-compose.yml 中的端口映射
   ports:
     - "3001:3000"  # 改为其他端口
   ```

2. **权限问题**
   ```bash
   # 确保数据目录有正确的权限
   sudo chown -R $USER:$USER db/
   sudo chown -R $USER:$USER public/uploads/
   ```

3. **数据库连接失败**
   ```bash
   # 检查数据库文件是否存在
   ls -la db/
   
   # 重新初始化数据库
   docker exec chat-ai_app_1 npx prisma db push
   ```

### 调试模式

如果需要调试，可以修改环境变量：

```yaml
environment:
  - NODE_ENV=development
  - DEBUG=*
```

## 备份和恢复

### 备份数据

```bash
# 备份数据库
docker exec chat-ai_app_1 cat db/custom.db > backup-$(date +%Y%m%d).db

# 备份上传文件
tar -czf uploads-$(date +%Y%m%d).tar.gz public/uploads/
```

### 恢复数据

```bash
# 恢复数据库
docker exec -i chat-ai_app_1 sh -c 'cat > db/custom.db' < backup-20231201.db

# 恢复上传文件
tar -xzf uploads-20231201.tar.gz
```

## 性能优化

### 资源限制

可以在 docker-compose.yml 中添加资源限制：

```yaml
deploy:
  resources:
    limits:
      cpus: '1.0'
      memory: 1G
    reservations:
      cpus: '0.5'
      memory: 512M
```

### 多实例部署

对于生产环境，可以使用负载均衡：

```yaml
version: '3.8'
services:
  app:
    build: .
    deploy:
      replicas: 3
    # ... 其他配置
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
```

## 安全建议

1. **使用非 root 用户**
   - 容器已配置为使用非 root 用户运行

2. **网络安全**
   - 在生产环境中使用防火墙
   - 考虑使用 HTTPS 反向代理

3. **数据安全**
   - 定期备份数据库
   - 敏感信息使用环境变量存储

4. **更新维护**
   - 定期更新基础镜像
   - 监控安全漏洞