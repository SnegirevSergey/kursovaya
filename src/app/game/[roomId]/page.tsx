'use client';

import { useParams, useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';

export default function GameRoom() {
  const { roomId } = useParams();
  const router = useRouter();
  const [playerName, setPlayerName] = useState('');
  const [players, setPlayers] = useState<string[]>([]);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [currentWord, setCurrentWord] = useState('');
  const [currentColor, setCurrentColor] = useState('');
  const [score, setScore] = useState(0);
  const [errors, setErrors] = useState(0);
  const [round, setRound] = useState(1);
  const [timeLeft, setTimeLeft] = useState(3);
  const [canClick, setCanClick] = useState(true);
  const [isWaiting, setIsWaiting] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const name = localStorage.getItem('playerName');
    if (!name) {
      router.push('/');
      return;
    }
    setPlayerName(name);

    const code = String(roomId).toUpperCase();

    const checkAndJoin = async () => {
      const res = await fetch(`/api/rooms/${code}`);
      if (!res.ok) {
        alert('Такой комнаты нет');
        router.push('/');
        return;
      }
      const data = await res.json();
      if (!data.exists) {
        alert('Такой комнаты нет');
        router.push('/');
        return;
      }

      await fetch(`/api/rooms/${code}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerName: name }),
      });
    };

    checkAndJoin();

    const loadPlayers = async () => {
      const res = await fetch(`/api/rooms/${code}/players`);
      if (!res.ok) return;
      const data = await res.json();
      setPlayers(data.players.map((p: { playerName: string }) => p.playerName));
    };

    loadPlayers();
    const interval = setInterval(loadPlayers, 1500);

    return () => clearInterval(interval);
  }, [router, roomId]);

  const words = ['КРАСНЫЙ', 'СИНИЙ', 'ЗЕЛЁНЫЙ', 'ЖЁЛТЫЙ'];
  const colors = ['red', 'blue', 'green', 'yellow'];
  
  const colorMap: Record<string, string> = {
    red: '#ef4444',
    blue: '#3b82f6',
    green: '#22c55e',
    yellow: '#eab308'
  };

  const colorNamesRu: Record<string, string> = {
    red: 'КРАСНЫЙ',
    blue: 'СИНИЙ',
    green: 'ЗЕЛЁНЫЙ',
    yellow: 'ЖЁЛТЫЙ'
  };

  const endGame = async () => {
    if (gameEnded) return;
    setGameEnded(true);
    setCanClick(false);
    
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    try {
      const response = await fetch('/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          winnerName: playerName,
          players: [{ name: playerName, score, errors }]
        })
      });
      
      if (!response.ok) {
        console.error('Save failed:', await response.text());
      }
    } catch (error) {
      console.error('Save error:', error);
    }
  };

  const generateNewRound = () => {
    if (round > 10) {
      endGame();
      return;
    }
    
    if (gameEnded) return;
    
    const randomWord = words[Math.floor(Math.random() * words.length)];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    
    setCurrentWord(randomWord);
    setCurrentColor(randomColor);
    setTimeLeft(3);
    setCanClick(true);
    setIsWaiting(false);
    
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    let time = 3;
    timerRef.current = setInterval(() => {
      time -= 1;
      setTimeLeft(time);
      
      if (time <= 0) {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        setCanClick(false);
        setIsWaiting(true);
        
        if (round < 10) {
          setTimeout(() => {
            setRound(prev => prev + 1);
          }, 600);
        } else {
          endGame();
        }
      }
    }, 1000);
  };

  useEffect(() => {
    if (gameStarted && !gameEnded && round <= 10) {
      generateNewRound();
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [round, gameStarted, gameEnded]);

  const handleAnswer = (selectedColor: string) => {
    if (!canClick || gameEnded || !gameStarted) return;
    if (round > 10) return;
    
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    const isCorrect = selectedColor === currentColor;
    
    if (isCorrect) {
      setScore(prev => prev + 100);
    } else {
      setErrors(prev => prev + 1);
    }
    
    setCanClick(false);
    setIsWaiting(true);
    
    if (round < 10) {
      setTimeout(() => {
        setRound(prev => prev + 1);
      }, 600);
    } else {
      endGame();
    }
  };

  const startGame = () => {
    setGameStarted(true);
    setGameEnded(false);
    setScore(0);
    setErrors(0);
    setRound(1);
    setCanClick(true);
    setIsWaiting(false);
  };

  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomId as string);
    alert('Код скопирован!');
  };

  if (!gameStarted) {
    return (
      <div style={{ minHeight: '100vh', background: '#0f0c29', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.1)', padding: '40px', borderRadius: '20px' }}>
          <h1 style={{ fontSize: '36px', marginBottom: '10px' }}>Игровая комната: {roomId}</h1>
          <p style={{ marginBottom: '20px' }}>Игрок: {playerName}</p>

          <div style={{ marginBottom: '20px' }}>
            <p style={{ marginBottom: '8px' }}>Игроки в комнате ({players.length}):</p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {players.map((p) => (
                <li key={p} style={{ marginBottom: '4px' }}>
                  {p} {p === playerName ? '(вы)' : ''}
                </li>
              ))}
            </ul>
          </div>

          <button onClick={copyRoomCode} style={{
            background: '#8b5cf6',
            padding: '10px 20px',
            borderRadius: '8px',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            marginBottom: '20px'
          }}>
            Скопировать код комнаты
          </button>
          <button onClick={startGame} style={{
            background: '#10b981',
            padding: '15px 40px',
            fontSize: '20px',
            borderRadius: '12px',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            fontWeight: 'bold',
            display: 'block',
            margin: '0 auto'
          }}>
            Начать игру (10 раундов)
          </button>
          <p style={{ marginTop: '20px', fontSize: '14px', color: '#888' }}>
            Нажимай на ЦВЕТ текста, а не на само слово
          </p>
        </div>
      </div>
    );
  }

  if (gameEnded) {
    return (
      <div style={{ minHeight: '100vh', background: '#0f0c29', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', background: 'rgba(255,255,255,0.1)', padding: '40px', borderRadius: '20px' }}>
          <div style={{ fontSize: '80px', marginBottom: '20px' }}>🏆</div>
          <h1 style={{ fontSize: '48px', marginBottom: '20px' }}>Игра окончена</h1>
          <p style={{ fontSize: '24px', marginBottom: '10px' }}>{playerName}</p>
          <p style={{ fontSize: '20px', marginBottom: '5px' }}>Очки: <strong style={{ color: '#22c55e' }}>{score}</strong></p>
          <p style={{ fontSize: '18px', marginBottom: '30px' }}>Ошибки: <strong style={{ color: '#ef4444' }}>{errors}</strong></p>
          <button onClick={() => router.push('/')} style={{
            background: '#3b82f6',
            padding: '12px 30px',
            fontSize: '18px',
            borderRadius: '8px',
            border: 'none',
            color: 'white',
            cursor: 'pointer'
          }}>
            На главную
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0f0c29', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ marginBottom: '20px', fontSize: '20px' }}>
          {playerName} | Раунд {round} из 10 | Очки: {score} | Ошибки: {errors}
        </div>
        
        <div style={{ fontSize: '60px', marginBottom: '30px', fontFamily: 'monospace' }}>
          {timeLeft}
        </div>
        
        <div style={{
          fontSize: '80px',
          fontWeight: 'bold',
          color: colorMap[currentColor],
          marginBottom: '50px',
          textShadow: '0 0 20px rgba(0,0,0,0.5)'
        }}>
          {currentWord}
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px' }}>
          {colors.map(color => (
            <button
              key={color}
              onClick={() => handleAnswer(color)}
              disabled={!canClick}
              style={{
                background: colorMap[color],
                padding: '15px 30px',
                fontSize: '24px',
                fontWeight: 'bold',
                borderRadius: '12px',
                border: 'none',
                cursor: canClick ? 'pointer' : 'not-allowed',
                opacity: canClick ? 1 : 0.5,
                color: 'white',
                textShadow: '0 1px 2px black'
              }}
            >
              {colorNamesRu[color]}
            </button>
          ))}
        </div>
        
        {isWaiting && round <= 10 && (
          <p style={{ marginTop: '30px', color: '#888' }}>
            Следующий раунд...
          </p>
        )}
      </div>
    </div>
  );
}