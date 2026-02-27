/**
 * CozyFocus — 本地数据持久化
 * 使用 localStorage 存储所有用户数据
 */

const STORE_KEY = 'cozyfocus_data';

const DEFAULT_DATA = {
    // 设置
    settings: {
        focusDuration: 25,   // 专注时长（分钟）
        breakDuration: 5,    // 休息时长（分钟）
        longBreakDuration: 15, // 长休息时长
        longBreakInterval: 4,  // 每几个番茄钟一次长休息
        autoStartBreak: false,
        autoStartFocus: false,
    },
    // 经济
    economy: {
        coins: 0,
        totalCoinsEarned: 0,
        totalFocusMinutes: 0,
        totalSessions: 0,
    },
    // 待办事项
    todos: [],
    // 解锁的物品
    unlockedItems: {
        clothes: ['default'],
        furniture: ['default'],
    },
    // 当前装备
    equipped: {
        outfit: 'default',
        furniture: {},
    },
    // 番茄钟计数
    pomodoroCount: 0,
    // 统计
    dailyStats: {},
};

const Store = {
    _data: null,

    /** 初始化，从 localStorage 读取数据 */
    init() {
        try {
            const raw = localStorage.getItem(STORE_KEY);
            if (raw) {
                this._data = { ...DEFAULT_DATA, ...JSON.parse(raw) };
                // 确保嵌套对象也有默认值
                this._data.settings = { ...DEFAULT_DATA.settings, ...this._data.settings };
                this._data.economy = { ...DEFAULT_DATA.economy, ...this._data.economy };
                this._data.unlockedItems = { ...DEFAULT_DATA.unlockedItems, ...this._data.unlockedItems };
                this._data.equipped = { ...DEFAULT_DATA.equipped, ...this._data.equipped };
            } else {
                this._data = { ...DEFAULT_DATA };
            }
        } catch (e) {
            console.warn('数据读取失败，使用默认值:', e);
            this._data = { ...DEFAULT_DATA };
        }
        console.log('💾 数据已加载', this._data);
    },

    /** 保存到 localStorage */
    _save() {
        try {
            localStorage.setItem(STORE_KEY, JSON.stringify(this._data));
        } catch (e) {
            console.warn('数据保存失败:', e);
        }
    },

    /** 获取完整数据 */
    getData() {
        return this._data;
    },

    // ===== 设置 =====
    getSettings() { return this._data.settings; },
    updateSettings(partial) {
        Object.assign(this._data.settings, partial);
        this._save();
    },

    // ===== 经济 =====
    getCoins() { return this._data.economy.coins; },
    addCoins(amount) {
        this._data.economy.coins += amount;
        this._data.economy.totalCoinsEarned += amount;
        this._save();
        return this._data.economy.coins;
    },
    spendCoins(amount) {
        if (this._data.economy.coins >= amount) {
            this._data.economy.coins -= amount;
            this._save();
            return true;
        }
        return false;
    },

    addFocusMinutes(minutes) {
        this._data.economy.totalFocusMinutes += minutes;
        this._save();
    },

    addSession() {
        this._data.economy.totalSessions += 1;
        this._data.pomodoroCount += 1;
        this._save();

        // 记录今天的统计
        const today = new Date().toISOString().slice(0, 10);
        if (!this._data.dailyStats[today]) {
            this._data.dailyStats[today] = { sessions: 0, minutes: 0, coins: 0 };
        }
        this._data.dailyStats[today].sessions += 1;
        this._save();
    },

    getPomodoroCount() { return this._data.pomodoroCount; },
    resetPomodoroCount() { this._data.pomodoroCount = 0; this._save(); },

    getEconomy() { return this._data.economy; },

    // ===== 待办事项 =====
    getTodos() { return this._data.todos; },
    addTodo(text) {
        const todo = {
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            text,
            done: false,
            createdAt: Date.now(),
        };
        this._data.todos.push(todo);
        this._save();
        return todo;
    },
    toggleTodo(id) {
        const todo = this._data.todos.find(t => t.id === id);
        if (todo) { todo.done = !todo.done; this._save(); }
        return todo;
    },
    removeTodo(id) {
        this._data.todos = this._data.todos.filter(t => t.id !== id);
        this._save();
    },
    clearDoneTodos() {
        this._data.todos = this._data.todos.filter(t => !t.done);
        this._save();
    },

    // ===== 物品 =====
    getUnlockedItems() { return this._data.unlockedItems; },
    unlockItem(category, itemId) {
        if (!this._data.unlockedItems[category]) {
            this._data.unlockedItems[category] = [];
        }
        if (!this._data.unlockedItems[category].includes(itemId)) {
            this._data.unlockedItems[category].push(itemId);
            this._save();
        }
    },
    isItemUnlocked(category, itemId) {
        return this._data.unlockedItems[category]?.includes(itemId) || false;
    },
    getEquipped() { return this._data.equipped; },
    equipItem(category, itemId) {
        if (category === 'clothes') {
            this._data.equipped.outfit = itemId;
        } else {
            this._data.equipped.furniture[category] = itemId;
        }
        this._save();
    },
};
