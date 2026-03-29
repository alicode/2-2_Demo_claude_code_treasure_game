import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useAuth } from '../context/AuthContext';
import type { AppScreen } from '../lib/types';

interface FormValues {
  username: string;
  password: string;
}

interface Props {
  mode: 'login' | 'register';
  onNavigate: (screen: AppScreen) => void;
}

export function AuthForm({ mode, onNavigate }: Props) {
  const { login, register } = useAuth();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>(mode);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register: formRegister, handleSubmit, reset, formState: { errors } } = useForm<FormValues>();

  const onSubmit = async (data: FormValues) => {
    setError('');
    setLoading(true);
    try {
      const result = activeTab === 'login'
        ? await login(data.username, data.password)
        : await register(data.username, data.password);

      if (result.success) {
        onNavigate('game');
      } else {
        setError(result.error ?? '操作失敗');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab as 'login' | 'register');
    setError('');
    reset();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex flex-col items-center justify-center p-8">
      <h1 className="text-4xl mb-8 text-amber-900">🏴‍☠️ Treasure Hunt 🏴‍☠️</h1>

      <Card className="w-full max-w-sm bg-amber-50/90 border-2 border-amber-300 shadow-xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-amber-800 text-center">帳號管理</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={handleTabChange}>
            <TabsList className="w-full mb-4">
              <TabsTrigger value="login" className="flex-1">登入</TabsTrigger>
              <TabsTrigger value="register" className="flex-1">註冊</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
                <div>
                  <Label htmlFor="login-username" className="text-amber-800">用戶名</Label>
                  <Input
                    id="login-username"
                    {...formRegister('username', { required: '請輸入用戶名' })}
                    placeholder="輸入用戶名"
                    className="mt-1 border-amber-300 focus:border-amber-500"
                  />
                  {errors.username && <p className="text-red-500 text-xs mt-1">{errors.username.message}</p>}
                </div>
                <div>
                  <Label htmlFor="login-password" className="text-amber-800">密碼</Label>
                  <Input
                    id="login-password"
                    type="password"
                    {...formRegister('password', { required: '請輸入密碼' })}
                    placeholder="輸入密碼"
                    className="mt-1 border-amber-300 focus:border-amber-500"
                  />
                  {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                </div>
                {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                <Button
                  type="submit"
                  className="w-full bg-amber-600 hover:bg-amber-700 text-white"
                  disabled={loading}
                >
                  {loading ? '登入中...' : '登入'}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
                <div>
                  <Label htmlFor="reg-username" className="text-amber-800">用戶名</Label>
                  <Input
                    id="reg-username"
                    {...formRegister('username', { required: '請輸入用戶名' })}
                    placeholder="設定用戶名"
                    className="mt-1 border-amber-300 focus:border-amber-500"
                  />
                  {errors.username && <p className="text-red-500 text-xs mt-1">{errors.username.message}</p>}
                </div>
                <div>
                  <Label htmlFor="reg-password" className="text-amber-800">密碼</Label>
                  <Input
                    id="reg-password"
                    type="password"
                    {...formRegister('password', { required: '請輸入密碼', minLength: { value: 4, message: '密碼至少需要4個字元' } })}
                    placeholder="設定密碼（至少4位）"
                    className="mt-1 border-amber-300 focus:border-amber-500"
                  />
                  {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                </div>
                {error && <p className="text-red-500 text-sm text-center">{error}</p>}
                <Button
                  type="submit"
                  className="w-full bg-amber-600 hover:bg-amber-700 text-white"
                  disabled={loading}
                >
                  {loading ? '註冊中...' : '註冊並開始遊戲'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <Button
            variant="ghost"
            className="w-full mt-3 text-amber-600 hover:text-amber-800 hover:bg-amber-100"
            onClick={() => onNavigate('main-menu')}
          >
            返回主選單
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
