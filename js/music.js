/* ============================================================
   NAME THAT TUNE - Music Manager
   Deezer API integration for 30-second previews (free, no auth)
   Comprehensive song database by category
   ============================================================ */

class MusicManager {
    constructor() {
        this.source = 'deezer'; // 'deezer' or 'builtin'
        this.previewCache = new Map();
        this.currentAudio = null;
        this.isPlaying = false;
        this.visualizerData = null;
        this.analyser = null;
        this.audioContext = null;
        this.mediaSource = null;
    }

    // ================================================================
    // SONG DATABASE - Comprehensive, categorized, searchable
    // ================================================================
    static CATEGORIES = {
        'all': { name: 'All Songs', icon: '🎵' },
        '60s': { name: "60s Classics", icon: '🎸' },
        '70s': { name: "70s Hits", icon: '🕺' },
        '80s': { name: "80s Pop & Rock", icon: '🎤' },
        '90s': { name: "90s British Pop", icon: '🇬🇧' },
        '2000s': { name: "2000s Hits", icon: '💿' },
        '2010s': { name: "2010s Pop", icon: '🎧' },
        'rock': { name: "Rock Legends", icon: '🤘' },
        'dance': { name: "Dance & Electronic", icon: '🎛️' },
        'rnb': { name: "R&B & Soul", icon: '🎷' },
        'movies': { name: "Movie Soundtracks", icon: '🎬' },
        'tv': { name: "TV Theme Tunes", icon: '📺' },
        'onehit': { name: "One Hit Wonders", icon: '💫' },
    };

    static SONGS = [
        // === 60s Classics ===
        { title: "I Want to Hold Your Hand", artist: "The Beatles", year: 1963, category: "60s", difficulty: 1 },
        { title: "Satisfaction", artist: "The Rolling Stones", year: 1965, category: "60s", difficulty: 1 },
        { title: "Respect", artist: "Aretha Franklin", year: 1967, category: "60s", difficulty: 1 },
        { title: "Good Vibrations", artist: "The Beach Boys", year: 1966, category: "60s", difficulty: 2 },
        { title: "My Generation", artist: "The Who", year: 1965, category: "60s", difficulty: 2 },
        { title: "Brown Eyed Girl", artist: "Van Morrison", year: 1967, category: "60s", difficulty: 1 },
        { title: "Hey Jude", artist: "The Beatles", year: 1968, category: "60s", difficulty: 1 },
        { title: "Paint It Black", artist: "The Rolling Stones", year: 1966, category: "60s", difficulty: 2 },
        { title: "Light My Fire", artist: "The Doors", year: 1967, category: "60s", difficulty: 2 },
        { title: "A Whiter Shade of Pale", artist: "Procol Harum", year: 1967, category: "60s", difficulty: 3 },
        { title: "Space Oddity", artist: "David Bowie", year: 1969, category: "60s", difficulty: 2 },
        { title: "I Heard It Through the Grapevine", artist: "Marvin Gaye", year: 1968, category: "60s", difficulty: 2 },

        // === 70s Hits ===
        { title: "Bohemian Rhapsody", artist: "Queen", year: 1975, category: "70s", difficulty: 1 },
        { title: "Stayin' Alive", artist: "Bee Gees", year: 1977, category: "70s", difficulty: 1 },
        { title: "Hotel California", artist: "Eagles", year: 1977, category: "70s", difficulty: 1 },
        { title: "Stairway to Heaven", artist: "Led Zeppelin", year: 1971, category: "70s", difficulty: 1 },
        { title: "Dancing Queen", artist: "ABBA", year: 1976, category: "70s", difficulty: 1 },
        { title: "Superstition", artist: "Stevie Wonder", year: 1972, category: "70s", difficulty: 2 },
        { title: "Dreams", artist: "Fleetwood Mac", year: 1977, category: "70s", difficulty: 2 },
        { title: "Go Your Own Way", artist: "Fleetwood Mac", year: 1977, category: "70s", difficulty: 2 },
        { title: "Imagine", artist: "John Lennon", year: 1971, category: "70s", difficulty: 1 },
        { title: "Bennie and the Jets", artist: "Elton John", year: 1973, category: "70s", difficulty: 2 },
        { title: "We Will Rock You", artist: "Queen", year: 1977, category: "70s", difficulty: 1 },
        { title: "Don't Stop Me Now", artist: "Queen", year: 1979, category: "70s", difficulty: 1 },

        // === 80s Pop & Rock ===
        { title: "Take On Me", artist: "a-ha", year: 1985, category: "80s", difficulty: 1 },
        { title: "Billie Jean", artist: "Michael Jackson", year: 1983, category: "80s", difficulty: 1 },
        { title: "Sweet Child O' Mine", artist: "Guns N' Roses", year: 1987, category: "80s", difficulty: 1 },
        { title: "Every Breath You Take", artist: "The Police", year: 1983, category: "80s", difficulty: 1 },
        { title: "Livin' on a Prayer", artist: "Bon Jovi", year: 1986, category: "80s", difficulty: 1 },
        { title: "With or Without You", artist: "U2", year: 1987, category: "80s", difficulty: 2 },
        { title: "Sweet Dreams", artist: "Eurythmics", year: 1983, category: "80s", difficulty: 1 },
        { title: "Don't You Want Me", artist: "The Human League", year: 1981, category: "80s", difficulty: 2 },
        { title: "Blue Monday", artist: "New Order", year: 1983, category: "80s", difficulty: 2 },
        { title: "West End Girls", artist: "Pet Shop Boys", year: 1985, category: "80s", difficulty: 2 },
        { title: "Tainted Love", artist: "Soft Cell", year: 1981, category: "80s", difficulty: 1 },
        { title: " Karma Chameleon", artist: "Culture Club", year: 1983, category: "80s", difficulty: 2 },

        // === 90s British Pop ===
        { title: "Wonderwall", artist: "Oasis", year: 1995, category: "90s", difficulty: 1 },
        { title: "Creep", artist: "Radiohead", year: 1993, category: "90s", difficulty: 1 },
        { title: "Bitter Sweet Symphony", artist: "The Verve", year: 1997, category: "90s", difficulty: 2 },
        { title: "Song 2", artist: "Blur", year: 1997, category: "90s", difficulty: 2 },
        { title: "Parklife", artist: "Blur", year: 1994, category: "90s", difficulty: 2 },
        { title: "Common People", artist: "Pulp", year: 1995, category: "90s", difficulty: 2 },
        { title: "Firestarter", artist: "The Prodigy", year: 1996, category: "90s", difficulty: 2 },
        { title: "Born Slippy", artist: "Underworld", year: 1996, category: "90s", difficulty: 3 },
        { title: "Fake Plastic Trees", artist: "Radiohead", year: 1995, category: "90s", difficulty: 3 },
        { title: "Champagne Supernova", artist: "Oasis", year: 1996, category: "90s", difficulty: 2 },
        { title: "No Diggity", artist: "Blackstreet", year: 1996, category: "90s", difficulty: 1 },
        { title: "Wannabe", artist: "Spice Girls", year: 1996, category: "90s", difficulty: 1 },

        // === 2000s Hits ===
        { title: "In Da Club", artist: "50 Cent", year: 2003, category: "2000s", difficulty: 1 },
        { title: "Crazy in Love", artist: "Beyoncé", year: 2003, category: "2000s", difficulty: 1 },
        { title: "Hey Ya!", artist: "OutKast", year: 2003, category: "2000s", difficulty: 1 },
        { title: "Toxic", artist: "Britney Spears", year: 2004, category: "2000s", difficulty: 1 },
        { title: "Seven Nation Army", artist: "The White Stripes", year: 2003, category: "2000s", difficulty: 1 },
        { title: "Mr. Brightside", artist: "The Killers", year: 2004, category: "2000s", difficulty: 1 },
        { title: "Clocks", artist: "Coldplay", year: 2003, category: "2000s", difficulty: 2 },
        { title: "Since U Been Gone", artist: "Kelly Clarkson", year: 2004, category: "2000s", difficulty: 2 },
        { title: "Empire State of Mind", artist: "Jay-Z ft. Alicia Keys", year: 2009, category: "2000s", difficulty: 1 },
        { title: "Umbrella", artist: "Rihanna", year: 2007, category: "2000s", difficulty: 1 },
        { title: "Poker Face", artist: "Lady Gaga", year: 2008, category: "2000s", difficulty: 1 },
        { title: "Rehab", artist: "Amy Winehouse", year: 2006, category: "2000s", difficulty: 2 },

        // === 2010s Pop ===
        { title: "Shape of You", artist: "Ed Sheeran", year: 2017, category: "2010s", difficulty: 1 },
        { title: "Uptown Funk", artist: "Bruno Mars", year: 2014, category: "2010s", difficulty: 1 },
        { title: "Rolling in the Deep", artist: "Adele", year: 2011, category: "2010s", difficulty: 1 },
        { title: "Blinding Lights", artist: "The Weeknd", year: 2019, category: "2010s", difficulty: 1 },
        { title: "Happy", artist: "Pharrell Williams", year: 2013, category: "2010s", difficulty: 1 },
        { title: "Thinking Out Loud", artist: "Ed Sheeran", year: 2014, category: "2010s", difficulty: 2 },
        { title: "Someone Like You", artist: "Adele", year: 2011, category: "2010s", difficulty: 1 },
        { title: "Get Lucky", artist: "Daft Punk", year: 2013, category: "2010s", difficulty: 2 },
        { title: "Despacito", artist: "Luis Fonsi", year: 2017, category: "2010s", difficulty: 1 },
        { title: "Shallow", artist: "Lady Gaga & Bradley Cooper", year: 2018, category: "2010s", difficulty: 1 },
        { title: "Bad Guy", artist: "Billie Eilish", year: 2019, category: "2010s", difficulty: 1 },
        { title: "Old Town Road", artist: "Lil Nas X", year: 2019, category: "2010s", difficulty: 1 },

        // === Rock Legends ===
        { title: "Back in Black", artist: "AC/DC", year: 1980, category: "rock", difficulty: 1 },
        { title: "Smells Like Teen Spirit", artist: "Nirvana", year: 1991, category: "rock", difficulty: 1 },
        { title: "Enter Sandman", artist: "Metallica", year: 1991, category: "rock", difficulty: 1 },
        { title: "Under the Bridge", artist: "Red Hot Chili Peppers", year: 1992, category: "rock", difficulty: 2 },
        { title: "Ziggy Stardust", artist: "David Bowie", year: 1972, category: "rock", difficulty: 3 },
        { title: "Paranoid", artist: "Black Sabbath", year: 1970, category: "rock", difficulty: 2 },
        { title: "More Than a Feeling", artist: "Boston", year: 1976, category: "rock", difficulty: 2 },
        { title: "Free Bird", artist: "Lynyrd Skynyrd", year: 1973, category: "rock", difficulty: 2 },
        { title: "Thunderstruck", artist: "AC/DC", year: 1990, category: "rock", difficulty: 1 },
        { title: "Walk This Way", artist: "Aerosmith", year: 1975, category: "rock", difficulty: 2 },
        { title: "Welcome to the Jungle", artist: "Guns N' Roses", year: 1987, category: "rock", difficulty: 1 },
        { title: "Basket Case", artist: "Green Day", year: 1994, category: "rock", difficulty: 2 },

        // === Dance & Electronic ===
        { title: "One More Time", artist: "Daft Punk", year: 2000, category: "dance", difficulty: 1 },
        { title: "Sandstorm", artist: "Darude", year: 1999, category: "dance", difficulty: 1 },
        { title: "Levels", artist: "Avicii", year: 2011, category: "dance", difficulty: 1 },
        { title: "Titanium", artist: "David Guetta", year: 2011, category: "dance", difficulty: 2 },
        { title: "Insomnia", artist: "Faithless", year: 1996, category: "dance", difficulty: 2 },
        { title: "Around the World", artist: "Daft Punk", year: 1997, category: "dance", difficulty: 2 },
        { title: "Scary Monsters and Nice Sprites", artist: "Skrillex", year: 2010, category: "dance", difficulty: 3 },
        { title: "Strobe", artist: "deadmau5", year: 2009, category: "dance", difficulty: 3 },
        { title: "Wake Me Up", artist: "Avicii", year: 2013, category: "dance", difficulty: 1 },
        { title: "Clarity", artist: "Zedd", year: 2012, category: "dance", difficulty: 2 },

        // === R&B & Soul ===
        { title: "Superstition", artist: "Stevie Wonder", year: 1972, category: "rnb", difficulty: 1 },
        { title: "What's Going On", artist: "Marvin Gaye", year: 1971, category: "rnb", difficulty: 2 },
        { title: "Killing Me Softly", artist: "Fugees", year: 1996, category: "rnb", difficulty: 1 },
        { title: "No Scrubs", artist: "TLC", year: 1999, category: "rnb", difficulty: 1 },
        { title: "Fallin'", artist: "Alicia Keys", year: 2001, category: "rnb", difficulty: 2 },
        { title: "Crazy", artist: "Gnarls Barkley", year: 2006, category: "rnb", difficulty: 1 },
        { title: "Golden", artist: "Jill Scott", year: 2004, category: "rnb", difficulty: 3 },
        { title: "Untitled", artist: "D'Angelo", year: 2000, category: "rnb", difficulty: 3 },

        // === Movie Soundtracks ===
        { title: "Eye of the Tiger", artist: "Survivor", year: 1982, category: "movies", difficulty: 1 },
        { title: "Footloose", artist: "Kenny Loggins", year: 1984, category: "movies", difficulty: 1 },
        { title: "Ghostbusters", artist: "Ray Parker Jr.", year: 1984, category: "movies", difficulty: 1 },
        { title: "Danger Zone", artist: "Kenny Loggins", year: 1986, category: "movies", difficulty: 1 },
        { title: "My Heart Will Go On", artist: "Celine Dion", year: 1997, category: "movies", difficulty: 1 },
        { title: "Lose Yourself", artist: "Eminem", year: 2002, category: "movies", difficulty: 1 },
        { title: "Let It Go", artist: "Idina Menzel", year: 2013, category: "movies", difficulty: 1 },
        { title: "Moon River", artist: "Audrey Hepburn", year: 1961, category: "movies", difficulty: 2 },
        { title: "The Pink Panther Theme", artist: "Henry Mancini", year: 1963, category: "movies", difficulty: 2 },
        { title: "Axel F", artist: "Harold Faltermeyer", year: 1984, category: "movies", difficulty: 2 },
        { title: "Mission Impossible Theme", artist: "Lalo Schifrin", year: 1996, category: "movies", difficulty: 2 },
        { title: "Imperial March", artist: "John Williams", year: 1980, category: "movies", difficulty: 1 },

        // === TV Theme Tunes ===
        { title: "Friends Theme", artist: "The Rembrandts", year: 1995, category: "tv", difficulty: 1 },
        { title: "The Simpsons Theme", artist: "Danny Elfman", year: 1989, category: "tv", difficulty: 1 },
        { title: "Game of Thrones Theme", artist: "Ramin Djawadi", year: 2011, category: "tv", difficulty: 1 },
        { title: "Doctor Who Theme", artist: "Ron Grainer", year: 1963, category: "tv", difficulty: 1 },
        { title: "EastEnders Theme", artist: "Simon May", year: 1985, category: "tv", difficulty: 1 },
        { title: "Coronation Street Theme", artist: "Eric Spear", year: 1960, category: "tv", difficulty: 2 },
        { title: "Neighbours Theme", artist: "Tony Hatch", year: 1985, category: "tv", difficulty: 2 },
        { title: "The X-Files Theme", artist: "Mark Snow", year: 1993, category: "tv", difficulty: 1 },
        { title: "Stranger Things Theme", artist: "Kyle Dixon", year: 2016, category: "tv", difficulty: 2 },
        { title: "Succession Theme", artist: "Nicholas Britell", year: 2018, category: "tv", difficulty: 3 },

        // === One Hit Wonders ===
        { title: "Come On Eileen", artist: "Dexys Midnight Runners", year: 1982, category: "onehit", difficulty: 1 },
        { title: "Macarena", artist: "Los Del Rio", year: 1995, category: "onehit", difficulty: 1 },
        { title: "Mambo No. 5", artist: "Lou Bega", year: 1999, category: "onehit", difficulty: 1 },
        { title: "Blue", artist: "Eiffel 65", year: 1999, category: "onehit", difficulty: 2 },
        { title: "Tubthumping", artist: "Chumbawamba", year: 1997, category: "onehit", difficulty: 1 },
        { title: "Cotton Eye Joe", artist: "Rednex", year: 1994, category: "onehit", difficulty: 1 },
        { title: "Achy Breaky Heart", artist: "Billy Ray Cyrus", year: 1992, category: "onehit", difficulty: 2 },
        { title: "Somebody That I Used to Know", artist: "Gotye", year: 2011, category: "onehit", difficulty: 1 },
        { title: "Take Me to Church", artist: "Hozier", year: 2013, category: "onehit", difficulty: 2 },
        { title: "Rude", artist: "MAGIC!", year: 2014, category: "onehit", difficulty: 2 },
    ];

    // ================================================================
    // Initialize audio context for visualizer
    // ================================================================
    initVisualizer() {
        if (!audio.ctx) return;
        this.audioContext = audio.ctx;
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 256;
        this.analyser.connect(this.audioContext.destination);
    }

    // ================================================================
    // Search & Load from Deezer API
    // ================================================================
    async searchDeezer(song) {
        const cacheKey = `${song.title}|${song.artist}`;
        if (this.previewCache.has(cacheKey)) {
            return this.previewCache.get(cacheKey);
        }

        try {
            const query = encodeURIComponent(`${song.title} ${song.artist}`);
            const url = `https://api.deezer.com/search?q=${query}&limit=5&output=jsonp`;

            // Use JSONP for CORS
            const result = await this.jsonpFetch(url);
            
            if (result && result.data && result.data.length > 0) {
                // Find best match
                const match = this.findBestMatch(result.data, song);
                if (match && match.preview) {
                    const previewData = {
                        url: match.preview,
                        title: match.title,
                        artist: match.artist.name,
                        albumCover: match.album ? match.album.cover_medium : null,
                        duration: match.duration
                    };
                    this.previewCache.set(cacheKey, previewData);
                    return previewData;
                }
            }
        } catch (e) {
            console.warn('Deezer search failed:', e);
        }
        return null;
    }

    // JSONP fetch for Deezer (bypasses CORS)
    jsonpFetch(url) {
        return new Promise((resolve, reject) => {
            const callbackName = 'deezer_cb_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
            const timeoutId = setTimeout(() => {
                cleanup();
                reject(new Error('JSONP timeout'));
            }, 5000);

            function cleanup() {
                clearTimeout(timeoutId);
                delete window[callbackName];
                const script = document.getElementById(callbackName);
                if (script) script.remove();
            }

            window[callbackName] = function(data) {
                cleanup();
                resolve(data);
            };

            const script = document.createElement('script');
            script.id = callbackName;
            script.src = url.replace('output=jsonp', `output=jsonp&callback=${callbackName}`);
            script.onerror = () => {
                cleanup();
                reject(new Error('JSONP error'));
            };
            document.head.appendChild(script);
        });
    }

    findBestMatch(results, song) {
        const titleLower = song.title.toLowerCase().replace(/[^a-z0-9\s]/g, '');
        const artistLower = song.artist.toLowerCase().replace(/[^a-z0-9\s]/g, '');

        let bestMatch = null;
        let bestScore = 0;

        for (const result of results) {
            if (!result.preview) continue;
            const rTitle = (result.title || '').toLowerCase().replace(/[^a-z0-9\s]/g, '');
            const rArtist = (result.artist?.name || '').toLowerCase().replace(/[^a-z0-9\s]/g, '');

            let score = 0;
            if (rTitle.includes(titleLower) || titleLower.includes(rTitle)) score += 5;
            if (rArtist.includes(artistLower) || artistLower.includes(rArtist)) score += 4;

            // Partial matches
            const titleWords = titleLower.split(' ').filter(w => w.length > 2);
            const artistWords = artistLower.split(' ').filter(w => w.length > 2);
            titleWords.forEach(w => { if (rTitle.includes(w)) score += 1; });
            artistWords.forEach(w => { if (rArtist.includes(w)) score += 1; });

            if (score > bestScore) {
                bestScore = score;
                bestMatch = result;
            }
        }

        return bestScore >= 4 ? bestMatch : results[0];
    }

    // ================================================================
    // Play Preview
    // ================================================================
    async playPreview(song, startTime = 0) {
        this.stopPreview();

        if (this.source === 'builtin') {
            this.playBuiltinPreview(song);
            return;
        }

        // Try Deezer
        const preview = await this.searchDeezer(song);
        if (preview && preview.url) {
            return this.playAudioUrl(preview.url, startTime, preview.albumCover);
        }

        // Fallback to built-in
        console.warn('Falling back to built-in melody for:', song.title);
        this.playBuiltinPreview(song);
    }

    playAudioUrl(url, startTime = 0, albumCover = null) {
        return new Promise((resolve) => {
            this.currentAudio = new Audio(url);
            this.currentAudio.crossOrigin = 'anonymous';
            this.currentAudio.volume = 1.0;

            // Set up visualizer
            if (audio.ctx) {
                try {
                    if (!this.mediaSource) {
                        this.mediaSource = audio.ctx.createMediaElementSource(this.currentAudio);
                        this.analyser = audio.ctx.createAnalyser();
                        this.analyser.fftSize = 128;
                        this.mediaSource.connect(this.analyser);
                        this.analyser.connect(audio.ctx.destination);
                    } else {
                        // Can't re-create MediaElementSource, just play
                        this.currentAudio.crossOrigin = 'anonymous';
                    }
                } catch (e) {
                    console.warn('Visualizer setup failed:', e);
                }
            }

            this.currentAudio.addEventListener('canplay', () => {
                this.currentAudio.currentTime = startTime;
                this.currentAudio.play().catch(e => console.warn('Play failed:', e));
                this.isPlaying = true;

                // Update vinyl animation
                const disc = document.getElementById('vinyl-disc');
                const arm = document.getElementById('vinyl-arm');
                if (disc) disc.classList.add('spinning');
                if (arm) arm.classList.add('playing');

                resolve({ playing: true, cover: albumCover });
            }, { once: true });

            this.currentAudio.addEventListener('error', () => {
                this.playBuiltinPreview({ title: 'Unknown', artist: 'Unknown' });
                resolve({ playing: false });
            }, { once: true });

            this.currentAudio.load();
        });
    }

    playBuiltinPreview(song) {
        // Use Web Audio to play a recognizable pattern
        const hash = this.simpleHash(song.title + song.artist);
        audio.playBuiltinMelody(hash);
        this.isPlaying = true;

        const disc = document.getElementById('vinyl-disc');
        const arm = document.getElementById('vinyl-arm');
        if (disc) disc.classList.add('spinning');
        if (arm) arm.classList.add('playing');
    }

    stopPreview() {
        if (this.currentAudio) {
            this.currentAudio.pause();
            this.currentAudio.currentTime = 0;
            this.currentAudio = null;
        }
        this.isPlaying = false;

        const disc = document.getElementById('vinyl-disc');
        const arm = document.getElementById('vinyl-arm');
        if (disc) disc.classList.remove('spinning');
        if (arm) arm.classList.remove('playing');
    }

    // ================================================================
    // Visualizer Drawing
    // ================================================================
    drawVisualizer(canvas) {
        if (!canvas || !this.analyser) return;

        const ctx = canvas.getContext('2d');
        const bufferLength = this.analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const draw = () => {
            if (!this.isPlaying) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                return;
            }

            requestAnimationFrame(draw);
            this.analyser.getByteFrequencyData(dataArray);

            ctx.clearRect(0, 0, canvas.width, canvas.height);
            const barWidth = (canvas.width / bufferLength) * 2.5;
            let x = 0;

            for (let i = 0; i < bufferLength; i++) {
                const barHeight = (dataArray[i] / 255) * canvas.height;
                const gradient = ctx.createLinearGradient(0, canvas.height, 0, canvas.height - barHeight);
                gradient.addColorStop(0, '#b44dff');
                gradient.addColorStop(1, '#00f0ff');
                ctx.fillStyle = gradient;
                ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);
                x += barWidth;
            }
        };

        draw();
    }

    // ================================================================
    // Get songs for game
    // ================================================================
    getSongsForGame(category, count, difficulty) {
        let pool = [...MusicManager.SONGS];

        // Filter by category
        if (category && category !== 'all') {
            pool = pool.filter(s => s.category === category);
        }

        // Filter by difficulty
        if (difficulty === 'easy') pool = pool.filter(s => s.difficulty <= 2);
        if (difficulty === 'hard') pool = pool.filter(s => s.difficulty >= 2);

        // Shuffle
        pool = this.shuffle(pool);

        // Return requested count
        return pool.slice(0, Math.min(count, pool.length));
    }

    // Generate wrong answers for a song
    generateWrongAnswers(correctSong, count = 3) {
        const pool = MusicManager.SONGS.filter(s =>
            s.title !== correctSong.title && s.artist !== correctSong.artist
        );
        const shuffled = this.shuffle(pool);
        return shuffled.slice(0, count).map(s => ({
            title: s.title,
            artist: s.artist
        }));
    }

    // ================================================================
    // Utilities
    // ================================================================
    shuffle(array) {
        const arr = [...array];
        for (let i = arr.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
    }

    simpleHash(str) {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            const char = str.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash;
        }
        return Math.abs(hash);
    }
}

// Global music manager
const music = new MusicManager();
