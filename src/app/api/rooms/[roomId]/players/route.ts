import { NextResponse } from 'next/server';
import Database from 'better-sqlite3';
import path from 'path';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params;
    const code = roomId.trim().toUpperCase();

    const db = new Database(path.join(process.cwd(), 'game.db'));

    db.exec(`
      CREATE TABLE IF NOT EXISTS room_players (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        roomCode TEXT NOT NULL,
        playerName TEXT NOT NULL,
        joinedAt TEXT NOT NULL,
        UNIQUE(roomCode, playerName)
      );
    `);

    const players = db.prepare(`
      SELECT playerName FROM room_players
      WHERE roomCode = ?
      ORDER BY joinedAt ASC
    `).all(code);

    db.close();
    return NextResponse.json({ players });
  } catch (error) {
    console.error('Players error:', error);
    return NextResponse.json({ players: [], error: String(error) }, { status: 500 });
  }
}