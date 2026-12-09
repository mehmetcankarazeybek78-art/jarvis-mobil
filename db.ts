import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase;

export async function initDb() {
  db = await SQLite.openDatabaseAsync('jarvis.db');
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY AUTOINCREMENT, role TEXT, text TEXT, ts INTEGER);
    CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY AUTOINCREMENT, text TEXT, ts INTEGER);
  `);
}
export const saveMessage = (role: string, text: string) =>
  db.runAsync('INSERT INTO messages (role,text,ts) VALUES (?,?,?)', role, text, Date.now());
export const saveNote = (text: string) =>
  db.runAsync('INSERT INTO notes (text,ts) VALUES (?,?)', text, Date.now());
export const recentNotes = async (n = 10): Promise<string[]> =>
  (await db.getAllAsync<{ text: string }>('SELECT text FROM notes ORDER BY id DESC LIMIT ?', n)).map((r) => r.text);
export const recentMessages = async (n = 6) =>
  (await db.getAllAsync<{ role: string; text: string }>('SELECT role,text FROM messages ORDER BY id DESC LIMIT ?', n)).reverse();
