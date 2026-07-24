/* ============================================================
   NAME THAT TUNE - Game Engine
   Core gameplay logic, scoring, rounds, power-ups, timers
   ============================================================ */

class GameEngine {
    constructor() {
        this.state = 'idle'; // idle, playing, answering, revealing, transition
        this.mode = 'solo'; // solo, classic, party, daily, zen
        this.category = 'all';
        this.difficulty = 'easy';

        // Round management
        this.songs = [];
        this.currentSongIndex = 0;
        this.currentRound = 1;
        this.rounds = [];
        this.currentRoundType = 'melody'; // melody, bidanote, goldenmedley

        // Scoring
        this.score = 0;
        this.streak = 0;
        this.maxStreak = 0;
        this.correctCount = 0;
        this.totalSongs = 0;
        this.answers = [];

        // Bid-a-Note
        this.bidValue = 7;
        this.playerBid = 7;
        this.isPlayerTurn = true;

        // Timers
        this.answerTimer = null;
        this.answerTimeLeft = 10;
        this.answerTimeMax = 10;
        this.playbackTimer = null;
        this.playbackTimeLeft = 20;

        // Power-ups
        this.powerUps = {
            fifty: 3,
            time: 3,
            skip: 2,
            revive: 1
        };
        this.usedFifty = false;
        this.reviveAvailable = true;

        // Team/Party
        this.teams = [];
        this.currentTeamIndex = 0;

        // Daily challenge seed
        this.dailySeed = this.getDailySeed();

        // Settings
        this.zenMode = false;
        this.hintsEnabled = true;

        // Golden medley
        this.goldenMedleyCount = 7;
        this.goldenMedleyTime = 30;
    }

    getDailySeed() {
        const today = new Date();
        return today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
    }

    // ================================================================
    // Game Initialization
    // ================================================================
    init(mode, category, difficulty, teams = []) {
        this.mode = mode;
        this.category = category;
        this.difficulty = difficulty;
        this.teams = teams;
        this.score = 0;
        this.streak = 0;
        this.maxStreak = 0;
        this.correctCount = 0;
        this.currentSongIndex = 0;
        this.currentRound = 1;
        this.currentTeamIndex = 0;
        this.answers = [];
        this.reviveAvailable = true;
        this.zenMode = (mode === 'zen');

        // Set up rounds based on mode
        this.setupRounds();

        // Load songs
        this.loadSongs();
    }

    setupRounds() {
        this.rounds = [];

        switch (this.mode) {
            case 'solo':
                this.rounds = [
                    { type: 'melody', count: 10, name: 'SOLO BLITZ', label: 'Song {n}/10' }
                ];
                break;
            case 'classic':
                this.rounds = [
                    { type: 'melody', count: 6, name: 'MELODY ROULETTE', label: 'Round 1 • Song {n}/6' },
                    { type: 'bidanote', count: 4, name: 'BID-A-NOTE', label: 'Round 2 • Song {n}/4' },
                    { type: 'goldenmedley', count: 7, name: 'GOLDEN MEDLEY', label: 'Round 3 • Song {n}/7' }
                ];
                break;
            case 'party':
                this.rounds = [
                    { type: 'melody', count: 12, name: 'PARTY MODE', label: 'Song {n}/12' }
                ];
                break;
            case 'daily':
                this.rounds = [
                    { type: 'goldenmedley', count: 7, name: 'DAILY CHALLENGE', label: 'Song {n}/7' }
                ];
                break;
            case 'zen':
                this.rounds = [
                    { type: 'melody', count: 20, name: 'ZEN MODE', label: 'Song {n}/20' }
                ];
                break;
        }
    }

    loadSongs() {
        let totalCount = 0;
        this.rounds.forEach(r => totalCount += r.count);

        // For daily challenge, use seeded shuffle
        let allSongs;
        if (this.mode === 'daily') {
            allSongs = this.seededShuffle([...MusicManager.SONGS], this.dailySeed);
            allSongs = allSongs.slice(0, totalCount);
        } else {
            allSongs = music.getSongsForGame(this.category, totalCount, this.difficulty);
        }

        this.songs = allSongs;
        this.totalSongs = allSongs.length;
    }

    seededShuffle(array, seed) {
        let m = array.length, t, i;
        let s = seed;
        while (m) {
            s = (s * 1103515245 + 12345) & 0x7fffffff;
            i = s % m--;
            t = array[m];
            array[m] = array[i];
            array[i] = t;
        }
        return array;
    }

    // ================================================================
    // Round & Song Management
    // ================================================================
    getCurrentRound() {
        let count = 0;
        for (const round of this.rounds) {
            if (this.currentSongIndex < count + round.count) {
                return round;
            }
            count += round.count;
        }
        return this.rounds[this.rounds.length - 1];
    }

    getCurrentSong() {
        return this.songs[this.currentSongIndex] || null;
    }

    getSongNumberInRound() {
        let count = 0;
        for (const round of this.rounds) {
            if (this.currentSongIndex < count + round.count) {
                return this.currentSongIndex - count + 1;
            }
            count += round.count;
        }
        return 1;
    }

    getTotalSongsInRound() {
        const round = this.getCurrentRound();
        return round ? round.count : 10;
    }

    getRoundNumber() {
        let count = 0;
        for (let i = 0; i < this.rounds.length; i++) {
            if (this.currentSongIndex < count + this.rounds[i].count) {
                return i + 1;
            }
            count += this.rounds[i].count;
        }
        return this.rounds.length;
    }

    isLastSongInRound() {
        const round = this.getCurrentRound();
        const songNum = this.getSongNumberInRound();
        return songNum >= (round?.count || 10);
    }

    isLastRound() {
        return this.getRoundNumber() >= this.rounds.length;
    }

    isGameOver() {
        return this.currentSongIndex >= this.songs.length;
    }

    // ================================================================
    // Game Actions
    // ================================================================
    async startNextSong() {
        if (this.isGameOver()) return 'gameover';

        const song = this.getCurrentSong();
        if (!song) return 'gameover';

        const round = this.getCurrentRound();
        this.currentRoundType = round.type;
        this.state = 'playing';
        this.usedFifty = false;

        // Update HUD
        this.updateHUD();

        // Generate answers
        const wrongAnswers = music.generateWrongAnswers(song, 3);
        const allAnswers = [
            { title: song.title, artist: song.artist, correct: true },
            ...wrongAnswers.map(wa => ({ ...wa, correct: false }))
        ];
        const shuffledAnswers = music.shuffle(allAnswers);

        // Start playback
        await music.playPreview(song);

        // For zen mode, no timer
        if (this.zenMode) {
            this.answerTimeLeft = 999;
            return { song, answers: shuffledAnswers, round, zenMode: true };
        }

        // Start answer timer (10 seconds after playback)
        this.answerTimeLeft = this.answerTimeMax;
        this.state = 'answering';
        this.startAnswerTimer();

        return { song, answers: shuffledAnswers, round };
    }

    startAnswerTimer() {
        this.clearTimers();

        const tickInterval = setInterval(() => {
            if (this.state !== 'answering') {
                clearInterval(tickInterval);
                return;
            }

            this.answerTimeLeft -= 0.1;

            if (this.answerTimeLeft <= 5 && this.answerTimeLeft > 0) {
                // Warning phase
                if (Math.abs(this.answerTimeLeft % 1) < 0.15) {
                    audio.playTickWarning();
                }
            }

            if (this.answerTimeLeft <= 3 && this.answerTimeLeft > 0) {
                // Danger phase - update UI
                app.updateTimerUI(this.answerTimeLeft, 'danger');
            } else if (this.answerTimeLeft <= 5) {
                app.updateTimerUI(this.answerTimeLeft, 'warning');
            } else {
                app.updateTimerUI(this.answerTimeLeft, 'normal');
            }

            if (this.answerTimeLeft <= 0) {
                clearInterval(tickInterval);
                this.handleTimeout();
            }
        }, 100);

        this.answerTimer = tickInterval;
    }

    clearTimers() {
        if (this.answerTimer) {
            clearInterval(this.answerTimer);
            this.answerTimer = null;
        }
        if (this.playbackTimer) {
            clearTimeout(this.playbackTimer);
            this.playbackTimer = null;
        }
    }

    // ================================================================
    // Answer Submission
    // ================================================================
    submitAnswer(answerIndex, answers) {
        if (this.state !== 'answering') return null;
        this.clearTimers();
        this.state = 'revealing';

        const song = this.getCurrentSong();
        const selected = answers[answerIndex];
        const isCorrect = selected.correct;
        const timeTaken = this.answerTimeMax - this.answerTimeLeft;
        const timeBonus = Math.max(0, Math.floor((this.answerTimeLeft / this.answerTimeMax) * 100));

        let points = 0;
        let streakMultiplier = 1;

        if (isCorrect) {
            this.correctCount++;
            this.streak++;
            if (this.streak > this.maxStreak) this.maxStreak = this.streak;

            // Streak multiplier
            if (this.streak >= 10) streakMultiplier = 5;
            else if (this.streak >= 7) streakMultiplier = 3;
            else if (this.streak >= 3) streakMultiplier = 2;

            // Base points by difficulty
            const diffMultiplier = this.difficulty === 'hard' ? 2 : this.difficulty === 'medium' ? 1.5 : 1;
            const roundMultiplier = this.currentRoundType === 'goldenmedley' ? 2 :
                                    this.currentRoundType === 'bidanote' ? 1.5 : 1;

            points = Math.round((100 + timeBonus) * streakMultiplier * diffMultiplier * roundMultiplier);

            // Bid-a-Note bonus
            if (this.currentRoundType === 'bidanote') {
                const bidBonus = (7 - this.playerBid) * 50;
                points += bidBonus;
            }

            this.score += points;
            audio.playCorrect();
            if (this.streak > 0 && this.streak % 3 === 0) audio.playStreak();

            // Add coins
            const coinsEarned = Math.floor(points / 10);
            app.addCoins(coinsEarned);

        } else {
            if (this.reviveAvailable && this.powerUps.revive > 0) {
                // Don't break streak if revive available (will be prompted)
            } else {
                this.streak = 0;
            }
            points = -50;
            this.score = Math.max(0, this.score + points);
            audio.playWrong();
        }

        this.answers.push({
            song,
            correct: isCorrect,
            points,
            timeTaken,
            streakAt: this.streak
        });

        this.currentSongIndex++;

        return {
            correct: isCorrect,
            points,
            timeTaken,
            timeBonus,
            streakMultiplier,
            song,
            streak: this.streak,
            score: this.score,
            correctAnswer: song.title + ' — ' + song.artist,
            selectedAnswer: selected.title + ' — ' + selected.artist
        };
    }

    handleTimeout() {
        if (this.state !== 'answering') return;
        this.clearTimers();
        this.state = 'revealing';

        const song = this.getCurrentSong();
        this.streak = 0;
        this.score = Math.max(0, this.score - 50);

        this.answers.push({
            song,
            correct: false,
            points: -50,
            timeTaken: this.answerTimeMax,
            streakAt: 0
        });

        audio.playTimeout();

        const result = {
            correct: false,
            timeout: true,
            points: -50,
            song,
            streak: 0,
            score: this.score,
            correctAnswer: song.title + ' — ' + song.artist
        };

        this.currentSongIndex++;

        // Show rewarded ad prompt (if applicable)
        if (this.reviveAvailable && this.powerUps.revive > 0) {
            app.showRewardedAdPrompt(result);
        } else {
            app.showResult(result);
        }
    }

    skipSong() {
        if (this.state !== 'answering') return;
        this.clearTimers();
        this.state = 'revealing';

        const song = this.getCurrentSong();
        this.answers.push({
            song,
            correct: false,
            points: 0,
            timeTaken: 0,
            streakAt: this.streak
        });

        this.currentSongIndex++;
        app.showResult({
            correct: false,
            skipped: true,
            points: 0,
            song,
            streak: this.streak,
            score: this.score,
            correctAnswer: song.title + ' — ' + song.artist
        });
    }

    // ================================================================
    // Bid-a-Note
    // ================================================================
    adjustBid(delta) {
        this.playerBid = Math.max(1, Math.min(7, this.playerBid + delta));
        audio.playBid();
        app.updateBidUI(this.playerBid);
    }

    challengeBid() {
        audio.playBidChallenge();
        // In a real implementation, play the bid number of notes
        // For now, we proceed to answer phase
        this.state = 'answering';
        this.answerTimeLeft = this.answerTimeMax;
        this.startAnswerTimer();
        app.showAnswersAfterBid();
    }

    // ================================================================
    // Power-ups
    // ================================================================
    usePowerUp(type) {
        if (this.state !== 'answering') return false;

        switch (type) {
            case 'fifty':
                if (this.powerUps.fifty <= 0 || this.usedFifty) return false;
                this.powerUps.fifty--;
                this.usedFifty = true;
                audio.playPowerUp();
                return 'fifty';

            case 'time':
                if (this.powerUps.time <= 0) return false;
                this.powerUps.time--;
                this.answerTimeLeft = Math.min(this.answerTimeLeft + 5, this.answerTimeMax + 5);
                audio.playPowerUp();
                return 'time';

            case 'skip':
                if (this.powerUps.skip <= 0) return false;
                this.powerUps.skip--;
                audio.playPowerUp();
                this.skipSong();
                return 'skip';

            case 'revive':
                if (this.powerUps.revive <= 0) return false;
                this.powerUps.revive--;
                audio.playPowerUp();
                return 'revive';

            default:
                return false;
        }
    }

    // ================================================================
    // HUD Updates
    // ================================================================
    updateHUD() {
        const round = this.getCurrentRound();
        const songNum = this.getSongNumberInRound();
        const totalInRound = this.getTotalSongsInRound();
        const roundNum = this.getRoundNumber();

        document.getElementById('hud-score').textContent = this.score.toLocaleString();
        document.getElementById('hud-streak').textContent = this.streak;
        document.getElementById('hud-round').textContent = round ? round.name : 'GAME';
        document.getElementById('hud-song-num').textContent = `Song ${songNum}/${totalInRound}`;

        // Update streak multiplier display
        const multiplierEl = document.getElementById('streak-multiplier');
        const multiplierText = document.getElementById('multiplier-text');
        if (this.streak >= 10) {
            multiplierEl.style.display = 'block';
            multiplierText.textContent = '5×';
        } else if (this.streak >= 7) {
            multiplierEl.style.display = 'block';
            multiplierText.textContent = '3×';
        } else if (this.streak >= 3) {
            multiplierEl.style.display = 'block';
            multiplierText.textContent = '2×';
        } else {
            multiplierEl.style.display = 'none';
        }

        // Update power-up counts
        this.updatePowerUpUI();
    }

    updatePowerUpUI() {
        const types = ['fifty', 'time', 'skip', 'revive'];
        types.forEach(type => {
            const count = this.powerUps[type];
            const btn = document.getElementById(`btn-${type}`);
            const hudCount = document.getElementById(`pu-hud-${type}`);
            if (btn) btn.classList.toggle('disabled', count <= 0);
            if (hudCount) hudCount.textContent = count;
        });
    }

    // ================================================================
    // Game End
    // ================================================================
    getResults() {
        const totalQuestions = this.answers.length;
        const correct = this.answers.filter(a => a.correct).length;
        const wrong = this.answers.filter(a => !a.correct).length;
        const accuracy = totalQuestions > 0 ? Math.round((correct / totalQuestions) * 100) : 0;
        const coinsEarned = Math.floor(this.score / 10) + (correct * 5);

        return {
            score: this.score,
            correct,
            wrong,
            totalQuestions,
            accuracy,
            maxStreak: this.maxStreak,
            coinsEarned,
            answers: this.answers,
            mode: this.mode
        };
    }

    // ================================================================
    // Next Round Transition
    // ================================================================
    getNextRoundInfo() {
        // Look ahead to see if there's a new round starting
        let count = 0;
        for (let i = 0; i < this.rounds.length; i++) {
            const round = this.rounds[i];
            if (this.currentSongIndex < count + round.count) {
                // This is the current round
                const posInRound = this.currentSongIndex - count;
                if (posInRound === 0 && i > 0) {
                    // We just started a new round
                    return {
                        roundNumber: i + 1,
                        roundName: round.name,
                        roundDesc: this.getRoundDescription(round.type)
                    };
                }
                return null; // No transition needed
            }
            count += round.count;
        }
        return null;
    }

    getRoundDescription(type) {
        switch (type) {
            case 'melody': return 'Listen and pick the correct song from 4 choices!';
            case 'bidanote': return 'Bid on how many notes you need to name the tune!';
            case 'goldenmedley': return 'Name as many tunes as you can! Speed is key!';
            default: return 'Get ready!';
        }
    }

    destroy() {
        this.clearTimers();
        music.stopPreview();
        this.state = 'idle';
    }
}

// Global game engine
const game = new GameEngine();
