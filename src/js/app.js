/**
 * CozyFocus — 应用入口
 * 串联所有模块 + UX 增强功能
 */

document.addEventListener('DOMContentLoaded', () => {
    console.log('🏠 CozyFocus 已加载');

    // ===== 初始化数据层 =====
    Store.init();
    Economy.init();

    // ===== DOM 引用 =====
    const timerDisplay = document.getElementById('timer-display');
    const timerModeLabel = document.getElementById('timer-mode-label');
    const timerProgressBar = document.getElementById('timer-progress-bar');
    const timerFloat = document.getElementById('timer-float');
    const btnStart = document.getElementById('btn-start');
    const btnReset = document.getElementById('btn-reset');
    const focusTaskDisplay = document.getElementById('focus-task-display');
    const todayStatsEl = document.getElementById('today-stats');

    // ===== 初始化计时器 =====
    Timer.init({
        onTick({ display, progress, isRunning, mode }) {
            if (timerDisplay) timerDisplay.textContent = display;
            if (timerProgressBar) timerProgressBar.style.width = progress + '%';
            if (timerFloat) {
                timerFloat.classList.toggle('focusing', isRunning && mode === 'focus');
                timerFloat.classList.toggle('breaking', isRunning && mode === 'break');
            }
            if (btnStart) {
                btnStart.querySelector('.btn-icon').textContent = isRunning ? '⏸' : '▶';
            }
            if (timerModeLabel) {
                timerModeLabel.textContent = mode === 'focus' ? '专注模式' : '休息模式';
            }
        },

        onComplete(mode) {
            // 🔔 播放提示音
            Audio.playChime();

            // 💫 庆祝动效
            triggerCelebration(mode);

            // 更新今日统计
            updateTodayStats();

            if (mode === 'focus') {
                showNotification('🎉', '专注完成！', '获得了专注硬币，休息一下吧', '开始休息', () => {
                    Timer.switchMode('break');
                    Timer.start();
                });
            } else {
                showNotification('☕', '休息结束', '精力恢复了，继续加油！', '开始专注', () => {
                    Timer.switchMode('focus');
                    Timer.start();
                });
            }
        },

        onCoinEarned(amount, total) {
            Economy.showCoinEarned(amount, total);
            Audio.playCoin();
            updateTodayStats();
        },
    });

    btnStart?.addEventListener('click', () => { Audio.playClick(); Timer.toggle(); });
    btnReset?.addEventListener('click', () => { Audio.playClick(); Timer.reset(); });

    // 🔄 点击模式标签快速切换
    timerModeLabel?.addEventListener('click', () => {
        if (Timer.getState().isRunning) return; // 运行中不允许切换
        const newMode = Timer.getState().mode === 'focus' ? 'break' : 'focus';
        Timer.switchMode(newMode);
        Audio.playClick();
    });
    if (timerModeLabel) timerModeLabel.style.cursor = 'pointer';

    // ===== 初始化模块 =====
    Todo.init();
    Wardrobe.init();
    Wardrobe.applyFromStore();
    Decoration.init();
    Decoration.applyFromStore();
    initSettingsPanel();
    initNoisePanel();

    // ===== 窗口控制 =====
    document.getElementById('btn-minimize')?.addEventListener('click', () => window.cozyAPI?.minimize());
    document.getElementById('btn-maximize')?.addEventListener('click', () => window.cozyAPI?.maximize());
    document.getElementById('btn-close')?.addEventListener('click', () => window.cozyAPI?.close());

    // ===== 底部工具栏（面板互斥） =====
    const panelMap = {
        'btn-todo': { toggle: () => Todo.toggle(), closers: [closeWardrobe, closeDecoration, closeSettings, closeNoise] },
        'btn-wardrobe': { toggle: () => Wardrobe.toggle(), closers: [closeTodo, closeDecoration, closeSettings, closeNoise] },
        'btn-furniture-shop': { toggle: () => Decoration.toggle(), closers: [closeTodo, closeWardrobe, closeSettings, closeNoise] },
        'btn-music': { toggle: () => toggleNoisePanel(), closers: [closeTodo, closeWardrobe, closeDecoration, closeSettings] },
        'btn-settings': { toggle: () => toggleSettingsPanel(), closers: [closeTodo, closeWardrobe, closeDecoration, closeNoise] },
    };

    Object.entries(panelMap).forEach(([id, { toggle, closers }]) => {
        document.getElementById(id)?.addEventListener('click', () => {
            closers.forEach(fn => fn());
            toggle();
            toggleActiveBtn(id);
        });
    });

    // 📌 置顶按钮
    const btnPin = document.getElementById('btn-pin');
    if (btnPin) {
        btnPin.addEventListener('click', async () => {
            const isOnTop = await window.cozyAPI?.toggleAlwaysOnTop();
            btnPin.classList.toggle('active', isOnTop);
            btnPin.querySelector('.bottom-bar__icon').textContent = isOnTop ? '📍' : '📌';
        });
    }

    // 占位
    document.getElementById('btn-pets')?.addEventListener('click', () => toggleActiveBtn('btn-pets'));

    // ===== ⌨️ 键盘快捷键 =====
    document.addEventListener('keydown', (e) => {
        // 如果焦点在输入框中，忽略快捷键
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

        switch (e.code) {
            case 'Space':
                e.preventDefault();
                Timer.toggle();
                Audio.playClick();
                break;
            case 'KeyR':
                Timer.reset();
                Audio.playClick();
                break;
            case 'Digit1':
                if (!Timer.getState().isRunning) { Timer.switchMode('focus'); Audio.playClick(); }
                break;
            case 'Digit2':
                if (!Timer.getState().isRunning) { Timer.switchMode('break'); Audio.playClick(); }
                break;
        }
    });

    // ===== 角色和猫咪 =====
    const character = document.getElementById('character');
    if (character) {
        character.addEventListener('click', () => {
            character.style.transition = 'transform 0.3s ease';
            character.style.transform = 'translateX(-50%) scale(1.06)';
            setTimeout(() => { character.style.transform = 'translateX(-50%)'; }, 300);
        });
    }

    const cat = document.getElementById('cat');
    if (cat) {
        cat.addEventListener('click', () => {
            cat.style.transition = 'transform 0.3s ease';
            cat.style.transform = 'scale(1.12) rotate(5deg)';
            setTimeout(() => { cat.style.transform = ''; }, 400);
        });
    }

    // ===== 初始化显示 =====
    updateTodayStats();
    updateDayNightCycle();
    setInterval(updateDayNightCycle, 60 * 1000);
});

// ===== 今日统计 =====
function updateTodayStats() {
    const el = document.getElementById('today-stats');
    if (!el) return;
    const today = new Date().toISOString().slice(0, 10);
    const stats = Store.getData().dailyStats?.[today] || { sessions: 0, minutes: 0 };
    const coins = Store.getCoins();
    el.innerHTML = `<span>🍅 ${stats.sessions}</span><span>⏱ ${Store.getEconomy().totalFocusMinutes}m</span><span>🪙 ${coins}</span>`;
}

// ===== 底部按钮 active =====
function toggleActiveBtn(activeId) {
    document.querySelectorAll('.bottom-bar__btn').forEach(btn => {
        if (btn.id === activeId) btn.classList.toggle('active');
        else if (btn.id !== 'btn-pin') btn.classList.remove('active');
    });
}

// ===== 面板关闭辅助 =====
function closeTodo() { if (Todo._isOpen) Todo.toggle(); }
function closeWardrobe() { if (Wardrobe._isOpen) Wardrobe.toggle(); }
function closeDecoration() { if (Decoration._isOpen) Decoration.toggle(); }
function closeSettings() { if (settingsOpen) toggleSettingsPanel(); }
function closeNoise() { if (noiseOpen) toggleNoisePanel(); }

// ===== 完成通知弹窗 =====
function showNotification(emoji, title, sub, btnText, onAction) {
    const overlay = document.createElement('div');
    overlay.className = 'notification-overlay';
    const notif = document.createElement('div');
    notif.className = 'timer-notification';
    notif.innerHTML = `
    <div class="timer-notification__emoji">${emoji}</div>
    <div class="timer-notification__title">${title}</div>
    <div class="timer-notification__sub">${sub}</div>
    <button class="timer-notification__btn timer-notification__btn--primary">${btnText}</button>
  `;
    document.body.appendChild(overlay);
    document.body.appendChild(notif);
    const close = () => { overlay.remove(); notif.remove(); };
    notif.querySelector('button').addEventListener('click', () => { close(); if (onAction) onAction(); });
    overlay.addEventListener('click', close);
}

// ===== 💫 庆祝动效 =====
function triggerCelebration(mode) {
    const character = document.getElementById('character');
    const cat = document.getElementById('cat');

    if (character) {
        character.style.transition = 'transform 0.5s ease';
        character.style.transform = 'translateX(-50%) scale(1.08) translateY(-6px)';
        setTimeout(() => { character.style.transform = 'translateX(-50%)'; }, 800);
    }
    if (cat) {
        cat.style.transition = 'transform 0.5s ease';
        cat.style.transform = 'scale(1.15) rotate(8deg)';
        setTimeout(() => { cat.style.transform = ''; }, 800);
    }

    // 撒花效果
    if (mode === 'focus') spawnConfetti();
}

function spawnConfetti() {
    const colors = ['#66ccff', '#F0DDA8', '#E8A8B8', '#A8CCA0', '#B8A9D9', '#F0B088'];
    for (let i = 0; i < 20; i++) {
        const p = document.createElement('div');
        p.style.cssText = `
      position:fixed; width:6px; height:6px; border-radius:50%;
      background:${colors[i % colors.length]};
      top:45%; left:50%;
      pointer-events:none; z-index:200;
      animation: confettiFall ${1 + Math.random()}s ease forwards;
      animation-delay: ${Math.random() * 0.3}s;
      --x: ${-100 + Math.random() * 200}px;
      --r: ${Math.random() * 360}deg;
    `;
        document.body.appendChild(p);
        setTimeout(() => p.remove(), 2000);
    }
}

// ===== 🎵 白噪音面板 =====
let noisePanel = null;
let noiseOpen = false;

function initNoisePanel() {
    const panel = document.createElement('div');
    panel.id = 'noise-panel';
    panel.className = 'side-panel';
    panel.style.left = 'auto';
    panel.style.right = '14px';
    panel.style.transform = 'translateX(280px)';
    document.body.appendChild(panel);
    noisePanel = panel;
    renderNoisePanel();
}

function toggleNoisePanel() {
    noiseOpen = !noiseOpen;
    if (noisePanel) {
        noisePanel.classList.toggle('side-panel--open', noiseOpen);
        noisePanel.style.transform = noiseOpen ? 'translateX(0)' : 'translateX(280px)';
        if (noiseOpen) renderNoisePanel();
    }
}

function renderNoisePanel() {
    if (!noisePanel) return;
    const current = Audio.getCurrentNoise();
    noisePanel.innerHTML = `
    <div class="side-panel__header">
      <span class="side-panel__title">🎵 白噪音</span>
      <button class="side-panel__close" id="noise-close">✕</button>
    </div>
    <div class="noise-list">
      ${Audio.NOISES.map(n => `
        <button class="noise-btn ${current === n.id || (!current && n.id === 'none') ? 'noise-btn--active' : ''}"
                data-noise="${n.id}">
          <span class="noise-btn__icon">${n.icon}</span>
          <span class="noise-btn__name">${n.name}</span>
        </button>
      `).join('')}
    </div>
    <div class="noise-tip">快捷键: 空格=开始/暂停 R=重置 1/2=切模式</div>
  `;
    noisePanel.querySelector('#noise-close')?.addEventListener('click', () => toggleNoisePanel());
    noisePanel.querySelectorAll('[data-noise]').forEach(btn => {
        btn.addEventListener('click', () => {
            Audio.toggleNoise(btn.dataset.noise);
            renderNoisePanel();
        });
    });
}

// ===== 设置面板 =====
let settingsPanel = null;
let settingsOpen = false;

function initSettingsPanel() {
    const panel = document.createElement('div');
    panel.id = 'settings-panel';
    panel.className = 'side-panel';
    panel.innerHTML = buildSettingsHTML();
    document.body.appendChild(panel);
    settingsPanel = panel;
    panel.querySelector('#settings-close')?.addEventListener('click', () => toggleSettingsPanel());
    bindSettingsEvents(panel);
}

function toggleSettingsPanel() {
    settingsOpen = !settingsOpen;
    if (settingsPanel) {
        settingsPanel.classList.toggle('side-panel--open', settingsOpen);
        if (settingsOpen) refreshSettingsValues();
    }
}

function buildSettingsHTML() {
    return `
    <div class="side-panel__header">
      <span class="side-panel__title">⚙️ 设置</span>
      <button class="side-panel__close" id="settings-close">✕</button>
    </div>
    <div class="settings-group">
      <div class="settings-group__title">计时器</div>
      <div class="settings-row">
        <span class="settings-label">专注时长</span>
        <div class="settings-value">
          <button class="settings-btn" data-setting="focusDuration" data-delta="-5">−</button>
          <span class="settings-number" id="val-focus">25</span>
          <span class="settings-label">分钟</span>
          <button class="settings-btn" data-setting="focusDuration" data-delta="5">+</button>
        </div>
      </div>
      <div class="settings-row">
        <span class="settings-label">休息时长</span>
        <div class="settings-value">
          <button class="settings-btn" data-setting="breakDuration" data-delta="-1">−</button>
          <span class="settings-number" id="val-break">5</span>
          <span class="settings-label">分钟</span>
          <button class="settings-btn" data-setting="breakDuration" data-delta="1">+</button>
        </div>
      </div>
      <div class="settings-row">
        <span class="settings-label">长休息</span>
        <div class="settings-value">
          <button class="settings-btn" data-setting="longBreakDuration" data-delta="-5">−</button>
          <span class="settings-number" id="val-longbreak">15</span>
          <span class="settings-label">分钟</span>
          <button class="settings-btn" data-setting="longBreakDuration" data-delta="5">+</button>
        </div>
      </div>
    </div>
    <div class="settings-group">
      <div class="settings-group__title">统计</div>
      <div class="settings-row">
        <span class="settings-label">总专注</span>
        <span class="settings-number" id="stat-minutes" style="color:var(--color-accent-sky)">0 分钟</span>
      </div>
      <div class="settings-row">
        <span class="settings-label">总番茄钟</span>
        <span class="settings-number" id="stat-sessions">0 次</span>
      </div>
      <div class="settings-row">
        <span class="settings-label">总硬币</span>
        <span class="settings-number" id="stat-coins" style="color:var(--color-coin)">0</span>
      </div>
    </div>
    <div class="settings-group">
      <div class="settings-group__title">快捷键</div>
      <div class="settings-row"><span class="settings-label">空格</span><span class="settings-number">开始/暂停</span></div>
      <div class="settings-row"><span class="settings-label">R</span><span class="settings-number">重置</span></div>
      <div class="settings-row"><span class="settings-label">1 / 2</span><span class="settings-number">专注/休息</span></div>
    </div>
  `;
}

function bindSettingsEvents(panel) {
    panel.querySelectorAll('[data-setting]').forEach(btn => {
        btn.addEventListener('click', () => {
            const key = btn.dataset.setting;
            const delta = parseInt(btn.dataset.delta);
            const settings = Store.getSettings();
            const newVal = Math.max(1, (settings[key] || 0) + delta);
            Store.updateSettings({ [key]: newVal });
            refreshSettingsValues();
            if (!Timer.getState().isRunning) Timer.reset();
            Audio.playClick();
        });
    });
}

function refreshSettingsValues() {
    const s = Store.getSettings();
    const e = Store.getEconomy();
    const el = (id) => document.getElementById(id);
    if (el('val-focus')) el('val-focus').textContent = s.focusDuration;
    if (el('val-break')) el('val-break').textContent = s.breakDuration;
    if (el('val-longbreak')) el('val-longbreak').textContent = s.longBreakDuration;
    if (el('stat-minutes')) el('stat-minutes').textContent = e.totalFocusMinutes + ' 分钟';
    if (el('stat-sessions')) el('stat-sessions').textContent = e.totalSessions + ' 次';
    if (el('stat-coins')) el('stat-coins').textContent = e.totalCoinsEarned;
}

// ===== 昼夜光影 =====
function updateDayNightCycle() {
    const hour = new Date().getHours();
    const sky = document.getElementById('window-sky');
    const celestial = document.getElementById('celestial');
    const ambientLight = document.getElementById('ambient-light');
    const wall = document.querySelector('.room__wall');
    if (!sky || !celestial) return;

    let skyGradient, isMoon, ambientOpacity, wallFilter;
    if (hour >= 6 && hour < 10) {
        skyGradient = 'linear-gradient(180deg, #88ccee 0%, #aaddee 50%, #ddeeff 100%)';
        isMoon = false; ambientOpacity = 0.3; wallFilter = '';
    } else if (hour >= 10 && hour < 16) {
        skyGradient = 'linear-gradient(180deg, #66ccff 0%, #99ddff 40%, #cceeff 100%)';
        isMoon = false; ambientOpacity = 0.2; wallFilter = '';
    } else if (hour >= 16 && hour < 19) {
        skyGradient = 'linear-gradient(180deg, #ff9966 0%, #ff7799 30%, #cc88bb 100%)';
        isMoon = false; ambientOpacity = 0.5; wallFilter = 'brightness(0.95) sepia(0.03)';
    } else if (hour >= 19 && hour < 22) {
        skyGradient = 'linear-gradient(180deg, #3D3D5C 0%, #4A4A6A 50%, #5A5A7A 100%)';
        isMoon = true; ambientOpacity = 0.7; wallFilter = 'brightness(0.85) sepia(0.05)';
    } else {
        skyGradient = 'linear-gradient(180deg, #1A1A2E 0%, #2C2C4A 50%, #3D3D5C 100%)';
        isMoon = true; ambientOpacity = 0.9; wallFilter = 'brightness(0.75) sepia(0.08)';
    }
    sky.style.background = skyGradient;
    celestial.classList.toggle('moon', isMoon);
    if (ambientLight) ambientLight.style.opacity = ambientOpacity;
    if (wall) wall.style.filter = wallFilter;
    if (hour >= 20 || hour < 5) addStarsToSky(sky);
}

function addStarsToSky(sky) {
    if (sky.querySelector('.star')) return;
    for (let i = 0; i < 6; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.cssText = `
      position:absolute; width:2px; height:2px; background:#FFF; border-radius:50%;
      top:${10 + Math.random() * 35}%; left:${10 + Math.random() * 80}%;
      opacity:${0.3 + Math.random() * 0.7};
      animation:twinkle ${2 + Math.random() * 3}s ease-in-out infinite;
      animation-delay:${Math.random() * 2}s;
    `;
        sky.appendChild(star);
    }
}
