# 🎵 Name That Tune - Music Quiz Game

A complete, production-ready Progressive Web App (PWA) based on the legendary UK TV show "Name That Tune." Built with vanilla HTML5, CSS3, and JavaScript — no frameworks, no dependencies, maximum performance.

## 🎮 Game Features

### Game Modes
- **Solo Blitz** — 10 songs, build the highest streak for maximum score
- **Classic Mode** — Three rounds mirroring the TV show: Melody Roulette → Bid-a-Note → Golden Medley
- **Party Mode** — Pass & play for 2-8 players on the same device
- **Daily Challenge** — Golden Medley! 7 songs back-to-back for massive rewards
- **Zen Mode** — No timer, no pressure, just enjoy the music

### Core Mechanics
- 🎧 **20-second song previews** from Deezer's free API (no authentication required)
- ⏱️ **10-second answer timer** with visual countdown and warning phases
- 🔥 **Streak multipliers** (2×, 3×, 5×) for consecutive correct answers
- 🎵 **Bid-a-Note round** where you bid on how few notes you need
- 🏆 **Golden Medley** speed round for the ultimate challenge

### Power-ups
- ✂️ **50/50** — Remove two wrong answers
- ⏰ **+5 Seconds** — Add extra time to the timer
- ⏭️ **Skip** — Skip a difficult song
- 💖 **Revive** — Keep your streak alive after a wrong answer

### Monetization (Built-in)
- 📺 **Interstitial ads** between rounds (5-second mandatory, AdMob-ready)
- 🎬 **Rewarded video ads** for extra time/revive (user-initiated, highest engagement)
- 🛒 **In-app purchases** — Song packs ($0.99-$1.99), power-up bundles
- 👑 **VIP subscription** ($2.99/month) — Ad-free, infinite lives, all packs
- 🪙 **Virtual currency** — Earn coins from gameplay, spend in shop

## 🎵 Music & Copyright Strategy

This app uses **three legally compliant music strategies**:

### Primary: Deezer API (30-Second Previews)
- Free public API, no authentication required
- 30-second MP3 preview clips hosted on Deezer's CDN
- JSONP integration for browser-based access (no CORS issues)
- Links back to Deezer for full song playback

### Fallback: Built-in Melodies
- Web Audio API synthesized melodies for offline play
- No external audio files needed
- Works completely offline

### Extensible Architecture
- Swap in Apple Music API, AudD, or any music service
- Backend proxy support for production deployment
- Song database is easily expandable

## 💰 Revenue Strategy

| Revenue Stream | Implementation | Expected Revenue |
|---|---|---|
| Interstitial Ads | AdMob between rounds | $2-5 eCPM |
| Rewarded Video | AdMob for power-ups | $10-15 eCPM |
| Song Pack IAP | App Store/Google Play | $0.99-$1.99 each |
| VIP Subscription | App Store/Google Play | $2.99/month |
| Banner Ads | AdMob at bottom | $1-3 eCPM |

## 📱 Deployment Guide

### 1. Web Deployment (Instant)
```bash
# Upload to any web host
# Works immediately as a PWA

# Netlify (recommended for quick start):
# Just drag the folder to netlify.com/drop

# Vercel:
npx vercel

# Firebase Hosting:
firebase deploy
```

### 2. Google Play Store (Android)
```bash
# Option A: PWA Builder (easiest)
# 1. Go to https://pwabuilder.com
# 2. Enter your deployed URL
# 3. Download the Android package
# 4. Upload to Google Play Console

# Option B: TWA (Trusted Web Activity)
# 1. Install Bubblewrap: npm i -g @aspect-build/bubblewrap
# 2: bubblewrap init --manifest https://your-domain.com/manifest.json
# 3: bubblewrap build
# 4: Upload the APK/AAB to Google Play Console
```

### 3. Apple App Store (iOS)
```bash
# Option A: PWA (works on iOS, limited features)
# Users add to Home Screen from Safari

# Option B: Capacitor (full native wrapper)
npm install @capacitor/core @capacitor/cli
npx cap init "Name That Tune" com.yourname.namethattune --web-dir .
npx cap add ios
npx cap copy ios
npx cap open ios
# Build and submit via Xcode

# Option C: WebView wrapper
# Use a service like Median.co or Gonative.io
```

### 4. Microsoft Store (Windows)
```bash
# Use PWA Builder:
# 1. Go to https://pwabuilder.com
# 2. Enter your URL
# 3. Download Windows package
# 4. Submit to Microsoft Partner Center
```

### 5. Samsung Galaxy Store / Amazon Appstore
```bash
# Same as Google Play (Android APK/AAB)
# Or use PWA Builder for TWA packages
```

## 🛠️ Technical Stack

| Component | Technology | Why |
|---|---|---|
| Frontend | Vanilla HTML5/CSS3/JS | Zero dependencies, max performance |
| Music API | Deezer Public API | Free, no auth, 30-sec previews |
| Audio Engine | Web Audio API | All SFX generated programmatically |
| Styling | Custom CSS (game-show theme) | Neon glow aesthetic, fully responsive |
| Storage | LocalStorage | Leaderboards, settings, coins |
| PWA | Service Worker + Manifest | Offline support, installable |
| Icons | Generated SVG/Canvas | All sizes for all platforms |

## 📊 Analytics & Tracking (Add These)

```html
<!-- Google Analytics 4 -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>

<!-- Firebase Analytics (for app stores) -->
<script src="https://www.gstatic.com/firebasejs/10.7.0/firebase-analytics.js"></script>

<!-- AdMob (for app stores) -->
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXX"></script>
```

## 🔧 Adding Real Music (Production)

### Option 1: AudD API (Recommended for production)
```javascript
// AudD provides music recognition + previews
// https://audd.io — Free tier available
const response = await fetch('https://api.audd.io/findLyrics/?q=song+title+artist');
```

### Option 2: Apple Music API
```javascript
// Apple Music still provides preview URLs
// https://developer.apple.com/documentation/applemusicapi
const response = await fetch('https://api.music.apple.com/v1/catalog/us/search?term=song+name');
```

### Option 3: Backend Music Proxy
```javascript
// Set up a simple Node.js/Python backend that:
// 1. Caches Deezer preview URLs
// 2. Serves them through your own domain
// 3. Handles rate limiting
// 4. Enables offline song storage
```

## 📋 File Structure
```
name-that-tune/
├── index.html          # Main app (single page, all screens)
├── manifest.json       # PWA manifest for app stores
├── sw.js              # Service worker (offline caching)
├── css/
│   └── style.css      # Complete game-show themed styles
├── js/
│   ├── app.js         # Main controller (screens, UI, settings)
│   ├── game.js        # Game engine (scoring, rounds, power-ups)
│   ├── music.js       # Music manager (Deezer API, song database)
│   └── audio.js       # Sound effects (Web Audio API)
├── assets/
│   ├── icon-*.png     # App icons (72-512px, all sizes)
│   └── og-image.png   # Social sharing image (create this)
└── README.md          # This file
```

## 📈 Growth Strategy

1. **ASO (App Store Optimization)** — Keywords: music quiz, name that tune, song game, trivia
2. **Social Sharing** — Players share scores, creating viral loops
3. **Daily Challenges** — Retention mechanic, players return every day
4. **Team/Party Mode** — Social play for gatherings and events
5. **Leaderboards** — Competitive element drives engagement
6. **Seasonal Content** — Holiday-themed song packs for limited-time events

## ⚖️ Legal Notes

- Music previews are served from Deezer's public CDN under their terms of service
- The app links users to Deezer for full song playback
- Ad revenue can be allocated toward royalty payments where applicable
- Song database uses factual metadata (title/artist/year) — not copyrighted content
- All game assets (sounds, graphics) are original/generated programmatically

---

Built with ❤️ for music lovers everywhere.
