/**
 * CozyFocus — 音效与白噪音
 * Web Audio API 生成提示音 + 环境音
 */

const Audio = {
    _ctx: null,
    _noiseSource: null,
    _noiseGain: null,
    _currentNoise: null,
    _noiseVolume: 0.3,

    _getCtx() {
        if (!this._ctx) this._ctx = new (window.AudioContext || window.webkitAudioContext)();
        return this._ctx;
    },

    /** 播放柔和铃声（计时结束） */
    playChime() {
        const ctx = this._getCtx();
        const now = ctx.currentTime;

        // 三个音组成和弦
        const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0, now + i * 0.15);
            gain.gain.linearRampToValueAtTime(0.15, now + i * 0.15 + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 1.2);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + i * 0.15);
            osc.stop(now + i * 0.15 + 1.5);
        });
    },

    /** 播放硬币音效 */
    playCoin() {
        const ctx = this._getCtx();
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.exponentialRampToValueAtTime(1800, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.35);
    },

    /** 播放按钮点击音 */
    playClick() {
        const ctx = this._getCtx();
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        gain.gain.setValueAtTime(0.04, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
    },

    // ===== 白噪音 / 环境音 =====
    NOISES: [
        { id: 'none', name: '关闭', icon: '🔇' },
        { id: 'rain', name: '雨声', icon: '🌧️' },
        { id: 'cafe', name: '咖啡厅', icon: '☕' },
        { id: 'fire', name: '壁炉', icon: '🔥' },
        { id: 'wind', name: '微风', icon: '🍃' },
    ],

    /** 切换白噪音 */
    toggleNoise(noiseId) {
        this.stopNoise();
        if (noiseId === 'none' || noiseId === this._currentNoise) {
            this._currentNoise = null;
            return null;
        }
        this._currentNoise = noiseId;
        this._startNoise(noiseId);
        return noiseId;
    },

    _startNoise(type) {
        const ctx = this._getCtx();
        const bufferSize = ctx.sampleRate * 2;
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);

        // 生成不同类型的噪音
        if (type === 'rain') {
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * 0.3;
                // 间歇性雨滴
                if (Math.random() < 0.001) data[i] *= 3;
            }
        } else if (type === 'cafe') {
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * 0.15;
                // 低频嗡嗡声
                data[i] += Math.sin(i / 80) * 0.05;
            }
        } else if (type === 'fire') {
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * 0.2;
                // 噼啪声
                if (Math.random() < 0.002) data[i] = (Math.random() - 0.5) * 0.8;
                data[i] += Math.sin(i / 200) * 0.03;
            }
        } else if (type === 'wind') {
            let lastVal = 0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                data[i] = (lastVal + 0.02 * white) / 1.02;
                lastVal = data[i];
                data[i] *= 5; // 放大棕色噪音
            }
        }

        // 低通滤波器让声音更柔和
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = type === 'wind' ? 400 : type === 'rain' ? 2000 : 1200;

        this._noiseGain = ctx.createGain();
        this._noiseGain.gain.value = this._noiseVolume;

        this._noiseSource = ctx.createBufferSource();
        this._noiseSource.buffer = buffer;
        this._noiseSource.loop = true;
        this._noiseSource.connect(filter);
        filter.connect(this._noiseGain);
        this._noiseGain.connect(ctx.destination);
        this._noiseSource.start();
    },

    stopNoise() {
        if (this._noiseSource) {
            try { this._noiseSource.stop(); } catch (e) { }
            this._noiseSource = null;
        }
        this._currentNoise = null;
    },

    setVolume(v) {
        this._noiseVolume = v;
        if (this._noiseGain) this._noiseGain.gain.value = v;
    },

    getCurrentNoise() { return this._currentNoise; },
};
