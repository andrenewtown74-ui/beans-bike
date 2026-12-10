// ============================================================================
// BOHNEN-KART 3D — 10 CURVY 3D CLOSED-LOOP RACE CIRCUITS (ALL 10 WORLDS!)
// ============================================================================

const Tracks3D = (() => {
    const ROAD_WIDTH = 16.0;
    const HALF_ROAD = ROAD_WIDTH / 2;
    const CURB_WIDTH = 1.25;

    // 10 Distinct Closed-Loop Circuit Definitions (XZ waypoints + elevation profile + theme!)
    const TRACK_DEFS = {
        1: {
            key: 'forest',
            name: 'Wald-Ring',
            subtitle: 'Schnelle Wald-Schikane & sonnige Kurven',
            music: 'Sprocket_Hill_Climb.mp3',
            rivals: ['car', 'jeep', 'taxi', 'beach_buggy', 'car'],
            theme: { skyColor: '#7dd3fc', groundColor: '#4ade80', surfaceColor: '#22c55e', sun: { active: true, color: '#FFD700' }, headlightOn: false },
            points: [
                [0, 0, 0], [0, 0, 85], [35, 1.5, 145], [105, 2.5, 155],
                [150, 1.0, 105], [120, 0, 50], [145, 2.0, -15], [105, 1.5, -75],
                [35, 0.5, -70], [0, 0, -40]
            ]
        },
        2: {
            key: 'snow',
            name: 'Schnee-Serpentine',
            subtitle: 'Eisige Höhenzüge & enge Spitzkehren',
            music: 'Gravity_Pulls_the_Chain.mp3',
            rivals: ['snowcat', 'jeep', 'car', 'snowcat', 'monster_truck'],
            theme: { skyColor: '#60a5fa', groundColor: '#f1f5f9', surfaceColor: '#ffffff', sun: { active: true, color: '#fff1f2' }, headlightOn: false },
            points: [
                [0, 0, 0], [0, 3.0, 85], [55, 6.5, 140], [130, 4.0, 120],
                [105, 1.0, 60], [165, 5.5, 15], [145, 3.5, -60], [75, 1.0, -90],
                [20, 2.0, -65], [0, 0, -35]
            ]
        },
        3: {
            key: 'moon',
            name: 'Mond-Krater-Oval',
            subtitle: 'Niedrige Schwerkraft & gigantische Mond-Wellen',
            music: 'Blauer_Marmor.mp3',
            rivals: ['rover', 'ufo', 'rover', 'monster_truck', 'rover'],
            gravityScale: 0.58,
            theme: { skyColor: '#050816', groundColor: '#4b5563', surfaceColor: '#9ca3af', sun: { active: false }, headlightOn: true },
            points: [
                [0, 0, 0], [0, 4.5, 95], [50, 1.0, 165], [130, 5.5, 155],
                [175, 2.0, 85], [140, 6.0, 5], [160, 1.5, -75], [85, 4.0, -110],
                [20, 1.5, -75], [0, 0, -40]
            ]
        },
        4: {
            key: 'jungle',
            name: 'Dschungel-Schleife',
            subtitle: 'Wilde Tropen-Kurven im Regenwald',
            music: 'Jungle_Theme.mp3',
            rivals: ['jeep', 'beach_buggy', 'monster_truck', 'jeep', 'car'],
            theme: { skyColor: '#34d399', groundColor: '#15803d', surfaceColor: '#166534', sun: { active: true, color: '#FFD700' }, headlightOn: false },
            points: [
                [0, 0, 0], [15, 1.5, 80], [-20, 3.0, 135], [40, 4.0, 185],
                [115, 2.0, 150], [90, 0.5, 85], [150, 3.0, 35], [130, 1.5, -55],
                [55, 2.0, -85], [0, 0, -45]
            ]
        },
        5: {
            key: 'cave',
            name: 'Kristall-Stollen',
            subtitle: 'Dunkle Bergwerks-Röhre mit Scheinwerfer & Loren',
            music: 'Cold_Obsidian.mp3',
            rivals: ['borer', 'minecart', 'minecart', 'rover', 'borer'],
            theme: { skyColor: '#0d0d14', groundColor: '#0d0d14', surfaceColor: '#3f3f46', sun: { active: false }, headlightOn: true, cave: true },
            points: [
                [0, 0, 0], [0, 2.0, 90], [60, 4.0, 150], [140, 2.0, 135],
                [160, 0.0, 55], [115, 2.5, -5], [135, 1.0, -80], [65, 3.0, -100],
                [15, 1.0, -60], [0, 0, -35]
            ]
        },
        6: {
            key: 'paris',
            name: 'Grand Prix de Paris',
            subtitle: 'Boulevard-Drift rund um den Eiffelturm!',
            music: 'Gargoyle_Flight.mp3',
            rivals: ['taxi', 'uber', 'taxi', 'uber', 'car'],
            theme: { skyColor: '#fb923c', groundColor: '#94a3b8', surfaceColor: '#cbd5e1', sun: { active: true, color: '#fef08a' }, headlightOn: false },
            points: [
                [0, 0, 0], [0, 0, 95], [35, 0, 155], [115, 0, 155],
                [155, 0, 95], [155, 0, 5], [115, 0, -55], [80, 0, -25],
                [45, 0, -70], [0, 0, -45]
            ]
        },
        7: {
            key: 'beach',
            name: 'Strand-Lagune',
            subtitle: 'Sonnige Küstenkurven an Meer, Palmen & Leuchtturm',
            music: 'Snapping_at_the_Blue.mp3',
            rivals: ['beach_buggy', 'ice_cream_truck', 'beach_buggy', 'jeep', 'ice_cream_truck'],
            theme: { skyColor: '#38bdf8', groundColor: '#fde68a', surfaceColor: '#fcd34d', sun: { active: true, color: '#FFD700' }, headlightOn: false },
            points: [
                [0, 0, 0], [-10, 1.5, 90], [30, 3.0, 160], [110, 1.5, 170],
                [165, 0.5, 105], [130, 2.5, 35], [155, 1.0, -45], [95, 2.0, -90],
                [25, 0.8, -70], [0, 0, -40]
            ]
        },
        8: {
            key: 'stadium',
            name: 'Stadion-Arena',
            subtitle: 'High-Speed-Flutlicht-Oval vor jubelnden Fans!',
            music: 'Wucht_in_der_Mitte.mp3',
            rivals: ['car', 'taxi', 'beach_buggy', 'monster_truck', 'uber'],
            theme: { skyColor: '#1e3a8a', groundColor: '#16a34a', surfaceColor: '#22c55e', sun: { active: true, color: '#ffffff' }, headlightOn: false },
            points: [
                [0, 0, 0], [0, 0, 105], [45, 0, 160], [115, 0, 160],
                [160, 0, 105], [160, 0, -15], [115, 0, -75], [45, 0, -75],
                [0, 0, -35]
            ]
        },
        9: {
            key: 'volcano',
            name: 'Vulkan-Caldera',
            subtitle: 'Heißer Ritt rund um glühende Vulkankegel!',
            music: 'Magma_Wheelie_Rush.mp3',
            fallbackMusic: 'Overtime_Rush.mp3',
            rivals: ['monster_truck', 'borer', 'monster_truck', 'jeep', 'snowcat'],
            theme: { skyColor: '#450a0a', groundColor: '#1c1917', surfaceColor: '#292524', sun: { active: true, color: '#f97316' }, headlightOn: false },
            points: [
                [0, 0, 0], [0, 4.0, 90], [45, 7.5, 155], [125, 4.5, 160],
                [170, 2.0, 90], [125, 6.0, 25], [160, 3.0, -55], [95, 1.0, -100],
                [30, 2.5, -75], [0, 0, -40]
            ]
        },
        10: {
            key: 'rainbow',
            name: 'Regenbogen-Grand-Prix',
            subtitle: 'Schwebende Achterbahn hoch über den Sternen!',
            music: 'Rainbow_Cloud_Rush.mp3',
            fallbackMusic: 'Overtime_Rush.mp3',
            rivals: ['ufo', 'monster_truck', 'ice_cream_truck', 'ufo', 'taxi'],
            gravityScale: 0.82,
            theme: { skyColor: '#1e1b4b', groundColor: '#312e81', surfaceColor: '#facc15', sun: { active: true, color: '#fef08a' }, headlightOn: false },
            points: [
                [0, 0, 0], [0, 5.0, 95], [55, 9.0, 165], [135, 6.0, 150],
                [175, 1.5, 75], [120, 7.0, 15], [165, 4.0, -65], [90, 8.0, -110],
                [20, 3.0, -75], [0, 0, -40]
            ]
        }
    };

    let activeTrack = null;
    let curve = null;
    let trackLength = 1;
    let worldGroup = null;
    let stadiumFans = [];
    let boostPads = [];
    let stuntRamps = [];
    let itemBoxes = [];
    let minimapPoints = [];
    let minimapBounds = { minX: -10, maxX: 10, minZ: -10, maxZ: 10 };

    const SAMPLES = 360;
    let sampleFrames = [];

    function buildTrack(trackNum) {
        const clamped = Math.max(1, Math.min(10, trackNum));
        activeTrack = TRACK_DEFS[clamped];
        Engine3D.applyTheme(activeTrack);

        const scene = Engine3D.getScene();
        if (worldGroup) scene.remove(worldGroup);
        worldGroup = new THREE.Group();
        stadiumFans = [];
        boostPads = [];
        stuntRamps = [];
        itemBoxes = [];

        // Build closed CatmullRom spline curve
        const vecs = activeTrack.points.map(([x, y, z]) => new THREE.Vector3(x, y, z));
        curve = new THREE.CatmullRomCurve3(vecs, true, 'catmullrom', 0.5);
        trackLength = curve.getLength();

        // Precompute smooth Frenet frames (up = world +Y so track never twists upside-down!)
        sampleFrames = [];
        minimapPoints = [];
        let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;

        for (let i = 0; i <= SAMPLES; i++) {
            const u = (i % SAMPLES) / SAMPLES;
            const pos = curve.getPointAt(u);
            const tangent = curve.getTangentAt(u).normalize();
            const up = new THREE.Vector3(0, 1, 0);
            // Right vector perpendicular to tangent in XZ plane (matches camera looking +tangent: left = +side, right = -side)
            const left = new THREE.Vector3().crossVectors(up, tangent).normalize();
            sampleFrames.push({ u, pos, tangent, left, up });

            if (i < SAMPLES) {
                minimapPoints.push({ x: pos.x, z: pos.z });
                if (pos.x < minX) minX = pos.x;
                if (pos.x > maxX) maxX = pos.x;
                if (pos.z < minZ) minZ = pos.z;
                if (pos.z > maxZ) maxZ = pos.z;
            }
        }
        minimapBounds = { minX, maxX, minZ, maxZ };

        // 1) Ground plane below circuit (hidden on Rainbow Road so it FLOATS in the starry sky!)
        if (activeTrack.key !== 'rainbow') {
            const gCol = activeTrack.key === 'beach' ? '#06b6d4' : (activeTrack.key === 'volcano' ? '#ea580c' : activeTrack.theme.groundColor);
            const gOpts = activeTrack.key === 'volcano' ? { emissive: 0xdc2626, emissiveIntensity: 0.65 } : {};
            const ground = new THREE.Mesh(
                new THREE.PlaneGeometry(900, 900),
                Engine3D.toonMaterial(gCol, gOpts)
            );
            ground.rotation.x = -Math.PI / 2;
            ground.position.set((minX + maxX) * 0.5, activeTrack.key === 'volcano' ? -2.2 : -0.65, (minZ + maxZ) * 0.5);
            ground.receiveShadow = true;
            worldGroup.add(ground);

            // Beach sandy infield island so ocean surrounds the beach circuit!
            if (activeTrack.key === 'beach') {
                const sandPatch = new THREE.Mesh(
                    new THREE.CircleGeometry(145, 28),
                    Engine3D.toonMaterial('#fde68a')
                );
                sandPatch.rotation.x = -Math.PI / 2;
                sandPatch.position.set((minX + maxX) * 0.5, -0.45, (minZ + maxZ) * 0.5);
                worldGroup.add(sandPatch);
            }
        }

        // 2) Continuous Ribbon Road Mesh + Red/White Cartoon Racing Curbs!
        buildRoadRibbon();

        // 3) Checkered Start/Finish Arch at s = 0
        const f0 = getFrameAtDistance(0);
        const startArch = Models3D.createFinishArch();
        startArch.scale.set(1.32, 1.15, 1.0);
        startArch.position.copy(f0.pos);
        startArch.rotation.y = Math.atan2(f0.tangent.x, f0.tangent.z);
        worldGroup.add(startArch);

        // 4) Glowing Turbo Boost Pads & Stunt Ramps around the circuit!
        const boostFracs = [0.14, 0.37, 0.62, 0.84];
        boostFracs.forEach((frac, idx) => {
            const s = frac * trackLength;
            const offset = idx % 2 === 0 ? -3.2 : 3.2;
            const pad = createBoostPadMesh();
            const f = getFrameAtDistance(s);
            const wp = f.pos.clone().addScaledVector(f.left, offset);
            pad.position.set(wp.x, wp.y + 0.08, wp.z);
            pad.rotation.y = Math.atan2(f.tangent.x, f.tangent.z);
            worldGroup.add(pad);
            boostPads.push({ s, offset, halfW: 2.2, halfLen: 3.4 });
        });

        const rampFracs = [0.26, 0.72];
        rampFracs.forEach((frac, idx) => {
            const s = frac * trackLength;
            const offset = idx % 2 === 0 ? 2.5 : -2.5;
            const rampMesh = Models3D.createRoadObstacle('ramp', 4.4, 1.35, '#facc15');
            const f = getFrameAtDistance(s);
            const wp = f.pos.clone().addScaledVector(f.left, offset);
            rampMesh.position.set(wp.x, wp.y + 0.02, wp.z);
            rampMesh.rotation.y = Math.atan2(f.tangent.x, f.tangent.z);
            worldGroup.add(rampMesh);
            stuntRamps.push({ s, offset, halfW: 2.4, halfLen: 2.4 });
        });

        // 5) Floating 3D Soap-Bubble Item Boxes ("🫧?") in 4 rows across the circuit!
        const itemRowFracs = [0.09, 0.31, 0.54, 0.79];
        itemRowFracs.forEach((frac) => {
            const s = frac * trackLength;
            const f = getFrameAtDistance(s);
            [-4.2, 0, 4.2].forEach((offset) => {
                const boxMesh = createItemBubbleMesh();
                const wp = f.pos.clone().addScaledVector(f.left, offset);
                boxMesh.position.set(wp.x, wp.y + 1.45, wp.z);
                worldGroup.add(boxMesh);
                itemBoxes.push({
                    s,
                    offset,
                    mesh: boxMesh,
                    baseY: wp.y + 1.45,
                    respawnTimer: 0,
                    phase: Math.random() * Math.PI * 2
                });
            });
        });

        // 6) Rich Themed Scenery flanking the circuit + Centerpiece Landmarks!
        populateCircuitScenery(minX, maxX, minZ, maxZ);

        scene.add(worldGroup);
        return {
            config: activeTrack,
            trackLength,
            boostPads,
            stuntRamps,
            itemBoxes,
            minimapPoints,
            minimapBounds
        };
    }

    function buildRoadRibbon() {
        const positions = [];
        const uvs = [];
        const indices = [];

        const curbPos = [];
        const curbCol = [];
        const curbIdx = [];

        let distAccum = 0;
        for (let i = 0; i <= SAMPLES; i++) {
            const f = sampleFrames[i];
            if (i > 0) distAccum += f.pos.distanceTo(sampleFrames[i - 1].pos);

            const pL = f.pos.clone().addScaledVector(f.left, HALF_ROAD);
            const pR = f.pos.clone().addScaledVector(f.left, -HALF_ROAD);
            positions.push(pL.x, pL.y + 0.02, pL.z, pR.x, pR.y + 0.02, pR.z);
            const v = distAccum / 14;
            uvs.push(0, v, 1, v);

            // Outer racing curbs (alternating red/white or neon/white stripes!)
            const pCLOut = f.pos.clone().addScaledVector(f.left, HALF_ROAD + CURB_WIDTH);
            const pCROut = f.pos.clone().addScaledVector(f.left, -(HALF_ROAD + CURB_WIDTH));
            const isAlt = Math.floor(i / 2) % 2 === 0;
            const c1 = activeTrack.key === 'rainbow' ? new THREE.Color('#facc15') : (activeTrack.key === 'cave' ? new THREE.Color('#38bdf8') : new THREE.Color('#ef4444'));
            const c2 = new THREE.Color('#ffffff');
            const col = isAlt ? c1 : c2;

            // Left curb quad verts (0: inner, 1: outer) + Right curb quad verts (2: inner, 3: outer)
            curbPos.push(
                pL.x, pL.y + 0.05, pL.z,
                pCLOut.x, pCLOut.y + 0.16, pCLOut.z,
                pR.x, pR.y + 0.05, pR.z,
                pCROut.x, pCROut.y + 0.16, pCROut.z
            );
            for (let k = 0; k < 4; k++) curbCol.push(col.r, col.g, col.b);

            if (i < SAMPLES) {
                const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
                indices.push(a, c, b, b, c, d);

                const ca = i * 4;
                // Left curb
                curbIdx.push(ca, ca + 1, ca + 4, ca + 1, ca + 5, ca + 4);
                // Right curb
                curbIdx.push(ca + 2, ca + 6, ca + 3, ca + 3, ca + 6, ca + 7);
            }
        }

        const roadGeo = new THREE.BufferGeometry();
        roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        roadGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        roadGeo.setIndex(indices);
        roadGeo.computeVertexNormals();

        const roadTex = Engine3D.getRoadTexture(
            activeTrack.key,
            activeTrack.theme.surfaceColor,
            activeTrack.theme.groundColor
        ).clone();
        roadTex.wrapS = THREE.RepeatWrapping;
        roadTex.wrapT = THREE.RepeatWrapping;
        roadTex.repeat.set(1, 1);
        roadTex.needsUpdate = true;

        const roadMesh = new THREE.Mesh(
            roadGeo,
            Engine3D.toonMaterial('#ffffff', { map: roadTex, side: THREE.DoubleSide })
        );
        roadMesh.receiveShadow = true;
        worldGroup.add(roadMesh);

        const curbGeo = new THREE.BufferGeometry();
        curbGeo.setAttribute('position', new THREE.Float32BufferAttribute(curbPos, 3));
        curbGeo.setAttribute('color', new THREE.Float32BufferAttribute(curbCol, 3));
        curbGeo.setIndex(curbIdx);
        curbGeo.computeVertexNormals();
        const curbMesh = new THREE.Mesh(
            curbGeo,
            new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })
        );
        worldGroup.add(curbMesh);
    }

    function createBoostPadMesh() {
        const c = document.createElement('canvas');
        c.width = 128; c.height = 128;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, 128, 128);
        const cols = ['#22c55e', '#facc15', '#38bdf8'];
        for (let i = 0; i < 3; i++) {
            ctx.fillStyle = cols[i];
            const y = 14 + i * 36;
            ctx.beginPath();
            ctx.moveTo(64, y);
            ctx.lineTo(114, y + 26);
            ctx.lineTo(94, y + 26);
            ctx.lineTo(64, y + 12);
            ctx.lineTo(34, y + 26);
            ctx.lineTo(14, y + 26);
            ctx.closePath();
            ctx.fill();
        }
        const tex = new THREE.CanvasTexture(c);
        const m = new THREE.Mesh(
            new THREE.PlaneGeometry(3.8, 6.2),
            new THREE.MeshBasicMaterial({ map: tex })
        );
        m.rotation.x = -Math.PI / 2;
        return m;
    }

    function createItemBubbleMesh() {
        const g = new THREE.Group();
        const bub = Models3D.createSoapBubble();
        bub.scale.setScalar(1.25);
        g.add(bub);
        // Spinning golden "?" cube inside the soap bubble!
        const cube = new THREE.Mesh(
            new THREE.BoxGeometry(0.75, 0.75, 0.75),
            Engine3D.toonMaterial('#facc15', { emissive: 0xf59e0b, emissiveIntensity: 0.55 })
        );
        Engine3D.addOutline(cube, 1.12);
        cube.name = 'itemCube';
        g.add(cube);
        return g;
    }

    function populateCircuitScenery(minX, maxX, minZ, maxZ) {
        const key = activeTrack.key;
        const cx = (minX + maxX) * 0.5;
        const cz = (minZ + maxZ) * 0.5;

        // Centerpiece Landmarks in the circuit infield!
        if (key === 'paris') {
            const eiffel = Models3D.createEiffelTower();
            eiffel.scale.setScalar(1.15);
            eiffel.position.set(cx, -0.5, cz);
            worldGroup.add(eiffel);
        } else if (key === 'volcano') {
            const giantVolc = Models3D.createVolcano(true);
            giantVolc.position.set(cx, -2.5, cz);
            worldGroup.add(giantVolc);
        } else if (key === 'beach') {
            const lh = Models3D.createLighthouse();
            lh.position.set(cx, -0.5, cz);
            worldGroup.add(lh);
        }

        // Overhead Arches (Cave, Jungle, Rainbow)
        if (key === 'cave' || key === 'jungle' || key === 'rainbow') {
            const archCount = key === 'cave' ? 24 : (key === 'rainbow' ? 10 : 8);
            for (let i = 0; i < archCount; i++) {
                const s = ((i + 0.5) / archCount) * trackLength;
                const f = getFrameAtDistance(s);
                const arch = key === 'cave'
                    ? Models3D.createCaveArch()
                    : (key === 'rainbow' ? Models3D.createRainbowArch() : Models3D.createJungleArch());
                arch.position.copy(f.pos);
                arch.rotation.y = Math.atan2(f.tangent.x, f.tangent.z);
                if (key === 'cave') arch.scale.set(1.22, 1.15, 1.0);
                worldGroup.add(arch);
            }
        }

        // Stadium Grandstands along outer/inner straightaways
        if (key === 'stadium') {
            for (let i = 0; i < 16; i++) {
                const s = (i / 16) * trackLength;
                const f = getFrameAtDistance(s);
                const side = (i % 2 === 0) ? 1 : -1;
                const stand = Models3D.createStadiumStand(side);
                const wp = f.pos.clone().addScaledVector(f.left, side * (HALF_ROAD + 3.0));
                stand.position.set(wp.x, wp.y - 0.3, wp.z);
                stand.rotation.y = Math.atan2(f.tangent.x, f.tangent.z);
                worldGroup.add(stand);
                if (stand.userData.fans) stadiumFans.push(...stand.userData.fans);
            }
            return;
        }

        // Props flanking the track safely outside road curbs!
        const propCount = key === 'cave' ? 0 : 48;
        for (let i = 0; i < propCount; i++) {
            const s = (i / propCount) * trackLength;
            const f = getFrameAtDistance(s);
            const side = (i % 2 === 0) ? 1 : -1;
            const extraDist = 5.5 + (i % 5) * 4.2;
            const wp = f.pos.clone().addScaledVector(f.left, side * (HALF_ROAD + extraDist));

            // Make sure prop isn't accidentally sitting on another curve of the track!
            if (isTooCloseToTrack(wp.x, wp.z, HALF_ROAD + 3.2)) continue;

            let prop = null;
            if (key === 'forest') {
                prop = i % 5 === 0 ? Models3D.createBuilding(false) : (i % 7 === 0 ? Models3D.createMountain('#64748b', false) : Models3D.createTree('forest'));
            } else if (key === 'snow') {
                prop = i % 3 === 0 ? Models3D.createMountain('#94a3b8', true) : Models3D.createTree('snow');
            } else if (key === 'moon') {
                prop = Models3D.createMountain('#4b5563', false);
                prop.scale.setScalar(0.55 + (i % 3) * 0.25);
            } else if (key === 'jungle') {
                prop = i % 2 === 0 ? Models3D.createTree('jungle') : Models3D.createTree('palm');
            } else if (key === 'paris') {
                prop = i % 3 === 0 ? Models3D.createTree('forest') : Models3D.createBuilding(true);
            } else if (key === 'beach') {
                const mod = i % 5;
                if (mod === 0) prop = Models3D.createTree('palm');
                else if (mod === 1) prop = Models3D.createBeachUmbrella();
                else if (mod === 2) prop = Models3D.createSandcastle();
                else if (mod === 3) prop = Models3D.createLifeguardTower();
                else prop = Models3D.createSailboat();
            } else if (key === 'volcano') {
                prop = i % 3 === 0 ? Models3D.createVolcano(false) : Models3D.createVolcanoRock();
            } else if (key === 'rainbow') {
                prop = Models3D.createCloudIsland();
                wp.y += -2.5 + (i % 4) * 2.5;
            }

            if (prop) {
                prop.position.set(wp.x, wp.y - 0.4, wp.z);
                prop.rotation.y = Math.atan2(f.tangent.x, f.tangent.z);
                worldGroup.add(prop);
            }
        }
    }

    function isTooCloseToTrack(x, z, minDist) {
        const minSq = minDist * minDist;
        for (let i = 0; i < SAMPLES; i += 3) {
            const p = sampleFrames[i].pos;
            const dx = p.x - x, dz = p.z - z;
            if (dx * dx + dz * dz < minSq) return true;
        }
        return false;
    }

    function wrapDistance(s) {
        let r = s % trackLength;
        if (r < 0) r += trackLength;
        return r;
    }

    function getFrameAtDistance(s) {
        const wrapped = wrapDistance(s);
        const fIdx = (wrapped / trackLength) * SAMPLES;
        const i0 = Math.floor(fIdx) % SAMPLES;
        const i1 = (i0 + 1) % SAMPLES;
        const t = fIdx - Math.floor(fIdx);

        const a = sampleFrames[i0];
        const b = sampleFrames[i1];

        const pos = a.pos.clone().lerp(b.pos, t);
        const tangent = a.tangent.clone().lerp(b.tangent, t).normalize();
        const left = a.left.clone().lerp(b.left, t).normalize();
        return { pos, tangent, left };
    }

    // Track curvature at distance s (positive = left turn, negative = right turn)
    function getCurvatureAt(s) {
        const fA = getFrameAtDistance(s - 3);
        const fB = getFrameAtDistance(s + 3);
        // Cross product Y of tangents
        return fA.tangent.z * fB.tangent.x - fA.tangent.x * fB.tangent.z;
    }

    function updateDecorations(dt, timeSec) {
        // Spin & bob Soap-Bubble Item Boxes!
        for (let i = 0; i < itemBoxes.length; i++) {
            const b = itemBoxes[i];
            if (b.respawnTimer > 0) {
                b.respawnTimer -= dt;
                if (b.respawnTimer <= 0) b.mesh.visible = true;
            }
            if (b.mesh.visible) {
                b.mesh.position.y = b.baseY + Math.sin(timeSec * 3.5 + b.phase) * 0.28;
                const cube = b.mesh.getObjectByName('itemCube');
                if (cube) {
                    cube.rotation.y += dt * 2.6;
                    cube.rotation.x += dt * 1.4;
                }
            }
        }
        // Stadium cheering Mexican Wave!
        for (let i = 0; i < stadiumFans.length; i++) {
            const f = stadiumFans[i];
            const wave = Math.max(0, Math.sin(timeSec * 5.2 - f.userData.phase));
            f.position.y = f.userData.baseY + wave * 0.65;
        }
    }

    return {
        ROAD_WIDTH,
        HALF_ROAD,
        TRACK_DEFS,
        buildTrack,
        wrapDistance,
        getFrameAtDistance,
        getCurvatureAt,
        updateDecorations,
        getActiveTrack: () => activeTrack,
        getTrackLength: () => trackLength,
        getWorldGroup: () => worldGroup
    };
})();
