import { NextRequest, NextResponse } from 'next/server';
import Database from 'better-sqlite3';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { winnerName, players } = body;
    
    if (!players || !Array.isArray(players) || players.length === 0) {
      return NextResponse.json({ success: false, error: 'No players data' }, { status: 400 });
    }
    
    const dbPath = path.join(process.cwd(), 'game.db');
    const db = new Database(dbPath);
    
    db.exec(`
      CREATE TABLE IF NOT EXISTS games (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        winnerName TEXT,
        playedAt TEXT
      );
      
      CREATE TABLE IF NOT EXISTS scores (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        gameId INTEGER,
        playerName TEXT,
        score INTEGER,
        errors INTEGER
      );
    `);
    
    const insertGame = db.prepare('INSERT INTO games (winnerName, playedAt) VALUES (?, ?)');
    const gameResult = insertGame.run(winnerName || 'Unknown', new Date().toISOString());
    const gameId = gameResult.lastInsertRowid;
    
    const insertScore = db.prepare('INSERT INTO scores (gameId, playerName, score, errors) VALUES (?, ?, ?, ?)');
    
    for (const player of players) {
      insertScore.run(
        gameId,
        player.name || 'Unknown',
        player.score || 0,
        player.errors || 0
      );
    }
    
    db.close();
    
    return NextResponse.json({ 
      success: true, 
      gameId,
      playersSaved: players.length 
    });
    
  } catch (error) {
    console.error('Save error:', error);
    return NextResponse.json({ 
      success: false, 
      error: String(error) 
    }, { status: 500 });
  }
}