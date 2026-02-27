/**
 * CozyFocus — 待办事项
 * 轻量级半透明待办面板
 */

const Todo = {
    _panelEl: null,
    _listEl: null,
    _inputEl: null,
    _isOpen: false,

    init() {
        this._createPanel();
        this._render();
    },

    /** 创建面板 DOM */
    _createPanel() {
        const panel = document.createElement('div');
        panel.id = 'todo-panel';
        panel.className = 'side-panel';
        panel.innerHTML = `
      <div class="side-panel__header">
        <span class="side-panel__title">📝 待办事项</span>
        <button class="side-panel__close" id="todo-close">✕</button>
      </div>
      <div class="todo-input-row">
        <input type="text" id="todo-input" class="todo-input" placeholder="添加新任务…" maxlength="100">
        <button class="todo-add-btn" id="todo-add-btn">+</button>
      </div>
      <div class="todo-list" id="todo-list"></div>
      <div class="todo-footer" id="todo-footer"></div>
    `;
        document.body.appendChild(panel);

        this._panelEl = panel;
        this._listEl = panel.querySelector('#todo-list');
        this._inputEl = panel.querySelector('#todo-input');

        // 事件绑定
        panel.querySelector('#todo-close').addEventListener('click', () => this.toggle());
        panel.querySelector('#todo-add-btn').addEventListener('click', () => this._addFromInput());
        this._inputEl.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') this._addFromInput();
        });
    },

    /** 切换面板显示 */
    toggle() {
        this._isOpen = !this._isOpen;
        this._panelEl.classList.toggle('side-panel--open', this._isOpen);
        if (this._isOpen) {
            setTimeout(() => this._inputEl.focus(), 300);
        }
    },

    /** 从输入框添加任务 */
    _addFromInput() {
        const text = this._inputEl.value.trim();
        if (!text) return;
        Store.addTodo(text);
        this._inputEl.value = '';
        this._render();
    },

    /** 渲染待办列表 */
    _render() {
        const todos = Store.getTodos();
        const listEl = this._listEl;
        const footerEl = this._panelEl.querySelector('#todo-footer');

        if (todos.length === 0) {
            listEl.innerHTML = '<div class="todo-empty">还没有待办事项 ✨</div>';
            footerEl.innerHTML = '';
            return;
        }

        listEl.innerHTML = todos.map(todo => `
      <div class="todo-item ${todo.done ? 'todo-item--done' : ''}" data-id="${todo.id}">
        <button class="todo-check" data-action="toggle">${todo.done ? '✓' : ''}</button>
        <span class="todo-text">${this._escapeHtml(todo.text)}</span>
        <button class="todo-delete" data-action="delete">✕</button>
      </div>
    `).join('');

        // 事件委托
        listEl.onclick = (e) => {
            const item = e.target.closest('[data-action]');
            if (!item) return;
            const id = e.target.closest('.todo-item')?.dataset.id;
            if (!id) return;

            if (item.dataset.action === 'toggle') {
                Store.toggleTodo(id);
                this._render();
            } else if (item.dataset.action === 'delete') {
                Store.removeTodo(id);
                this._render();
            }
        };

        // 底部统计
        const done = todos.filter(t => t.done).length;
        const total = todos.length;
        footerEl.innerHTML = `
      <span class="todo-stats">${done}/${total} 已完成</span>
      ${done > 0 ? '<button class="todo-clear-btn" id="todo-clear-done">清除已完成</button>' : ''}
    `;
        const clearBtn = footerEl.querySelector('#todo-clear-done');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                Store.clearDoneTodos();
                this._render();
            });
        }
    },

    _escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },
};
