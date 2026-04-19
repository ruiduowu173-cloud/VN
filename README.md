# 越南出行助手

前后端分离：Vue 3 + TypeScript + Vite（`frontend/`），Fastify + Prisma + MySQL（`backend/`）。UI 参照仓库根目录 [DESIGN.md](./DESIGN.md)（getdesign Apple 风）。

## 环境要求

- Node.js 20+
- MySQL 8.x（本地或 Docker）

## 数据库

1. 创建数据库 `vietnam_travel`（或自定名称，与 `DATABASE_URL` 一致）。
2. 复制 `backend/.env.example` 为 `backend/.env`，填写 `DATABASE_URL` 与 `JWT_SECRET`。
3. **若 `npx prisma migrate deploy` 报 P1000**：请检查系统或当前终端是否已设置 `DATABASE_URL`（例如曾为测试导出过 `mysql://root:x@...`），它会覆盖 `.env`；在 PowerShell 可先执行 `Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue` 再迁移。
4. 执行迁移：

```bash
cd backend
npm install
npx prisma migrate deploy
```

（首次需已创建空库 `vietnam_travel`，或让 DBA 授予账号建库权限。）

或使用 Docker 启动 MySQL（默认口令见 `docker-compose.yml`，请改为自己的并同步到 `DATABASE_URL`）：

```bash
docker compose up -d mysql
```

## 后端

```bash
cd backend
npm run dev
```

- 健康检查：<http://localhost:3000/health>
- 就绪（含数据库）：<http://localhost:3000/ready>

首个账号：`POST /auth/register`（仅当用户表为空时允许），之后请使用 `POST /auth/login`。

## 前端

```bash
cd frontend
npm install
npm run dev
```

默认请求后端 `http://localhost:3000`（见 `frontend/.env.development`）。

```bash
npm run build
```

## 目录说明

- `frontend/src/components/ui/`：苹果风基元（`AppScreen`、`GroupedSection` 等）。
- `frontend/src/lib/http.ts`：Axios 实例与 `Authorization`。
- `backend/prisma/schema.prisma`：业务表（短语、记账、行程、清单等），后续迭代在此扩展 API。
