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
import type { AppScreen } from '../lib/types';

interface Props {
  onNavigate: (screen: AppScreen) => void;
}

const resultLabels = { win: '獲勝', loss: '失敗', tie: '平局' };
const resultColors = { win: 'text-green-600', loss: 'text-red-600', tie: 'text-yellow-600' };

export function ScoreHistory({ onNavigate }: Props) {
  const { currentUser, getScoreHistory } = useAuth();
  const scores = getScoreHistory();

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleString('zh-TW', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex flex-col items-center justify-center p-8">
      <h1 className="text-4xl mb-2 text-amber-900">歷史分數</h1>
      {currentUser && (
        <p className="text-amber-700 mb-6">玩家：{currentUser.username}</p>
      )}

      <Card className="w-full max-w-lg bg-amber-50/90 border-2 border-amber-300 shadow-xl">
        <CardHeader className="pb-2">
          <CardTitle className="text-amber-800 text-center">
            共 {scores.length} 場遊戲
          </CardTitle>
        </CardHeader>
        <CardContent>
          {scores.length === 0 ? (
            <p className="text-center text-amber-600 py-6">還沒有任何遊戲記錄</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-amber-700">#</TableHead>
                  <TableHead className="text-amber-700">時間</TableHead>
                  <TableHead className="text-amber-700 text-right">分數</TableHead>
                  <TableHead className="text-amber-700 text-right">結果</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {scores.map((s, idx) => (
                  <TableRow key={s.id}>
                    <TableCell className="text-amber-600">{idx + 1}</TableCell>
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

          <div className="flex flex-col gap-2 mt-4">
            <Button
              className="w-full bg-amber-600 hover:bg-amber-700 text-white"
              onClick={() => onNavigate('game')}
            >
              再玩一次
            </Button>
            <Button
              variant="ghost"
              className="w-full text-amber-600 hover:text-amber-800 hover:bg-amber-100"
              onClick={() => onNavigate('main-menu')}
            >
              返回主選單
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
