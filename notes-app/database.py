import sqlite3
import os
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'notes.db')

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS notes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            category TEXT DEFAULT 'Personal',
            color TEXT DEFAULT 'parchment',
            is_pinned INTEGER DEFAULT 0,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
    ''')
    conn.commit()

    # Seed sample notes if database is empty
    cursor.execute('SELECT COUNT(*) FROM notes')
    count = cursor.fetchone()[0]
    if count == 0:
        now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        sample_notes = [
            (
                "Welcome to Scribe & Quill ✒️",
                "This is your classic, elegant personal notebook.\n\nHere you can organize thoughts, study notes, project ideas, and daily reflections.\n\nKey Highlights:\n• Full CRUD: Create, Read, Update, and Delete notes easily.\n• Pinned notes always stay on top.\n• Filter by categories like Work, Personal, Ideas, and Literature.\n• Vintage stationery color themes for every mood.\n• All changes persist safely in the SQLite database.",
                "Guide",
                "parchment",
                1,
                now,
                now
            ),
            (
                "Classic Literature Quotes & Reflections",
                "\"Whatever our souls are made of, his and mine are the same.\"\n— Emily Brontë, Wuthering Heights\n\n\"It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.\"\n— Jane Austen, Pride and Prejudice\n\nRemember to explore local second-hand bookshops this weekend for vintage leather-bound editions.",
                "Literature",
                "sage",
                1,
                now,
                now
            ),
            (
                "Productivity Rituals for Deep Work",
                "1. Morning coffee brew with 15 minutes of uninterrupted journaling.\n2. Three priority goals for the day.\n3. 90-minute distraction-free execution blocks.\n4. Afternoon review of completed milestones and notes archiving.",
                "Work",
                "slate",
                0,
                now,
                now
            )
        ]
        cursor.executemany('''
            INSERT INTO notes (title, content, category, color, is_pinned, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', sample_notes)
        conn.commit()

    conn.close()

def get_all_notes(search_query=None, category_filter=None):
    conn = get_db_connection()
    cursor = conn.cursor()
    query = "SELECT * FROM notes"
    params = []
    conditions = []

    if search_query:
        conditions.append("(title LIKE ? OR content LIKE ?)")
        params.extend([f"%{search_query}%", f"%{search_query}%"])
    
    if category_filter and category_filter.lower() != 'all':
        conditions.append("category = ?")
        params.append(category_filter)

    if conditions:
        query += " WHERE " + " AND ".join(conditions)

    # Pinned first, then sorted by updated_at descending
    query += " ORDER BY is_pinned DESC, updated_at DESC"

    cursor.execute(query, params)
    rows = cursor.fetchall()
    notes = [dict(row) for row in rows]
    conn.close()
    return notes

def get_note_by_id(note_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM notes WHERE id = ?", (note_id,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

def create_note(title, content, category='Personal', color='parchment', is_pinned=0):
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO notes (title, content, category, color, is_pinned, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ''', (title, content, category, color, is_pinned, now, now))
    conn.commit()
    new_id = cursor.lastrowid
    conn.close()
    return get_note_by_id(new_id)

def update_note(note_id, title, content, category, color, is_pinned):
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        UPDATE notes
        SET title = ?, content = ?, category = ?, color = ?, is_pinned = ?, updated_at = ?
        WHERE id = ?
    ''', (title, content, category, color, is_pinned, now, note_id))
    conn.commit()
    conn.close()
    return get_note_by_id(note_id)

def toggle_pin(note_id):
    note = get_note_by_id(note_id)
    if not note:
        return None
    new_status = 0 if note['is_pinned'] else 1
    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('UPDATE notes SET is_pinned = ?, updated_at = ? WHERE id = ?', (new_status, now, note_id))
    conn.commit()
    conn.close()
    return get_note_by_id(note_id)

def delete_note(note_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM notes WHERE id = ?", (note_id,))
    conn.commit()
    deleted = cursor.rowcount > 0
    conn.close()
    return deleted

def get_categories():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT DISTINCT category FROM notes WHERE category IS NOT NULL AND category != '' ORDER BY category ASC")
    rows = cursor.fetchall()
    conn.close()
    return [row['category'] for row in rows]
