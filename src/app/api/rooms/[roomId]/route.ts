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
      CREATE TABLE IF NOT EXISTS rooms (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT UNIQUE NOT NULL,
        createdAt TEXT NOT NULL
      );
    `);

    const room = db.prepare('SELECT code, createdAt FROM rooms WHERE code = ?').get(code);
    db.close();

    if (!room) {
      return NextResponse.json({ exists: false }, { status: 404 });
    }

    return NextResponse.json({ exists: true, room });
  } catch (error) {
    console.error('Check room error:', error);
    return NextResponse.json({ exists: false, error: String(error) }, { status: 500 });
  }
}