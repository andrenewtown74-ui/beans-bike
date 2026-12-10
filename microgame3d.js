// ============================================================================
// BOHNEN-BIKE: MINI-WELT 3D — FLY-BRAIN SLOMO, PRECOGNITION, UNDER-CAR TUNNELS
// & SCHLAPPER-ARM SNAP-DODGE (NEW MAIN GAME — ALL 10 GIANT WORLDS!)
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

const MicroGame3D = (() => {
    const MAX_LEVEL = 10;
    const START_LIVES = 5;

    // --- DOM ELEMENTS ---
    const viewport = document.getElementById('viewport-3d');
    const flyOverlay = document.getElementById('fly-vision-overlay');
    const uiLayer = document.getElementById('ui-layer');
    const hud = document.getElementById('hud');

    const hudScoreVal = document.getElementById('hud-score-val');
    const hudLevelVal = document.getElementById('hud-level-val');
    const hudLivesVal = document.getElementById('hud-lives-val');
    const hudSpeedVal = document.getElementById('hud-speed-val');
    const hudTimeScaleVal = document.getElementById('hud-timescale-val');
    const hudProgressFill = document.getElementById('hud-progress-fill');
    const hudProgressBean = document.getElementById('hud-progress-bean');
    const hudCombo = document.getElementById('hud-combo');

    const focusFill = document.getElementById('focus-bar-fill');
    const focusLabel = document.getElementById('focus-bar-label');
    const armDodgeHud = document.getElementById('arm-dodge-hud');
    const armLeftBadge = document.getElementById('arm-left-badge');
    const armRightBadge = document.getElementById('arm-right-badge');

    const bannerBox = document.getElementById('banner-box');
    const bannerTitle = document.getElementById('banner-title');
    const bannerSub = document.getElementById('banner-sub');

    const btnStartGame = document.getElementById('btn-start-game');
    const btnToggleMusic = document.getElementById('btn-toggle-music');
    const btnShowHighscores = document.getElementById('btn-show-highscores');
    const startLevelSelect = document.getElementById('start-level-select');

    const musicHudBtn = document.getElementById('music-hud-btn');
    const cameraBtn = document.getElementById('camera-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const headlightBtn = document.getElementById('headlight-btn');
    const fullscreenBtn = document.getElementById('fullscreen-btn');

    const pausePopup = document.getElementById('pause-popup');
    const pauseResumeBtn = document.getElementById('pause-resume-btn');
    const pauseRestartBtn = document.getElementById('pause-restart-btn');
    const pauseQuitBtn = document.getElementById('pause-quit-btn');

    const highscorePopup = document.getElementById('highscore-popup');
    const fullHighscoreList = document.getElementById('full-highscore-list');
    const closeHighscoreBtn = document.getElementById('close-highscore-btn');

    const namePopup = document.getElementById('name-popup');
    const finalScoreSpan = document.getElementById('final-score-span');
    const playerNameInput = document.getElementById('player-name-input');
    const submitScoreBtn = document.getElementById('submit-score-btn');
    const playAgainBtn = document.getElementById('play-again-btn');

    const touchBar = document.getElementById('micro-touch-bar');
    const touchArmLeftBtn = document.getElementById('touch-arm-left');
    const touchArmRightBtn = document.getElementById('touch-arm-right');
    const touchClimbBtn = document.getElementById('touch-climb-btn');
    const touchReflexBtn = document.getElementById('touch-reflex-btn');

    // --- GAME & WORLD STATE ---
    let currentLevel = 1;
    let worldConfig = null;
    let playerRig = null;
    let whipArmGroup = null; // 3D stretchy Schlapper-Arm Whip for Snap-Dodges!
    let climbArmL = null;    // 3D Hand-over-Hand Upward Climb Arms!
    let climbArmR = null;
    let entityGroup = null;
    let particleGroup = null;

    let isRunning = false;
    let isPaused = false;
    let isGameOver = false;
    let isLevelComplete = false;
    let score = 0;
    let lives = START_LIVES;
    let underStreak = 0;
    let isMusicEnabled = true;
    let isMenuMusicPlaying = false;
    let isHeadlightOn = false;
    let scoreSubmitted = false;
    let isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

    let comboTimer = 0;
    let bannerTimer = null;
    let camShake = 0;
    let nextVehicleSpawnZ = 80;
    let nextHazardSpawnZ = 55;
    let nextBubbleSpawnZ = 45;

    // --- FLY-BRAIN SLOMO ENGINE ---
    const flyBrain = {
        focus: 100,             // 0..100 Fly-Brain Focus meter
        hyperActive: false,     // Manual Shift/F Hyper-Slomo
        autoSenseTimer: 0,      // Automatic last-millisecond Fly-Sense trigger!
        autoSenseCooldown: 0,
        worldTimeScale: 0.36,   // Giant world is ALWAYS in eerie Fly-Slomo (0.36x), drops to 0.13x in Hyper!
        worldTimeSec: 0
    };

    // --- 4 CAMERA MODES (Default = Dramatic Low Micro-Angle looking UP at Giant Cars!) ---
    const CAMERA_MODES = [
        { name: 'Ameisen-Sicht', back: 7.8, up: 2.85, side: 0.0, lookY: 2.05, fov: 68 },
        { name: 'Verfolger', back: 9.6, up: 4.3, side: 0.0, lookY: 1.8, fov: 64 },
        { name: 'Schräg-Seite', back: 7.4, up: 3.8, side: 4.5, lookY: 1.9, fov: 62 },
        { name: 'Action-Nah', back: 5.8, up: 2.1, side: 0.0, lookY: 1.9, fov: 74 }
    ];
    let cameraModeIdx = 0;

    // --- PLAYER TINY-BIKE STATE ---
    const player = {
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        speed: 22,
        onGround: true,
        lean: 0,
        pitch: 0,
        pedalPhase: 0,
        invulnTimer: 0,
        underCarActive: false,
        // Schlapper-Arm Snap-Dodge & Upward Hand-over-Hand Climb state!
        armDashDir: 0,          // +1 = left (+X), -1 = right (-X)
        armDashTimer: 0,
        armDashCooldown: 0,
        armAnchorWorld: new THREE.Vector3(),
        isClimbing: false,
        climbPhase: 0,
        climbSoundTimer: 0,
        onRoofCar: null,
        climbAnchorL: new THREE.Vector3(),
        climbAnchorR: new THREE.Vector3()
    };

    let activeVehicles = [];
    let activeHazards = [];
    let activeBubbles = [];
    let activeParticles = [];

    // --- INPUT STATE ---
    const keys = {
        left: false,
        right: false,
        up: false,
        down: false,
        reflex: false,
        climb: false
    };
    const touchState = {
        left: false,
        right: false,
        reflex: false,
        climb: false
    };
    const activeTouches = new Map();
    let lastTapLeftMs = 0;
    let lastTapRightMs = 0;

    // Scratch vectors for floppy arms & short legs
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
    const armSpring = { sagY: -0.55, sagVel: 0, swayX: 0, swayVel: 0 };

    // ==================== INITIALIZATION ====================
    function init() {
        Engine3D.init(viewport);
        const scene = Engine3D.getScene();

        entityGroup = new THREE.Group();
        particleGroup = new THREE.Group();
        scene.add(entityGroup);
        scene.add(particleGroup);

        // Reuse our iconic Bohnen-Bike + Bean + Wiggly Popo + Colorful Backpack + Floppy Arms!
        playerRig = Models3D.createPlayerRig();
        scene.add(playerRig.root);

        // Build Stretchy 3D Schlapper-Arm Whip for Lightning Sideways Snap-Dodge!
        whipArmGroup = new THREE.Group();
        const whipCord = new THREE.Mesh(
            new THREE.CylinderGeometry(0.085, 0.085, 1.0, 8),
            new THREE.MeshBasicMaterial({ color: 0x0b0f19 })
        );
        whipCord.name = 'cord';
        const whipGlow = new THREE.Mesh(
            new THREE.CylinderGeometry(0.16, 0.16, 1.0, 8),
            new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.55 })
        );
        whipGlow.name = 'glow';
        const whipGlove = new THREE.Mesh(
            new THREE.SphereGeometry(0.38, 10, 10),
            Engine3D.toonMaterial('#ffffff')
        );
        Engine3D.addOutline(whipGlove, 1.16);
        whipGlove.name = 'glove';
        whipArmGroup.add(whipCord, whipGlow, whipGlove);
        whipArmGroup.visible = false;
        scene.add(whipArmGroup);

        // Build TWO Upward Hand-over-Hand Climb Arms ("Nach oben hangeln!")
        const makeClimbArm = () => {
            const g = new THREE.Group();
            const cord = new THREE.Mesh(
                new THREE.CylinderGeometry(0.075, 0.075, 1.0, 8),
                new THREE.MeshBasicMaterial({ color: 0x0b0f19 })
            );
            cord.name = 'cord';
            const glove = new THREE.Mesh(
                new THREE.SphereGeometry(0.32, 10, 10),
                Engine3D.toonMaterial('#ffffff')
            );
            Engine3D.addOutline(glove, 1.16);
            glove.name = 'glove';
            const ring = new THREE.Mesh(
                new THREE.TorusGeometry(0.45, 0.08, 8, 16),
                new THREE.MeshBasicMaterial({ color: 0xfacc15 })
            );
            ring.rotation.x = Math.PI / 2;
            ring.name = 'ring';
            g.add(cord, glove, ring);
            g.visible = false;
            return g;
        };
        climbArmL = makeClimbArm();
        climbArmR = makeClimbArm();
        scene.add(climbArmL, climbArmR);

        bindEvents();
        loadWorld(1, false);
        loadHighscores();

        let lastTime = performance.now();
        function loop(now) {
            requestAnimationFrame(loop);
            const rawDt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;
            const timeSec = now * 0.001;

            if (!isPaused) {
                if (isRunning) {
                    updateGameplay(rawDt, timeSec);
                } else {
                    updateMenuPreview(rawDt, timeSec);
                }
                Engine3D.updateSkyFollowPos(player.x * 0.3, player.z, rawDt);
                // Weather also moves in eerie Fly-Brain Slomo!
                Engine3D.updateWeatherPos(player.x * 0.3, player.z, rawDt * flyBrain.worldTimeScale, flyBrain.worldTimeSec);
                updateCamera(rawDt, timeSec);
            }
            Engine3D.render();
        }
        requestAnimationFrame(loop);
    }

    // ==================== WORLD LOADING ====================
    function loadWorld(levelNum, playMusicNow = false) {
        currentLevel = Math.max(1, Math.min(MAX_LEVEL, parseInt(levelNum, 10) || 1));
        if (startLevelSelect) startLevelSelect.value = String(currentLevel);

        clearEntities();
        worldConfig = Micro3D.buildWorld(currentLevel);

        isHeadlightOn = !!(worldConfig.theme && worldConfig.theme.headlightOn);
        applyHeadlightVisual();

        // Reset tiny Bean at start of the Giant Boulevard
        player.x = 0;
        player.y = 0;
        player.z = 0;
        player.vx = 0;
        player.vy = 0;
        player.speed = 23;
        player.onGround = true;
        player.lean = 0;
        player.pitch = 0;
        player.invulnTimer = 0;
        player.underCarActive = false;
        player.armDashDir = 0;
        player.armDashTimer = 0;
        player.armDashCooldown = 0;
        player.isClimbing = false;
        player.climbPhase = 0;
        player.onRoofCar = null;
        whipArmGroup.visible = false;
        if (climbArmL) climbArmL.visible = false;
        if (climbArmR) climbArmR.visible = false;

        flyBrain.focus = 100;
        flyBrain.hyperActive = false;
        flyBrain.autoSenseTimer = 0;
        flyBrain.autoSenseCooldown = 0;
        flyBrain.worldTimeScale = 0.36;
        if (flyOverlay) flyOverlay.classList.add('hidden');

        nextVehicleSpawnZ = 245;
        nextHazardSpawnZ = 58;
        nextBubbleSpawnZ = 40;
        isLevelComplete = false;

        // Pre-spawn 3 well-spaced giant vehicles in distinct lanes so they never overlap on start!
        spawnGiantVehicleAt(72, 0, true);
        spawnGiantVehicleAt(135, -8.6, false);
        spawnGiantVehicleAt(195, 8.6, true);

        playerRig.root.position.set(0, 0, 0);
        playerRig.tiltGroup.rotation.set(0, 0, 0);

        if (playMusicNow) {
            playWorldMusic();
        }
        updateHUD();
    }

    function clearEntities() {
        while (entityGroup.children.length > 0) entityGroup.remove(entityGroup.children[0]);
        while (particleGroup.children.length > 0) particleGroup.remove(particleGroup.children[0]);
        activeVehicles = [];
        activeHazards = [];
        activeBubbles = [];
        activeParticles = [];
    }

    // ==================== GAME FLOW ====================
    function startNewGame(overrideLevel) {
        if (typeof initAudio === 'function') initAudio();
        if (typeof stopMenuMusic === 'function') stopMenuMusic();
        isMenuMusicPlaying = false;
        if (btnToggleMusic) btnToggleMusic.textContent = '🎵 Menü-Musik: AUS';

        const lvl = overrideLevel || parseInt(startLevelSelect ? startLevelSelect.value : '1', 10) || 1;
        score = 0;
        lives = START_LIVES;
        underStreak = 0;
        scoreSubmitted = false;
        isGameOver = false;
        isPaused = false;
        isRunning = true;

        uiLayer.classList.add('hidden');
        pausePopup.classList.add('hidden');
        highscorePopup.classList.add('hidden');
        namePopup.classList.add('hidden');
        hud.classList.remove('hidden');
        if (armDodgeHud) armDodgeHud.classList.remove('hidden');
        if (isTouchDevice && touchBar) touchBar.classList.remove('hidden');

        loadWorld(lvl, true);
        showBanner(`🪰 WELT ${currentLevel}: ${worldConfig.name.toUpperCase()}`, 'Fahr UNTER Riesen-Autos durch · Q/E: Arm-Ausweichen!', '#22d3ee', 2500);
    }

    function returnToMenu() {
        isRunning = false;
        isPaused = false;
        isGameOver = false;
        if (typeof stopMusic === 'function') stopMusic();
        if (typeof bgMusic !== 'undefined' && bgMusic) bgMusic.playbackRate = 1.0;

        hud.classList.add('hidden');
        if (armDodgeHud) armDodgeHud.classList.add('hidden');
        if (touchBar) touchBar.classList.add('hidden');
        if (flyOverlay) flyOverlay.classList.add('hidden');
        pausePopup.classList.add('hidden');
        namePopup.classList.add('hidden');
        bannerBox.classList.add('hidden');
        uiLayer.classList.remove('hidden');

        loadWorld(currentLevel, false);
    }

    function setPaused(paused) {
        if (!isRunning || isGameOver) return;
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

    function playWorldMusic() {
        if (!worldConfig || typeof bgMusic === 'undefined') return;
        const primary = worldConfig.music;
        const fallback = worldConfig.fallbackMusic || 'Overtime_Rush.mp3';
        if (!primary) return;

        bgMusic.onerror = () => {
            if (fallback && !bgMusic.src.endsWith(fallback)) {
                bgMusic.onerror = null;
                bgMusic.src = fallback;
                if (isMusicEnabled && isRunning && !isPaused) bgMusic.play().catch(() => {});
            }
        };

        if (!bgMusic.src || !bgMusic.src.endsWith(primary)) {
            bgMusic.src = primary;
            bgMusic.currentTime = 0;
        }
        bgMusic.playbackRate = 1.0;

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
        if (isMusicEnabled && isRunning && !isPaused) playWorldMusic();
        else if (typeof stopMusic === 'function') stopMusic();
    }

    // ==================== SCHLAPPER-ARM SNAP-DODGE ====================
    // dir = +1 (LEFT, +X in camera view) or -1 (RIGHT, -X in camera view)
    function triggerArmDodge(dir) {
        if (!isRunning || isPaused || isGameOver || player.armDashCooldown > 0) return;

        player.armDashDir = dir;
        player.armDashTimer = 0.16;      // Ultra-snappy 0.16s whip-dash!
        player.armDashCooldown = 0.34;   // Fast recharge so chaining dodges feels heroic!

        // Anchor the giant stretchy rubber arm 8.5m outward in the dodge direction!
        const anchorX = Math.max(-Micro3D.HALF_ROAD - 1.5, Math.min(Micro3D.HALF_ROAD + 1.5, player.x + dir * 8.5));
        player.armAnchorWorld.set(anchorX, 1.35, player.z + 3.8);
        whipArmGroup.visible = true;

        // Play elastic rubber TWANG sound!
        playArmTwang(dir);
        spawnBurst(player.x, player.y + 0.9, player.z, 0x22d3ee, 10, 9);

        // Check if we just dodged OUT of imminent danger -> ARM-REFLEX BONUS!
        if (isPlayerInImmediateDanger()) {
            score += 150;
            flyBrain.focus = Math.min(100, flyBrain.focus + 28);
            showComboToast('💪 ARM-REFLEX! +150', '#22d3ee');
        }
    }

    function isPlayerInImmediateDanger() {
        // Check if aligned with a giant vehicle's wheel or a falling hazard ring!
        for (let i = 0; i < activeVehicles.length; i++) {
            const v = activeVehicles[i];
            const dz = v.z - player.z;
            if (dz > -v.length * 0.5 && dz < v.length * 0.5 + 16) {
                const relX = Math.abs(player.x - v.x);
                if (Math.abs(relX - v.wheelX) < v.wheelHalfW + 1.4) return true;
            }
        }
        for (let i = 0; i < activeHazards.length; i++) {
            const h = activeHazards[i];
            if (!h.hit && Math.hypot(player.x - h.x, player.z - h.z) < h.radius + 2.6) return true;
        }
        return false;
    }

    // ==================== MAIN GAMEPLAY LOOP ====================
    function updateGameplay(rawDt, timeSec) {
        if (comboTimer > 0) {
            comboTimer -= rawDt;
            if (comboTimer <= 0 && hudCombo) hudCombo.classList.add('hidden');
        }
        if (camShake > 0) camShake = Math.max(0, camShake - rawDt * 2.5);
        if (player.invulnTimer > 0) player.invulnTimer -= rawDt;
        if (player.armDashCooldown > 0) player.armDashCooldown -= rawDt;

        // 1) --- FLY-BRAIN SLOMO CALCULATION ---
        if (flyBrain.autoSenseCooldown > 0) flyBrain.autoSenseCooldown -= rawDt;
        if (flyBrain.autoSenseTimer > 0) flyBrain.autoSenseTimer -= rawDt;

        const wantsHyper = (keys.reflex || touchState.reflex) && flyBrain.focus > 3;
        flyBrain.hyperActive = wantsHyper;

        if (flyBrain.hyperActive) {
            flyBrain.focus = Math.max(0, flyBrain.focus - rawDt * 34);
        } else {
            flyBrain.focus = Math.min(100, flyBrain.focus + rawDt * 9.5);
        }

        const targetWorldScale = flyBrain.hyperActive
            ? 0.13
            : (flyBrain.autoSenseTimer > 0 ? 0.17 : 0.36);
        flyBrain.worldTimeScale += (targetWorldScale - flyBrain.worldTimeScale) * Math.min(1, rawDt * 12);
        const worldDt = rawDt * flyBrain.worldTimeScale;
        flyBrain.worldTimeSec += worldDt;

        // Subtle Fly-Vision HUD Glow & Audio Time-Warp Pitch!
        const hyperVisual = flyBrain.hyperActive || flyBrain.autoSenseTimer > 0;
        if (flyOverlay) flyOverlay.classList.toggle('hidden', !hyperVisual);
        if (typeof bgMusic !== 'undefined' && bgMusic && !bgMusic.paused) {
            const targetRate = hyperVisual ? 0.78 : 1.0;
            bgMusic.playbackRate += (targetRate - bgMusic.playbackRate) * Math.min(1, rawDt * 8);
        }

        // 2) --- TINY BEAN REALTIME PHYSICS (ALWAYS FAST 1.0x!) ---
        const steerIn = (keys.left || touchState.left ? 1 : 0) - (keys.right || touchState.right ? 1 : 0);
        const targetSpeed = keys.up ? 34 : (keys.down ? 13 : 24.5);
        player.speed += (targetSpeed - player.speed) * Math.min(1, rawDt * 6);
        player.z += player.speed * rawDt;

        // Lateral motion: Lightning Schlapper-Arm Whip-Dash OR nimble micro-steering!
        if (player.armDashTimer > 0) {
            player.armDashTimer -= rawDt;
            player.vx = player.armDashDir * 35.0; // Blazing 5.6m snap sideways!
            player.x += player.vx * rawDt;
            if (player.armDashTimer <= 0) {
                whipArmGroup.visible = false;
            }
        } else {
            const targetVx = steerIn * 15.5;
            player.vx += (targetVx - player.vx) * Math.min(1, rawDt * 13);
            player.x += player.vx * rawDt;
        }

        // Terrain height at player's Z (real 3D hills!)
        const terrY = Micro3D.getTerrainHeight(player.z);
        const terrSlope = Micro3D.getTerrainSlope(player.z);

        // Sidewalk Cliff Physics: solid 2.2m curb walls below curb top, climbable above!
        const onSidewalkHeight = player.y >= terrY + 2.15;
        const maxSide = onSidewalkHeight ? (Micro3D.HALF_ROAD + 7.5) : (Micro3D.HALF_ROAD - 1.1);
        if (player.x > maxSide) { player.x = maxSide; player.vx = 0; }
        if (player.x < -maxSide) { player.x = -maxSide; player.vx = 0; }

        // Ground floor under player: road = terrY, giant sidewalk = terrY + 2.2
        const floorY = (Math.abs(player.x) > Micro3D.HALF_ROAD - 0.5 && onSidewalkHeight) ? (terrY + 2.2) : terrY;

        // Vertical Jump, Hand-over-Hand Upward Climb ("Nach oben hangeln!") & Gravity!
        const wantsClimb = (keys.climb || touchState.climb) && !isGameOver;
        if (wantsClimb && (!player.onGround || keys.climb === 'direct' || player.y > floorY + 0.35 || touchState.climb)) {
            player.isClimbing = true;
            player.onGround = false;
            player.climbPhase += rawDt * 12.5;
            player.climbSoundTimer -= rawDt;
            if (player.climbSoundTimer <= 0) {
                player.climbSoundTimer = 0.25;
                playClimbGrab(Math.sin(player.climbPhase) > 0 ? 1 : -1);
            }
            const maxClimbY = terrY + 14.5;
            if (player.y < maxClimbY) {
                const pullVy = 11.8 + Math.abs(Math.sin(player.climbPhase)) * 3.5;
                player.vy += (pullVy - player.vy) * Math.min(1, rawDt * 10);
            } else {
                player.vy *= 0.82;
            }
            player.y = Math.min(maxClimbY, player.y + player.vy * rawDt);
        } else {
            player.isClimbing = false;
            const grav = 30 * (worldConfig.gravityScale || 1.0);
            player.vy -= grav * rawDt;
            player.y += player.vy * rawDt;
        }

        // Floor landing on real rolling 3D hill (or giant sidewalk!)
        if (player.y <= floorY) {
            player.y = floorY;
            player.vy = 0;
            player.onGround = true;
        } else if (!player.onRoofCar) {
            player.onGround = false;
        }

        // Visual bike lean, hill-slope pitch (or nose-up while climbing!), wheels, wiggly Popo & floppy arms!
        const slopePitch = -Math.atan(terrSlope);
        const targetLean = -player.vx * 0.028 + (player.isClimbing ? Math.sin(player.climbPhase) * 0.14 : 0);
        player.lean += (targetLean - player.lean) * Math.min(1, rawDt * 12);
        const targetPitch = player.isClimbing
            ? -0.46
            : (!player.onGround ? -Math.max(-0.5, Math.min(0.5, player.vy * 0.036)) : slopePitch);
        player.pitch += (targetPitch - player.pitch) * Math.min(1, rawDt * 10);

        playerRig.root.position.set(player.x, player.y, player.z);
        playerRig.tiltGroup.rotation.z = player.lean;
        playerRig.tiltGroup.rotation.x = player.pitch;
        playerRig.frontAssembly.rotation.y = steerIn * 0.34;
        playerRig.tiltGroup.visible = (player.invulnTimer <= 0) || (Math.floor(timeSec * 18) % 2 === 0);

        const wheelSpin = player.speed * rawDt * 2.3;
        playerRig.rearWheel.rotation.x += wheelSpin;
        playerRig.frontWheel.rotation.x += wheelSpin;
        playerRig.crank.rotation.x += wheelSpin * 0.72;
        player.pedalPhase += wheelSpin * 0.72;

        const energy = Math.min(2.1, (player.speed / 17) + (player.armDashTimer > 0 ? 0.8 : 0) + (player.isClimbing ? 0.7 : 0));
        animateBeanWiggle(player.pedalPhase, energy, timeSec);

        // Hide handlebar floppy arms ONLY while both arms are stretched overhead climbing!
        const showBikeArms = !player.isClimbing;
        playerRig.longArmL.visible = showBikeArms;
        playerRig.longArmR.visible = showBikeArms;
        playerRig.handL.visible = showBikeArms;
        playerRig.handR.visible = showBikeArms;
        if (showBikeArms) {
            updateLongArms(rawDt, timeSec, false);
        } else {
            updateShortPedalLegs();
        }
        updateWhipArmVisual();
        updateClimbArmsVisual(timeSec);

        const heightAboveFloor = Math.max(0, player.y - floorY);
        playerRig.shadowBlob.position.y = -heightAboveFloor + 0.06;
        const shScale = Math.max(0.35, 1.0 - heightAboveFloor * 0.09);
        playerRig.shadowBlob.scale.set(0.9 * shScale, 1.95 * shScale, 1.0);

        // 3) --- SPAWN & UPDATE COLOSSAL SLOW-MO WORLD ---
        spawnUpcomingGiantEntities();
        updateGiantVehicles(worldDt, rawDt, timeSec);
        updateGiantHazards(worldDt, rawDt, timeSec);
        updateSoapBubbles(worldDt, rawDt, timeSec);
        updateParticles(worldDt);
        Micro3D.updateScenery(worldDt, flyBrain.worldTimeSec);

        // 4) --- CHECK FINISH GATE ---
        if (!isLevelComplete && player.z >= Micro3D.LEVEL_LENGTH) {
            completeWorld();
        }

        updateHUD();
    }

    function updateMenuPreview(rawDt, timeSec) {
        // Slowly roll the colossal cars in hypnotic Fly-Brain Slomo behind the Main Menu!
        const worldDt = rawDt * 0.28;
        flyBrain.worldTimeSec += worldDt;
        player.pedalPhase += rawDt * 5.0;
        animateBeanWiggle(player.pedalPhase, 0.55, timeSec);
        updateLongArms(rawDt, timeSec, false);
        for (let i = 0; i < activeVehicles.length; i++) {
            const v = activeVehicles[i];
            v.mesh.userData.wheels.forEach((w) => { w.rotation.x += worldDt * 1.4; });
        }
    }

    // ==================== SPAWNING GIANT VEHICLES, HAZARDS & BUBBLES ====================
    function spawnUpcomingGiantEntities() {
        const horizon = player.z + 230;

        // 1) Colossal Under-Drivable Vehicles (well-spaced across 3 clean lanes so they never spawn inside each other!)
        while (nextVehicleSpawnZ < horizon && nextVehicleSpawnZ < Micro3D.LEVEL_LENGTH - 55) {
            const lanes = [-8.6, 0, 8.6];
            const laneX = lanes[Math.floor(Math.random() * lanes.length)];
            const oncoming = Math.random() < 0.58;
            // Ensure no existing car is already overlapping this spawn point on the same lane
            const blocked = activeVehicles.some((v) => Math.abs(v.x - laneX) < 6.5 && Math.abs(v.z - nextVehicleSpawnZ) < 42);
            if (!blocked) {
                spawnGiantVehicleAt(nextVehicleSpawnZ, laneX, oncoming);
            }
            nextVehicleSpawnZ += Math.max(48, 76 - currentLevel * 2.4) + Math.random() * 26;
        }

        // 2) Colossal Slow-Mo Falling & Rolling Micro-Hazards with Fly-Brain Precognition Rings!
        while (nextHazardSpawnZ < horizon && nextHazardSpawnZ < Micro3D.LEVEL_LENGTH - 35) {
            const types = worldConfig.hazards || ['giant_shoe', 'giant_acorn', 'giant_can'];
            const type = types[Math.floor(Math.random() * types.length)];
            spawnGiantHazardAt(nextHazardSpawnZ, type);
            nextHazardSpawnZ += Math.max(24, 44 - currentLevel * 1.6) + Math.random() * 18;
        }

        // 3) Collectible Floating Bubbles — sitting relative to real terrain height!
        while (nextBubbleSpawnZ < horizon && nextBubbleSpawnZ < Micro3D.LEVEL_LENGTH - 25) {
            const bx = (Math.random() - 0.5) * (Micro3D.ROAD_WIDTH - 6);
            const isSkyBonus = Math.random() < 0.42;
            const bTerrY = Micro3D.getTerrainHeight(nextBubbleSpawnZ);
            const by = bTerrY + (isSkyBonus ? (8.5 + Math.random() * 4.5) : 1.35);
            const bm = isSkyBonus
                ? new THREE.Mesh(
                    new THREE.OctahedronGeometry(0.95, 0),
                    Engine3D.toonMaterial('#facc15', { emissive: 0xf59e0b, emissiveIntensity: 0.75 })
                )
                : Models3D.createSoapBubble();
            if (isSkyBonus) Engine3D.addOutline(bm, 1.12);
            bm.position.set(bx, by, nextBubbleSpawnZ);
            entityGroup.add(bm);
            activeBubbles.push({ mesh: bm, x: bx, z: nextBubbleSpawnZ, baseY: by, isSkyBonus, phase: Math.random() * 6 });
            nextBubbleSpawnZ += 22 + Math.random() * 16;
        }
    }

    function spawnGiantVehicleAt(z, x, oncoming) {
        const types = worldConfig.vehicles || ['giant_car', 'giant_taxi', 'giant_truck'];
        const type = types[Math.floor(Math.random() * types.length)];
        const mesh = Micro3D.createGiantVehicle(type);
        const y0 = Micro3D.getTerrainHeight(z);
        mesh.position.set(x, y0, z);
        if (oncoming) mesh.rotation.y = Math.PI;
        entityGroup.add(mesh);

        const realWorldSpeed = oncoming ? -(26 + Math.random() * 14 + currentLevel * 1.4) : (16 + Math.random() * 10);
        activeVehicles.push({
            type,
            mesh,
            x,
            y: y0,
            z,
            vx: 0,
            vy: 0,
            vz: realWorldSpeed,
            oncoming,
            length: mesh.userData.length,
            wheelX: mesh.userData.wheelX,
            wheelHalfW: mesh.userData.wheelHalfW,
            innerSafeHalfW: mesh.userData.innerSafeHalfW,
            clearanceY: mesh.userData.clearanceY,
            roofY: mesh.userData.roofY || 9.2,
            bodyHalfW: mesh.userData.bodyHalfW || 5.1,
            passedUnder: false,
            climbedRoof: false,
            wrecked: false,
            wreckTimer: 0,
            rx: 0,
            rz: 0,
            hit: false
        });
    }

    function spawnGiantHazardAt(z, type) {
        const x = (Math.random() - 0.5) * (Micro3D.ROAD_WIDTH - 6.5);
        const mesh = Micro3D.createGiantHazard(type);
        const radius = mesh.userData.radius || 2.5;

        const isRolling = (type === 'giant_can' || type === 'giant_snowball' || type === 'giant_beachball' || type === 'giant_soccerball');
        const isStatic = (type === 'giant_cone');
        const isFalling = !isRolling && !isStatic;

        const hTerrY = Micro3D.getTerrainHeight(z);
        const startY = hTerrY + (isFalling ? (24 + Math.random() * 10) : 0);
        const startX = isRolling ? (x > 0 ? Micro3D.HALF_ROAD - 1.5 : -Micro3D.HALF_ROAD + 1.5) : x;
        const rollVx = isRolling ? (startX > 0 ? -(10 + Math.random() * 6) : (10 + Math.random() * 6)) : 0;

        mesh.position.set(startX, startY, z);
        entityGroup.add(mesh);

        // Fly-Brain Precognition Target Ring flush on the hill terrain!
        let ring = null;
        if (isFalling || isRolling) {
            ring = Micro3D.createPrecogRing(radius * 1.08, isFalling ? 0x22d3ee : 0xfacc15);
            ring.position.set(startX, hTerrY, z);
            entityGroup.add(ring);
        }

        activeHazards.push({
            type,
            mesh,
            ring,
            x: startX,
            y: startY,
            z,
            vx: rollVx,
            vy: 0,
            vz: 0,
            punted: false,
            radius,
            isFalling,
            isRolling,
            isStatic,
            landed: !isFalling,
            bouncePhase: Math.random() * Math.PI * 2,
            hit: false
        });
    }

    function spawnGiantDebris(x, y, z, color = '#ef4444') {
        const cols = [color, '#facc15', '#334155', '#94a3b8'];
        for (let i = 0; i < 12; i++) {
            const panel = new THREE.Mesh(
                new THREE.BoxGeometry(1.1 + Math.random() * 1.6, 0.35 + Math.random() * 0.4, 1.0 + Math.random() * 1.6),
                Engine3D.toonMaterial(cols[i % cols.length])
            );
            Engine3D.addOutline(panel, 1.08);
            panel.position.set(x + (Math.random() - 0.5) * 6, y + 2 + Math.random() * 4, z + (Math.random() - 0.5) * 6);
            particleGroup.add(panel);
            activeParticles.push({
                mesh: panel,
                vx: (Math.random() - 0.5) * 24,
                vy: 10 + Math.random() * 16,
                vz: (Math.random() - 0.5) * 24,
                rx: (Math.random() - 0.5) * 10,
                ry: (Math.random() - 0.5) * 10,
                life: 2.2 + Math.random() * 1.0,
                maxLife: 3.2
            });
        }
    }

    function wreckGiantVehicle(v, pushVx = 0) {
        if (v.wrecked) return;
        v.wrecked = true;
        v.wreckTimer = 2.6;
        v.vy = 13 + Math.random() * 6;
        v.vx = pushVx || ((Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 6));
        v.vz *= 0.25;
        v.rx = (Math.random() > 0.5 ? 1 : -1) * 3.8;
        v.rz = (Math.random() > 0.5 ? 1 : -1) * 4.2;
        camShake = Math.max(camShake, 0.55);
        spawnGiantDebris(v.x, v.y + 3, v.z);
        if (typeof playCrash === 'function' && Math.abs(v.z - player.z) < 85) playCrash();
    }

    // ==================== UPDATE COLOSSAL VEHICLES, TERRAIN, CAR-VS-CAR & ROOFS ====================
    function updateGiantVehicles(worldDt, rawDt, timeSec) {
        let currentlyUnderAny = false;
        let landedOnRoof = null;

        // 1) Colossal Vehicle-to-Vehicle Slow-Motion Collisions (Universal Physics!)
        for (let i = 0; i < activeVehicles.length; i++) {
            const a = activeVehicles[i];
            if (a.wrecked) continue;
            for (let j = i + 1; j < activeVehicles.length; j++) {
                const b = activeVehicles[j];
                if (b.wrecked) continue;
                const dz = Math.abs(a.z - b.z);
                const dx = Math.abs(a.x - b.x);
                if (dz < (a.length + b.length) * 0.45 && dx < 6.4) {
                    const pushDir = a.x >= b.x ? 1 : -1;
                    wreckGiantVehicle(a, pushDir * 10);
                    wreckGiantVehicle(b, -pushDir * 10);
                    showComboToast('💥 RIESEN-CRASH IN ZEITLUPE!', '#f97316');
                }
            }
        }

        for (let i = activeVehicles.length - 1; i >= 0; i--) {
            const v = activeVehicles[i];
            if (v.z < player.z - 55) {
                entityGroup.remove(v.mesh);
                activeVehicles.splice(i, 1);
                continue;
            }

            // Wrecked tumbling colossal car physics in slow-motion!
            if (v.wrecked) {
                v.wreckTimer -= worldDt;
                v.vy -= 26 * worldDt;
                v.x += v.vx * worldDt;
                v.y += v.vy * worldDt;
                v.z += v.vz * worldDt;
                const groundY = Micro3D.getTerrainHeight(v.z);
                if (v.y < groundY) {
                    v.y = groundY;
                    v.vy = Math.abs(v.vy) * 0.35;
                }
                v.mesh.position.set(v.x, v.y, v.z);
                v.mesh.rotation.x += v.rx * worldDt;
                v.mesh.rotation.z += v.rz * worldDt;
                if (v.wreckTimer <= 0) {
                    entityGroup.remove(v.mesh);
                    activeVehicles.splice(i, 1);
                }
                continue;
            }

            // Advance giant vehicle along real 3D rolling hill terrain!
            v.z += v.vz * worldDt;
            v.y = Micro3D.getTerrainHeight(v.z);
            const vSlope = Micro3D.getTerrainSlope(v.z);
            v.mesh.position.set(v.x, v.y, v.z);
            v.mesh.rotation.x = v.oncoming ? Math.atan(vSlope) : -Math.atan(vSlope);

            // Slowly spin those colossal 4-meter tires!
            const wSpin = (v.oncoming ? 1 : -1) * Math.abs(v.vz) * worldDt * 0.45;
            v.mesh.userData.wheels.forEach((w) => { w.rotation.x -= wSpin; });

            // Pulse the Fly-Brain green safe tunnel & red tire danger lanes!
            const pulse = 0.28 + Math.sin(timeSec * 6.5) * 0.14;
            if (v.mesh.userData.safeTunnelMat) v.mesh.userData.safeTunnelMat.opacity = pulse + 0.1;
            if (v.mesh.userData.dangerWheelMat) v.mesh.userData.dangerWheelMat.opacity = pulse + 0.15;

            const halfLen = v.length * 0.5;
            const dz = v.z - player.z;
            const relX = Math.abs(player.x - v.x);
            const worldClearY = v.y + v.clearanceY;
            const worldRoofY = v.y + v.roofY;

            // Auto Fly-Sense Warning if heading right into a colossal tire!
            if (player.y < worldClearY + 1.0 && dz > halfLen && dz < halfLen + 14 && Math.abs(relX - v.wheelX) < v.wheelHalfW + 0.9) {
                triggerAutoFlySense('⚡ RIESEN-REIFEN! Q/E ODER HOCHHANGELN!');
            }

            // Inside vehicle Z footprint?
            if (Math.abs(dz) < halfLen + 0.6) {
                // A) HIGH UP ON TOP OF THE GIANT CAR ROOF ("RIESEN-DACH ERKLOMMEN!")
                if (relX < v.bodyHalfW && player.y >= worldRoofY - 1.1) {
                    if (!player.isClimbing && player.vy <= 0 && player.y <= worldRoofY + 0.8) {
                        player.y = worldRoofY;
                        player.vy = 0;
                        player.onGround = true;
                        landedOnRoof = v;
                        playerRig.root.position.y = player.y;
                        playerRig.shadowBlob.position.y = 0.06;
                        if (!v.climbedRoof) {
                            v.climbedRoof = true;
                            score += 250;
                            flyBrain.focus = Math.min(100, flyBrain.focus + 35);
                            if (typeof playScore === 'function') playScore();
                            showComboToast('🧗 RIESEN-DACH ERKLOMMEN! +250', '#facc15');
                            spawnBurst(player.x, player.y + 0.5, player.z, 0xfacc15, 14, 10);
                        }
                    }
                    continue;
                }

                // B) MID-CLIMBING UP THE SIDE OF THE GIANT CAR -> Vault smoothly up to the roof!
                if (player.isClimbing && relX < v.bodyHalfW + 0.8 && player.y >= worldClearY - 0.6) {
                    player.vy = Math.max(player.vy, 13.5);
                    continue;
                }

                // C) SOLID GIANT CAR UPPER BODY (no ghosting through hood/windshield!)
                if (relX < v.bodyHalfW && player.y >= worldClearY + 0.3 && player.y < worldRoofY - 1.1) {
                    if (!v.hit && player.armDashTimer <= 0) {
                        v.hit = true;
                        damagePlayer('Gegen die Riesen-Karosserie gekracht! 🚗');
                    }
                    continue;
                }

                // D) DOWN AT ROAD LEVEL: Giant Wheels vs. Green Safe Under-Car Tunnel!
                if (player.y < worldClearY + 0.3) {
                    if (Math.abs(relX - v.wheelX) < v.wheelHalfW && player.armDashTimer <= 0) {
                        if (!v.hit) {
                            v.hit = true;
                            damagePlayer('Vom Riesen-Reifen erwischt! 🛞');
                        }
                    } else if (relX < v.innerSafeHalfW) {
                        if (player.y + 1.65 > worldClearY && !player.isClimbing) {
                            player.vy = -5;
                            player.y = Math.max(v.y, worldClearY - 1.75);
                            if (typeof playHit === 'function') playHit();
                        }
                        currentlyUnderAny = true;
                        if (!v.passedUnder) {
                            v.passedUnder = true;
                            underStreak++;
                            const bonus = 150 + Math.min(300, underStreak * 50);
                            score += bonus;
                            flyBrain.focus = Math.min(100, flyBrain.focus + 24);
                            if (typeof playScore === 'function') playScore();
                            showComboToast(`🚗 UNTERFAHRT ×${underStreak}! +${bonus}`, '#22c55e');
                            spawnBurst(player.x, player.y + 1.2, player.z + 2, 0x22c55e, 10, 8);
                        }
                    }
                }
            }
        }

        player.underCarActive = currentlyUnderAny;
        player.onRoofCar = landedOnRoof;
    }

    // ==================== UPDATE COLOSSAL HAZARDS (WITH REAL TERRAIN & CAR COLLISIONS!) ====================
    function updateGiantHazards(worldDt, rawDt, timeSec) {
        const HEAVY_HAZARDS = ['giant_shoe', 'giant_meteor', 'giant_stalactite'];

        for (let i = activeHazards.length - 1; i >= 0; i--) {
            const h = activeHazards[i];
            if (h.z < player.z - 35 || h.y < -30) {
                entityGroup.remove(h.mesh);
                if (h.ring) entityGroup.remove(h.ring);
                activeHazards.splice(i, 1);
                continue;
            }

            const hTerrY = Micro3D.getTerrainHeight(h.z);

            // Punted flying hazard physics (knocked airborne by a colossal car!)
            if (h.punted) {
                h.vy -= 26 * worldDt;
                h.x += h.vx * worldDt;
                h.y += h.vy * worldDt;
                h.z += h.vz * worldDt;
                h.mesh.position.set(h.x, h.y, h.z);
                h.mesh.rotation.x += worldDt * 6;
                h.mesh.rotation.z += worldDt * 5;
                if (h.ring) h.ring.visible = false;
                continue;
            }

            // 1) Falling giant objects onto real 3D hill height hTerrY!
            if (h.isFalling && !h.landed) {
                if (h.z - player.z < 95) {
                    h.vy -= 26 * worldDt;
                    h.y += h.vy * worldDt;
                    if (h.y <= hTerrY) {
                        h.y = hTerrY;
                        h.vy = 0;
                        h.landed = true;
                        camShake = Math.max(camShake, 0.45);
                        spawnBurst(h.x, hTerrY + 0.5, h.z, h.type === 'giant_raindrop' ? 0x38bdf8 : 0xfacc15, 14, 11);
                        if (typeof playHit === 'function' && Math.abs(h.z - player.z) < 55) playHit();
                    }
                    h.mesh.position.y = h.y;
                }
                if (h.ring) {
                    h.ring.position.y = hTerrY;
                    const fill = h.ring.getObjectByName('fill');
                    const urgency = 1 - Math.min(1, Math.max(0, h.y - hTerrY) / 28);
                    if (fill) {
                        fill.scale.setScalar(Math.max(0.15, urgency));
                        fill.material.opacity = 0.2 + urgency * 0.45;
                    }
                    h.ring.rotation.y += rawDt * 2.2;
                }
            }

            // 2) Rolling / Bouncing giant objects following hTerrY!
            if (h.isRolling) {
                h.x += h.vx * worldDt;
                if (h.x > Micro3D.HALF_ROAD - h.radius) { h.x = Micro3D.HALF_ROAD - h.radius; h.vx = -Math.abs(h.vx); }
                if (h.x < -Micro3D.HALF_ROAD + h.radius) { h.x = -Micro3D.HALF_ROAD + h.radius; h.vx = Math.abs(h.vx); }
                const bounceY = (h.type === 'giant_beachball' || h.type === 'giant_soccerball')
                    ? Math.abs(Math.sin(flyBrain.worldTimeSec * 2.6 + h.bouncePhase)) * 7.5
                    : 0;
                h.y = hTerrY + bounceY;
                h.mesh.position.set(h.x, h.y, h.z);
                h.mesh.rotation.x += worldDt * 2.5;
                if (h.ring) {
                    const predX = Math.max(-Micro3D.HALF_ROAD + 2, Math.min(Micro3D.HALF_ROAD - 2, h.x + h.vx * 0.45));
                    h.ring.position.set(predX, hTerrY, h.z);
                }
            }

            // 3) Universal Physics: Giant Vehicle <-> Giant Hazard Collisions!
            for (let vIdx = 0; vIdx < activeVehicles.length; vIdx++) {
                const v = activeVehicles[vIdx];
                if (v.wrecked) continue;
                if (Math.abs(v.z - h.z) < v.length * 0.5 + h.radius && Math.abs(v.x - h.x) < v.bodyHalfW + h.radius * 0.6) {
                    if (h.y < v.y + v.roofY + 0.5) {
                        if (HEAVY_HAZARDS.includes(h.type)) {
                            // Heavy falling shoe / meteorite / stalactite SMASHES the giant vehicle!
                            wreckGiantVehicle(v, (v.x >= h.x ? 1 : -1) * 14);
                        } else {
                            // Giant car PUNTS the giant can / cone / ball flying through the sky in slow-mo!
                            h.punted = true;
                            h.vx = (h.x >= v.x ? 1 : -1) * (14 + Math.random() * 8);
                            h.vy = 16 + Math.random() * 8;
                            h.vz = v.vz * 0.8;
                            spawnBurst(h.x, h.y + 1.5, h.z, 0xfacc15, 8, 9);
                        }
                        break;
                    }
                }
            }

            // Auto Fly-Sense if about to hit a hazard!
            const distXZ = Math.hypot(player.x - h.x, player.z - h.z);
            if (!h.hit && h.z > player.z && h.z - player.z < 12 && Math.abs(player.x - h.x) < h.radius + 1.2 && Math.abs(player.y - h.y) < 3.5) {
                triggerAutoFlySense('⚡ FLIEGEN-SINN! Q/E ARM-SCHWUNG!');
            }

            // Collision with tiny Bean (only when vertically overlapping!)
            if (!h.hit && distXZ < h.radius + 0.55 && Math.abs(player.y - h.y) < 2.6 && player.armDashTimer <= 0) {
                h.hit = true;
                const labelMap = {
                    giant_shoe: 'Vom Riesen-Turnschuh plattgetreten! 👟',
                    giant_can: 'Von der Riesen-Dose überrollt! 🥫',
                    giant_acorn: 'Von einer Riesen-Eichel getroffen! 🌰',
                    giant_cone: 'Riesen-Pylone gerammt! 🚧',
                    giant_raindrop: 'Von einer Riesen-Wasserbombe weggespült! 💧',
                    giant_stalactite: 'Vom Kristall-Stalaktit getroffen! 💎',
                    giant_meteor: 'Vom Zeitlupen-Meteorit erwischt! ☄️',
                    giant_snowball: 'Von der Riesen-Schneekugel überrollt! ⛄',
                    giant_beachball: 'Vom Riesen-Wasserball weggeschleudert! 🏖️',
                    giant_soccerball: 'Vom Riesen-Fußball abgeräumt! ⚽',
                    giant_star: 'Vom Sternenkristall gestreift! ⭐'
                };
                damagePlayer(labelMap[h.type] || 'Vom Riesen-Hindernis erwischt!');
            }
        }
    }

    function updateSoapBubbles(worldDt, rawDt, timeSec) {
        for (let i = activeBubbles.length - 1; i >= 0; i--) {
            const b = activeBubbles[i];
            if (b.z < player.z - 20) {
                entityGroup.remove(b.mesh);
                activeBubbles.splice(i, 1);
                continue;
            }
            b.mesh.position.y = b.baseY + Math.sin(timeSec * 3.0 + b.phase) * 0.35;
            if (b.isSkyBonus) b.mesh.rotation.y += rawDt * 2.8;
            if (Math.hypot(player.x - b.x, player.z - b.z) < 2.4 && Math.abs(player.y + 1.0 - b.mesh.position.y) < 2.5) {
                const pts = b.isSkyBonus ? 150 : 60;
                score += pts;
                flyBrain.focus = Math.min(100, flyBrain.focus + (b.isSkyBonus ? 25 : 16));
                if (typeof playScore === 'function') playScore();
                showComboToast(b.isSkyBonus ? '⭐ HIMMELS-HANGELN! +150' : '⚡ FLIEGEN-FOKUS +60', b.isSkyBonus ? '#facc15' : '#38bdf8');
                spawnBurst(b.x, b.mesh.position.y, b.z, b.isSkyBonus ? 0xfacc15 : 0x38bdf8, 10, 8);
                entityGroup.remove(b.mesh);
                activeBubbles.splice(i, 1);
            }
        }
    }

    function triggerAutoFlySense(msg) {
        if (flyBrain.autoSenseCooldown > 0 || flyBrain.hyperActive || flyBrain.focus < 18) return;
        flyBrain.autoSenseTimer = 0.65;
        flyBrain.autoSenseCooldown = 3.2;
        flyBrain.focus = Math.max(0, flyBrain.focus - 14);
        showComboToast(msg, '#22d3ee');
        playBeep(760, 0.08);
    }

    function damagePlayer(reason) {
        if (player.invulnTimer > 0 || isGameOver) return;
        lives--;
        underStreak = 0;
        player.invulnTimer = 2.0;
        camShake = 0.7;
        if (typeof playCrash === 'function') playCrash();
        spawnBurst(player.x, player.y + 1.0, player.z, 0xef4444, 16, 11);

        if (lives <= 0) {
            isGameOver = true;
            isRunning = false;
            if (typeof stopMusic === 'function') stopMusic();
            showBanner('💥 GAME OVER!', `${reason} · Endstand: ${score} Punkte`, '#ef4444', 0);
            setTimeout(showNamePopup, 1400);
        } else {
            showBanner('💥 AUUTSCH!', `${reason} · Noch ${lives} Leben`, '#fb923c', 1600);
        }
    }

    function completeWorld() {
        isLevelComplete = true;
        score += 400 + currentLevel * 100;
        if (typeof playFanfare === 'function') playFanfare();
        ['#22d3ee', '#facc15', '#22c55e', '#f472b6', '#ef4444'].forEach((c) => {
            spawnBurst(player.x, player.y + 3.0, player.z + 2.0, c, 12, 11);
        });

        if (currentLevel < MAX_LEVEL) {
            const nextLvl = currentLevel + 1;
            const nextName = Micro3D.WORLDS[nextLvl].name;
            showBanner(`🎉 WELT ${currentLevel} GESCHAFFT!`, `Weiter zu Welt ${nextLvl}: ${nextName}`, '#22c55e', 2800);
            setTimeout(() => {
                if (!isRunning) return;
                loadWorld(nextLvl, true);
                showBanner(`🪰 WELT ${nextLvl}: ${nextName.toUpperCase()}`, Micro3D.WORLDS[nextLvl].subtitle, '#22d3ee', 2200);
            }, 2900);
        } else {
            showBanner('🏆 ALLE 10 RIESEN-WELTEN GEMEISTERT!', `Legendäres Fliegenhirn! ${score} Punkte`, '#facc15', 0);
            setTimeout(() => {
                isRunning = false;
                showNamePopup();
            }, 3000);
        }
    }

    // ==================== 3D SCHLAPPER-ARM WHIP, HAND-OVER-HAND CLIMB & CAMERA ====================
    function updateClimbArmsVisual(timeSec) {
        if (!climbArmL || !climbArmR) return;
        if (!player.isClimbing) {
            climbArmL.visible = false;
            climbArmR.visible = false;
            return;
        }
        climbArmL.visible = true;
        climbArmR.visible = true;

        // Check if a giant car roof is nearby so arms visibly grab the car roofline; else grab overhead sky cables!
        const cTerrY = Micro3D.getTerrainHeight(player.z);
        let targetY = Math.max(player.y + 6.5, cTerrY + 16.5);
        let targetXBase = player.x;
        for (let i = 0; i < activeVehicles.length; i++) {
            const v = activeVehicles[i];
            const worldRoofY = v.y + v.roofY;
            if (!v.wrecked && Math.abs(v.z - player.z) < v.length * 0.65 + 6 && Math.abs(v.x - player.x) < 8.0 && player.y < worldRoofY + 0.5) {
                targetY = Math.max(player.y + 2.8, worldRoofY);
                targetXBase = THREE.MathUtils.lerp(player.x, v.x, 0.45);
                break;
            }
        }

        const reachL = Math.sin(player.climbPhase);
        const reachR = Math.sin(player.climbPhase + Math.PI);

        const positionClimbArm = (armGroup, sideSign, reachWave) => {
            const start = new THREE.Vector3(player.x + sideSign * 0.28, player.y + 1.55, player.z - 0.75);
            const end = new THREE.Vector3(
                targetXBase + sideSign * (1.2 + Math.max(0, reachWave) * 0.9),
                targetY + reachWave * 1.4,
                player.z + 4.5 + reachWave * 2.8
            );
            const dir = end.clone().sub(start);
            const dist = dir.length();
            const cord = armGroup.getObjectByName('cord');
            const glove = armGroup.getObjectByName('glove');
            const ring = armGroup.getObjectByName('ring');
            if (cord && dist > 0.05) {
                cord.position.copy(start).add(end).multiplyScalar(0.5);
                cord.scale.set(1, dist, 1);
                cord.quaternion.setFromUnitVectors(_vUp, dir.normalize());
            }
            if (glove) glove.position.copy(end);
            if (ring) {
                ring.position.copy(end);
                ring.visible = reachWave > 0.15;
            }
        };

        positionClimbArm(climbArmL, 1, reachL);
        positionClimbArm(climbArmR, -1, reachR);
    }

    function playClimbGrab(sideSign) {
        if (typeof audioCtx === 'undefined' || !audioCtx || audioCtx.state !== 'running') return;
        try {
            const now = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(sideSign > 0 ? 310 : 370, now);
            osc.frequency.exponentialRampToValueAtTime(sideSign > 0 ? 620 : 710, now + 0.09);
            gain.gain.setValueAtTime(0.09, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now + 0.11);
        } catch (e) {}
    }

    function updateWhipArmVisual() {
        if (!whipArmGroup.visible) return;
        const start = new THREE.Vector3(player.x, player.y + 1.35, player.z - 0.6);
        const end = player.armAnchorWorld;
        const dir = end.clone().sub(start);
        const dist = dir.length();
        const cord = whipArmGroup.getObjectByName('cord');
        const glow = whipArmGroup.getObjectByName('glow');
        const glove = whipArmGroup.getObjectByName('glove');
        if (cord && glow && dist > 0.05) {
            const mid = start.clone().add(end).multiplyScalar(0.5);
            const norm = dir.normalize();
            cord.position.copy(mid);
            cord.scale.set(1, dist, 1);
            cord.quaternion.setFromUnitVectors(_vUp, norm);
            glow.position.copy(mid);
            glow.scale.set(1, dist, 1);
            glow.quaternion.setFromUnitVectors(_vUp, norm);
        }
        if (glove) glove.position.copy(end);
    }

    function updateCamera(rawDt, timeSec) {
        const cam = Engine3D.getCamera();
        if (!isRunning) {
            // Dramatic low-angle showcase looking past our tiny Bean up at the Giant City/Forest & Colossal Car!
            const sway = Math.sin(timeSec * 0.45) * 3.8;
            cam.position.set(sway, 2.35, -8.2);
            cam.lookAt(0, 3.6, 38);
            return;
        }

        const mode = CAMERA_MODES[cameraModeIdx];
        // Duck camera slightly lower when zipping right underneath a colossal car!
        const underDuckY = player.underCarActive ? -0.65 : 0;
        const camTerrY = Micro3D.getTerrainHeight(player.z - mode.back);
        const targetX = player.x * 0.72 + mode.side;
        const targetY = Math.max(camTerrY + 1.45, player.y + mode.up + underDuckY);
        const targetZ = player.z - mode.back;

        cam.position.x += (targetX - cam.position.x) * Math.min(1, rawDt * 9);
        cam.position.y += (targetY - cam.position.y) * Math.min(1, rawDt * 9);
        cam.position.z = targetZ;

        const targetFov = mode.fov + (flyBrain.hyperActive ? 10 : 0) + (player.armDashTimer > 0 ? 7 : 0);
        if (Math.abs(cam.fov - targetFov) > 0.1) {
            cam.fov += (targetFov - cam.fov) * Math.min(1, rawDt * 10);
            cam.updateProjectionMatrix();
        }

        const sx = camShake > 0 ? (Math.random() - 0.5) * camShake : 0;
        const sy = camShake > 0 ? (Math.random() - 0.5) * camShake : 0;
        cam.position.x += sx;
        cam.position.y += sy;
        cam.lookAt(player.x * 0.45, player.y + mode.lookY, player.z + 24);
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

    function updateLongArms(dt, timeSec) {
        if (!playerRig || !playerRig.longArmL) return;
        const { shoulderL, shoulderR } = playerRig.bean.userData;
        playerRig.tiltGroup.updateMatrixWorld(true);

        const targetSagY = -0.62 - Math.max(-1.1, Math.min(1.1, player.vy * 0.08));
        const targetSwayX = -player.vx * 0.048;
        armSpring.sagVel += ((targetSagY - armSpring.sagY) * 65 - armSpring.sagVel * 5.5) * dt;
        armSpring.sagY += armSpring.sagVel * dt;
        armSpring.swayVel += ((targetSwayX - armSpring.swayX) * 65 - armSpring.swayVel * 5.5) * dt;
        armSpring.swayX += armSpring.swayVel * dt;

        const drawFloppyArm = (armGroup, shoulderObj, handObj, sideSign) => {
            shoulderObj.getWorldPosition(_vShoulder);
            handObj.getWorldPosition(_vGrip);
            playerRig.tiltGroup.worldToLocal(_vShoulder);
            playerRig.tiltGroup.worldToLocal(_vGrip);
            _p0.copy(_vShoulder);
            _p3.copy(_vGrip);

            const speedFactor = Math.min(1.6, 0.8 + player.speed / 20);
            const phase = isRunning ? player.pedalPhase : timeSec * 6.0;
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
    function spawnBurst(x, y, z, color, count = 10, speed = 8) {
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
                life: 0.55 + Math.random() * 0.35,
                maxLife: 0.9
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
            if (p.rx) p.mesh.rotation.x += p.rx * dt;
            if (p.ry) p.mesh.rotation.y += p.ry * dt;
            p.mesh.scale.setScalar(Math.max(0.05, p.life / p.maxLife));
        }
    }

    function updateHUD() {
        if (!worldConfig) return;
        hudScoreVal.textContent = String(score);
        hudLevelVal.textContent = `${currentLevel} / ${MAX_LEVEL} — ${worldConfig.name}`;
        hudLivesVal.textContent = '❤️'.repeat(Math.max(0, lives)) + '🖤'.repeat(Math.max(0, START_LIVES - lives));
        hudSpeedVal.textContent = String(Math.round(player.speed * 2.5));
        if (hudTimeScaleVal) {
            hudTimeScaleVal.textContent = `${Math.round(flyBrain.worldTimeScale * 100)}%`;
        }
        const pct = Math.max(0, Math.min(100, (player.z / Micro3D.LEVEL_LENGTH) * 100));
        if (hudProgressFill) hudProgressFill.style.width = `${pct}%`;
        if (hudProgressBean) hudProgressBean.style.left = `${pct}%`;

        if (focusFill) focusFill.style.width = `${Math.round(flyBrain.focus)}%`;
        if (focusLabel) {
            focusLabel.textContent = flyBrain.hyperActive
                ? '🪰 HYPER-ZEITLUPE AKTIV!'
                : (flyBrain.autoSenseTimer > 0 ? '⚡ FLIEGEN-SINN!' : `🧠 FLIEGEN-FOKUS (${Math.round(flyBrain.focus)}%)`);
        }
        if (armLeftBadge && armRightBadge) {
            const ready = player.armDashCooldown <= 0;
            armLeftBadge.classList.toggle('ready', ready);
            armRightBadge.classList.toggle('ready', ready);
        }
    }

    function showComboToast(text, color = '#22d3ee') {
        if (!hudCombo) return;
        hudCombo.textContent = text;
        hudCombo.style.background = color;
        hudCombo.classList.remove('hidden');
        comboTimer = 1.6;
    }

    function showBanner(title, sub, color = '#22d3ee', durationMs = 2000) {
        if (bannerTimer) clearTimeout(bannerTimer);
        bannerTitle.textContent = title;
        bannerTitle.style.color = color;
        bannerSub.textContent = sub;
        bannerBox.classList.remove('hidden');
        if (durationMs > 0) {
            bannerTimer = setTimeout(() => bannerBox.classList.add('hidden'), durationMs);
        }
    }

    function playArmTwang(dir) {
        if (typeof audioCtx === 'undefined' || !audioCtx || audioCtx.state !== 'running') return;
        try {
            const now = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(dir > 0 ? 220 : 250, now);
            osc.frequency.exponentialRampToValueAtTime(640, now + 0.08);
            osc.frequency.exponentialRampToValueAtTime(190, now + 0.16);
            gain.gain.setValueAtTime(0.16, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now + 0.18);
        } catch (e) {}
    }

    function playBeep(freq = 640, dur = 0.09) {
        if (typeof audioCtx === 'undefined' || !audioCtx || audioCtx.state !== 'running') return;
        try {
            const now = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.1, now);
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

    // ==================== HIGHSCORES (FIREBASE) ====================
    function showNamePopup() {
        if (finalScoreSpan) finalScoreSpan.textContent = String(score);
        if (namePopup) namePopup.classList.remove('hidden');
    }

    function loadHighscores() {
        if (!db || !fullHighscoreList) return;
        db.collection('highscores')
            .orderBy('score', 'desc')
            .limit(40)
            .get()
            .then((snap) => {
                fullHighscoreList.innerHTML = '';
                const rows = [];
                snap.forEach((doc) => {
                    const d = doc.data();
                    if (d.mode === '3D-MiniWelt') rows.push(d);
                });
                if (rows.length === 0) {
                    fullHighscoreList.innerHTML = '<li>Sei die erste Fliegenhirn-Bohne in der Top 20! 🪰</li>';
                    return;
                }
                rows.slice(0, 20).forEach((d, idx) => {
                    const li = document.createElement('li');
                    li.innerHTML = `<span><b>#${idx + 1}</b> ${escapeHtml(d.name || 'Mini-Bohne')} (W${d.level || 1})</span><strong>${d.score} Pkt</strong>`;
                    fullHighscoreList.appendChild(li);
                });
            })
            .catch(() => {
                fullHighscoreList.innerHTML = '<li>Bestenliste offline.</li>';
            });
    }

    function submitScore() {
        if (!db || scoreSubmitted) return;
        const name = (playerNameInput.value || '').trim() || 'Fliegen-Bohne';
        scoreSubmitted = true;
        submitScoreBtn.disabled = true;
        submitScoreBtn.textContent = '✅ Gespeichert!';
        db.collection('highscores').add({
            name,
            score,
            level: currentLevel,
            mode: '3D-MiniWelt',
            date: firebase.firestore.FieldValue.serverTimestamp()
        }).then(() => loadHighscores()).catch(() => {
            scoreSubmitted = false;
            submitScoreBtn.disabled = false;
            submitScoreBtn.textContent = 'Speichern';
        });
    }

    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    // ==================== INPUT & UI EVENTS ====================
    function bindEvents() {
        btnStartGame.addEventListener('click', () => startNewGame(parseInt(startLevelSelect.value, 10) || 1));

        startLevelSelect.addEventListener('change', () => {
            loadWorld(parseInt(startLevelSelect.value, 10) || 1, false);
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

        if (musicHudBtn) musicHudBtn.addEventListener('click', toggleRaceMusic);

        btnShowHighscores.addEventListener('click', () => {
            loadHighscores();
            highscorePopup.classList.remove('hidden');
        });
        closeHighscoreBtn.addEventListener('click', () => highscorePopup.classList.add('hidden'));

        cameraBtn.addEventListener('click', () => {
            cameraModeIdx = (cameraModeIdx + 1) % CAMERA_MODES.length;
            showComboToast(`📷 ${CAMERA_MODES[cameraModeIdx].name}`, '#38bdf8');
        });
        pauseBtn.addEventListener('click', () => setPaused(!isPaused));
        pauseResumeBtn.addEventListener('click', () => setPaused(false));
        pauseRestartBtn.addEventListener('click', () => startNewGame(currentLevel));
        pauseQuitBtn.addEventListener('click', () => returnToMenu());

        headlightBtn.addEventListener('click', () => {
            isHeadlightOn = !isHeadlightOn;
            applyHeadlightVisual();
        });
        fullscreenBtn.addEventListener('click', () => {
            if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
            else document.exitFullscreen?.().catch(() => {});
        });

        if (submitScoreBtn) submitScoreBtn.addEventListener('click', submitScore);
        if (playAgainBtn) playAgainBtn.addEventListener('click', () => startNewGame(currentLevel));

        // Keyboard controls
        window.addEventListener('keydown', (e) => {
            if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
            const code = e.code;

            if (code === 'ArrowLeft' || code === 'KeyA') {
                if (!e.repeat) {
                    const now = performance.now();
                    if (now - lastTapLeftMs < 240) triggerArmDodge(1);
                    lastTapLeftMs = now;
                }
                keys.left = true;
            }
            if (code === 'ArrowRight' || code === 'KeyD') {
                if (!e.repeat) {
                    const now = performance.now();
                    if (now - lastTapRightMs < 240) triggerArmDodge(-1);
                    lastTapRightMs = now;
                }
                keys.right = true;
            }
            if (code === 'ArrowUp' || code === 'KeyW') keys.up = true;
            if (code === 'ArrowDown' || code === 'KeyS') keys.down = true;

            // Q / E -> Instant Schlapper-Arm Snap-Dodge Left / Right!
            if (code === 'KeyQ' && !e.repeat) triggerArmDodge(1);
            if (code === 'KeyE' && !e.repeat) triggerArmDodge(-1);

            // Shift / F -> Hyper Fly-Brain Slomo!
            if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyF') keys.reflex = true;

            // Space -> Jump on ground, HOLD Space (or R anytime!) -> Hand-over-Hand Upward Climb ("Nach oben hangeln!")
            if (code === 'Space') {
                e.preventDefault();
                if (!e.repeat && isRunning && !isPaused && player.onGround) {
                    player.vy = 11.4;
                    player.onGround = false;
                    player.onRoofCar = null;
                    if (typeof playJump === 'function') playJump();
                }
                keys.climb = true;
            }
            if (code === 'KeyR') {
                keys.climb = 'direct';
            }
            if (code === 'KeyC' && !e.repeat) {
                cameraModeIdx = (cameraModeIdx + 1) % CAMERA_MODES.length;
                showComboToast(`📷 ${CAMERA_MODES[cameraModeIdx].name}`, '#38bdf8');
            }
            if (code === 'KeyM' && !e.repeat) toggleRaceMusic();
            if (code === 'KeyL' && !e.repeat) { isHeadlightOn = !isHeadlightOn; applyHeadlightVisual(); }
            if ((code === 'KeyP' || code === 'Escape') && !e.repeat && isRunning && !isGameOver) setPaused(!isPaused);

            // Quick world jump 1..9 & 0 (= World 10)
            if (code.startsWith('Digit') && !e.repeat) {
                const digit = parseInt(code.replace('Digit', ''), 10);
                const target = digit === 0 ? 10 : digit;
                if (target >= 1 && target <= MAX_LEVEL) {
                    if (isRunning) startNewGame(target);
                    else loadWorld(target, false);
                }
            }
        });

        window.addEventListener('keyup', (e) => {
            const code = e.code;
            if (code === 'ArrowLeft' || code === 'KeyA') keys.left = false;
            if (code === 'ArrowRight' || code === 'KeyD') keys.right = false;
            if (code === 'ArrowUp' || code === 'KeyW') keys.up = false;
            if (code === 'ArrowDown' || code === 'KeyS') keys.down = false;
            if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyF') keys.reflex = false;
            if (code === 'Space' || code === 'KeyR') keys.climb = false;
        });

        // Mobile Touch Controls (Direct Screen Left/Right Steer + Arm-Dodge, Climb & Fly-Reflex buttons)
        if (touchArmLeftBtn) {
            touchArmLeftBtn.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); triggerArmDodge(1); }, { passive: false });
        }
        if (touchArmRightBtn) {
            touchArmRightBtn.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); triggerArmDodge(-1); }, { passive: false });
        }
        if (touchClimbBtn) {
            touchClimbBtn.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); touchState.climb = true; }, { passive: false });
            touchClimbBtn.addEventListener('touchend', (e) => { e.preventDefault(); e.stopPropagation(); touchState.climb = false; }, { passive: false });
            touchClimbBtn.addEventListener('touchcancel', () => { touchState.climb = false; });
        }
        if (touchReflexBtn) {
            touchReflexBtn.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); touchState.reflex = true; }, { passive: false });
            touchReflexBtn.addEventListener('touchend', (e) => { e.preventDefault(); e.stopPropagation(); touchState.reflex = false; }, { passive: false });
            touchReflexBtn.addEventListener('touchcancel', () => { touchState.reflex = false; });
        }

        function updateTouchSteer() {
            let l = false, r = false;
            const halfW = window.innerWidth * 0.5;
            activeTouches.forEach((x) => { if (x < halfW) l = true; else r = true; });
            touchState.left = l;
            touchState.right = r;
        }
        viewport.addEventListener('touchstart', (e) => {
            if (!isRunning || isPaused) return;
            isTouchDevice = true;
            if (touchBar) touchBar.classList.remove('hidden');
            for (let i = 0; i < e.changedTouches.length; i++) activeTouches.set(e.changedTouches[i].identifier, e.changedTouches[i].clientX);
            updateTouchSteer();
        }, { passive: true });
        viewport.addEventListener('touchmove', (e) => {
            if (!isRunning || isPaused) return;
            for (let i = 0; i < e.changedTouches.length; i++) {
                const t = e.changedTouches[i];
                if (activeTouches.has(t.identifier)) activeTouches.set(t.identifier, t.clientX);
            }
            updateTouchSteer();
        }, { passive: true });
        const clearT = (e) => {
            for (let i = 0; i < e.changedTouches.length; i++) activeTouches.delete(e.changedTouches[i].identifier);
            updateTouchSteer();
        };
        viewport.addEventListener('touchend', clearT, { passive: true });
        viewport.addEventListener('touchcancel', clearT, { passive: true });
    }

    window.addEventListener('DOMContentLoaded', init);

    return {
        startNewGame,
        loadWorld,
        triggerArmDodge
    };
})();
