/* ============================================================
   NAME THAT TUNE - Audio Engine
   All sound effects generated via Web Audio API (no external files)
   ============================================================ */

class AudioManager {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.musicEnabled = true;
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.initialized = true;
        } catch (e) {
            console.warn('Web Audio API not supported');
        }
    }

    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    // --- Core tone generator ---
    playTone(freq, duration, type = 'sine', volume = 0.15, delay = 0) {
        if (!this.enabled || !this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, this.ctx.currentTime + delay);
        gain.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + delay + 0.02);
        gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + delay + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(this.ctx.currentTime + delay);
        osc.stop(this.ctx.currentTime + delay + duration);
    }

    // --- Game Show Sounds ---
    playCorrect() {
        if (!this.enabled) return;
        // Ascending arpeggio - C E G C
        this.playTone(523, 0.12, 'square', 0.12, 0);
        this.playTone(659, 0.12, 'square', 0.12, 0.1);
        this.playTone(784, 0.12, 'square', 0.12, 0.2);
        this.playTone(1047, 0.25, 'square', 0.15, 0.3);
    }

    playWrong() {
        if (!this.enabled) return;
        // Descending buzz
        this.playTone(300, 0.15, 'sawtooth', 0.1, 0);
        this.playTone(200, 0.3, 'sawtooth', 0.1, 0.12);
    }

    playTimeout() {
        if (!this.enabled) return;
        // Alarm-like
        this.playTone(800, 0.1, 'square', 0.1, 0);
        this.playTone(600, 0.1, 'square', 0.1, 0.12);
        this.playTone(800, 0.1, 'square', 0.1, 0.24);
        this.playTone(400, 0.3, 'sawtooth', 0.08, 0.36);
    }

    playTick() {
        if (!this.enabled) return;
        this.playTone(1200, 0.03, 'square', 0.06);
    }

    playTickWarning() {
        if (!this.enabled) return;
        this.playTone(900, 0.08, 'square', 0.1);
    }

    playClick() {
        if (!this.enabled) return;
        this.playTone(1000, 0.02, 'sine', 0.08);
    }

    playSelect() {
        if (!this.enabled) return;
        this.playTone(800, 0.05, 'sine', 0.08, 0);
        this.playTone(1200, 0.08, 'sine', 0.1, 0.04);
    }

    playFanfare() {
        if (!this.enabled) return;
        // Triumphant fanfare
        const notes = [
            [523, 0.15, 0], [523, 0.15, 0.15], [784, 0.3, 0.3],
            [659, 0.15, 0.6], [784, 0.15, 0.75], [1047, 0.5, 0.9]
        ];
        notes.forEach(([freq, dur, delay]) => {
            this.playTone(freq, dur, 'square', 0.1, delay);
        });
    }

    playStreak() {
        if (!this.enabled) return;
        this.playTone(880, 0.1, 'sine', 0.1, 0);
        this.playTone(1100, 0.1, 'sine', 0.1, 0.08);
        this.playTone(1320, 0.15, 'sine', 0.12, 0.16);
    }

    playPowerUp() {
        if (!this.enabled) return;
        // Rising sweep
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.4);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.4);
    }

    playCountdown() {
        if (!this.enabled) return;
        this.playTone(440, 0.15, 'triangle', 0.08);
    }

    playRoundStart() {
        if (!this.enabled) return;
        // Game show style intro
        this.playTone(440, 0.1, 'square', 0.08, 0);
        this.playTone(554, 0.1, 'square', 0.08, 0.12);
        this.playTone(659, 0.1, 'square', 0.08, 0.24);
        this.playTone(880, 0.3, 'square', 0.12, 0.36);
    }

    playGameOver() {
        if (!this.enabled) return;
        // Descending
        this.playTone(880, 0.15, 'sine', 0.1, 0);
        this.playTone(784, 0.15, 'sine', 0.1, 0.15);
        this.playTone(659, 0.15, 'sine', 0.1, 0.3);
        this.playTone(523, 0.4, 'sine', 0.12, 0.45);
    }

    playBid() {
        if (!this.enabled) return;
        this.playTone(600, 0.08, 'triangle', 0.08);
    }

    playBidChallenge() {
        if (!this.enabled) return;
        // Dramatic
        this.playTone(440, 0.1, 'sawtooth', 0.06, 0);
        this.playTone(880, 0.1, 'sawtooth', 0.06, 0.1);
        this.playTone(440, 0.1, 'sawtooth', 0.06, 0.2);
        this.playTone(1320, 0.4, 'sine', 0.12, 0.3);
    }

    playCoinEarned() {
        if (!this.enabled) return;
        this.playTone(1200, 0.05, 'square', 0.06, 0);
        this.playTone(1600, 0.1, 'square', 0.08, 0.05);
    }

    // --- Simple Music Preview Fallback (built-in melody) ---
    playBuiltinMelody(melodyIndex) {
        if (!this.musicEnabled || !this.ctx) return;
        // Simple recognizable melodies for fallback mode
        const melodies = {
            // Twinkle Twinkle
            0: [[523,0.3],[523,0.3],[784,0.3],[784,0.3],[880,0.3],[880,0.3],[784,0.6]],
            // Ode to Joy
            1: [[659,0.3],[659,0.3],[698,0.3],[784,0.3],[784,0.3],[698,0.3],[659,0.3],[587,0.3]],
            // Happy Birthday
            2: [[523,0.15],[523,0.15],[587,0.3],[523,0.3],[698,0.3],[659,0.6]],
            // Jingle Bells
            3: [[659,0.2],[659,0.2],[659,0.4],[659,0.2],[659,0.2],[659,0.4],[659,0.2],[784,0.2],[523,0.2],[587,0.2],[659,0.6]],
            // Mary Had a Little Lamb
            4: [[659,0.3],[587,0.3],[523,0.3],[587,0.3],[659,0.3],[659,0.3],[659,0.6]],
        };
        const melody = melodies[melodyIndex % Object.keys(melodies).length];
        let time = 0;
        melody.forEach(([freq, dur]) => {
            this.playTone(freq, dur * 0.9, 'triangle', 0.1, time);
            time += dur;
        });
    }
}

// Global audio manager
const audio = new AudioManager();
