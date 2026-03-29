import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { useAuth } from '../context/AuthContext';
import type { AppScreen } from '../lib/types';

interface Props {
  score: number;
  result: 'win' | 'loss' | 'tie';
  onNavigate: (screen: AppScreen) => void;
}

const resultLabels = { win: '獲勝！', loss: '失敗！', tie: '平局！' };
const resultColors = { win: 'text-green-600', loss: 'text-red-600', tie: 'text-yellow-600' };
const resultEmoji = { win: '🎉', loss: '💀', tie: '😐' };

export function GameOverScreen({ score, result, onNavigate }: Props) {
  const { currentUser, saveScore } = useAuth();
  const saved = useRef(false);
  const [scoreSaved, setScoreSaved] = useState(false);

  useEffect(() => {
    if (currentUser && !saved.current) {
      saved.current = true;
      saveScore(score, result).then(() => setScoreSaved(true));
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex flex-col items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center w-full max-w-sm"
      >
        <div className="mb-6 p-8 bg-amber-200/80 backdrop-blur-sm rounded-xl shadow-lg border-2 border-amber-400">
          <div className="text-5xl mb-3">{resultEmoji[result]}</div>
          <h2 className="text-3xl mb-2 text-amber-900">遊戲結束！</h2>
          <div className={`text-2xl font-bold mb-1 ${resultColors[result]}`}>
            {resultLabels[result]}
          </div>
          <p className="text-xl text-amber-800">
            最終分數：
            <span className={resultColors[result]}>${score}</span>
          </p>
          {currentUser && scoreSaved && (
            <p className="text-sm text-amber-600 mt-3">
              分數已儲存至 {currentUser.username} 的記錄
            </p>
          )}
          {currentUser && !scoreSaved && (
            <p className="text-sm text-amber-500 mt-3">儲存分數中...</p>
          )}
          {!currentUser && (
            <p className="text-sm text-amber-500 mt-3">
              訪客模式，分數未儲存
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <Button
            className="w-full bg-amber-600 hover:bg-amber-700 text-white text-base py-5"
            onClick={() => onNavigate('game')}
          >
            再玩一次
          </Button>
          {currentUser && (
            <Button
              variant="outline"
              className="w-full border-amber-400 text-amber-800 hover:bg-amber-100 text-base py-5"
              onClick={() => onNavigate('score-history')}
            >
              查看歷史分數
            </Button>
          )}
          <Button
            variant="ghost"
            className="w-full text-amber-600 hover:text-amber-800 hover:bg-amber-100"
            onClick={() => onNavigate('main-menu')}
          >
            返回主選單
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
