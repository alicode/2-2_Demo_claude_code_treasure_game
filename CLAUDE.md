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

全端架構：React + TypeScript 前端（Vite）+ Python Flask 後端。

**API 通訊：** 前端透過 REST API 呼叫後端，開發時 Vite proxy 將 `/api/*` 轉發至 `http://localhost:5000`。
**認證：** JWT token 存於 `localStorage`（key: `treasure-game-token`），有效期 24 小時。

### 後端 (backend/)

- `app.py` — Flask 進入點，路由定義，CORS 設定
- `database.py` — SQLite 操作層（`treasure_game.db` 自動建立）
- `auth.py` — JWT 建立/驗證/`require_auth` 裝飾器
- `pyproject.toml` — uv 管理，依賴：Flask、flask-cors、PyJWT、werkzeug

**API 端點：**

| 端點 | 方法 | 認證 | 說明 |
|------|------|------|------|
| `/api/register` | POST | 無 | 回傳 `{token, user}` 201 |
| `/api/login` | POST | 無 | 回傳 `{token, user}` 200 |
| `/api/me` | GET | JWT | 回傳 `{id, username, created_at}` 200 |
| `/api/scores` | POST | JWT | `{score, result}` → 儲存 201 |
| `/api/scores` | GET | JWT | 回傳 `{scores: [...]}` 200 |

密碼以 werkzeug `pbkdf2:sha256`（帶鹽值）雜湊儲存。

### 前端 Screen flow

`App.tsx` 管理畫面導航（`AppScreen` type in `src/lib/types.ts`）：
`main-menu` → `login` / `register` → `game` → `game-over` → `score-history`

- `src/lib/api.ts` — fetch 封裝層，統一 JWT 管理（`getToken/setToken/clearToken` + 5 個 API 函數）
- `src/context/AuthContext.tsx` — 認證狀態 + 分數緩存（`scoreCache` state），保持 `getScoreHistory()` 同步介面
- `src/components/` — MainMenu, AuthForm, GameScreen, GameOverScreen, ScoreHistory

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
