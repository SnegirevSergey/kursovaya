'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Player {
  playerName: string;
  totalScore: number;
  gamesPlayed: number;
  avgScore: number;
}

export default function Leaderboard() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const response = await fetch('/api/leaderboard');
        if (!response.ok) {
          throw new Error('Failed to fetch');
        }
        const data = await response.json();
        setPlayers(data);
      } catch (err) {
        setError('Failed to load leaderboard');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchLeaderboard();
  }, []);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: '#0f0c29', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        Loading...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ minHeight: '100vh', background: '#0f0c29', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <p>{error}</p>
          <button onClick={() => window.location.reload()} style={{
            marginTop: '20px',
            background: '#3b82f6',
            padding: '10px 20px',
            borderRadius: '8px',
            border: 'none',
            color: 'white',
            cursor: 'pointer'
          }}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0f0c29', color: 'white', padding: '20px' }}>
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        <Link href="/" style={{ color: '#3b82f6', marginBottom: '20px', display: 'inline-block', textDecoration: 'none' }}>
          Back to Home
        </Link>
        
        <h1 style={{ fontSize: '48px', textAlign: 'center', marginBottom: '30px' }}>Leaderboard</h1>
        
        {players.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', background: 'rgba(255,255,255,0.1)', borderRadius: '16px' }}>
            <p>No games played yet. Be the first!</p>
            <Link href="/">
              <button style={{ 
                background: '#3b82f6', 
                padding: '10px 20px', 
                borderRadius: '8px', 
                marginTop: '20px', 
                border: 'none', 
                color: 'white', 
                cursor: 'pointer' 
              }}>
                Start Game
              </button>
            </Link>
          </div>
        ) : (
          <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '16px', overflow: 'hidden' }}>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: '50px 1fr 80px 80px', 
              padding: '15px 20px', 
              background: 'rgba(255,255,255,0.05)', 
              fontWeight: 'bold',
              borderBottom: '1px solid rgba(255,255,255,0.1)'
            }}>
              <span>#</span>
              <span>Player</span>
              <span>Score</span>
              <span>Games</span>
            </div>
            
            {players.map((player, index) => (
              <div key={index} style={{ 
                display: 'grid', 
                gridTemplateColumns: '50px 1fr 80px 80px', 
                padding: '15px 20px', 
                borderBottom: '1px solid rgba(255,255,255,0.05)',
                background: index === 0 ? 'rgba(234, 179, 8, 0.1)' : 'transparent'
              }}>
                <span>{index === 0 ? '👑' : `#${index + 1}`}</span>
                <span>{player.playerName}</span>
                <span style={{ color: '#22c55e' }}>{player.totalScore}</span>
                <span style={{ color: '#9ca3af' }}>{player.gamesPlayed}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}