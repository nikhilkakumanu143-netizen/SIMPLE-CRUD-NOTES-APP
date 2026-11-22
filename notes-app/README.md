# ✒️ Scribe & Quill — Classic Personal Notes App

A simple, attractive, and classic notes application built with **Python (Flask)**, **SQLite Database**, and an editorial, stationery-inspired user interface.

---

## ✨ Features

- **Full CRUD Capabilities**:
  - **Create**: Add notes with titles, categorized tags, stationery tint colors, and pinned status.
  - **Read**: View notes in a responsive gallery, or click any card to enter a distraction-free classic reading view.
  - **Update**: Edit title, text, category, color, or pin status anytime.
  - **Delete**: Remove notes with a clean confirmation dialog.
- **SQLite Database Persistence**: All notes, tags, colors, and timestamps are stored in `notes.db` locally.
- **Classic & Attractive Aesthetic**:
  - Warm parchment, vintage sage, oxford slate, warm amber, dusty rose, and terracotta color themes.
  - Elegant typography pairing serif headlines (*Playfair Display*) with crisp sans-serif UI (*Plus Jakarta Sans*).
  - Subtle drop shadows, border detailing, and smooth micro-interactions.
- **Organizational Power**:
  - **Pin to Top**: Keep important notes anchored at the top of your notebook.
  - **Instant Live Search**: Search by title or body text in real-time (`Ctrl + K` or `/`).
  - **Collection Filters**: Filter by categories with live count badges.
  - **Sorting**: Sort by recently updated, oldest, or alphabetical (A–Z / Z–A).
  - **Word & Character Counters**: Automatic word count tracking.
- **Classic Reading View**: Fullscreen paper reader with one-click **Copy Text** and **Print Note** actions.
- **Day / Night Themes**: Toggle between Classic Warm Parchment and Dark Walnut & Slate.

---

## 🚀 Quick Start

### Option 1: Double-Click (Windows)
Double-click `run.bat` in this folder. It will start the server and automatically launch your browser to `http://127.0.0.1:5000`.

### Option 2: Command Line

1. Make sure Python is installed:
   ```bash
   python --version
   ```

2. Install requirements:
   ```bash
   pip install -r requirements.txt
   ```

3. Run the app:
   ```bash
   python app.py
   ```

4. Open your web browser and visit:
   ```
   http://127.0.0.1:5000
   ```

---

## 📁 Project Structure

```
notes-app/
├── app.py                 # Flask server & REST API endpoints
├── database.py            # SQLite database schema, connections & queries
├── notes.db               # SQLite database file (auto-generated on first run)
├── requirements.txt       # Python dependencies (Flask)
├── run.bat                # Windows launcher script
├── run.ps1                # PowerShell launcher script
├── static/
│   ├── css/
│   │   └── style.css      # Classic stationery styling, themes & animations
│   └── js/
│       └── app.js         # Reactive UI, CRUD handlers, search & modal logic
└── templates/
    └── index.html         # Main application interface
```

---

## ⌨️ Keyboard Shortcuts

- `Ctrl + K` or `/` : Focus search bar
- `Alt + N` : Compose a new note
- `Escape` : Close any active modal
