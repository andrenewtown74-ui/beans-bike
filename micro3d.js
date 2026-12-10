// ============================================================================
// BOHNEN-BIKE: MINI-WELT 3D — GIANT 12:1 SCALE WORLDS, UNDER-DRIVABLE COLOSSAL
// VEHICLES & FLY-BRAIN PRECOGNITION VISUALS (ALL 10 WORLDS!)
// ============================================================================

const Micro3D = (() => {
    const ROAD_WIDTH = 28.0;       // Giant boulevard when you are 15 cm tall!
    const HALF_ROAD = ROAD_WIDTH / 2;
    const LEVEL_LENGTH = 1350;     // Epic micro-journey per world

    const WORLDS = {
        1: {
            key: 'forest',
            name: 'Riesen-Wald & Stadt',
            subtitle: 'Gigantische Bäume, Hochhäuser & haushohe Autos zum Durchfahren!',
            music: 'Sprocket_Hill_Climb.mp3',
            vehicles: ['giant_car', 'giant_taxi', 'giant_truck'],
            hazards: ['giant_shoe', 'giant_acorn', 'giant_can', 'giant_cone'],
            theme: { skyColor: '#7dd3fc', groundColor: '#4ade80', surfaceColor: '#22c55e', sun: { active: true, color: '#FFD700' }, headlightOn: false }
        },
        2: {
            key: 'snow',
            name: 'Gletscher-Giganten',
            subtitle: 'Monstermäßige Pistenraupen & Zeitlupen-Schneelawinen!',
            music: 'Gravity_Pulls_the_Chain.mp3',
            vehicles: ['giant_snowcat', 'giant_truck', 'giant_car'],
            hazards: ['giant_snowball', 'giant_shoe', 'giant_cone'],
            theme: { skyColor: '#60a5fa', groundColor: '#f1f5f9', surfaceColor: '#ffffff', sun: { active: true, color: '#fff1f2' }, headlightOn: false }
        },
        3: {
            key: 'moon',
            name: 'Titanen-Mond',
            subtitle: 'Riesige Mond-Rover & Zeitlupen-Meteoriten im Sternenhimmel!',
            music: 'Blauer_Marmor.mp3',
            gravityScale: 0.56,
            vehicles: ['giant_rover', 'giant_ufo', 'giant_monster'],
            hazards: ['giant_meteor', 'giant_can'],
            theme: { skyColor: '#050816', groundColor: '#4b5563', surfaceColor: '#9ca3af', sun: { active: false }, headlightOn: true }
        },
        4: {
            key: 'jungle',
            name: 'Urwald der Riesen',
            subtitle: 'Fallende Riesen-Regentropfen wie Wasserbomben & Safari-Kolosse!',
            music: 'Jungle_Theme.mp3',
            vehicles: ['giant_jeep', 'giant_truck', 'giant_monster'],
            hazards: ['giant_raindrop', 'giant_acorn', 'giant_shoe'],
            theme: { skyColor: '#34d399', groundColor: '#15803d', surfaceColor: '#166534', sun: { active: true, color: '#FFD700' }, headlightOn: false }
        },
        5: {
            key: 'cave',
            name: 'Koloss-Kristallhöhle',
            subtitle: 'Gigantische Gold-Loren & herabstürzende Leucht-Stalaktiten!',
            music: 'Cold_Obsidian.mp3',
            vehicles: ['giant_minecart', 'giant_truck', 'giant_rover'],
            hazards: ['giant_stalactite', 'giant_meteor'],
            theme: { skyColor: '#0d0d14', groundColor: '#0d0d14', surfaceColor: '#3f3f46', sun: { active: false }, headlightOn: true, cave: true }
        },
        6: {
            key: 'paris',
            name: 'Riesen-Paris',
            subtitle: 'Unter haushohen Pariser Taxis durch — direkt unter dem Eiffelturm!',
            music: 'Gargoyle_Flight.mp3',
            vehicles: ['giant_taxi', 'giant_car', 'giant_truck'],
            hazards: ['giant_shoe', 'giant_can', 'giant_cone'],
            theme: { skyColor: '#fb923c', groundColor: '#94a3b8', surfaceColor: '#cbd5e1', sun: { active: true, color: '#fef08a' }, headlightOn: false }
        },
        7: {
            key: 'beach',
            name: 'Giganten-Strand',
            subtitle: 'Riesige Strand-Buggys, Eiswagen & haushohe Wasserbälle!',
            music: 'Snapping_at_the_Blue.mp3',
            vehicles: ['giant_buggy', 'giant_icecream', 'giant_jeep'],
            hazards: ['giant_beachball', 'giant_shoe', 'giant_can'],
            theme: { skyColor: '#38bdf8', groundColor: '#fde68a', surfaceColor: '#fcd34d', sun: { active: true, color: '#FFD700' }, headlightOn: false }
        },
        8: {
            key: 'stadium',
            name: 'Titanen-Stadion',
            subtitle: 'Haushohe Fußbälle & Mega-Stollenschuhe im Zeitlupen-Flutlicht!',
            music: 'Wucht_in_der_Mitte.mp3',
            vehicles: ['giant_truck', 'giant_car', 'giant_monster'],
            hazards: ['giant_soccerball', 'giant_shoe', 'giant_cone'],
            theme: { skyColor: '#1e3a8a', groundColor: '#16a34a', surfaceColor: '#22c55e', sun: { active: true, color: '#ffffff' }, headlightOn: false }
        },
        9: {
            key: 'volcano',
            name: 'Vulkan-Koloss',
            subtitle: 'Gigantische Monster-Trucks & feurige Zeitlupen-Lavabrocken!',
            music: 'Magma_Wheelie_Rush.mp3',
            fallbackMusic: 'Overtime_Rush.mp3',
            vehicles: ['giant_monster', 'giant_truck', 'giant_minecart'],
            hazards: ['giant_meteor', 'giant_stalactite'],
            theme: { skyColor: '#450a0a', groundColor: '#1c1917', surfaceColor: '#292524', sun: { active: true, color: '#f97316' }, headlightOn: false }
        },
        10: {
            key: 'rainbow',
            name: 'Kosmos-Regenbogen',
            subtitle: 'Riesige UFOs & Sternenkristalle auf der schwebenden Giganten-Piste!',
            music: 'Rainbow_Cloud_Rush.mp3',
            fallbackMusic: 'Overtime_Rush.mp3',
            gravityScale: 0.78,
            vehicles: ['giant_ufo', 'giant_monster', 'giant_icecream'],
            hazards: ['giant_star', 'giant_beachball', 'giant_meteor'],
            theme: { skyColor: '#1e1b4b', groundColor: '#312e81', surfaceColor: '#facc15', sun: { active: true, color: '#fef08a' }, headlightOn: false }
        }
    };

    let activeWorld = WORLDS[1];
    let worldGroup = null;
    let roadLength = LEVEL_LENGTH + 180;
    let stadiumFans = [];

    // Real 3D rolling hill elevation profile per world — Road, Sidewalks, Cars, Hazards & Bean ALL follow it!
    function getTerrainHeight(z) {
        if (!activeWorld) return 0;
        const key = activeWorld.key;
        if (key === 'paris' || key === 'stadium' || key === 'cave') return 0;
        const zz = Math.max(0, z);
        // Smooth flat start zone (first 55m) & flat finish zone
        const startFade = Math.min(1, zz / 55);
        const endFade = Math.min(1, Math.max(0, (LEVEL_LENGTH - zz) / 70));
        const env = startFade * endFade;
        if (key === 'snow') return (Math.sin(zz * 0.022) * 4.5 + Math.sin(zz * 0.052) * 1.8) * env;
        if (key === 'moon') return (Math.sin(zz * 0.019) * 5.2 + Math.cos(zz * 0.044) * 2.0) * env;
        if (key === 'beach') return (Math.sin(zz * 0.024) * 3.2 + Math.sin(zz * 0.055) * 1.2) * env;
        if (key === 'volcano') return (Math.sin(zz * 0.026) * 4.8 + Math.sin(zz * 0.06) * 1.6) * env;
        if (key === 'rainbow') return (Math.sin(zz * 0.02) * 5.5 + Math.cos(zz * 0.048) * 2.2) * env;
        // Forest + City & Jungle: gentle scenic rolling boulevard hills
        return (Math.sin(zz * 0.018) * 2.4 + Math.sin(zz * 0.042) * 0.9) * env;
    }

    function getTerrainSlope(z) {
        return (getTerrainHeight(z + 1.0) - getTerrainHeight(z - 1.0)) * 0.5;
    }

    function box(w, h, d, color, outline = 1.05, opts = {}) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), Engine3D.toonMaterial(color, opts));
        m.castShadow = true;
        m.receiveShadow = true;
        if (outline > 1.0) Engine3D.addOutline(m, outline);
        return m;
    }

    function cyl(rt, rb, h, segs, color, outline = 1.06, opts = {}) {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segs), Engine3D.toonMaterial(color, opts));
        m.castShadow = true;
        m.receiveShadow = true;
        if (outline > 1.0) {
            const out = new THREE.Mesh(
                m.geometry,
                new THREE.MeshBasicMaterial({ color: 0x0b0f19, side: THREE.BackSide })
            );
            out.scale.set(outline, 1.006, outline);
            m.add(out);
        }
        return m;
    }

    function sphere(r, segs, color, outline = 1.07, opts = {}) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(r, segs, Math.max(8, Math.floor(segs * 0.75))), Engine3D.toonMaterial(color, opts));
        m.castShadow = true;
        if (outline > 1.0) Engine3D.addOutline(m, outline);
        return m;
    }

    // ==================== BUILD GIANT 12:1 WORLD CORRIDOR ====================
    function buildWorld(levelNum) {
        const clamped = Math.max(1, Math.min(10, levelNum));
        activeWorld = WORLDS[clamped];
        Engine3D.applyTheme(activeWorld);

        const scene = Engine3D.getScene();
        if (worldGroup) scene.remove(worldGroup);
        worldGroup = new THREE.Group();
        stadiumFans = [];

        const key = activeWorld.key;

        // 1) Giant Road Ribbon (28m wide — follows real 3D rolling hills getTerrainHeight(z)!)
        const segsZ = Math.round(roadLength / 4);
        const roadTex = Engine3D.getRoadTexture(key);
        roadTex.repeat.set(1, Math.round(roadLength / 26));
        const roadGeo = new THREE.PlaneGeometry(ROAD_WIDTH, roadLength, 2, segsZ);
        roadGeo.rotateX(-Math.PI / 2);
        const rPos = roadGeo.attributes.position;
        for (let i = 0; i < rPos.count; i++) {
            const wz = rPos.getZ(i) + roadLength * 0.5 - 60;
            rPos.setY(i, getTerrainHeight(wz));
        }
        roadGeo.computeVertexNormals();
        const roadMat = new THREE.MeshToonMaterial({ map: roadTex });
        const road = new THREE.Mesh(roadGeo, roadMat);
        road.position.set(0, 0, roadLength * 0.5 - 60);
        road.receiveShadow = true;
        worldGroup.add(road);

        // 2) Towering Giant Sidewalk Curbs (2.2m tall cliffs following the exact terrain hills!)
        if (key !== 'rainbow') {
            const curbColor = key === 'snow' ? '#e2e8f0' : (key === 'volcano' ? '#292524' : '#cbd5e1');
            const gCol = key === 'beach' ? '#06b6d4' : (key === 'volcano' ? '#ea580c' : activeWorld.theme.groundColor);
            const gOpts = key === 'volcano' ? { emissive: 0xdc2626, emissiveIntensity: 0.65 } : {};
            const sideGroundW = 240;

            [-1, 1].forEach((side) => {
                // Raised sidewalk top ribbon (10m wide) following hills cleanly!
                const swGeo = new THREE.PlaneGeometry(10, roadLength, 1, segsZ);
                swGeo.rotateX(-Math.PI / 2);
                const swPos = swGeo.attributes.position;
                for (let i = 0; i < swPos.count; i++) {
                    const wz = swPos.getZ(i) + roadLength * 0.5 - 60;
                    swPos.setY(i, getTerrainHeight(wz) + 2.2);
                }
                swGeo.computeVertexNormals();
                const swTop = new THREE.Mesh(swGeo, Engine3D.toonMaterial(curbColor));
                swTop.position.set(side * (HALF_ROAD + 5.0), 0, roadLength * 0.5 - 60);
                swTop.receiveShadow = true;
                worldGroup.add(swTop);

                // Vertical 2.2m curb cliff face along the road edge
                const wallGeo = new THREE.PlaneGeometry(roadLength, 2.2, segsZ, 1);
                wallGeo.rotateY(side > 0 ? -Math.PI / 2 : Math.PI / 2);
                const wPos = wallGeo.attributes.position;
                for (let i = 0; i < wPos.count; i++) {
                    const wz = wPos.getZ(i) + roadLength * 0.5 - 60;
                    wPos.setY(i, wPos.getY(i) + getTerrainHeight(wz) + 1.1);
                }
                wallGeo.computeVertexNormals();
                const wall = new THREE.Mesh(wallGeo, Engine3D.toonMaterial('#94a3b8'));
                wall.position.set(side * HALF_ROAD, 0, roadLength * 0.5 - 60);
                worldGroup.add(wall);

                // Giant Outer Ground Plane strictly OUTSIDE the sidewalks (following hills!)
                const sgGeo = new THREE.PlaneGeometry(sideGroundW, roadLength, 2, Math.round(segsZ / 2));
                sgGeo.rotateX(-Math.PI / 2);
                const sgPos = sgGeo.attributes.position;
                for (let i = 0; i < sgPos.count; i++) {
                    const wz = sgPos.getZ(i) + roadLength * 0.5 - 60;
                    sgPos.setY(i, getTerrainHeight(wz) + 2.15);
                }
                sgGeo.computeVertexNormals();
                const sideGround = new THREE.Mesh(sgGeo, Engine3D.toonMaterial(gCol, gOpts));
                sideGround.position.set(side * (HALF_ROAD + 9.8 + sideGroundW * 0.5), 0, roadLength * 0.5 - 60);
                sideGround.receiveShadow = true;
                worldGroup.add(sideGround);
            });
        }

        // 3) Checkered Finish Gate at LEVEL_LENGTH (sitting flush on terrain!)
        const finishArch = Models3D.createFinishArch();
        finishArch.scale.set(2.3, 2.0, 1.4);
        finishArch.position.set(0, getTerrainHeight(LEVEL_LENGTH), LEVEL_LENGTH);
        worldGroup.add(finishArch);

        // 4) COLOSSAL SCENERY (Skyscraper grass, 45m trees, 70m city towers!)
        populateGiantScenery(key);

        scene.add(worldGroup);
        return activeWorld;
    }

    function createGiantGrassTuft(color = '#22c55e') {
        const g = new THREE.Group();
        for (let i = 0; i < 5; i++) {
            const h = 7 + (i % 3) * 4.5;
            const blade = new THREE.Mesh(
                new THREE.ConeGeometry(0.85, h, 5),
                Engine3D.toonMaterial(color)
            );
            Engine3D.addOutline(blade, 1.07);
            blade.position.set((i - 2) * 1.1, h * 0.48, (i % 2 - 0.5) * 1.4);
            blade.rotation.z = (i - 2) * 0.14;
            blade.rotation.x = (i % 2 === 0 ? 1 : -1) * 0.08;
            g.add(blade);
        }
        return g;
    }

    function createGiantStreetLamp(side) {
        const g = new THREE.Group();
        const pole = cyl(0.55, 0.75, 34, 8, '#334155', 1.06);
        pole.position.y = 17;
        const arm = box(9.5, 0.65, 0.65, '#475569', 1.06);
        arm.position.set(-side * 4.2, 33.5, 0);
        const lamp = box(3.4, 0.9, 1.6, '#fef08a', 1.08, { emissive: 0xfde047, emissiveIntensity: 0.9 });
        lamp.position.set(-side * 7.8, 32.8, 0);
        g.add(pole, arm, lamp);
        return g;
    }

    function populateGiantScenery(key) {
        // Overhead Colossal Arches for Cave / Jungle / Rainbow
        if (key === 'cave' || key === 'jungle' || key === 'rainbow') {
            const step = key === 'cave' ? 38 : 65;
            for (let z = 30; z < LEVEL_LENGTH + 80; z += step) {
                const arch = key === 'cave'
                    ? Models3D.createCaveArch()
                    : (key === 'rainbow' ? Models3D.createRainbowArch() : Models3D.createJungleArch());
                arch.scale.set(2.45, 2.35, 1.8);
                arch.position.set(0, getTerrainHeight(z), z);
                worldGroup.add(arch);
            }
        }

        // Giant Overhead Grapple Cables / Sky Lines across the boulevard (so climbing high feels awesome!)
        const cableColor = key === 'jungle' ? 0x15803d : (key === 'rainbow' ? 0xfde047 : 0x1e293b);
        for (let z = 35; z < LEVEL_LENGTH + 60; z += 45) {
            const cable = new THREE.Mesh(
                new THREE.CylinderGeometry(0.14, 0.14, ROAD_WIDTH + 10, 6),
                new THREE.MeshBasicMaterial({ color: cableColor })
            );
            cable.rotation.z = Math.PI / 2;
            cable.position.set(0, getTerrainHeight(z) + 16.5, z);
            worldGroup.add(cable);
        }

        // Giant Forest + City Skyscrapers (Level 1 = Wald mit Stadt!) & other 9 giant worlds
        // ALL props positioned strictly outside road + sidewalk using their real scaled radius so NO mountain ever clips into the road!
        for (let z = 20; z < LEVEL_LENGTH + 90; z += 34) {
            const terrY = getTerrainHeight(z);
            [-1, 1].forEach((side, sIdx) => {
                const jitter = ((z * 7 + sIdx * 13) % 14);

                // Giant Grass Blades hugging the sidewalk edge cleanly outside the road!
                if (key === 'forest' || key === 'jungle' || key === 'stadium') {
                    const tuft = createGiantGrassTuft(key === 'jungle' ? '#15803d' : '#22c55e');
                    const tz = z + sIdx * 12;
                    tuft.position.set(side * (HALF_ROAD + 4.4), getTerrainHeight(tz) + 2.1, tz);
                    worldGroup.add(tuft);
                }

                // Giant Streetlamps lining Forest+City & Paris!
                if ((key === 'forest' || key === 'paris') && ((Math.floor(z / 34) + sIdx) % 3 === 0)) {
                    const lamp = createGiantStreetLamp(side);
                    lamp.position.set(side * (HALF_ROAD + 2.6), terrY + 2.1, z);
                    worldGroup.add(lamp);
                }

                let prop = null;
                let extraMargin = 14; // Safe default outside sidewalk!

                if (key === 'forest') {
                    const pick = (Math.floor(z / 34) + sIdx) % 3;
                    if (pick === 0) {
                        prop = Models3D.createBuilding(false);
                        prop.scale.set(2.8, 3.8 + ((z % 3) * 0.9), 2.8);
                        extraMargin = 22;
                    } else if (pick === 1) {
                        prop = Models3D.createTree('forest');
                        prop.scale.setScalar(3.6 + (z % 2) * 0.8);
                        extraMargin = 16;
                    } else {
                        prop = Models3D.createTree('forest');
                        prop.scale.setScalar(3.2);
                        extraMargin = 15;
                        const tower = Models3D.createBuilding(true);
                        tower.scale.set(3.4, 5.2, 3.4);
                        tower.position.set(side * (HALF_ROAD + 42), terrY + 2.1, z + 8);
                        worldGroup.add(tower);
                    }
                } else if (key === 'snow') {
                    const isTree = ((Math.floor(z / 34) + sIdx) % 2 === 0);
                    prop = isTree ? Models3D.createTree('snow') : Models3D.createMountain('#94a3b8', true);
                    prop.scale.setScalar(isTree ? 3.8 : 2.5);
                    extraMargin = isTree ? 16 : 48; // Giant mountain base stays 100% outside the road!
                } else if (key === 'moon') {
                    prop = Models3D.createMountain('#4b5563', false);
                    prop.scale.setScalar(2.3 + (sIdx * 0.4));
                    extraMargin = 48; // Giant moon mountain stays 100% outside the road!
                } else if (key === 'jungle') {
                    prop = ((Math.floor(z / 34) + sIdx) % 2 === 0) ? Models3D.createTree('jungle') : Models3D.createTree('palm');
                    prop.scale.setScalar(3.8);
                    extraMargin = 18;
                } else if (key === 'paris') {
                    if (sIdx === 0 && Math.floor(z / 34) % 9 === 4) {
                        prop = Models3D.createEiffelTower();
                        prop.scale.setScalar(2.4);
                        extraMargin = 38;
                    } else {
                        prop = Models3D.createBuilding(true);
                        prop.scale.set(2.9, 4.2, 2.9);
                        extraMargin = 23;
                    }
                } else if (key === 'beach') {
                    const mod = (Math.floor(z / 34) + sIdx) % 4;
                    if (mod === 0) { prop = Models3D.createTree('palm'); prop.scale.setScalar(3.6); extraMargin = 16; }
                    else if (mod === 1) { prop = Models3D.createBeachUmbrella(); prop.scale.setScalar(3.4); extraMargin = 18; }
                    else if (mod === 2) { prop = Models3D.createSandcastle(); prop.scale.setScalar(3.2); extraMargin = 19; }
                    else { prop = Models3D.createLifeguardTower(); prop.scale.setScalar(2.8); extraMargin = 18; }
                } else if (key === 'stadium') {
                    prop = Models3D.createStadiumStand(side);
                    prop.scale.set(2.1, 2.2, 2.1);
                    extraMargin = 13;
                    if (prop.userData.fans) stadiumFans.push(...prop.userData.fans);
                } else if (key === 'volcano') {
                    const isVolc = ((Math.floor(z / 34) + sIdx) % 2 === 0);
                    prop = isVolc ? Models3D.createVolcano(false) : Models3D.createVolcanoRock();
                    prop.scale.setScalar(isVolc ? 2.4 : 2.6);
                    extraMargin = isVolc ? 52 : 20; // Giant volcano cone stays 100% outside the road!
                } else if (key === 'rainbow') {
                    prop = Models3D.createCloudIsland();
                    prop.scale.setScalar(2.8);
                    extraMargin = 24;
                }

                if (prop) {
                    const py = key === 'rainbow' ? (terrY - 3 + (sIdx * 5) + (z % 7)) : (key === 'stadium' ? terrY + 1.8 : terrY + 2.1);
                    const px = side * (HALF_ROAD + extraMargin + jitter);
                    prop.position.set(px, py, z);
                    worldGroup.add(prop);
                }
            });
        }
    }

    // ==================== COLOSSAL UNDER-DRIVABLE VEHICLES ====================
    // Huge 12:1 scale vehicles with a CLEAR 3.2m-tall HOLLOW UNDERCARRIAGE TUNNEL
    // between monstrous spinning tires on left & right (x = ±4.7m)!
    function createGiantVehicle(type) {
        const g = new THREE.Group();
        const wheels = [];

        const palette = {
            giant_car: { body: '#ef4444', cab: '#dc2626', accent: '#facc15', len: 21, clearance: 3.1 },
            giant_taxi: { body: '#facc15', cab: '#eab308', accent: '#111827', len: 21, clearance: 3.1 },
            giant_truck: { body: '#2563eb', cab: '#f8fafc', accent: '#f97316', len: 26, clearance: 3.5 },
            giant_snowcat: { body: '#ea580c', cab: '#dc2626', accent: '#facc15', len: 22, clearance: 3.2 },
            giant_rover: { body: '#e2e8f0', cab: '#f59e0b', accent: '#38bdf8', len: 23, clearance: 3.8 },
            giant_jeep: { body: '#4d7c0f', cab: '#3f6212', accent: '#fde047', len: 21, clearance: 3.5 },
            giant_minecart: { body: '#64748b', cab: '#facc15', accent: '#f59e0b', len: 20, clearance: 3.2 },
            giant_buggy: { body: '#ec4899', cab: '#f472b6', accent: '#facc15', len: 20, clearance: 3.6 },
            giant_icecream: { body: '#fbcfe8', cab: '#ffffff', accent: '#38bdf8', len: 24, clearance: 3.2 },
            giant_monster: { body: '#dc2626', cab: '#991b1b', accent: '#facc15', len: 23, clearance: 4.3 },
            giant_ufo: { body: '#a855f7', cab: '#38bdf8', accent: '#22c55e', len: 20, clearance: 4.0 }
        };
        const cfg = palette[type] || palette.giant_car;
        const wheelX = 4.9;
        const wheelR = type === 'giant_monster' ? 2.65 : 2.15;
        const wheelW = type === 'giant_monster' ? 1.85 : 1.45;
        const clearY = cfg.clearance;
        const len = cfg.len;

        if (type === 'giant_ufo') {
            // Giant Hovering Saucer with a glowing tractor-beam tunnel underneath!
            const saucer = cyl(8.2, 9.2, 2.2, 18, cfg.body, 1.04);
            saucer.position.y = clearY + 1.5;
            const dome = sphere(4.4, 14, cfg.cab, 1.05, { emissive: 0x0ea5e9, emissiveIntensity: 0.45 });
            dome.position.y = clearY + 2.8;
            // Energy rim pods on left & right (danger edges — safe gap right down the center!)
            [-wheelX, wheelX].forEach((px) => {
                const pod = cyl(1.2, 1.5, clearY + 0.8, 10, '#ef4444', 1.07, { emissive: 0xef4444, emissiveIntensity: 0.65 });
                pod.position.set(px, (clearY + 0.8) * 0.5, 0);
                g.add(pod);
            });
            g.add(saucer, dome);
        } else {
            // 4 (or 6 for rover) COLOSSAL SPINNING RUBBER TIRES!
            const zAxles = type === 'giant_rover'
                ? [-len * 0.34, 0, len * 0.34]
                : [-len * 0.31, len * 0.31];

            zAxles.forEach((zp) => {
                [-wheelX, wheelX].forEach((xp) => {
                    const wGroup = new THREE.Group();
                    wGroup.position.set(xp, wheelR, zp);

                    const tire = cyl(wheelR, wheelR, wheelW, 14, '#111827', 1.05);
                    tire.rotation.z = Math.PI / 2;
                    const rim = cyl(wheelR * 0.52, wheelR * 0.52, wheelW + 0.14, 10, '#e2e8f0', 0);
                    rim.rotation.z = Math.PI / 2;
                    // Bold white spoke bar so slow-motion wheel rotation is unmistakably dramatic!
                    const spoke = box(wheelW + 0.22, wheelR * 1.45, 0.35, '#94a3b8', 0);
                    wGroup.add(tire, rim, spoke);
                    g.add(wGroup);
                    wheels.push(wGroup);
                });

                // High undercarriage axle beam well ABOVE the tiny Bean's head!
                const axle = cyl(0.32, 0.32, wheelX * 2, 8, '#334155', 0);
                axle.rotation.z = Math.PI / 2;
                axle.position.set(0, clearY + 0.15, zp);
                g.add(axle);
            });

            // Dark Steel Undercarriage Plate (looking UP at this while zooming underneath feels EPIC!)
            const underPlate = box(8.8, 0.55, len - 1.5, '#1e293b', 0);
            underPlate.position.set(0, clearY + 0.35, 0);
            const exhaustPipe = cyl(0.28, 0.28, len * 0.72, 8, '#94a3b8', 0);
            exhaustPipe.rotation.x = Math.PI / 2;
            exhaustPipe.position.set(1.5, clearY + 0.05, -1.0);
            g.add(underPlate, exhaustPipe);

            // Giant Upper Car Body sitting cleanly ABOVE clearY!
            const bodyH = type === 'giant_truck' || type === 'giant_icecream' ? 5.2 : 2.8;
            const mainBody = box(10.2, bodyH, len, cfg.body, 1.03);
            mainBody.position.set(0, clearY + 0.6 + bodyH * 0.5, 0);
            g.add(mainBody);

            // Cabin / Roof / Ice-Cream Cone / Gold Cargo!
            if (type === 'giant_icecream') {
                const cone = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.2, 10), Engine3D.toonMaterial('#f59e0b'));
                cone.rotation.x = Math.PI;
                cone.position.set(0, clearY + bodyH + 2.2, 0);
                const scoop = sphere(1.85, 10, '#f472b6', 1.07);
                scoop.position.set(0, clearY + bodyH + 4.0, 0);
                g.add(cone, scoop);
            } else if (type !== 'giant_truck') {
                const cab = box(8.6, 2.7, len * 0.48, cfg.cab, 1.04);
                cab.position.set(0, clearY + bodyH + 1.9, -0.5);
                const glass = box(8.8, 1.8, len * 0.40, '#bae6fd', 0);
                glass.position.set(0, clearY + bodyH + 2.0, -0.3);
                g.add(cab, glass);
            }

            // Giant Glowing Headlights (front) & Tail lights (rear)
            [-3.4, 3.4].forEach((lx) => {
                const hl = box(1.5, 1.1, 0.4, '#fef08a', 0, { emissive: 0xfde047, emissiveIntensity: 0.95 });
                hl.position.set(lx, clearY + 1.6, len * 0.5 + 0.15);
                const tl = box(1.5, 1.0, 0.4, '#ef4444', 0, { emissive: 0xef4444, emissiveIntensity: 0.9 });
                tl.position.set(lx, clearY + 1.6, -len * 0.5 - 0.15);
                g.add(hl, tl);
            });
        }

        // === FLY-BRAIN PRECOGNITION OVERLAY ON THE ASPHALT! ===
        // 1) Pulsing NEON-GREEN SAFE UNDER-CAR TUNNEL Strip right between the giant tires!
        const safeTunnelMat = new THREE.MeshBasicMaterial({
            color: 0x22c55e,
            transparent: true,
            opacity: 0.36,
            side: THREE.DoubleSide,
            depthWrite: false
        });
        const safeTunnelStrip = new THREE.Mesh(new THREE.PlaneGeometry(5.8, len + 12), safeTunnelMat);
        safeTunnelStrip.rotation.x = -Math.PI / 2;
        safeTunnelStrip.position.set(0, 0.08, 0);
        g.add(safeTunnelStrip);

        // 2) Pulsing NEON-RED DANGER TIRE LANES ahead of the colossal wheels!
        const dangerWheelMat = new THREE.MeshBasicMaterial({
            color: 0xef4444,
            transparent: true,
            opacity: 0.42,
            side: THREE.DoubleSide,
            depthWrite: false
        });
        [-wheelX, wheelX].forEach((wx) => {
            const lane = new THREE.Mesh(new THREE.PlaneGeometry(wheelW + 0.7, len + 18), dangerWheelMat);
            lane.rotation.x = -Math.PI / 2;
            lane.position.set(wx, 0.09, 0);
            g.add(lane);
        });

        const roofY = type === 'giant_ufo'
            ? (clearY + 3.2)
            : ((type === 'giant_truck' || type === 'giant_icecream')
                ? (clearY + 5.85)
                : (clearY + 6.05));

        g.userData = {
            wheels,
            safeTunnelMat,
            dangerWheelMat,
            length: len,
            wheelX,
            wheelHalfW: wheelW * 0.5 + 0.45,
            innerSafeHalfW: wheelX - (wheelW * 0.5 + 0.7), // ~3.4m wide safe tunnel in center!
            clearanceY: clearY,
            roofY,
            bodyHalfW: 5.1
        };
        return g;
    }

    // ==================== COLOSSAL SLOW-MOTION MICRO-HAZARDS ====================
    function createGiantHazard(type) {
        const g = new THREE.Group();
        let radius = 2.6;

        if (type === 'giant_shoe') {
            // Colossal Red-and-White Sneaker stomping down from the sky!
            radius = 3.2;
            const sole = box(4.6, 1.0, 9.2, '#ffffff', 1.06);
            sole.position.y = 0.5;
            const upper = box(4.2, 2.8, 7.6, '#ef4444', 1.06);
            upper.position.set(0, 2.2, -0.5);
            const toeCap = sphere(2.15, 10, '#ffffff', 1.06);
            toeCap.scale.set(1.0, 0.72, 1.15);
            toeCap.position.set(0, 1.65, 3.2);
            const ankle = cyl(1.75, 1.95, 5.5, 10, '#3b82f6', 1.05);
            ankle.position.set(0, 5.5, -2.0);
            g.add(sole, upper, toeCap, ankle);
        } else if (type === 'giant_can') {
            // Colossal Metallic Soda Can rolling across the road!
            radius = 2.4;
            const body = cyl(2.1, 2.1, 6.4, 14, '#ef4444', 1.06);
            body.rotation.z = Math.PI / 2;
            body.position.y = 2.1;
            const stripe = cyl(2.14, 2.14, 2.1, 14, '#ffffff', 0);
            stripe.rotation.z = Math.PI / 2;
            stripe.position.y = 2.1;
            const lidL = cyl(1.9, 1.9, 0.25, 12, '#cbd5e1', 0);
            lidL.rotation.z = Math.PI / 2;
            lidL.position.set(-3.2, 2.1, 0);
            const lidR = lidL.clone();
            lidR.position.x = 3.2;
            g.add(body, stripe, lidL, lidR);
        } else if (type === 'giant_acorn') {
            radius = 2.5;
            const nut = sphere(2.3, 12, '#92400e', 1.07);
            nut.scale.set(1, 1.25, 1);
            nut.position.y = 2.5;
            const cap = new THREE.Mesh(new THREE.SphereGeometry(2.55, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), Engine3D.toonMaterial('#451a03'));
            Engine3D.addOutline(cap, 1.07);
            cap.position.y = 3.5;
            const stem = cyl(0.35, 0.45, 1.8, 6, '#451a03', 1.08);
            stem.position.y = 6.2;
            g.add(nut, cap, stem);
        } else if (type === 'giant_cone') {
            radius = 2.2;
            const base = box(4.2, 0.55, 4.2, '#f97316', 1.06);
            base.position.y = 0.28;
            const c = new THREE.Mesh(new THREE.ConeGeometry(1.85, 5.4, 12), Engine3D.toonMaterial('#f97316'));
            Engine3D.addOutline(c, 1.06);
            c.position.y = 3.1;
            const band = cyl(0.92, 1.32, 1.2, 12, '#ffffff', 0);
            band.position.y = 3.3;
            g.add(base, c, band);
        } else if (type === 'giant_raindrop') {
            radius = 2.6;
            const drop = sphere(2.3, 12, '#38bdf8', 1.06, { transparent: true, opacity: 0.85, emissive: 0x0284c7, emissiveIntensity: 0.35 });
            drop.position.y = 2.3;
            const tip = new THREE.Mesh(new THREE.ConeGeometry(2.1, 3.6, 12), Engine3D.toonMaterial('#38bdf8', { transparent: true, opacity: 0.85 }));
            tip.position.y = 5.0;
            g.add(drop, tip);
        } else if (type === 'giant_stalactite') {
            radius = 2.4;
            const spike = new THREE.Mesh(new THREE.ConeGeometry(2.2, 7.2, 7), Engine3D.toonMaterial('#38bdf8', { emissive: 0x0ea5e9, emissiveIntensity: 0.55 }));
            Engine3D.addOutline(spike, 1.07);
            spike.rotation.x = Math.PI;
            spike.position.y = 3.6;
            g.add(spike);
        } else if (type === 'giant_meteor') {
            radius = 2.9;
            const rock = sphere(2.6, 10, '#1c1917', 1.07, { emissive: 0xef4444, emissiveIntensity: 0.55 });
            rock.position.y = 2.6;
            const core = sphere(2.85, 8, '#f97316', 0, { transparent: true, opacity: 0.45, emissive: 0xf97316, emissiveIntensity: 0.9 });
            core.position.y = 2.6;
            g.add(rock, core);
        } else if (type === 'giant_snowball') {
            radius = 2.8;
            const ball = sphere(2.7, 12, '#f8fafc', 1.07);
            ball.position.y = 2.7;
            g.add(ball);
        } else if (type === 'giant_beachball') {
            radius = 2.9;
            const ball = sphere(2.8, 14, '#facc15', 1.06);
            ball.position.y = 2.8;
            const stripe = cyl(2.85, 2.85, 1.8, 14, '#ef4444', 0);
            stripe.position.y = 2.8;
            const stripe2 = cyl(2.86, 2.86, 1.8, 14, '#38bdf8', 0);
            stripe2.rotation.z = Math.PI / 2;
            stripe2.position.y = 2.8;
            g.add(ball, stripe, stripe2);
        } else if (type === 'giant_soccerball') {
            radius = 2.9;
            const ball = sphere(2.8, 12, '#ffffff', 1.06);
            ball.position.y = 2.8;
            const patch = box(2.2, 2.2, 5.7, '#111827', 0);
            patch.position.y = 2.8;
            g.add(ball, patch);
        } else {
            // giant_star
            radius = 2.6;
            const star = new THREE.Mesh(
                new THREE.OctahedronGeometry(2.6, 0),
                Engine3D.toonMaterial('#facc15', { emissive: 0xf59e0b, emissiveIntensity: 0.7 })
            );
            Engine3D.addOutline(star, 1.08);
            star.position.y = 2.6;
            g.add(star);
        }

        g.userData = { radius };
        return g;
    }

    // ==================== FLY-BRAIN PRECOGNITION IMPACT RING ====================
    // Glowing holographic circle on the asphalt telegraphing WHERE a giant slow-mo
    // object will slam down ~1.5s into the future!
    function createPrecogRing(radius = 3.0, color = 0x22d3ee) {
        const g = new THREE.Group();

        const outerRing = new THREE.Mesh(
            new THREE.RingGeometry(radius * 0.84, radius, 28),
            new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false })
        );
        outerRing.rotation.x = -Math.PI / 2;
        outerRing.position.y = 0.11;

        const innerFill = new THREE.Mesh(
            new THREE.CircleGeometry(radius * 0.84, 24),
            new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false })
        );
        innerFill.rotation.x = -Math.PI / 2;
        innerFill.position.y = 0.10;
        innerFill.name = 'fill';

        g.add(outerRing, innerFill);
        return g;
    }

    function updateScenery(dt, timeSec) {
        for (let i = 0; i < stadiumFans.length; i++) {
            const f = stadiumFans[i];
            const wave = Math.max(0, Math.sin(timeSec * 3.0 - f.userData.phase));
            f.position.y = f.userData.baseY + wave * 0.65;
        }
    }

    return {
        ROAD_WIDTH,
        HALF_ROAD,
        LEVEL_LENGTH,
        WORLDS,
        buildWorld,
        getTerrainHeight,
        getTerrainSlope,
        createGiantVehicle,
        createGiantHazard,
        createPrecogRing,
        updateScenery,
        getActiveWorld: () => activeWorld
    };
})();
