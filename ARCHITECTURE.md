# AI角色扮演社区平台架构设计文档

## 1. 系统概述

### 1.1 项目简介
本项目是一个基于Next.js 15的AI角色扮演社区平台，用户可以创建、分享和与AI角色进行互动对话。平台支持语音识别、语音合成、实时聊天等功能，提供丰富的角色定制选项和社交互动体验。

### 1.2 核心功能
- **AI角色创建与管理**：用户可创建自定义AI角色，设置性格、外观、声音等属性
- **智能对话系统**：基于大语言模型的自然对话交互
- **语音交互**：支持语音识别输入和语音合成输出
- **社区功能**：角色分享、点赞、收藏等社交功能
- **实时聊天**：支持与AI角色的实时对话体验

### 1.3 技术栈
- **前端框架**：Next.js 15 (App Router)
- **开发语言**：TypeScript 5
- **样式框架**：Tailwind CSS 4 + shadcn/ui
- **数据库**：Prisma ORM + SQLite
- **AI服务**：z-ai-web-dev-sdk
- **实时通信**：Socket.IO
- **语音技术**：Web Speech API
- **状态管理**：Zustand + TanStack Query

## 2. 系统架构设计

### 2.1 整体架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                        前端层 (Frontend)                        │
├─────────────────────────────────────────────────────────────────┤
│  Next.js 15 App Router                                           │
│  ├── 页面组件 (Pages)                                            │
│  │   ├── 首页 (/)                                              │
│  │   ├── 角色创建 (/create)                                     │
│  │   ├── 聊天界面 (/chat/[id])                                  │
│  │   ├── 我的角色 (/my-characters)                             │
│  │   └── 其他功能页面                                           │
│  │                                                              │
│  ├── 共享组件 (Components)                                      │
│  │   ├── UI组件库 (shadcn/ui)                                   │
│  │   ├── 语音识别 (SpeechRecognition)                           │
│  │   ├── 语音合成 (TextToSpeech)                               │
│  │   └── 业务组件                                               │
│  │                                                              │
│  ├── 状态管理 (State Management)                                │
│  │   ├── Zustand (客户端状态)                                   │
│  │   └── TanStack Query (服务器状态)                            │
│  │                                                              │
│  └── 实时通信 (Real-time)                                       │
│      └── Socket.IO Client                                       │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                        API层 (Backend)                          │
├─────────────────────────────────────────────────────────────────┤
│  Next.js API Routes                                             │
│  ├── 角色管理API                                                │
│  │   ├── /api/characters                                        │
│  │   ├── /api/characters/[id]                                   │
│  │   └── /api/characters/[id]/like                              │
│  │                                                              │
│  ├── 聊天管理API                                                │
│  │   ├── /api/chat-messages/[characterId]/messages              │
│  │   └── /api/chats/[chatId]                                    │
│  │                                                              │
│  ├── 用户功能API                                                │
│  │   ├── /api/my-characters                                     │
│  │   ├── /api/my-likes                                          │
│  │   └── /api/recent-chats                                      │
│  │                                                              │
│  ├── 语音处理API                                                │
│  │   ├── /api/speech-to-text                                    │
│  │   └── /api/text-to-speech                                   │
│  │                                                              │
│  └── 文件上传API                                                │
│      └── /api/upload                                            │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      数据层 (Data Layer)                       │
├─────────────────────────────────────────────────────────────────┤
│  Prisma ORM                                                    │
│  ├── 数据库模型 (Database Models)                              │
│  │   ├── User (用户)                                           │
│  │   ├── Character (角色)                                       │
│  │   ├── Chat (聊天会话)                                        │
│  │   ├── Message (消息)                                         │
│  │   └── Like (点赞)                                           │
│  │                                                              │
│  └── SQLite Database                                           │
│      ├── 数据持久化                                             │
│      ├── 关系管理                                               │
│      └── 查询优化                                               │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      外部服务 (External Services)               │
├─────────────────────────────────────────────────────────────────┤
│  ├── AI服务 (z-ai-web-dev-sdk)                                 │
│  │   ├── 聊天补全 (Chat Completions)                           │
│  │   ├── 图像生成 (Image Generation)                           │
│  │   └── 网络搜索 (Web Search)                                 │
│  │                                                              │
│  ├── 浏览器API (Browser APIs)                                   │
│  │   ├── Web Speech API (语音识别 & 合成)                       │
│  │   ├── MediaRecorder API (录音)                               │
│  │   └── File API (文件处理)                                    │
│  │                                                              │
│  └── 实时通信 (Real-time Communication)                          │
│      └── Socket.IO Server                                       │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 架构特点

#### 2.2.1 现代化全栈架构
- **Next.js 15 App Router**：采用最新的App Router架构，支持服务端组件、流式渲染等现代特性
- **TypeScript全栈**：从前端到后端完全使用TypeScript，提供类型安全保障
- **组件化设计**：基于shadcn/ui的组件库，确保UI一致性和可维护性

#### 2.2.2 性能优化
- **服务端渲染**：利用Next.js的SSR/SSG能力提升首屏加载速度
- **客户端状态管理**：使用Zustand和TanStack Query优化客户端状态
- **代码分割**：自动代码分割和懒加载，减少初始包大小

#### 2.2.3 可扩展性
- **模块化设计**：清晰的模块边界，便于功能扩展
- **API标准化**：RESTful API设计，支持第三方集成
- **数据库抽象**：Prisma ORM提供数据库无关性，便于迁移

## 3. 数据库架构设计

### 3.1 数据模型关系图

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│    User     │       │  Character  │       │    Chat     │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id          │───┐   │ id          │───┐   │ id          │
│ email       │   │   │ name        │   │   │ userId      │
│ name        │   │   │ description │   │   │ characterId │
│ avatar      │   │   │ avatar      │   │   │ title       │
│ credits     │   │   │ firstMessage│   │   │ isPinned    │
│ createdAt   │   │   │ categories  │   │   │ createdAt   │
│ updatedAt   │   │   │ visibility  │   │   │ updatedAt   │
└─────────────┘   │   │ gender      │   │   └─────────────┘
        │           │   │ sfw         │   │           │
        │           │   │ voice       │   │           │
        │           │   │ creatorId   │◀──┘           │
        │           │   │ createdAt   │               │
        │           │   │ updatedAt   │               │
        │           └─────────────┘               │
        │                   │                       │
        │                   │                       │
        │                   ▼                       ▼
        │           ┌─────────────┐       ┌─────────────┐
        │           │    Like     │       │   Message   │
        │           ├─────────────┤       ├─────────────┤
        └───────────│ id          │       │ id          │
                    │ userId      │       │ content     │
                    │ characterId │       │ role        │
                    │ createdAt   │       │ chatId      │
                    └─────────────┘       │ userId      │
                                │           │ characterId │
                                │           │ createdAt   │
                                │           └─────────────┘
                                │                   │
                                └───────────────────┘
```

### 3.2 核心数据模型

#### 3.2.1 用户模型 (User)
```sql
- id: String (主键, CUID)
- email: String (唯一, 用户登录标识)
- name: String (可选, 用户昵称)
- avatar: String (可选, 用户头像URL)
- credits: Int (默认20, 用户积分)
- createdAt: DateTime (创建时间)
- updatedAt: DateTime (更新时间)
```

**关系**：
- 一个用户可以创建多个角色 (1:N)
- 一个用户可以有多个聊天会话 (1:N)
- 一个用户可以点赞多个角色 (1:N)
- 一个用户可以发送多条消息 (1:N)

#### 3.2.2 角色模型 (Character)
```sql
- id: String (主键, CUID)
- name: String (角色名称)
- description: String (可选, 角色描述)
- avatar: String (可选, 角色头像URL)
- firstMessage: String (可选, 角色首条消息)
- categories: String (可选, 分类JSON数组)
- visibility: Visibility (可见性: PUBLIC/PRIVATE)
- gender: Gender (可选, 性别: MALE/FEMALE/OTHER)
- sfw: Boolean (默认true, 是否安全内容)
- voice: Voice (默认FEMALE_GENTLE, 语音类型)
- creatorId: String (创建者ID)
- createdAt: DateTime (创建时间)
- updatedAt: DateTime (更新时间)
```

**关系**：
- 一个角色属于一个用户 (N:1)
- 一个角色可以有多个聊天会话 (1:N)
- 一个角色可以被多个用户点赞 (1:N)
- 一个角色可以发送多条消息 (1:N)

#### 3.2.3 聊天会话模型 (Chat)
```sql
- id: String (主键, CUID)
- userId: String (用户ID)
- characterId: String (角色ID)
- title: String (可选, 聊天标题)
- isPinned: Boolean (默认false, 是否置顶)
- createdAt: DateTime (创建时间)
- updatedAt: DateTime (更新时间)
```

**关系**：
- 一个聊天会话属于一个用户 (N:1)
- 一个聊天会话属于一个角色 (N:1)
- 一个聊天会话包含多条消息 (1:N)

#### 3.2.4 消息模型 (Message)
```sql
- id: String (主键, CUID)
- content: String (消息内容)
- role: Role (默认USER, 消息角色)
- chatId: String (聊天会话ID)
- userId: String (可选, 用户ID)
- characterId: String (可选, 角色ID)
- createdAt: DateTime (创建时间)
```

**关系**：
- 一条消息属于一个聊天会话 (N:1)
- 一条消息可以属于一个用户 (N:1, 可选)
- 一条消息可以属于一个角色 (N:1, 可选)

#### 3.2.5 点赞模型 (Like)
```sql
- id: String (主键, CUID)
- userId: String (用户ID)
- characterId: String (角色ID)
- createdAt: DateTime (创建时间)
```

**关系**：
- 一个点赞属于一个用户 (N:1)
- 一个点赞属于一个角色 (N:1)
- 复合唯一约束: (userId, characterId)

### 3.3 枚举类型定义

#### 3.3.1 可见性枚举 (Visibility)
```typescript
enum Visibility {
  PUBLIC   // 公开角色，所有用户可见
  PRIVATE  // 私有角色，仅创建者可见
}
```

#### 3.3.2 性别枚举 (Gender)
```typescript
enum Gender {
  MALE    // 男性
  FEMALE  // 女性
  OTHER   // 其他
}
```

#### 3.3.3 语音类型枚举 (Voice)
```typescript
enum Voice {
  FEMALE_GENTLE    // 温柔女声
  FEMALE_BRIGHT    // 明亮女声
  FEMALE_MATURE    // 成熟女声
  MALE_DEEP        // 深沉男声
  MALE_WARM        // 温暖男声
  MALE_YOUNG       // 青年男声
  CHILD_CUTE       // 可爱童声
  ELDERLY_WARM     // 温暖老人声
  NEUTRAL_CALM     // 中性平静声
  ANIME_STYLE      // 动漫风格声
}
```

#### 3.3.4 角色枚举 (Role)
```typescript
enum Role {
  USER      // 用户消息
  ASSISTANT // AI助手消息
}
```

## 4. API架构设计

### 4.1 API设计原则

#### 4.1.1 RESTful设计
- 使用标准HTTP方法 (GET, POST, PUT, DELETE)
- 清晰的资源层级结构
- 统一的响应格式
- 适当的HTTP状态码

#### 4.1.2 错误处理
- 统一的错误响应格式
- 详细的错误信息
- 适当的HTTP状态码
- 客户端友好的错误消息

#### 4.1.3 安全性
- 输入验证和清理
- SQL注入防护
- 认证和授权
- 速率限制

### 4.2 API路由结构

#### 4.2.1 角色管理API

**获取角色列表**
```
GET /api/characters
```
**功能**：获取公开角色列表，支持分页和筛选
**参数**：
- `page`: 页码 (可选)
- `limit`: 每页数量 (可选)
- `category`: 分类筛选 (可选)
- `search`: 搜索关键词 (可选)

**响应**：
```json
{
  "characters": [
    {
      "id": "cmfzh9g5m000apltn88uhqe2p",
      "name": "莉莉丝",
      "description": "你此次面试的面试官",
      "avatar": "/uploads/avatar.jpg",
      "categories": ["anime", "professional"],
      "visibility": "PUBLIC",
      "gender": "FEMALE",
      "voice": "FEMALE_GENTLE",
      "creator": {
        "id": "cmfz9qsvt0000tyvmjqju8dci",
        "name": "lisi li"
      },
      "likesCount": 42,
      "chatsCount": 15,
      "isLiked": false
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100
  }
}
```

**获取单个角色**
```
GET /api/characters/[id]
```
**功能**：获取指定角色的详细信息

**创建角色**
```
POST /api/characters
```
**功能**：创建新的AI角色
**请求体**：
```json
{
  "name": "莉莉丝",
  "description": "你此次面试的面试官，性格严肃，语气冷峻",
  "firstMessage": "你好，我是莉莉丝，今天我们来聊聊技术问题。",
  "categories": ["professional", "interview"],
  "visibility": "PRIVATE",
  "gender": "FEMALE",
  "sfw": true,
  "voice": "FEMALE_GENTLE"
}
```

**更新角色**
```
PUT /api/characters/[id]
```
**功能**：更新指定角色的信息

**删除角色**
```
DELETE /api/characters/[id]
```
**功能**：删除指定角色

**点赞/取消点赞角色**
```
POST /api/characters/[id]/like
```
**功能**：对指定角色进行点赞或取消点赞

#### 4.2.2 聊天管理API

**获取聊天消息**
```
GET /api/chat-messages/[characterId]/messages
```
**功能**：获取与指定角色的聊天消息历史

**发送聊天消息**
```
POST /api/chat-messages/[characterId]/messages
```
**功能**：发送消息给AI角色并获取回复
**请求体**：
```json
{
  "content": "你好，我想了解一下这个职位",
  "isVoice": false
}
```

**获取聊天会话**
```
GET /api/chats/[chatId]
```
**功能**：获取指定聊天会话的信息

**置顶/取消置顶聊天**
```
POST /api/chats/[chatId]/pin
```
**功能**：置顶或取消置顶指定聊天会话

#### 4.2.3 用户功能API

**获取我的角色**
```
GET /api/my-characters
```
**功能**：获取当前用户创建的角色列表

**获取我喜欢的角色**
```
GET /api/my-likes
```
**功能**：获取当前用户点赞的角色列表

**获取最近聊天**
```
GET /api/recent-chats
```
**功能**：获取当前用户最近的聊天会话列表

#### 4.2.4 语音处理API

**语音转文字**
```
POST /api/speech-to-text
```
**功能**：将音频文件转换为文字
**请求体**：FormData包含音频文件
**响应**：
```json
{
  "text": "你好，我想和你聊天",
  "confidence": 0.95,
  "note": "This is a mock implementation"
}
```

**文字转语音**
```
POST /api/text-to-speech
```
**功能**：将文字转换为语音（当前使用浏览器Web Speech API）
**请求体**：
```json
{
  "text": "你好，我是AI助手",
  "voice": "FEMALE_GENTLE",
  "language": "zh-CN"
}
```

#### 4.2.5 文件上传API

**上传文件**
```
POST /api/upload
```
**功能**：上传文件（头像、图片等）
**请求体**：FormData包含文件
**响应**：
```json
{
  "url": "/uploads/filename.jpg",
  "filename": "filename.jpg",
  "size": 1024,
  "type": "image/jpeg"
}
```

### 4.3 统一响应格式

#### 4.3.1 成功响应
```json
{
  "success": true,
  "data": {},
  "message": "操作成功",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

#### 4.3.2 错误响应
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "请求参数验证失败",
    "details": {
      "field": "name",
      "message": "角色名称不能为空"
    }
  },
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 4.4 错误处理策略

#### 4.4.1 HTTP状态码
- `200 OK`: 请求成功
- `201 Created`: 资源创建成功
- `400 Bad Request`: 请求参数错误
- `401 Unauthorized`: 未授权
- `403 Forbidden`: 禁止访问
- `404 Not Found`: 资源不存在
- `422 Unprocessable Entity`: 验证失败
- `500 Internal Server Error`: 服务器内部错误

#### 4.4.2 错误代码
- `VALIDATION_ERROR`: 参数验证失败
- `AUTHENTICATION_ERROR`: 认证失败
- `AUTHORIZATION_ERROR`: 授权失败
- `NOT_FOUND_ERROR`: 资源不存在
- `DATABASE_ERROR`: 数据库错误
- `EXTERNAL_SERVICE_ERROR`: 外部服务错误
- `RATE_LIMIT_ERROR`: 速率限制

## 5. 前端架构设计

### 5.1 前端架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                        应用层 (App Layer)                      │
├─────────────────────────────────────────────────────────────────┤
│  ├── 页面路由 (Page Routes)                                    │
│  │   ├── layout.tsx (全局布局)                                 │
│  │   ├── page.tsx (首页)                                       │
│  │   ├── create/page.tsx (创建角色)                             │
│  │   ├── chat/[id]/page.tsx (聊天界面)                         │
│  │   ├── my-characters/page.tsx (我的角色)                      │
│  │   └── ... (其他页面)                                        │
│  │                                                              │
│  ├── 路由组 (Route Groups)                                     │
│  │   ├── (auth)/ (需要认证的页面)                              │
│  │   ├── (public)/ (公开页面)                                  │
│  │   └── api/ (API路由)                                        │
│  │                                                              │
│  └── 中间件 (Middleware)                                        │
│      ├── 认证中间件                                            │
│      ├── 权限中间件                                            │
│      └── 日志中间件                                            │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      组件层 (Component Layer)                  │
├─────────────────────────────────────────────────────────────────┤
│  ├── 页面组件 (Page Components)                                │
│  │   ├── HomePage                                              │
│  │   ├── CreateCharacterPage                                  │
│  │   ├── ChatPage                                              │
│  │   └── ...                                                   │
│  │                                                              │
│  ├── 业务组件 (Business Components)                            │
│  │   ├── CharacterCard                                        │
│  │   ├── ChatInterface                                        │
│  │   ├── CharacterForm                                       │
│  │   └── ...                                                   │
│  │                                                              │
│  ├── 通用组件 (Common Components)                              │
│  │   ├── SpeechRecognition                                    │
│  │   ├── TextToSpeech                                         │
│  │   ├── AudioRecorder                                        │
│  │   └── ...                                                   │
│  │                                                              │
│  └── UI组件库 (UI Component Library)                           │
│      ├── shadcn/ui Components                                  │
│      ├── Custom UI Components                                 │
│      └── Layout Components                                     │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    状态管理层 (State Management)               │
├─────────────────────────────────────────────────────────────────┤
│  ├── 客户端状态 (Client State)                                 │
│  │   ├── Zustand Store                                         │
│  │   │   ├── User Store (用户状态)                             │
│  │   │   ├── Character Store (角色状态)                        │
│  │   │   ├── Chat Store (聊天状态)                            │
│  │   │   └── UI Store (界面状态)                               │
│  │   │                                                         │
│  │   ├── Local State (组件本地状态)                            │
│  │   └── Context (React Context)                               │
│  │                                                             │
│  ├── 服务器状态 (Server State)                                │
│  │   ├── TanStack Query                                       │
│  │   │   ├── useQuery (数据查询)                              │
│  │   │   ├── useMutation (数据变更)                           │
│  │   │   └── useInfiniteQuery (无限查询)                      │
│  │   │                                                         │
│  │   ├── Cache Management (缓存管理)                           │
│  │   └── Background Updates (后台更新)                         │
│  │                                                             │
│  └── 持久化状态 (Persistent State)                            │
│      ├── LocalStorage (本地存储)                               │
│      ├── SessionStorage (会话存储)                             │
│      └── IndexedDB (索引数据库)                                │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    服务层 (Service Layer)                     │
├─────────────────────────────────────────────────────────────────┤
│  ├── API服务 (API Services)                                   │
│  │   ├── ApiService (通用API服务)                              │
│  │   ├── CharacterService (角色服务)                           │
│  │   ├── ChatService (聊天服务)                                │
│  │   └── ...                                                   │
│  │                                                             │
│  ├── 外部服务 (External Services)                              │
│  │   ├── AIService (AI服务)                                    │
│  │   ├── SpeechService (语音服务)                              │
│  │   └── UploadService (上传服务)                              │
│  │                                                             │
│  ├── 工具类 (Utilities)                                        │
│  │   ├── ValidationUtils (验证工具)                             │
│  │   ├── DateUtils (日期工具)                                  │
│  │   ├── FileUtils (文件工具)                                  │
│  │   └── ...                                                   │
│  │                                                             │
│  └── 常量配置 (Constants)                                      │
│      ├── APIEndpoints (API端点)                               │
│      ├── AppConstants (应用常量)                               │
│      └── ValidationRules (验证规则)                             │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                    样式层 (Styling Layer)                       │
├─────────────────────────────────────────────────────────────────┤
│  ├── 全局样式 (Global Styles)                                  │
│  │   ├── globals.css (全局CSS)                                 │
│  │   ├── tailwind.config.js (Tailwind配置)                     │
│  │   └── CSS Variables (CSS变量)                               │
│  │                                                             │
│  ├── 组件样式 (Component Styles)                               │
│  │   ├── CSS Modules (CSS模块)                                │
│  │   ├── Styled Components (样式组件)                         │
│  │   └── Tailwind Classes (Tailwind类)                        │
│  │                                                             │
│  ├── 主题系统 (Theme System)                                   │
│  │   ├── Light Theme (亮色主题)                                │
│  │   ├── Dark Theme (暗色主题)                                 │
│  │   └── Custom Themes (自定义主题)                            │
│  │                                                             │
│  └── 响应式设计 (Responsive Design)                            │
│      ├── Mobile First (移动优先)                               │
│      ├── Breakpoints (断点管理)                                │
│      └── Grid System (网格系统)                                │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 核心组件设计

#### 5.2.1 语音识别组件 (SpeechRecognition)

**功能**：
- 基于Web Speech API的实时语音识别
- 支持中文语音识别
- 提供录音状态反馈
- 错误处理和用户提示

**核心代码结构**：
```typescript
interface SpeechRecognitionProps {
  onSpeechResult: (text: string) => void
  onError?: (error: string) => void
  disabled?: boolean
}

export function SpeechRecognition({ onSpeechResult, onError, disabled }: SpeechRecognitionProps) {
  const [isListening, setIsListening] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isClient, setIsClient] = useState(false)
  const recognitionRef = useRef<SpeechRecognition | null>(null)
  
  // 客户端安全检查
  useEffect(() => {
    setIsClient(true)
  }, [])
  
  // 语音识别逻辑
  const initSpeechRecognition = () => {
    // 初始化Web Speech API
  }
  
  const startListening = () => {
    // 开始录音
  }
  
  const stopListening = () => {
    // 停止录音
  }
  
  // 渲染UI
  return (
    <div className="space-y-2">
      <Button onClick={handleClick} disabled={isProcessing}>
        {isListening ? <Square /> : <Mic />}
      </Button>
      <div className="text-xs text-muted-foreground">
        {isListening ? "正在听取您的语音..." : "点击麦克风开始说话"}
      </div>
    </div>
  )
}
```

#### 5.2.2 语音合成组件 (TextToSpeech)

**功能**：
- 基于Web Speech API的语音合成
- 支持多种语音类型
- 提供播放状态反馈
- 错误处理和降级方案

**核心代码结构**：
```typescript
interface TextToSpeechProps {
  text: string
  voice?: string
  language?: string
  autoPlay?: boolean
  onPlay?: () => void
  onPause?: () => void
  onEnd?: () => void
  onError?: (error: string) => void
}

export function TextToSpeech({ text, voice, language, autoPlay, ...events }: TextToSpeechProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  
  // 浏览器支持检查
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setIsSupported(true)
    }
  }, [])
  
  // 语音合成逻辑
  const playSpeech = () => {
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = language || 'zh-CN'
    utterance.pitch = getVoiceConfig(voice).pitch
    utterance.rate = getVoiceConfig(voice).rate
    
    // 设置事件监听器
    utterance.onstart = () => setIsPlaying(true)
    utterance.onend = () => setIsPlaying(false)
    
    window.speechSynthesis.speak(utterance)
  }
  
  // 渲染UI
  return (
    <Button onClick={handleClick} disabled={!isSupported || !text.trim()}>
      {isPlaying ? <Volume2 className="animate-pulse" /> : <Volume2 />}
    </Button>
  )
}
```

#### 5.2.3 聊天界面组件 (ChatPage)

**功能**：
- 实时聊天界面
- 消息历史显示
- 语音输入支持
- 语音播放支持
- 文件上传功能

**核心代码结构**：
```typescript
export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputMessage, setInputMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [character, setCharacter] = useState<Character | null>(null)
  
  // 消息发送
  const sendMessage = async (messageText?: string, userMessageId?: string) => {
    // 发送消息逻辑
  }
  
  // 语音识别处理
  const handleSpeechResult = async (text: string) => {
    // 语音识别结果处理
  }
  
  // 渲染聊天界面
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* 聊天头部 */}
      <div className="border-b p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Avatar>
              <AvatarImage src={character?.avatar} />
              <AvatarFallback>{character?.name?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <h2 className="font-semibold">{character?.name}</h2>
              <p className="text-sm text-muted-foreground">在线</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div key={message.id} className={`flex ${message.role === 'USER' ? 'justify-end' : 'justify-start'}`}>
            <div className="max-w-[70%] rounded-lg p-3">
              <p className="text-sm">{message.content}</p>
              <div className="flex items-center justify-between mt-2">
                <p className="text-xs opacity-70">
                  {new Date(message.createdAt).toLocaleTimeString()}
                </p>
                {message.role === 'ASSISTANT' && (
                  <TextToSpeech text={message.content} voice={character?.voice} />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* 输入区域 */}
      <div className="border-b p-4">
        <div className="flex items-center space-x-2">
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="输入消息..."
          />
          <SpeechRecognition
            onSpeechResult={handleSpeechResult}
            disabled={loading}
          />
          <Button onClick={() => sendMessage()} disabled={!inputMessage.trim() || loading}>
            <Send />
          </Button>
        </div>
      </div>
    </div>
  )
}
```

### 5.3 状态管理设计

#### 5.3.1 Zustand Store设计

**用户状态Store**：
```typescript
interface UserState {
  user: User | null
  isAuthenticated: boolean
  credits: number
  setUser: (user: User | null) => void
  updateCredits: (credits: number) => void
  logout: () => void
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  isAuthenticated: false,
  credits: 20,
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  updateCredits: (credits) => set({ credits }),
  logout: () => set({ user: null, isAuthenticated: false, credits: 20 })
}))
```

**角色状态Store**：
```typescript
interface CharacterState {
  characters: Character[]
  currentCharacter: Character | null
  isLoading: boolean
  setCharacters: (characters: Character[]) => void
  setCurrentCharacter: (character: Character | null) => void
  setLoading: (loading: boolean) => void
  addCharacter: (character: Character) => void
  updateCharacter: (id: string, updates: Partial<Character>) => void
  removeCharacter: (id: string) => void
}

export const useCharacterStore = create<CharacterState>((set) => ({
  characters: [],
  currentCharacter: null,
  isLoading: false,
  setCharacters: (characters) => set({ characters }),
  setCurrentCharacter: (currentCharacter) => set({ currentCharacter }),
  setLoading: (isLoading) => set({ isLoading }),
  addCharacter: (character) => set((state) => ({ 
    characters: [character, ...state.characters] 
  })),
  updateCharacter: (id, updates) => set((state) => ({
    characters: state.characters.map(char => 
      char.id === id ? { ...char, ...updates } : char
    )
  })),
  removeCharacter: (id) => set((state) => ({
    characters: state.characters.filter(char => char.id !== id)
  }))
}))
```

#### 5.3.2 TanStack Query设计

**角色查询**：
```typescript
export const useCharacters = (params?: {
  page?: number
  limit?: number
  category?: string
  search?: string
}) => {
  return useQuery({
    queryKey: ['characters', params],
    queryFn: async () => {
      const response = await fetch(`/api/characters?${new URLSearchParams(params as any)}`)
      return response.json()
    },
    keepPreviousData: true
  })
}

export const useCharacter = (id: string) => {
  return useQuery({
    queryKey: ['character', id],
    queryFn: async () => {
      const response = await fetch(`/api/characters/${id}`)
      return response.json()
    },
    enabled: !!id
  })
}

export const useCreateCharacter = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (characterData: CreateCharacterData) => {
      const response = await fetch('/api/characters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(characterData)
      })
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['characters'])
    }
  })
}
```

**聊天查询**：
```typescript
export const useChatMessages = (characterId: string) => {
  return useQuery({
    queryKey: ['chat-messages', characterId],
    queryFn: async () => {
      const response = await fetch(`/api/chat-messages/${characterId}/messages`)
      return response.json()
    },
    enabled: !!characterId,
    refetchInterval: 30000 // 30秒刷新一次
  })
}

export const useSendMessage = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ characterId, content }: { characterId: string; content: string }) => {
      const response = await fetch(`/api/chat-messages/${characterId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      })
      return response.json()
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries(['chat-messages', variables.characterId])
    }
  })
}
```

### 5.4 样式系统设计

#### 5.4.1 Tailwind CSS配置

**主题色彩系统**：
```javascript
// tailwind.config.js
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        // 自定义品牌色
        brand: {
          50: '#fef2f2',
          100: '#fee2e2',
          200: '#fecaca',
          300: '#fca5a5',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
          700: '#b91c1c',
          800: '#991b1b',
          900: '#7f1d1d',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}
```

**CSS变量定义**：
```css
/* src/app/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    --card: 0 0% 100%;
    --card-foreground: 222.2 84% 4.9%;
    --popover: 0 0% 100%;
    --popover-foreground: 222.2 84% 4.9%;
    --primary: 221.2 83.2% 53.3%;
    --primary-foreground: 210 40% 98%;
    --secondary: 210 40% 96%;
    --secondary-foreground: 222.2 84% 4.9%;
    --muted: 210 40% 96%;
    --muted-foreground: 215.4 16.3% 46.9%;
    --accent: 210 40% 96%;
    --accent-foreground: 222.2 84% 4.9%;
    --destructive: 0 84.2% 60.2%;
    --destructive-foreground: 210 40% 98%;
    --border: 214.3 31.8% 91.4%;
    --input: 214.3 31.8% 91.4%;
    --ring: 221.2 83.2% 53.3%;
    --radius: 0.5rem;
  }

  .dark {
    --background: 222.2 84% 4.9%;
    --foreground: 210 40% 98%;
    --card: 222.2 84% 4.9%;
    --card-foreground: 210 40% 98%;
    --popover: 222.2 84% 4.9%;
    --popover-foreground: 210 40% 98%;
    --primary: 217.2 91.2% 59.8%;
    --primary-foreground: 222.2 84% 4.9%;
    --secondary: 217.2 32.6% 17.5%;
    --secondary-foreground: 210 40% 98%;
    --muted: 217.2 32.6% 17.5%;
    --muted-foreground: 215 20.2% 65.1%;
    --accent: 217.2 32.6% 17.5%;
    --accent-foreground: 210 40% 98%;
    --destructive: 0 62.8% 30.6%;
    --destructive-foreground: 210 40% 98%;
    --border: 217.2 32.6% 17.5%;
    --input: 217.2 32.6% 17.5%;
    --ring: 224.3 76.3% 94.1%;
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground;
  }
}
```

#### 5.4.2 响应式设计

**断点系统**：
```javascript
// 断点定义
const breakpoints = {
  sm: '640px',   // 手机
  md: '768px',   // 平板
  lg: '1024px',  // 小桌面
  xl: '1280px',  // 桌面
  '2xl': '1536px' // 大桌面
}

// 响应式工具类
export const responsive = {
  mobile: 'max-sm:...',
  tablet: 'sm:...',
  desktop: 'lg:...',
  widescreen: 'xl:...'
}
```

**组件响应式示例**：
```typescript
// 角色卡片组件
export function CharacterCard({ character }: CharacterCardProps) {
  return (
    <Card className="w-full sm:w-80 md:w-96 lg:w-80">
      <CardHeader className="pb-2">
        <div className="flex items-center space-x-3">
          <Avatar className="h-12 w-12 sm:h-16 sm:w-16">
            <AvatarImage src={character.avatar} alt={character.name} />
            <AvatarFallback className="text-sm sm:text-base">
              {character.name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm sm:text-base truncate">
              {character.name}
            </h3>
            <p className="text-xs sm:text-sm text-muted-foreground truncate">
              {character.description}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-wrap gap-1 mb-3">
          {character.categories?.map((category) => (
            <Badge key={category} variant="secondary" className="text-xs">
              {category}
            </Badge>
          ))}
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs text-muted-foreground">
            <Heart className="h-3 w-3" />
            <span>{character.likesCount}</span>
          </div>
          <Button size="sm" className="text-xs px-3 py-1">
            聊天
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
```

## 6. 技术特色与创新点

### 6.1 技术特色

#### 6.1.1 现代化技术栈
- **Next.js 15 App Router**：采用最新的React服务端渲染架构
- **TypeScript全栈**：从前端到后端完全类型安全
- **Tailwind CSS 4**：最新的CSS框架，支持原子化CSS
- **shadcn/ui**：现代化的组件库，支持主题定制

#### 6.1.2 语音交互技术
- **Web Speech API**：浏览器原生语音识别和合成
- **实时语音转文字**：支持中文语音识别
- **多语音类型支持**：10种不同的语音风格
- **客户端语音处理**：无需外部服务依赖

#### 6.1.3 性能优化
- **服务端渲染**：提升首屏加载速度和SEO
- **代码分割**：自动懒加载和代码分割
- **缓存策略**：多层级缓存优化
- **图片优化**：使用Sharp进行图片处理

### 6.2 创新点

#### 6.2.1 AI角色定制系统
- **多维度角色属性**：性格、外观、声音等全方位定制
- **智能对话生成**：基于大语言模型的角色扮演
- **角色分享机制**：社区化的角色分享和发现

#### 6.2.2 语音交互体验
- **无缝语音交互**：从语音输入到语音输出的完整链路
- **个性化语音**：根据角色特征定制语音风格
- **实时反馈**：语音识别和播放状态的实时显示

#### 6.2.3 社区化功能
- **角色发现**：分类、搜索、推荐等发现机制
- **社交互动**：点赞、收藏、分享等社交功能
- **用户生成内容**：丰富的UGC生态

## 7. 部署架构设计

### 7.1 部署架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                        CDN层 (CDN Layer)                       │
├─────────────────────────────────────────────────────────────────┤
│  ├── 静态资源CDN                                                │
│  │   ├── 图片文件 (Images)                                      │
│  │   ├── CSS/JS文件                                            │
│  │   ├── 字体文件 (Fonts)                                       │
│  │   └── 音频文件 (Audio)                                       │
│  │                                                              │
│  └── 动态内容缓存                                                │
│      ├── API响应缓存                                           │
│      ├── 页面缓存                                               │
│      └── 数据缓存                                               │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      负载均衡层 (Load Balancer)                 │
├─────────────────────────────────────────────────────────────────┤
│  ├── 流量分发                                                    │
│  │   ├── 轮询分发 (Round Robin)                                 │
│  │   ├── 加权分发 (Weighted)                                    │
│  │   └── 健康检查 (Health Check)                               │
│  │                                                              │
│  └── SSL终止                                                    │
│      ├── HTTPS加密                                             │
│      ├── 证书管理                                               │
│      └── 安全策略                                               │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      应用服务器层 (App Server)                  │
├─────────────────────────────────────────────────────────────────┤
│  ├── Next.js应用实例                                            │
│  │   ├── 实例1 (Instance 1)                                     │
│  │   ├── 实例2 (Instance 2)                                     │
│  │   ├── 实例3 (Instance 3)                                     │
│  │   └── 实例N (Instance N)                                     │
│  │                                                              │
│  ├── 进程管理                                                    │
│  │   ├── PM2进程管理                                            │
│  │   ├── 自动重启                                               │
│  │   └── 日志管理                                               │
│  │                                                              │
│  └── 监控告警                                                    │
│      ├── 性能监控                                               │
│      ├── 错误监控                                               │
│      └── 告警通知                                               │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      数据层 (Data Layer)                       │
├─────────────────────────────────────────────────────────────────┤
│  ├── 主数据库                                                    │
│  │   ├── SQLite数据库                                           │
│  │   ├── 读写分离                                               │
│  │   └── 数据备份                                               │
│  │                                                              │
│  ├── 缓存层                                                      │
│  │   ├── Redis缓存                                              │
│  │   ├── 内存缓存                                               │
│  │   └── CDN缓存                                                │
│  │                                                              │
│  └── 文件存储                                                    │
│      ├── 对象存储 (Object Storage)                              │
│      ├── 文件系统                                               │
│      └── 备份存储                                               │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│                      外部服务 (External Services)               │
├─────────────────────────────────────────────────────────────────┤
│  ├── AI服务                                                      │
│  │   ├── z-ai-web-dev-sdk                                       │
│  │   ├── 模型服务                                               │
│  │   └── API网关                                                │
│  │                                                              │
│  ├── 监控服务                                                    │
│  │   ├── 性能监控                                               │
│  │   ├── 日志收集                                               │
│  │   └── 错误追踪                                               │
│  │                                                              │
│  └── 通知服务                                                    │
│      ├── 邮件通知                                               │
│      ├── 短信通知                                               │
│      └── 推送通知                                               │
└─────────────────────────────────────────────────────────────────┘
```

### 7.2 部署策略

#### 7.2.1 环境配置
- **开发环境**：本地开发，热重载
- **测试环境**：功能测试，性能测试
- **预生产环境**：生产环境镜像，压力测试
- **生产环境**：高可用部署，监控告警

#### 7.2.2 容器化部署
```dockerfile
# Dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build the application
RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

#### 7.2.3 CI/CD流程
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Run tests
      run: npm test
      
    - name: Build application
      run: npm run build
      
    - name: Build Docker image
      run: docker build -t ai-roleplay-app .
      
    - name: Deploy to production
      run: |
        # 部署逻辑
        docker push ai-roleplay-app:latest
        ssh production-server "docker pull ai-roleplay-app:latest && docker-compose up -d"
```

### 7.3 监控与运维

#### 7.3.1 性能监控
- **应用性能监控**：APM工具集成
- **数据库性能监控**：查询性能分析
- **网络性能监控**：响应时间、吞吐量
- **用户体验监控**：页面加载时间、交互响应

#### 7.3.2 日志管理
- **结构化日志**：JSON格式日志输出
- **日志收集**：集中式日志收集系统
- **日志分析**：日志搜索、分析、告警
- **日志归档**：长期存储和备份

#### 7.3.3 告警机制
- **错误告警**：应用错误、异常
- **性能告警**：响应时间、资源使用率
- **业务告警**：用户活跃度、转化率
- **系统告警**：服务器状态、网络连接

## 8. 安全架构设计

### 8.1 安全威胁分析

#### 8.1.1 常见安全威胁
- **SQL注入**：数据库查询注入攻击
- **XSS攻击**：跨站脚本攻击
- **CSRF攻击**：跨站请求伪造
- **文件上传漏洞**：恶意文件上传
- **API安全**：未授权访问、数据泄露

#### 8.1.2 数据安全风险
- **用户数据泄露**：个人信息、聊天记录
- **角色数据安全**：角色配置、用户生成内容
- **API密钥安全**：AI服务密钥管理
- **数据库安全**：数据备份、访问控制

### 8.2 安全防护措施

#### 8.2.1 应用层安全
```typescript
// 输入验证中间件
export const validateInput = (schema: any) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error } = schema.validate(req.body)
    if (error) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '输入验证失败',
          details: error.details
        }
      })
    }
    next()
  }
}

// SQL注入防护
export const sanitizeQuery = (query: string) => {
  // 使用参数化查询防止SQL注入
  return query.replace(/['";\\]/g, '')
}

// XSS防护
export const sanitizeHTML = (html: string) => {
  // 使用DOMPurify清理HTML
  return DOMPurify.sanitize(html)
}
```

#### 8.2.2 API安全
```typescript
// API速率限制
import rateLimit from 'express-rate-limit'

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100, // 限制每个IP 100次请求
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_ERROR',
      message: '请求过于频繁，请稍后再试'
    }
  }
})

// API认证中间件
export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]
  
  if (!token) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'AUTHENTICATION_ERROR',
        message: '访问令牌缺失'
      }
    })
  }
  
  jwt.verify(token, process.env.JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'AUTHENTICATION_ERROR',
          message: '无效的访问令牌'
        }
      })
    }
    req.user = user
    next()
  })
}
```

#### 8.2.3 数据安全
```typescript
// 数据加密
import crypto from 'crypto'

export const encryptData = (data: string, key: string) => {
  const iv = crypto.randomBytes(16)
  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv)
  let encrypted = cipher.update(data, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  return { encrypted, iv: iv.toString('hex') }
}

export const decryptData = (encrypted: string, key: string, iv: string) => {
  const decipher = crypto.createDecipheriv('aes-256-cbc', key, Buffer.from(iv, 'hex'))
  let decrypted = decipher.update(encrypted, 'hex', 'utf8')
  decrypted += decipher.final('utf8')
  return decrypted
}

// 敏感数据脱敏
export const maskSensitiveData = (data: any) => {
  const sensitiveFields = ['email', 'phone', 'password']
  return Object.keys(data).reduce((acc, key) => {
    acc[key] = sensitiveFields.includes(key) ? '***' : data[key]
    return acc
  }, {})
}
```

### 8.3 安全最佳实践

#### 8.3.1 开发安全
- **代码审查**：所有代码必须经过安全审查
- **依赖管理**：定期更新依赖，修复安全漏洞
- **环境变量**：敏感信息存储在环境变量中
- **错误处理**：不向客户端暴露敏感错误信息

#### 8.3.2 部署安全
- **HTTPS**：全站HTTPS加密
- **防火墙**：配置Web应用防火墙
- **访问控制**：限制管理后台访问
- **备份策略**：定期数据备份和恢复测试

#### 8.3.3 运维安全
- **日志审计**：定期审计访问日志
- **漏洞扫描**：定期安全漏洞扫描
- **应急响应**：安全事件应急响应计划
- **安全培训**：开发人员安全意识培训

## 9. 性能优化设计

### 9.1 性能优化策略

#### 9.1.1 前端性能优化
- **代码分割**：路由级别代码分割
- **懒加载**：图片、组件懒加载
- **缓存策略**：浏览器缓存、CDN缓存
- **资源优化**：图片压缩、字体优化

#### 9.1.2 后端性能优化
- **数据库优化**：索引优化、查询优化
- **API优化**：响应缓存、批量操作
- **并发处理**：异步处理、连接池
- **内存管理**：垃圾回收、内存泄漏检测

#### 9.1.3 网络性能优化
- **CDN加速**：静态资源CDN分发
- **压缩传输**：Gzip、Brotli压缩
- **HTTP/2**：多路复用、头部压缩
- **边缘计算**：边缘节点计算

### 9.2 性能监控指标

#### 9.2.1 前端性能指标
- **FCP**：First Contentful Paint (首屏内容绘制)
- **LCP**：Largest Contentful Paint (最大内容绘制)
- **FID**：First Input Delay (首次输入延迟)
- **CLS**：Cumulative Layout Shift (累积布局偏移)
- **TTI**：Time to Interactive (可交互时间)

#### 9.2.2 后端性能指标
- **响应时间**：API响应时间分布
- **吞吐量**：每秒请求数(QPS)
- **错误率**：HTTP错误率统计
- **资源使用**：CPU、内存、磁盘使用率
- **数据库性能**：查询时间、连接数

### 9.3 性能优化实施

#### 9.3.1 前端优化实施
```typescript
// 图片懒加载组件
export function LazyImage({ src, alt, ...props }: LazyImageProps) {
  const [isLoaded, setIsLoaded] = useState(false)
  const [isInView, setIsInView] = useState(false)
  
  const imgRef = useRef<HTMLImageElement>(null)
  
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true)
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.1 }
    )
    
    if (imgRef.current) {
      observer.observe(imgRef.current)
    }
    
    return () => {
      if (imgRef.current) {
        observer.unobserve(imgRef.current)
      }
    }
  }, [])
  
  return (
    <div className="relative overflow-hidden" {...props}>
      {isInView && (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          onLoad={() => setIsLoaded(true)}
          className={`transition-opacity duration-300 ${
            isLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
      {!isLoaded && (
        <div className="absolute inset-0 bg-gray-200 animate-pulse" />
      )}
    </div>
  )
}

// 路由级别代码分割
const CharacterPage = lazy(() => import('./CharacterPage'))
const ChatPage = lazy(() => import('./ChatPage'))
const CreatePage = lazy(() => import('./CreatePage'))

export function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Routes>
        <Route path="/character/:id" element={<CharacterPage />} />
        <Route path="/chat/:id" element={<ChatPage />} />
        <Route path="/create" element={<CreatePage />} />
      </Routes>
    </Suspense>
  )
}
```

#### 9.3.2 后端优化实施
```typescript
// 数据库查询优化
export const getCharactersWithPagination = async (params: {
  page: number
  limit: number
  category?: string
  search?: string
}) => {
  const { page, limit, category, search } = params
  const skip = (page - 1) * limit
  
  const where: any = {
    visibility: 'PUBLIC'
  }
  
  if (category) {
    where.categories = {
      contains: category
    }
  }
  
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } }
    ]
  }
  
  try {
    const [characters, total] = await Promise.all([
      db.character.findMany({
        where,
        skip,
        take: limit,
        include: {
          creator: {
            select: {
              id: true,
              name: true
            }
          },
          _count: {
            select: {
              likes: true,
              chats: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      }),
      db.character.count({ where })
    ])
    
    return {
      characters,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    }
  } catch (error) {
    console.error('Failed to get characters:', error)
    throw new Error('Failed to fetch characters')
  }
}

// API响应缓存
import NodeCache from 'node-cache'

const characterCache = new NodeCache({ stdTTL: 300 }) // 5分钟缓存

export const getCharacterById = async (id: string) => {
  const cacheKey = `character:${id}`
  
  // 检查缓存
  const cachedCharacter = characterCache.get(cacheKey)
  if (cachedCharacter) {
    return cachedCharacter
  }
  
  try {
    const character = await db.character.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            name: true
          }
        }
      }
    })
    
    if (character) {
      // 设置缓存
      characterCache.set(cacheKey, character)
    }
    
    return character
  } catch (error) {
    console.error('Failed to get character:', error)
    throw new Error('Failed to fetch character')
  }
}
```

#### 9.3.3 数据库优化实施
```sql
-- 创建索引优化查询性能
CREATE INDEX idx_character_visibility_created_at ON character(visibility, created_at DESC);
CREATE INDEX idx_character_creator_id ON character(creator_id);
CREATE INDEX idx_chat_user_id_character_id ON chat(user_id, character_id);
CREATE INDEX idx_message_chat_id_created_at ON message(chat_id, created_at ASC);
CREATE INDEX idx_like_user_id_character_id ON like(user_id, character_id);

-- 优化查询语句
-- 使用JOIN替代多个查询
SELECT 
  c.*,
  u.name as creator_name,
  COUNT(l.id) as likes_count,
  COUNT(ch.id) as chats_count
FROM character c
LEFT JOIN user u ON c.creator_id = u.id
LEFT JOIN like l ON c.id = l.character_id
LEFT JOIN chat ch ON c.id = ch.character_id
WHERE c.visibility = 'PUBLIC'
GROUP BY c.id
ORDER BY c.created_at DESC
LIMIT 20 OFFSET 0;
```

## 10. 扩展性与可维护性设计

### 10.1 扩展性设计

#### 10.1.1 水平扩展
- **无状态服务**：应用服务器无状态设计
- **负载均衡**：支持多实例负载均衡
- **数据库分片**：支持数据库水平分片
- **缓存集群**：支持分布式缓存

#### 10.1.2 功能扩展
- **插件化架构**：支持功能模块插件化
- **API版本控制**：支持API版本管理
- **微服务化**：支持向微服务架构演进
- **多语言支持**：支持国际化扩展

#### 10.1.3 业务扩展
- **多租户支持**：支持SaaS模式
- **角色权限系统**：支持细粒度权限控制
- **支付系统集成**：支持付费功能
- **第三方集成**：支持社交媒体登录

### 10.2 可维护性设计

#### 10.2.1 代码组织
- **模块化设计**：清晰的模块边界
- **组件化开发**：可复用的组件库
- **标准化规范**：代码风格、命名规范
- **文档完善**：API文档、开发文档

#### 10.2.2 测试策略
- **单元测试**：组件、工具函数测试
- **集成测试**：API集成测试
- **端到端测试**：用户流程测试
- **性能测试**：负载、压力测试

#### 10.2.3 监控告警
- **应用监控**：性能、错误监控
- **业务监控**：用户行为、业务指标
- **系统监控**：服务器、网络监控
- **日志管理**：集中式日志管理

### 10.3 技术债务管理

#### 10.3.1 代码质量
- **代码审查**：强制代码审查流程
- **静态分析**：ESLint、TypeScript检查
- **自动化测试**：CI/CD流水线测试
- **重构计划**：定期重构优化

#### 10.3.2 架构演进
- **技术栈升级**：定期评估和升级技术栈
- **架构重构**：根据业务发展重构架构
- **性能优化**：持续性能优化
- **安全加固**：定期安全评估和加固

## 11. 总结

### 11.1 架构优势

#### 11.1.1 技术优势
- **现代化技术栈**：采用最新的Web技术
- **全栈TypeScript**：类型安全保障
- **组件化架构**：高度可复用的组件系统
- **性能优化**：多层级性能优化策略

#### 11.1.2 业务优势
- **用户体验**：流畅的语音交互体验
- **功能丰富**：完整的AI角色扮演功能
- **社区生态**：活跃的用户社区
- **可扩展性**：支持业务快速扩展

#### 11.1.3 运维优势
- **部署简单**：容器化部署，易于维护
- **监控完善**：全方位监控告警
- **安全可靠**：多层安全防护
- **成本可控**：优化的资源使用

### 11.2 未来展望

#### 11.2.1 技术发展
- **AI技术演进**：更先进的AI模型集成
- **语音技术升级**：更自然的语音交互
- **实时通信增强**：更丰富的实时功能
- **移动端支持**：原生移动应用开发

#### 11.2.2 业务发展
- **商业化模式**：订阅制、付费功能
- **国际化扩展**：多语言、多地区支持
- **企业级应用**：B端解决方案
- **生态建设**：开发者平台、API开放

#### 11.2.3 社区发展
- **用户增长**：全球用户拓展
- **内容生态**：丰富的角色和内容
- **创作者经济**：角色创作者收益
- **社区治理**：社区规范和治理机制

这个AI角色扮演社区平台采用了现代化的技术架构，具有良好的扩展性、可维护性和安全性。通过精心的架构设计，系统能够支持大规模用户并发访问，提供流畅的语音交互体验，并为未来的业务发展奠定坚实的技术基础。