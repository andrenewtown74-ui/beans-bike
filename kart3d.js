// ============================================================================
// BOHNEN-KART 3D — CURVY CIRCUIT RACING, DRIFT-BOOST, 5 AI RIVALS & 4 ITEMS
// ============================================================================

const firebaseConfig = {
    apiKey: "AIzaSyBeGLo2fZeHpx2QShG3HzM_e-9Z1TqmL5Y",
    authDomain: "bohnen-bike.firebaseapp.com",
    projectId: "bohnen-bike",
    storageBucket: "bohnen-bike.firebasestorage.app",
    messagingSenderId: "813575639636",
    appId: "1:813575639636:web:46bc5f60ee57572e3b13c1",
    measurementId: "G-C5K21Q2VLD"
};
if (typeof firebase !== 'undefined' && !firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const db = typeof firebase !== 'undefined' ? firebase.firestore() : null;

const Kart3D = (() => {
    const TOTAL_LAPS = 3;
    const MAX_TRACK = 10;

    // --- DOM ELEMENTS ---
    const viewport = document.getElementById('viewport-3d');
    const uiLayer = document.getElementById('ui-layer');
    const hud = document.getElementById('hud');
    const placeBadge = document.getElementById('kart-place-badge');
    const hudPlaceNum = document.getElementById('hud-place-num');
    const hudLapVal = document.getElementById('hud-lap-val');
    const hudTimeVal = document.getElementById('hud-time-val');
    const hudSpeedVal = document.getElementById('hud-speed-val');
    const hudTrackPill = document.getElementById('kart-track-pill');
    const hudCombo = document.getElementById('hud-combo');

    const itemSlotBtn = document.getElementById('item-slot-btn');
    const itemSlotIcon = document.getElementById('item-slot-icon');
    const itemSlotLabel = document.getElementById('item-slot-label');

    const countdownOverlay = document.getElementById('countdown-overlay');
    const countdownText = document.getElementById('countdown-text');
    const countdownHint = document.getElementById('countdown-hint');

    const driftMeter = document.getElementById('drift-meter');
    const driftLabel = document.getElementById('drift-label');
    const driftBarFill = document.getElementById('drift-bar-fill');

    const minimapWrap = document.getElementById('minimap-wrap');
    const minimapCanvas = document.getElementById('minimap-canvas');
    const minimapCtx = minimapCanvas ? minimapCanvas.getContext('2d') : null;

    const touchControls = document.getElementById('kart-touch-controls');
    const touchDriftBtn = document.getElementById('touch-drift-btn');
    const touchItemBtn = document.getElementById('touch-item-btn');

    const bannerBox = document.getElementById('banner-box');
    const bannerTitle = document.getElementById('banner-title');
    const bannerSub = document.getElementById('banner-sub');

    const btnStartGame = document.getElementById('btn-start-game');
    const btnToggleMusic = document.getElementById('btn-toggle-music');
    const btnShowHighscores = document.getElementById('btn-show-highscores');
    const startTrackSelect = document.getElementById('start-track-select');

    const musicHudBtn = document.getElementById('music-hud-btn');
    const cameraBtn = document.getElementById('camera-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const headlightBtn = document.getElementById('headlight-btn');
    const fullscreenBtn = document.getElementById('fullscreen-btn');

    const pausePopup = document.getElementById('pause-popup');
    const pauseResumeBtn = document.getElementById('pause-resume-btn');
    const pauseRestartBtn = document.getElementById('pause-restart-btn');
    const pauseQuitBtn = document.getElementById('pause-quit-btn');

    const finishPopup = document.getElementById('finish-popup');
    const finishTrophy = document.getElementById('finish-trophy');
    const finishTitle = document.getElementById('finish-title');
    const finishStats = document.getElementById('finish-stats');
    const finishStandings = document.getElementById('finish-standings');
    const kartPlayerName = document.getElementById('kart-player-name');
    const btnSaveKartScore = document.getElementById('btn-save-kart-score');
    const finishNextBtn = document.getElementById('finish-next-btn');
    const finishRetryBtn = document.getElementById('finish-retry-btn');
    const finishMenuBtn = document.getElementById('finish-menu-btn');

    const highscorePopup = document.getElementById('highscore-popup');
    const fullHighscoreList = document.getElementById('full-highscore-list');
    const closeHighscoreBtn = document.getElementById('close-highscore-btn');

    // --- ITEMS DEFINITION ---
    const ITEMS = {
        poop: { icon: '💩', label: 'FALLE', toast: '💩 TAUBENDRECK-FALLE GELEGT!', color: '#a16207' },
        rocket: { icon: '🚀', label: 'RANZEN', toast: '🚀 RAKETEN-RANZEN TURBO!', color: '#f97316' },
        lasso: { icon: '💪', label: 'LASSO', toast: '💪 SCHLAPPER-ARM-LASSO!', color: '#38bdf8' },
        shield: { icon: '🛡️', label: 'SCHILD', toast: '🛡️ SEIFENBLASEN-SCHILD!', color: '#a855f7' }
    };
    const ITEM_KEYS = Object.keys(ITEMS);

    const RIVAL_META = {
        car: { name: 'Turbo-Kalle', color: '#ef4444' },
        snowcat: { name: 'Pisten-Paule', color: '#f97316' },
        rover: { name: 'Mond-Max', color: '#38bdf8' },
        jeep: { name: 'Dschungel-Joe', color: '#22c55e' },
        borer: { name: 'Bohrer-Benni', color: '#eab308' },
        minecart: { name: 'Gold-Gerd', color: '#f59e0b' },
        taxi: { name: 'Pariser-Pierre', color: '#facc15' },
        uber: { name: 'VIP-Viktor', color: '#6366f1' },
        beach_buggy: { name: 'Strand-Susi', color: '#ec4899' },
        ice_cream_truck: { name: 'Eis-Emil', color: '#f472b6' },
        monster_truck: { name: 'Monster-Manni', color: '#dc2626' },
        ufo: { name: 'UFO-Udo', color: '#10b981' }
    };

    const RIVAL_DOT_COLORS = ['#ef4444', '#38bdf8', '#22c55e', '#f97316', '#d946ef'];

    // --- ENGINE & SCENE STATE ---
    let currentTrackNum = 1;
    let trackData = null;
    let playerRig = null;
    let shieldMesh = null;
    let rocketFlames = null;
    let lassoGroup = null;
    let entityGroup = null;
    let particleGroup = null;

    let isRunning = false;
    let isPaused = false;
    let isFinished = false;
    let raceState = 'menu'; // 'menu' | 'countdown' | 'racing' | 'finished'
    let countdownTimer = 0;
    let lastCountdownStep = 4;
    let raceElapsed = 0;
    let finalScore = 0;
    let scoreSaved = false;

    let isHeadlightOn = false;
    let isMusicEnabled = true;
    let isMenuMusicPlaying = false;
    let isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);
    let comboTimer = 0;
    let bannerTimer = null;
    let camShake = 0;

    // 3 Camera Modes
    const CAMERA_MODES = [
        { name: 'Verfolger', back: 9.2, up: 4.1, side: 0.0, lookAhead: 12.0, fov: 64 },
        { name: 'Schräg-Seite', back: 7.4, up: 4.5, side: 4.6, lookAhead: 9.5, fov: 62 },
        { name: 'Action', back: 6.4, up: 2.7, side: 0.0, lookAhead: 15.0, fov: 72 }
    ];
    let cameraModeIdx = 0;
    const camPosSmooth = new THREE.Vector3();
    const camLookSmooth = new THREE.Vector3();
    let camInit = false;

    // --- PLAYER RACING STATE (FRENET TRACK-SPACE) ---
    const player = {
        s: 0,               // wrapped track distance [0..trackLength)
        totalDist: 0,       // monotonic progress from start line
        lap: 1,
        offset: 0,          // lateral track offset (+left, -right)
        height: 0,          // jump height above track surface
        vy: 0,
        speed: 0,
        latVel: 0,
        lean: 0,
        pitch: 0,
        driftDir: 0,        // -1 right, 0 none, +1 left
        driftCharge: 0,     // 0..2.2 seconds
        driftVisualAngle: 0,
        boostTimer: 0,
        boostPower: 0,
        rocketTimer: 0,
        shieldTimer: 0,
        spinTimer: 0,
        pedalPhase: 0,
        item: null,
        rouletteTimer: 0,
        rouletteTick: 0,
        worldPos: new THREE.Vector3(),
        worldYaw: 0,
        finished: false,
        finishTime: 0
    };

    // Active lasso animation state
    const lassoState = {
        active: false,
        timer: 0,
        duration: 0.55,
        targetRival: null,
        hitTriggered: false
    };

    // AI rivals, dropped traps, particles
    let rivals = [];
    let activeTraps = [];
    let activeParticles = [];

    // --- INPUT STATE ---
    const keys = {
        left: false,
        right: false,
        up: false,
        down: false,
        drift: false
    };
    const touchState = {
        left: false,
        right: false,
        drift: false
    };
    const activeTouches = new Map();

    // Reusable scratch vectors
    const _vShoulder = new THREE.Vector3();
    const _vGrip = new THREE.Vector3();
    const _vUp = new THREE.Vector3(0, 1, 0);
    const _vDir = new THREE.Vector3();
    const _p0 = new THREE.Vector3();
    const _p1 = new THREE.Vector3();
    const _p2 = new THREE.Vector3();
    const _p3 = new THREE.Vector3();
    const _ptA = new THREE.Vector3();
    const _ptB = new THREE.Vector3();
    const _tmpPos = new THREE.Vector3();
    const _tmpLook = new THREE.Vector3();

    const armSpring = { sagY: -0.55, sagVel: 0, swayX: 0, swayVel: 0 };

    // ==================== INITIALIZATION ====================
    function init() {
        Engine3D.init(viewport);
        const scene = Engine3D.getScene();

        entityGroup = new THREE.Group();
        particleGroup = new THREE.Group();
        scene.add(entityGroup);
        scene.add(particleGroup);

        // Build Signature Bohnen-Bike Player Rig + Kart Visual Attachments!
        playerRig = Models3D.createPlayerRig();
        scene.add(playerRig.root);

        // 1) Soap-Bubble Shield around Bean
        shieldMesh = Models3D.createSoapBubble();
        shieldMesh.scale.setScalar(2.45);
        shieldMesh.position.set(0, 1.35, 0.1);
        shieldMesh.visible = false;
        playerRig.root.add(shieldMesh);

        // 2) Twin Rocket-Ranzen Flame Cones attached behind the colorful backpack!
        rocketFlames = new THREE.Group();
        const flameMatOuter = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.92 });
        const flameMatInner = new THREE.MeshBasicMaterial({ color: 0xfef08a });
        [-0.22, 0.22].forEach((fx) => {
            const outer = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.35, 8), flameMatOuter);
            outer.rotation.x = -Math.PI / 2;
            outer.position.set(fx, 1.48, -2.18);
            const inner = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.85, 8), flameMatInner);
            inner.rotation.x = -Math.PI / 2;
            inner.position.set(fx, 1.48, -1.96);
            rocketFlames.add(outer, inner);
        });
        rocketFlames.visible = false;
        playerRig.tiltGroup.add(rocketFlames);

        // 3) Giant Stretchy Schlapper-Arm Lasso Mesh (in world space!)
        lassoGroup = new THREE.Group();
        const lassoCord = new THREE.Mesh(
            new THREE.CylinderGeometry(0.085, 0.085, 1.0, 8),
            new THREE.MeshBasicMaterial({ color: 0x111111 })
        );
        lassoCord.name = 'cord';
        const lassoGlove = new THREE.Mesh(
            new THREE.SphereGeometry(0.45, 10, 10),
            Engine3D.toonMaterial('#ffffff')
        );
        Engine3D.addOutline(lassoGlove, 1.15);
        lassoGlove.name = 'glove';
        lassoGroup.add(lassoCord, lassoGlove);
        lassoGroup.visible = false;
        scene.add(lassoGroup);

        bindEvents();
        loadTrack(1);
        loadHighscores();

        let lastTime = performance.now();
        function loop(now) {
            requestAnimationFrame(loop);
            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            const timeSec = now * 0.001;

            if (!isPaused) {
                if (raceState === 'countdown' || raceState === 'racing' || raceState === 'finished') {
                    updateRace(dt, timeSec);
                } else {
                    updateMenuPreview(dt, timeSec);
                }
                if (trackData) {
                    Tracks3D.updateDecorations(dt, timeSec);
                }
                Engine3D.updateSkyFollowPos(player.worldPos.x, player.worldPos.z, dt);
                Engine3D.updateWeatherPos(player.worldPos.x, player.worldPos.z, dt, timeSec);
                updateCamera(dt, timeSec);
            }
            Engine3D.render();
        }
        requestAnimationFrame(loop);
    }

    // ==================== TRACK LOADING & STARTING GRID ====================
    function loadTrack(trackNum) {
        currentTrackNum = Math.max(1, Math.min(MAX_TRACK, parseInt(trackNum, 10) || 1));
        if (startTrackSelect) startTrackSelect.value = String(currentTrackNum);

        clearDynamicEntities();
        trackData = Tracks3D.buildTrack(currentTrackNum);

        if (hudTrackPill) {
            hudTrackPill.textContent = `${currentTrackNum} — ${trackData.config.name}`;
        }

        isHeadlightOn = !!(trackData.config.theme && trackData.config.theme.headlightOn);
        applyHeadlightVisual();

        // Reset Player onto Grid Position 6 (back row right behind all 5 rivals!)
        const len = trackData.trackLength;
        player.totalDist = -22;
        player.s = Tracks3D.wrapDistance(len + player.totalDist);
        player.lap = 1;
        player.offset = 3.0;
        player.height = 0;
        player.vy = 0;
        player.speed = 0;
        player.latVel = 0;
        player.lean = 0;
        player.pitch = 0;
        player.driftDir = 0;
        player.driftCharge = 0;
        player.driftVisualAngle = 0;
        player.boostTimer = 0;
        player.boostPower = 0;
        player.rocketTimer = 0;
        player.shieldTimer = 0;
        player.spinTimer = 0;
        player.item = null;
        player.rouletteTimer = 0;
        player.finished = false;
        player.finishTime = 0;

        lassoState.active = false;
        lassoGroup.visible = false;
        shieldMesh.visible = false;
        rocketFlames.visible = false;
        comboTimer = 0;
        if (hudCombo) hudCombo.classList.add('hidden');
        updateItemSlotUI();

        // Spawn 5 Themed AI Rivals staggered in front of the Bean!
        spawnRivals();
        syncPlayerTransform(0.016, 0);
        camInit = false;

        if (raceState === 'racing' || raceState === 'countdown') {
            playTrackMusic();
        }
    }

    function spawnRivals() {
        rivals = [];
        const rivalTypes = trackData.config.rivals || ['car', 'jeep', 'taxi', 'beach_buggy', 'monster_truck'];
        const len = trackData.trackLength;

        // Grid slots P1..P5 ahead of Player (P6 at -22)
        const gridDists = [-4, -8, -12, -16, -20];
        const gridOffsets = [-3.0, 3.0, -3.0, 3.0, -3.0];
        const skillTiers = [1.03, 0.99, 0.96, 0.93, 0.90];

        for (let i = 0; i < 5; i++) {
            const type = rivalTypes[i % rivalTypes.length];
            const meta = RIVAL_META[type] || { name: `Gegner ${i + 1}`, color: RIVAL_DOT_COLORS[i] };
            const mesh = Models3D.createVehicle(type, meta.color);
            mesh.scale.setScalar(0.86);
            entityGroup.add(mesh);

            const startDist = gridDists[i];
            const rival = {
                id: i,
                type,
                name: meta.name + (i >= 3 && rivalTypes.indexOf(type) !== i ? ` #${i + 1}` : ''),
                dotColor: RIVAL_DOT_COLORS[i],
                mesh,
                totalDist: startDist,
                s: Tracks3D.wrapDistance(len + startDist),
                offset: gridOffsets[i],
                targetOffset: gridOffsets[i],
                laneTimer: 1.5 + Math.random() * 2.5,
                height: 0,
                vy: 0,
                speed: 0,
                baseMaxSpeed: (32.5 + currentTrackNum * 0.55) * skillTiers[i],
                boostTimer: 0,
                spinTimer: 0,
                worldPos: new THREE.Vector3(),
                finished: false,
                finishTime: 0
            };

            syncRivalMesh(rival, 0);
            rivals.push(rival);
        }
    }

    function clearDynamicEntities() {
        while (entityGroup.children.length > 0) entityGroup.remove(entityGroup.children[0]);
        while (particleGroup.children.length > 0) particleGroup.remove(particleGroup.children[0]);
        rivals = [];
        activeTraps = [];
        activeParticles = [];
    }

    // ==================== RACE FLOW ====================
    function startRace(trackNum = currentTrackNum) {
        if (typeof initAudio === 'function') initAudio();
        if (typeof stopMenuMusic === 'function') stopMenuMusic();
        isMenuMusicPlaying = false;
        if (btnToggleMusic) btnToggleMusic.textContent = '🎵 Menü-Musik: AUS';

        loadTrack(trackNum);

        uiLayer.classList.add('hidden');
        pausePopup.classList.add('hidden');
        finishPopup.classList.add('hidden');
        highscorePopup.classList.add('hidden');
        hud.classList.remove('hidden');
        minimapWrap.classList.remove('hidden');
        if (isTouchDevice && touchControls) touchControls.classList.remove('hidden');

        isRunning = true;
        isPaused = false;
        isFinished = false;
        scoreSaved = false;
        raceElapsed = 0;
        raceState = 'countdown';
        countdownTimer = 3.2;
        lastCountdownStep = 4;

        countdownOverlay.classList.remove('hidden');
        countdownText.textContent = '3';
        countdownHint.textContent = isTouchDevice
            ? 'Lenke links/rechts · Auto-Gas startet automatisch!'
            : 'Halte W / ↑ bei LOS für Raketenstart!';

        playTrackMusic();
    }

    function playTrackMusic() {
        if (!trackData || typeof bgMusic === 'undefined') return;
        const primary = trackData.config.music;
        const fallback = trackData.config.fallbackMusic || 'Overtime_Rush.mp3';
        if (!primary) return;

        bgMusic.onerror = () => {
            if (fallback && !bgMusic.src.endsWith(fallback)) {
                bgMusic.onerror = null;
                bgMusic.src = fallback;
                if (isMusicEnabled && isRunning && !isPaused) {
                    bgMusic.play().catch(() => {});
                }
            }
        };

        // Load new song if track changed
        if (!bgMusic.src || !bgMusic.src.endsWith(primary)) {
            bgMusic.src = primary;
            bgMusic.currentTime = 0;
        }

        if (isMusicEnabled) {
            bgMusic.play().catch(() => {});
        } else {
            bgMusic.pause();
        }
    }

    function toggleRaceMusic() {
        if (typeof initAudio === 'function') initAudio();
        isMusicEnabled = !isMusicEnabled;
        if (musicHudBtn) musicHudBtn.textContent = `🎵 Musik: ${isMusicEnabled ? 'AN' : 'AUS'}`;
        if (isMusicEnabled && isRunning && !isPaused) {
            playTrackMusic();
        } else if (typeof stopMusic === 'function') {
            stopMusic();
        }
    }

    function returnToMenu() {
        isRunning = false;
        isPaused = false;
        isFinished = false;
        raceState = 'menu';

        hud.classList.add('hidden');
        minimapWrap.classList.add('hidden');
        countdownOverlay.classList.add('hidden');
        driftMeter.classList.add('hidden');
        if (touchControls) touchControls.classList.add('hidden');
        pausePopup.classList.add('hidden');
        finishPopup.classList.add('hidden');
        bannerBox.classList.add('hidden');
        uiLayer.classList.remove('hidden');

        if (typeof stopMusic === 'function') stopMusic();
        loadTrack(currentTrackNum);
    }

    function setPaused(paused) {
        if (!isRunning || raceState === 'finished') return;
        isPaused = paused;
        if (pauseBtn) pauseBtn.textContent = isPaused ? 'Weiter' : 'Pause';
        if (isPaused) {
            pausePopup.classList.remove('hidden');
            if (typeof bgMusic !== 'undefined' && bgMusic && !bgMusic.paused) bgMusic.pause();
        } else {
            pausePopup.classList.add('hidden');
            if (isMusicEnabled && typeof bgMusic !== 'undefined' && bgMusic) bgMusic.play().catch(() => {});
        }
    }

    // ==================== MAIN RACE UPDATE ====================
    function updateRace(dt, timeSec) {
        // 1) Countdown Phase (3 - 2 - 1 - LOS!!)
        if (raceState === 'countdown') {
            countdownTimer -= dt;
            const step = Math.ceil(countdownTimer);
            if (step !== lastCountdownStep && step >= 1 && step <= 3) {
                lastCountdownStep = step;
                countdownText.textContent = String(step);
                countdownText.style.color = step === 1 ? '#4ade80' : (step === 2 ? '#fb923c' : '#ef4444');
                retriggerCountdownPop();
                playBeep(step === 1 ? 660 : 440, 0.14);
            }
            // Idle wiggle & pedal bounce on starting line
            animateBeanWiggle(timeSec * 5, 0.55, timeSec);
            updateLongArms(dt, timeSec, false);

            if (countdownTimer <= 0) {
                raceState = 'racing';
                countdownText.textContent = 'LOS!!';
                countdownText.style.color = '#22c55e';
                retriggerCountdownPop();
                playBeep(880, 0.28);

                // Rocket Start bonus if holding gas (or random timing on mobile)!
                if (keys.up || isTouchDevice) {
                    player.boostTimer = 1.15;
                    player.boostPower = 13;
                    player.speed = 24;
                    showComboToast('🔥 RAKETENSTART!!', '#f97316');
                    spawnBurst(player.worldPos.x, player.worldPos.y + 0.6, player.worldPos.z, 0xf97316, 14, 9);
                }

                setTimeout(() => {
                    if (countdownOverlay) countdownOverlay.classList.add('hidden');
                }, 700);
            }

            drawMinimap();
            updateHUD();
            return;
        }

        if (raceState === 'racing') {
            raceElapsed += dt;
        }

        if (comboTimer > 0) {
            comboTimer -= dt;
            if (comboTimer <= 0 && hudCombo) hudCombo.classList.add('hidden');
        }
        if (camShake > 0) camShake = Math.max(0, camShake - dt * 2.2);

        updatePlayerPhysics(dt, timeSec);
        updateRivals(dt, timeSec);
        updateTraps(dt, timeSec);
        updateLasso(dt, timeSec);
        updateParticles(dt);
        drawMinimap();
        updateHUD();
    }

    function updateMenuPreview(dt, timeSec) {
        // Playful idle Bean wiggle on the grid while camera orbits the circuit!
        player.pedalPhase += dt * 4.5;
        animateBeanWiggle(player.pedalPhase, 0.5, timeSec);
        updateLongArms(dt, timeSec, false);
    }

    // ==================== PLAYER KART PHYSICS & DRIFT-BOOST ====================
    function updatePlayerPhysics(dt, timeSec) {
        const len = trackData.trackLength;
        const grav = 30 * (trackData.config.gravityScale || 1.0);

        // Item Roulette countdown
        if (player.rouletteTimer > 0) {
            player.rouletteTimer -= dt;
            player.rouletteTick += dt;
            if (player.rouletteTick > 0.085) {
                player.rouletteTick = 0;
                const randKey = ITEM_KEYS[Math.floor(Math.random() * ITEM_KEYS.length)];
                itemSlotIcon.textContent = ITEMS[randKey].icon;
                itemSlotLabel.textContent = '???';
                playBeep(520 + Math.random() * 260, 0.04);
            }
            if (player.rouletteTimer <= 0) {
                player.item = pickWeightedItem();
                updateItemSlotUI();
                playBeep(880, 0.12);
            }
        }

        // Spin-out recovery (e.g. from opponent or poop hazard)
        if (player.spinTimer > 0) {
            player.spinTimer -= dt;
        }
        if (player.boostTimer > 0) player.boostTimer -= dt;
        if (player.rocketTimer > 0) {
            player.rocketTimer -= dt;
            if (Math.random() < 0.65) {
                spawnBurst(player.worldPos.x, player.worldPos.y + 1.1, player.worldPos.z, 0xf97316, 2, 5);
            }
        }
        if (player.shieldTimer > 0) {
            player.shieldTimer -= dt;
        }
        shieldMesh.visible = player.shieldTimer > 0;
        if (shieldMesh.visible) {
            shieldMesh.rotation.y += dt * 2.2;
            const pulse = 2.38 + Math.sin(timeSec * 8) * 0.1;
            shieldMesh.scale.setScalar(pulse);
        }
        rocketFlames.visible = player.rocketTimer > 0 || player.boostTimer > 0.25;
        if (rocketFlames.visible) {
            const flicker = 0.85 + Math.sin(timeSec * 38) * 0.25;
            rocketFlames.scale.set(1, 1, flicker);
        }

        // Inputs (on Finish, auto-cruise smoothly while celebrating!)
        const steerIn = raceState === 'finished'
            ? 0
            : ((keys.left || touchState.left ? 1 : 0) - (keys.right || touchState.right ? 1 : 0));
        const gasIn = raceState === 'finished' ? true : (keys.up || isTouchDevice);
        const brakeIn = raceState === 'finished' ? false : keys.down;
        const driftHeld = raceState === 'finished' ? false : (keys.drift || touchState.drift);

        // Acceleration & Max Speed
        const baseMax = 35.5 + currentTrackNum * 0.45;
        let maxSpeed = baseMax;
        if (player.rocketTimer > 0) maxSpeed += 17.5;
        else if (player.boostTimer > 0) maxSpeed += player.boostPower;
        if (player.spinTimer > 0) maxSpeed = 10;

        // Off-road grass/curb penalty if riding outside main asphalt
        const offRoad = Math.abs(player.offset) > Tracks3D.HALF_ROAD - 0.8;
        if (offRoad && player.rocketTimer <= 0 && player.boostTimer <= 0) {
            maxSpeed *= 0.72;
        }

        if (player.spinTimer > 0) {
            player.speed += (8 - player.speed) * Math.min(1, dt * 6);
        } else if (player.rocketTimer > 0) {
            player.speed += (maxSpeed - player.speed) * Math.min(1, dt * 8);
        } else if (gasIn) {
            const accel = player.boostTimer > 0 ? 38 : 22;
            player.speed = Math.min(maxSpeed, player.speed + accel * dt);
        } else if (brakeIn) {
            player.speed = Math.max(-8, player.speed - 32 * dt);
        } else {
            player.speed *= Math.max(0, 1 - dt * 1.45);
        }

        // --- DRIFTING & 3-STAGE MINI-TURBO ---
        if (driftHeld && player.height <= 0.05 && player.speed > 17 && player.spinTimer <= 0) {
            if (player.driftDir === 0 && steerIn !== 0) {
                player.driftDir = steerIn;
                // Little Mario-Kart drift hop!
                player.vy = 4.6;
                if (typeof playJump === 'function') playJump();
            }
            if (player.driftDir !== 0) {
                player.driftCharge = Math.min(2.2, player.driftCharge + dt);
                // Emit colored drift sparks at rear tire!
                if (Math.random() < 0.75) {
                    const sparkCol = player.driftCharge > 1.55 ? 0xd946ef : (player.driftCharge > 0.75 ? 0xf97316 : 0x38bdf8);
                    spawnBurst(player.worldPos.x, player.worldPos.y + 0.25, player.worldPos.z, sparkCol, 1, 5.5);
                }
            }
        } else {
            // Release Drift → Fire Mini-Turbo if charged!
            if (player.driftDir !== 0 && player.driftCharge >= 0.45 && player.spinTimer <= 0) {
                if (player.driftCharge >= 1.55) {
                    player.boostTimer = 1.45;
                    player.boostPower = 16;
                    showComboToast('💜 ULTRA-DRIFT TURBO!!', '#d946ef');
                } else if (player.driftCharge >= 0.85) {
                    player.boostTimer = 1.05;
                    player.boostPower = 12.5;
                    showComboToast('🔥 SUPER-DRIFT BOOST!', '#f97316');
                } else {
                    player.boostTimer = 0.7;
                    player.boostPower = 9;
                    showComboToast('⚡ MINI-TURBO!', '#38bdf8');
                }
                playBeep(780, 0.14);
                spawnBurst(player.worldPos.x, player.worldPos.y + 0.5, player.worldPos.z, 0xfacc15, 10, 8);
            }
            player.driftDir = 0;
            player.driftCharge = 0;
        }

        // Update Drift Bar HUD
        if (player.driftDir !== 0 && raceState === 'racing') {
            driftMeter.classList.remove('hidden');
            const pct = Math.min(100, (player.driftCharge / 1.75) * 100);
            driftBarFill.style.width = `${pct}%`;
            if (player.driftCharge >= 1.55) {
                driftLabel.textContent = '💜 ULTRA-TURBO BEREIT!';
                driftLabel.style.color = '#e879f9';
            } else if (player.driftCharge >= 0.85) {
                driftLabel.textContent = '🔥 SUPER-TURBO BEREIT!';
                driftLabel.style.color = '#fb923c';
            } else {
                driftLabel.textContent = '⚡ DRIFT LÄDT...';
                driftLabel.style.color = '#38bdf8';
            }
        } else {
            driftMeter.classList.add('hidden');
        }

        // Lateral Steering + Curve Centrifugal Force!
        const curvature = Tracks3D.getCurvatureAt(player.s);
        // Positive curvature bends left -> centrifugal push pushes right (-offset)
        const centrifugal = -curvature * player.speed * 0.48;

        let targetLatVel;
        if (player.driftDir !== 0) {
            // While drifting, bias sharply into drift direction while allowing counter-steer fine-tuning!
            targetLatVel = (player.driftDir * 9.5 + steerIn * 6.8) + centrifugal * 0.55;
        } else {
            targetLatVel = steerIn * 13.5 + centrifugal;
        }
        if (player.spinTimer > 0) targetLatVel = Math.sin(timeSec * 14) * 5.0;

        player.latVel += (targetLatVel - player.latVel) * Math.min(1, dt * 10);
        player.offset += player.latVel * dt;

        // Track wall guardrails
        const maxOff = Tracks3D.HALF_ROAD + 0.65;
        if (player.offset > maxOff) {
            player.offset = maxOff;
            player.latVel = Math.min(0, player.latVel);
            player.speed *= 0.98;
        } else if (player.offset < -maxOff) {
            player.offset = -maxOff;
            player.latVel = Math.max(0, player.latVel);
            player.speed *= 0.98;
        }

        // Advance along curved track
        const ds = player.speed * dt;
        const prevTotal = player.totalDist;
        player.totalDist += ds;
        player.s = Tracks3D.wrapDistance(player.totalDist);

        // Lap detection (crossing multiples of trackLength!)
        if (raceState === 'racing') {
            const newLap = Math.floor(Math.max(0, player.totalDist) / len) + 1;
            if (newLap > player.lap && prevTotal >= 0) {
                if (newLap > TOTAL_LAPS) {
                    finishPlayerRace();
                } else {
                    player.lap = newLap;
                    if (newLap === TOTAL_LAPS) {
                        showBanner('🔥 LETZTE RUNDE!', 'Gib alles — Finale!', '#f97316', 1800);
                        playBeep(920, 0.25);
                    } else {
                        showBanner(`🏁 RUNDE ${newLap} / ${TOTAL_LAPS}`, 'Weiter so!', '#4ade80', 1400);
                        playBeep(700, 0.18);
                    }
                }
            }
        }

        // Jump Height & Gravity
        player.vy -= grav * dt;
        player.height += player.vy * dt;
        if (player.height <= 0) {
            player.height = 0;
            player.vy = 0;
        }

        // --- TRACK INTERACTIONS: BOOST PADS, STUNT RAMPS & ITEM BOXES ---
        checkTrackFeaturesForPlayer();

        // --- UPDATE 3D RIG POSITION, LEAN, DRIFT ANGLE, POPO WIGGLE & FLOPPY ARMS ---
        syncPlayerTransform(dt, timeSec, steerIn);
    }

    function checkTrackFeaturesForPlayer() {
        const len = trackData.trackLength;

        // 1) Turbo Boost Pads
        if (player.height < 0.8) {
            for (let i = 0; i < trackData.boostPads.length; i++) {
                const pad = trackData.boostPads[i];
                if (circularDist(player.s, pad.s, len) < pad.halfLen && Math.abs(player.offset - pad.offset) < pad.halfW) {
                    if (player.boostTimer < 0.85) {
                        player.boostTimer = 1.25;
                        player.boostPower = 15;
                        showComboToast('⚡ TURBO-FELD!', '#facc15');
                        playBeep(820, 0.12);
                        spawnBurst(player.worldPos.x, player.worldPos.y + 0.5, player.worldPos.z, 0x38bdf8, 10, 9);
                    }
                }
            }
        }

        // 2) Stunt Ramps
        if (player.height < 0.7 && player.vy <= 1.0) {
            for (let i = 0; i < trackData.stuntRamps.length; i++) {
                const ramp = trackData.stuntRamps[i];
                if (circularDist(player.s, ramp.s, len) < ramp.halfLen && Math.abs(player.offset - ramp.offset) < ramp.halfW) {
                    player.vy = 15.8;
                    player.boostTimer = Math.max(player.boostTimer, 0.75);
                    player.boostPower = Math.max(player.boostPower, 10);
                    if (typeof playJump === 'function') playJump();
                    showComboToast('🚀 STUNT-RAMPE!', '#facc15');
                    spawnBurst(player.worldPos.x, player.worldPos.y + 0.5, player.worldPos.z, 0xfacc15, 10, 8);
                }
            }
        }

        // 3) Floating Soap-Bubble Item Boxes!
        for (let i = 0; i < trackData.itemBoxes.length; i++) {
            const box = trackData.itemBoxes[i];
            if (box.respawnTimer > 0) continue;
            if (circularDist(player.s, box.s, len) < 2.2 && Math.abs(player.offset - box.offset) < 1.85 && player.height < 2.8) {
                box.respawnTimer = 4.5;
                box.mesh.visible = false;
                if (typeof playScore === 'function') playScore();
                spawnBurst(box.mesh.position.x, box.mesh.position.y, box.mesh.position.z, 0x7dd3fc, 12, 8);

                if (!player.item && player.rouletteTimer <= 0) {
                    player.rouletteTimer = 0.85;
                    player.rouletteTick = 0;
                    itemSlotBtn.classList.remove('empty', 'ready');
                    itemSlotBtn.classList.add('rolling');
                }
            }
        }
    }

    function syncPlayerTransform(dt, timeSec, steerIn = 0) {
        const f = Tracks3D.getFrameAtDistance(player.s);
        player.worldPos.copy(f.pos).addScaledVector(f.left, player.offset);
        player.worldPos.y += player.height;
        player.worldYaw = Math.atan2(f.tangent.x, f.tangent.z);

        // Smooth visual drift angle & lean
        const targetDriftAngle = player.driftDir * 0.42;
        player.driftVisualAngle += (targetDriftAngle - player.driftVisualAngle) * Math.min(1, dt * 10);

        const targetLean = -(steerIn * 0.28 + player.driftDir * 0.24);
        player.lean += (targetLean - player.lean) * Math.min(1, dt * 10);

        const slopePitch = -Math.asin(Math.max(-0.5, Math.min(0.5, f.tangent.y)));
        let targetPitch = slopePitch;
        if (player.height > 0.15) {
            targetPitch = -Math.max(-0.55, Math.min(0.55, player.vy * 0.036));
        } else if (player.rocketTimer > 0 || player.boostTimer > 0.4) {
            // Wheelie nose-up during Turbo Boost!!
            targetPitch = slopePitch - 0.34;
        }
        player.pitch += (targetPitch - player.pitch) * Math.min(1, dt * 10);

        const spinAngle = player.spinTimer > 0 ? player.spinTimer * 14 : 0;

        playerRig.root.position.copy(player.worldPos);
        playerRig.root.rotation.y = player.worldYaw;
        playerRig.tiltGroup.rotation.y = player.driftVisualAngle + spinAngle;
        playerRig.tiltGroup.rotation.z = player.lean;
        playerRig.tiltGroup.rotation.x = player.pitch;
        playerRig.frontAssembly.rotation.y = steerIn * 0.35 - player.driftVisualAngle * 0.45;

        // Ground shadow blob
        playerRig.shadowBlob.position.y = -player.height + 0.06;
        const shScale = Math.max(0.35, 1.0 - player.height * 0.1);
        playerRig.shadowBlob.scale.set(0.9 * shScale, 1.95 * shScale, 1.0);

        // Spin wheels & crank + JUICY POPO WIGGLE + FLOPPY SCHLAPPER-ARME!
        const wheelSpin = player.speed * dt * 2.1;
        playerRig.rearWheel.rotation.x += wheelSpin;
        playerRig.frontWheel.rotation.x += wheelSpin;
        playerRig.crank.rotation.x += wheelSpin * 0.72;
        player.pedalPhase += wheelSpin * 0.72;

        const energy = Math.min(2.1, 0.45 + (player.speed / 19) + (player.driftDir !== 0 ? 0.45 : 0));
        animateBeanWiggle(player.pedalPhase, energy, timeSec);
        updateLongArms(dt, timeSec, raceState === 'finished');
    }

    // ==================== 5 AI RIVALS ====================
    function updateRivals(dt, timeSec) {
        const len = trackData.trackLength;
        const grav = 30 * (trackData.config.gravityScale || 1.0);

        for (let i = 0; i < rivals.length; i++) {
            const r = rivals[i];

            if (r.spinTimer > 0) r.spinTimer -= dt;
            if (r.boostTimer > 0) r.boostTimer -= dt;

            // Gentle rubber-banding so the pack stays competitive & exciting!
            const gapToPlayer = r.totalDist - player.totalDist;
            let rubberFactor = 1.0;
            if (gapToPlayer > 48) rubberFactor = 0.87;
            else if (gapToPlayer < -42) rubberFactor = 1.13;

            let targetSpeed = r.baseMaxSpeed * rubberFactor;
            if (r.boostTimer > 0) targetSpeed += 12;
            if (r.spinTimer > 0) targetSpeed = 7.5;

            r.speed += (targetSpeed - r.speed) * Math.min(1, dt * 3.8);

            // Lane weaving & avoiding poop traps
            r.laneTimer -= dt;
            if (r.laneTimer <= 0) {
                r.laneTimer = 1.6 + Math.random() * 2.8;
                r.targetOffset = (Math.random() - 0.5) * (Tracks3D.ROAD_WIDTH - 4.8);
            }
            r.offset += (r.targetOffset - r.offset) * Math.min(1, dt * 2.4);

            // Advance along spline
            r.totalDist += r.speed * dt;
            r.s = Tracks3D.wrapDistance(r.totalDist);

            if (!r.finished && r.totalDist >= TOTAL_LAPS * len) {
                r.finished = true;
                r.finishTime = raceElapsed;
            }

            // Gravity & Ramps / Boost pads for AI!
            r.vy -= grav * dt;
            r.height += r.vy * dt;
            if (r.height <= 0) {
                r.height = 0;
                r.vy = 0;
            }

            if (r.height < 0.6) {
                for (let b = 0; b < trackData.boostPads.length; b++) {
                    const pad = trackData.boostPads[b];
                    if (circularDist(r.s, pad.s, len) < pad.halfLen && Math.abs(r.offset - pad.offset) < pad.halfW) {
                        r.boostTimer = 1.0;
                    }
                }
                for (let rp = 0; rp < trackData.stuntRamps.length; rp++) {
                    const ramp = trackData.stuntRamps[rp];
                    if (circularDist(r.s, ramp.s, len) < ramp.halfLen && Math.abs(r.offset - ramp.offset) < ramp.halfW && r.vy <= 0.5) {
                        r.vy = 13.5;
                    }
                }
            }

            // Player <-> Rival Bumping & Soap-Bubble Shield Knockback!
            const dS = circularDist(player.s, r.s, len);
            const dOff = Math.abs(player.offset - r.offset);
            const dH = Math.abs(player.height - r.height);
            if (dS < 2.6 && dOff < 1.9 && dH < 1.8) {
                const pushDir = player.offset >= r.offset ? 1 : -1;
                if (player.shieldTimer > 0 || player.rocketTimer > 0) {
                    // Shield / Rocket blasts rival away into spin-out!
                    if (r.spinTimer <= 0) {
                        r.spinTimer = 1.35;
                        r.offset -= pushDir * 3.2;
                        r.speed *= 0.55;
                        showComboToast(`🫧 ${r.name.toUpperCase()} WEGGEREMPELT!`, '#a855f7');
                        if (typeof playHit === 'function') playHit();
                        spawnBurst(r.worldPos.x, r.worldPos.y + 1.0, r.worldPos.z, 0xa855f7, 12, 9);
                    }
                } else {
                    // Elastic Mario-Kart side bump!
                    player.offset += pushDir * 0.45;
                    player.latVel += pushDir * 6.5;
                    r.offset -= pushDir * 0.45;
                    camShake = 0.25;
                    if (typeof playHit === 'function') playHit();
                }
            }

            syncRivalMesh(r, dt);
        }
    }

    function syncRivalMesh(r, dt) {
        const f = Tracks3D.getFrameAtDistance(r.s);
        r.worldPos.copy(f.pos).addScaledVector(f.left, r.offset);
        r.worldPos.y += r.height;
        r.mesh.position.copy(r.worldPos);

        const yaw = Math.atan2(f.tangent.x, f.tangent.z);
        r.mesh.rotation.y = yaw + (r.spinTimer > 0 ? r.spinTimer * 13 : 0);
        r.mesh.rotation.x = r.height > 0.2 ? -Math.max(-0.4, Math.min(0.4, r.vy * 0.03)) : 0;
    }

    // ==================== 4 SIGNATURE BOHNEN-ITEMS ====================
    function pickWeightedItem() {
        const place = getPlayerPlace();
        const r = Math.random();
        if (place === 1) {
            // Leader mostly gets defensive traps & shield
            if (r < 0.45) return 'poop';
            if (r < 0.80) return 'shield';
            return 'rocket';
        } else if (place <= 3) {
            if (r < 0.28) return 'lasso';
            if (r < 0.56) return 'rocket';
            if (r < 0.78) return 'poop';
            return 'shield';
        } else {
            // Trailing players get awesome comeback items!
            if (r < 0.45) return 'rocket';
            if (r < 0.82) return 'lasso';
            return 'shield';
        }
    }

    function useActiveItem() {
        if (raceState !== 'racing' || isPaused || !player.item) return;
        const key = player.item;
        const info = ITEMS[key];
        player.item = null;
        updateItemSlotUI();
        showComboToast(info.toast, info.color);

        if (key === 'poop') {
            // Drop slippery 3D Taubendreck-Falle right behind the bike!
            const len = trackData.trackLength;
            const trapS = Tracks3D.wrapDistance(player.s - 3.6);
            const f = Tracks3D.getFrameAtDistance(trapS);
            const wp = f.pos.clone().addScaledVector(f.left, player.offset);
            const mesh = Models3D.createRoadObstacle('poop_splat', 2.4, 0.18, '#f1f5f9');
            mesh.position.set(wp.x, wp.y + 0.04, wp.z);
            entityGroup.add(mesh);
            activeTraps.push({
                s: trapS,
                offset: player.offset,
                mesh,
                worldPos: wp,
                graceTimer: 0.9 // Player won't hit their own fresh trap
            });
            playBeep(260, 0.14);
        } else if (key === 'rocket') {
            // Ignite Rocket-Ranzen Turbo Boost!
            player.rocketTimer = 2.4;
            camShake = 0.35;
            playBeep(640, 0.22);
            spawnBurst(player.worldPos.x, player.worldPos.y + 1.2, player.worldPos.z, 0xf97316, 18, 11);
        } else if (key === 'shield') {
            // Giant Protective Soap Bubble!
            player.shieldTimer = 6.5;
            if (typeof playScore === 'function') playScore();
            spawnBurst(player.worldPos.x, player.worldPos.y + 1.2, player.worldPos.z, 0x7dd3fc, 14, 8);
        } else if (key === 'lasso') {
            // Stretch Giant Black Cartoon Schlapper-Arm to grab nearest rival ahead!
            let bestRival = null;
            let bestGap = 58;
            for (let i = 0; i < rivals.length; i++) {
                const gap = rivals[i].totalDist - player.totalDist;
                if (gap > 1.5 && gap < bestGap) {
                    bestGap = gap;
                    bestRival = rivals[i];
                }
            }
            lassoState.active = true;
            lassoState.timer = 0;
            lassoState.duration = 0.55;
            lassoState.targetRival = bestRival;
            lassoState.hitTriggered = false;
            lassoGroup.visible = true;

            // Slingshot boost for the Bean!
            player.boostTimer = Math.max(player.boostTimer, 1.35);
            player.boostPower = 15;
            playBeep(520, 0.18);
        }
    }

    function updateTraps(dt, timeSec) {
        const len = trackData.trackLength;
        for (let i = activeTraps.length - 1; i >= 0; i--) {
            const t = activeTraps[i];
            if (t.graceTimer > 0) t.graceTimer -= dt;

            let hit = false;
            // Check rivals hitting poop trap!
            for (let rIdx = 0; rIdx < rivals.length; rIdx++) {
                const r = rivals[rIdx];
                if (r.height < 0.8 && circularDist(r.s, t.s, len) < 2.2 && Math.abs(r.offset - t.offset) < 2.1) {
                    r.spinTimer = 1.6;
                    r.speed *= 0.45;
                    showComboToast(`💩 ${r.name.toUpperCase()} AUSGERUTSCHT!`, '#a16207');
                    if (typeof playHit === 'function') playHit();
                    spawnBurst(r.worldPos.x, r.worldPos.y + 0.8, r.worldPos.z, 0x94a3b8, 12, 8);
                    hit = true;
                    break;
                }
            }

            // Check player hitting an old trap on next lap
            if (!hit && t.graceTimer <= 0 && player.height < 0.8) {
                if (circularDist(player.s, t.s, len) < 2.0 && Math.abs(player.offset - t.offset) < 1.8) {
                    if (player.shieldTimer > 0) {
                        showComboToast('🫧 SCHILD BLOCKT FALLE!', '#a855f7');
                    } else {
                        player.spinTimer = 1.15;
                        player.speed *= 0.55;
                        showComboToast('💩 AUSGERUTSCHT!', '#94a3b8');
                        if (typeof playHit === 'function') playHit();
                    }
                    hit = true;
                }
            }

            if (hit) {
                entityGroup.remove(t.mesh);
                activeTraps.splice(i, 1);
            }
        }
    }

    function updateLasso(dt, timeSec) {
        if (!lassoState.active) return;
        lassoState.timer += dt;
        const p = Math.min(1, lassoState.timer / lassoState.duration);
        const extend = p < 0.55 ? (p / 0.55) : (1 - (p - 0.55) / 0.45);

        const start = player.worldPos.clone().add(new THREE.Vector3(0, 1.45, 0));
        let end;
        if (lassoState.targetRival) {
            const targetPos = lassoState.targetRival.worldPos.clone().add(new THREE.Vector3(0, 1.0, 0));
            end = start.clone().lerp(targetPos, extend);

            if (!lassoState.hitTriggered && p >= 0.48) {
                lassoState.hitTriggered = true;
                lassoState.targetRival.spinTimer = 1.65;
                lassoState.targetRival.speed *= 0.42;
                showComboToast(`💪 ${lassoState.targetRival.name.toUpperCase()} GESCHNAPPT!`, '#38bdf8');
                if (typeof playHit === 'function') playHit();
                spawnBurst(targetPos.x, targetPos.y, targetPos.z, 0xfacc15, 14, 10);
            }
        } else {
            // Whip forward in 1st place!
            const f = Tracks3D.getFrameAtDistance(player.s + 14 * extend);
            end = f.pos.clone().addScaledVector(f.left, player.offset).add(new THREE.Vector3(0, 1.45, 0));
        }

        const dir = end.clone().sub(start);
        const dist = dir.length();
        const cord = lassoGroup.getObjectByName('cord');
        const glove = lassoGroup.getObjectByName('glove');
        if (cord && dist > 0.05) {
            cord.position.copy(start).add(end).multiplyScalar(0.5);
            cord.scale.set(1, dist, 1);
            cord.quaternion.setFromUnitVectors(_vUp, dir.normalize());
        }
        if (glove) {
            glove.position.copy(end);
        }

        if (lassoState.timer >= lassoState.duration) {
            lassoState.active = false;
            lassoGroup.visible = false;
        }
    }

    // ==================== RACE FINISH & PODIUM ====================
    function getStandings() {
        const list = rivals.map((r) => ({
            name: r.name,
            totalDist: r.totalDist,
            finished: r.finished,
            finishTime: r.finishTime,
            isPlayer: false
        }));
        list.push({
            name: '🚲 Bohnen-Bike (DU)',
            totalDist: player.totalDist,
            finished: player.finished,
            finishTime: player.finishTime,
            isPlayer: true
        });

        list.sort((a, b) => {
            if (a.finished && b.finished) return a.finishTime - b.finishTime;
            if (a.finished) return -1;
            if (b.finished) return 1;
            return b.totalDist - a.totalDist;
        });
        return list;
    }

    function getPlayerPlace() {
        const list = getStandings();
        const idx = list.findIndex((x) => x.isPlayer);
        return idx >= 0 ? idx + 1 : 6;
    }

    function finishPlayerRace() {
        if (isFinished) return;
        isFinished = true;
        raceState = 'finished';
        player.finished = true;
        player.finishTime = raceElapsed;
        driftMeter.classList.add('hidden');

        const standings = getStandings();
        const place = standings.findIndex((x) => x.isPlayer) + 1;
        const placeBonus = [1500, 1100, 800, 550, 350, 200][place - 1] || 200;
        const timeBonus = Math.max(100, Math.round(900 - raceElapsed * 4));
        finalScore = placeBonus + timeBonus + currentTrackNum * 100;

        if (typeof playFanfare === 'function') playFanfare();

        // Confetti celebration burst!
        ['#facc15', '#22c55e', '#38bdf8', '#f472b6', '#ef4444'].forEach((c) => {
            spawnBurst(player.worldPos.x, player.worldPos.y + 3.0, player.worldPos.z, c, 12, 11);
        });

        // Populate Podium Popup
        const trophies = ['🏆', '🥈', '🥉', '🎖️', '🚲', '😅'];
        finishTrophy.textContent = trophies[place - 1] || '🏁';
        finishTitle.textContent = place === 1 ? '1. PLATZ — SIEG!!' : `${place}. PLATZ!`;
        finishStats.textContent = `Strecke ${currentTrackNum}: ${trackData.config.name} · Zeit: ${formatTime(raceElapsed)} · ${finalScore} Punkte`;

        finishStandings.innerHTML = '';
        standings.forEach((entry, idx) => {
            const row = document.createElement('div');
            row.className = 'standing-row' + (entry.isPlayer ? ' is-player' : '');
            const timeTxt = entry.finished
                ? formatTime(entry.finishTime)
                : `+${Math.max(1, Math.round((TOTAL_LAPS * trackData.trackLength - entry.totalDist) / 28))}s`;
            row.innerHTML = `<span>${idx + 1}. ${entry.name}</span><span>${timeTxt}</span>`;
            finishStandings.appendChild(row);
        });

        finishNextBtn.textContent = currentTrackNum < MAX_TRACK
            ? `▶ Strecke ${currentTrackNum + 1}`
            : '🏆 Neues Grand Prix (1)';

        btnSaveKartScore.disabled = false;
        btnSaveKartScore.textContent = '💾 Speichern';
        setTimeout(() => {
            if (raceState === 'finished') finishPopup.classList.remove('hidden');
        }, 1200);
    }

    // ==================== CAMERA FOLLOW ====================
    function updateCamera(dt, timeSec) {
        const cam = Engine3D.getCamera();
        const f = Tracks3D.getFrameAtDistance(player.s);

        if (raceState === 'menu') {
            // Scenic orbiting attract camera around the starting grid!
            const angle = timeSec * 0.28;
            const radius = 14.5;
            const cx = player.worldPos.x + Math.sin(angle) * radius;
            const cz = player.worldPos.z + Math.cos(angle) * radius;
            cam.position.set(cx, player.worldPos.y + 5.8, cz);
            cam.lookAt(player.worldPos.x, player.worldPos.y + 1.5, player.worldPos.z);
            return;
        }

        const mode = CAMERA_MODES[cameraModeIdx];
        const boostExtraBack = (player.rocketTimer > 0 ? 1.8 : (player.boostTimer > 0 ? 1.0 : 0));

        // Position camera behind the bike along the curved track tangent!
        _tmpPos.copy(player.worldPos)
            .addScaledVector(f.tangent, -(mode.back + boostExtraBack))
            .addScaledVector(f.left, mode.side);
        _tmpPos.y += mode.up;

        // Look ahead along the track curve so upcoming turns are clearly visible!
        const aheadFrame = Tracks3D.getFrameAtDistance(player.s + mode.lookAhead);
        _tmpLook.copy(aheadFrame.pos).addScaledVector(aheadFrame.left, player.offset * 0.55);
        _tmpLook.y += 1.45 + player.height * 0.35;

        if (!camInit) {
            camPosSmooth.copy(_tmpPos);
            camLookSmooth.copy(_tmpLook);
            camInit = true;
        } else {
            camPosSmooth.lerp(_tmpPos, Math.min(1, dt * 8.5));
            camLookSmooth.lerp(_tmpLook, Math.min(1, dt * 10.5));
        }

        // Dynamic FOV surge during Rocket/Turbo Boost!
        const targetFov = mode.fov + (player.rocketTimer > 0 ? 13 : (player.boostTimer > 0 ? 7 : 0));
        if (Math.abs(cam.fov - targetFov) > 0.1) {
            cam.fov += (targetFov - cam.fov) * Math.min(1, dt * 8);
            cam.updateProjectionMatrix();
        }

        const sx = camShake > 0 ? (Math.random() - 0.5) * camShake : 0;
        const sy = camShake > 0 ? (Math.random() - 0.5) * camShake : 0;
        cam.position.set(camPosSmooth.x + sx, camPosSmooth.y + sy, camPosSmooth.z);
        cam.lookAt(camLookSmooth);
    }

    // ==================== LIVE 2D CIRCUIT MINIMAP ====================
    function drawMinimap() {
        if (!minimapCtx || !trackData) return;
        const ctx = minimapCtx;
        const w = minimapCanvas.width;
        const h = minimapCanvas.height;
        ctx.clearRect(0, 0, w, h);

        const pts = trackData.minimapPoints;
        const b = trackData.minimapBounds;
        const pad = 16;
        const spanX = Math.max(10, b.maxX - b.minX);
        const spanZ = Math.max(10, b.maxZ - b.minZ);
        const scale = Math.min((w - pad * 2) / spanX, (h - pad * 2) / spanZ);
        const offX = (w - spanX * scale) * 0.5;
        const offZ = (h - spanZ * scale) * 0.5;

        const mapX = (wx) => w - (offX + (wx - b.minX) * scale); // Mirror X to match +Z screen orientation
        const mapY = (wz) => h - (offZ + (wz - b.minZ) * scale);

        // Track Outline (bold black + white road core)
        ctx.beginPath();
        for (let i = 0; i < pts.length; i++) {
            const px = mapX(pts[i].x);
            const py = mapY(pts[i].z);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 10;
        ctx.stroke();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 6;
        ctx.stroke();

        // Start/Finish marker
        if (pts.length > 0) {
            ctx.fillStyle = '#facc15';
            ctx.strokeStyle = '#111827';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(mapX(pts[0].x), mapY(pts[0].z), 4.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        // 5 AI Rival dots
        for (let i = 0; i < rivals.length; i++) {
            const r = rivals[i];
            ctx.fillStyle = r.dotColor;
            ctx.strokeStyle = '#111827';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(mapX(r.worldPos.x), mapY(r.worldPos.z), 4.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
        }

        // Player Bean dot (larger, bright yellow/white)
        ctx.fillStyle = '#ffe047';
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(mapX(player.worldPos.x), mapY(player.worldPos.z), 6.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    }

    // ==================== WIGGLY POPO & FLOPPY SCHLAPPER-ARME ====================
    function evalCubicBezier(out, p0, p1, p2, p3, t) {
        const u = 1 - t;
        const tt = t * t, uu = u * u, uuu = uu * u, ttt = tt * t;
        out.set(
            uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
            uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
            uuu * p0.z + 3 * uu * t * p1.z + 3 * u * tt * p2.z + ttt * p3.z
        );
        return out;
    }

    function animateBeanWiggle(phase, energy = 1.0, timeSec = 0) {
        const { buttGroup, upperGroup } = playerRig.bean.userData;
        const sway = Math.sin(phase);
        const bounce = Math.abs(Math.sin(phase));
        const doubleBounce = Math.sin(phase * 2);

        if (playerRig.pedalL && playerRig.pedalR) {
            playerRig.pedalL.rotation.x = -playerRig.crank.rotation.x;
            playerRig.pedalR.rotation.x = -playerRig.crank.rotation.x;
        }

        buttGroup.position.x = sway * 0.14 * energy;
        buttGroup.position.y = 0.28 + bounce * 0.09 * energy;
        buttGroup.rotation.z = -sway * 0.34 * energy;
        buttGroup.rotation.y = sway * 0.28 * energy;
        buttGroup.rotation.x = 0.08 + doubleBounce * 0.11 * energy;
        const squish = 1 + doubleBounce * 0.09 * energy;
        buttGroup.scale.set(squish, 1 / Math.sqrt(squish), squish);

        const lagSway = Math.sin(phase - 0.75);
        upperGroup.position.x = lagSway * 0.09 * energy;
        upperGroup.position.y = 0.42 + bounce * 0.07 * energy;
        upperGroup.rotation.z = lagSway * 0.22 * energy;
        upperGroup.rotation.x = 0.18 + Math.sin(phase * 2 - 0.5) * 0.08 * energy;

        playerRig.bean.position.y = 1.06 + bounce * 0.05 * energy;
    }

    function updateShortPedalLegs() {
        if (!playerRig || !playerRig.bikeLegL) return;
        const { hipL, hipR } = playerRig.bean.userData;
        if (!hipL || !hipR) return;

        const connectLeg = (legMesh, hipObj, shoeObj) => {
            hipObj.getWorldPosition(_vShoulder);
            shoeObj.getWorldPosition(_vGrip);
            playerRig.tiltGroup.worldToLocal(_vShoulder);
            playerRig.tiltGroup.worldToLocal(_vGrip);
            _vDir.copy(_vGrip).sub(_vShoulder);
            const len = _vDir.length();
            legMesh.position.copy(_vShoulder).add(_vGrip).multiplyScalar(0.5);
            legMesh.scale.set(1, Math.max(0.05, len), 1);
            if (len > 0.001) legMesh.quaternion.setFromUnitVectors(_vUp, _vDir.normalize());
        };
        connectLeg(playerRig.bikeLegL, hipL, playerRig.shoeOnPedalL);
        connectLeg(playerRig.bikeLegR, hipR, playerRig.shoeOnPedalR);
    }

    function updateLongArms(dt, timeSec, wavingCelebration = false) {
        if (!playerRig || !playerRig.longArmL) return;
        const { shoulderL, shoulderR } = playerRig.bean.userData;
        playerRig.tiltGroup.updateMatrixWorld(true);

        const targetSagY = -0.62 - Math.max(-1.1, Math.min(1.1, player.vy * 0.08));
        const targetSwayX = -player.latVel * 0.048;
        armSpring.sagVel += ((targetSagY - armSpring.sagY) * 65 - armSpring.sagVel * 5.5) * dt;
        armSpring.sagY += armSpring.sagVel * dt;
        armSpring.swayVel += ((targetSwayX - armSpring.swayX) * 65 - armSpring.swayVel * 5.5) * dt;
        armSpring.swayX += armSpring.swayVel * dt;

        playerRig.handL.visible = !wavingCelebration;
        playerRig.handR.visible = !wavingCelebration;

        const drawFloppyArm = (armGroup, shoulderObj, handObj, sideSign) => {
            shoulderObj.getWorldPosition(_vShoulder);
            playerRig.tiltGroup.worldToLocal(_vShoulder);
            _p0.copy(_vShoulder);

            if (wavingCelebration) {
                const wave = Math.sin(timeSec * 12 + sideSign * 1.4);
                _p3.set(sideSign * (0.95 + wave * 0.45), 2.75 + Math.cos(timeSec * 10) * 0.35, -0.55);
                _p1.set(sideSign * (0.85 - wave * 0.35), 1.35, -0.95);
                _p2.set(sideSign * (0.55 + wave * 0.65), 2.25, -0.75);
            } else {
                handObj.getWorldPosition(_vGrip);
                playerRig.tiltGroup.worldToLocal(_vGrip);
                _p3.copy(_vGrip);

                const speedFactor = Math.min(1.6, 0.7 + player.speed / 22);
                const phase = raceState === 'racing' ? player.pedalPhase : timeSec * 6.0;
                const flop1 = Math.sin(phase * 1.1 + sideSign * 1.2) * 0.28 * speedFactor;
                const flop2 = Math.cos(phase * 1.3 - sideSign * 0.9) * 0.26 * speedFactor;

                _p1.set(
                    THREE.MathUtils.lerp(_p0.x, _p3.x, 0.32) + sideSign * (0.52 + Math.abs(flop1) * 0.5) + armSpring.swayX,
                    THREE.MathUtils.lerp(_p0.y, _p3.y, 0.32) + armSpring.sagY + flop1 * 0.7,
                    THREE.MathUtils.lerp(_p0.z, _p3.z, 0.32)
                );
                _p2.set(
                    THREE.MathUtils.lerp(_p0.x, _p3.x, 0.68) + sideSign * (0.38 + flop2 * 0.65) + armSpring.swayX * 1.25,
                    THREE.MathUtils.lerp(_p0.y, _p3.y, 0.68) + 0.36 - armSpring.sagY * 0.35 + flop2 * 0.85,
                    THREE.MathUtils.lerp(_p0.z, _p3.z, 0.68)
                );
            }

            const { segs, joints, segCount } = armGroup.userData;
            evalCubicBezier(_ptA, _p0, _p1, _p2, _p3, 0);
            for (let i = 0; i < segCount; i++) {
                evalCubicBezier(_ptB, _p0, _p1, _p2, _p3, (i + 1) / segCount);
                _vDir.copy(_ptB).sub(_ptA);
                const segLen = _vDir.length();
                const seg = segs[i];
                seg.position.copy(_ptA).add(_ptB).multiplyScalar(0.5);
                seg.scale.set(1, Math.max(0.001, segLen), 1);
                if (segLen > 0.0001) seg.quaternion.setFromUnitVectors(_vUp, _vDir.normalize());
                if (i < segCount - 1) joints[i].position.copy(_ptB);
                _ptA.copy(_ptB);
            }
        };

        drawFloppyArm(playerRig.longArmL, shoulderL, playerRig.handL, -1);
        drawFloppyArm(playerRig.longArmR, shoulderR, playerRig.handR, 1);
        updateShortPedalLegs();
    }

    // ==================== PARTICLES, HUD & AUDIO HELPERS ====================
    function spawnBurst(x, y, z, color, count = 10, speed = 7) {
        for (let i = 0; i < count; i++) {
            const m = new THREE.Mesh(
                new THREE.SphereGeometry(0.18 + Math.random() * 0.14, 6, 6),
                new THREE.MeshBasicMaterial({ color })
            );
            m.position.set(x, y, z);
            particleGroup.add(m);
            activeParticles.push({
                mesh: m,
                vx: (Math.random() - 0.5) * speed * 2,
                vy: 2 + Math.random() * speed,
                vz: (Math.random() - 0.5) * speed * 2,
                life: 0.45 + Math.random() * 0.35,
                maxLife: 0.8
            });
        }
    }

    function updateParticles(dt) {
        for (let i = activeParticles.length - 1; i >= 0; i--) {
            const p = activeParticles[i];
            p.life -= dt;
            if (p.life <= 0) {
                particleGroup.remove(p.mesh);
                activeParticles.splice(i, 1);
                continue;
            }
            p.vy -= 18 * dt;
            p.mesh.position.x += p.vx * dt;
            p.mesh.position.y += p.vy * dt;
            p.mesh.position.z += p.vz * dt;
            const s = Math.max(0.05, p.life / p.maxLife);
            p.mesh.scale.setScalar(s);
        }
    }

    function updateHUD() {
        const place = getPlayerPlace();
        hudPlaceNum.textContent = `${place}.`;
        placeBadge.className = 'kart-place-badge' + (place === 2 ? ' place-2' : (place === 3 ? ' place-3' : (place >= 4 ? ' place-back' : '')));
        hudLapVal.textContent = `${Math.min(TOTAL_LAPS, player.lap)} / ${TOTAL_LAPS}`;
        hudTimeVal.textContent = formatTime(raceElapsed);
        hudSpeedVal.textContent = String(Math.max(0, Math.round(player.speed * 3.1)));
    }

    function updateItemSlotUI() {
        itemSlotBtn.classList.remove('empty', 'ready', 'rolling');
        if (player.item) {
            const info = ITEMS[player.item];
            itemSlotBtn.classList.add('ready');
            itemSlotIcon.textContent = info.icon;
            itemSlotLabel.textContent = info.label;
        } else {
            itemSlotBtn.classList.add('empty');
            itemSlotIcon.textContent = '?';
            itemSlotLabel.textContent = 'ITEM';
        }
    }

    function showComboToast(text, color = '#ffe047') {
        if (!hudCombo) return;
        hudCombo.textContent = text;
        hudCombo.style.background = color;
        hudCombo.classList.remove('hidden');
        comboTimer = 1.6;
    }

    function showBanner(title, sub, color = '#ffe047', durationMs = 1800) {
        if (bannerTimer) clearTimeout(bannerTimer);
        bannerTitle.textContent = title;
        bannerTitle.style.color = color;
        bannerSub.textContent = sub;
        bannerBox.classList.remove('hidden');
        if (durationMs > 0) {
            bannerTimer = setTimeout(() => bannerBox.classList.add('hidden'), durationMs);
        }
    }

    function retriggerCountdownPop() {
        countdownText.style.animation = 'none';
        void countdownText.offsetWidth;
        countdownText.style.animation = '';
    }

    function playBeep(freq = 520, dur = 0.12) {
        if (typeof audioCtx === 'undefined' || !audioCtx || audioCtx.state !== 'running') return;
        try {
            const now = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.11, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now + dur + 0.01);
        } catch (e) {}
    }

    function applyHeadlightVisual() {
        if (!playerRig) return;
        playerRig.headlightBeam.visible = isHeadlightOn;
        playerRig.spotLight.intensity = isHeadlightOn ? 3.5 : 0;
        playerRig.lampLens.material.emissiveIntensity = isHeadlightOn ? 1.0 : 0.1;
        if (headlightBtn) headlightBtn.textContent = `Licht: ${isHeadlightOn ? 'AN' : 'AUS'}`;
    }

    function circularDist(s1, s2, len) {
        let d = Math.abs(s1 - s2);
        if (d > len * 0.5) d = len - d;
        return d;
    }

    function formatTime(sec) {
        const mins = Math.floor(sec / 60);
        const rem = sec % 60;
        const s = Math.floor(rem);
        const tenths = Math.floor((rem - s) * 10);
        return `${String(mins).padStart(2, '0')}:${String(s).padStart(2, '0')}.${tenths}`;
    }

    // ==================== FIREBASE HIGHSCORES ====================
    function loadHighscores() {
        if (!db || !fullHighscoreList) return;
        db.collection('highscores')
            .where('mode', '==', '3D-Kart')
            .orderBy('score', 'desc')
            .limit(20)
            .get()
            .then((snap) => renderHighscoreList(snap))
            .catch(() => {
                // Fallback if composite index doesn't exist yet: fetch top 50 & filter client-side
                db.collection('highscores')
                    .orderBy('score', 'desc')
                    .limit(50)
                    .get()
                    .then((snap) => renderHighscoreList(snap, true))
                    .catch(() => {
                        fullHighscoreList.innerHTML = '<li>Noch keine Bohnen-Kart Zeiten gespeichert!</li>';
                    });
            });
    }

    function renderHighscoreList(snap, filterClient = false) {
        fullHighscoreList.innerHTML = '';
        const rows = [];
        snap.forEach((doc) => {
            const d = doc.data();
            if (!filterClient || d.mode === '3D-Kart') rows.push(d);
        });
        if (rows.length === 0) {
            fullHighscoreList.innerHTML = '<li>Sei der Erste auf dem Bohnen-Kart Podium! 🏁</li>';
            return;
        }
        rows.slice(0, 20).forEach((d, idx) => {
            const li = document.createElement('li');
            const trackLabel = d.trackName ? ` (${d.trackName})` : '';
            li.innerHTML = `<span><b>#${idx + 1}</b> ${escapeHtml(d.name || 'Bohne')}${escapeHtml(trackLabel)}</span><strong>${d.score} Pkt</strong>`;
            fullHighscoreList.appendChild(li);
        });
    }

    function saveKartHighscore() {
        if (!db || scoreSaved) return;
        const name = (kartPlayerName.value || '').trim() || 'Renn-Bohne';
        scoreSaved = true;
        btnSaveKartScore.disabled = true;
        btnSaveKartScore.textContent = '✅ Gespeichert!';

        db.collection('highscores').add({
            name,
            score: finalScore,
            mode: '3D-Kart',
            trackNum: currentTrackNum,
            trackName: trackData.config.name,
            timeSec: Number(raceElapsed.toFixed(2)),
            date: firebase.firestore.FieldValue.serverTimestamp()
        }).then(() => loadHighscores()).catch(() => {
            scoreSaved = false;
            btnSaveKartScore.disabled = false;
            btnSaveKartScore.textContent = '💾 Speichern';
        });
    }

    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    // ==================== INPUT & UI EVENTS ====================
    function bindEvents() {
        btnStartGame.addEventListener('click', () => startRace(parseInt(startTrackSelect.value, 10) || 1));

        startTrackSelect.addEventListener('change', () => {
            const n = parseInt(startTrackSelect.value, 10) || 1;
            loadTrack(n);
        });

        btnToggleMusic.addEventListener('click', () => {
            if (typeof initAudio === 'function') initAudio();
            if (!isMenuMusicPlaying) {
                if (typeof playMenuMusic === 'function') playMenuMusic();
                isMenuMusicPlaying = true;
                btnToggleMusic.textContent = '🎵 Menü-Musik: AN';
            } else {
                if (typeof stopMenuMusic === 'function') stopMenuMusic();
                isMenuMusicPlaying = false;
                btnToggleMusic.textContent = '🎵 Menü-Musik: AUS';
            }
        });

        if (musicHudBtn) {
            musicHudBtn.addEventListener('click', toggleRaceMusic);
        }

        btnShowHighscores.addEventListener('click', () => {
            loadHighscores();
            highscorePopup.classList.remove('hidden');
        });
        closeHighscoreBtn.addEventListener('click', () => highscorePopup.classList.add('hidden'));

        itemSlotBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            useActiveItem();
        });

        cameraBtn.addEventListener('click', () => {
            cameraModeIdx = (cameraModeIdx + 1) % CAMERA_MODES.length;
            showComboToast(`📷 Kamera: ${CAMERA_MODES[cameraModeIdx].name}`, '#38bdf8');
        });

        pauseBtn.addEventListener('click', () => setPaused(!isPaused));
        pauseResumeBtn.addEventListener('click', () => setPaused(false));
        pauseRestartBtn.addEventListener('click', () => startRace(currentTrackNum));
        pauseQuitBtn.addEventListener('click', () => returnToMenu());

        headlightBtn.addEventListener('click', () => {
            isHeadlightOn = !isHeadlightOn;
            applyHeadlightVisual();
        });

        fullscreenBtn.addEventListener('click', () => {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen?.().catch(() => {});
            } else {
                document.exitFullscreen?.().catch(() => {});
            }
        });

        btnSaveKartScore.addEventListener('click', saveKartHighscore);
        finishNextBtn.addEventListener('click', () => {
            const next = currentTrackNum < MAX_TRACK ? currentTrackNum + 1 : 1;
            startRace(next);
        });
        finishRetryBtn.addEventListener('click', () => startRace(currentTrackNum));
        finishMenuBtn.addEventListener('click', () => returnToMenu());

        // Keyboard controls
        window.addEventListener('keydown', (e) => {
            if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
            const code = e.code;

            if (code === 'ArrowLeft' || code === 'KeyA') keys.left = true;
            if (code === 'ArrowRight' || code === 'KeyD') keys.right = true;
            if (code === 'ArrowUp' || code === 'KeyW') keys.up = true;
            if (code === 'ArrowDown' || code === 'KeyS') keys.down = true;
            if (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') {
                e.preventDefault();
                keys.drift = true;
            }
            if (code === 'KeyE' || code === 'Enter') {
                if (raceState === 'racing') {
                    e.preventDefault();
                    useActiveItem();
                }
            }
            if (code === 'KeyC') {
                cameraModeIdx = (cameraModeIdx + 1) % CAMERA_MODES.length;
                showComboToast(`📷 Kamera: ${CAMERA_MODES[cameraModeIdx].name}`, '#38bdf8');
            }
            if (code === 'KeyL') {
                isHeadlightOn = !isHeadlightOn;
                applyHeadlightVisual();
            }
            if (code === 'KeyM') {
                toggleRaceMusic();
            }
            if (code === 'Escape' || code === 'KeyP') {
                if (isRunning && raceState !== 'finished') setPaused(!isPaused);
            }
            // Quick-switch tracks 1..9 and 0 (= Track 10)
            if (code.startsWith('Digit') && !e.repeat) {
                const digit = parseInt(code.replace('Digit', ''), 10);
                const targetTrack = digit === 0 ? 10 : digit;
                if (targetTrack >= 1 && targetTrack <= MAX_TRACK) {
                    if (isRunning) startRace(targetTrack);
                    else loadTrack(targetTrack);
                }
            }
        });

        window.addEventListener('keyup', (e) => {
            const code = e.code;
            if (code === 'ArrowLeft' || code === 'KeyA') keys.left = false;
            if (code === 'ArrowRight' || code === 'KeyD') keys.right = false;
            if (code === 'ArrowUp' || code === 'KeyW') keys.up = false;
            if (code === 'ArrowDown' || code === 'KeyS') keys.down = false;
            if (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') keys.drift = false;
        });

        // Direct-Screen Touch Steering + Dedicated DRIFT & ITEM Touch Buttons
        if (touchDriftBtn) {
            touchDriftBtn.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); touchState.drift = true; }, { passive: false });
            touchDriftBtn.addEventListener('touchend', (e) => { e.preventDefault(); e.stopPropagation(); touchState.drift = false; }, { passive: false });
            touchDriftBtn.addEventListener('touchcancel', () => { touchState.drift = false; });
        }
        if (touchItemBtn) {
            touchItemBtn.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); useActiveItem(); }, { passive: false });
        }

        function recomputeTouchSteer() {
            let l = false, r = false;
            const halfW = window.innerWidth * 0.5;
            activeTouches.forEach((x) => {
                if (x < halfW) l = true;
                else r = true;
            });
            touchState.left = l;
            touchState.right = r;
        }

        viewport.addEventListener('touchstart', (e) => {
            if (!isRunning || isPaused) return;
            isTouchDevice = true;
            if (touchControls) touchControls.classList.remove('hidden');
            for (let i = 0; i < e.changedTouches.length; i++) {
                const t = e.changedTouches[i];
                activeTouches.set(t.identifier, t.clientX);
            }
            recomputeTouchSteer();
        }, { passive: true });

        viewport.addEventListener('touchmove', (e) => {
            if (!isRunning || isPaused) return;
            for (let i = 0; i < e.changedTouches.length; i++) {
                const t = e.changedTouches[i];
                if (activeTouches.has(t.identifier)) activeTouches.set(t.identifier, t.clientX);
            }
            recomputeTouchSteer();
        }, { passive: true });

        const clearEndedTouches = (e) => {
            for (let i = 0; i < e.changedTouches.length; i++) {
                activeTouches.delete(e.changedTouches[i].identifier);
            }
            recomputeTouchSteer();
        };
        viewport.addEventListener('touchend', clearEndedTouches, { passive: true });
        viewport.addEventListener('touchcancel', clearEndedTouches, { passive: true });
    }

    // Boot once DOM is ready
    window.addEventListener('DOMContentLoaded', init);

    return {
        startRace,
        loadTrack,
        useActiveItem,
        getState: () => ({
            raceState,
            currentTrackNum,
            trackName: trackData ? trackData.config.name : '',
            place: getPlayerPlace(),
            lap: player.lap,
            speedKmh: Math.round(player.speed * 3.1),
            item: player.item,
            rivalsCount: rivals.length
        })
    };
})();
