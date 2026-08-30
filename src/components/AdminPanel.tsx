import { useEffect, useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from './ui/table';
import { useAuth } from '../context/AuthContext';
import { apiAdminListUsers, apiAdminDeleteUser, apiAdminGetAllScores } from '../lib/api';
import type { AppScreen, User, GameScore } from '../lib/types';

interface Props {
  onNavigate: (screen: AppScreen) => void;
}

const resultLabels = { win: '獲勝', loss: '失敗', tie: '平局' };
const resultColors = { win: 'text-green-600', loss: 'text-red-600', tie: 'text-yellow-600' };

export function AdminPanel({ onNavigate }: Props) {
  const { currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [scores, setScores] = useState<(GameScore & { username: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadAll() {
    setLoading(true);
    const [usersRes, scoresRes] = await Promise.all([apiAdminListUsers(), apiAdminGetAllScores()]);
    if (usersRes.success && usersRes.users) setUsers(usersRes.users);
    if (scoresRes.success && scoresRes.scores) setScores(scoresRes.scores);
    if (!usersRes.success) setError(usersRes.error ?? '載入使用者失敗');
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleDelete(userId: User['id']) {
    setError(null);
    const res = await apiAdminDeleteUser(userId);
    if (!res.success) {
      setError(res.error ?? '刪除失敗');
      return;
    }
    await loadAll();
  }

  const formatDate = (isoString: string) =>
    new Date(isoString).toLocaleString('zh-TW', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex flex-col items-center p-8">
      <h1 className="text-4xl mb-6 text-amber-900">管理後台</h1>

      {error && (
        <p className="w-full max-w-2xl text-red-600 bg-red-50 border border-red-200 rounded px-4 py-2 mb-4 text-sm">
          {error}
        </p>
      )}

      <Card className="w-full max-w-2xl bg-amber-50/90 border-2 border-amber-300 shadow-xl mb-6">
        <CardHeader className="pb-2">
          <CardTitle className="text-amber-800">使用者（共 {users.length} 位）</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center text-amber-600 py-6">載入中...</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-amber-700">帳號</TableHead>
                  <TableHead className="text-amber-700">建立時間</TableHead>
                  <TableHead className="text-amber-700 text-center">管理者</TableHead>
                  <TableHead className="text-amber-700 text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="text-amber-800">{u.username}</TableCell>
                    <TableCell className="text-amber-700 text-sm">{formatDate(u.created_at)}</TableCell>
                    <TableCell className="text-center">{u.is_admin ? '✅' : ''}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        className="text-red-600 hover:text-red-800 hover:bg-red-50"
                        disabled={u.id === currentUser?.id}
                        onClick={() => handleDelete(u.id)}
                      >
                        刪除
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Card className="w-full max-w-2xl bg-amber-50/90 border-2 border-amber-300 shadow-xl mb-6">
        <CardHeader className="pb-2">
          <CardTitle className="text-amber-800">所有分數紀錄（共 {scores.length} 筆）</CardTitle>
        </CardHeader>
        <CardContent>
          {scores.length === 0 ? (
            <p className="text-center text-amber-600 py-6">還沒有任何遊戲記錄</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-amber-700">帳號</TableHead>
                  <TableHead className="text-amber-700">時間</TableHead>
                  <TableHead className="text-amber-700 text-right">分數</TableHead>
                  <TableHead className="text-amber-700 text-right">結果</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {scores.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="text-amber-800">{s.username}</TableCell>
                    <TableCell className="text-amber-700 text-sm">{formatDate(s.played_at)}</TableCell>
                    <TableCell className={`text-right font-medium ${s.score >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      ${s.score}
                    </TableCell>
                    <TableCell className={`text-right font-medium ${resultColors[s.result]}`}>
                      {resultLabels[s.result]}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Button
        variant="ghost"
        className="text-amber-600 hover:text-amber-800 hover:bg-amber-100"
        onClick={() => onNavigate('main-menu')}
      >
        返回主選單
      </Button>
    </div>
  );
}
