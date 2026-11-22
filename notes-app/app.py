from flask import Flask, render_template, request, jsonify
import database

app = Flask(__name__)

# Initialize database schema on startup
database.init_db()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/notes', methods=['GET'])
def get_notes():
    query = request.args.get('q', '').strip()
    category = request.args.get('category', '').strip()
    notes = database.get_all_notes(search_query=query, category_filter=category)
    return jsonify({'success': True, 'notes': notes, 'count': len(notes)})

@app.route('/api/notes/<int:note_id>', methods=['GET'])
def get_single_note(note_id):
    note = database.get_note_by_id(note_id)
    if not note:
        return jsonify({'success': False, 'message': 'Note not found'}), 404
    return jsonify({'success': True, 'note': note})

@app.route('/api/notes', methods=['POST'])
def add_note():
    data = request.get_json() or {}
    title = data.get('title', '').strip()
    content = data.get('content', '').strip()
    category = data.get('category', 'Personal').strip() or 'Personal'
    color = data.get('color', 'parchment').strip() or 'parchment'
    is_pinned = 1 if data.get('is_pinned') else 0

    if not title:
        return jsonify({'success': False, 'message': 'Title is required'}), 400

    created = database.create_note(title, content, category, color, is_pinned)
    return jsonify({'success': True, 'note': created, 'message': 'Note created successfully'}), 201

@app.route('/api/notes/<int:note_id>', methods=['PUT'])
def edit_note(note_id):
    data = request.get_json() or {}
    title = data.get('title', '').strip()
    content = data.get('content', '').strip()
    category = data.get('category', 'Personal').strip() or 'Personal'
    color = data.get('color', 'parchment').strip() or 'parchment'
    is_pinned = 1 if data.get('is_pinned') else 0

    if not title:
        return jsonify({'success': False, 'message': 'Title is required'}), 400

    existing = database.get_note_by_id(note_id)
    if not existing:
        return jsonify({'success': False, 'message': 'Note not found'}), 404

    updated = database.update_note(note_id, title, content, category, color, is_pinned)
    return jsonify({'success': True, 'note': updated, 'message': 'Note updated successfully'})

@app.route('/api/notes/<int:note_id>/pin', methods=['PATCH'])
def toggle_note_pin(note_id):
    updated = database.toggle_pin(note_id)
    if not updated:
        return jsonify({'success': False, 'message': 'Note not found'}), 404
    return jsonify({'success': True, 'note': updated, 'message': 'Pin status updated'})

@app.route('/api/notes/<int:note_id>', methods=['DELETE'])
def remove_note(note_id):
    success = database.delete_note(note_id)
    if not success:
        return jsonify({'success': False, 'message': 'Note not found'}), 404
    return jsonify({'success': True, 'message': 'Note deleted successfully'})

@app.route('/api/categories', methods=['GET'])
def get_categories():
    categories = database.get_categories()
    return jsonify({'success': True, 'categories': categories})

@app.route('/api/stats', methods=['GET'])
def get_stats():
    notes = database.get_all_notes()
    categories = set(n['category'] for n in notes if n['category'])
    pinned = sum(1 for n in notes if n['is_pinned'])
    return jsonify({
        'success': True,
        'total_notes': len(notes),
        'pinned_notes': pinned,
        'total_categories': len(categories)
    })

if __name__ == '__main__':
    import os
    port = int(os.environ.get("PORT", 5000))
    debug = os.environ.get("FLASK_ENV") == "development"
    app.run(host='0.0.0.0', port=port, debug=debug)
