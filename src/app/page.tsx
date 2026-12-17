'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [roomCode, setRoomCode] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const createRoom = () => {
    setIsCreating(true);
    setModalError(null);
    setShowModal(true);
  };

  const joinRoom = () => {
    if (!roomCode.trim()) {
      alert('Введите код комнаты');
      return;
    }
    setIsCreating(false);
    setModalError(null);
    setShowModal(true);
  };

  const startGame = async () => {
    if (!playerName.trim()) {
      alert('Введите ваше имя');
      return;
    }

    setModalError(null);
    localStorage.setItem('playerName', playerName);

    if (isCreating) {
      const newCode = Math.random().toString(36).substring(2, 8).toUpperCase();

      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: newCode }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setModalError(data.error || 'Не удалось создать комнату');
        return;
      }

      localStorage.setItem('isHost', 'true');
      window.location.href = `/game/${newCode}`;
    } else {
      const code = roomCode.trim().toUpperCase();

      const res = await fetch(`/api/rooms/${code}`);
      if (!res.ok) {
        setModalError('Такой комнаты нет');
        return;
      }

      const data = await res.json();
      if (!data.exists) {
        setModalError('Такой комнаты нет');
        return;
      }

      localStorage.setItem('isHost', 'false');
      window.location.href = `/game/${code}`;
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }}>
      <div style={{
        textAlign: 'center',
        padding: '40px',
        background: 'rgba(255,255,255,0.1)',
        borderRadius: '20px',
        backdropFilter: 'blur(10px)',
        maxWidth: '500px',
        width: '100%'
      }}>
        <h1 style={{ fontSize: '48px', marginBottom: '20px' }}>Тест Струпа</h1>
        <p style={{ marginBottom: '30px' }}>Тренировка внимания на скорость</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' }}>
          <button onClick={createRoom} style={{
            background: '#3b82f6',
            color: 'white',
            padding: '12px 24px',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            cursor: 'pointer',
            width: '200px'
          }}>
            Создать комнату
          </button>

          <div style={{ display: 'flex', gap: '10px' }}>
            <input
              type="text"
              placeholder="Код комнаты"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              maxLength={6}
              style={{
                padding: '12px',
                borderRadius: '8px',
                border: 'none',
                background: '#1f2937',
                color: 'white',
                width: '120px'
              }}
            />
            <button onClick={joinRoom} style={{
              background: '#10b981',
              color: 'white',
              padding: '12px 24px',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer'
            }}>
              Войти
            </button>
          </div>

          <Link href="/leaderboard" style={{ width: '100%' }}>
            <button style={{
              background: '#8b5cf6',
              color: 'white',
              padding: '12px 24px',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              width: '200px'
            }}>
              Таблица лидеров
            </button>
          </Link>
        </div>
      </div>

      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: '#1f2937',
            padding: '30px',
            borderRadius: '16px',
            minWidth: '300px'
          }}>
            <h2 style={{ marginBottom: '20px', textAlign: 'center' }}>
              {isCreating ? 'Создать комнату' : 'Войти в комнату'}
            </h2>

            {!isCreating && (
              <p style={{ textAlign: 'center', marginBottom: '10px', color: '#9ca3af' }}>
                Код: <strong style={{ color: 'white' }}>{roomCode}</strong>
              </p>
            )}

            <input
              type="text"
              placeholder="Ваше имя"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                marginBottom: '12px',
                borderRadius: '8px',
                border: 'none',
                background: '#374151',
                color: 'white',
                fontSize: '16px'
              }}
            />

            {modalError && (
              <p style={{
                color: '#ef4444',
                marginBottom: '12px',
                textAlign: 'center',
                fontSize: '14px'
              }}>
                {modalError}
              </p>
            )}

            <button onClick={startGame} style={{
              width: '100%',
              background: '#3b82f6',
              color: 'white',
              padding: '12px',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: 'bold'
            }}>
              Начать
            </button>

            <button onClick={() => { setShowModal(false); setModalError(null); }} style={{
              width: '100%',
              marginTop: '10px',
              background: '#6b7280',
              color: 'white',
              padding: '12px',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '16px'
            }}>
              Отмена
            </button>
          </div>
        </div>
      )}
    </div>
  );
}