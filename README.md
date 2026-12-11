# 智教云平台（EduMind AI）

基于 **Next.js 16 + React 19 + TypeScript** 的 AI 智能学习平台。暗色玻璃拟态界面 + 霓虹光效，包含课程库、知识点掌握度、随堂测验、笔记、成就与学习报告。

## 亮点

- **暗色 / 浅色双主题**：一键切换，状态持久化
- **课程库**：搜索、难度筛选、进度联动
- **知识点掌握度**：逐个标记掌握，进度自动按掌握比例计算
- **随堂测验**：即时判分 + 逐题解析 + 成绩记录
- **学习笔记**：按课程记录，支持删除
- **成就体系**：8 个成就，达成即解锁
- **学习内容**：点开始/继续学习进入，左侧目录逐节阅读，可返回原页面
- **进度累计**：进度只增不减，按真实学习会话累计；`dailyLog` 记录每日学习量，趋势图取真实数据
- **学习报告**：近 7 天时长、知识点分布、测验记录
- **AI 助教**：接入通义千问（默认 `qwen-plus`，失败自动降级 `qwen-flash`），真实作答并渲染 Markdown
- **知识图谱**：React Flow 可视化知识点网络

## 技术栈

- 框架：Next.js 16（App Router）、React 19、TypeScript
- UI：Ant Design 6、自定义 CSS 设计系统（玻璃拟态 / 光斑背景）
- 图表：@ant-design/plots、@xyflow/react
- 状态：Zustand + persist
- 鉴权：JWT（jsonwebtoken 签发、jose 中间件校验）
- 存储：内存 Mock（`lib/memory-store.ts`、`lib/redis.ts`）

## 本地启动

```bash
# 依赖存在 peer 版本冲突，需要 legacy 参数
npm install --legacy-peer-deps

npm run dev        # http://localhost:3000

npm run build      # 生产构建
npm run start      # 启动生产产物
npm run lint       # ESLint
```

## 环境变量（.env）

复制 `.env.example` 为 `.env` 后按需填写：

| 变量 | 说明 |
| --- | --- |
| `DATABASE_URL` | 数据库连接串（当前未使用） |
| `REDIS_URL` | Redis 连接串（当前为 Mock） |
| `JWT_SECRET` | JWT 签发密钥，生产环境务必替换 |
| `JWT_EXPIRES_IN` | 令牌有效期，默认 `7d` |
| `DASHSCOPE_API_KEY` | 阿里云百炼 API Key，未配置时走演示回答 |
| `QWEN_MODEL` | 通义千问模型名，默认 `qwen-plus` |
| `SMS_*` / `TENCENT_*` | 短信服务配置（当前为内存模拟） |

## 目录结构

```
app/
├── layout.tsx                # 根布局（Providers 注入主题）
├── globals.css               # 设计变量 + 玻璃拟态 + 动效
├── page.tsx                  # 入口：按登录态跳转
├── login/page.tsx            # 登录页（品牌区 + 表单）
├── dashboard/page.tsx        # 学习中心（概览）
├── courses/page.tsx          # 课程库（搜索 / 筛选）
├── course/[id]/page.tsx      # 课程详情（知识点 / 测验 / 笔记）
├── learn/[id]/page.tsx       # 学习内容（知识点目录 + 逐节阅读 + 学习计时）
├── quiz/[id]/page.tsx        # 随堂测验（判分 + 解析）
├── assistant/page.tsx        # AI 助教对话
├── graph/page.tsx            # 知识图谱
├── report/page.tsx           # 学习报告（图表 + 成就墙）
├── components/
│   ├── Providers.tsx         # 主题上下文 + ConfigProvider
│   ├── AppShell.tsx          # 侧边栏 / 顶栏 / 鉴权守卫
│   ├── StatCard.tsx          # 统计卡片
│   ├── AIChat/MarkdownMessage.tsx
│   └── KnowledgeGraph/DynamicGraph.tsx
├── store/useLearningStore.ts # 课程进度 / 掌握度 / 笔记 / 成就
└── api/                      # auth / sms / ai 接口
lib/
├── types.ts                  # 共享类型
├── data/courses.ts           # 5 门课程 + 知识点 + 题库
├── data/achievements.ts      # 成就定义
├── study-stats.ts            # 学习统计 / 活动记录（localStorage）
└── use-back.ts               # 返回上一页（带兜底路由）
middleware.ts                 # API 路由 JWT 校验
```

## 说明

- 演示版本：登录接口跳过了真实验证码校验，用户与学习数据保存在内存 / localStorage，重启后不持久化。
- 正式环境需补齐：验证码校验、数据库持久化、接口入参校验、密钥与敏感信息隔离。
