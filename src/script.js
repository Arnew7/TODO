(() => {
    const els = {
        list: document.getElementById('todo-list'),
        addBtn: document.getElementById('add-btn'),
        modal: document.getElementById('modal'),
        modalTitle: document.getElementById('modal-title'),
        modalText: document.getElementById('modal-text'),
        modalSave: document.getElementById('modal-save'),
        modalCancel: document.getElementById('modal-cancel'),
        search: document.getElementById('search'),
        filter: document.getElementById('filter'),
        themeToggle: document.getElementById('theme-toggle'),
        themeIcon: document.getElementById('theme-icon'),
    };

    const STORAGE_KEY = 'todo_v1';
    const THEME_KEY = 'theme_v1';
    let todos = [];
    let editingId = null;

    const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

    function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(todos)); }
    function load() {
        try {
            todos = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
                { id: uid(), text: 'Empty...', done: false }
            ];
        } catch { todos = []; }
    }

    function render() {
        const query = els.search.value.toLowerCase();
        const filter = els.filter.value;
        els.list.innerHTML = '';

        const filteredTodos = todos
            .filter(t => (filter === 'all') ||
                (filter === 'active' && !t.done) ||
                (filter === 'completed' && t.done))
            .filter(t => t.text.toLowerCase().includes(query));

        if (filteredTodos.length === 0) {
            const li = document.createElement('li');
            li.className = 'todo-item empty-item';
            const text = document.createElement('div');
            text.className = 'task-text';
            text.textContent = 'Empty...';
            li.appendChild(text);
            els.list.appendChild(li);
            return;
        }

        filteredTodos.forEach(t => {
            const li = document.createElement('li');
            li.className = 'todo-item';

            const cb = document.createElement('div');
            cb.className = 'checkbox' + (t.done ? ' checked' : '');
            cb.innerHTML = t.done ? '✓' : '';
            cb.onclick = () => { t.done = !t.done; save(); render(); };

            const text = document.createElement('div');
            text.className = 'task-text' + (t.done ? ' done' : '');
            text.textContent = t.text;

            const actions = document.createElement('div');
            actions.className = 'actions';
            actions.innerHTML = `
          <button class="action-btn edit" title="Edit">✏️</button>
          <button class="action-btn delete" title="Delete">🗑️</button>
        `;

            actions.querySelector('.edit').onclick = () => openModal('NEW NOTE', t);
            actions.querySelector('.delete').onclick = () => {
                if (confirm('Delete this note?')) {
                    todos = todos.filter(x => x.id !== t.id);
                    save();
                    render();
                }
            };

            li.append(cb, text, actions);
            els.list.appendChild(li);
        });
    }

    // Modal
    function openModal(title, task = null) {
        editingId = task ? task.id : null;
        els.modalTitle.textContent = title;
        els.modalText.value = task ? task.text : '';
        els.modal.classList.remove('hidden');
        els.modalText.focus();
    }
    function closeModal() {
        els.modal.classList.add('hidden');
        editingId = null;
        els.modalText.value = '';
    }

    els.addBtn.onclick = () => openModal('NEW NOTE');
    els.modalCancel.onclick = closeModal;
    els.modalSave.onclick = () => {
        const text = els.modalText.value.trim();
        if (!text) return alert('Enter note text!');
        if (editingId) todos.find(t => t.id === editingId).text = text;
        else todos.unshift({ id: uid(), text, done: false });
        save(); render(); closeModal();
    };

    els.search.oninput = render;
    els.filter.onchange = render;
    els.modal.onclick = e => { if (e.target === els.modal) closeModal(); };
    document.onkeydown = e => { if (e.key === 'Escape') closeModal(); };


    function setTheme(theme) {
        document.documentElement.classList.toggle('light', theme === 'light');
        els.themeIcon.textContent = theme === 'light' ? '🌙' : '☀️';
        localStorage.setItem(THEME_KEY, theme);
    }

    els.themeToggle.onclick = () => {
        const newTheme = document.documentElement.classList.contains('light') ? 'dark' : 'light';
        setTheme(newTheme);
    };

    // Init
    (function init() {
        const theme = localStorage.getItem(THEME_KEY) || 'dark';
        setTheme(theme);
        load();
        render();
    })();
})();