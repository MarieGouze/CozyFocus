/**
 * CozyFocus — 衣橱换装系统
 * 用硬币解锁服装，切换角色外观
 */

const OUTFITS = [
    { id: 'default', name: '薰衣草卫衣', price: 0, color: '#B8A9D9', desc: '默认的舒适卫衣' },
    { id: 'pink', name: '粉色睡衣', price: 30, color: '#E8A8B8', desc: '柔软的粉色家居服' },
    { id: 'mint', name: '薄荷毛衣', price: 50, color: '#A8D8C8', desc: '清新薄荷绿毛衣' },
    { id: 'cream', name: '奶油针织衫', price: 50, color: '#F0E0C8', desc: '暖暖的奶油色针织' },
    { id: 'skyblue', name: '天蓝卫衣', price: 60, color: '#88CCEE', desc: '活力天蓝色卫衣' },
    { id: 'peach', name: '蜜桃外套', price: 80, color: '#F0B088', desc: '温柔的蜜桃色外套' },
    { id: 'lilac', name: '丁香连帽衫', price: 80, color: '#C8A8E0', desc: '梦幻丁香紫连帽衫' },
    { id: 'charcoal', name: '炭灰套头衫', price: 100, color: '#6A6A7A', desc: '简约炭灰色套头衫' },
    { id: 'sunset', name: '日落渐变衫', price: 120, color: 'linear-gradient(135deg,#F0B088,#E8A8B8)', desc: '绚丽的日落渐变' },
    { id: 'starry', name: '星夜卫衣', price: 150, color: 'linear-gradient(135deg,#3A4A6A,#5A6A8A)', desc: '神秘深蓝星空图案', textColor: '#ccc' },
];

const Wardrobe = {
    _panelEl: null,
    _isOpen: false,

    init() {
        this._createPanel();
    },

    _createPanel() {
        const panel = document.createElement('div');
        panel.id = 'wardrobe-panel';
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
        if (this._isOpen) {
            this._panelEl.style.transform = this._isOpen ? 'translateX(0)' : 'translateX(280px)';
        } else {
            this._panelEl.style.transform = 'translateX(280px)';
        }
    },

    _render() {
        const equipped = Store.getEquipped().outfit;
        const coins = Store.getCoins();

        this._panelEl.innerHTML = `
      <div class="side-panel__header">
        <span class="side-panel__title">👗 衣橱</span>
        <button class="side-panel__close" id="wardrobe-close">✕</button>
      </div>
      <div class="shop-coins">🪙 ${coins}</div>
      <div class="shop-list">
        ${OUTFITS.map(item => {
            const unlocked = Store.isItemUnlocked('clothes', item.id);
            const isEquipped = equipped === item.id;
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
                    ? '<span class="shop-badge shop-badge--equipped">穿着中</span>'
                    : unlocked
                        ? `<button class="shop-btn shop-btn--equip" data-action="equip-outfit" data-id="${item.id}">换上</button>`
                        : `<button class="shop-btn shop-btn--buy ${!canAfford ? 'shop-btn--disabled' : ''}" data-action="buy-outfit" data-id="${item.id}" data-price="${item.price}" ${!canAfford ? 'disabled' : ''}>🪙 ${item.price}</button>`
                }
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

        // 事件
        this._panelEl.querySelector('#wardrobe-close')?.addEventListener('click', () => this.toggle());
        this._panelEl.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', () => {
                const action = btn.dataset.action;
                const id = btn.dataset.id;
                if (action === 'buy-outfit') {
                    const price = parseInt(btn.dataset.price);
                    if (Economy.spend(price)) {
                        Store.unlockItem('clothes', id);
                        Store.equipItem('clothes', id);
                        this._applyOutfit(id);
                        this._render();
                    }
                } else if (action === 'equip-outfit') {
                    Store.equipItem('clothes', id);
                    this._applyOutfit(id);
                    this._render();
                }
            });
        });
    },

    /** 应用服装到角色 CSS */
    _applyOutfit(id) {
        const outfit = OUTFITS.find(o => o.id === id);
        if (!outfit) return;
        const torso = document.querySelector('.character__torso');
        const arms = document.querySelectorAll('.character__arm');
        if (torso) {
            torso.style.background = outfit.color;
        }
        arms.forEach(arm => {
            arm.style.background = outfit.color.includes('gradient') ? outfit.color : outfit.color;
        });
    },

    /** 启动时应用存档中的服装 */
    applyFromStore() {
        const equipped = Store.getEquipped().outfit;
        if (equipped && equipped !== 'default') {
            this._applyOutfit(equipped);
        }
    },
};
