/* ============================================================
   NAME THAT TUNE - Main Application Controller
   Screen management, UI updates, settings, leaderboard, shop
   ============================================================ */

class App {
    constructor() {
        this.currentScreen = 'loading-screen';
        this.settings = {
            sfx: true,
            music: true,
            vibrate: true,
            source: 'deezer',
            hints: true
        };
        this.coins = 500;
        this.powerUps = { fifty: 3, time: 3, skip: 2, revive: 1 };
        this.ownedPacks = ['all'];
        this.leaderboard = { daily: [], weekly: [], alltime: [] };
        this.gameMode = 'solo';
        this.gameCategory = 'all';
        this.gameDifficulty = 'easy';
        this.teams = [];
        this.lastGameResult = null;
        this.adTimer = null;

        this.loadState();
        this.initParticles();
    }

    // ================================================================
    // Initialization
    // ================================================================
    async init() {
        // Wait for fonts to load
        await document.fonts.ready;

        // Show loading screen
        this.animateLoading();

        // Initialize audio on first interaction
        document.addEventListener('click', () => {
            audio.init();
            audio.resume();
            music.initVisualizer();
        }, { once: true });

        document.addEventListener('touchstart', () => {
            audio.init();
            audio.resume();
            music.initVisualizer();
        }, { once: true });
    }

    animateLoading() {
        setTimeout(() => {
            this.showScreen('menu-screen');
        }, 2800);
    }

    // ================================================================
    // Screen Navigation
    // ================================================================
    showScreen(screenId) {
        // Hide all screens
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));

        // Show target
        const screen = document.getElementById(screenId);
        if (screen) {
            screen.classList.add('active');
            this.currentScreen = screenId;
        }
    }

    showMenu() {
        game.destroy();
        this.updateCoinsDisplay();
        this.showScreen('menu-screen');
    }

    showModeSelect() {
        audio.playClick();
        this.showScreen('mode-screen');
    }

    showSettings() {
        audio.playClick();
        this.loadSettingsUI();
        this.showScreen('settings-screen');
    }

    showHowToPlay() {
        audio.playClick();
        this.showScreen('howto-screen');
    }

    showLeaderboard() {
        audio.playClick();
        this.populateLeaderboard();
        this.showScreen('leaderboard-screen');
    }

    showShop() {
        audio.playClick();
        this.updateCoinsDisplay();
        this.renderShop('packs');
        this.showScreen('shop-screen');
    }

    // ================================================================
    // Mode & Setup
    // ================================================================
    selectMode(mode) {
        audio.playSelect();
        this.gameMode = mode;

        // Populate categories
        this.populateCategories();

        // Show/hide team setup
        const teamSection = document.getElementById('team-setup');
        if (mode === 'party') {
            teamSection.style.display = 'block';
            this.teams = ['Team 1', 'Team 2'];
            this.renderTeamInputs();
        } else {
            teamSection.style.display = 'none';
            this.teams = [];
        }

        // Show/hide powerups for zen
        const puSection = document.getElementById('powerup-section');
        puSection.style.display = (mode === 'zen') ? 'none' : 'block';

        this.showScreen('setup-screen');
    }

    populateCategories() {
        const grid = document.getElementById('category-grid');
        grid.innerHTML = '';

        Object.entries(MusicManager.CATEGORIES).forEach(([key, cat]) => {
            const chip = document.createElement('button');
            chip.className = 'cat-chip' + (key === this.gameCategory ? ' active' : '');
            chip.textContent = `${cat.icon} ${cat.name}`;
            chip.onclick = () => {
                this.gameCategory = key;
                grid.querySelectorAll('.cat-chip').forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                audio.playClick();
            };
            grid.appendChild(chip);
        });
    }

    setDifficulty(diff) {
        audio.playClick();
        this.gameDifficulty = diff;
        document.querySelectorAll('.diff-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.diff === diff);
        });
    }

    renderTeamInputs() {
        const container = document.getElementById('team-inputs');
        container.innerHTML = '';
        this.teams.forEach((name, i) => {
            const row = document.createElement('div');
            row.className = 'team-input-row';
            row.innerHTML = `
                <input class="team-input" type="text" value="${name}" placeholder="Team name"
                    onchange="app.teams[${i}]=this.value">
                ${this.teams.length > 2 ? `<button class="team-remove" onclick="app.removeTeam(${i})">×</button>` : ''}
            `;
            container.appendChild(row);
        });
    }

    addTeam() {
        if (this.teams.length >= 8) return;
        audio.playClick();
        this.teams.push(`Team ${this.teams.length + 1}`);
        this.renderTeamInputs();
    }

    removeTeam(index) {
        if (this.teams.length <= 2) return;
        audio.playClick();
        this.teams.splice(index, 1);
        this.renderTeamInputs();
    }

    // ================================================================
    // Start Game
    // ================================================================
    async startGame() {
        audio.playFanfare();
        audio.init();
        audio.resume();
        music.initVisualizer();

        // Sync power-ups
        game.powerUps = { ...this.powerUps };

        // Initialize game engine
        game.init(this.gameMode, this.gameCategory, this.gameDifficulty, this.teams);

        // Show transition to round 1
        const round = game.rounds[0];
        await this.showTransition(1, round.name, game.getRoundDescription(round.type));

        // Start first song
        this.playNextSong();
    }

    async showTransition(roundNum, name, desc) {
        document.getElementById('transition-round').textContent = `ROUND ${roundNum}`;
        document.getElementById('transition-name').textContent = name;
        document.getElementById('transition-desc').textContent = desc;

        this.showScreen('transition-screen');
        audio.playRoundStart();

        await this.delay(2500);
    }

    async playNextSong() {
        // Check for round transition
        const transition = game.getNextRoundInfo();
        if (transition) {
            await this.showTransition(transition.roundNumber, transition.roundName, transition.roundDesc);
        }

        if (game.isGameOver()) {
            this.showResults();
            return;
        }

        // Show game screen
        this.showScreen('game-screen');

        // Reset UI
        this.resetGameUI();

        // Show bid panel or answers
        const round = game.getCurrentRound();
        if (round && round.type === 'bidanote') {
            document.getElementById('bid-panel').style.display = 'block';
            document.getElementById('answers-area').style.display = 'none';
            document.getElementById('bid-clue').textContent = `Listen to the tune and bid how many notes you need...`;
            game.playerBid = 7;
            this.updateBidUI(7);
        } else {
            document.getElementById('bid-panel').style.display = 'none';
            document.getElementById('answers-area').style.display = 'flex';
        }

        // Start the song
        const result = await game.startNextSong();

        if (result === 'gameover') {
            this.showResults();
            return;
        }

        // Populate answers
        if (round && round.type !== 'bidanote') {
            this.populateAnswers(result.answers);
        }
    }

    resetGameUI() {
        // Reset result overlay
        document.getElementById('result-overlay').classList.remove('show');

        // Reset timer
        const timerFill = document.getElementById('timer-bar-fill');
        timerFill.style.width = '100%';
        timerFill.className = 'timer-bar-fill';
        const timerText = document.getElementById('timer-text');
        timerText.textContent = '10';
        timerText.className = 'timer-text';

        // Reset vinyl
        document.getElementById('vinyl-disc').classList.remove('spinning');
        document.getElementById('vinyl-arm').classList.remove('playing');

        // Update HUD
        game.updateHUD();

        // Start visualizer
        music.drawVisualizer(document.getElementById('visualizer-canvas'));
    }

    populateAnswers(answers) {
        const grid = document.getElementById('answer-grid');
        grid.innerHTML = '';

        answers.forEach((answer, index) => {
            const btn = document.createElement('button');
            btn.className = 'answer-btn';
            btn.innerHTML = `<span class="answer-title">${answer.title}</span>`;
            btn.onclick = () => this.handleAnswer(index, answers);
            grid.appendChild(btn);
        });
    }

    // ================================================================
    // Answer Handling
    // ================================================================
    handleAnswer(index, answers) {
        if (game.state !== 'answering') return;

        audio.playClick();
        if (this.settings.vibrate && navigator.vibrate) navigator.vibrate(50);

        const result = game.submitAnswer(index, answers);
        if (!result) return;

        // Highlight selected answer
        const buttons = document.querySelectorAll('.answer-btn');
        buttons.forEach((btn, i) => {
            btn.style.pointerEvents = 'none';
            if (i === index) {
                btn.classList.add(result.correct ? 'correct' : 'wrong');
            }
            // Reveal correct answer
            if (answers[i].correct) {
                btn.classList.add('reveal-correct');
            }
        });

        // Show result
        this.showResult(result);
    }

    showResult(result) {
        music.stopPreview();

        const overlay = document.getElementById('result-overlay');
        const icon = document.getElementById('result-icon');
        const songTitle = document.getElementById('result-song-title');
        const songArtist = document.getElementById('result-song-artist');
        const points = document.getElementById('result-points');
        const detail = document.getElementById('result-detail');

        songTitle.textContent = result.correctAnswer;
        songArtist.textContent = '';

        if (result.correct) {
            icon.textContent = '✓';
            icon.className = 'result-icon correct';
            points.textContent = `+${result.points}`;
            points.className = 'result-points';
            if (result.streakMultiplier > 1) {
                detail.textContent = `${result.streakMultiplier}× Streak Multiplier!`;
            } else {
                detail.textContent = `Answered in ${(result.timeTaken || 0).toFixed(1)}s`;
            }
        } else if (result.timeout) {
            icon.textContent = '⏰';
            icon.className = 'result-icon timeout';
            points.textContent = '-50';
            points.className = 'result-points negative';
            detail.textContent = "Time's up!";
        } else if (result.skipped) {
            icon.textContent = '⏭️';
            icon.className = 'result-icon timeout';
            points.textContent = 'SKIPPED';
            points.className = 'result-points';
            detail.textContent = `The answer was: ${result.correctAnswer}`;
        } else {
            icon.textContent = '✗';
            icon.className = 'result-icon wrong';
            points.textContent = result.points;
            points.className = 'result-points negative';
            detail.textContent = `The answer was: ${result.correctAnswer}`;
        }

        overlay.classList.add('show');

        // Vibrate
        if (this.settings.vibrate && navigator.vibrate) {
            navigator.vibrate(result.correct ? [50, 30, 50] : [200]);
        }

        // Confetti for correct answers
        if (result.correct) this.spawnConfetti();

        // Auto-advance after delay
        const delay = result.correct ? 2000 : 3000;
        setTimeout(() => {
            overlay.classList.remove('show');

            // Check for interstitial ad (every 3 rounds in classic mode)
            if (game.mode === 'classic' && game.isLastSongInRound() && !game.isLastRound()) {
                this.showInterstitialAd(() => this.playNextSong());
            } else {
                this.playNextSong();
            }
        }, delay);
    }

    // ================================================================
    // Timer UI
    // ================================================================
    updateTimerUI(timeLeft, phase) {
        const percentage = Math.max(0, (timeLeft / game.answerTimeMax) * 100);
        const timerFill = document.getElementById('timer-bar-fill');
        const timerText = document.getElementById('timer-text');

        timerFill.style.width = percentage + '%';
        timerFill.className = 'timer-bar-fill ' + phase;
        timerText.textContent = Math.ceil(timeLeft);
        timerText.className = 'timer-text ' + phase;
    }

    // ================================================================
    // Bid-a-Note UI
    // ================================================================
    updateBidUI(value) {
        document.getElementById('bid-value').textContent = value;
    }

    showAnswersAfterBid() {
        document.getElementById('bid-panel').style.display = 'none';
        document.getElementById('answers-area').style.display = 'flex';

        const song = game.getCurrentSong();
        const wrongAnswers = music.generateWrongAnswers(song, 3);
        const allAnswers = [
            { title: song.title, artist: song.artist, correct: true },
            ...wrongAnswers.map(wa => ({ ...wa, correct: false }))
        ];
        const shuffledAnswers = music.shuffle(allAnswers);
        this.populateAnswers(shuffledAnswers);
    }

    // ================================================================
    // Rewarded Ad Prompt
    // ================================================================
    showRewardedAdPrompt(result) {
        if (game.powerUps.revive <= 0) {
            this.showResult(result);
            return;
        }

        document.getElementById('rewarded-ad-prompt').style.display = 'flex';
        this.pendingResult = result;
    }

    watchRewardedAd() {
        document.getElementById('rewarded-ad-prompt').style.display = 'none';
        audio.playCoinEarned();

        // Use revive power-up
        game.powerUps.revive--;
        this.powerUps.revive = game.powerUps.revive;
        game.reviveAvailable = false;

        // Restore streak (partially)
        if (this.pendingResult) {
            this.pendingResult.streak = Math.max(0, game.streak);
            this.pendingResult.points = 0; // No penalty
            game.streak = this.pendingResult.streak;
            game.score = Math.max(0, game.score + 50);
        }

        // Show the rewarded ad
        this.showInterstitialAd(() => {
            this.showResult(this.pendingResult);
        });
    }

    skipRewardedAd() {
        document.getElementById('rewarded-ad-prompt').style.display = 'none';
        game.reviveAvailable = false;
        if (this.pendingResult) {
            this.showResult(this.pendingResult);
        }
    }

    // ================================================================
    // Ad System (AdMob / AdSense integration points)
    // ================================================================
    showInterstitialAd(callback) {
        const adOverlay = document.getElementById('ad-overlay');
        const adTimer = document.getElementById('ad-timer');
        const adClose = document.getElementById('ad-close');

        adOverlay.style.display = 'flex';
        adClose.classList.remove('enabled');
        adClose.disabled = true;

        let countdown = 5;
        adTimer.textContent = countdown;

        // In production, replace this with actual AdMob/AdSense code:
        // admob.interstitial.show() or googletag.display()

        this.adTimer = setInterval(() => {
            countdown--;
            adTimer.textContent = countdown;

            if (countdown <= 0) {
                clearInterval(this.adTimer);
                adClose.classList.add('enabled');
                adClose.disabled = false;
                adClose.textContent = 'Continue →';
            }
        }, 1000);

        this.adCallback = callback;
    }

    closeAd() {
        const adClose = document.getElementById('ad-close');
        if (!adClose.classList.contains('enabled')) return;

        document.getElementById('ad-overlay').style.display = 'none';
        if (this.adTimer) clearInterval(this.adTimer);
        if (this.adCallback) this.adCallback();
    }

    // ================================================================
    // Results
    // ================================================================
    showResults() {
        game.destroy();
        const results = game.getResults();
        this.lastGameResult = results;

        // Save to leaderboard
        this.saveToLeaderboard(results);

        // Update coins
        this.addCoins(results.coinsEarned);

        // Populate results screen
        document.getElementById('results-title').textContent =
            results.accuracy >= 80 ? 'AMAZING!' :
            results.accuracy >= 60 ? 'WELL DONE!' :
            results.accuracy >= 40 ? 'GOOD EFFORT!' : 'GAME OVER!';

        document.getElementById('results-score').textContent = results.score.toLocaleString();
        document.getElementById('results-coins').textContent = `+${results.coinsEarned}`;

        // Stats
        const statsEl = document.getElementById('results-stats');
        statsEl.innerHTML = `
            <div class="stat-item">
                <div class="stat-value">${results.correct}</div>
                <div class="stat-label">CORRECT</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">${results.wrong}</div>
                <div class="stat-label">WRONG</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">${results.accuracy}%</div>
                <div class="stat-label">ACCURACY</div>
            </div>
            <div class="stat-item">
                <div class="stat-value">${results.maxStreak}</div>
                <div class="stat-label">BEST STREAK</div>
            </div>
        `;

        // Breakdown
        const breakdownEl = document.getElementById('results-breakdown');
        breakdownEl.innerHTML = results.answers.map(a => `
            <div class="breakdown-item">
                <span class="breakdown-icon">${a.correct ? '✓' : '✗'}</span>
                <span class="breakdown-title">${a.song.title}</span>
                <span class="breakdown-artist">${a.song.artist}</span>
                <span class="breakdown-pts ${a.correct ? 'pos' : 'neg'}">${a.correct ? '+' : ''}${a.points}</span>
            </div>
        `).join('');

        // Show trophy animation
        if (results.accuracy >= 80) {
            this.spawnConfetti();
            audio.playFanfare();
        } else {
            audio.playGameOver();
        }

        // Show interstitial ad after game
        this.showInterstitialAd(() => {
            this.showScreen('results-screen');
        });
    }

    playAgain() {
        audio.playClick();
        this.selectMode(this.gameMode);
    }

    shareResults() {
        if (!this.lastGameResult) return;

        const r = this.lastGameResult;
        const text = `🎵 Name That Tune!\n\n🏆 Score: ${r.score.toLocaleString()}\n✓ ${r.correct}/${r.totalQuestions} correct\n🔥 Best streak: ${r.maxStreak}\n📊 ${r.accuracy}% accuracy\n\nCan you beat my score? Play now!`;

        if (navigator.share) {
            navigator.share({ title: 'Name That Tune', text }).catch(() => {});
        } else {
            navigator.clipboard.writeText(text).then(() => {
                alert('Results copied to clipboard!');
            }).catch(() => {});
        }
    }

    // ================================================================
    // Coins & Power-ups
    // ================================================================
    addCoins(amount) {
        this.coins += amount;
        this.updateCoinsDisplay();
        this.saveState();
    }

    updateCoinsDisplay() {
        const displays = document.querySelectorAll('#coin-count, #shop-coins');
        displays.forEach(el => {
            if (el) el.textContent = this.coins.toLocaleString();
        });
    }

    buyPowerUp(type) {
        const costs = { fifty: 50, time: 75, skip: 100, revive: 150 };
        const cost = costs[type];

        if (this.coins < cost) {
            audio.playWrong();
            return;
        }

        audio.playCoinEarned();
        this.coins -= cost;
        this.powerUps[type]++;
        this.updateCoinsDisplay();
        this.updatePowerUpShopUI();
        this.saveState();
    }

    updatePowerUpShopUI() {
        Object.keys(this.powerUps).forEach(type => {
            const el = document.getElementById(`pu-${type}`);
            if (el) el.textContent = this.powerUps[type];
        });
    }

    // ================================================================
    // Shop
    // ================================================================
    renderShop(tab) {
        const content = document.getElementById('shop-content');

        // Update tab styling
        document.querySelectorAll('.shop-tab').forEach(t => {
            t.classList.toggle('active', t.textContent.toLowerCase().includes(tab));
        });

        if (tab === 'packs') {
            content.innerHTML = `
                <div class="shop-item">
                    <span class="shop-item-icon">🎸</span>
                    <div class="shop-item-info">
                        <div class="shop-item-name">Classic Rock Pack</div>
                        <div class="shop-item-desc">30 legendary rock tracks</div>
                    </div>
                    <button class="shop-buy-btn ${this.ownedPacks.includes('rock') ? 'owned' : 'gold'}"
                        onclick="app.buyPack('rock', 500)">
                        ${this.ownedPacks.includes('rock') ? '✓ Owned' : '🪙 500'}
                    </button>
                </div>
                <div class="shop-item">
                    <span class="shop-item-icon">🎬</span>
                    <div class="shop-item-info">
                        <div class="shop-item-name">Movie Themes Pack</div>
                        <div class="shop-item-desc">25 iconic movie soundtracks</div>
                    </div>
                    <button class="shop-buy-btn ${this.ownedPacks.includes('movies') ? 'owned' : 'gold'}"
                        onclick="app.buyPack('movies', 400)">
                        ${this.ownedPacks.includes('movies') ? '✓ Owned' : '🪙 400'}
                    </button>
                </div>
                <div class="shop-item">
                    <span class="shop-item-icon">📺</span>
                    <div class="shop-item-info">
                        <div class="shop-item-name">TV Themes Pack</div>
                        <div class="shop-item-desc">20 classic TV theme tunes</div>
                    </div>
                    <button class="shop-buy-btn ${this.ownedPacks.includes('tv') ? 'owned' : 'gold'}"
                        onclick="app.buyPack('tv', 350)">
                        ${this.ownedPacks.includes('tv') ? '✓ Owned' : '🪙 350'}
                    </button>
                </div>
                <div class="shop-item">
                    <span class="shop-item-icon">🎮</span>
                    <div class="shop-item-info">
                        <div class="shop-item-name">Video Game Themes</div>
                        <div class="shop-item-desc">15 retro game themes (Coming Soon)</div>
                    </div>
                    <button class="shop-buy-btn purple" disabled>COMING SOON</button>
                </div>
            `;
        } else if (tab === 'powerups') {
            content.innerHTML = `
                <div class="shop-item">
                    <span class="shop-item-icon">✂️</span>
                    <div class="shop-item-info">
                        <div class="shop-item-name">50/50 × 5</div>
                        <div class="shop-item-desc">Remove two wrong answers</div>
                    </div>
                    <button class="shop-buy-btn gold" onclick="app.buyPowerUp('fifty')">🪙 50</button>
                </div>
                <div class="shop-item">
                    <span class="shop-item-icon">⏰</span>
                    <div class="shop-item-info">
                        <div class="shop-item-name">+5 Seconds × 5</div>
                        <div class="shop-item-desc">Add 5 extra seconds to the timer</div>
                    </div>
                    <button class="shop-buy-btn gold" onclick="app.buyPowerUp('time')">🪙 75</button>
                </div>
                <div class="shop-item">
                    <span class="shop-item-icon">⏭️</span>
                    <div class="shop-item-info">
                        <div class="shop-item-name">Skip × 3</div>
                        <div class="shop-item-desc">Skip a difficult song</div>
                    </div>
                    <button class="shop-buy-btn gold" onclick="app.buyPowerUp('skip')">🪙 100</button>
                </div>
                <div class="shop-item">
                    <span class="shop-item-icon">💖</span>
                    <div class="shop-item-info">
                        <div class="shop-item-name">Revive × 3</div>
                        <div class="shop-item-desc">Keep your streak alive!</div>
                    </div>
                    <button class="shop-buy-btn gold" onclick="app.buyPowerUp('revive')">🪙 150</button>
                </div>
            `;
        } else if (tab === 'vip') {
            content.innerHTML = `
                <div class="shop-item" style="border-color: var(--accent-gold); background: rgba(255,215,0,0.05);">
                    <span class="shop-item-icon">👑</span>
                    <div class="shop-item-info">
                        <div class="shop-item-name">VIP Pass</div>
                        <div class="shop-item-desc">
                            ✦ No ads<br>
                            ✦ Infinite lives<br>
                            ✦ All song packs<br>
                            ✦ Exclusive themes<br>
                            ✦ Priority support
                        </div>
                    </div>
                    <button class="shop-buy-btn purple" onclick="app.buyVIP()">$2.99/mo</button>
                </div>
                <p style="text-align:center; color: var(--text-muted); font-size: 0.8rem; margin-top: 1rem;">
                    Subscription auto-renews monthly. Cancel anytime.<br>
                    In production, this connects to App Store / Google Play IAP.
                </p>
            `;
        }
    }

    switchShopTab(tab) {
        audio.playClick();
        const tabMap = { 'SONG PACKS': 'packs', 'POWER-UPS': 'powerups', 'VIP PASS': 'vip' };
        this.renderShop(tabMap[tab] || 'packs');
    }

    buyPack(id, cost) {
        if (this.ownedPacks.includes(id) || this.coins < cost) return;
        audio.playCoinEarned();
        this.coins -= cost;
        this.ownedPacks.push(id);
        this.updateCoinsDisplay();
        this.renderShop('packs');
        this.saveState();
    }

    buyVIP() {
        // In production, this triggers App Store / Google Play subscription
        alert('In production, this opens the App Store / Google Play subscription flow for the VIP Pass ($2.99/month).');
    }

    // ================================================================
    // Leaderboard
    // ================================================================
    saveToLeaderboard(results) {
        const entry = {
            name: 'You',
            score: results.score,
            accuracy: results.accuracy,
            date: new Date().toISOString(),
            isPlayer: true
        };

        // Save to daily
        this.leaderboard.daily.push(entry);
        this.leaderboard.daily.sort((a, b) => b.score - a.score);
        this.leaderboard.daily = this.leaderboard.daily.slice(0, 20);

        // Save to all-time
        this.leaderboard.alltime.push(entry);
        this.leaderboard.alltime.sort((a, b) => b.score - a.score);
        this.leaderboard.alltime = this.leaderboard.alltime.slice(0, 50);

        this.saveState();
    }

    populateLeaderboard() {
        // Add fake entries if empty
        if (this.leaderboard.alltime.length < 5) {
            const fakeNames = ['MelodyMaster', 'TuneKing', 'BeatNinja', 'RhythmQueen', 'SonicBoom',
                              'MusicFan99', 'QuizWhiz', 'BeatDropper', 'TuneCatcher', 'NoteNinja'];
            fakeNames.forEach(name => {
                this.leaderboard.alltime.push({
                    name,
                    score: Math.floor(Math.random() * 5000) + 500,
                    accuracy: Math.floor(Math.random() * 40) + 60,
                    isPlayer: false
                });
            });
            this.leaderboard.alltime.sort((a, b) => b.score - a.score);
        }

        this.switchLBTab('alltime');
    }

    switchLBTab(tab) {
        audio.playClick();
        document.querySelectorAll('.lb-tab').forEach(t => {
            t.classList.toggle('active', t.dataset.tab === tab);
        });

        const list = document.getElementById('lb-list');
        const data = this.leaderboard[tab] || [];

        list.innerHTML = data.length === 0 ?
            '<p style="text-align:center; color: var(--text-muted); padding: 2rem;">No entries yet. Play a game to get on the board!</p>' :
            data.slice(0, 15).map((entry, i) => `
                <div class="lb-row ${entry.isPlayer ? 'lb-you' : ''}">
                    <span class="lb-rank ${i === 0 ? 'gold' : i === 1 ? 'silver' : i === 2 ? 'bronze' : ''}">
                        ${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}
                    </span>
                    <span class="lb-name">${entry.name} ${entry.isPlayer ? '(You)' : ''}</span>
                    <span class="lb-score">${entry.score.toLocaleString()}</span>
                </div>
            `).join('');
    }

    // ================================================================
    // Settings
    // ================================================================
    loadSettingsUI() {
        document.getElementById('set-sfx').checked = this.settings.sfx;
        document.getElementById('set-music').checked = this.settings.music;
        document.getElementById('set-vibrate').checked = this.settings.vibrate;
        document.getElementById('set-source').value = this.settings.source;
    }

    saveSetting(key, value) {
        this.settings[key] = value;
        audio[key === 'sfx' ? 'enabled' : key === 'music' ? 'musicEnabled' : key] = value;
        if (key === 'source') music.source = value;
        this.saveState();
    }

    resetAll() {
        if (confirm('Are you sure? This will reset all progress, coins, and settings.')) {
            localStorage.removeItem('nameThatTune_state');
            location.reload();
        }
    }

    // ================================================================
    // Particles (Menu Background)
    // ================================================================
    initParticles() {
        const container = document.getElementById('particles');
        if (!container) return;

        for (let i = 0; i < 30; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
            particle.style.animationDelay = (Math.random() * 10) + 's';
            particle.style.width = (Math.random() * 4 + 2) + 'px';
            particle.style.height = particle.style.width;
            particle.style.background = ['#b44dff', '#ff2d95', '#00f0ff', '#ffd700'][Math.floor(Math.random() * 4)];
            container.appendChild(particle);
        }
    }

    // ================================================================
    // Confetti
    // ================================================================
    spawnConfetti() {
        const container = document.createElement('div');
        container.className = 'confetti-container';
        document.body.appendChild(container);

        const colors = ['#ffd700', '#ff2d95', '#00f0ff', '#b44dff', '#00ff88', '#ff3355'];
        for (let i = 0; i < 50; i++) {
            const piece = document.createElement('div');
            piece.className = 'confetti-piece';
            piece.style.left = Math.random() * 100 + '%';
            piece.style.background = colors[Math.floor(Math.random() * colors.length)];
            piece.style.animationDelay = (Math.random() * 0.5) + 's';
            piece.style.animationDuration = (Math.random() * 2 + 2) + 's';
            piece.style.transform = `rotate(${Math.random() * 360}deg)`;
            piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
            piece.style.width = (Math.random() * 8 + 6) + 'px';
            piece.style.height = (Math.random() * 8 + 6) + 'px';
            container.appendChild(piece);
        }

        setTimeout(() => container.remove(), 4000);
    }

    // ================================================================
    // Persistence
    // ================================================================
    saveState() {
        const state = {
            coins: this.coins,
            powerUps: this.powerUps,
            ownedPacks: this.ownedPacks,
            settings: this.settings,
            leaderboard: this.leaderboard,
            version: 1
        };
        try {
            localStorage.setItem('nameThatTune_state', JSON.stringify(state));
        } catch (e) {
            console.warn('Could not save state:', e);
        }
    }

    loadState() {
        try {
            const saved = localStorage.getItem('nameThatTune_state');
            if (saved) {
                const state = JSON.parse(saved);
                this.coins = state.coins || 500;
                this.powerUps = state.powerUps || this.powerUps;
                this.ownedPacks = state.ownedPacks || ['all'];
                this.settings = { ...this.settings, ...state.settings };
                this.leaderboard = state.leaderboard || this.leaderboard;

                // Apply settings
                audio.enabled = this.settings.sfx;
                audio.musicEnabled = this.settings.music;
                music.source = this.settings.source;
            }
        } catch (e) {
            console.warn('Could not load state:', e);
        }
    }

    // ================================================================
    // Utilities
    // ================================================================
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// ================================================================
// BOOTSTRAP
// ================================================================
const app = new App();
document.addEventListener('DOMContentLoaded', () => app.init());
