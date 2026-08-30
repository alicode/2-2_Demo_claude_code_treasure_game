import { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { MainMenu } from './components/MainMenu';
import { AuthForm } from './components/AuthForm';
import { GameScreen } from './components/GameScreen';
import { GameOverScreen } from './components/GameOverScreen';
import { ScoreHistory } from './components/ScoreHistory';
import { AdminPanel } from './components/AdminPanel';
import type { AppScreen } from './lib/types';

function AppContent() {
  const [screen, setScreen] = useState<AppScreen>('main-menu');
  const [gameResult, setGameResult] = useState<{ score: number; result: 'win' | 'loss' | 'tie' } | null>(null);

  const handleGameEnd = (score: number, result: 'win' | 'loss' | 'tie') => {
    setGameResult({ score, result });
    setScreen('game-over');
  };

  if (screen === 'main-menu') {
    return <MainMenu onNavigate={setScreen} />;
  }

  if (screen === 'login') {
    return <AuthForm mode="login" onNavigate={setScreen} />;
  }

  if (screen === 'register') {
    return <AuthForm mode="register" onNavigate={setScreen} />;
  }

  if (screen === 'game') {
    return (
      <GameScreen
        onGameEnd={handleGameEnd}
        onBackToMenu={() => setScreen('main-menu')}
      />
    );
  }

  if (screen === 'game-over' && gameResult) {
    return (
      <GameOverScreen
        score={gameResult.score}
        result={gameResult.result}
        onNavigate={setScreen}
      />
    );
  }

  if (screen === 'score-history') {
    return <ScoreHistory onNavigate={setScreen} />;
  }

  if (screen === 'admin') {
    return <AdminPanel onNavigate={setScreen} />;
  }

  return <MainMenu onNavigate={setScreen} />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
