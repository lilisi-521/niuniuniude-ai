# Docker 完整部署指南

本指南将帮助您使用 Docker 容器化部署 Chat AI 应用。

## 📋 系统要求

- Docker 20.10+
- Docker Compose 2.0+
- 至少 1GB 可用内存
- 至少 2GB 可用磁盘空间

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone <repository-url>
cd chat-ai-project
```

### 2. 一键部署

```bash
# 给脚本执行权限
chmod +x docker-deploy.sh

# 运行部署脚本
./docker-deploy.sh
```

### 3. 访问应用

打开浏览器访问：http://localhost:3000

## 📁 项目结构

```
chat-ai-project/
├── Dockerfile              # 开发环境 Dockerfile
├── Dockerfile.prod         # 生产环境 Dockerfile
├── docker-compose.yml      # 开发环境配置
├── docker-compose.prod.yml # 生产环境配置
├── nginx.conf             # Nginx 配置
├── docker-deploy.sh       # 部署脚本
├── backup.sh              # 备份脚本
├── restore.sh             # 恢复脚本
├── db/                    # 数据库文件目录
├── public/uploads/        # 上传文件目录
└── backups/               # 备份文件目录
```

## 🔧 手动部署

### 开发环境

```bash
# 构建并启动
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down
```

### 生产环境

```bash
# 使用生产配置
docker-compose -f docker-compose.prod.yml up -d

# 包含反向代理
docker-compose -f docker-compose.prod.yml --profile proxy up -d
```

## ⚙️ 配置说明

### 环境变量

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| `NODE_ENV` | `production` | 运行环境 |
| `DATABASE_URL` | `file:./db/custom.db` | 数据库连接字符串 |
| `NEXT_TELEMETRY_DISABLED` | `1` | 禁用 Next.js 遥测 |
| `PORT` | `3000` | 应用端口 |
| `HOSTNAME` | `0.0.0.0` | 监听地址 |

### 端口配置

| 服务 | 容器端口 | 主机端口 | 说明 |
|------|----------|----------|------|
| 应用 | 3000 | 3000 | 主应用服务 |
| Nginx | 80/443 | 80/443 | 反向代理（可选） |

## 📊 监控和日志

### 查看容器状态

```bash
# 查看所有容器
docker-compose ps

# 查看资源使用
docker stats

# 查看健康状态
docker inspect chat-ai-app | grep -A 10 Health
```

### 日志管理

```bash
# 查看实时日志
docker-compose logs -f app

# 查看最近100行日志
docker-compose logs --tail 100 app

# 查看错误日志
docker-compose logs app | grep ERROR

# 导出日志
docker-compose logs app > app.log
```

### 性能监控

```bash
# 查看资源使用情况
docker stats chat-ai-app

# 查看容器详细信息
docker inspect chat-ai-app

# 进入容器调试
docker-compose exec app sh
```

## 💾 数据管理

### 备份数据

```bash
# 使用备份脚本
./backup.sh

# 手动备份数据库
docker exec chat-ai-app cat db/custom.db > backup-$(date +%Y%m%d).db

# 手动备份上传文件
tar -czf uploads-$(date +%Y%m%d).tar.gz public/uploads/
```

### 恢复数据

```bash
# 使用恢复脚本
./restore.sh

# 手动恢复数据库
docker exec -i chat-ai-app sh -c 'cat > db/custom.db' < backup-20231201.db

# 手动恢复上传文件
tar -xzf uploads-20231201.tar.gz
```

### 数据库管理

```bash
# 进入容器
docker-compose exec app sh

# 运行 Prisma 命令
npx prisma studio
npx prisma db push
npx prisma generate
```

## 🔒 安全配置

### 基础安全

1. **非 root 用户运行**
   - 容器已配置为使用非 root 用户

2. **网络安全**
   ```bash
   # 限制外部访问
   iptables -A INPUT -p tcp --dport 3000 -j DROP
   iptables -A INPUT -s 192.168.1.0/24 -p tcp --dport 3000 -j ACCEPT
   ```

3. **HTTPS 配置**
   ```bash
   # 生成 SSL 证书
   mkdir ssl
   openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
     -keyout ssl/key.pem -out ssl/cert.pem
   ```

### 高级安全

1. **环境变量加密**
   ```bash
   # 使用 docker secrets
   echo "database_password" | docker secret create db_password -
   ```

2. **网络隔离**
   ```yaml
   networks:
     app-network:
       internal: true
     proxy-network:
       external: true
   ```

3. **资源限制**
   ```yaml
   deploy:
     resources:
       limits:
         cpus: '2.0'
         memory: 2G
       reservations:
         cpus: '1.0'
         memory: 1G
   ```

## 🚀 扩展部署

### 多实例部署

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
    depends_on:
      - app
```

### 集群部署

```yaml
version: '3.8'
services:
  app:
    build: .
    deploy:
      mode: replicated
      replicas: 5
      update_config:
        parallelism: 2
        delay: 10s
      restart_policy:
        condition: on-failure
```

## 🐛 故障排除

### 常见问题

1. **容器启动失败**
   ```bash
   # 查看错误日志
   docker-compose logs app
   
   # 检查端口占用
   netstat -tulpn | grep :3000
   
   # 检查权限
   ls -la db/ public/uploads/
   ```

2. **数据库连接失败**
   ```bash
   # 检查数据库文件
   ls -la db/custom.db
   
   # 重新初始化数据库
   docker-compose exec app npx prisma db push
   
   # 检查环境变量
   docker-compose exec app env | grep DATABASE
   ```

3. **性能问题**
   ```bash
   # 查看资源使用
   docker stats
   
   # 查看容器日志
   docker-compose logs --tail 100 app
   
   # 重启容器
   docker-compose restart app
   ```

### 调试模式

```bash
# 启用调试模式
docker-compose run --rm \
  -e NODE_ENV=development \
  -e DEBUG=* \
  app sh

# 查看网络连接
docker network ls
docker network inspect chat-ai-project_chat-ai-network
```

## 📈 性能优化

### 构建优化

1. **多阶段构建**
   - 已在 Dockerfile.prod 中实现

2. **缓存优化**
   ```dockerfile
   COPY package*.json ./
   RUN npm ci
   COPY . .
   ```

3. **镜像大小优化**
   ```dockerfile
   RUN npm ci --only=production && npm cache clean --force
   ```

### 运行优化

1. **内存优化**
   ```yaml
   environment:
     - NODE_OPTIONS=--max-old-space-size=1024
   ```

2. **CPU 优化**
   ```yaml
   deploy:
     resources:
       limits:
         cpus: '2.0'
   ```

3. **网络优化**
   ```yaml
   networks:
     app-network:
       driver: bridge
       ipam:
         config:
           - subnet: 172.20.0.0/16
   ```

## 🔄 更新和维护

### 更新应用

```bash
# 拉取最新代码
git pull origin main

# 重新构建
docker-compose down
docker-compose up -d --build

# 清理旧镜像
docker image prune -f
```

### 定期维护

```bash
# 清理日志
docker-compose logs --tail 0 app > /dev/null

# 清理未使用的资源
docker system prune -f

# 更新基础镜像
docker pull node:18-alpine
```

## 📞 支持

如果遇到问题，请：

1. 查看日志：`docker-compose logs app`
2. 检查文档：`cat DOCKER_GUIDE.md`
3. 提交 Issue：在项目仓库中创建 Issue

---

## 📄 许可证

本项目采用 MIT 许可证。详情请参阅 LICENSE 文件。