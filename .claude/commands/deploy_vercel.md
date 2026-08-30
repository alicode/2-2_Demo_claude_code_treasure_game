Deploy this project's frontend to Vercel and return the live URL.

Follow these steps carefully and in order:

## Step 1 — Check Vercel CLI

Run: `which vercel || npx vercel --version`

If Vercel CLI is not installed globally, install it:
```bash
npm install -g vercel
```

## Step 2 — Check Vercel login status

Run: `vercel whoami`

If not logged in (command fails or shows "not logged in"), tell the user:
> Please run `! vercel login` in this chat to authenticate with Vercel, then re-run `/deploy_vercel`.
Stop here and wait.

## Step 3 — Build the frontend

Run from the project root:
```bash
npm run build
```

Confirm that `./build/` directory was created successfully. If the build fails, show the error and stop.

## Step 4 — Create vercel.json if it doesn't exist

Check if `vercel.json` exists in the project root. If not, create it with this content to handle SPA routing:
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "build",
  "framework": "vite",
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

## Step 5 — Deploy to Vercel

Run:
```bash
vercel --prod --yes
```

Wait for the command to complete. Parse the output to extract the production URL (it looks like `https://<project>.vercel.app`).

## Step 6 — Report the result

Report back to the user:
- The production URL where the project is live
- A note that the **backend (Flask API)** is NOT deployed — `/api/*` calls will fail until the backend is deployed separately (e.g., on Render or Railway) and the frontend API base URL is updated

Example final message:
```
部署成功！

前端網址：https://your-project.vercel.app

注意：Flask 後端尚未部署，遊戲的登入/註冊/分數功能目前無法使用。
如需完整功能，請另行部署 backend/ 到 Render 或 Railway，並更新前端的 API 位址。
```
