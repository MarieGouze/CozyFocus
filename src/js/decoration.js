/**
 * CozyFocus — 房间装饰系统
 * 用硬币解锁家具/装饰品，替换房间元素
 */

const FURNITURE_ITEMS = [
    // 椅子坐垫颜色
    { id: 'chair-default', category: 'chair', name: '浅蓝坐垫', price: 0, color: 'rgba(102,204,255,0.2)', desc: '默认清爽蓝' },
    { id: 'chair-rose', category: 'chair', name: '玫瑰坐垫', price: 30, color: 'rgba(224,168,168,0.3)', desc: '温柔玫瑰粉' },
    { id: 'chair-sage', category: 'chair', name: '鼠尾草坐垫', price: 30, color: 'rgba(168,204,160,0.3)', desc: '自然鼠尾草绿' },
    { id: 'chair-butter', category: 'chair', name: '奶黄坐垫', price: 40, color: 'rgba(240,221,168,0.3)', desc: '温暖奶黄色' },
    { id: 'chair-lilac', category: 'chair', name: '丁香坐垫', price: 50, color: 'rgba(184,169,217,0.3)', desc: '梦幻丁香紫' },

    // 台灯灯罩颜色
    { id: 'lamp-default', category: 'lamp', name: '暖黄灯罩', price: 0, color: '#FFF5DC', desc: '经典暖黄色' },
    { id: 'lamp-peach', category: 'lamp', name: '蜜桃灯罩', price: 40, color: '#F8D0B0', desc: '甜蜜蜜桃色' },
    { id: 'lamp-mint', category: 'lamp', name: '薄荷灯罩', price: 40, color: '#C8E8D8', desc: '清凉薄荷绿' },
    { id: 'lamp-sky', category: 'lamp', name: '天蓝灯罩', price: 50, color: '#B8D8F0', desc: '天空蓝色' },
    { id: 'lamp-lavender', category: 'lamp', name: '薰衣草灯罩', price: 60, color: '#D8C8F0', desc: '浪漫薰衣草' },

    // 墙壁颜色
    { id: 'wall-default', category: 'wall', name: '奶黄墙壁', price: 0, color: '#FFF8E8', desc: '默认奶黄色' },
    { id: 'wall-cream', category: 'wall', name: '奶油墙壁', price: 60, color: '#FFF5E8', desc: '更暖的奶油色' },
    { id: 'wall-blush', category: 'wall', name: '腮红墙壁', price: 80, color: '#FFF0F0', desc: '淡淡的粉调' },
    { id: 'wall-mint', category: 'wall', name: '薄荷墙壁', price: 80, color: '#F0FFF8', desc: '清新薄荷调' },
    { id: 'wall-lavender', category: 'wall', name: '薰衣草墙壁', price: 100, color: '#F5F0FF', desc: '梦幻薰衣草调' },
    { id: 'wall-skyblue', category: 'wall', name: '天蓝墙壁', price: 100, color: '#F0F8FF', desc: '宁静天蓝调' },
];

const CATEGORIES = [
    { id: 'chair', name: '🪑 坐垫', icon: '🪑' },
    { id: 'lamp', name: '💡 灯罩', icon: '💡' },
    { id: 'wall', name: '🏠 墙壁', icon: '🏠' },
];

const Decoration = {
    _panelEl: null,
    _isOpen: false,
    _activeCategory: 'chair',

    init() {
        this._createPanel();
    },

    _createPanel() {
        const panel = document.createElement('div');
        panel.id = 'decoration-panel';
        panel.className = 'side-panel';
        panel.style.left = 'auto';
        panel.style.right = '14px';
        panel.style.transform = 'translateX(280px)';
        document.body.appendChild(panel);
        this._panelEl = panel;
    },

    toggle() {
        this._isOpen = !this._isOpen;
        if (this._isOpen) this._render();
        this._panelEl.classList.toggle('side-panel--open', this._isOpen);
        this._panelEl.style.transform = this._isOpen ? 'translateX(0)' : 'translateX(280px)';
    },

    _render() {
        const coins = Store.getCoins();
        const equipped = Store.getEquipped().furniture || {};
        const items = FURNITURE_ITEMS.filter(i => i.category === this._activeCategory);

        this._panelEl.innerHTML = `
      <div class="side-panel__header">
        <span class="side-panel__title">🪑 房间装饰</span>
        <button class="side-panel__close" id="deco-close">✕</button>
      </div>
      <div class="shop-coins">🪙 ${coins}</div>
      <div class="shop-tabs">
        ${CATEGORIES.map(cat => `
          <button class="shop-tab ${cat.id === this._activeCategory ? 'shop-tab--active' : ''}" data-tab="${cat.id}">
            ${cat.name}
          </button>
        `).join('')}
      </div>
      <div class="shop-list">
        ${items.map(item => {
            const unlocked = Store.isItemUnlocked('furniture', item.id);
            const isEquipped = equipped[item.category] === item.id;
            const canAfford = coins >= item.price;
            return `
            <div class="shop-item ${isEquipped ? 'shop-item--equipped' : ''} ${!unlocked && !canAfford ? 'shop-item--locked' : ''}">
              <div class="shop-item__preview" style="background:${item.color}"></div>
              <div class="shop-item__info">
                <div class="shop-item__name">${item.name}</div>
                <div class="shop-item__desc">${item.desc}</div>
              </div>
              <div class="shop-item__action">
                ${isEquipped
                    ? '<span class="shop-badge shop-badge--equipped">使用中</span>'
                    : unlocked
                        ? `<button class="shop-btn shop-btn--equip" data-action="equip-deco" data-id="${item.id}" data-cat="${item.category}">使用</button>`
                        : `<button class="shop-btn shop-btn--buy ${!canAfford ? 'shop-btn--disabled' : ''}" data-action="buy-deco" data-id="${item.id}" data-cat="${item.category}" data-price="${item.price}" ${!canAfford ? 'disabled' : ''}>🪙 ${item.price}</button>`
                }
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

        // 事件
        this._panelEl.querySelector('#deco-close')?.addEventListener('click', () => this.toggle());

        this._panelEl.querySelectorAll('[data-tab]').forEach(tab => {
            tab.addEventListener('click', () => {
                this._activeCategory = tab.dataset.tab;
                this._render();
            });
        });

        this._panelEl.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                const id = btn.dataset.id;
                const cat = btn.dataset.cat;
                if (action === 'buy-deco') {
                    const price = parseInt(btn.dataset.price);
                    if (Economy.spend(price)) {
                        Store.unlockItem('furniture', id);
                        Store.equipItem(cat, id);
                        this._applyDecoration(cat, id);
                        this._render();
                    }
                } else if (action === 'equip-deco') {
                    Store.equipItem(cat, id);
                    this._applyDecoration(cat, id);
                    this._render();
                }
            });
        });
    },

    /** 应用装饰到房间 */
    _applyDecoration(category, itemId) {
        const item = FURNITURE_ITEMS.find(i => i.id === itemId);
        if (!item) return;

        if (category === 'chair') {
            const back = document.querySelector('.chair__back');
            const seat = document.querySelector('.chair__seat');
            if (back) {
                back.style.background = item.color;
                back.style.borderColor = item.color.replace('0.2', '0.1').replace('0.3', '0.15');
            }
            if (seat) seat.style.background = item.color;
        } else if (category === 'lamp') {
            const shade = document.querySelector('.lamp__shade');
            if (shade) shade.style.background = `linear-gradient(180deg, ${item.color} 0%, ${item.color}cc 100%)`;
        } else if (category === 'wall') {
            const wall = document.querySelector('.room__wall');
            if (wall) wall.style.backgroundColor = item.color;
        }
    },

    /** 启动时从存档应用 */
    applyFromStore() {
        const equipped = Store.getEquipped().furniture || {};
        Object.entries(equipped).forEach(([cat, id]) => {
            if (id) this._applyDecoration(cat, id);
        });
    },
};
