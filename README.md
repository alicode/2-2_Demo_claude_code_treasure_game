# Use Claude Code to Explore and Develop the project 
### Download the zip file of branch 'initial'
https://github.com/uopsdod/claude_code_treasure_game/tree/initial

### initialize the context
/clear
/init: generate the CLAUDE.md to understand how this project works 

npm install
npm run dev'

### specify file to the current context 
> use @src/audios/chest_open.mp3 in the @src/App.tsx to play the sound effect of the chest being opened. do not do anything else.

### add more to the context
> check the comments of existing changes

type '#' first 
"Always add comments on the top of every new function in one line to summarize the usage and Must document the inputs and output parameters" 
> 2. Project memory

> use @src/audios/chest_open_with_evil_laugh.mp3 in the @src/App.tsx to play the sound effect of the chest with skeleton inside being opened  

> check the comments of existing changes

### use screenshot to develop intuitively 
> screenshot and mark the area you want the change to be. 
> [!image] show the results to be either: win, tie, loss in the circled place according to the final score 

### Challenge: change the hover mouse point icon
use the src/assets/key.png icon when the mouse hovers over the closed treasure box

### manage context 
/context 
54k/200k tokens (27%)

> (optional) go through the url recursively to understand everything about SQLite and add all information in the context. 
https://nodejs.org/docs/latest/api/sqlite.html                                                      

/compact

/context 
> 26k/200k tokens (13%)

/clear 

/context
> 16k/200k tokens (8%)

> "Check my project with AngularJS to see if any syntax error."

esc + esc > select a conversation to go back 

### Plan mode: 
make a commit to store the current state

shift + tab 
> "What database options I have to implement sign up and sign in flow?"
> "how about SQLite as local storage?"
> "use SQLite to build a simple sign up and sign in flow and store the game score for each signed in user. In addition, allow to play the game as guest mode without storing any data."

> Ctrl + T: See the To-Do List 

### Ultrathink 
revert back to previous git commit 

> "Ultrathink to use SQLite to build a simple sign up and sign in flow and store the game score for each signed in user. In addition, allow to play the game as guest mode without storing any data."

> Ctrl + T: See the To-Do List 

### custom command - Vercel deployment
- create folder: .claude/commands
- create file: deploy_vercel.md
- after creation, re-open a new claude code session

### custom command - Github Page deployment
- create folder: .claude/commands
- create file: deploy_github_page.md 
- after creation, re-open a new claude code session

## 雙模式執行方式

專案支援兩種部署／執行模式，由建置期環境變數 `VITE_DEPLOY_MODE` 決定：

| 模式 | `VITE_DEPLOY_MODE` | 資料存放位置 | 適用情境 |
|------|---------------------|--------------|----------|
| 靜態模式（static） | `static`（或不設定，預設值） | 瀏覽器 `localStorage` | 純前端部署，如 Vercel/GitHub Pages，無後端 |
| 前後端模式（backend） | `backend` | Flask + SQLite | 前端 + 後端都有部署，如 Vercel + Render |

兩種模式都會自動建立一個管理者帳號 **`admin` / `admin`**，登入後主選單會出現「管理後台」，可查看所有使用者與分數紀錄、新增/刪除使用者。

### 模式一：靜態模式（localStorage，本機開發預設）

不需要啟動後端，帳號與分數資料存在瀏覽器的 `localStorage`（換瀏覽器或清除網站資料會遺失）。

```bash
npm install
npm run dev          # http://localhost:3000
```

或建置後預覽：

```bash
npm run build
npm run preview
```

`VITE_DEPLOY_MODE` 不用特別設定（預設就是 `static`）。若要明確指定，可在專案根目錄建立 `.env`：

```bash
VITE_DEPLOY_MODE=static
```

### 模式二：前後端模式（Flask + SQLite）

需要兩個終端機同時啟動後端與前端。

**終端機 1 — 後端**
```bash
cd backend
uv sync --no-install-project   # 首次執行，建立 .venv 並安裝依賴
uv run python app.py           # http://localhost:5000
```

**終端機 2 — 前端**

在專案根目錄建立 `.env`（可參考 `.env.example`）：
```bash
VITE_DEPLOY_MODE=backend
VITE_API_BASE_URL=http://localhost:5000/api
```

本機開發時因為 `vite.config.ts` 已設定 `/api` proxy 轉發到 `http://localhost:5000`，`VITE_API_BASE_URL` 其實可以不設（留空即走 proxy）；只有在前後端分開部署到不同網域時（例如 Vercel + Render）才需要指定完整網址。

```bash
npm install
npm run dev          # http://localhost:3000
```

### 部署到雲端

- **只部署前端（靜態模式）**：`/deploy_vercel` 或 `/deploy_github_page` 皆可，`VITE_DEPLOY_MODE` 不設或設為 `static`。
- **前端 + 後端都部署**：後端先部署到 Render（見 `render.yaml`），拿到後端網址後，在 Vercel 專案的環境變數設定：
  - `VITE_DEPLOY_MODE=backend`
  - `VITE_API_BASE_URL=https://<你的後端>.onrender.com/api`
  
  然後重新部署前端（`/deploy_vercel`）。

> ⚠️ Render 免費方案的檔案系統是短暫的（non-persistent），SQLite 資料庫可能在重新部署或服務休眠喚醒後被清空；正式使用建議升級付費方案掛載 persistent disk，或改用 Render 提供的 Postgres。