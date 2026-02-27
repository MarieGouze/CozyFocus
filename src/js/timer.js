/**
 * CozyFocus — 番茄钟计时器
 * 支持自定义时长、专注/休息切换、进度条、硬币奖励
 */

const Timer = {
    _interval: null,
    _remainingSeconds: 0,
    _totalSeconds: 0,
    _isRunning: false,
    _mode: 'focus',  // 'focus' | 'break'
    _earnedMinutes: 0, // 本次专注已计入的分钟数
    _onTick: null,
    _onComplete: null,
    _onCoinEarned: null,

    /** 初始化计时器 */
    init({ onTick, onComplete, onCoinEarned }) {
        this._onTick = onTick;
        this._onComplete = onComplete;
        this._onCoinEarned = onCoinEarned;

        const settings = Store.getSettings();
        this._setTime(settings.focusDuration * 60);
        this._mode = 'focus';
        this._updateDisplay();
    },

    _setTime(seconds) {
        this._totalSeconds = seconds;
        this._remainingSeconds = seconds;
    },

    /** 开始/暂停 */
    toggle() {
        if (this._isRunning) {
            this.pause();
        } else {
            this.start();
        }
    },

    /** 开始计时 */
    start() {
        if (this._isRunning) return;
        this._isRunning = true;
        this._earnedMinutes = 0;

        this._interval = setInterval(() => {
            this._remainingSeconds--;

            // 专注模式下每过60秒获得1硬币
            if (this._mode === 'focus') {
                const elapsed = this._totalSeconds - this._remainingSeconds;
                const minutesPassed = Math.floor(elapsed / 60);
                if (minutesPassed > this._earnedMinutes) {
                    const newMinutes = minutesPassed - this._earnedMinutes;
                    this._earnedMinutes = minutesPassed;
                    const newTotal = Store.addCoins(newMinutes);
                    Store.addFocusMinutes(newMinutes);
                    if (this._onCoinEarned) this._onCoinEarned(newMinutes, newTotal);
                }
            }

            if (this._remainingSeconds <= 0) {
                this._complete();
                return;
            }

            this._updateDisplay();
        }, 1000);

        this._updateDisplay();
    },

    /** 暂停 */
    pause() {
        this._isRunning = false;
        clearInterval(this._interval);
        this._interval = null;
        this._updateDisplay();
    },

    /** 重置当前计时 */
    reset() {
        this.pause();
        const settings = Store.getSettings();
        if (this._mode === 'focus') {
            this._setTime(settings.focusDuration * 60);
        } else {
            this._setTime(settings.breakDuration * 60);
        }
        this._earnedMinutes = 0;
        this._updateDisplay();
    },

    /** 切换模式 */
    switchMode(mode) {
        this.pause();
        this._mode = mode;
        const settings = Store.getSettings();
        if (mode === 'focus') {
            this._setTime(settings.focusDuration * 60);
        } else {
            // 判断是否长休息
            const count = Store.getPomodoroCount();
            const isLong = count > 0 && count % settings.longBreakInterval === 0;
            const duration = isLong ? settings.longBreakDuration : settings.breakDuration;
            this._setTime(duration * 60);
        }
        this._earnedMinutes = 0;
        this._updateDisplay();
    },

    /** 计时完成 */
    _complete() {
        this.pause();

        if (this._mode === 'focus') {
            Store.addSession();
            // 补发最后不足1分钟的硬币（如果总时长能整除就不需要）
        }

        if (this._onComplete) {
            this._onComplete(this._mode);
        }
    },

    /** 更新 UI */
    _updateDisplay() {
        const minutes = Math.floor(this._remainingSeconds / 60);
        const seconds = this._remainingSeconds % 60;
        const display = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        const progress = this._totalSeconds > 0
            ? ((this._totalSeconds - this._remainingSeconds) / this._totalSeconds) * 100
            : 0;

        if (this._onTick) {
            this._onTick({
                display,
                progress,
                isRunning: this._isRunning,
                mode: this._mode,
                remainingSeconds: this._remainingSeconds,
                totalSeconds: this._totalSeconds,
            });
        }
    },

    /** 获取当前状态 */
    getState() {
        return {
            isRunning: this._isRunning,
            mode: this._mode,
            remainingSeconds: this._remainingSeconds,
            totalSeconds: this._totalSeconds,
        };
    },
};
