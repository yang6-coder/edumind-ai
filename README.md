# 智教云平台（EduMind AI）

基于 **Next.js 16 + React 19 + TypeScript** 的 AI 智能学习平台演示项目，包含手机号登录、AI 助教问答、学习中心、知识图谱、学习报告与个人中心等模块。

## 技术栈

- 框架：Next.js 16（App Router）、React 19、TypeScript
- UI：Ant Design 6、Tailwind CSS 4、@xyflow/react（知识图谱）、@ant-design/plots（图表）
- 状态管理：Zustand（学习进度本地持久化）
- 鉴权：JWT（jsonwebtoken 签发，jose 中间件校验）
- AI：OpenAI SDK 接入阿里云通义千问 DashScope（模型 `qwen-turbo`）
- 存储：当前使用内存 Mock（`lib/memory-store.ts`、`lib/redis.ts`），未连接真实数据库

## 本地启动

```bash
# 安装依赖（本项目依赖存在 peer 版本冲突，需加 legacy 参数）
npm install --legacy-peer-deps

# 开发模式
npm run dev

# 生产构建
npm run build

# 启动生产产物
npm run start
```

浏览器访问 http://localhost:3000

## 环境变量（.env）

| 变量 | 说明 |
| --- | --- |
| `DATABASE_URL` | 数据库连接串（当前未使用） |
| `REDIS_URL` | Redis 连接串（当前未使用，代码为 Mock 实现） |
| `JWT_SECRET` | JWT 签发密钥，生产环境务必更换为强随机值 |
| `JWT_EXPIRES_IN` | 令牌有效期，默认 `7d` |
| `DASHSCOPE_API_KEY` | 阿里云百炼 / 通义千问 API Key，未配置时 AI 接口回退模拟回答 |
| `SMS_*` / `TENCENT_*` | 腾讯云短信配置（当前短信为内存模拟，未真实下发） |

## 目录结构

```
app/
├── page.tsx                  # 根路由：按登录态跳转工作台 / 登录页
├── login/page.tsx            # 手机号 + 验证码登录 / 注册
├── dashboard/page.tsx        # 工作台（学习中心 / AI 助手 / 知识图谱 / 学习报告 / 个人中心）
├── api/
│   ├── auth/login/route.ts   # 登录，签发 JWT
│   ├── sms/send/route.ts     # 生成并缓存 6 位验证码
│   └── ai/chat/route.ts      # 转发通义千问，失败回退模拟回答
├── components/
│   ├── AIChat/MarkdownMessage.tsx        # AI 回答 Markdown + 代码高亮
│   └── KnowledgeGraph/DynamicGraph.tsx    # 知识图谱（React Flow）
└── store/useLearningStore.ts            # Zustand 课程进度 / 学时
lib/
├── memory-store.ts           # 用户与验证码内存存储
└── redis.ts                  # Mock Redis 客户端
middleware.ts                 # API 路由 JWT 鉴权中间件
```

## 说明

- 当前为演示版本：登录接口跳过了真实验证码校验，用户与学习数据保存在内存 / 浏览器 localStorage，重启后不持久化。
- 若用于正式环境，需补齐：验证码校验、数据库持久化、接口入参校验、密钥与敏感信息隔离等。
