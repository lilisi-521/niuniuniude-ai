# 项目使用指南

## 🚀 快速开始

### 方式一：Docker 运行（推荐）

#### 环境要求
- Docker 和 Docker Compose

#### 一键部署
```bash
# 使用部署脚本（推荐）
./docker-deploy.sh

# 或手动运行
docker-compose up -d
```

#### Docker 常用命令
```bash
# 启动服务
docker-compose up -d

# 查看日志
docker-compose logs -f

# 停止服务
docker-compose down

# 重启服务
docker-compose restart

# 进入容器
docker-compose exec app sh
```

### 方式二：本地开发

#### 环境要求
- Node.js 18.0 或更高版本
- npm 或 yarn 包管理器

#### 安装依赖
```bash
npm install
# 或
yarn install
```

#### 启动开发服务器
```bash
npm run dev
# 或
yarn dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

## 📋 可用脚本

### 本地开发脚本
```bash
# 开发模式（带热重载和日志）
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm start

# 代码检查
npm run lint

# 数据库操作
npm run db:push      # 推送数据库架构
npm run db:generate  # 生成 Prisma 客户端
npm run db:migrate   # 运行数据库迁移
npm run db:reset     # 重置数据库
```

### Docker 脚本
```bash
# 一键部署
./docker-deploy.sh

# 启动容器
./docker-start.sh

# 测试 Docker 环境
./test-docker.sh
```

## 🗄️ 数据库配置

### Docker 环境（自动配置）
Docker 环境已预配置 SQLite 数据库，无需额外设置。数据存储在 `./db/custom.db`。

### 本地开发环境

#### 1. 配置环境变量
创建 `.env.local` 文件：
```env
DATABASE_URL="file:./db/custom.db"
NEXTAUTH_SECRET="your-nextauth-secret"
NEXTAUTH_URL="http://localhost:3000"
```

#### 2. 初始化数据库
```bash
# 创建数据库目录
mkdir -p db

# 生成 Prisma 客户端
npm run db:generate

# 推送数据库架构
npm run db:push

# 查看数据库（可选）
npx prisma studio
```

## 🔐 身份验证设置

在 `.env.local` 中配置认证提供商：
```env
# Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# GitHub OAuth
GITHUB_ID="your-github-client-id"
GITHUB_SECRET="your-github-client-secret"
```

## 🎨 开发指南

### 添加新页面
在 `src/app/` 目录下创建新文件夹和 `page.tsx` 文件：
```typescript
// src/app/example/page.tsx
export default function ExamplePage() {
  return <div>新页面</div>
}
```

### 创建组件
在 `src/components/` 目录下创建组件：
```typescript
// src/components/example-component.tsx
export function ExampleComponent() {
  return <div>示例组件</div>
}
```

### 使用 UI 组件
```typescript
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export function MyComponent() {
  return (
    <Card>
      <Button>点击我</Button>
    </Card>
  )
}
```

### 状态管理
使用 Zustand 创建状态存储：
```typescript
// src/lib/store.ts
import { create } from 'zustand'

interface AppState {
  count: number
  increment: () => void
}

export const useAppStore = create<AppState>((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
}))
```

### 表单处理
使用 React Hook Form + Zod：
```typescript
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

const schema = z.object({
  name: z.string().min(1, "姓名必填"),
})

export function MyForm() {
  const form = useForm({
    resolver: zodResolver(schema),
  })
  
  return (
    <form onSubmit={form.handleSubmit(console.log)}>
      <input {...form.register("name")} />
    </form>
  )
}
```

## 🌍 国际化

### 配置语言
在 `src/i18n/` 目录下添加翻译文件：
```json
// src/i18n/zh.json
{
  "welcome": "欢迎",
  "hello": "你好 {name}"
}
```

### 使用翻译
```typescript
import { useTranslations } from 'next-intl'

export function MyComponent() {
  const t = useTranslations()
  return <h1>{t('welcome')}</h1>
}
```

## 📊 数据获取

### 使用 TanStack Query
```typescript
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'

export function DataComponent() {
  const { data, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => axios.get('/api/users').then(res => res.data)
  })
  
  if (isLoading) return <div>加载中...</div>
  return <div>{JSON.stringify(data)}</div>
}
```

## 🚀 部署

### Docker 部署（推荐）
```bash
# 生产环境部署
docker-compose -f docker-compose.prod.yml up -d

# 或使用部署脚本
./docker-deploy.sh
```

### Vercel 部署
1. 推送代码到 GitHub
2. 在 Vercel 中导入项目
3. 配置环境变量
4. 部署

### 传统部署
```bash
# 构建项目
npm run build

# 启动生产服务器
npm start
```

### 数据备份与恢复
```bash
# 备份数据库
./backup.sh

# 恢复数据库
./restore.sh
```

## 🔧 常见问题

### Docker 相关

#### 端口冲突
修改 `docker-compose.yml` 中的端口映射：
```yaml
ports:
  - "3001:3000"  # 改为其他端口
```

#### 权限问题
```bash
# 设置目录权限
sudo chown -R $USER:$USER db/
sudo chown -R $USER:$USER public/uploads/
```

#### 容器无法启动
```bash
# 查看日志
docker-compose logs app

# 重新构建
docker-compose down
docker-compose up -d --build
```

### 本地开发

#### 端口冲突
修改 `server.ts` 中的端口配置或使用环境变量：
```bash
PORT=3001 npm run dev
```

#### 数据库连接失败
```bash
# 检查数据库文件
ls -la db/

# 重新初始化
npm run db:push
```

#### 样式问题
确保 Tailwind CSS 配置正确，重启开发服务器。

## 📁 项目结构说明

```
├── src/
│   ├── app/                 # Next.js App Router 页面
│   │   ├── api/            # API 路由
│   │   ├── chat/           # 聊天页面
│   │   ├── create/         # 创建角色页面
│   │   ├── globals.css     # 全局样式
│   │   ├── layout.tsx      # 根布局
│   │   └── page.tsx        # 首页
│   ├── components/          # 可复用组件
│   │   ├── ui/             # shadcn/ui 组件库
│   │   ├── auth/           # 认证相关组件
│   │   └── *.tsx           # 功能组件
│   ├── contexts/           # React Context
│   ├── hooks/              # 自定义 Hooks
│   └── lib/                # 工具函数和配置
├── prisma/                 # 数据库架构
├── public/                 # 静态资源
│   └── uploads/           # 用户上传文件
├── db/                     # SQLite 数据库文件
├── docker-compose.yml      # Docker Compose 配置
├── Dockerfile             # Docker 镜像配置
├── server.ts              # 自定义服务器
└── 各种配置文件
```

## 📚 相关文档

- [Docker 部署指南](./DOCKER.md)
- [架构说明](./ARCHITECTURE.md)
- [麦克风权限修复](./MICROPHONE_PERMISSION_FIX.md)
