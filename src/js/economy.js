/**
 * CozyFocus — 硬币经济系统
 * 管理硬币动画、显示更新
 */

const Economy = {
    _coinCountEl: null,
    _coinDisplayEl: null,

    init() {
        this._coinCountEl = document.getElementById('coin-count');
        this._coinDisplayEl = document.getElementById('coin-display');
        this.updateDisplay();
    },

    /** 更新硬币显示 */
    updateDisplay() {
        const coins = Store.getCoins();
        if (this._coinCountEl) {
            this._coinCountEl.textContent = coins;
        }
    },

    /** 获得硬币时的动画 */
    showCoinEarned(amount, total) {
        this.updateDisplay();

        // 弹出 +N 动画
        if (this._coinDisplayEl) {
            const popup = document.createElement('span');
            popup.textContent = `+${amount}`;
            popup.style.cssText = `
        position: absolute;
        top: -8px; right: 0;
        font-size: 12px;
        font-weight: 700;
        color: var(--color-coin);
        pointer-events: none;
        animation: coinPop 1s ease forwards;
        z-index: 60;
      `;
            this._coinDisplayEl.style.position = 'relative';
            this._coinDisplayEl.appendChild(popup);
            setTimeout(() => popup.remove(), 1000);

            // 硬币图标弹跳
            this._coinDisplayEl.style.transform = 'scale(1.15)';
            setTimeout(() => {
                this._coinDisplayEl.style.transform = '';
            }, 200);
        }
    },

    /** 消费硬币（购买物品） */
    spend(amount) {
        const success = Store.spendCoins(amount);
        if (success) {
            this.updateDisplay();
        }
        return success;
    },
};
