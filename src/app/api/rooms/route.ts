import { NextRequest, NextResponse } from 'next/server';
import Database from 'better-sqlite3';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const { code } = await request.json();
    if (!code || typeof code !== 'string') {
      return NextResponse.json({ error: 'Не указан код комнаты' }, { status: 400 });
    }

    const normalized = code.trim().toUpperCase();
    const db = new Database(path.join(process.cwd(), 'game.db'));

    db.exec(`
      CREATE TABLE IF NOT EXISTS rooms (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT UNIQUE NOT NULL,
        createdAt TEXT NOT NULL
      );
    `);

    const exists = db.prepare('SELECT 1 FROM rooms WHERE code = ?').get(normalized);
    if (exists) {
      db.close();
      return NextResponse.json({ error: 'Комната уже существует' }, { status: 409 });
    }

    db.prepare('INSERT INTO rooms (code, createdAt) VALUES (?, ?)')
      .run(normalized, new Date().toISOString());

    db.close();
    return NextResponse.json({ success: true, code: normalized });
  } catch (error) {
    console.error('Create room error:', error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}