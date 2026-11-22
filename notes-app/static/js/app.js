/**
 * Scribe & Quill — Classic Personal Notes App
 * Handles CRUD operations, database API communication, UI filters, and modals.
 */

document.addEventListener('DOMContentLoaded', () => {
    // State management
    let state = {
        notes: [],
        currentCategory: 'All',
        searchQuery: '',
        sortBy: 'newest',
        selectedColor: 'parchment',
        editingNoteId: null,
        deletingNoteId: null,
        activeReadingNote: null
    };

    // DOM Elements
    const notesContainer = document.getElementById('notesContainer');
    const emptyState = document.getElementById('emptyState');
    const emptyTitle = document.getElementById('emptyTitle');
    const emptyDesc = document.getElementById('emptyDesc');
    const currentViewTitle = document.getElementById('currentViewTitle');
    const notesCountSubtitle = document.getElementById('notesCountSubtitle');
    const categoryList = document.getElementById('categoryList');
    const searchInput = document.getElementById('searchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const sortOrderSelect = document.getElementById('sortOrderSelect');
    
    // Stats Elements
    const statTotal = document.getElementById('statTotal');
    const statPinned = document.getElementById('statPinned');
    const statCategories = document.getElementById('statCategories');
    const allCountBadge = document.getElementById('allCountBadge');

    // Modals
    const noteModal = document.getElementById('noteModal');
    const modalTitle = document.getElementById('modalTitle');
    const noteForm = document.getElementById('noteForm');
    const noteIdInput = document.getElementById('noteId');
    const noteTitleInput = document.getElementById('noteTitleInput');
    const noteCategoryInput = document.getElementById('noteCategoryInput');
    const noteContentInput = document.getElementById('noteContentInput');
    const notePinnedInput = document.getElementById('notePinnedInput');
    const charWordCount = document.getElementById('charWordCount');
    const colorPicker = document.getElementById('colorPicker');

    // Modal Action Buttons
    const openNewNoteBtn = document.getElementById('openNewNoteBtn');
    const emptyNewNoteBtn = document.getElementById('emptyNewNoteBtn');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelModalBtn = document.getElementById('cancelModalBtn');

    // Read Modal Elements
    const readModal = document.getElementById('readModal');
    const readCardTheme = document.getElementById('readCardTheme');
    const readCategory = document.getElementById('readCategory');
    const readDate = document.getElementById('readDate');
    const readPinIndicator = document.getElementById('readPinIndicator');
    const readTitle = document.getElementById('readTitle');
    const readContent = document.getElementById('readContent');
    const readWordCount = document.getElementById('readWordCount');
    const closeReadModalBtn = document.getElementById('closeReadModalBtn');
    const readCopyBtn = document.getElementById('readCopyBtn');
    const readPrintBtn = document.getElementById('readPrintBtn');
    const readEditBtn = document.getElementById('readEditBtn');

    // Delete Modal Elements
    const deleteModal = document.getElementById('deleteModal');
    const deleteNoteTitle = document.getElementById('deleteNoteTitle');
    const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
    const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

    // Theme Toggle
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const themeIcon = document.getElementById('themeIcon');
    const toast = document.getElementById('toast');

    // Initialize Theme
    const savedTheme = localStorage.getItem('sq_theme') || 'light';
    setTheme(savedTheme);

    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
        localStorage.setItem('sq_theme', theme);
    }

    themeToggleBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        setTheme(next);
    });

    // Helper: Toast Notifications
    let toastTimeout;
    function showToast(message) {
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // Helper: Escape HTML
    function escapeHtml(text) {
        if (!text) return '';
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }

    // Helper: Format Date
    function formatDate(dateStr) {
        if (!dateStr) return '';
        try {
            const date = new Date(dateStr.replace(' ', 'T'));
            if (isNaN(date.getTime())) return dateStr;
            return date.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });
        } catch {
            return dateStr;
        }
    }

    // Helper: Word and character count
    function calculateWordAndCharCount(text) {
        if (!text) return { words: 0, chars: 0 };
        const trimmed = text.trim();
        const words = trimmed ? trimmed.split(/\s+/).length : 0;
        const chars = text.length;
        return { words, chars };
    }

    // Fetch notes from Database via Flask API
    async function loadNotes() {
        try {
            let url = '/api/notes';
            const params = new URLSearchParams();
            if (state.searchQuery) params.append('q', state.searchQuery);
            if (state.currentCategory && state.currentCategory !== 'All') {
                params.append('category', state.currentCategory);
            }
            if (params.toString()) {
                url += `?${params.toString()}`;
            }

            const response = await fetch(url);
            const data = await response.json();
            
            if (data.success) {
                state.notes = data.notes;
                applySorting();
                renderNotes();
                updateStats();
                updateCategoriesList();
            } else {
                showToast('Failed to load notes from database.');
            }
        } catch (error) {
            console.error('Error fetching notes:', error);
            showToast('Unable to reach server. Please check connection.');
        }
    }

    // Sort notes client-side
    function applySorting() {
        state.notes.sort((a, b) => {
            // Pinned notes always stay on top
            if (a.is_pinned !== b.is_pinned) {
                return b.is_pinned - a.is_pinned;
            }

            if (state.sortBy === 'newest') {
                return new Date(b.updated_at) - new Date(a.updated_at);
            } else if (state.sortBy === 'oldest') {
                return new Date(a.updated_at) - new Date(b.updated_at);
            } else if (state.sortBy === 'az') {
                return a.title.localeCompare(b.title);
            } else if (state.sortBy === 'za') {
                return b.title.localeCompare(a.title);
            }
            return 0;
        });
    }

    // Render Note Cards
    function renderNotes() {
        notesContainer.innerHTML = '';

        if (state.notes.length === 0) {
            notesContainer.style.display = 'none';
            emptyState.style.display = 'block';

            if (state.searchQuery) {
                emptyTitle.textContent = 'No matching notes';
                emptyDesc.textContent = `No notes found matching "${state.searchQuery}". Try a different keyword or clear search.`;
                emptyNewNoteBtn.style.display = 'none';
            } else if (state.currentCategory !== 'All') {
                emptyTitle.textContent = `No notes in "${state.currentCategory}"`;
                emptyDesc.textContent = `You haven't added any notes to this collection yet.`;
                emptyNewNoteBtn.style.display = 'inline-flex';
            } else {
                emptyTitle.textContent = 'Your Notebook is Empty';
                emptyDesc.textContent = 'Capture thoughts, daily journals, tasks, and ideas in your classic notebook.';
                emptyNewNoteBtn.style.display = 'inline-flex';
            }

            notesCountSubtitle.textContent = '0 notes';
            return;
        }

        notesContainer.style.display = 'grid';
        emptyState.style.display = 'none';
        notesCountSubtitle.textContent = `${state.notes.length} note${state.notes.length === 1 ? '' : 's'}`;

        state.notes.forEach(note => {
            const card = document.createElement('article');
            card.className = `note-card color-${note.color || 'parchment'} ${note.is_pinned ? 'pinned' : ''}`;
            card.dataset.id = note.id;

            const snippet = escapeHtml(note.content);
            const title = escapeHtml(note.title);
            const category = escapeHtml(note.category || 'General');
            const dateStr = formatDate(note.updated_at);
            const { words } = calculateWordAndCharCount(note.content);

            card.innerHTML = `
                <div>
                    <div class="note-card-top">
                        <span class="note-category-tag">${category}</span>
                        <button class="pin-icon-btn" data-action="pin" title="${note.is_pinned ? 'Unpin note' : 'Pin note to top'}">
                            ${note.is_pinned ? '📌' : '📍'}
                        </button>
                    </div>
                    <h3 class="note-title">${title}</h3>
                    <div class="note-snippet">${snippet || '<em>(No content)</em>'}</div>
                </div>
                <div class="note-card-bottom">
                    <span class="note-date">${dateStr} · ${words} words</span>
                    <div class="card-actions">
                        <button class="action-btn-small" data-action="view" title="Read Note">📖</button>
                        <button class="action-btn-small" data-action="edit" title="Edit Note">✏️</button>
                        <button class="action-btn-small" data-action="copy" title="Copy Content">📋</button>
                        <button class="action-btn-small delete-hover" data-action="delete" title="Delete Note">🗑️</button>
                    </div>
                </div>
            `;

            // Card click behavior
            card.addEventListener('click', (e) => {
                const actionBtn = e.target.closest('[data-action]');
                if (actionBtn) {
                    e.stopPropagation();
                    const action = actionBtn.dataset.action;
                    handleCardAction(action, note);
                } else {
                    openReadModal(note);
                }
            });

            notesContainer.appendChild(card);
        });
    }

    // Handle Quick Actions
    async function handleCardAction(action, note) {
        if (action === 'view') {
            openReadModal(note);
        } else if (action === 'edit') {
            openEditModal(note);
        } else if (action === 'pin') {
            togglePin(note.id);
        } else if (action === 'copy') {
            copyNoteContent(note);
        } else if (action === 'delete') {
            openDeleteModal(note);
        }
    }

    // Toggle Pin
    async function togglePin(noteId) {
        try {
            const res = await fetch(`/api/notes/${noteId}/pin`, { method: 'PATCH' });
            const data = await res.json();
            if (data.success) {
                showToast(data.note.is_pinned ? 'Note pinned to top 📌' : 'Note unpinned');
                loadNotes();
            } else {
                showToast('Failed to update pin status.');
            }
        } catch (err) {
            console.error('Error toggling pin:', err);
            showToast('Network error while toggling pin.');
        }
    }

    // Copy Note Content
    function copyNoteContent(note) {
        const textToCopy = `${note.title}\n\n${note.content}`;
        navigator.clipboard.writeText(textToCopy).then(() => {
            showToast('Note copied to clipboard! 📋');
        }).catch(() => {
            showToast('Failed to copy text.');
        });
    }

    // Update statistics
    async function updateStats() {
        try {
            const res = await fetch('/api/stats');
            const data = await res.json();
            if (data.success) {
                statTotal.textContent = data.total_notes;
                statPinned.textContent = data.pinned_notes;
                statCategories.textContent = data.total_categories;
                allCountBadge.textContent = data.total_notes;
            }
        } catch (err) {
            console.error('Stats fetch error:', err);
        }
    }

    // Dynamic Categories Sidebar List
    async function updateCategoriesList() {
        try {
            const res = await fetch('/api/categories');
            const data = await res.json();
            if (!data.success) return;

            const categories = data.categories;

            // Preserve "All Notes" item
            const allBtn = categoryList.querySelector('[data-category="All"]');
            categoryList.innerHTML = '';
            categoryList.appendChild(allBtn);

            // Populate datalist for category input autocomplete
            const datalist = document.getElementById('categoriesDatalist');
            datalist.innerHTML = `
                <option value="Personal">
                <option value="Work">
                <option value="Ideas">
                <option value="Literature">
                <option value="Study">
            `;

            categories.forEach(cat => {
                if (!cat) return;
                const btn = document.createElement('button');
                btn.className = `category-item ${state.currentCategory === cat ? 'active' : ''}`;
                btn.dataset.category = cat;

                // Category Icon heuristic
                let icon = '📁';
                const lower = cat.toLowerCase();
                if (lower.includes('work') || lower.includes('project')) icon = '💼';
                else if (lower.includes('personal') || lower.includes('journal')) icon = '📔';
                else if (lower.includes('idea') || lower.includes('thought')) icon = '💡';
                else if (lower.includes('lit') || lower.includes('book') || lower.includes('quote')) icon = '📚';
                else if (lower.includes('study') || lower.includes('school')) icon = '🎓';

                btn.innerHTML = `
                    <span class="cat-icon">${icon}</span>
                    <span class="cat-name">${escapeHtml(cat)}</span>
                `;

                btn.addEventListener('click', () => {
                    selectCategory(cat);
                });

                categoryList.appendChild(btn);

                // Add to datalist
                const option = document.createElement('option');
                option.value = cat;
                datalist.appendChild(option);
            });
        } catch (err) {
            console.error('Category update error:', err);
        }
    }

    function selectCategory(category) {
        state.currentCategory = category;
        currentViewTitle.textContent = category === 'All' ? 'All Notes' : category;

        document.querySelectorAll('.category-item').forEach(item => {
            if (item.dataset.category === category) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        loadNotes();
    }

    // All Notes category click
    categoryList.querySelector('[data-category="All"]').addEventListener('click', () => {
        selectCategory('All');
    });

    // Search Handling with debounce
    let searchDebounce;
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.trim();
        state.searchQuery = query;
        clearSearchBtn.style.display = query ? 'block' : 'none';

        clearTimeout(searchDebounce);
        searchDebounce = setTimeout(() => {
            loadNotes();
        }, 250);
    });

    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        state.searchQuery = '';
        clearSearchBtn.style.display = 'none';
        searchInput.focus();
        loadNotes();
    });

    // Sort order change
    sortOrderSelect.addEventListener('change', (e) => {
        state.sortBy = e.target.value;
        applySorting();
        renderNotes();
    });

    // Color Swatch Selection
    colorPicker.querySelectorAll('.color-option').forEach(swatch => {
        swatch.addEventListener('click', () => {
            colorPicker.querySelectorAll('.color-option').forEach(s => s.classList.remove('selected'));
            swatch.classList.add('selected');
            const radio = swatch.querySelector('input[type="radio"]');
            radio.checked = true;
            state.selectedColor = swatch.dataset.color;
        });
    });

    // Word & Char Counter
    noteContentInput.addEventListener('input', () => {
        const { words, chars } = calculateWordAndCharCount(noteContentInput.value);
        charWordCount.textContent = `${words} word${words === 1 ? '' : 's'} | ${chars} character${chars === 1 ? '' : 's'}`;
    });

    // Open Modal for New Note
    function openCreateModal() {
        state.editingNoteId = null;
        modalTitle.textContent = 'Compose New Note';
        noteIdInput.value = '';
        noteTitleInput.value = '';
        noteCategoryInput.value = state.currentCategory !== 'All' ? state.currentCategory : 'Personal';
        noteContentInput.value = '';
        notePinnedInput.checked = false;
        selectColorSwatch('parchment');
        charWordCount.textContent = '0 words | 0 characters';
        noteModal.style.display = 'flex';
        setTimeout(() => noteTitleInput.focus(), 50);
    }

    // Open Modal for Editing
    function openEditModal(note) {
        state.editingNoteId = note.id;
        modalTitle.textContent = 'Edit Note';
        noteIdInput.value = note.id;
        noteTitleInput.value = note.title;
        noteCategoryInput.value = note.category || 'Personal';
        noteContentInput.value = note.content;
        notePinnedInput.checked = !!note.is_pinned;
        selectColorSwatch(note.color || 'parchment');

        const { words, chars } = calculateWordAndCharCount(note.content);
        charWordCount.textContent = `${words} word${words === 1 ? '' : 's'} | ${chars} character${chars === 1 ? '' : 's'}`;

        noteModal.style.display = 'flex';
        setTimeout(() => noteTitleInput.focus(), 50);
    }

    function selectColorSwatch(color) {
        state.selectedColor = color;
        colorPicker.querySelectorAll('.color-option').forEach(s => {
            if (s.dataset.color === color) {
                s.classList.add('selected');
                s.querySelector('input[type="radio"]').checked = true;
            } else {
                s.classList.remove('selected');
            }
        });
    }

    function closeNoteModal() {
        noteModal.style.display = 'none';
        noteForm.reset();
        state.editingNoteId = null;
    }

    openNewNoteBtn.addEventListener('click', openCreateModal);
    emptyNewNoteBtn.addEventListener('click', openCreateModal);
    closeModalBtn.addEventListener('click', closeNoteModal);
    cancelModalBtn.addEventListener('click', closeNoteModal);

    // Save Note (Create or Update)
    noteForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const title = noteTitleInput.value.trim();
        const content = noteContentInput.value;
        const category = noteCategoryInput.value.trim() || 'Personal';
        const color = state.selectedColor || 'parchment';
        const is_pinned = notePinnedInput.checked ? 1 : 0;

        if (!title) {
            showToast('Please enter a note title.');
            noteTitleInput.focus();
            return;
        }

        const payload = { title, content, category, color, is_pinned };

        try {
            let res;
            if (state.editingNoteId) {
                res = await fetch(`/api/notes/${state.editingNoteId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            } else {
                res = await fetch('/api/notes', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });
            }

            const data = await res.json();
            if (data.success) {
                showToast(state.editingNoteId ? 'Note updated successfully ✨' : 'Note created successfully ✒️');
                closeNoteModal();
                loadNotes();
            } else {
                showToast(data.message || 'Error saving note.');
            }
        } catch (err) {
            console.error('Error saving note:', err);
            showToast('Failed to save note to database.');
        }
    });

    // Reader Modal
    function openReadModal(note) {
        state.activeReadingNote = note;
        readCategory.textContent = note.category || 'General';
        readDate.textContent = `Updated on ${formatDate(note.updated_at)}`;
        readTitle.textContent = note.title;
        readContent.textContent = note.content || '(Empty Note)';
        
        if (note.is_pinned) {
            readPinIndicator.style.display = 'inline';
        } else {
            readPinIndicator.style.display = 'none';
        }

        const { words } = calculateWordAndCharCount(note.content);
        readWordCount.textContent = `${words} words`;

        // Apply stationery card color
        readCardTheme.className = `modal-card read-card color-${note.color || 'parchment'}`;

        readModal.style.display = 'flex';
    }

    function closeReadModal() {
        readModal.style.display = 'none';
        state.activeReadingNote = null;
    }

    closeReadModalBtn.addEventListener('click', closeReadModal);

    readCopyBtn.addEventListener('click', () => {
        if (state.activeReadingNote) {
            copyNoteContent(state.activeReadingNote);
        }
    });

    readPrintBtn.addEventListener('click', () => {
        if (state.activeReadingNote) {
            window.print();
        }
    });

    readEditBtn.addEventListener('click', () => {
        if (state.activeReadingNote) {
            const note = state.activeReadingNote;
            closeReadModal();
            openEditModal(note);
        }
    });

    // Delete Modal
    function openDeleteModal(note) {
        state.deletingNoteId = note.id;
        deleteNoteTitle.textContent = `"${note.title}"`;
        deleteModal.style.display = 'flex';
    }

    function closeDeleteModal() {
        deleteModal.style.display = 'none';
        state.deletingNoteId = null;
    }

    cancelDeleteBtn.addEventListener('click', closeDeleteModal);

    confirmDeleteBtn.addEventListener('click', async () => {
        if (!state.deletingNoteId) return;

        try {
            const res = await fetch(`/api/notes/${state.deletingNoteId}`, {
                method: 'DELETE'
            });
            const data = await res.json();
            if (data.success) {
                showToast('Note deleted 🗑️');
                closeDeleteModal();
                loadNotes();
            } else {
                showToast(data.message || 'Error deleting note.');
            }
        } catch (err) {
            console.error('Error deleting note:', err);
            showToast('Failed to delete note from database.');
        }
    });

    // Keyboard Shortcuts
    document.addEventListener('keydown', (e) => {
        // Esc to close any open modal
        if (e.key === 'Escape') {
            if (noteModal.style.display === 'flex') closeNoteModal();
            if (readModal.style.display === 'flex') closeReadModal();
            if (deleteModal.style.display === 'flex') closeDeleteModal();
        }

        // Ctrl + K or Cmd + K or "/" to search
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            searchInput.focus();
            searchInput.select();
        }

        // Ctrl + N or Alt + N for New Note
        if ((e.altKey && e.key.toLowerCase() === 'n') || ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'n')) {
            e.preventDefault();
            openCreateModal();
        }
    });

    // Backdrop click to close modals
    [noteModal, readModal, deleteModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                if (modal === noteModal) closeNoteModal();
                if (modal === readModal) closeReadModal();
                if (modal === deleteModal) closeDeleteModal();
            }
        });
    });

    // Initial Load
    loadNotes();
});
