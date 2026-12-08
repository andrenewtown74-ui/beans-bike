// ============================================================================
// BOHNEN-BIKE 3D — THIRD-PERSON CARTOON GAMEPLAY, PHYSICS & INTEGRATIONS
// ============================================================================

// --- FIREBASE SETUP (identisch zu config.js für gemeinsame Highscores & Lightning) ---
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

const Game3D = (() => {
    // --- DOM ELEMENTS ---
    const viewport = document.getElementById('viewport-3d');
    const matrixOverlay = document.getElementById('matrix-overlay');
    const uiLayer = document.getElementById('ui-layer');
    const hud = document.getElementById('hud');
    const hudScoreVal = document.getElementById('hud-score-val');
    const hudLevelVal = document.getElementById('hud-level-val');
    const hudLivesVal = document.getElementById('hud-lives-val');
    const hudSpeedVal = document.getElementById('hud-speed-val');
    const hudProgressFill = document.getElementById('hud-progress-fill');
    const hudProgressBean = document.getElementById('hud-progress-bean');
    const hudCombo = document.getElementById('hud-combo');

    const bannerBox = document.getElementById('banner-box');
    const bannerTitle = document.getElementById('banner-title');
    const bannerSub = document.getElementById('banner-sub');

    const rearWarningsBox = document.getElementById('rear-warnings');
    const rearWarnEls = [
        document.getElementById('rear-warn-right'),  // laneIdx 0 -> x = -3.6 (screen RIGHT)
        document.getElementById('rear-warn-center'), // laneIdx 1 -> x = 0    (screen CENTER)
        document.getElementById('rear-warn-left')    // laneIdx 2 -> x = +3.6 (screen LEFT)
    ];

    const btnStartGame = document.getElementById('btn-start-game');
    const btnToggleMusic = document.getElementById('btn-toggle-music');
    const btnShowHighscores = document.getElementById('btn-show-highscores');
    const startLevelSelect = document.getElementById('start-level-select');

    const cameraBtn = document.getElementById('camera-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const headlightBtn = document.getElementById('headlight-btn');
    const fullscreenBtn = document.getElementById('fullscreen-btn');

    const pausePopup = document.getElementById('pause-popup');
    const pauseResumeBtn = document.getElementById('pause-resume-btn');
    const pauseRestartBtn = document.getElementById('pause-restart-btn');
    const pauseQuitBtn = document.getElementById('pause-quit-btn');

    const highscorePopup = document.getElementById('highscore-popup');
    const closeHighscoreBtn = document.getElementById('close-highscore-btn');
    const fullHighscoreList = document.getElementById('full-highscore-list');

    const namePopup = document.getElementById('name-popup');
    const popupScore = document.getElementById('popup-score');
    const playerNameInput = document.getElementById('player-name-input');
    const saveScoreBtn = document.getElementById('save-score-btn');
    const skipScoreBtn = document.getElementById('skip-score-btn');

    const touchHint = document.getElementById('touch-hint');
    let isTouchDevice = false;
    let touchHintTimer = null;

    // --- STATE ---
    const STARTING_LIVES = 5;
    let currentLevel = 1;
    let lives = STARTING_LIVES;
    let score = 0;
    let combo = 0;
    let comboTimer = 0;
    let isRunning = false;
    let isPaused = false;
    let isCrashing = false;
    let isLevelComplete = false;
    let isGameOver = false;
    let isMenuMusicPlaying = false;
    let isHeadlightOn = false;
    let cameraMode = 0; // 0 = Verfolger, 1 = Schräg-Seite, 2 = Übersicht, 3 = Action
    const CAMERA_NAMES = ['Verfolger', 'Schräg-Seite', 'Übersicht', 'Action'];
    let scoreSubmitted = false;

    // Player 3D physics
    const player = {
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        speed: 19,
        onGround: true,
        coyoteTimer: 0,
        jumpBuffer: 0,
        wheelieTimer: 0,
        invulnTimer: 0,
        slipTimer: 0,
        mudTimer: 0,
        lean: 0,
        pitch: 0,
        steerAngle: 0,
        pedalPhase: 0
    };

    // Crash physics & Dynamic Speed-Distance Camera
    let crashTimer = 0;
    let crashBean = null;
    let crashBeanVel = new THREE.Vector3();
    let camShake = 0;
    let camDistOffset = 0; // + = Bean pulls away on gas, - = Bean moves maximally close on brake!

    // Matrix Bullet-Time Stunt Cam state
    const bulletTime = {
        active: false,
        elapsed: 0,
        duration: 1.15,
        cooldown: 0,
        scale: 1.0,
        orbitDir: 1
    };

    // Entities & Particles
    let playerRig = null;
    let entityGroup = null;
    let particleGroup = null;
    let levelBlueprint = [];
    let nextSpawnIdx = 0;
    let activeEntities = [];
    let activeParticles = [];

    // Input state (Keyboard + Direct-Screen Touch)
    const input = {
        left: false,
        right: false,
        gas: false,
        brake: false,
        wheelie: false
    };
    const touchState = {
        left: false,
        right: false,
        gas: false,
        brake: false,
        wheelie: false
    };
    const activeTouchMap = new Map();
    let lastSpaceTime = 0;
    let doubleSpaceWheelieTimer = 0;
    let wheelieScoreAccum = 0;
    let wasWheelieActive = false;

    let bannerTimeout = null;
    let lastFrameTime = performance.now();

    // ==================== INITIALIZATION ====================
    async function init() {
        Engine3D.init(viewport);

        const scene = Engine3D.getScene();
        entityGroup = new THREE.Group();
        particleGroup = new THREE.Group();
        scene.add(entityGroup);
        scene.add(particleGroup);

        playerRig = Models3D.createPlayerRig();
        scene.add(playerRig.root);

        await loadAndPrepareLevel(1, false);
        bindEvents();

        if ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.matchMedia('(pointer: coarse)').matches) {
            isTouchDevice = true;
        }

        requestAnimationFrame(loop);
    }

    async function loadAndPrepareLevel(levelNum, playMusicNow = true) {
        currentLevel = levelNum;
        clearEntities();
        const { config, objects } = await Levels3D.loadLevel(levelNum);

        // Sort blueprint by spawnDistance and mark unspawned
        levelBlueprint = objects
            .slice()
            .sort((a, b) => (a.spawnDistance || 0) - (b.spawnDistance || 0))
            .map((o) => Object.assign({}, o, { _spawned: false }));
        nextSpawnIdx = 0;

        // Reset player to start of road
        player.x = 0;
        player.z = 0;
        player.y = Levels3D.getTerrainHeight(0);
        player.vx = 0;
        player.vy = 0;
        player.speed = 19;
        player.onGround = true;
        player.coyoteTimer = 0;
        player.jumpBuffer = 0;
        player.wheelieTimer = 0;
        doubleSpaceWheelieTimer = 0;
        wheelieScoreAccum = 0;
        wasWheelieActive = false;
        playerRig.tiltGroup.position.set(0, 0, 0);
        player.invulnTimer = 1.2;
        player.slipTimer = 0;
        player.mudTimer = 0;
        player.lean = 0;
        player.pitch = 0;

        isCrashing = false;
        isLevelComplete = false;
        isGameOver = false;
        bulletTime.active = false;
        bulletTime.scale = 1.0;
        bulletTime.cooldown = 0;
        if (matrixOverlay) matrixOverlay.classList.add('hidden');
        if (crashBean) {
            Engine3D.getScene().remove(crashBean);
            crashBean = null;
        }
        playerRig.bean.visible = true;
        playerRig.longArmL.visible = true;
        playerRig.longArmR.visible = true;
        playerRig.handL.visible = true;
        playerRig.handR.visible = true;
        playerRig.bikeLegL.visible = true;
        playerRig.bikeLegR.visible = true;
        playerRig.shoeOnPedalL.visible = true;
        playerRig.shoeOnPedalR.visible = true;
        playerRig.tiltGroup.rotation.set(0, 0, 0);

        // Automatic headlight in dark levels (Moon & Cave)
        setHeadlight(!!config.theme.headlightOn);

        // Load level music (with automatic fallback if custom Level 9/10 MP3 isn't added yet!)
        if (typeof bgMusic !== 'undefined' && config.music) {
            bgMusic.onerror = () => {
                if (config.fallbackMusic && !bgMusic.src.endsWith(config.fallbackMusic)) {
                    bgMusic.onerror = null;
                    bgMusic.src = config.fallbackMusic;
                    if (isRunning && !isPaused) {
                        bgMusic.play().catch(() => {});
                    }
                }
            };
            bgMusic.src = config.music;
            if (playMusicNow) {
                bgMusic.currentTime = 0;
                if (typeof startMusic === 'function') startMusic();
            }
        }

        updateHUD();
    }

    function setHeadlight(on) {
        isHeadlightOn = on;
        if (playerRig) {
            playerRig.headlightBeam.visible = on;
            playerRig.spotLight.visible = on;
            playerRig.lampLens.material.emissiveIntensity = on ? 1.0 : 0.15;
        }
        if (headlightBtn) {
            headlightBtn.textContent = on ? '💡 Licht: AN' : '💡 Licht: AUS';
        }
    }

    function clearEntities() {
        while (entityGroup.children.length > 0) {
            entityGroup.remove(entityGroup.children[0]);
        }
        activeEntities = [];
        while (particleGroup.children.length > 0) {
            particleGroup.remove(particleGroup.children[0]);
        }
        activeParticles = [];
    }

    // ==================== GAME FLOW ====================
    async function startNewGame(overrideLevel) {
        if (typeof initAudio === 'function') initAudio();
        if (typeof stopMenuMusic === 'function') stopMenuMusic();
        isMenuMusicPlaying = false;
        if (btnToggleMusic) btnToggleMusic.textContent = '🎵 Musik: AUS';

        const chosenLevel = overrideLevel || parseInt(startLevelSelect ? startLevelSelect.value : '1', 10) || 1;
        lives = STARTING_LIVES;
        score = 0;
        combo = 0;
        scoreSubmitted = false;
        isPaused = false;
        if (pauseBtn) pauseBtn.textContent = 'Pause';

        uiLayer.classList.add('hidden');
        if (pausePopup) pausePopup.classList.add('hidden');
        highscorePopup.classList.add('hidden');
        namePopup.classList.add('hidden');
        hud.classList.remove('hidden');
        if (rearWarningsBox) rearWarningsBox.classList.remove('hidden');
        activeTouchMap.clear();
        touchState.left = touchState.right = touchState.gas = touchState.brake = touchState.wheelie = false;

        if (isTouchDevice && touchHint) {
            touchHint.classList.remove('hidden');
            touchHint.style.opacity = '0.78';
            if (touchHintTimer) clearTimeout(touchHintTimer);
            touchHintTimer = setTimeout(() => {
                touchHint.style.opacity = '0';
                setTimeout(() => touchHint.classList.add('hidden'), 650);
            }, 3500);
        }

        await loadAndPrepareLevel(chosenLevel, true);
        isRunning = true;

        const cfg = Levels3D.getActiveConfig();
        const hintSub = isTouchDevice
            ? 'Links/Rechts halten: Lenken · Oben: Gas · Tippen: Jump!'
            : 'Lenke mit A/D · Springe mit Leertaste!';
        showBanner(`LEVEL ${currentLevel}: ${cfg.name.toUpperCase()}`, hintSub, '#ffe047', 2300);
    }

    function showMainMenu() {
        isRunning = false;
        isPaused = false;
        isGameOver = false;
        bulletTime.active = false;
        bulletTime.scale = 1.0;
        if (matrixOverlay) matrixOverlay.classList.add('hidden');
        hud.classList.add('hidden');
        if (rearWarningsBox) rearWarningsBox.classList.add('hidden');
        if (touchHint) touchHint.classList.add('hidden');
        activeTouchMap.clear();
        touchState.left = touchState.right = touchState.gas = touchState.brake = touchState.wheelie = false;
        bannerBox.classList.add('hidden');
        if (pausePopup) pausePopup.classList.add('hidden');
        uiLayer.classList.remove('hidden');
        if (typeof stopMusic === 'function') stopMusic();
    }

    function showBanner(title, sub = '', bgColor = '#ffe047', duration = 1800) {
        if (!bannerBox) return;
        bannerTitle.textContent = title;
        bannerSub.textContent = sub;
        bannerBox.style.background = bgColor;
        bannerBox.classList.remove('hidden');
        if (bannerTimeout) clearTimeout(bannerTimeout);
        if (duration > 0) {
            bannerTimeout = setTimeout(() => bannerBox.classList.add('hidden'), duration);
        }
    }

    function showComboToast(text, bg = '#f472b6') {
        if (!hudCombo) return;
        hudCombo.textContent = text;
        hudCombo.style.background = bg;
        hudCombo.classList.remove('hidden');
        hudCombo.style.animation = 'none';
        void hudCombo.offsetWidth;
        hudCombo.style.animation = 'popToast 0.3s ease';
        comboTimer = 1.6;
    }

    // ==================== ENTITY SPAWNING ====================
    const MAX_LEVEL = 10;
    const VEHICLE_TYPES = ['car', 'snowcat', 'rover', 'jeep', 'borer', 'minecart', 'taxi', 'uber', 'monster_truck', 'ufo', 'beach_buggy', 'ice_cream_truck'];
    const ONCOMING_TYPES = ['cyclist', 'escooter', 'striker', 'goalkeeper', 'crab'];
    const CATCHABLE_TYPES = ['wasp', 'bird', 'pigeon', 'pelican', 'bat', 'monkey', 'soccer_ball', 'phoenix', 'shooting_star', 'beach_ball'];
    const FALLING_TYPES = ['meteorite', 'falling_rock', 'fireball'];
    const ROAD_OBS_TYPES = ['block', 'ice_block', 'round', 'ramp', 'crater', 'mud', 'chasm', 'water', 'liana_bridge'];

    function spawnUpcomingEntities() {
        const lookAheadZ = player.z + 115;

        for (let i = 0; i < levelBlueprint.length; i++) {
            const item = levelBlueprint[i];
            if (item._spawned) continue;
            const rawZ = (item.spawnDistance || 0) * Levels3D.WORLD_SCALE;
            if (rawZ > lookAheadZ) break; // sorted ascending, nothing further can trigger yet!

            const isVeh = VEHICLE_TYPES.includes(item.type);
            const isCrazyWrongWay = isVeh && (item.id % 6 === 4);
            if (isVeh && !isCrazyWrongWay) {
                // One-way vehicle spawns BEHIND the player once the player reaches its trigger distance!
                if (rawZ <= player.z + 8) {
                    item._spawned = true;
                    createEntityFromBlueprint(item, rawZ, false);
                }
            } else {
                item._spawned = true;
                createEntityFromBlueprint(item, rawZ, isCrazyWrongWay);
            }
        }
    }

    function createEntityFromBlueprint(item, spawnZ, isCrazyWrongWay = false) {
        const type = item.type;
        const laneIdx = (item.id !== undefined ? (item.id * 7 + currentLevel * 3) : Math.floor(Math.random() * 3)) % 3;
        const laneX = Levels3D.LANES[laneIdx];
        const groundY = Levels3D.getTerrainHeight(spawnZ);

        if (VEHICLE_TYPES.includes(type)) {
            const mesh = Models3D.createVehicle(type, item.color);
            // EINBAHNSTRASSE: ~85% of vehicles roar up FROM BEHIND in the same direction;
            // only rare crazy wrong-way drivers ("Geisterfahrer") come from ahead!
            const oncoming = isCrazyWrongWay;
            const actualZ = oncoming ? (player.z + 115) : (player.z - 26);
            const actualGroundY = Levels3D.getTerrainHeight(actualZ);
            const x = laneX;
            const baseVz = oncoming
                ? -(15 + (item.speed || 1.5) * 5.2) // Crazy fast wrong-way Geisterfahrer!
                : (25 + (item.speed || 1.5) * 4.2); // Fast one-way traffic catching up from behind!
            mesh.position.set(x, actualGroundY, actualZ);
            if (oncoming) mesh.rotation.y = Math.PI;
            entityGroup.add(mesh);

            if (oncoming) {
                showComboToast('🚨 ACHTUNG: GEISTERFAHRER!', '#ef4444');
                playCarHorn(620);
            } else {
                playCarHorn(360);
            }

            activeEntities.push({
                kind: 'vehicle',
                type,
                mesh,
                color: item.color || (type === 'taxi' ? '#f8fafc' : type === 'snowcat' ? '#ea580c' : type === 'jeep' ? '#4d7c0f' : type === 'uber' ? '#18181b' : type === 'beach_buggy' ? '#06b6d4' : type === 'ice_cream_truck' ? '#fbcfe8' : type === 'minecart' ? '#facc15' : '#ef4444'),
                oncoming,
                fromBehind: !oncoming,
                laneIdx,
                x,
                targetX: x,
                y: actualGroundY,
                z: actualZ,
                vx: 0,
                vy: 0,
                baseVz,
                vz: baseVz,
                airborne: false,
                flipX: 0,
                flipZ: 0,
                flipVelX: 0,
                flipVelZ: 0,
                slipTimer: 0,
                destroyed: false,
                speedMult: 1.0,
                targetSpeedMult: 1.0,
                speedMode: 'cruise',
                speedTimer: 1.2 + Math.random() * 1.4,
                swerveTimer: oncoming ? (0.8 + Math.random() * 1.0) : (1.5 + Math.random() * 1.5),
                swerveDir: 0,
                telegraphTimer: 0,
                swerveCount: 0,
                width: mesh.userData.width,
                height: mesh.userData.height,
                length: mesh.userData.length,
                roofY: mesh.userData.roofY,
                scored: false,
                bounced: false
            });
        } else if (ONCOMING_TYPES.includes(type)) {
            const isVeh = type === 'cyclist' || type === 'escooter';
            const mesh = isVeh ? Models3D.createVehicle(type) : Models3D.createAnimalOrHazard(type);
            mesh.rotation.y = Math.PI;
            mesh.position.set(laneX, groundY, spawnZ);
            entityGroup.add(mesh);

            activeEntities.push({
                kind: 'oncoming',
                type,
                mesh,
                laneIdx,
                x: laneX,
                targetX: laneX,
                baseX: laneX,
                y: groundY,
                z: spawnZ,
                vz: (type === 'goalkeeper' || type === 'crab') ? 0 : -(9.5 + (item.speed || 1.5) * 4.2),
                swerveTimer: 0.7 + Math.random() * 1.1,
                width: isVeh ? 1.2 : 1.1,
                height: 1.7,
                length: isVeh ? 2.0 : 1.1,
                phase: Math.random() * Math.PI * 2,
                scored: false
            });
        } else if (type === 'star_ring') {
            const mesh = Models3D.createAnimalOrHazard('star_ring');
            mesh.position.set(laneX * 0.5, groundY, spawnZ);
            entityGroup.add(mesh);
            activeEntities.push({
                kind: 'star_ring',
                type,
                mesh,
                x: laneX * 0.5,
                y: groundY,
                z: spawnZ,
                scored: false
            });
        } else if (type === 'soccer_goal') {
            const mesh = Models3D.createAnimalOrHazard('soccer_goal');
            mesh.position.set(0, groundY, spawnZ);
            entityGroup.add(mesh);
            activeEntities.push({
                kind: 'goal',
                type,
                mesh,
                x: 0,
                y: groundY,
                z: spawnZ,
                width: 6.0,
                height: 3.6,
                length: 2.0,
                scored: false
            });
        } else if (CATCHABLE_TYPES.includes(type)) {
            const mesh = Models3D.createAnimalOrHazard(type);
            const isMonkey = type === 'monkey';
            const ropeLen = mesh.userData.ropeLen || 10.2;
            const flyHeight = (type === 'soccer_ball' || type === 'beach_ball') ? 0.68 : (isMonkey ? (ropeLen + 1.55) : (1.7 + (item.spawnY || 40) * 0.025));
            const startX = isMonkey ? 0 : laneX;
            mesh.position.set(startX, groundY + flyHeight, spawnZ);
            entityGroup.add(mesh);

            activeEntities.push({
                kind: 'catchable',
                type,
                mesh,
                x: startX,
                baseX: startX,
                y: groundY + flyHeight,
                flyHeight,
                ropeLen,
                z: spawnZ,
                vz: isMonkey ? 0 : ((type === 'soccer_ball' || type === 'beach_ball') ? -(5 + (item.speed || 1) * 4) : -(3 + (item.speed || 1.2) * 2.5)),
                swingSpeed: 2.1 + (item.speed || 1.4) * 0.55,
                radius: mesh.userData.radius || 0.95,
                phase: Math.random() * Math.PI * 2,
                caught: false,
                poopTimer: 1.2 + Math.random() * 1.4
            });
        } else if (FALLING_TYPES.includes(type)) {
            const isMet = type === 'meteorite' || type === 'fireball';
            const mesh = Models3D.createAnimalOrHazard(type);
            const targetX = laneX;
            const targetZ = spawnZ;

            // Meteorites streak DIAGONALLY across the dark lunar sky toward the target zone!
            const sideDrift = isMet ? ((item.id % 2 === 0 ? 1 : -1) * 14) : 0;
            const zDrift = isMet ? 18 : 0;
            const startY = groundY + (isMet ? 28 : 22);
            const fallDuration = isMet ? 1.45 : 1.3;

            const startX = targetX + sideDrift;
            const startZ = targetZ + zDrift;
            mesh.position.set(startX, startY, startZ);
            if (isMet) mesh.visible = false; // Appears blazing out of the sky as you approach!
            entityGroup.add(mesh);

            // Red pulsing warning ring on the road at exact impact zone!
            const warnRing = new THREE.Mesh(
                new THREE.RingGeometry(0.95, 1.65, 20),
                new THREE.MeshBasicMaterial({ color: isMet ? 0xff4500 : 0xef4444, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
            );
            warnRing.rotation.x = -Math.PI / 2;
            warnRing.position.set(targetX, groundY + 0.12, targetZ);
            entityGroup.add(warnRing);

            const vx = -sideDrift / fallDuration;
            const vy = -(startY - (groundY + 0.75)) / fallDuration;
            const vz = -zDrift / fallDuration;

            // Orient the comet tail directly opposite the diagonal incoming flight vector!
            const tail = mesh.getObjectByName('meteorTail');
            if (tail) {
                const oppDir = new THREE.Vector3(-vx, -vy, -vz).normalize();
                tail.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), oppDir);
            }

            activeEntities.push({
                kind: 'falling',
                type,
                mesh,
                warnRing,
                x: startX,
                y: startY,
                z: startZ,
                targetX,
                targetZ,
                vx,
                vy,
                vz,
                radius: 1.08,
                activeFall: false,
                landed: false,
                scored: false
            });
        } else if (ROAD_OBS_TYPES.includes(type)) {
            const isFullWidth = ['chasm', 'water', 'liana_bridge'].includes(type);
            const w = isFullWidth ? 11.4 : Math.max(1.8, Math.min(4.2, (item.width || 40) * 0.058));
            const h = Math.max(0.85, Math.min(2.1, (item.height || 20) * 0.055));
            const length = isFullWidth ? Math.max(5.5, (item.width || 120) * 0.055) : w;
            const x = isFullWidth ? 0 : laneX;

            const mesh = Models3D.createRoadObstacle(type, isFullWidth ? length : w, h, item.color);
            mesh.position.set(x, groundY, spawnZ);
            entityGroup.add(mesh);

            activeEntities.push({
                kind: 'obstacle',
                type,
                mesh,
                x,
                y: groundY,
                z: spawnZ,
                width: mesh.userData.width || w,
                height: mesh.userData.height || h,
                length: mesh.userData.length || 1.8,
                scored: false,
                triggered: false
            });

            // In Level 7 Beach, spawn a leaping cartoon shark in water crossings!
            if (type === 'water') {
                const sharkMesh = Models3D.createAnimalOrHazard('shark');
                const sx = Levels3D.LANES[Math.floor(Math.random() * 3)];
                sharkMesh.position.set(sx, groundY - 1.5, spawnZ);
                entityGroup.add(sharkMesh);
                activeEntities.push({
                    kind: 'shark',
                    type: 'shark',
                    mesh: sharkMesh,
                    x: sx,
                    y: groundY - 1.5,
                    z: spawnZ,
                    phase: Math.random() * Math.PI * 2,
                    radius: 1.05,
                    scored: false
                });
            }
        }
    }

    function spawnPigeonPoop(x, y, z) {
        const splat = Models3D.createRoadObstacle('poop_splat', 2.2, 0.15, '#f1f5f9');
        const gy = Levels3D.getTerrainHeight(z);
        splat.position.set(x, gy, z);
        entityGroup.add(splat);
        activeEntities.push({
            kind: 'obstacle',
            type: 'poop_splat',
            mesh: splat,
            x,
            y: gy,
            z,
            width: 2.2,
            height: 0.2,
            length: 2.2,
            scored: true,
            triggered: false
        });
    }

    // ==================== CARTOON PARTICLES & 3D DEBRIS ("FETZEN") ====================
    function spawnBurst(x, y, z, color, count = 12, speed = 7) {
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
                life: 0.55 + Math.random() * 0.4,
                maxLife: 0.95,
                gravity: 16
            });
        }
    }

    function spawnDebrisShreds(x, y, z, bodyColor = '#ef4444', baseVz = 0) {
        // 1) Flying 3D metal car panels / bumpers / shreds ("Fetzen") in the vehicle's color!
        const shredColors = [bodyColor, '#facc15', '#94a3b8', '#334155', bodyColor];
        for (let i = 0; i < 12; i++) {
            const w = 0.28 + Math.random() * 0.48;
            const h = 0.08 + Math.random() * 0.18;
            const d = 0.25 + Math.random() * 0.45;
            const col = shredColors[i % shredColors.length];
            const panel = new THREE.Mesh(
                new THREE.BoxGeometry(w, h, d),
                Engine3D.toonMaterial(col)
            );
            Engine3D.addOutline(panel, 1.12);
            panel.position.set(x + (Math.random() - 0.5) * 1.4, y + 0.6 + Math.random() * 0.8, z + (Math.random() - 0.5) * 1.6);
            particleGroup.add(panel);
            activeParticles.push({
                mesh: panel,
                vx: (Math.random() - 0.5) * 15,
                vy: 6.5 + Math.random() * 10,
                vz: baseVz * 0.35 + (Math.random() - 0.5) * 12,
                rx: (Math.random() - 0.5) * 16,
                ry: (Math.random() - 0.5) * 16,
                rz: (Math.random() - 0.5) * 16,
                bounce: true,
                life: 1.5 + Math.random() * 0.7,
                maxLife: 2.2,
                gravity: 26
            });
        }

        // 2) 4 Flying rubber tires bouncing across the asphalt!
        for (let w = 0; w < 4; w++) {
            const tire = new THREE.Mesh(
                new THREE.CylinderGeometry(0.36, 0.36, 0.24, 10),
                Engine3D.toonMaterial('#1f2937')
            );
            tire.rotation.z = Math.PI / 2;
            Engine3D.addOutline(tire, 1.12);
            tire.position.set(x + (w % 2 === 0 ? -0.9 : 0.9), y + 0.5, z + (w < 2 ? -1.0 : 1.0));
            particleGroup.add(tire);
            activeParticles.push({
                mesh: tire,
                vx: (w % 2 === 0 ? -1 : 1) * (4 + Math.random() * 6),
                vy: 7 + Math.random() * 6,
                vz: baseVz * 0.4 + (Math.random() - 0.5) * 10,
                rx: (Math.random() - 0.5) * 18,
                ry: (Math.random() - 0.5) * 10,
                rz: (Math.random() - 0.5) * 14,
                bounce: true,
                life: 1.8 + Math.random() * 0.5,
                maxLife: 2.3,
                gravity: 24
            });
        }

        // 3) Fiery cartoon explosion sparks + puffy smoke!
        spawnBurst(x, y + 1.0, z, 0xf97316, 10, 9);
        spawnBurst(x, y + 1.2, z, 0xfacc15, 10, 11);
        spawnBurst(x, y + 1.4, z, 0xe2e8f0, 8, 6);
    }

    function destroyVehicle(v, toastMsg = '💥 BLECHSCHADEN!') {
        if (!v || v.destroyed) return;
        v.destroyed = true;
        entityGroup.remove(v.mesh);
        spawnDebrisShreds(v.x, v.y, v.z, v.color || '#ef4444', v.vz || 0);

        const dist = Math.abs(v.z - player.z);
        if (dist < 65) {
            if (typeof playCrash === 'function') playCrash();
            if (dist < 38) camShake = Math.max(camShake, 0.35);
            showComboToast(toastMsg, '#f97316');
        }
    }

    function spawnBubbleParticle(x, y, z) {
        const bub = Models3D.createSoapBubble();
        bub.position.set(x, y, z);
        particleGroup.add(bub);
        activeParticles.push({
            mesh: bub,
            vx: (Math.random() - 0.5) * 1.8,
            vy: 4.5,
            vz: 2.0,
            life: 2.2,
            maxLife: 2.2,
            gravity: -0.6 // floats upward!
        });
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
            p.vy -= p.gravity * dt;
            p.mesh.position.x += p.vx * dt;
            p.mesh.position.y += p.vy * dt;
            p.mesh.position.z += p.vz * dt;
            if (p.rx) p.mesh.rotation.x += p.rx * dt;
            if (p.ry) p.mesh.rotation.y += p.ry * dt;
            if (p.rz) p.mesh.rotation.z += p.rz * dt;
            if (p.bounce) {
                const gy = Levels3D.getTerrainHeight(p.mesh.position.z);
                if (p.mesh.position.y < gy + 0.16) {
                    p.mesh.position.y = gy + 0.16;
                    p.vy = Math.abs(p.vy) * 0.46;
                    p.vx *= 0.78;
                    p.vz *= 0.78;
                }
            }
            const s = Math.min(1, p.life / (p.maxLife * 0.32));
            p.mesh.scale.setScalar(Math.max(0.05, s));
        }
    }

    // ==================== CRASH & LIFE LOSS ====================
    function triggerCrash(reason) {
        if (isCrashing || player.invulnTimer > 0 || isLevelComplete) return;
        isCrashing = true;
        bulletTime.active = false;
        bulletTime.scale = 1.0;
        if (matrixOverlay) matrixOverlay.classList.add('hidden');
        crashTimer = 1.95;
        combo = 0;
        camShake = 0.7;
        lives--;

        if (typeof playCrash === 'function') playCrash();
        spawnBurst(player.x, player.y + 1.2, player.z, 0xfacc15, 18, 9);
        spawnBurst(player.x, player.y + 1.2, player.z, 0xef4444, 12, 7);

        // Launch the Cartoon Bean flying & spinning with wildly whipping Schlapper-Arme!
        playerRig.bean.visible = false;
        playerRig.longArmL.visible = false;
        playerRig.longArmR.visible = false;
        playerRig.handL.visible = false;
        playerRig.handR.visible = false;
        playerRig.bikeLegL.visible = false;
        playerRig.bikeLegR.visible = false;
        playerRig.shoeOnPedalL.visible = false;
        playerRig.shoeOnPedalR.visible = false;
        crashBean = Models3D.createBeanCharacter(true);
        crashBean.position.set(player.x, player.y + 1.4, player.z - 0.8);
        crashBean.userData.crashElapsed = 0;
        crashBean.userData.bounces = 0;
        Engine3D.getScene().add(crashBean);
        crashBeanVel.set((Math.random() - 0.5) * 6, 12.2, Math.max(8, player.speed * 0.55));

        updateHUD();

        if (lives <= 0) {
            isGameOver = true;
            showBanner('💥 GAME OVER!', `${reason} — Endstand: ${score} Punkte`, '#ef4444', 0);
            if (typeof stopMusic === 'function') stopMusic();
        } else {
            showBanner('💥 CRASH!', `${reason} · Noch ${lives} Leben`, '#fb923c', 1450);
        }
    }

    function playCarHorn(freq = 420) {
        if (typeof audioCtx === 'undefined' || !audioCtx || audioCtx.state !== 'running') return;
        try {
            const now = audioCtx.currentTime;
            [0, 0.11].forEach((offset) => {
                const osc = audioCtx.createOscillator();
                const gain = audioCtx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(freq, now + offset);
                gain.gain.setValueAtTime(0.055, now + offset);
                gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.085);
                osc.connect(gain);
                gain.connect(audioCtx.destination);
                osc.start(now + offset);
                osc.stop(now + offset + 0.09);
            });
        } catch (e) {}
    }

    function playMatrixWhoosh() {
        if (typeof audioCtx === 'undefined' || !audioCtx || audioCtx.state !== 'running') return;
        try {
            const now = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(220, now);
            osc.frequency.exponentialRampToValueAtTime(48, now + 0.45);
            osc.frequency.exponentialRampToValueAtTime(160, now + 1.05);
            gain.gain.setValueAtTime(0.18, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 1.1);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now + 1.12);
        } catch (e) {}
    }

    function triggerMatrixBulletTime(label = '🕶️ MATRIX STUNT!', force = false) {
        if (isCrashing || isLevelComplete || isGameOver) return;
        if (!force && (bulletTime.active || bulletTime.cooldown > 0)) return;
        bulletTime.active = true;
        bulletTime.elapsed = 0;
        bulletTime.duration = 1.15;
        bulletTime.cooldown = 4.2;
        bulletTime.orbitDir = Math.random() > 0.5 ? 1 : -1;
        if (matrixOverlay) matrixOverlay.classList.remove('hidden');
        showComboToast(label, '#10b981');
        playMatrixWhoosh();
    }

    function triggerJump(strengthMultiplier = 1.0) {
        const cfg = Levels3D.getActiveConfig();
        player.vy = cfg.physics.jumpVelocity * strengthMultiplier;
        player.onGround = false;
        player.coyoteTimer = 0;
        player.jumpBuffer = 0;
        if (typeof playJump === 'function') playJump();
        spawnBurst(player.x, player.y + 0.15, player.z - 0.4, 0xffffff, 6, 3.5);
    }

    // ==================== MAIN UPDATE ====================
    function updateGameplay(dt, timeSec) {
        const cfg = Levels3D.getActiveConfig();
        const phys = cfg.physics;

        if (comboTimer > 0) {
            comboTimer -= dt;
            if (comboTimer <= 0 && hudCombo) hudCombo.classList.add('hidden');
        }
        if (camShake > 0) camShake = Math.max(0, camShake - dt * 1.8);

        // Handle crash animation
        if (isCrashing) {
            crashTimer -= dt;
            playerRig.tiltGroup.rotation.z += dt * 4.5;
            playerRig.tiltGroup.rotation.x += dt * 2.5;
            if (crashBean) {
                crashBean.userData.crashElapsed = (crashBean.userData.crashElapsed || 0) + dt;
                crashBeanVel.y -= 26 * dt;
                crashBean.position.addScaledVector(crashBeanVel, dt);
                const gy = Levels3D.getTerrainHeight(crashBean.position.z);
                if (crashBean.position.y < gy + 0.42) {
                    crashBean.position.y = gy + 0.42;
                    if (Math.abs(crashBeanVel.y) > 3.0) {
                        crashBean.userData.bounces = (crashBean.userData.bounces || 0) + 1;
                        spawnBurst(crashBean.position.x, gy + 0.4, crashBean.position.z, 0xfacc15, 8, 6);
                        if (typeof playHit === 'function') playHit();
                    }
                    crashBeanVel.y *= -0.45;
                    crashBeanVel.x *= 0.72;
                    crashBeanVel.z *= 0.72;
                }
                const speedMag = crashBeanVel.length();
                const spinFactor = Math.min(1.2, speedMag * 0.08 + 0.15);
                crashBean.rotation.x += dt * 7.5 * spinFactor;
                crashBean.rotation.z += dt * 5.8 * spinFactor;
                crashBean.rotation.y += dt * 4.2 * spinFactor;

                // WILDLY WHIPPING, FLYING RAGDOLL SCHLAPPER-ARME + FLAILING LEGS!
                animateCrashFlailingArms(crashBean, timeSec, speedMag);
            }

            if (crashTimer <= 0) {
                if (isGameOver) {
                    isRunning = false;
                    showNamePopup();
                } else {
                    // Recover cleanly with invulnerability flash
                    isCrashing = false;
                    player.invulnTimer = 2.2;
                    player.speed = 16;
                    player.vx = 0;
                    player.vy = 0;
                    player.y = Levels3D.getTerrainHeight(player.z);
                    player.onGround = true;
                    playerRig.bean.visible = true;
                    playerRig.longArmL.visible = true;
                    playerRig.longArmR.visible = true;
                    playerRig.handL.visible = true;
                    playerRig.handR.visible = true;
                    playerRig.bikeLegL.visible = true;
                    playerRig.bikeLegR.visible = true;
                    playerRig.shoeOnPedalL.visible = true;
                    playerRig.shoeOnPedalR.visible = true;
                    playerRig.tiltGroup.rotation.set(0, 0, 0);
                    playerRig.tiltGroup.position.set(0, 0, 0);
                    doubleSpaceWheelieTimer = 0;
                    if (crashBean) {
                        Engine3D.getScene().remove(crashBean);
                        crashBean = null;
                    }
                }
            }
            updateParticles(dt);
            return;
        }

        // Handle Level Complete celebration (hands let go & wave long floppy arms overhead!)
        if (isLevelComplete) {
            player.speed = Math.max(0, player.speed - 14 * dt);
            player.z += player.speed * dt;
            player.y = Levels3D.getTerrainHeight(player.z);
            animateBeanWiggle(timeSec * 12, 1.5, timeSec);
            playerRig.bean.position.y = 1.08 + Math.abs(Math.sin(timeSec * 10)) * 0.42;
            updateLongArms(dt, timeSec, true);
            updateParticles(dt);
            return;
        }

        // --- PLAYER CONTROLS & PHYSICS ---
        if (player.invulnTimer > 0) player.invulnTimer -= dt;
        if (player.slipTimer > 0) player.slipTimer -= dt;
        if (player.mudTimer > 0) player.mudTimer -= dt;

        // Forward Speed & Stunt Wheelie (PC: Double-Space or Shift; Touch: Both Left + Right!)
        const isGasActive = input.gas || touchState.gas;
        const isBrakeActive = input.brake || touchState.brake;
        if (doubleSpaceWheelieTimer > 0) doubleSpaceWheelieTimer = Math.max(0, doubleSpaceWheelieTimer - dt);
        const isWheelieCommand = input.wheelie || touchState.wheelie || doubleSpaceWheelieTimer > 0;

        let targetSpeed = 20;
        if (isGasActive) targetSpeed = 30;
        else if (isBrakeActive) targetSpeed = 10;

        if (isWheelieCommand && player.onGround) {
            targetSpeed += 5.5;
            player.wheelieTimer = Math.min(1, player.wheelieTimer + dt * 6.5);
            if (!wasWheelieActive) {
                wasWheelieActive = true;
                showComboToast('🔥 WHEEEELIE!!', '#f97316');
                if (typeof playJump === 'function') playJump();
            }
            // Rear-tire stunt sparks & live Wheelie style bonus points!
            if (Math.random() < 0.45) {
                spawnBurst(player.x, player.y + 0.12, player.z - 1.35, Math.random() > 0.4 ? 0xfacc15 : 0xf97316, 1, 3.5);
            }
            wheelieScoreAccum += dt;
            if (wheelieScoreAccum >= 0.45) {
                wheelieScoreAccum -= 0.45;
                score += 15;
            }
        } else {
            player.wheelieTimer = Math.max(0, player.wheelieTimer - dt * 5.5);
            if (player.wheelieTimer <= 0.05) {
                wasWheelieActive = false;
                wheelieScoreAccum = 0;
            }
        }
        if (player.mudTimer > 0) targetSpeed *= 0.55;

        player.speed += (targetSpeed - player.speed) * Math.min(1, dt * 4.5);
        player.z += player.speed * dt;

        // Steering Left / Right (note: camera looks toward +Z, so +X is screen-LEFT, -X is screen-RIGHT! Let's map intuitively!)
        let steerInput = 0;
        if (input.left || touchState.left) steerInput += 1;
        if (input.right || touchState.right) steerInput -= 1;

        if (player.slipTimer > 0) {
            // Pigeon poop slippery spin wobble!
            steerInput += Math.sin(timeSec * 22) * 1.4;
        }

        const lateralMax = 12.5;
        const targetVx = steerInput * lateralMax;
        player.vx += (targetVx - player.vx) * Math.min(1, dt * 11);
        player.x += player.vx * dt;

        // Clamp within road curbs
        const maxSide = Levels3D.HALF_ROAD - 0.95;
        if (player.x > maxSide) { player.x = maxSide; player.vx = 0; }
        if (player.x < -maxSide) { player.x = -maxSide; player.vx = 0; }

        // Jumping (with coyote time + jump buffer)
        if (player.onGround) {
            player.coyoteTimer = 0.12;
        } else {
            player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
        }
        if (player.jumpBuffer > 0) {
            player.jumpBuffer -= dt;
            if (player.coyoteTimer > 0) {
                triggerJump(1.0);
            }
        }

        // Gravity & Ground Collision
        const terrainY = Levels3D.getTerrainHeight(player.z);
        player.vy -= phys.gravity * dt;
        player.y += player.vy * dt;

        if (player.y <= terrainY) {
            player.y = terrainY;
            player.vy = 0;
            player.onGround = true;
        } else {
            player.onGround = false;
        }

        // Visual Bike Tilt, Pitch, Steering, Pedaling & Flashing Invulnerability
        const targetLean = -player.vx * 0.032;
        player.lean += (targetLean - player.lean) * Math.min(1, dt * 10);

        const slopeAngle = Math.atan(Levels3D.getTerrainSlope(player.z));
        let targetPitch = -slopeAngle;
        if (!player.onGround) {
            targetPitch = -Math.max(-0.55, Math.min(0.55, player.vy * 0.038));
        } else if (player.wheelieTimer > 0.02) {
            // Dramatic sky-high 38° stunt wheelie!
            targetPitch = -slopeAngle - 0.66 * player.wheelieTimer;
        }
        player.pitch += (targetPitch - player.pitch) * Math.min(1, dt * 11);

        // Keep rear wheel axle (y=0.48, z=-1.35) glued cleanly to the road during wheelie pitch-up!
        const wheelieLiftY = player.onGround
            ? Math.max(0, 0.48 - (0.48 * Math.cos(player.pitch) + 1.35 * Math.sin(player.pitch)))
            : 0;

        playerRig.root.position.set(player.x, player.y, player.z);
        playerRig.tiltGroup.position.set(0, wheelieLiftY, 0);
        playerRig.tiltGroup.rotation.z = player.lean;
        playerRig.tiltGroup.rotation.x = player.pitch;
        playerRig.tiltGroup.rotation.y = player.slipTimer > 0 ? Math.sin(timeSec * 18) * 0.65 : 0;
        playerRig.frontAssembly.rotation.y = steerInput * 0.32;

        // Spin wheels & crank & Bean's pedaling legs + JUICY POPO WIGGLE!
        const wheelSpin = player.speed * dt * 2.2;
        playerRig.rearWheel.rotation.x += wheelSpin;
        playerRig.frontWheel.rotation.x += wheelSpin;
        playerRig.crank.rotation.x += wheelSpin * 0.72;
        player.pedalPhase += wheelSpin * 0.72;

        const energy = Math.min(2.0, (player.speed / 18) + (player.wheelieTimer * 0.65) + (!player.onGround ? 0.35 : 0));
        animateBeanWiggle(player.pedalPhase, energy, timeSec);
        updateLongArms(dt, timeSec, false);

        // Ground shadow blob stays on road surface beneath the long bike!
        const heightAboveGround = Math.max(0, player.y - terrainY);
        playerRig.shadowBlob.position.y = -heightAboveGround + 0.06;
        const shadowScale = Math.max(0.35, 1.0 - heightAboveGround * 0.11);
        playerRig.shadowBlob.scale.set(0.9 * shadowScale, 1.95 * shadowScale, 1.0);

        // Invulnerability blink
        playerRig.tiltGroup.visible = (player.invulnTimer <= 0) || (Math.floor(timeSec * 16) % 2 === 0);

        // --- SPAWN & UPDATE ENTITIES ---
        spawnUpcomingEntities();
        updateEntities(dt, timeSec);
        updateParticles(dt);

        // --- CHECK FINISH LINE ---
        if (player.z >= phys.levelLength) {
            completeCurrentLevel();
        }

        updateHUD();
    }

    const ENTITY_LABELS_DE = {
        car: 'Auto',
        snowcat: 'Pistenraupe',
        rover: 'Mond-Rover',
        jeep: 'Dschungel-Jeep',
        borer: 'Tunnelbohrer',
        minecart: 'Gold-Lore',
        taxi: 'Pariser Taxi',
        uber: 'Uber',
        monster_truck: 'Monster-Truck',
        ufo: 'UFO',
        beach_buggy: 'Strand-Buggy',
        ice_cream_truck: 'Eiswagen',
        crab: 'Riesen-Krabbe',
        cyclist: 'Radfahrer',
        escooter: 'E-Roller',
        striker: 'Stürmer',
        goalkeeper: 'Torwart'
    };

    function updateEntities(dt, timeSec) {
        const pHalfW = 0.55;
        const pHalfL = 0.95;

        // Track rear-mirror lane warnings for fast one-way vehicles approaching from behind!
        const rearWarnActive = [false, false, false];
        const rearWarnLabel = ['', '', ''];

        for (let i = activeEntities.length - 1; i >= 0; i--) {
            const e = activeEntities[i];

            // Clean up entities far behind OR way far ahead of player
            const behindCutoff = (e.kind === 'vehicle' && e.fromBehind) ? (player.z - 42) : (player.z - 28);
            const aheadCutoff = (e.kind === 'vehicle' && e.fromBehind) ? (player.z + 150) : Infinity;
            if (e.z < behindCutoff || e.z > aheadCutoff) {
                entityGroup.remove(e.mesh);
                if (e.warnRing) entityGroup.remove(e.warnRing);
                activeEntities.splice(i, 1);
                continue;
            }

            // Movement & Animation per kind
            if (e.kind === 'vehicle') {
                if (e.destroyed) {
                    activeEntities.splice(i, 1);
                    continue;
                }

                const distAhead = e.z - player.z;
                const grav = Levels3D.getActiveConfig().physics.gravity;
                if (e.slipTimer > 0) e.slipTimer -= dt;

                // Show Rear-Mirror Lane Warning while a fast one-way vehicle is roaring up from behind!
                if (e.fromBehind && distAhead < -1.5 && distAhead > -28 && e.vz > player.speed * 0.85) {
                    const laneIdxWarn = e.x < -1.8 ? 0 : (e.x > 1.8 ? 2 : 1);
                    rearWarnActive[laneIdxWarn] = true;
                    rearWarnLabel[laneIdxWarn] = `⚠️ ${(ENTITY_LABELS_DE[e.type] || 'AUTO').toUpperCase()} (${Math.max(1, Math.round(-distAhead))}m)`;
                }

                // 1) Dynamic Power: Sudden Turbo Acceleration or Hard Braking (only while on road!)
                e.speedTimer -= dt;
                if (!e.airborne && e.speedTimer <= 0 && distAhead > 6 && distAhead < 85) {
                    e.speedTimer = 1.0 + Math.random() * 1.4;
                    const roll = Math.random();
                    if (roll < 0.44) {
                        e.speedMode = 'turbo';
                        e.targetSpeedMult = 1.45 + Math.random() * 0.40;
                    } else if (roll < 0.80) {
                        e.speedMode = 'brake';
                        e.targetSpeedMult = 0.35 + Math.random() * 0.25;
                    } else {
                        e.speedMode = 'cruise';
                        e.targetSpeedMult = 1.0;
                    }
                }
                e.speedMult += (e.targetSpeedMult - e.speedMult) * Math.min(1, dt * 5.5);
                e.vz = e.baseVz * e.speedMult;
                e.z += e.vz * dt;

                // Visual exhaust puffs on turbo boost & bright red brake bar when slamming brakes
                const brakeBar = e.mesh.getObjectByName('brakeBar');
                if (brakeBar) brakeBar.visible = (e.speedMode === 'brake' && !e.airborne);
                if (e.speedMode === 'turbo' && !e.airborne && distAhead > -6 && distAhead < 65 && Math.random() < 0.28) {
                    const exhaustZ = e.oncoming ? (e.z + e.length * 0.5) : (e.z - e.length * 0.5);
                    spawnBurst(e.x, e.y + 0.45, exhaustZ, 0xe2e8f0, 1, 2.5);
                }

                // 2) Sudden Lane Swerve Left or Right (with brief amber blinker + cheeky horn!)
                e.swerveTimer -= dt;
                if (!e.airborne && e.telegraphTimer > 0) {
                    e.telegraphTimer -= dt;
                    if (e.telegraphTimer <= 0 && e.swerveDir !== 0) {
                        const nextLane = Math.max(0, Math.min(2, e.laneIdx + e.swerveDir));
                        e.laneIdx = nextLane;
                        e.targetX = Levels3D.LANES[nextLane];
                        spawnBurst(e.x, e.y + 0.2, e.z, 0xf8fafc, 5, 3.8);
                    }
                } else if (!e.airborne && e.swerveTimer <= 0 && e.swerveCount < 2 && distAhead > 15 && distAhead < 58) {
                    const candidates = [];
                    if (e.laneIdx > 0) candidates.push(-1);
                    if (e.laneIdx < 2) candidates.push(1);
                    if (candidates.length > 0) {
                        e.swerveDir = candidates[Math.floor(Math.random() * candidates.length)];
                        e.telegraphTimer = 0.34;
                        e.swerveTimer = 1.6 + Math.random() * 1.4;
                        e.swerveCount++;
                        if (distAhead < 42) playCarHorn(e.oncoming ? 520 : 390);
                    }
                }

                // Snappy lateral lane-change physics with cartoon roll & steering yaw!
                const diffX = e.targetX - e.x;
                const prevX = e.x;
                if (!e.airborne) {
                    e.x += diffX * Math.min(1, dt * 9.5);
                }
                const latVel = (e.x - prevX) / Math.max(0.001, dt);

                const blinkL = e.mesh.getObjectByName('blinkL');
                const blinkR = e.mesh.getObjectByName('blinkR');
                const blinking = !e.airborne && (e.telegraphTimer > 0 || Math.abs(diffX) > 0.35) && (Math.floor(timeSec * 14) % 2 === 0);
                const movingPosX = e.swerveDir > 0 || diffX > 0.2;
                const movingNegX = e.swerveDir < 0 || diffX < -0.2;
                if (blinkL) blinkL.visible = blinking && (e.oncoming ? movingNegX : movingPosX);
                if (blinkR) blinkR.visible = blinking && (e.oncoming ? movingPosX : movingNegX);

                // 3) Vehicle Vertical Gravity, Ramp Jumps & Wild Rollover Flips ("Überschlag")!
                const gy = Levels3D.getTerrainHeight(e.z);
                if (e.airborne) {
                    e.vy -= grav * dt;
                    e.y += e.vy * dt;
                    e.flipX += e.flipVelX * dt;
                    e.flipZ += e.flipVelZ * dt;

                    if (e.y <= gy) {
                        e.y = gy;
                        e.airborne = false;
                        // Check if vehicle flipped too far -> CRASHES INTO SHREDS ON LANDING!
                        const normX = Math.abs(Math.sin(e.flipX * 0.5));
                        const normZ = Math.abs(Math.sin(e.flipZ * 0.5));
                        if (normX > 0.52 || normZ > 0.52) {
                            destroyVehicle(e, '🔄 AUTO-ÜBERSCHLAG! 💥');
                            activeEntities.splice(i, 1);
                            continue;
                        } else {
                            // Clean bouncy ramp landing!
                            e.vy = 0;
                            e.flipX = 0;
                            e.flipZ = 0;
                            e.flipVelX = 0;
                            e.flipVelZ = 0;
                            spawnBurst(e.x, gy + 0.2, e.z, 0xf8fafc, 7, 4.5);
                        }
                    }
                } else {
                    e.y = gy;
                }

                e.mesh.position.set(e.x, e.y, e.z);

                // Orientation: normal driving vs. airborne ramp jump/rollover vs. pigeon-poop spinout!
                const baseYaw = e.oncoming ? Math.PI : 0;
                const yawSign = e.oncoming ? -1 : 1;
                if (e.airborne) {
                    e.mesh.rotation.y = baseYaw;
                    e.mesh.rotation.x = e.flipX;
                    e.mesh.rotation.z = e.flipZ;
                } else {
                    const slipSpin = e.slipTimer > 0 ? Math.sin(timeSec * 16) * 1.1 : 0;
                    e.mesh.rotation.y = baseYaw + slipSpin + Math.max(-0.32, Math.min(0.32, latVel * 0.032)) * yawSign;
                    e.mesh.rotation.z = Math.max(-0.22, Math.min(0.22, -latVel * 0.022)) * yawSign;
                    const pitchTarget = e.speedMode === 'turbo' ? -0.09 : (e.speedMode === 'brake' ? 0.11 : 0);
                    e.mesh.rotation.x += (pitchTarget - e.mesh.rotation.x) * Math.min(1, dt * 8);
                }

                const spinPart = e.mesh.getObjectByName('spinPart');
                if (spinPart) spinPart.rotation.y += dt * (8 * e.speedMult);

                // 4) Vehicle-vs-World & Vehicle-vs-Vehicle Laws (Same laws as the Bean!)
                let vehicleDestroyedNow = false;
                for (let j = 0; j < activeEntities.length; j++) {
                    if (i === j) continue;
                    const o = activeEntities[j];
                    if (!o || o.destroyed) continue;

                    if (o.kind === 'vehicle') {
                        // Vehicle vs. Vehicle collision -> BOTH explode into flying 3D shreds!
                        const vdx = Math.abs(e.x - o.x);
                        const vdz = Math.abs(e.z - o.z);
                        const vdy = Math.abs(e.y - o.y);
                        if (vdy < 1.6 && vdx < (e.width + o.width) * 0.44 && vdz < (e.length + o.length) * 0.44) {
                            destroyVehicle(e, '💥 MASSENKARAMBOLAGE!');
                            destroyVehicle(o, '💥 MASSENKARAMBOLAGE!');
                            vehicleDestroyedNow = true;
                            break;
                        }
                    } else if (o.kind === 'obstacle') {
                        const odx = Math.abs(e.x - o.x);
                        const odz = Math.abs(e.z - o.z);
                        const hitObs = odx < (e.width * 0.45 + o.width * 0.45) && odz < (e.length * 0.45 + o.length * 0.45);
                        if (!hitObs) continue;

                        if (o.type === 'ramp') {
                            if (!e.airborne) {
                                // BIG CARTOON RAMP LAUNCH! Too fast = wild Überschlag (flip/rollover)!
                                const spd = Math.abs(e.vz);
                                e.airborne = true;
                                e.vy = 11.5 + Math.min(9, spd * 0.36);
                                const tooFast = (e.speedMode === 'turbo' || spd > 14.5);
                                if (tooFast) {
                                    // Wild rollover / frontflip that will smash into shreds if it lands badly!
                                    e.flipVelX = (e.oncoming ? -1 : 1) * (4.6 + Math.random() * 2.4);
                                    e.flipVelZ = (Math.random() > 0.5 ? 1 : -1) * (2.2 + Math.random() * 2.5);
                                    if (Math.abs(distAhead) < 48) showComboToast('🚗💨 ZU SCHNELL — ÜBERSCHLAG!', '#facc15');
                                } else {
                                    // Clean stunt hop!
                                    e.flipVelX = (e.oncoming ? 0.5 : -0.5);
                                    e.flipVelZ = 0;
                                }
                                spawnBurst(e.x, e.y + 0.4, e.z, 0xfacc15, 8, 5);
                            }
                        } else if (o.type === 'chasm') {
                            if (!e.airborne) {
                                destroyVehicle(e, '🔥 AUTO IN DER LAVA!');
                                vehicleDestroyedNow = true;
                                break;
                            }
                        } else if (o.type === 'poop_splat') {
                            if (!e.airborne && e.slipTimer <= 0) {
                                e.slipTimer = 1.1;
                            }
                        } else if (['block', 'ice_block', 'round', 'crater'].includes(o.type)) {
                            if (!e.airborne || e.y < o.y + o.height) {
                                // Smash obstacle (craters stay in road!) & explode vehicle into shreds!
                                if (o.type !== 'crater') {
                                    entityGroup.remove(o.mesh);
                                    o.destroyed = true;
                                }
                                spawnBurst(o.x, o.y + 0.6, o.z, 0xfacc15, 10, 7);
                                destroyVehicle(e, o.type === 'crater' ? '💥 IM KRATER ZERLEGT!' : '💥 VOLL GEGEN HINDERNIS!');
                                vehicleDestroyedNow = true;
                                break;
                            }
                        }
                    } else if (o.kind === 'falling') {
                        const fdist = Math.hypot(e.x - o.x, (e.y + 0.9) - o.y, e.z - o.z);
                        if (fdist < e.width * 0.55 + o.radius) {
                            destroyVehicle(e, '☄️ AUTO ZERTRÜMMERT!');
                            vehicleDestroyedNow = true;
                            break;
                        }
                    } else if (o.kind === 'oncoming' && ['cyclist', 'escooter'].includes(o.type)) {
                        const cdx = Math.abs(e.x - o.x);
                        const cdz = Math.abs(e.z - o.z);
                        if (!e.airborne && cdx < 1.5 && cdz < 2.2) {
                            o.destroyed = true;
                            entityGroup.remove(o.mesh);
                            spawnDebrisShreds(o.x, o.y, o.z, '#22c55e', o.vz);
                            destroyVehicle(e, '💥 VERKEHRSUNFALL!');
                            vehicleDestroyedNow = true;
                            break;
                        }
                    }
                }
                if (vehicleDestroyedNow) {
                    activeEntities.splice(i, 1);
                    continue;
                }

                // Score for cleanly surviving an overtaking vehicle or passing a Geisterfahrer
                if (!e.scored && ((e.fromBehind && e.z > player.z + 5.0) || (e.oncoming && e.z < player.z - 2.5))) {
                    e.scored = true;
                    score += e.oncoming ? 40 : 20;
                }

                // Player collision check (forgiving, rock-solid Roof Super-Jump!)
                const dx = Math.abs(player.x - e.x);
                const dz = Math.abs(player.z - e.z);
                if (dx < (e.width * 0.5 + pHalfW) && dz < (e.length * 0.5 + pHalfL)) {
                    // Already bounced off this vehicle's roof -> stay 100% safe while flying away!
                    if (e.bounced) {
                        // Safe clearance after roof super-jump
                    } else if (player.y >= e.y + e.roofY - 0.75) {
                        // Safely above / landing on the roof! Trigger Roof Super-Jump when touching down or skimming roof
                        if (!e.airborne && player.y <= e.y + e.roofY + 0.55 && player.vy <= 4.5) {
                            e.bounced = true;
                            e.scored = true;
                            score += 100;
                            player.y = Math.max(player.y, e.y + e.roofY + 0.05);
                            triggerJump(1.42);
                            if (typeof playScore === 'function') playScore();
                            showComboToast('🚀 DACH-SUPERSPRUNG! +100', '#f59e0b');
                            spawnBurst(player.x, player.y, player.z, 0xfacc15, 16, 7);
                            triggerMatrixBulletTime('🕶️ MATRIX DACH-SUPERSPRUNG! +100');
                        }
                    } else if (player.y + 1.2 > e.y) {
                        // Genuine front / rear / side body collision below roof level!
                        destroyVehicle(e, `💥 ${ENTITY_LABELS_DE[e.type] || 'AUTO'} ZERLEGT!`);
                        triggerCrash(`Kollision mit ${ENTITY_LABELS_DE[e.type] || e.type}!`);
                        activeEntities.splice(i, 1);
                        continue;
                    }
                }
            } else if (e.kind === 'oncoming') {
                if (e.destroyed) {
                    activeEntities.splice(i, 1);
                    continue;
                }
                e.z += e.vz * dt;
                if (e.type === 'goalkeeper') {
                    // Goalkeeper dives left & right across the road!
                    e.x = Math.sin(timeSec * 3.5 + e.phase) * 3.9;
                } else if (e.type === 'crab') {
                    // Giant red cartoon crab scuttles sideways back and forth across the sandy beach!
                    e.x = Math.sin(timeSec * 2.4 + e.phase) * 4.2;
                    e.mesh.rotation.z = Math.sin(timeSec * 14 + e.phase) * 0.14;
                } else if (e.type === 'striker') {
                    e.x = e.baseX + Math.sin(timeSec * 2.8 + e.phase) * 1.6;
                } else {
                    // Paris cyclists & e-scooters suddenly dart left/right between lanes!
                    e.swerveTimer -= dt;
                    const distAhead = e.z - player.z;
                    if (e.swerveTimer <= 0 && distAhead > 12 && distAhead < 50) {
                        e.swerveTimer = 1.2 + Math.random() * 1.1;
                        const nextLane = Math.floor(Math.random() * 3);
                        e.laneIdx = nextLane;
                        e.targetX = Levels3D.LANES[nextLane];
                    }
                    const prevX = e.x;
                    e.x += (e.targetX - e.x) * Math.min(1, dt * 8.0);
                    const latVel = (e.x - prevX) / Math.max(0.001, dt);
                    e.mesh.rotation.z = Math.max(-0.28, Math.min(0.28, latVel * 0.03));
                }
                e.y = Levels3D.getTerrainHeight(e.z);
                e.mesh.position.set(e.x, e.y, e.z);

                if (!e.scored && e.z < player.z - 2.0) {
                    e.scored = true;
                    score += 25;
                }

                const dx = Math.abs(player.x - e.x);
                const dz = Math.abs(player.z - e.z);
                if (dx < (e.width * 0.5 + pHalfW) && dz < (e.length * 0.5 + pHalfL) && player.y < e.y + e.height - 0.25) {
                    triggerCrash(`Zusammenstoß mit ${ENTITY_LABELS_DE[e.type] || e.type}!`);
                }
            } else if (e.kind === 'star_ring') {
                // Giant spinning Golden Rainbow Bonus Ring -> ride or jump through for +150 & Speed Boost!
                const sr = e.mesh.getObjectByName('spinRing');
                if (sr) sr.rotation.z += dt * 2.2;
                if (!e.scored && Math.abs(player.z - e.z) < 1.5 && Math.abs(player.x - e.x) < 2.6 && Math.abs((player.y + 1.2) - (e.y + 2.65)) < 2.7) {
                    e.scored = true;
                    score += 150;
                    player.speed = Math.min(36, player.speed + 8);
                    if (typeof playScore === 'function') playScore();
                    showComboToast('🌟 REGENBOGEN-RING! +150', '#facc15');
                    ['#ef4444', '#facc15', '#22c55e', '#38bdf8', '#f472b6'].forEach((c) => {
                        spawnBurst(e.x, e.y + 2.5, e.z, c, 5, 9);
                    });
                    if (!player.onGround) {
                        triggerMatrixBulletTime('🕶️ MATRIX RING-STUNT! +150');
                    }
                }
            } else if (e.kind === 'goal') {
                // Level 8 ride-through football goal!
                if (!e.scored && Math.abs(player.z - e.z) < 1.2) {
                    if (Math.abs(player.x) < 2.85) {
                        e.scored = true;
                        score += 150;
                        if (typeof playScore === 'function') playScore();
                        showComboToast('⚽ TOOOOR! +150', '#22c55e');
                        spawnBurst(player.x, player.y + 2.0, player.z, 0xffffff, 18, 9);
                        spawnBurst(player.x, player.y + 2.0, player.z, 0xfacc15, 12, 8);
                        if (!player.onGround) {
                            triggerMatrixBulletTime('🕶️ MATRIX FLUG-TOR!! +150');
                        }
                    } else if (Math.abs(Math.abs(player.x) - 3.1) < 0.55) {
                        triggerCrash('Pfosten getroffen!');
                    }
                }
            } else if (e.kind === 'catchable' && !e.caught) {
                e.z += e.vz * dt;
                const gy = Levels3D.getTerrainHeight(e.z);

                let catchX = e.x;
                let catchY = e.y;

                if (e.type === 'monkey') {
                    // Tarzan Monkey swinging on a long leafy green liana right across the jungle road!
                    const pivotY = gy + e.flyHeight;
                    e.mesh.position.set(0, pivotY, e.z);
                    const swingAngle = Math.sin(timeSec * (e.swingSpeed || 2.6) + e.phase) * 0.52;
                    const sw = e.mesh.getObjectByName('monkeySwing');
                    if (sw) sw.rotation.z = swingAngle;

                    // Exact world position of the monkey at the bottom of the pendulum vine!
                    const rl = e.ropeLen || 10.2;
                    catchX = Math.sin(swingAngle) * rl;
                    catchY = pivotY - Math.cos(swingAngle) * rl;
                    e.x = catchX;
                    e.y = catchY;
                } else {
                    e.x = e.baseX + Math.sin(timeSec * 2.6 + e.phase) * 1.3;
                    if (e.type === 'soccer_ball' || e.type === 'beach_ball') {
                        e.y = gy + 0.65 + Math.abs(Math.sin(timeSec * 5.2 + e.phase)) * 1.65;
                        e.mesh.rotation.x -= dt * 7;
                        e.mesh.rotation.y += dt * 3;
                    } else {
                        e.y = gy + e.flyHeight + Math.sin(timeSec * 5 + e.phase) * 0.45;
                    }
                    e.mesh.position.set(e.x, e.y, e.z);
                    catchX = e.x;
                    catchY = e.y;
                }

                // Wing flapping animation
                const wL = e.mesh.getObjectByName('wingL');
                const wR = e.mesh.getObjectByName('wingR');
                if (wL && wR) {
                    const flap = Math.sin(timeSec * 18 + e.phase) * 0.65;
                    wL.rotation.z = flap;
                    wR.rotation.z = -flap;
                }

                // Pigeon drops slippery poop in Paris!
                if (e.type === 'pigeon' && e.z > player.z + 4 && e.z < player.z + 55) {
                    e.poopTimer -= dt;
                    if (e.poopTimer <= 0) {
                        e.poopTimer = 2.6;
                        spawnPigeonPoop(e.x, e.y, e.z);
                    }
                }

                // Catch check (transforms animal into Soap Bubble!)
                const dist = Math.hypot(player.x - catchX, (player.y + 1.1) - catchY, player.z - e.z);
                if (dist < e.radius + 1.15) {
                    e.caught = true;
                    entityGroup.remove(e.mesh);
                    combo++;
                    const pts = 50 + Math.min(combo - 1, 5) * 25;
                    score += pts;
                    if (typeof playScore === 'function') playScore();
                    spawnBubbleParticle(catchX, catchY, e.z);
                    spawnBurst(catchX, catchY, e.z, 0x7dd3fc, 10, 5);
                    showComboToast(
                        e.type === 'soccer_ball' ? `⚽ BALL GEKICKT! +${pts}` :
                        (e.type === 'beach_ball' ? `🏖️ WASSERBALL! +${pts}` :
                        (e.type === 'monkey' ? `🐒 LIANEN-AFFE x${combo}! +${pts}` :
                        (e.type === 'phoenix' ? `🔥 PHÖNIX-BLASE x${combo}! +${pts}` :
                        (e.type === 'shooting_star' ? `⭐ STERNSCHNUPPE x${combo}! +${pts}` : `🫧 SEIFENBLASE x${combo}! +${pts}`)))),
                        e.type === 'beach_ball' ? '#06b6d4' : (e.type === 'monkey' ? '#22c55e' : (e.type === 'phoenix' ? '#f97316' : (e.type === 'shooting_star' ? '#facc15' : '#f472b6')))
                    );
                    if (!player.onGround && combo >= 2) {
                        triggerMatrixBulletTime(`🕶️ MATRIX LUFT-KOMBO x${combo}!`);
                    }
                }
            } else if (e.kind === 'falling') {
                const isMet = e.type === 'meteorite' || e.type === 'fireball';
                const isFireball = e.type === 'fireball';
                const gy = Levels3D.getTerrainHeight(e.z);
                const triggerDist = isMet ? 46 : 42;

                // Trigger dramatic diagonal meteorite streak right as the player approaches!
                if (!e.activeFall && (e.targetZ - player.z) < triggerDist) {
                    e.activeFall = true;
                    e.mesh.visible = true;
                }

                if (e.activeFall && !e.landed) {
                    e.x += (e.vx || 0) * dt;
                    e.y += e.vy * dt;
                    e.z += (e.vz || 0) * dt;

                    // Spin ONLY the jagged rock core so the fiery comet tail streaks cleanly!
                    const rockCore = e.mesh.getObjectByName('rockCore');
                    if (rockCore) {
                        rockCore.rotation.x += dt * 7;
                        rockCore.rotation.z += dt * 5;
                    }

                    // Fiery plasma spark trail streaming off the falling meteorite!
                    if (isMet && Math.random() < 0.72) {
                        spawnBurst(e.x, e.y + 0.4, e.z, Math.random() > 0.4 ? 0xf97316 : 0xfef08a, 1, 3.2);
                    }

                    if (e.y <= gy + 0.75) {
                        e.y = gy + 0.75;
                        e.landed = true;
                        const tail = e.mesh.getObjectByName('meteorTail');
                        if (tail) tail.visible = false;
                        if (e.warnRing) e.warnRing.visible = false;

                        if (isMet) {
                            // Blazing Lunar Meteorite shatters into glowing rock chunks & blasts a fresh smoking crater!
                            entityGroup.remove(e.mesh);
                            if (e.warnRing) entityGroup.remove(e.warnRing);
                            e.destroyed = true;

                            spawnBurst(e.x, gy + 0.8, e.z, 0xff4500, 18, 11);
                            spawnBurst(e.x, gy + 1.1, e.z, 0xfef08a, 14, 13);
                            spawnBurst(e.x, gy + 0.6, e.z, 0x6b7280, 12, 8);
                            // Flying jagged meteorite rock chunks bouncing out of the new crater!
                            for (let k = 0; k < 6; k++) {
                                const chunk = new THREE.Mesh(
                                    new THREE.DodecahedronGeometry(0.28 + Math.random() * 0.22, 0),
                                    Engine3D.toonMaterial('#4b5563', { emissive: 0xff4500, emissiveIntensity: 0.55 })
                                );
                                Engine3D.addOutline(chunk, 1.12);
                                chunk.position.set(e.x, gy + 0.6, e.z);
                                particleGroup.add(chunk);
                                activeParticles.push({
                                    mesh: chunk,
                                    vx: (Math.random() - 0.5) * 14,
                                    vy: 7 + Math.random() * 7,
                                    vz: (Math.random() - 0.5) * 12,
                                    rx: (Math.random() - 0.5) * 14,
                                    ry: (Math.random() - 0.5) * 14,
                                    rz: (Math.random() - 0.5) * 14,
                                    bounce: true,
                                    life: 1.4 + Math.random() * 0.6,
                                    maxLife: 2.0,
                                    gravity: 16
                                });
                            }

                            if (Math.abs(e.z - player.z) < 48) {
                                camShake = Math.max(camShake, 0.42);
                                if (typeof playCrash === 'function') playCrash();
                            }

                            // Blast a fresh glowing 3D crater directly into the lunar road!
                            const crater = Models3D.createRoadObstacle('crater', 3.8, 0.48, 'fresh');
                            crater.position.set(e.x, gy, e.z);
                            entityGroup.add(crater);
                            activeEntities.push({
                                kind: 'obstacle',
                                type: 'crater',
                                mesh: crater,
                                x: e.x,
                                y: gy,
                                z: e.z,
                                width: 3.4,
                                height: 0.48,
                                length: 3.4,
                                scored: true,
                                triggered: false
                            });
                            activeEntities.splice(i, 1);
                            continue;
                        } else {
                            spawnBurst(e.x, gy + 0.5, e.z, 0x78716c, 12, 6);
                        }
                    }
                    e.mesh.position.set(e.x, e.y, e.z);
                }

                if (e.warnRing && e.warnRing.visible) {
                    const pulse = 0.8 + Math.sin(timeSec * 14) * 0.25;
                    e.warnRing.scale.setScalar(pulse);
                }

                if (e.activeFall) {
                    const dist = Math.hypot(player.x - e.x, (player.y + 0.9) - e.y, player.z - e.z);
                    if (dist < e.radius + 0.75) {
                        triggerCrash(isFireball ? '🔥 Vom Feuerball getroffen!' : (isMet ? '☄️ Vom Meteoriten getroffen!' : 'Steinschlag!'));
                    }
                }
            } else if (e.kind === 'shark') {
                const gy = Levels3D.getTerrainHeight(e.z);
                const jumpWave = Math.sin(timeSec * 3.4 + e.phase);
                e.y = gy - 0.8 + Math.max(0, jumpWave) * 2.8;
                e.mesh.position.set(e.x, e.y, e.z);
                e.mesh.rotation.x = -Math.cos(timeSec * 3.4 + e.phase) * 0.55;

                const dist = Math.hypot(player.x - e.x, (player.y + 0.8) - e.y, player.z - e.z);
                if (jumpWave > 0.1 && dist < 1.35) {
                    triggerCrash('Vom Hai geschnappt! 🦈');
                }
            } else if (e.kind === 'obstacle') {
                if (e.destroyed) {
                    activeEntities.splice(i, 1);
                    continue;
                }
                const dx = Math.abs(player.x - e.x);
                const dz = Math.abs(player.z - e.z);
                const inX = dx < (e.width * 0.5 + pHalfW);
                const inZ = dz < (e.length * 0.5 + pHalfL);

                if (!e.scored && e.z < player.z - e.length * 0.5 - 1.5) {
                    e.scored = true;
                    score += 15;
                }

                if (inX && inZ) {
                    if (e.type === 'ramp') {
                        if (!e.triggered && player.y < e.y + 1.5) {
                            e.triggered = true;
                            const isEpicRamp = (player.wheelieTimer > 0.2 || player.speed > 24);
                            triggerJump(isEpicRamp ? 1.58 : 1.48);
                            score += isEpicRamp ? 75 : 40;
                            if (isEpicRamp) {
                                triggerMatrixBulletTime('🕶️ MATRIX MEGA-RAMPE! +75');
                            } else {
                                showComboToast('⚡ RAMPE! +40', '#facc15');
                            }
                        }
                    } else if (e.type === 'mud') {
                        if (player.onGround) {
                            player.mudTimer = 0.45;
                            if (Math.random() < 0.35) spawnBurst(player.x, player.y + 0.2, player.z, 0x78350f, 2, 3);
                        }
                    } else if (e.type === 'poop_splat') {
                        if (player.onGround && player.slipTimer <= 0) {
                            player.slipTimer = 1.25;
                            if (typeof playHit === 'function') playHit();
                            showComboToast('💩 TAUBENDRECK! RUTSCHIG!', '#94a3b8');
                        }
                    } else if (e.type === 'chasm') {
                        if (player.y <= e.y + 0.35) {
                            triggerCrash('In den Lava-Abgrund gefallen!');
                        }
                    } else if (e.type === 'water') {
                        if (player.onGround) {
                            player.mudTimer = 0.2;
                            if (Math.random() < 0.4) spawnBurst(player.x, player.y + 0.2, player.z, 0x38bdf8, 3, 4);
                        }
                    } else if (e.type === 'liana_bridge') {
                        // Safe on the center bridge, dangerous off the edges!
                        if (Math.abs(player.x) > 3.7 && player.y <= e.y + 0.4) {
                            triggerCrash('Von der Lianenbrücke gestürzt!');
                        }
                    } else {
                        // Solid block / ice_block / round / crater
                        if (player.y < e.y + e.height - 0.15) {
                            triggerCrash('Hindernis gerammt!');
                        }
                    }
                }
            }
        }

        // Update Rear-Mirror Warning Badges at bottom of screen
        for (let w = 0; w < 3; w++) {
            const el = rearWarnEls[w];
            if (!el) continue;
            if (rearWarnActive[w]) {
                el.textContent = rearWarnLabel[w];
                el.classList.remove('hidden');
            } else {
                el.classList.add('hidden');
            }
        }
    }

    function completeCurrentLevel() {
        if (isLevelComplete) return;
        isLevelComplete = true;
        score += 250;
        if (typeof playFanfare === 'function') playFanfare();

        // Confetti burst!
        ['#facc15', '#22c55e', '#38bdf8', '#f472b6', '#ef4444'].forEach((c) => {
            spawnBurst(player.x, player.y + 3.0, player.z + 2.0, c, 12, 10);
        });

        if (currentLevel < MAX_LEVEL) {
            const nextLvl = currentLevel + 1;
            const nextName = Levels3D.LEVEL_META[nextLvl].name;
            showBanner(`🎉 LEVEL ${currentLevel} GESCHAFFT!`, `+250 Punkte · Weiter zu Level ${nextLvl}: ${nextName}`, '#22c55e', 3000);
            setTimeout(async () => {
                if (!isRunning) return;
                await loadAndPrepareLevel(nextLvl, true);
                showBanner(`LEVEL ${nextLvl}: ${nextName.toUpperCase()}`, 'Viel Erfolg!', '#ffe047', 1800);
            }, 3100);
        } else {
            showBanner(`🏆 ALLE ${MAX_LEVEL} LEVEL GEWONNEN!`, `Legendäre Bohne! Endstand: ${score} Punkte`, '#ffe047', 0);
            setTimeout(() => {
                isRunning = false;
                showNamePopup();
            }, 3400);
        }
    }

    // ==================== WIGGLY POPO & FLOPPY RUBBER-HOSE "SCHLAPPER-ARME" ====================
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

    // Spring-physics state for floppy noodle-arm bounce & centrifugal whip!
    const armSpring = {
        sagY: -0.55,
        sagVel: 0,
        swayX: 0,
        swayVel: 0
    };

    function evalCubicBezier(out, p0, p1, p2, p3, t) {
        const u = 1 - t;
        const tt = t * t;
        const uu = u * u;
        const uuu = uu * u;
        const ttt = tt * t;
        out.set(
            uuu * p0.x + 3 * uu * t * p1.x + 3 * u * tt * p2.x + ttt * p3.x,
            uuu * p0.y + 3 * uu * t * p1.y + 3 * u * tt * p2.y + ttt * p3.y,
            uuu * p0.z + 3 * uu * t * p1.z + 3 * u * tt * p2.z + ttt * p3.z
        );
        return out;
    }

    function animateBeanWiggle(phase, energy = 1.0, timeSec = 0) {
        const { buttGroup, upperGroup, legL, legR } = playerRig.bean.userData;
        const sway = Math.sin(phase);
        const bounce = Math.abs(Math.sin(phase));
        const doubleBounce = Math.sin(phase * 2);

        // Keep yellow pedals & red shoes perfectly horizontal as the crank spins!
        if (playerRig.pedalL && playerRig.pedalR) {
            playerRig.pedalL.rotation.x = -playerRig.crank.rotation.x;
            playerRig.pedalR.rotation.x = -playerRig.crank.rotation.x;
        }

        // Hilarious rhythmic POPO wiggle (side-to-side hip shake + sassy roll + squash-and-stretch!)
        buttGroup.position.x = sway * 0.14 * energy;
        buttGroup.position.y = 0.28 + bounce * 0.09 * energy;
        buttGroup.rotation.z = -sway * 0.34 * energy;
        buttGroup.rotation.y = sway * 0.28 * energy;
        buttGroup.rotation.x = 0.08 + doubleBounce * 0.11 * energy;
        const squish = 1 + doubleBounce * 0.09 * energy;
        buttGroup.scale.set(squish, 1 / Math.sqrt(squish), squish);

        // Petite upper body & backpack wobble with cheeky comic phase lag!
        const lagSway = Math.sin(phase - 0.75);
        upperGroup.position.x = lagSway * 0.09 * energy;
        upperGroup.position.y = 0.42 + bounce * 0.07 * energy;
        upperGroup.rotation.z = lagSway * 0.22 * energy;
        upperGroup.rotation.x = 0.18 + Math.sin(phase * 2 - 0.5) * 0.08 * energy;

        // If standalone legs exist (fallback), animate them
        if (legL && legR) {
            legL.rotation.x = Math.sin(phase) * 0.65;
            legR.rotation.x = Math.sin(phase + Math.PI) * 0.65;
        }

        // Slight playful bounce of whole bean on saddle
        playerRig.bean.position.y = 1.06 + bounce * 0.05 * energy;
    }

    function updateShortPedalLegs() {
        if (!playerRig || !playerRig.bikeLegL || !playerRig.bikeLegL.visible) return;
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
            if (len > 0.001) {
                legMesh.quaternion.setFromUnitVectors(_vUp, _vDir.normalize());
            }
        };

        connectLeg(playerRig.bikeLegL, hipL, playerRig.shoeOnPedalL);
        connectLeg(playerRig.bikeLegR, hipR, playerRig.shoeOnPedalR);
    }

    function updateLongArms(dt = 0.016, timeSec = 0, wavingCelebration = false) {
        if (!playerRig || !playerRig.longArmL.visible) return;
        const { shoulderL, shoulderR } = playerRig.bean.userData;
        playerRig.tiltGroup.updateMatrixWorld(true);

        // Update spring-physics for floppy arm sag (reacts to jump vy & steering vx!)
        const targetSagY = -0.62 - Math.max(-1.1, Math.min(1.1, player.vy * 0.09));
        const targetSwayX = -player.vx * 0.055;
        const stiffness = 65;
        const damping = 5.5;
        armSpring.sagVel += ((targetSagY - armSpring.sagY) * stiffness - armSpring.sagVel * damping) * dt;
        armSpring.sagY += armSpring.sagVel * dt;
        armSpring.swayVel += ((targetSwayX - armSpring.swayX) * stiffness - armSpring.swayVel * damping) * dt;
        armSpring.swayX += armSpring.swayVel * dt;

        // Show/hide handlebar hands during victory wave
        playerRig.handL.visible = !wavingCelebration;
        playerRig.handR.visible = !wavingCelebration;

        const drawFloppyArm = (armGroup, shoulderObj, handObj, sideSign) => {
            shoulderObj.getWorldPosition(_vShoulder);
            playerRig.tiltGroup.worldToLocal(_vShoulder);
            _p0.copy(_vShoulder);

            if (wavingCelebration) {
                // Victory wave: super-long rubber arms whipping wildly overhead!
                const wave = Math.sin(timeSec * 12 + sideSign * 1.4);
                _p3.set(sideSign * (0.95 + wave * 0.45), 2.75 + Math.cos(timeSec * 10) * 0.35, -0.55);
                _p1.set(sideSign * (0.85 - wave * 0.35), 1.35, -0.95);
                _p2.set(sideSign * (0.55 + wave * 0.65), 2.25, -0.75);
            } else {
                handObj.getWorldPosition(_vGrip);
                playerRig.tiltGroup.worldToLocal(_vGrip);
                _p3.copy(_vGrip);

                // Classic 2D Bohnen-Bike S-curve + juicy 3D floppy noodle wave!
                const speedFactor = isRunning ? Math.min(1.5, player.speed / 16) : 1.1;
                const phase = isRunning ? player.pedalPhase : timeSec * 6.5;
                const flopWave1 = Math.sin(phase * 1.1 + sideSign * 1.2) * 0.28 * speedFactor;
                const flopWave2 = Math.cos(phase * 1.3 - sideSign * 0.9) * 0.26 * speedFactor;

                // Control Point 1 (~32% along): sags way down past saddle & bows outward floppily!
                _p1.set(
                    THREE.MathUtils.lerp(_p0.x, _p3.x, 0.32) + sideSign * (0.52 + Math.abs(flopWave1) * 0.5) + armSpring.swayX,
                    THREE.MathUtils.lerp(_p0.y, _p3.y, 0.32) + armSpring.sagY + flopWave1 * 0.7,
                    THREE.MathUtils.lerp(_p0.z, _p3.z, 0.32)
                );

                // Control Point 2 (~68% along): swoops high & whips side-to-side like spaghetti!
                _p2.set(
                    THREE.MathUtils.lerp(_p0.x, _p3.x, 0.68) + sideSign * (0.38 + flopWave2 * 0.65) + armSpring.swayX * 1.25,
                    THREE.MathUtils.lerp(_p0.y, _p3.y, 0.68) + 0.36 - armSpring.sagY * 0.35 + flopWave2 * 0.85,
                    THREE.MathUtils.lerp(_p0.z, _p3.z, 0.68)
                );
            }

            const { segs, joints, segCount } = armGroup.userData;
            evalCubicBezier(_ptA, _p0, _p1, _p2, _p3, 0);
            for (let i = 0; i < segCount; i++) {
                const tNext = (i + 1) / segCount;
                evalCubicBezier(_ptB, _p0, _p1, _p2, _p3, tNext);

                _vDir.copy(_ptB).sub(_ptA);
                const segLen = _vDir.length();
                const seg = segs[i];
                seg.position.copy(_ptA).add(_ptB).multiplyScalar(0.5);
                seg.scale.set(1, Math.max(0.001, segLen), 1);
                if (segLen > 0.0001) {
                    seg.quaternion.setFromUnitVectors(_vUp, _vDir.normalize());
                }
                if (i < segCount - 1) {
                    joints[i].position.copy(_ptB);
                }
                _ptA.copy(_ptB);
            }
        };

        drawFloppyArm(playerRig.longArmL, shoulderL, playerRig.handL, -1);
        drawFloppyArm(playerRig.longArmR, shoulderR, playerRig.handR, 1);
        updateShortPedalLegs();
    }

    function animateCrashFlailingArms(beanObj, timeSec, speedMag) {
        const { crashArmL, crashArmR, legL, legR, buttGroup } = beanObj.userData;
        if (!crashArmL || !crashArmR) return;

        const t = beanObj.userData.crashElapsed || 0;
        // High-energy flail while flying, sprawling floppy noodle wiggle after bouncing!
        const energy = Math.min(1.6, 0.55 + speedMag * 0.07);

        // Frantic bicycle-kick flailing legs & wobbling Popo!
        if (legL && legR) {
            legL.rotation.x = Math.sin(timeSec * 28) * 1.25;
            legL.rotation.z = Math.cos(timeSec * 19) * 0.55;
            legR.rotation.x = Math.sin(timeSec * 28 + Math.PI) * 1.25;
            legR.rotation.z = -Math.cos(timeSec * 19) * 0.55;
        }
        if (buttGroup) {
            buttGroup.rotation.z = Math.sin(timeSec * 24) * 0.45;
        }

        const updateCrashArm = (armGroup, sideSign) => {
            const { segs, joints, segCount, hand } = armGroup.userData;
            const segLength = 0.255; // ~2.55m super-long flying noodle arm!
            const phaseBase = timeSec * 18 + (sideSign > 0 ? 0 : 2.3);

            // Start right at the shoulder in bean local space
            _ptA.set(sideSign * 0.21, 0.60, 0.08);

            for (let i = 0; i < segCount; i++) {
                const frac = (i + 1) / segCount;
                // Progressive travelling whip wave along the entire length of the noodle arm!
                const whip = phaseBase - i * 0.62;
                const amp = (0.35 + frac * 1.05) * energy;

                const dx = sideSign * (0.68 + Math.sin(whip) * 0.45) + Math.cos(whip * 1.3 + t * 5) * amp * 0.65;
                const dy = 0.25 + Math.sin(whip * 1.15) * amp * 0.95;
                const dz = -0.35 + Math.cos(whip * 0.85) * amp * 0.85;

                _vDir.set(dx, dy, dz).normalize();
                _ptB.copy(_ptA).addScaledVector(_vDir, segLength);

                const seg = segs[i];
                seg.position.copy(_ptA).add(_ptB).multiplyScalar(0.5);
                seg.scale.set(1, segLength, 1);
                seg.quaternion.setFromUnitVectors(_vUp, _vDir);

                if (i < segCount - 1) {
                    joints[i].position.copy(_ptB);
                } else if (hand) {
                    hand.position.copy(_ptB);
                }
                _ptA.copy(_ptB);
            }
        };

        updateCrashArm(crashArmL, -1);
        updateCrashArm(crashArmR, 1);
    }

    // ==================== CAMERA & IDLE MENU ANIMATION ====================
    function updateCamera(dt, timeSec) {
        const cam = Engine3D.getCamera();

        if (!isRunning && !isGameOver) {
            // Showcase orbiting camera showing off the super-long bike, floppy arms & wiggly Popo!
            const orbitAng = timeSec * 0.42;
            const radius = 6.2;
            cam.position.set(
                Math.sin(orbitAng) * radius - 1.6,
                2.75 + Math.sin(timeSec * 0.9) * 0.22,
                Math.cos(orbitAng) * radius + 0.2
            );
            cam.lookAt(-1.5, 1.25, 0.2);

            // Dancing Bean Idle animation with extra bouncy Popo-shake, pedaling & floppy noodle arms!
            playerRig.root.position.set(0, Levels3D.getTerrainHeight(0), 0);
            playerRig.crank.rotation.x = timeSec * 5.0;
            animateBeanWiggle(timeSec * 6.5, 1.35, timeSec);
            playerRig.bean.position.y = 1.06 + Math.abs(Math.sin(timeSec * 5.5)) * 0.22;
            playerRig.tiltGroup.rotation.set(0, 0, Math.sin(timeSec * 2.75) * 0.06);
            playerRig.frontAssembly.rotation.y = Math.sin(timeSec * 2.2) * 0.28;
            updateLongArms(dt, timeSec, false);
            return;
        }

        // Third-Person Gameplay Cameras (great view of the wiggly Popo, long arms & stretched bike!)
        const presets = [
            { dist: 7.8, height: 3.85, sideOffset: 0.0,  lookAhead: 16, fov: 65 }, // 0: Verfolger
            { dist: 6.4, height: 3.35, sideOffset: -4.4, lookAhead: 12, fov: 64 }, // 1: Schräg-Seite (3/4-Ansicht!)
            { dist: 11.8, height: 6.8, sideOffset: 0.0,  lookAhead: 20, fov: 60 }, // 2: Übersicht
            { dist: 5.8, height: 2.75, sideOffset: 0.0,  lookAhead: 15, fov: 72 }  // 3: Action
        ];
        const p = presets[cameraMode];

        const terrainY = Levels3D.getTerrainHeight(player.z);
        const airLift = Math.max(0, player.y - terrainY);

        const portraitBoost = cam.aspect < 1 ? Math.min(26, (1 - cam.aspect) * 44) : 0;
        const speedBoostFov = Math.max(0, (player.speed - 20) * 0.65) + Math.min(8, airLift * 1.1);
        const targetFov = p.fov + speedBoostFov + portraitBoost;
        cam.fov += (targetFov - cam.fov) * Math.min(1, dt * 6);
        cam.updateProjectionMatrix();

        const shakeX = camShake > 0 ? (Math.random() - 0.5) * camShake * 1.2 : 0;
        const shakeY = camShake > 0 ? (Math.random() - 0.5) * camShake * 1.2 : 0;

        if (isCrashing && crashBean) {
            // Chase the flying Bean & its wildly whipping Schlapper-Arme all the way through flight & bounce!
            const targetX = crashBean.position.x * 0.8 + shakeX;
            const targetY = Math.max(terrainY + 2.8, crashBean.position.y + 2.4) + shakeY;
            const targetZ = crashBean.position.z - 6.6;
            cam.position.x += (targetX - cam.position.x) * Math.min(1, dt * 8);
            cam.position.y += (targetY - cam.position.y) * Math.min(1, dt * 8);
            cam.position.z += (targetZ - cam.position.z) * Math.min(1, dt * 8);
            cam.lookAt(crashBean.position.x, crashBean.position.y + 0.3, crashBean.position.z);
            return;
        }

        // ICONIC MATRIX BULLET-TIME ORBIT CAMERA SWEEP AROUND THE AIRBORNE BEAN!
        if (bulletTime.active) {
            const prog = Math.min(1, bulletTime.elapsed / bulletTime.duration);
            // Smooth bell curve: sweeps gracefully out to ~68° side-orbit at midpoint, returns cleanly behind bike!
            const sweep = Math.sin(prog * Math.PI);
            const orbitAngle = bulletTime.orbitDir * sweep * 1.18;
            const orbitRadius = 7.4 - sweep * 1.1;

            const bx = player.x + Math.sin(orbitAngle) * orbitRadius;
            const bz = player.z - Math.cos(orbitAngle) * orbitRadius;
            const by = player.y + 2.45 + sweep * 0.7;

            cam.fov += (56 - cam.fov) * Math.min(1, dt * 8);
            cam.updateProjectionMatrix();

            cam.position.x += (bx - cam.position.x) * Math.min(1, dt * 11);
            cam.position.y += (by - cam.position.y) * Math.min(1, dt * 11);
            cam.position.z += (bz - cam.position.z) * Math.min(1, dt * 11);
            cam.lookAt(player.x, player.y + 1.15, player.z + 0.4);
            return;
        }

        // Dynamic Speed-Distance Rubber-Band Camera:
        // Accelerating -> Bean pulls FAR AWAY from camera!
        // Braking -> Bean pulls MAXIMALLY CLOSE right up to the camera!
        let targetDistOffset = 0;
        if (input.gas || touchState.gas || player.wheelieTimer > 0.15) {
            targetDistOffset = player.wheelieTimer > 0.15 ? 4.2 : 3.4;
        } else if (input.brake || touchState.brake) {
            targetDistOffset = -2.7;
        } else {
            // Also subtly reflects actual speed momentum!
            targetDistOffset = (player.speed - 20) * 0.22;
        }
        camDistOffset += (targetDistOffset - camDistOffset) * Math.min(1, dt * 4.2);

        const rawCamX = player.x * 0.74 + p.sideOffset + shakeX;
        const targetCamX = Math.max(-8.2, Math.min(8.2, rawCamX));
        const targetCamY = terrainY + p.height + Math.max(-0.55, camDistOffset * 0.16) + airLift * 1.02 + shakeY;
        const clampedDist = Math.max(3.6, p.dist + camDistOffset);
        const targetCamZ = player.z - clampedDist - Math.min(2.4, airLift * 0.35);

        cam.position.x += (targetCamX - cam.position.x) * Math.min(1, dt * 8);
        cam.position.y += (targetCamY - cam.position.y) * Math.min(1, dt * 13);
        cam.position.z = targetCamZ;

        cam.lookAt(
            player.x * 0.58 + p.sideOffset * 0.12,
            terrainY + 1.45 + airLift * 0.92,
            player.z + p.lookAhead
        );
    }

    function updateHUD() {
        const cfg = Levels3D.getActiveConfig();
        if (hudScoreVal) hudScoreVal.textContent = Math.floor(score);
        if (hudLevelVal) hudLevelVal.textContent = `${currentLevel} / ${MAX_LEVEL} — ${cfg.name}`;
        if (hudLivesVal) hudLivesVal.textContent = '❤️'.repeat(Math.max(0, lives)) || '💀';
        if (hudSpeedVal) hudSpeedVal.textContent = Math.round(player.speed * 1.4);

        const pct = Math.max(0, Math.min(100, (player.z / cfg.physics.levelLength) * 100));
        if (hudProgressFill) hudProgressFill.style.width = `${pct}%`;
        if (hudProgressBean) hudProgressBean.style.left = `${pct}%`;
    }

    // ==================== MAIN LOOP ====================
    function loop(now) {
        const rawDt = Math.min(0.05, (now - lastFrameTime) / 1000);
        lastFrameTime = now;
        const timeSec = now * 0.001;

        // Update Matrix Bullet-Time time dilation (smooth slow-mo ramp in & ramp out!)
        if (isRunning && !isPaused) {
            if (bulletTime.cooldown > 0) {
                bulletTime.cooldown = Math.max(0, bulletTime.cooldown - rawDt);
            }
            if (bulletTime.active) {
                bulletTime.elapsed += rawDt;
                const prog = bulletTime.elapsed / bulletTime.duration;
                if (prog >= 1.0) {
                    bulletTime.active = false;
                    bulletTime.scale = 1.0;
                    if (matrixOverlay) matrixOverlay.classList.add('hidden');
                } else {
                    // Deep silky 0.24x slow-mo through the middle, smoothly easing back to 1.0x at edges!
                    const slowFactor = Math.sin(prog * Math.PI);
                    bulletTime.scale = 1.0 - slowFactor * 0.76;
                }
            } else {
                bulletTime.scale = 1.0;
            }
        }

        const simDt = rawDt * (isRunning && !isPaused ? bulletTime.scale : 1.0);

        if (isRunning && !isPaused) {
            updateGameplay(simDt, timeSec);
        }

        Levels3D.updateWorldFollow(player.z, timeSec);
        Engine3D.updateSkyFollow(player.z, simDt);
        Engine3D.updateWeather(player.z, simDt, timeSec);
        updateCamera(rawDt, timeSec);
        Engine3D.render();

        requestAnimationFrame(loop);
    }

    // ==================== HIGHSCORES (FIREBASE) ====================
    function fetchTop20Highscores() {
        if (!fullHighscoreList) return;
        if (!db) {
            fullHighscoreList.innerHTML = '<li>Offline-Modus (keine Datenbank).</li>';
            return;
        }
        fullHighscoreList.innerHTML = '<li>Lade Highscores...</li>';
        db.collection('highscores')
            .orderBy('score', 'desc')
            .limit(20)
            .get()
            .then((snap) => {
                fullHighscoreList.innerHTML = '';
                let rank = 1;
                snap.forEach((doc) => {
                    const d = doc.data();
                    const li = document.createElement('li');
                    const nSpan = document.createElement('span');
                    nSpan.textContent = `${rank}. ${d.name || 'Bohne'}`;
                    const sSpan = document.createElement('span');
                    sSpan.textContent = d.score;
                    li.appendChild(nSpan);
                    li.appendChild(sSpan);
                    fullHighscoreList.appendChild(li);
                    rank++;
                });
                if (!fullHighscoreList.innerHTML) {
                    fullHighscoreList.innerHTML = '<li>Noch keine Einträge.</li>';
                }
            })
            .catch(() => {
                fullHighscoreList.innerHTML = '<li>Fehler beim Laden.</li>';
            });
    }

    async function saveHighscore(playerName, finalScore) {
        if (!db) return;
        const playedForPotStatus = window.isPlayingForPot === true;
        let playerIP = 'Unbekannt';
        try {
            const r = await fetch('https://api.ipify.org?format=json');
            const j = await r.json();
            playerIP = j.ip;
        } catch (e) {}

        try {
            await db.collection('highscores').add({
                name: playerName,
                score: Math.floor(finalScore),
                ip: playerIP,
                playedForPot: playedForPotStatus,
                mode: '3D',
                date: firebase.firestore.FieldValue.serverTimestamp()
            });
        } catch (err) {
            console.error('Firebase Fehler:', err);
        }
    }

    function showNamePopup() {
        if (scoreSubmitted || score <= 0) {
            showMainMenu();
            return;
        }
        scoreSubmitted = true;
        bannerBox.classList.add('hidden');
        popupScore.textContent = Math.floor(score);
        namePopup.classList.remove('hidden');
        playerNameInput.focus();
    }

    // ==================== INPUT & UI EVENTS ====================
    function togglePause() {
        if (!isRunning || isGameOver || isLevelComplete) return;
        isPaused = !isPaused;
        pauseBtn.textContent = isPaused ? '▶ Weiter' : 'Pause';
        if (isPaused) {
            if (typeof bgMusic !== 'undefined' && !bgMusic.paused) bgMusic.pause();
            bannerBox.classList.add('hidden');
            if (pausePopup) pausePopup.classList.remove('hidden');
        } else {
            if (pausePopup) pausePopup.classList.add('hidden');
            if (typeof bgMusic !== 'undefined') bgMusic.play().catch(() => {});
            lastFrameTime = performance.now();
        }
    }

    function bindEvents() {
        // Keyboard controls
        window.addEventListener('keydown', (e) => {
            if (document.activeElement === playerNameInput) return;

            if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = true;
            if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = true;
            if (e.code === 'ArrowUp' || e.code === 'KeyW') input.gas = true;
            if (e.code === 'ArrowDown' || e.code === 'KeyS') input.brake = true;
            if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.wheelie = true;

            if (e.code === 'Space' || e.code === 'KeyM' || e.code === 'KeyN') {
                e.preventDefault();
                if (!e.repeat && isRunning && !isPaused && !isCrashing) {
                    const now = performance.now();
                    if (e.code === 'Space' && (now - lastSpaceTime) < 360) {
                        // DOUBLE-SPACE -> STUNT WHEELIE!
                        doubleSpaceWheelieTimer = 2.4;
                        player.jumpBuffer = 0;
                        if (!player.onGround && player.vy > 0) {
                            player.vy = -2.0;
                        }
                        lastSpaceTime = 0;
                    } else {
                        if (e.code === 'Space') lastSpaceTime = now;
                        player.jumpBuffer = 0.14;
                    }
                }
            }

            if (e.code === 'KeyC' && isRunning) {
                cameraMode = (cameraMode + 1) % CAMERA_NAMES.length;
                cameraBtn.textContent = `📷 ${CAMERA_NAMES[cameraMode]}`;
                showComboToast(`📷 Kamera: ${CAMERA_NAMES[cameraMode]}`, '#38bdf8');
            }

            if (e.code === 'KeyP' || e.code === 'Escape') {
                if (isRunning) togglePause();
            }

            if (e.code === 'KeyL' && isRunning) {
                setHeadlight(!isHeadlightOn);
            }

            // Developer level cheat keys 1–9 + 0 for Level 10!
            if (isRunning && ((e.key >= '1' && e.key <= '9') || e.key === '0')) {
                const lvl = e.key === '0' ? 10 : parseInt(e.key, 10);
                loadAndPrepareLevel(lvl, true).then(() => {
                    const cfg = Levels3D.getActiveConfig();
                    showBanner(`LEVEL ${lvl}: ${cfg.name.toUpperCase()}`, 'Level-Sprung aktiviert!', '#ffe047', 1600);
                });
            }
        });

        window.addEventListener('keyup', (e) => {
            if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = false;
            if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = false;
            if (e.code === 'ArrowUp' || e.code === 'KeyW') input.gas = false;
            if (e.code === 'ArrowDown' || e.code === 'KeyS') input.brake = false;
            if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.wheelie = false;
        });

        // Menu buttons
        btnStartGame.addEventListener('click', () => startNewGame());

        btnToggleMusic.addEventListener('click', () => {
            if (typeof initAudio === 'function') initAudio();
            if (!isMenuMusicPlaying) {
                if (typeof playMenuMusic === 'function') playMenuMusic();
                isMenuMusicPlaying = true;
                btnToggleMusic.textContent = '🎵 Musik: AN';
            } else {
                if (typeof stopMenuMusic === 'function') stopMenuMusic();
                isMenuMusicPlaying = false;
                btnToggleMusic.textContent = '🎵 Musik: AUS';
            }
        });

        btnShowHighscores.addEventListener('click', () => {
            highscorePopup.classList.remove('hidden');
            fetchTop20Highscores();
        });

        closeHighscoreBtn.addEventListener('click', () => {
            highscorePopup.classList.add('hidden');
        });

        saveScoreBtn.addEventListener('click', async () => {
            const pName = (playerNameInput.value.trim() || 'Bohne').substring(0, 15);
            saveScoreBtn.disabled = true;
            saveScoreBtn.textContent = 'Speichert...';
            await saveHighscore(pName, score);
            saveScoreBtn.disabled = false;
            saveScoreBtn.textContent = 'Speichern & Hauptmenü';
            namePopup.classList.add('hidden');
            playerNameInput.value = '';
            showMainMenu();
        });

        skipScoreBtn.addEventListener('click', () => {
            namePopup.classList.add('hidden');
            showMainMenu();
        });

        // HUD buttons
        cameraBtn.addEventListener('click', () => {
            cameraMode = (cameraMode + 1) % CAMERA_NAMES.length;
            cameraBtn.textContent = `📷 ${CAMERA_NAMES[cameraMode]}`;
            showComboToast(`📷 Kamera: ${CAMERA_NAMES[cameraMode]}`, '#38bdf8');
        });
        pauseBtn.addEventListener('click', togglePause);
        if (pauseResumeBtn) pauseResumeBtn.addEventListener('click', () => { if (isPaused) togglePause(); });
        if (pauseRestartBtn) pauseRestartBtn.addEventListener('click', () => {
            if (pausePopup) pausePopup.classList.add('hidden');
            isPaused = false;
            pauseBtn.textContent = 'Pause';
            startNewGame(currentLevel);
        });
        if (pauseQuitBtn) pauseQuitBtn.addEventListener('click', () => {
            if (pausePopup) pausePopup.classList.add('hidden');
            pauseBtn.textContent = 'Pause';
            showMainMenu();
        });
        headlightBtn.addEventListener('click', () => setHeadlight(!isHeadlightOn));
        // Already running in iOS/PWA Home-Screen Fullscreen -> hide redundant Fullscreen button!
        const isStandalonePWA = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: fullscreen)').matches;
        if (isStandalonePWA && fullscreenBtn) {
            fullscreenBtn.classList.add('hidden');
        }

        fullscreenBtn.addEventListener('click', () => {
            const docEl = document.documentElement;
            const reqFs = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
            const exitFs = document.exitFullscreen || document.webkitExitFullscreen;
            const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);

            if (isFs && exitFs) {
                exitFs.call(document).catch(() => {});
            } else if (reqFs) {
                Promise.resolve(reqFs.call(docEl)).catch(() => {
                    showBanner('📱 iPhone-Vollbild', 'In Safari unten auf Teilen (□↑) → „Zum Home-Bildschirm“ tippen!', '#38bdf8', 3600);
                });
            } else {
                // iPhone Safari does not allow JS requestFullscreen -> guide user to Home-Screen Fullscreen!
                showBanner('📱 iPhone-Vollbild', 'In Safari unten auf Teilen (□↑) → „Zum Home-Bildschirm“ tippen!', '#38bdf8', 3600);
            }
        });

        // Preview selected level right in the main menu background!
        startLevelSelect.addEventListener('change', () => {
            const lvl = parseInt(startLevelSelect.value, 10) || 1;
            loadAndPrepareLevel(lvl, false);
        });

        // Direct Full-Screen Touch Controls (no cluttered buttons!):
        // - Hold left half -> steer left; Hold right half -> steer right
        // - Hold upper half (y < 45%) -> fast / Gas (combinable with left/right or straight in center!)
        // - Hold bottom center -> Brake
        // - Quick tap anywhere (or 2nd finger tap while steering) -> JUMP!
        function spawnTouchRipple(x, y) {
            const r = document.createElement('div');
            r.className = 'touch-ripple';
            r.style.left = `${x}px`;
            r.style.top = `${y}px`;
            document.body.appendChild(r);
            setTimeout(() => r.remove(), 360);
        }

        function recomputeDirectTouchState() {
            touchState.left = false;
            touchState.right = false;
            touchState.gas = false;
            touchState.brake = false;
            touchState.wheelie = false;

            const w = window.innerWidth || 1;
            const h = window.innerHeight || 1;
            let hasLeftHalf = false;
            let hasRightHalf = false;

            activeTouchMap.forEach((t) => {
                const nx = t.x / w;
                const ny = t.y / h;

                if (nx < 0.5) hasLeftHalf = true;
                else hasRightHalf = true;

                // Upper zone -> Gas (fast)!
                if (ny < 0.45) {
                    touchState.gas = true;
                    if (nx < 0.38) touchState.left = true;
                    else if (nx > 0.62) touchState.right = true;
                } else if (ny > 0.80 && nx >= 0.36 && nx <= 0.64) {
                    // Bottom center -> Brake
                    touchState.brake = true;
                } else {
                    if (nx < 0.5) touchState.left = true;
                    else touchState.right = true;
                }
            });

            // BOTH left AND right sides touched simultaneously -> WHEELIE! (Vorderrad hoch!)
            if (hasLeftHalf && hasRightHalf) {
                touchState.wheelie = true;
                touchState.left = false;
                touchState.right = false;
            }
        }

        viewport.addEventListener('touchstart', (e) => {
            if (!isRunning || isPaused) return;
            e.preventDefault();
            isTouchDevice = true;
            const now = performance.now();

            for (let i = 0; i < e.changedTouches.length; i++) {
                const t = e.changedTouches[i];
                activeTouchMap.set(t.identifier, {
                    startX: t.clientX,
                    startY: t.clientY,
                    x: t.clientX,
                    y: t.clientY,
                    startTime: now
                });
                spawnTouchRipple(t.clientX, t.clientY);
            }
            recomputeDirectTouchState();
        }, { passive: false });

        viewport.addEventListener('touchmove', (e) => {
            if (!isRunning || isPaused) return;
            e.preventDefault();
            for (let i = 0; i < e.changedTouches.length; i++) {
                const t = e.changedTouches[i];
                const rec = activeTouchMap.get(t.identifier);
                if (rec) {
                    rec.x = t.clientX;
                    rec.y = t.clientY;
                }
            }
            recomputeDirectTouchState();
        }, { passive: false });

        function endDirectTouch(e) {
            if (!isRunning) {
                activeTouchMap.clear();
                recomputeDirectTouchState();
                return;
            }
            const now = performance.now();
            for (let i = 0; i < e.changedTouches.length; i++) {
                const t = e.changedTouches[i];
                const rec = activeTouchMap.get(t.identifier);
                if (rec) {
                    const dur = now - rec.startTime;
                    const moved = Math.hypot(t.clientX - rec.startX, t.clientY - rec.startY);
                    // Short clean single tap -> JUMP! (Don't misfire jump when releasing a 2-finger Wheelie!)
                    if (!isPaused && !isCrashing && !touchState.wheelie && dur < 240 && moved < 28) {
                        player.jumpBuffer = 0.16;
                    }
                    activeTouchMap.delete(t.identifier);
                }
            }
            recomputeDirectTouchState();
        }

        viewport.addEventListener('touchend', endDirectTouch, { passive: false });
        viewport.addEventListener('touchcancel', endDirectTouch, { passive: false });
    }

    document.addEventListener('DOMContentLoaded', init);

    return { startNewGame, loadAndPrepareLevel };
})();

// Global hook for lightning.js ("Um den Pott spielen")
function startNewGame() {
    Game3D.startNewGame(1);
}
