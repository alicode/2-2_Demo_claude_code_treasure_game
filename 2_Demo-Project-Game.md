# Treasure Box Game — 專案流程圖

## 前端畫面流程（Screen Flow）

```mermaid
flowchart TD
    Start([啟動 App]) --> MainMenu[main-menu<br/>主選單]

    MainMenu -->|選擇登入| Login[login<br/>登入表單]
    MainMenu -->|選擇註冊| Register[register<br/>註冊表單]
    MainMenu -->|訪客模式| Game[game<br/>遊戲畫面]

    Login -->|登入成功| Game
    Register -->|註冊成功| Game
    Login -->|返回| MainMenu
    Register -->|返回| MainMenu

    Game -->|遊戲結束| GameOver[game-over<br/>結算畫面]

    GameOver -->|再玩一次| Game
    GameOver -->|查看歷史分數<br/>需登入| ScoreHistory[score-history<br/>分數紀錄]
    GameOver -->|返回主選單| MainMenu

    ScoreHistory -->|返回| MainMenu
```

## 全端請求流程（含後端 API 與驗證）

```mermaid
flowchart TD
    subgraph Frontend["前端 (React + TypeScript, Vite)"]
        UI[UI Components<br/>MainMenu / AuthForm / GameScreen / GameOverScreen / ScoreHistory]
        AuthCtx[AuthContext<br/>認證狀態 + scoreCache]
        API[api.ts<br/>fetch 封裝層 + JWT 管理]
    end

    subgraph Backend["後端 (Python Flask)"]
        Routes[app.py<br/>路由 + CORS]
        AuthPy[auth.py<br/>JWT 建立/驗證<br/>require_auth 裝飾器]
        DB[(database.py<br/>SQLite<br/>treasure_game.db)]
    end

    UI --> AuthCtx --> API
    API -->|"POST /api/register"| Routes
    API -->|"POST /api/login"| Routes
    API -->|"GET /api/me (JWT)"| Routes
    API -->|"POST /api/scores (JWT)"| Routes
    API -->|"GET /api/scores (JWT)"| Routes

    Routes --> AuthPy
    AuthPy -->|驗證/簽發 JWT| Routes
    Routes --> DB
    DB -->|使用者/分數資料| Routes
    Routes -->|"{token, user} / {scores}"| API

    API -->|setToken 存入 localStorage<br/>key: treasure-game-token| AuthCtx
```

## 登入 → 遊戲 → 儲存分數 時序圖

```mermaid
sequenceDiagram
    participant U as 使用者
    participant FE as 前端 (AuthForm/GameScreen)
    participant API as api.ts
    participant BE as Flask app.py
    participant Auth as auth.py
    participant DB as SQLite

    U->>FE: 輸入帳號密碼並登入
    FE->>API: login(username, password)
    API->>BE: POST /api/login
    BE->>DB: 查詢使用者 (pbkdf2:sha256 驗證密碼)
    DB-->>BE: 使用者資料
    BE->>Auth: 建立 JWT (24 小時效期)
    Auth-->>BE: token
    BE-->>API: 200 {token, user}
    API->>API: setToken() 存入 localStorage
    API-->>FE: 登入成功
    FE-->>U: 導向 game 畫面

    U->>FE: 開寶箱 / 完成遊戲
    FE->>API: saveScore(score, result)
    API->>BE: POST /api/scores (帶 JWT)
    BE->>Auth: require_auth 驗證 token
    Auth-->>BE: 驗證通過
    BE->>DB: 寫入分數紀錄
    DB-->>BE: 成功
    BE-->>API: 201 Created
    API->>API: 重新載入 scoreCache
    API-->>FE: 儲存完成
    FE-->>U: 顯示 game-over 結算畫面
```
