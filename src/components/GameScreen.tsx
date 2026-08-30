import { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { useAuth } from '../context/AuthContext';
import closedChest from '../assets/treasure_closed.png';
import treasureChest from '../assets/treasure_opened.png';
import skeletonChest from '../assets/treasure_opened_skeleton.png';
import chestOpenSound from '../audios/chest_open.mp3';
import evilLaughSound from '../audios/chest_open_with_evil_laugh.mp3';
import keyImg from '../assets/key.png';

interface Box {
  id: number;
  isOpen: boolean;
  hasTreasure: boolean;
}

interface Props {
  onGameEnd: (score: number, result: 'win' | 'loss' | 'tie') => void;
  onBackToMenu: () => void;
}

export function GameScreen({ onGameEnd, onBackToMenu }: Props) {
  const { currentUser, logout } = useAuth();
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [gameEnded, setGameEnded] = useState(false);
  const scoreRef = useRef(0);
  const [scoreDisplay, setScoreDisplay] = useState(0);

  const initializeGame = () => {
    const treasureBoxIndex = Math.floor(Math.random() * 3);
    const newBoxes: Box[] = Array.from({ length: 3 }, (_, index) => ({
      id: index,
      isOpen: false,
      hasTreasure: index === treasureBoxIndex,
    }));
    scoreRef.current = 0;
    setScoreDisplay(0);
    setBoxes(newBoxes);
    setGameEnded(false);
  };

  useEffect(() => { initializeGame(); }, []);

  const openBox = (boxId: number) => {
    if (gameEnded) return;

    setBoxes(prevBoxes => {
      const target = prevBoxes.find(b => b.id === boxId && !b.isOpen);
      if (!target) return prevBoxes;

      new Audio(target.hasTreasure ? chestOpenSound : evilLaughSound).play();

      const newScore = target.hasTreasure
        ? scoreRef.current + 100
        : scoreRef.current - 50;
      scoreRef.current = newScore;
      setScoreDisplay(newScore);

      const updatedBoxes = prevBoxes.map(b =>
        b.id === boxId ? { ...b, isOpen: true } : b
      );

      const treasureFound = updatedBoxes.some(b => b.isOpen && b.hasTreasure);
      const allOpened = updatedBoxes.every(b => b.isOpen);

      if (treasureFound || allOpened) {
        setGameEnded(true);
        const result: 'win' | 'loss' | 'tie' =
          newScore > 0 ? 'win' : newScore < 0 ? 'loss' : 'tie';
        setTimeout(() => onGameEnd(newScore, result), 800);
      }

      return updatedBoxes;
    });
  };

  const handleLogout = () => {
    logout();
    onBackToMenu();
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex flex-col items-center justify-center p-8">
      {currentUser && (
        <div className="absolute top-4 right-4 flex items-center gap-2 text-sm">
          <span className="text-amber-800">{currentUser.username}</span>
          <button
            type="button"
            onClick={handleLogout}
            className="text-amber-600 hover:text-amber-800 underline"
          >
            /登出
          </button>
        </div>
      )}

      <div className="text-center mb-8">
        <h1 className="text-4xl mb-2 text-amber-900">🏴‍☠️ Treasure Hunt 🏴‍☠️</h1>
        {currentUser ? (
          <p className="text-amber-700 text-sm">玩家：{currentUser.username}</p>
        ) : (
          <p className="text-amber-500 text-sm">訪客模式（分數不儲存）</p>
        )}
        <p className="text-amber-700 text-sm mt-1">💰 寶藏: +$100 | 💀 骷髏: -$50</p>
      </div>

      <div className="mb-8">
        <div className="text-2xl text-center p-4 bg-amber-200/80 backdrop-blur-sm rounded-lg shadow-lg border-2 border-amber-400">
          <span className="text-amber-900">目前分數：</span>
          <span className={scoreDisplay > 0 ? 'text-green-600' : scoreDisplay < 0 ? 'text-red-600' : 'text-yellow-600'}>
            ${scoreDisplay}
          </span>
          {gameEnded && (
            <div className={`text-lg mt-1 ${scoreDisplay > 0 ? 'text-green-600' : scoreDisplay < 0 ? 'text-red-600' : 'text-yellow-600'}`}>
              {scoreDisplay > 0 ? 'Win' : scoreDisplay < 0 ? 'Loss' : 'Tie'}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        {boxes.map(box => (
          <motion.div
            key={box.id}
            className="flex flex-col items-center"
            style={{ cursor: box.isOpen ? 'default' : `url(${keyImg}) 8 8, pointer` }}
            whileHover={{ scale: box.isOpen ? 1 : 1.05 }}
            whileTap={{ scale: box.isOpen ? 1 : 0.95 }}
            onClick={() => openBox(box.id)}
          >
            <motion.div
              initial={{ rotateY: 0 }}
              animate={{ rotateY: box.isOpen ? 180 : 0, scale: box.isOpen ? 1.1 : 1 }}
              transition={{ duration: 0.6, ease: 'easeInOut' }}
              className="relative"
            >
              <img
                src={box.isOpen ? (box.hasTreasure ? treasureChest : skeletonChest) : closedChest}
                alt={box.isOpen ? (box.hasTreasure ? 'Treasure!' : 'Skeleton!') : 'Treasure Chest'}
                className="w-48 h-48 object-contain drop-shadow-lg"
              />
              {box.isOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                  className="absolute -top-8 left-1/2 transform -translate-x-1/2"
                >
                  {box.hasTreasure
                    ? <div className="text-2xl animate-bounce">✨💰✨</div>
                    : <div className="text-2xl animate-pulse">💀👻💀</div>}
                </motion.div>
              )}
            </motion.div>

            <div className="mt-4 text-center">
              {box.isOpen ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4, duration: 0.3 }}
                  className={`text-lg p-2 rounded-lg ${
                    box.hasTreasure
                      ? 'bg-green-100 text-green-800 border border-green-300'
                      : 'bg-red-100 text-red-800 border border-red-300'
                  }`}
                >
                  {box.hasTreasure ? '+$100' : '-$50'}
                </motion.div>
              ) : (
                <div className="text-amber-700 p-2">點擊開箱！</div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      <Button
        variant="ghost"
        className="text-amber-600 hover:text-amber-800 hover:bg-amber-100"
        onClick={onBackToMenu}
      >
        返回主選單
      </Button>
    </div>
  );
}
