import { NextResponse } from 'next/server';
import Database from 'better-sqlite3';
import path from 'path';

export async function GET() {
  try {
    const dbPath = path.join(process.cwd(), 'game.db');
    const db = new Database(dbPath);
    
    db.exec(`
      CREATE TABLE IF NOT EXISTS scores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        gameId INTEGER,
        playerName TEXT,
        score INTEGER,
        errors INTEGER
      );
    `);
    
    const leaderboard = db.prepare(`
      SELECT 
        playerName, 
        SUM(score) as totalScore, 
        COUNT(*) as gamesPlayed
      FROM scores
      GROUP BY playerName
      ORDER BY totalScore DESC
      LIMIT 10
    `).all();
    
    db.close();
    return NextResponse.json(leaderboard);
    
  } catch (error) {
    console.error('Leaderboard error:', error);
    return NextResponse.json([], { status: 500 });
  }
}