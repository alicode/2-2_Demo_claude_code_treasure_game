# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### 前端
```bash
npm install       # 安裝前端依賴
npm run dev       # 啟動前端開發伺服器 http://localhost:3000
npm run build     # 建置前端到 ./build/
```

### 後端
```bash
cd backend
uv sync --no-install-project   # 建立 .venv 並安裝 Python 依賴（首次執行）
uv run python app.py           # 啟動 Flask API 伺服器 http://localhost:5000
```

### 同時啟動（需兩個終端機）
```
終端機 1: cd backend && uv run python app.py
終端機 2: npm run dev
```

No test runner, TypeScript compiler check, or linter is configured in this project.

## Architecture

全端架構：React + TypeScript 前端（Vite）+ Python Flask 後端，支援兩種部署模式（見下）。

**部署模式（`VITE_DEPLOY_MODE`）：**
- `static`（預設，未設定時）— 純前端部署（如 Vercel 純靜態），帳號與分數存於瀏覽器 `localStorage`，密碼用瀏覽器原生 `crypto.subtle`（SHA-256 + salt）雜湊。實作見 `src/lib/localStore.ts`。**限制：** 資料僅存在單一瀏覽器，換裝置/換瀏覽器看不到歷史資料。
- `backend` — 前端呼叫 Flask + SQLite 後端（需另外設定 `VITE_API_BASE_URL`），密碼用 werkzeug `pbkdf2:sha256` 雜湊。
- 兩種模式的公開介面完全一致（`src/lib/api.ts` 依 `VITE_DEPLOY_MODE` 分派到 HTTP 呼叫或 `localStore.ts`），`AuthContext`/元件不需關心目前是哪個模式。

**API 通訊（backend 模式）：** 前端透過 REST API 呼叫後端，開發時 Vite proxy 將 `/api/*` 轉發至 `http://localhost:5000`。
**認證：** JWT token（backend 模式）或 base64 編碼的假 token（static 模式）皆存於 `localStorage`（key: `treasure-game-token`，管理於 `src/lib/token.ts`）；backend 模式 JWT 有效期 24 小時。

**管理者帳號：** 兩種模式都會自動 seed 一個 `admin/admin` 帳號（`is_admin: true`）。管理者登入後主選單會出現「管理後台」入口（`src/components/AdminPanel.tsx`），可查看所有使用者與分數紀錄、刪除使用者（不可刪除自己或最後一個管理者）。

### 後端 (backend/)

- `app.py` — Flask 進入點，路由定義，CORS 設定
- `database.py` — SQLite 操作層（`treasure_game.db` 自動建立）
- `auth.py` — JWT 建立/驗證/`require_auth` 裝飾器
- `pyproject.toml` — uv 管理，依賴：Flask、flask-cors、gunicorn、PyJWT、werkzeug

**API 端點：**

| 端點 | 方法 | 認證 | 說明 |
|------|------|------|------|
| `/api/register` | POST | 無 | 回傳 `{token, user}` 201 |
| `/api/login` | POST | 無 | 回傳 `{token, user}` 200 |
| `/api/me` | GET | JWT | 回傳 `{id, username, created_at, is_admin}` 200 |
| `/api/scores` | POST | JWT | `{score, result}` → 儲存 201 |
| `/api/scores` | GET | JWT | 回傳 `{scores: [...]}` 200 |
| `/api/admin/users` | GET | JWT + admin | 回傳 `{users: [...]}` 200 |
| `/api/admin/users/<id>` | DELETE | JWT + admin | 刪除使用者（不可刪自己/最後一個 admin）200 |
| `/api/admin/scores` | GET | JWT + admin | 回傳所有使用者分數（含 username）200 |

密碼以 werkzeug `pbkdf2:sha256`（帶鹽值）雜湊儲存。`init_db()` 會自動 seed `admin/admin`（`is_admin=1`）。`require_admin` 裝飾器（`auth.py`）需接在 `@require_auth` 之後使用。

### 前端 Screen flow

`App.tsx` 管理畫面導航（`AppScreen` type in `src/lib/types.ts`）：
`main-menu` → `login` / `register` → `game` → `game-over` → `score-history`；管理者另可從 `main-menu` 進入 `admin`。

- `src/lib/token.ts` — token 存取（`getToken/setToken/clearToken`），供 `api.ts` 與 `localStore.ts` 共用，避免循環依賴
- `src/lib/api.ts` — 依 `VITE_DEPLOY_MODE` 分派到 HTTP 呼叫或 `localStore.ts` 的邊界層，對外函式簽名固定：`apiRegister/apiLogin/apiMe/apiSaveScore/apiGetScores/apiAdminListUsers/apiAdminDeleteUser/apiAdminGetAllScores`
- `src/lib/localStore.ts` — static 模式的 localStorage 實作（同上函式的 local 版本 + `crypto.subtle` 密碼雜湊 + admin seed）
- `src/context/AuthContext.tsx` — 認證狀態 + 分數緩存（`scoreCache` state），保持 `getScoreHistory()` 同步介面；額外導出 `isAdmin`
- `src/components/` — MainMenu, AuthForm, GameScreen, GameOverScreen, ScoreHistory, AdminPanel

**分數緩存策略：** `AuthContext` 在登入/初始化時預載分數至 `scoreCache`，`saveScore()` 呼叫 API 後重新載入緩存，`getScoreHistory()` 直接回傳 state（同步）。

### Static assets

- `src/assets/` — chest images (`treasure_closed.png`, `treasure_opened.png`, `treasure_opened_skeleton.png`, `key.png`)
- `src/audios/` — sound effects (`chest_open.mp3`, `chest_open_with_evil_laugh.mp3`)
- `src/results/` — `key_hover.png`
- Asset imports use `figma:asset/` protocol, resolved to `src/assets/` via aliases in `vite.config.ts`

### UI & styling

- `src/components/ui/` — shadcn/ui components (Radix UI + Tailwind); treat as a library, don't modify
- Tailwind CSS via `src/index.css` and `src/styles/globals.css`
- Path alias `@` maps to `src/`
- Animations via `motion/react` (the `motion` package, not `framer-motion`)

**Vite config note:** `vite.config.ts` includes versioned package aliases (e.g. `'vaul@1.1.2': 'vaul'`) — Figma-generated pattern; do not remove them.

### Deployment

- `/deploy_vercel` (custom slash command, `.claude/commands/deploy_vercel.md`) builds and deploys only the **frontend** to Vercel (`vercel.json` sets `outputDirectory: build`).
- The Flask backend is not deployed by this command — after a Vercel deploy, `/api/*` calls fail until `backend/` is hosted separately (e.g. Render/Railway) and the frontend's API base URL is updated.
