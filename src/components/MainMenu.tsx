import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { useAuth } from '../context/AuthContext';
import type { AppScreen } from '../lib/types';

interface Props {
  onNavigate: (screen: AppScreen) => void;
}

export function MainMenu({ onNavigate }: Props) {
  const { currentUser, logout, isDbReady, isAdmin } = useAuth();

  if (!isDbReady) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex items-center justify-center">
        <p className="text-amber-800 text-lg">載入中...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex flex-col items-center justify-center p-8">
      <div className="text-center mb-8">
        <h1 className="text-5xl mb-3 text-amber-900">🏴‍☠️ Treasure Hunt 🏴‍☠️</h1>
        <p className="text-amber-700">開箱尋寶，挑戰你的運氣！</p>
      </div>

      <Card className="w-full max-w-sm bg-amber-50/90 border-2 border-amber-300 shadow-xl">
        <CardHeader className="text-center pb-2">
          {currentUser ? (
            <CardTitle className="text-amber-800 text-lg">
              歡迎回來，{currentUser.username}！
            </CardTitle>
          ) : (
            <CardTitle className="text-amber-800 text-lg">主選單</CardTitle>
          )}
        </CardHeader>
        <CardContent className="flex flex-col gap-3 pt-2">
          {currentUser ? (
            <>
              <Button
                className="w-full bg-amber-600 hover:bg-amber-700 text-white text-base py-5"
                onClick={() => onNavigate('game')}
              >
                開始遊戲
              </Button>
              <Button
                variant="outline"
                className="w-full border-amber-400 text-amber-800 hover:bg-amber-100 text-base py-5"
                onClick={() => onNavigate('score-history')}
              >
                查看歷史分數
              </Button>
              {isAdmin && (
                <Button
                  variant="outline"
                  className="w-full border-amber-400 text-amber-800 hover:bg-amber-100 text-base py-5"
                  onClick={() => onNavigate('admin')}
                >
                  管理後台
                </Button>
              )}
              <Button
                variant="ghost"
                className="w-full text-amber-600 hover:text-amber-800 hover:bg-amber-100"
                onClick={logout}
              >
                登出
              </Button>
            </>
          ) : (
            <>
              <Button
                className="w-full bg-amber-600 hover:bg-amber-700 text-white text-base py-5"
                onClick={() => onNavigate('login')}
              >
                登入
              </Button>
              <Button
                variant="outline"
                className="w-full border-amber-400 text-amber-800 hover:bg-amber-100 text-base py-5"
                onClick={() => onNavigate('register')}
              >
                註冊新帳號
              </Button>
              <div className="flex items-center gap-2 my-1">
                <div className="flex-1 h-px bg-amber-200" />
                <span className="text-amber-500 text-xs">或</span>
                <div className="flex-1 h-px bg-amber-200" />
              </div>
              <Button
                variant="ghost"
                className="w-full text-amber-600 hover:text-amber-800 hover:bg-amber-100"
                onClick={() => onNavigate('game')}
              >
                以訪客身份遊玩（不儲存分數）
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
