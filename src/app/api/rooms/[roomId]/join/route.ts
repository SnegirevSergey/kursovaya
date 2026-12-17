import { NextRequest, NextResponse } from 'next/server';
import Database from 'better-sqlite3';
import path from 'path';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ roomId: string }> }
) {
  try {
    const { roomId } = await params;
    const code = roomId.trim().toUpperCase();
    const { playerName } = await request.json();

    if (!playerName || typeof playerName !== 'string') {
      return NextResponse.json({ error: 'Не указано имя игрока' }, { status: 400 });
    }

    const db = new Database(path.join(process.cwd(), 'game.db'));

    db.exec(`
      CREATE TABLE IF NOT EXISTS rooms (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT UNIQUE NOT NULL,
        createdAt TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS room_players (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        roomCode TEXT NOT NULL,
        playerName TEXT NOT NULL,
        joinedAt TEXT NOT NULL,
        UNIQUE(roomCode, playerName)
      );
    `);

    const room = db.prepare('SELECT 1 FROM rooms WHERE code = ?').get(code);
    if (!room) {
      db.close();
      return NextResponse.json({ error: 'Комната не найдена' }, { status: 404 });
    }

    db.prepare(`
      INSERT OR IGNORE INTO room_players (roomCode, playerName, joinedAt)
      VALUES (?, ?, ?)
    `).run(code, playerName.trim(), new Date().toISOString());

    db.close();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Join room error:', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}