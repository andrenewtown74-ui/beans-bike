// ============================================================================
// BOHNEN-BIKE 3D — PROCEDURAL CARTOON 3D MODELS (TOON + INK OUTLINES)
// ============================================================================

const Models3D = (() => {
    const T = () => Engine3D;
    let adTexture = null;

    function getAdTexture() {
        if (adTexture) return adTexture;
        const loader = new THREE.TextureLoader();
        adTexture = loader.load('werbung.png', (tex) => {
            tex.wrapS = THREE.RepeatWrapping;
            tex.wrapT = THREE.ClampToEdgeWrapping;
            tex.repeat.set(3, 1);
            tex.needsUpdate = true;
        }, undefined, () => {
            // Fallback BGH banner if image can't load
        });
        return adTexture;
    }

    function box(w, h, d, color, outlineScale = 1.07, opts = {}) {
        const m = new THREE.Mesh(
            new THREE.BoxGeometry(w, h, d),
            T().toonMaterial(color, opts)
        );
        m.castShadow = opts.castShadow !== false;
        m.receiveShadow = opts.receiveShadow !== false;
        if (outlineScale > 0) T().addOutline(m, outlineScale);
        return m;
    }

    function cyl(rt, rb, h, seg, color, outlineScale = 1.07, opts = {}) {
        const m = new THREE.Mesh(
            new THREE.CylinderGeometry(rt, rb, h, seg),
            T().toonMaterial(color, opts)
        );
        m.castShadow = opts.castShadow !== false;
        m.receiveShadow = opts.receiveShadow !== false;
        if (outlineScale > 0) {
            const out = T().addOutline(m, outlineScale);
            // Scale cylinder outlines radially (X/Z) only, never stretching long tubes past their ends!
            out.scale.set(outlineScale, 1.005, outlineScale);
        }
        return m;
    }

    function sphere(r, seg, color, outlineScale = 1.07, opts = {}) {
        const m = new THREE.Mesh(
            new THREE.SphereGeometry(r, seg, seg),
            T().toonMaterial(color, opts)
        );
        m.castShadow = opts.castShadow !== false;
        m.receiveShadow = opts.receiveShadow !== false;
        if (outlineScale > 0) T().addOutline(m, outlineScale);
        return m;
    }

    function cone(r, h, seg, color, outlineScale = 1.07, opts = {}) {
        const m = new THREE.Mesh(
            new THREE.ConeGeometry(r, h, seg),
            T().toonMaterial(color, opts)
        );
        m.castShadow = opts.castShadow !== false;
        m.receiveShadow = opts.receiveShadow !== false;
        if (outlineScale > 0) T().addOutline(m, outlineScale);
        return m;
    }

    // ==================== BICYCLE WHEEL ====================
    function createBikeWheel(radius = 0.46) {
        const wheel = new THREE.Group();
        const tire = new THREE.Mesh(
            new THREE.TorusGeometry(radius, 0.095, 10, 20),
            T().toonMaterial('#1f2937')
        );
        tire.rotation.y = Math.PI / 2;
        tire.castShadow = true;
        T().addOutline(tire, 1.09);
        wheel.add(tire);

        const rim = new THREE.Mesh(
            new THREE.TorusGeometry(radius - 0.08, 0.032, 8, 16),
            T().toonMaterial('#f8fafc')
        );
        rim.rotation.y = Math.PI / 2;
        wheel.add(rim);

        const hub = cyl(0.06, 0.06, 0.16, 10, '#facc15', 1.15);
        hub.rotation.z = Math.PI / 2;
        wheel.add(hub);

        // 4 Spokes
        const spokeMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
        for (let i = 0; i < 4; i++) {
            const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, radius * 1.8, 5), spokeMat);
            sp.rotation.x = (i * Math.PI) / 4;
            wheel.add(sp);
        }
        return wheel;
    }

    // Reusable 10-segment floppy rubber-hose "Schlapper-Arm" builder
    function createFloppyArm(segCount = 10, withHand = false) {
        const segs = [];
        const joints = [];
        const segGeo = new THREE.CylinderGeometry(0.046, 0.046, 1.0, 8);
        const jointGeo = new THREE.SphereGeometry(0.048, 8, 8);
        const armMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
        const group = new THREE.Group();
        for (let i = 0; i < segCount; i++) {
            const seg = new THREE.Mesh(segGeo, armMat);
            group.add(seg);
            segs.push(seg);
            if (i < segCount - 1) {
                const j = new THREE.Mesh(jointGeo, armMat);
                group.add(j);
                joints.push(j);
            }
        }
        let hand = null;
        if (withHand) {
            hand = sphere(0.082, 8, '#ffffff', 1.22);
            group.add(hand);
        }
        group.userData = { segs, joints, segCount, hand };
        return group;
    }

    // ==================== CARTOON WHITE BEAN RIDER ("kiwilu") ====================
    function createBeanCharacter(standalone = false) {
        const bean = new THREE.Group();

        // --- ARTICULATED POPO / HIP GROUP (wiggles wildly from behind!) ---
        const buttGroup = new THREE.Group();
        buttGroup.position.set(0, 0.28, -0.02);
        bean.add(buttGroup);

        // Smooth, clean, round plump white Bean Popo (no bumpy extra spheres!)
        const lower = sphere(0.31, 18, '#ffffff', 1.09);
        lower.scale.set(1.04, 0.90, 0.98);
        buttGroup.add(lower);

        // --- UPPER TORSO / HEAD GROUP (follows butt wiggle with playful cartoon lag!) ---
        const upperGroup = new THREE.Group();
        upperGroup.position.set(0, 0.42, 0.04);
        bean.add(upperGroup);

        const upper = sphere(0.26, 14, '#ffffff', 1.1);
        upper.scale.set(0.88, 1.10, 0.84);
        upper.position.set(0, 0.25, 0.02);
        upperGroup.add(upper);

        // Wide colorful Cartoon Schulranzen positioned lower on the back so the head peeks cleanly above!
        const ranzenGroup = new THREE.Group();
        ranzenGroup.position.set(0, -0.14, -0.02);
        upperGroup.add(ranzenGroup);

        const pack = box(0.50, 0.34, 0.19, '#2563eb', 1.10);
        pack.position.set(0, 0.25, -0.24);
        ranzenGroup.add(pack);

        // Bright red top lid/flap across the wide Ranzen
        const flap = box(0.52, 0.09, 0.21, '#ef4444', 1.06);
        flap.position.set(0, 0.39, -0.24);
        ranzenGroup.add(flap);

        // Two bright yellow schoolbag buckles/clasps on the back
        const buckleL = box(0.08, 0.10, 0.04, '#facc15', 1.14);
        buckleL.position.set(-0.14, 0.31, -0.345);
        ranzenGroup.add(buckleL);
        const buckleR = buckleL.clone();
        buckleR.position.x = 0.14;
        ranzenGroup.add(buckleR);

        // Classic bright orange/yellow safety reflector strip across the wide back!
        const reflector = box(0.42, 0.06, 0.03, '#fb923c', 1.08, { emissive: 0xf97316, emissiveIntensity: 0.35 });
        reflector.position.set(0, 0.16, -0.34);
        ranzenGroup.add(reflector);

        // Little green side pockets sticking out on both sides for extra wide Schulranzen charm
        const pocketL = box(0.06, 0.18, 0.14, '#22c55e', 1.12);
        pocketL.position.set(-0.27, 0.21, -0.24);
        ranzenGroup.add(pocketL);
        const pocketR = pocketL.clone();
        pocketR.position.x = 0.27;
        ranzenGroup.add(pocketR);

        // Colorful shoulder straps
        const strapL = box(0.06, 0.24, 0.22, '#facc15', 1.08);
        strapL.position.set(-0.19, 0.29, -0.09);
        ranzenGroup.add(strapL);
        const strapR = strapL.clone();
        strapR.position.x = 0.19;
        ranzenGroup.add(strapR);

        // Cute black cartoon eyes on front of upper bean
        const eyeMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
        const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat);
        eyeL.position.set(-0.09, 0.34, 0.23);
        upperGroup.add(eyeL);
        const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), eyeMat);
        eyeR.position.set(0.09, 0.34, 0.23);
        upperGroup.add(eyeR);

        const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const sL = new THREE.Mesh(new THREE.SphereGeometry(0.017, 6, 6), shineMat);
        sL.position.set(-0.075, 0.355, 0.268);
        upperGroup.add(sL);
        const sR = sL.clone();
        sR.position.x = 0.105;
        upperGroup.add(sR);

        // Rosy cartoon cheeks
        const cheekMat = T().toonMaterial('#fda4af');
        const chL = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), cheekMat);
        chL.scale.set(1.2, 0.7, 0.5);
        chL.position.set(-0.16, 0.27, 0.19);
        upperGroup.add(chL);
        const chR = chL.clone();
        chR.position.x = 0.16;
        upperGroup.add(chR);

        // Shoulder anchor points for the super-long dynamic arms!
        const shoulderL = new THREE.Object3D();
        shoulderL.position.set(-0.21, 0.18, 0.08);
        upperGroup.add(shoulderL);
        const shoulderR = new THREE.Object3D();
        shoulderR.position.set(0.21, 0.18, 0.08);
        upperGroup.add(shoulderR);

        // If standalone (flying crash bean), add TWO super-long 10-segment flailing Schlapper-Arme + hands!
        let crashArmL = null;
        let crashArmR = null;
        if (standalone) {
            crashArmL = createFloppyArm(10, true);
            crashArmR = createFloppyArm(10, true);
            bean.add(crashArmL, crashArmR);
        }

        // Short cute cartoon legs attached to wiggly buttGroup (dynamically reach the spinning pedals right under the saddle!)
        const hipL = new THREE.Object3D();
        hipL.position.set(-0.14, -0.06, 0.02);
        buttGroup.add(hipL);
        const hipR = new THREE.Object3D();
        hipR.position.set(0.14, -0.06, 0.02);
        buttGroup.add(hipR);

        // Standalone crash legs (used when Bean flies off bike)
        let legL = null;
        let legR = null;
        if (standalone) {
            legL = new THREE.Group();
            legL.position.set(-0.14, -0.04, 0.02);
            const legLMesh = cyl(0.042, 0.038, 0.44, 8, '#111111', 0);
            legLMesh.position.y = -0.22;
            legL.add(legLMesh);
            const shoeL = box(0.13, 0.09, 0.22, '#ef4444', 1.15);
            shoeL.position.set(0, -0.43, 0.05);
            legL.add(shoeL);
            buttGroup.add(legL);

            legR = new THREE.Group();
            legR.position.set(0.14, -0.04, 0.02);
            const legRMesh = cyl(0.042, 0.038, 0.44, 8, '#111111', 0);
            legRMesh.position.y = -0.22;
            legR.add(legRMesh);
            const shoeR = box(0.13, 0.09, 0.22, '#ef4444', 1.15);
            shoeR.position.set(0, -0.43, 0.05);
            legR.add(shoeR);
            buttGroup.add(legR);
        }

        bean.userData = { buttGroup, upperGroup, hipL, hipR, legL, legR, shoulderL, shoulderR, crashArmL, crashArmR };
        return bean;
    }

    // ==================== SIGNATURE SUPER-LONG BOHNEN-BIKE RIG ====================
    function createPlayerRig() {
        const root = new THREE.Group();
        const tiltGroup = new THREE.Group(); // roll (lean) & pitch (wheelie/jump)
        root.add(tiltGroup);

        const frameColor = '#ef4444'; // punchy red cartoon bike frame!
        const rearZ = -1.35;
        const frontZ = 1.85; // Hilariously LONG wheelbase (3.20m) just like classic 2D Bohnen-Bike!
        const seatZ = -1.02;

        // Rear & Front wheels (compact cartoon wheels making the bike look even longer!)
        const rearWheel = createBikeWheel(0.42);
        rearWheel.position.set(0, 0.48, rearZ);
        tiltGroup.add(rearWheel);

        const frontAssembly = new THREE.Group();
        frontAssembly.position.set(0, 0.48, frontZ);
        tiltGroup.add(frontAssembly);

        const frontWheel = createBikeWheel(0.42);
        frontAssembly.add(frontWheel);

        // Tall front fork + long steering column + wide handlebars way out in front!
        const forkL = cyl(0.032, 0.028, 0.84, 8, frameColor, 1.15);
        forkL.position.set(-0.08, 0.39, -0.06);
        forkL.rotation.x = -0.2;
        frontAssembly.add(forkL);

        const forkR = forkL.clone();
        forkR.position.x = 0.08;
        frontAssembly.add(forkR);

        const stem = cyl(0.038, 0.038, 0.56, 8, '#e2e8f0', 1.15);
        stem.position.set(0, 0.96, -0.17);
        stem.rotation.x = -0.2;
        frontAssembly.add(stem);

        const bar = cyl(0.034, 0.034, 1.04, 8, '#334155', 1.15);
        bar.rotation.z = Math.PI / 2;
        bar.position.set(0, 1.22, -0.23);
        frontAssembly.add(bar);

        // Bright yellow handlebar grips + grip anchors where the Bean's super-long arms attach!
        const gripL = cyl(0.046, 0.046, 0.20, 8, '#facc15', 1.12);
        gripL.rotation.z = Math.PI / 2;
        gripL.position.set(-0.46, 1.22, -0.23);
        frontAssembly.add(gripL);
        const gripR = gripL.clone();
        gripR.position.x = 0.46;
        frontAssembly.add(gripR);

        // White cartoon hands permanently gripping the distant handlebars!
        const handL = sphere(0.072, 8, '#ffffff', 1.22);
        handL.position.set(-0.44, 1.24, -0.23);
        frontAssembly.add(handL);
        const handR = sphere(0.072, 8, '#ffffff', 1.22);
        handR.position.set(0.44, 1.24, -0.23);
        frontAssembly.add(handR);

        // Headlight lamp housing on handlebars
        const lamp = cyl(0.095, 0.115, 0.20, 10, '#94a3b8', 1.12);
        lamp.rotation.x = Math.PI / 2;
        lamp.position.set(0, 1.16, -0.05);
        frontAssembly.add(lamp);

        const lampLens = sphere(0.09, 8, '#fef08a', 0, { emissive: 0xfef08a, emissiveIntensity: 0.9 });
        lampLens.position.set(0, 1.16, 0.07);
        frontAssembly.add(lampLens);

        // Volumetric Headlight Beam Cone
        const beamGeo = new THREE.ConeGeometry(4.2, 20, 16, 1, true);
        beamGeo.translate(0, -10.0, 0);
        beamGeo.rotateX(-Math.PI / 2);
        const beamMat = new THREE.MeshBasicMaterial({
            color: 0xfff59d,
            transparent: true,
            opacity: 0.22,
            side: THREE.DoubleSide,
            depthWrite: false
        });
        const headlightBeam = new THREE.Mesh(beamGeo, beamMat);
        headlightBeam.position.set(0, 1.14, 0.12);
        headlightBeam.rotation.x = 0.12;
        headlightBeam.visible = false;
        frontAssembly.add(headlightBeam);

        // Real Three.js SpotLight for Cave & Moon illumination!
        const spotLight = new THREE.SpotLight(0xfff7cc, 2.8, 50, Math.PI / 4.2, 0.45, 1.1);
        spotLight.position.set(0, 1.35, 0.25);
        const spotTarget = new THREE.Object3D();
        spotTarget.position.set(0, -0.5, 18);
        frontAssembly.add(spotTarget);
        spotLight.target = spotTarget;
        spotLight.visible = false;
        frontAssembly.add(spotLight);

        // Stretched-out Long Bike Frame Tubes (flush joints, zero protruding outline ends!)
        function addTube(p1, p2, r = 0.044, col = frameColor) {
            const v1 = new THREE.Vector3(...p1);
            const v2 = new THREE.Vector3(...p2);
            const len = v1.distanceTo(v2);
            const m = cyl(r, r, len, 8, col, 1.24);
            m.position.copy(v1).add(v2).multiplyScalar(0.5);
            m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v2.clone().sub(v1).normalize());
            tiltGroup.add(m);
        }

        // Realistic Stretched-Out Cartoon Bike Frame (NO nonsensical bar into the front wheel axle!)
        const bbY = 0.74;
        const bbZ = seatZ + 0.08;
        const headTopZ = frontZ - 0.16;
        const headBotZ = frontZ - 0.12;

        // Rear triangle + seat tube
        addTube([0, 0.48, rearZ], [0, bbY, bbZ]);               // short chainstay (rear axle -> bottom bracket)
        addTube([0, 0.48, rearZ], [0, 1.08, seatZ]);            // rear seatstay (rear axle -> saddle)
        addTube([0, bbY, bbZ], [0, 1.14, seatZ]);               // seat tube (bottom bracket -> saddle)

        // Super-long stretched main triangle to steering head tube (leaving front wheel/fork free!)
        addTube([0, 1.08, seatZ], [0, 1.24, headTopZ]);         // super-long top tube!
        addTube([0, bbY, bbZ], [0, 1.02, headBotZ]);            // super-long down tube!
        addTube([0, 1.00, headBotZ], [0, 1.26, headTopZ], 0.056, '#1e293b'); // sturdy head tube!

        // Saddle way at the back
        const saddle = box(0.24, 0.09, 0.38, '#1e293b', 1.12);
        saddle.position.set(0, 1.16, seatZ);
        tiltGroup.add(saddle);

        // Clearly Visible Crankset & Yellow Pedals RIGHT UNDER THE SADDLE (perfect for the Bean's short legs!)
        const crank = new THREE.Group();
        crank.position.set(0, bbY, bbZ);
        const bbAxle = cyl(0.055, 0.055, 0.46, 10, '#334155', 1.12);
        bbAxle.rotation.z = Math.PI / 2;
        crank.add(bbAxle);

        const gear = cyl(0.17, 0.17, 0.05, 14, '#e2e8f0', 1.12);
        gear.rotation.z = Math.PI / 2;
        gear.position.x = -0.14;
        crank.add(gear);

        const crankR = 0.21;
        // Left crank arm + horizontal yellow pedal + red shoe anchor
        const pArmL = box(0.05, crankR + 0.04, 0.06, '#475569', 1.14);
        pArmL.position.set(-0.22, crankR * 0.5, 0);
        crank.add(pArmL);

        const pedalL = new THREE.Group();
        pedalL.position.set(-0.31, crankR, 0);
        const pedalPadL = box(0.18, 0.065, 0.17, '#facc15', 1.14);
        pedalL.add(pedalPadL);
        const shoeOnPedalL = box(0.14, 0.10, 0.24, '#ef4444', 1.14);
        shoeOnPedalL.position.set(0, 0.08, 0.03);
        pedalL.add(shoeOnPedalL);
        crank.add(pedalL);

        // Right crank arm (opposite 180°) + horizontal yellow pedal + red shoe anchor
        const pArmR = box(0.05, crankR + 0.04, 0.06, '#475569', 1.14);
        pArmR.position.set(0.22, -crankR * 0.5, 0);
        crank.add(pArmR);

        const pedalR = new THREE.Group();
        pedalR.position.set(0.31, -crankR, 0);
        const pedalPadR = box(0.18, 0.065, 0.17, '#facc15', 1.14);
        pedalR.add(pedalPadR);
        const shoeOnPedalR = box(0.14, 0.10, 0.24, '#ef4444', 1.14);
        shoeOnPedalR.position.set(0, 0.08, 0.03);
        pedalR.add(shoeOnPedalR);
        crank.add(pedalR);

        tiltGroup.add(crank);

        // Short dynamic legs connecting the Bean's wiggly hips directly to the spinning pedals!
        const legGeo = new THREE.CylinderGeometry(0.042, 0.038, 1.0, 8);
        const legMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
        const bikeLegL = new THREE.Mesh(legGeo, legMat);
        const bikeLegR = new THREE.Mesh(legGeo, legMat);
        tiltGroup.add(bikeLegL, bikeLegR);

        // Petite Cartoon Bean Rider seated way back on the rear saddle!
        const bean = createBeanCharacter(false);
        bean.position.set(0, 1.06, seatZ);
        tiltGroup.add(bean);

        // Dynamic SUPER-LONG FLOPPY RUBBER-HOSE "SCHLAPPER-ARME" (10 smooth segments + joints per arm!)
        const longArmL = createFloppyArm(10, false);
        const longArmR = createFloppyArm(10, false);
        tiltGroup.add(longArmL, longArmR);

        // Elongated ground shadow blob matching the long bicycle!
        const shadowBlob = new THREE.Mesh(
            new THREE.CircleGeometry(1.0, 16),
            new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.36, depthWrite: false })
        );
        shadowBlob.rotation.x = -Math.PI / 2;
        shadowBlob.scale.set(0.9, 1.95, 1.0);
        shadowBlob.position.set(0, 0.06, 0.25);
        root.add(shadowBlob);

        return {
            root,
            tiltGroup,
            rearWheel,
            frontWheel,
            frontAssembly,
            crank,
            pedalL,
            pedalR,
            shoeOnPedalL,
            shoeOnPedalR,
            bikeLegL,
            bikeLegR,
            bean,
            longArmL,
            longArmR,
            handL,
            handR,
            headlightBeam,
            spotLight,
            lampLens,
            shadowBlob
        };
    }

    // ==================== VEHICLES (JUMPABLE ROOFS!) ====================
    function createVehicle(type, color) {
        const g = new THREE.Group();
        let width = 2.3, height = 1.65, length = 4.2, roofY = 1.65;

        const addWheels = (zPositions, xOff = 1.08, r = 0.42) => {
            zPositions.forEach((zp) => {
                [-xOff, xOff].forEach((xp) => {
                    const w = cyl(r, r, 0.28, 12, '#1f2937', 1.1);
                    w.rotation.z = Math.PI / 2;
                    w.position.set(xp, r, zp);
                    const hub = cyl(r * 0.45, r * 0.45, 0.30, 8, '#e2e8f0', 0);
                    hub.rotation.z = Math.PI / 2;
                    hub.position.set(xp, r, zp);
                    g.add(w, hub);
                });
            });
        };

        if (type === 'snowcat') {
            width = 2.8; height = 2.0; length = 4.6; roofY = 2.05;
            // Tracks
            const tL = box(0.65, 0.78, 4.0, '#1f2937', 1.07);
            tL.position.set(-1.1, 0.42, 0);
            const tR = tL.clone(); tR.position.x = 1.1;
            g.add(tL, tR);
            // Red/Orange cabin & body
            const body = box(2.3, 0.85, 3.6, '#ea580c', 1.06);
            body.position.set(0, 1.05, -0.1);
            const cab = box(2.1, 0.85, 1.9, '#dc2626', 1.06);
            cab.position.set(0, 1.72, 0.55);
            const glass = box(2.14, 0.52, 1.55, '#bae6fd', 0);
            glass.position.set(0, 1.76, 0.65);
            // Front snowplow blade
            const blade = box(3.1, 0.75, 0.35, '#facc15', 1.07);
            blade.position.set(0, 0.55, 2.25);
            blade.rotation.x = 0.25;
            // Warning beacon
            const beacon = cyl(0.18, 0.22, 0.28, 10, '#facc15', 1.1, { emissive: 0xf59e0b, emissiveIntensity: 0.7 });
            beacon.position.set(0, 2.26, 0.6);
            g.add(body, cab, glass, blade, beacon);
        } else if (type === 'rover') {
            width = 2.5; height = 1.7; length = 4.2; roofY = 1.75;
            addWheels([-1.35, 0, 1.35], 1.15, 0.40);
            const chassis = box(2.0, 0.55, 3.5, '#e2e8f0', 1.07);
            chassis.position.set(0, 0.72, 0);
            const goldBox = box(1.55, 0.72, 1.8, '#f59e0b', 1.07);
            goldBox.position.set(0, 1.32, -0.2);
            const dish = cone(0.65, 0.35, 12, '#f8fafc', 1.08);
            dish.position.set(0, 1.95, 0.7);
            dish.rotation.x = -0.6;
            const solar = box(2.4, 0.08, 1.1, '#2563eb', 1.06);
            solar.position.set(0, 1.72, -0.3);
            g.add(chassis, goldBox, dish, solar);
        } else if (type === 'jeep') {
            width = 2.4; height = 1.85; length = 4.2; roofY = 1.85;
            addWheels([-1.25, 1.25], 1.08, 0.48);
            const body = box(2.15, 0.80, 3.8, '#4d7c0f', 1.06);
            body.position.set(0, 0.88, 0);
            const hood = box(2.05, 0.45, 1.4, '#65a30d', 1.06);
            hood.position.set(0, 1.25, 1.0);
            const roof = box(2.0, 0.16, 2.1, '#a16207', 1.08);
            roof.position.set(0, 1.82, -0.45);
            // Rollbar pillars
            [[-0.9, -1.4], [0.9, -1.4], [-0.9, 0.4], [0.9, 0.4]].forEach(([px, pz]) => {
                const post = cyl(0.06, 0.06, 0.75, 6, '#1f2937', 0);
                post.position.set(px, 1.48, pz);
                g.add(post);
            });
            const spare = cyl(0.38, 0.38, 0.24, 12, '#1f2937', 1.1);
            spare.rotation.x = Math.PI / 2;
            spare.position.set(0, 0.95, -2.0);
            g.add(body, hood, roof, spare);
        } else if (type === 'beach_buggy') {
            width = 2.35; height = 1.78; length = 3.9; roofY = 1.82;
            addWheels([-1.2, 1.2], 1.12, 0.48);
            const buggyCol = color || '#06b6d4';
            const tub = box(2.05, 0.65, 3.6, buggyCol, 1.07);
            tub.position.set(0, 0.80, 0);
            const hood = box(1.85, 0.35, 1.3, '#facc15', 1.07);
            hood.position.set(0, 1.15, 1.05);
            // Rollcage bars
            [[-0.88, -1.2], [0.88, -1.2], [-0.88, 0.35], [0.88, 0.35]].forEach(([px, pz]) => {
                const post = cyl(0.055, 0.055, 0.72, 6, '#ffffff', 1.12);
                post.position.set(px, 1.42, pz);
                g.add(post);
            });
            // Striped Surfboard strapped across the rollbar roof!
            const board = sphere(0.55, 10, '#f472b6', 1.08);
            board.scale.set(1.2, 0.22, 3.4);
            board.position.set(0, 1.80, -0.2);
            const stripe = box(0.28, 0.22, 3.1, '#fef08a', 0);
            stripe.position.set(0, 1.82, -0.2);
            g.add(tub, hood, board, stripe);
        } else if (type === 'ice_cream_truck') {
            width = 2.55; height = 2.25; length = 4.5; roofY = 2.28;
            addWheels([-1.35, 1.35], 1.18, 0.45);
            const vanLower = box(2.4, 0.95, 4.3, '#fbcfe8', 1.06);
            vanLower.position.set(0, 0.92, 0);
            const vanUpper = box(2.38, 0.92, 4.1, '#ffffff', 1.06);
            vanUpper.position.set(0, 1.80, -0.05);
            const awning = box(2.55, 0.16, 2.2, '#38bdf8', 1.08);
            awning.position.set(0, 1.85, -0.35);
            const windshield = box(2.1, 0.56, 0.12, '#7dd3fc', 0);
            windshield.position.set(0, 1.82, 2.02);
            // Giant Cartoon Ice Cream Cone on the roof!
            const coneBase = cone(0.36, 0.85, 8, '#d97706', 1.08);
            coneBase.rotation.x = Math.PI;
            coneBase.position.set(0, 2.62, 0.65);
            const scoop1 = sphere(0.42, 10, '#f472b6', 1.08);
            scoop1.position.set(0, 3.12, 0.65);
            const scoop2 = sphere(0.32, 10, '#6ee7b7', 1.08);
            scoop2.position.set(0.14, 3.42, 0.65);
            g.add(vanLower, vanUpper, awning, windshield, coneBase, scoop1, scoop2);
        } else if (type === 'ufo') {
            width = 3.0; height = 1.75; length = 3.2; roofY = 1.8;
            const saucerCol = color || '#38bdf8';
            const disc = cyl(1.25, 1.55, 0.48, 16, '#94a3b8', 1.07);
            disc.position.y = 0.95;
            const rim = new THREE.Mesh(
                new THREE.TorusGeometry(1.48, 0.16, 8, 16),
                T().toonMaterial(saucerCol, { emissive: 0x38bdf8, emissiveIntensity: 0.45 })
            );
            rim.rotation.x = Math.PI / 2;
            rim.position.y = 0.92;
            rim.name = 'spinPart';
            T().addOutline(rim, 1.08);
            const dome = sphere(0.88, 14, '#7dd3fc', 1.07, { transparent: true, opacity: 0.85, emissive: 0x38bdf8, emissiveIntensity: 0.4 });
            dome.scale.set(1, 0.72, 1);
            dome.position.y = 1.25;
            // Little green alien head peeking inside dome!
            const alien = sphere(0.32, 10, '#22c55e', 1.12);
            alien.position.y = 1.28;
            // Glowing hover tractor ring underneath
            const hoverGlow = cyl(0.75, 1.15, 0.55, 12, '#facc15', 0, { transparent: true, opacity: 0.35, emissive: 0xfacc15, emissiveIntensity: 0.9 });
            hoverGlow.position.y = 0.35;
            g.add(disc, rim, dome, alien, hoverGlow);
        } else if (type === 'monster_truck') {
            width = 3.1; height = 2.45; length = 4.9; roofY = 2.48;
            // HUGE oversized chunky monster truck wheels!
            addWheels([-1.45, 1.45], 1.38, 0.78);
            const chassis = box(1.8, 0.45, 3.8, '#334155', 1.07);
            chassis.position.set(0, 0.92, 0);
            const truckCol = color || '#ef4444';
            const body = box(2.45, 0.72, 4.4, truckCol, 1.06);
            body.position.set(0, 1.48, 0);
            const cab = box(2.15, 0.76, 1.95, truckCol, 1.06);
            cab.position.set(0, 2.12, 0.1);
            const glass = box(2.20, 0.48, 1.55, '#fde68a', 0);
            glass.position.set(0, 2.14, 0.14);
            // Flame racing stripe on sides & chrome exhaust stacks!
            const stripe = box(2.50, 0.22, 4.2, '#facc15', 0);
            stripe.position.set(0, 1.48, 0);
            const stackL = cyl(0.10, 0.12, 1.2, 8, '#cbd5e1', 1.12);
            stackL.position.set(-1.15, 2.1, -0.95);
            const stackR = stackL.clone(); stackR.position.x = 1.15;
            const hlL = box(0.42, 0.24, 0.12, '#fef08a', 0, { emissive: 0xfef08a, emissiveIntensity: 0.95 });
            hlL.position.set(-0.82, 1.54, 2.22);
            const hlR = hlL.clone(); hlR.position.x = 0.82;
            g.add(chassis, body, cab, glass, stripe, stackL, stackR, hlL, hlR);
        } else if (type === 'minecart') {
            // Gold-filled Cartoon Minecart with glowing lantern & steel wheels!
            width = 2.3; height = 1.62; length = 3.4; roofY = 1.65;
            addWheels([-1.05, 1.05], 1.05, 0.36);
            const tub = box(2.1, 0.92, 3.1, '#78350f', 1.07);
            tub.position.set(0, 0.88, 0);
            const rim = box(2.24, 0.16, 3.24, '#475569', 1.06);
            rim.position.set(0, 1.34, 0);
            // Heaped shiny gold nuggets & glowing crystal clearly towering above the minecart rim!
            const gold1 = sphere(0.64, 10, '#facc15', 1.09, { emissive: 0xfacc15, emissiveIntensity: 0.75 });
            gold1.scale.set(1.35, 0.85, 1.45);
            gold1.position.set(0, 1.56, -0.15);
            const gold2 = cone(0.48, 1.05, 6, '#38bdf8', 1.1, { emissive: 0x06b6d4, emissiveIntensity: 0.9 });
            gold2.position.set(0.45, 1.72, 0.45);
            gold2.rotation.z = -0.35;
            const lamp = sphere(0.28, 8, '#fef08a', 0, { emissive: 0xfef08a, emissiveIntensity: 1.0 });
            lamp.position.set(0, 1.08, 1.62);
            const rearLamp = sphere(0.24, 8, '#facc15', 0, { emissive: 0xf59e0b, emissiveIntensity: 1.0 });
            rearLamp.position.set(0, 1.12, -1.60);
            g.add(tub, rim, gold1, gold2, lamp, rearLamp);
        } else if (type === 'borer') {
            width = 2.9; height = 2.2; length = 5.0; roofY = 2.25;
            const hull = cyl(1.15, 1.15, 3.4, 14, '#52525b', 1.06);
            hull.rotation.x = Math.PI / 2;
            hull.position.set(0, 1.2, -0.5);
            const drill = cone(1.15, 1.9, 12, '#facc15', 1.06);
            drill.rotation.x = Math.PI / 2;
            drill.position.set(0, 1.2, 2.1);
            drill.name = 'spinPart';
            const treadsL = box(0.55, 0.65, 3.5, '#18181b', 1.07);
            treadsL.position.set(-1.18, 0.35, -0.4);
            const treadsR = treadsL.clone(); treadsR.position.x = 1.18;
            const light = sphere(0.28, 10, '#fef08a', 0, { emissive: 0xfef08a, emissiveIntensity: 0.9 });
            light.position.set(0, 2.15, 1.0);
            g.add(hull, drill, treadsL, treadsR, light);
        } else if (type === 'cyclist' || type === 'escooter') {
            width = 1.05; height = 1.65; length = 2.0; roofY = 1.65;
            const isScooter = type === 'escooter';
            const col = isScooter ? '#22c55e' : '#3b82f6';
            const deck = box(0.35, 0.14, 1.35, col, 1.12);
            deck.position.set(0, 0.32, 0);
            const bar = cyl(0.05, 0.05, 1.05, 8, '#1e293b', 1.1);
            bar.position.set(0, 0.85, 0.55);
            const riderBody = box(0.52, 0.72, 0.35, isScooter ? '#f97316' : '#ec4899', 1.08);
            riderBody.position.set(0, 1.08, -0.1);
            const head = sphere(0.24, 10, '#fde68a', 1.1);
            head.position.set(0, 1.62, -0.05);
            const helmet = sphere(0.26, 10, col, 1.08);
            helmet.scale.set(1, 0.65, 1.05);
            helmet.position.set(0, 1.72, -0.05);
            g.add(deck, bar, riderBody, head, helmet);
        } else {
            // car, taxi, uber
            width = 2.3; height = 1.68; length = 4.2; roofY = 1.68;
            const bodyCol = type === 'taxi' ? '#f8fafc' : (type === 'uber' ? '#18181b' : (color || '#ef4444'));
            addWheels([-1.25, 1.25], 1.06, 0.42);
            const lower = box(2.2, 0.72, 4.1, bodyCol, 1.06);
            lower.position.set(0, 0.72, 0);
            const cabin = box(1.9, 0.68, 2.2, bodyCol, 1.06);
            cabin.position.set(0, 1.36, -0.15);
            const windows = box(1.95, 0.46, 1.85, '#93c5fd', 0);
            windows.position.set(0, 1.38, -0.15);
            // Headlights & Taillights
            const hlL = box(0.36, 0.22, 0.1, '#fef08a', 0, { emissive: 0xfef08a, emissiveIntensity: 0.9 });
            hlL.position.set(-0.72, 0.78, 2.06);
            const hlR = hlL.clone(); hlR.position.x = 0.72;
            const tlL = box(0.42, 0.22, 0.1, '#ef4444', 0, { emissive: 0xef4444, emissiveIntensity: 0.9 });
            tlL.position.set(-0.72, 0.78, -2.06);
            const tlR = tlL.clone(); tlR.position.x = 0.72;
            g.add(lower, cabin, windows, hlL, hlR, tlL, tlR);

            if (type === 'taxi') {
                const sign = box(0.75, 0.24, 0.32, '#facc15', 1.1, { emissive: 0xfacc15, emissiveIntensity: 0.4 });
                sign.position.set(0, 1.82, 0.0);
                g.add(sign);
            } else if (type === 'uber') {
                const badge = box(0.32, 0.22, 0.08, '#38bdf8', 0, { emissive: 0x38bdf8, emissiveIntensity: 0.9 });
                badge.position.set(0.55, 1.32, 0.96);
                g.add(badge);
            }
        }

        // Bright arrow badge on roof hinting "Jump on roof!" + Blinkers & Brake Lights for dynamic traffic AI!
        if (!['cyclist', 'escooter'].includes(type)) {
            const roofPad = box(1.1, 0.05, 1.1, '#facc15', 1.08);
            roofPad.position.set(0, roofY + 0.04, -0.15);
            g.add(roofPad);

            // Turn signal blinkers (left/right, visible from behind & front!)
            const blinkGeo = new THREE.BoxGeometry(0.24, 0.22, 0.24);
            const blinkL = new THREE.Mesh(
                blinkGeo,
                new THREE.MeshBasicMaterial({ color: 0xf59e0b })
            );
            blinkL.position.set(width * 0.48, 0.78, -length * 0.47);
            blinkL.visible = false;
            blinkL.name = 'blinkL';

            const blinkR = new THREE.Mesh(
                blinkGeo,
                new THREE.MeshBasicMaterial({ color: 0xf59e0b })
            );
            blinkR.position.set(-width * 0.48, 0.78, -length * 0.47);
            blinkR.visible = false;
            blinkR.name = 'blinkR';

            // Glowing red brake light bar on rear
            const brakeBar = new THREE.Mesh(
                new THREE.BoxGeometry(width * 0.72, 0.18, 0.14),
                new THREE.MeshBasicMaterial({ color: 0xff1e1e })
            );
            brakeBar.position.set(0, 0.80, -length * 0.49);
            brakeBar.visible = false;
            brakeBar.name = 'brakeBar';

            g.add(blinkL, blinkR, brakeBar);
        }

        g.userData = { width, height, length, roofY };
        return g;
    }

    // ==================== ANIMALS & FLYING OBJECTS ====================
    function createAnimalOrHazard(type) {
        const g = new THREE.Group();
        let radius = 0.9;

        if (type === 'wasp') {
            const body = sphere(0.45, 10, '#facc15', 1.1);
            body.scale.set(0.85, 0.85, 1.45);
            const stripe1 = cyl(0.39, 0.39, 0.16, 10, '#111111', 0);
            stripe1.rotation.x = Math.PI / 2;
            stripe1.position.z = 0.1;
            const stripe2 = stripe1.clone();
            stripe2.position.z = -0.22;
            const wingL = box(0.75, 0.05, 0.32, '#e0f2fe', 0, { transparent: true, opacity: 0.78 });
            wingL.position.set(-0.5, 0.3, 0);
            wingL.name = 'wingL';
            const wingR = wingL.clone();
            wingR.position.x = 0.5;
            wingR.name = 'wingR';
            g.add(body, stripe1, stripe2, wingL, wingR);
            radius = 0.85;
        } else if (type === 'bird' || type === 'pigeon' || type === 'pelican' || type === 'phoenix') {
            const isPelican = type === 'pelican';
            const isPigeon = type === 'pigeon';
            const isPhoenix = type === 'phoenix';
            const sc = isPelican ? 1.45 : (isPhoenix ? 1.25 : 1.0);
            const col = isPhoenix ? '#f97316' : (isPelican ? '#f8fafc' : (isPigeon ? '#94a3b8' : '#b45309'));
            const wingCol = isPhoenix ? '#facc15' : col;
            const body = sphere(0.42 * sc, 10, col, 1.1, isPhoenix ? { emissive: 0xff4500, emissiveIntensity: 0.6 } : {});
            body.scale.set(0.9, 0.85, 1.35);
            const beak = cone(0.16 * sc, (isPelican ? 0.85 : 0.4) * sc, 8, '#facc15', 1.1);
            beak.rotation.x = Math.PI / 2;
            beak.position.set(0, 0.02, 0.65 * sc);
            const wingL = box(0.95 * sc, 0.08 * sc, 0.45 * sc, wingCol, 1.1, isPhoenix ? { emissive: 0xf97316, emissiveIntensity: 0.5 } : {});
            wingL.position.set(-0.68 * sc, 0.1, 0);
            wingL.name = 'wingL';
            const wingR = wingL.clone();
            wingR.position.x = 0.68 * sc;
            wingR.name = 'wingR';
            g.add(body, beak, wingL, wingR);
            if (isPhoenix) {
                const tailPlume = cone(0.32, 1.3, 8, '#ef4444', 1.08, { emissive: 0xf97316, emissiveIntensity: 0.7 });
                tailPlume.rotation.x = -Math.PI / 2;
                tailPlume.position.set(0, 0.05, -0.95);
                g.add(tailPlume);
            }
            radius = 0.9 * sc;
        } else if (type === 'bat') {
            const body = sphere(0.38, 10, '#4c1d95', 1.12);
            const earL = cone(0.12, 0.32, 6, '#4c1d95', 1.1);
            earL.position.set(-0.18, 0.42, 0);
            const earR = earL.clone(); earR.position.x = 0.18;
            const wingL = box(1.1, 0.06, 0.52, '#312e81', 1.1);
            wingL.position.set(-0.7, 0.08, 0);
            wingL.name = 'wingL';
            const wingR = wingL.clone(); wingR.position.x = 0.7; wingR.name = 'wingR';
            const eyeL = sphere(0.07, 6, '#facc15', 0, { emissive: 0xfacc15, emissiveIntensity: 0.9 });
            eyeL.position.set(-0.14, 0.1, 0.34);
            const eyeR = eyeL.clone(); eyeR.position.x = 0.14;
            g.add(body, earL, earR, wingL, wingR, eyeL, eyeR);
            radius = 0.95;
        } else if (type === 'monkey') {
            // Pivot is high up in the jungle canopy (y=0); monkey hangs at bottom of long leafy green Liana!
            const ropeLen = 10.2;
            const swingGroup = new THREE.Group();
            swingGroup.name = 'monkeySwing';

            const vine = cyl(0.08, 0.09, ropeLen, 8, '#16a34a', 1.12);
            vine.position.y = -ropeLen * 0.5;
            swingGroup.add(vine);

            // Cute jungle leaves sprouting along the hanging liana!
            for (let li = 1; li <= 5; li++) {
                const leaf = box(0.45, 0.08, 0.24, '#22c55e', 1.1);
                const side = li % 2 === 0 ? 1 : -1;
                leaf.position.set(side * 0.24, -li * 1.65, 0);
                leaf.rotation.z = side * 0.45;
                swingGroup.add(leaf);
            }

            // Monkey hanging happily at the bottom of the vine with both arms gripping it!
            const mGroup = new THREE.Group();
            mGroup.position.y = -ropeLen;

            const body = sphere(0.44, 10, '#92400e', 1.1);
            const head = sphere(0.35, 10, '#92400e', 1.1);
            head.position.set(0, 0.54, 0.08);
            const face = sphere(0.25, 8, '#fde68a', 0);
            face.position.set(0, 0.52, 0.23);
            const earL = sphere(0.14, 8, '#92400e', 1.12);
            earL.position.set(-0.35, 0.58, 0.06);
            const earR = earL.clone(); earR.position.x = 0.35;

            // Both monkey arms raised UP grabbing the green liana!
            const armL = cyl(0.065, 0.055, 0.72, 6, '#78350f', 1.1);
            armL.position.set(-0.22, 0.78, 0);
            armL.rotation.z = -0.35;
            const armR = cyl(0.065, 0.055, 0.72, 6, '#78350f', 1.1);
            armR.position.set(0.22, 0.78, 0);
            armR.rotation.z = 0.35;

            const tail = cyl(0.06, 0.06, 0.95, 6, '#78350f', 1.1);
            tail.position.set(0, -0.05, -0.52);
            tail.rotation.x = -0.85;
            mGroup.add(body, head, face, earL, earR, armL, armR, tail);
            swingGroup.add(mGroup);

            g.add(swingGroup);
            g.userData.ropeLen = ropeLen;
            radius = 1.05;
        } else if (type === 'shark') {
            const body = cone(0.55, 2.2, 10, '#64748b', 1.08);
            body.rotation.x = Math.PI / 2;
            const fin = box(0.12, 0.75, 0.55, '#475569', 1.1);
            fin.position.set(0, 0.58, -0.1);
            fin.rotation.x = -0.35;
            const belly = sphere(0.42, 8, '#f8fafc', 0);
            belly.scale.set(0.85, 0.55, 1.8);
            belly.position.set(0, -0.22, 0);
            g.add(body, fin, belly);
            radius = 1.1;
        } else if (type === 'meteorite' || type === 'falling_rock' || type === 'fireball') {
            const isMet = type === 'meteorite' || type === 'fireball';
            const isFireball = type === 'fireball';
            // Rock core rotates independently so the fiery comet tail always trails cleanly behind!
            const rock = new THREE.Mesh(
                new THREE.DodecahedronGeometry(isFireball ? 0.98 : (isMet ? 0.92 : 0.85), isFireball ? 1 : 0),
                T().toonMaterial(isFireball ? '#ef4444' : (isMet ? '#4b5563' : '#57534e'), {
                    emissive: isMet ? (isFireball ? 0xf97316 : 0xff4500) : 0x000000,
                    emissiveIntensity: isFireball ? 0.95 : (isMet ? 0.65 : 0)
                })
            );
            rock.scale.set(1.1, 0.9, 1.0);
            rock.castShadow = true;
            rock.name = 'rockCore';
            T().addOutline(rock, 1.09);
            g.add(rock);

            if (isMet) {
                // Multi-layered blazing orange/red/yellow comet tail aligned along +Y (oriented opposite flight vel)
                const tailGroup = new THREE.Group();
                tailGroup.name = 'meteorTail';

                const outerFlame = cone(0.95, 5.2, 10, '#ef4444', 0, {
                    transparent: true,
                    opacity: 0.72,
                    emissive: 0xff3300,
                    emissiveIntensity: 0.95
                });
                outerFlame.position.y = 2.6;
                tailGroup.add(outerFlame);

                const midFlame = cone(0.68, 3.8, 10, '#f97316', 0, {
                    transparent: true,
                    opacity: 0.85,
                    emissive: 0xf97316,
                    emissiveIntensity: 1.0
                });
                midFlame.position.y = 1.9;
                tailGroup.add(midFlame);

                const coreFlame = cone(0.42, 2.2, 8, '#fef08a', 0, {
                    transparent: true,
                    opacity: 0.95,
                    emissive: 0xfef08a,
                    emissiveIntensity: 1.0
                });
                coreFlame.position.y = 1.1;
                tailGroup.add(coreFlame);

                g.add(tailGroup);
            }
            radius = 1.08;
        } else if (type === 'soccer_ball') {
            // Crisp procedural cartoon soccer ball texture (zero protruding artifacts!)
            const c = document.createElement('canvas');
            c.width = 256; c.height = 128;
            const ctx = c.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, 256, 128);
            ctx.fillStyle = '#111111';
            const pts = [[32, 32], [96, 32], [160, 32], [224, 32], [64, 92], [128, 92], [192, 92], [0, 92], [256, 92]];
            pts.forEach(([px, py]) => {
                ctx.beginPath();
                for (let k = 0; k < 5; k++) {
                    const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
                    const rx = px + Math.cos(a) * 16;
                    const ry = py + Math.sin(a) * 16;
                    if (k === 0) ctx.moveTo(rx, ry);
                    else ctx.lineTo(rx, ry);
                }
                ctx.closePath();
                ctx.fill();
            });
            const ballTex = new THREE.CanvasTexture(c);
            const ball = sphere(0.56, 16, '#ffffff', 1.09, { map: ballTex });
            g.add(ball);
            radius = 0.72;
        } else if (type === 'striker' || type === 'goalkeeper') {
            const isGK = type === 'goalkeeper';
            const jersey = isGK ? '#facc15' : '#ef4444';
            const torso = box(0.68, 0.85, 0.42, jersey, 1.08);
            torso.position.y = 1.15;
            const shorts = box(0.64, 0.35, 0.40, '#1e3a8a', 1.08);
            shorts.position.y = 0.62;
            const head = sphere(0.32, 10, '#fde68a', 1.1);
            head.position.y = 1.85;
            const legL = cyl(0.11, 0.1, 0.55, 8, '#fde68a', 1.1);
            legL.position.set(-0.18, 0.28, 0);
            const legR = legL.clone(); legR.position.x = 0.18;
            g.add(torso, shorts, head, legL, legR);
            if (isGK) {
                const gloveL = sphere(0.18, 8, '#22c55e', 1.15);
                gloveL.position.set(-0.62, 1.35, 0.15);
                const gloveR = gloveL.clone(); gloveR.position.x = 0.62;
                g.add(gloveL, gloveR);
            }
            radius = 0.95;
        } else if (type === 'crab') {
            // Sideways-scuttling bright red Cartoon Giant Crab with snapping claws & eye stalks!
            const shell = sphere(0.68, 12, '#ef4444', 1.09);
            shell.scale.set(1.35, 0.62, 0.95);
            shell.position.y = 0.58;
            // Googly eye stalks
            [-0.28, 0.28].forEach((ex) => {
                const stalk = cyl(0.05, 0.05, 0.38, 6, '#ef4444', 0);
                stalk.position.set(ex, 1.02, 0.25);
                const eyeWhite = sphere(0.14, 8, '#ffffff', 1.15);
                eyeWhite.position.set(ex, 1.24, 0.26);
                const pupil = sphere(0.065, 6, '#111111', 0);
                pupil.position.set(ex, 1.24, 0.38);
                g.add(stalk, eyeWhite, pupil);
            });
            // Big snapping cartoon claws!
            [-1.08, 1.08].forEach((cx) => {
                const claw = sphere(0.32, 10, '#dc2626', 1.12);
                claw.scale.set(1.15, 0.75, 1.25);
                claw.position.set(cx, 0.85, 0.42);
                g.add(claw);
            });
            // Little legs
            [-0.75, -0.45, 0.45, 0.75].forEach((lx) => {
                const leg = cyl(0.055, 0.045, 0.55, 6, '#b91c1c', 1.1);
                leg.position.set(lx, 0.28, 0);
                leg.rotation.z = lx > 0 ? -0.45 : 0.45;
                g.add(leg);
            });
            g.add(shell);
            radius = 1.05;
        } else if (type === 'beach_ball') {
            // Vibrant 6-panel striped cartoon Beach Ball!
            const c = document.createElement('canvas');
            c.width = 256; c.height = 128;
            const ctx = c.getContext('2d');
            const stripes = ['#ef4444', '#ffffff', '#38bdf8', '#ffffff', '#facc15', '#ffffff'];
            const sw = 256 / stripes.length;
            stripes.forEach((col, idx) => {
                ctx.fillStyle = col;
                ctx.fillRect(idx * sw, 0, Math.ceil(sw) + 1, 128);
            });
            const bTex = new THREE.CanvasTexture(c);
            const ball = sphere(0.68, 16, '#ffffff', 1.09, { map: bTex });
            g.add(ball);
            radius = 0.85;
        } else if (type === 'shooting_star') {
            // Bright cartoon 3D golden star with glowing sparkle tail!
            const starCore = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.62, 0),
                T().toonMaterial('#facc15', { emissive: 0xfef08a, emissiveIntensity: 0.85 })
            );
            T().addOutline(starCore, 1.12);
            const starCross = starCore.clone();
            starCross.rotation.set(Math.PI / 4, Math.PI / 4, 0);
            const tail = cone(0.35, 1.8, 8, '#f472b6', 0, { transparent: true, opacity: 0.7, emissive: 0xf472b6, emissiveIntensity: 0.8 });
            tail.rotation.x = -Math.PI / 2;
            tail.position.z = -1.1;
            g.add(starCore, starCross, tail);
            radius = 0.95;
        } else if (type === 'star_ring') {
            // Giant ride-through spinning golden Rainbow-Road Bonus Ring!
            const ring = new THREE.Mesh(
                new THREE.TorusGeometry(2.45, 0.28, 12, 24),
                T().toonMaterial('#facc15', { emissive: 0xf59e0b, emissiveIntensity: 0.65 })
            );
            ring.position.y = 2.65;
            T().addOutline(ring, 1.07);
            ring.name = 'spinRing';
            // 4 little rainbow star jewels around the ring
            ['#ef4444', '#22c55e', '#38bdf8', '#f472b6'].forEach((c, idx) => {
                const a = (idx / 4) * Math.PI * 2;
                const gem = sphere(0.28, 8, c, 1.14, { emissive: 0xffffff, emissiveIntensity: 0.3 });
                gem.position.set(Math.cos(a) * 2.45, Math.sin(a) * 2.45, 0);
                ring.add(gem);
            });
            g.add(ring);
            radius = 2.6;
        } else if (type === 'soccer_goal') {
            // Huge ride-through 3D football goal across the road!
            const postMat = T().toonMaterial('#ffffff');
            const w = 6.2, h = 3.6, d = 1.8;
            const leftPost = cyl(0.13, 0.13, h, 8, '#ffffff', 1.15);
            leftPost.position.set(-w / 2, h / 2, 0);
            const rightPost = leftPost.clone();
            rightPost.position.x = w / 2;
            const crossbar = cyl(0.13, 0.13, w + 0.26, 8, '#ffffff', 1.15);
            crossbar.rotation.z = Math.PI / 2;
            crossbar.position.set(0, h, 0);
            // Back net frame (translucent mesh so player can ride right through!)
            const net = new THREE.Mesh(
                new THREE.BoxGeometry(w, h, d),
                new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.45 })
            );
            net.position.set(0, h / 2, d / 2);
            g.add(leftPost, rightPost, crossbar, net);
            radius = 3.1;
        }

        g.userData = { radius };
        return g;
    }

    // ==================== SOAP BUBBLE (CAUGHT ANIMAL!) ====================
    function createSoapBubble() {
        const g = new THREE.Group();
        const bub = new THREE.Mesh(
            new THREE.SphereGeometry(0.85, 16, 16),
            new THREE.MeshToonMaterial({
                color: 0x7dd3fc,
                transparent: true,
                opacity: 0.55,
                emissive: 0xf472b6,
                emissiveIntensity: 0.25
            })
        );
        const hi = new THREE.Mesh(
            new THREE.SphereGeometry(0.22, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        hi.position.set(-0.32, 0.34, 0.58);
        g.add(bub, hi);
        return g;
    }

    // ==================== ROAD OBSTACLES ====================
    function createRoadObstacle(type, width, height, color) {
        const g = new THREE.Group();

        if (type === 'ramp') {
            // Wedge launch ramp with bright yellow/black racing chevrons!
            const shape = new THREE.Shape();
            shape.moveTo(0, 0);
            shape.lineTo(3.6, 0);
            shape.lineTo(3.6, 1.35);
            shape.closePath();
            const extrude = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false });
            extrude.translate(-1.8, 0, -width / 2);
            extrude.rotateY(-Math.PI / 2);
            const m = new THREE.Mesh(extrude, T().toonMaterial(color || '#facc15'));
            m.castShadow = true;
            m.receiveShadow = true;
            T().addEdgeInk(m);
            g.add(m);
            g.userData = { width, height: 1.35, length: 3.6 };
        } else if (type === 'round') {
            // Giant cartoon boulder or tree log
            const m = new THREE.Mesh(
                new THREE.DodecahedronGeometry(height * 0.65, 1),
                T().toonMaterial(color || '#64748b')
            );
            m.scale.set(width / (height * 1.1), 0.9, 1.0);
            m.position.y = height * 0.52;
            m.castShadow = true;
            T().addOutline(m, 1.07);
            g.add(m);
            g.userData = { width, height, length: height * 1.1 };
        } else if (type === 'ice_block') {
            const m = box(width, height, 1.7, color || '#7dd3fc', 1.07, { transparent: true, opacity: 0.88 });
            m.position.y = height / 2;
            g.add(m);
            g.userData = { width, height, length: 1.7 };
        } else if (type === 'crater') {
            const isFresh = (color === 'fresh');
            // Raised jagged cartoon crater rim
            const ring = new THREE.Mesh(
                new THREE.TorusGeometry(width * 0.46, 0.42, 8, 14),
                T().toonMaterial(isFresh ? '#4b5563' : '#64748b', {
                    emissive: isFresh ? 0xff4500 : 0x000000,
                    emissiveIntensity: isFresh ? 0.55 : 0
                })
            );
            ring.rotation.x = Math.PI / 2;
            ring.scale.set(1, 1, 0.72);
            ring.position.y = 0.24;
            T().addOutline(ring, 1.09);

            // Deep dark crater pit (with glowing magma center for freshly blasted meteorite craters!)
            const hole = new THREE.Mesh(
                new THREE.CircleGeometry(width * 0.44, 16),
                new THREE.MeshBasicMaterial({ color: isFresh ? 0x1c0a05 : 0x090d16 })
            );
            hole.rotation.x = -Math.PI / 2;
            hole.position.y = 0.11;
            g.add(ring, hole);

            if (isFresh) {
                const emberCore = new THREE.Mesh(
                    new THREE.CircleGeometry(width * 0.22, 12),
                    new THREE.MeshBasicMaterial({ color: 0xf97316 })
                );
                emberCore.rotation.x = -Math.PI / 2;
                emberCore.position.y = 0.13;
                g.add(emberCore);
            }
            g.userData = { width, height: 0.48, length: width };
        } else if (type === 'mud' || type === 'poop_splat') {
            const isPoop = type === 'poop_splat';
            const puddle = new THREE.Mesh(
                new THREE.CylinderGeometry(width * 0.5, width * 0.55, 0.12, 12),
                T().toonMaterial(isPoop ? '#f1f5f9' : '#451a03')
            );
            puddle.position.y = 0.06;
            T().addOutline(puddle, 1.06);
            g.add(puddle);
            g.userData = { width, height: 0.15, length: width };
        } else if (type === 'chasm' || type === 'water') {
            const isWater = type === 'water';
            const len = Math.max(4.5, width);
            const strip = new THREE.Mesh(
                new THREE.BoxGeometry(11.6, 0.25, len),
                T().toonMaterial(isWater ? '#06b6d4' : '#f97316', {
                    emissive: isWater ? 0x0284c7 : 0xea580c,
                    emissiveIntensity: isWater ? 0.25 : 0.85
                })
            );
            strip.position.y = 0.04;
            g.add(strip);
            // Warning stripes on edges
            const warnL = box(11.6, 0.16, 0.45, '#facc15', 1.04);
            warnL.position.set(0, 0.12, -len / 2);
            const warnR = warnL.clone();
            warnR.position.z = len / 2;
            g.add(warnL, warnR);
            g.userData = { width: 11.4, height: 0.2, length: len };
        } else if (type === 'liana_bridge') {
            // Wooden plank bridge with vine ropes over jungle chasm!
            const len = Math.max(7.0, width);
            const planks = Math.floor(len / 0.9);
            for (let i = 0; i < planks; i++) {
                const pz = -len / 2 + (i + 0.5) * (len / planks);
                const plank = box(6.8, 0.24, 0.72, '#a16207', 1.06);
                plank.position.set(0, 0.18, pz);
                g.add(plank);
            }
            // Vine side railings
            [-3.5, 3.5].forEach((rx) => {
                const rope = cyl(0.12, 0.12, len, 8, '#16a34a', 1.12);
                rope.rotation.x = Math.PI / 2;
                rope.position.set(rx, 1.05, 0);
                g.add(rope);
            });
            g.userData = { width: 7.0, height: 0.25, length: len };
        } else {
            // Standard wooden/stone block
            const m = box(width, height, 1.5, color || '#b45309', 1.07);
            m.position.y = height / 2;
            g.add(m);
            g.userData = { width, height, length: 1.5 };
        }

        return g;
    }

    // ==================== FINISH LINE ARCH ====================
    function createFinishArch() {
        const g = new THREE.Group();
        const pillarL = cyl(0.35, 0.42, 7.5, 10, '#ef4444', 1.08);
        pillarL.position.set(-6.2, 3.75, 0);
        const pillarR = pillarL.clone();
        pillarR.position.x = 6.2;

        const banner = new THREE.Mesh(
            new THREE.BoxGeometry(13.2, 1.6, 0.45),
            new THREE.MeshBasicMaterial({ map: T().getCheckerTexture() })
        );
        banner.position.set(0, 6.7, 0);
        T().addOutline(banner, 1.04);

        // Festive balloons on top
        ['#facc15', '#22c55e', '#38bdf8', '#f472b6'].forEach((c, i) => {
            const b = sphere(0.75, 10, c, 1.08);
            b.position.set(-4.5 + i * 3.0, 8.3, 0);
            g.add(b);
        });

        g.add(pillarL, pillarR, banner);
        return g;
    }

    // ==================== SCENERY PROPS FOR ALL 8 WORLDS ====================
    function createTree(style = 'forest') {
        const g = new THREE.Group();
        if (style === 'palm') {
            const trunk = cyl(0.28, 0.44, 6.5, 8, '#a16207', 1.08);
            trunk.position.y = 3.2;
            trunk.rotation.z = (Math.random() - 0.5) * 0.22;
            g.add(trunk);
            for (let i = 0; i < 6; i++) {
                const leaf = box(0.7, 0.14, 3.4, '#22c55e', 1.08);
                const ang = (i / 6) * Math.PI * 2;
                leaf.position.set(Math.sin(ang) * 1.5, 6.3, Math.cos(ang) * 1.5);
                leaf.rotation.y = ang;
                leaf.rotation.x = 0.32;
                g.add(leaf);
            }
        } else if (style === 'snow') {
            const trunk = cyl(0.32, 0.42, 2.2, 8, '#78350f', 1.08);
            trunk.position.y = 1.1;
            const c1 = cone(2.2, 3.6, 8, '#1e3a5f', 1.06);
            c1.position.y = 3.6;
            const c2 = cone(1.7, 3.0, 8, '#f8fafc', 1.06);
            c2.position.y = 5.4;
            g.add(trunk, c1, c2);
        } else {
            const isJungle = style === 'jungle';
            const trunk = cyl(0.35, 0.52, isJungle ? 6.2 : 3.0, 8, '#78350f', 1.08);
            trunk.position.y = isJungle ? 3.1 : 1.5;
            const crownCol = isJungle ? '#15803d' : '#22c55e';
            const crown = sphere(isJungle ? 2.8 : 1.9, 10, crownCol, 1.07);
            crown.position.y = isJungle ? 6.8 : 3.9;
            const crown2 = sphere(isJungle ? 2.1 : 1.3, 8, '#22c55e', 1.07);
            crown2.position.set(1.1, isJungle ? 5.9 : 3.2, 0.6);
            g.add(trunk, crown, crown2);

            if (isJungle) {
                // Extra lush upper canopy tuft
                const crown3 = sphere(1.9, 8, '#16a34a', 1.07);
                crown3.position.set(-1.3, 6.1, -0.5);
                g.add(crown3);

                // 3 hanging leafy green Lianen dangling down from the jungle branches!
                [[-1.6, 0.4, 3.8], [1.4, -0.5, 4.4], [0.2, 1.4, 3.2]].forEach(([vx, vz, vlen]) => {
                    const vine = cyl(0.055, 0.06, vlen, 6, '#16a34a', 1.12);
                    vine.position.set(vx, 6.0 - vlen * 0.5, vz);
                    g.add(vine);
                    const vLeaf = box(0.36, 0.07, 0.20, '#4ade80', 1.1);
                    vLeaf.position.set(vx + 0.18, 6.0 - vlen * 0.65, vz);
                    vLeaf.rotation.z = 0.4;
                    g.add(vLeaf);
                });

                // Tropical jungle ferns & bright exotic blossom at trunk base
                for (let f = 0; f < 4; f++) {
                    const fa = (f / 4) * Math.PI * 2;
                    const fern = box(0.55, 0.1, 1.6, '#22c55e', 1.08);
                    fern.position.set(Math.sin(fa) * 0.9, 0.45, Math.cos(fa) * 0.9);
                    fern.rotation.y = fa;
                    fern.rotation.x = 0.35;
                    g.add(fern);
                }
            }
        }
        return g;
    }

    function createBuilding(paris = false) {
        const g = new THREE.Group();
        const h = paris ? (10 + Math.random() * 8) : (5 + Math.random() * 4);
        const w = paris ? 6.5 : 5.0;
        const d = paris ? 6.5 : 5.0;
        const wallCol = paris ? '#f5ebe0' : '#e2e8f0';
        const roofCol = paris ? '#475569' : '#dc2626';

        const wall = box(w, h, d, wallCol, 1.04);
        wall.position.y = h / 2;
        g.add(wall);

        if (paris) {
            // Mansard roof
            const roof = cyl(w * 0.45, w * 0.72, 2.5, 4, roofCol, 1.05);
            roof.rotation.y = Math.PI / 4;
            roof.position.y = h + 1.25;
            g.add(roof);
        } else {
            const roof = cone(w * 0.78, 3.2, 4, roofCol, 1.05);
            roof.rotation.y = Math.PI / 4;
            roof.position.y = h + 1.6;
            g.add(roof);
        }

        // Cute glowing windows
        const winMat = new THREE.MeshBasicMaterial({ color: paris ? '#fef08a' : '#38bdf8' });
        const rows = Math.floor(h / 2.6);
        for (let r = 0; r < rows; r++) {
            [-1.3, 1.3].forEach((wx) => {
                const win = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, d + 0.12), winMat);
                win.position.set(wx, 2.0 + r * 2.5, 0);
                g.add(win);
            });
        }
        return g;
    }

    function createMountain(color = '#64748b', snowCap = false) {
        const g = new THREE.Group();
        const h = 16 + Math.random() * 14;
        const r = 10 + Math.random() * 8;
        const m = cone(r, h, 7, color, 1.04);
        m.position.y = h / 2 - 1;
        g.add(m);
        if (snowCap) {
            const cap = cone(r * 0.36, h * 0.35, 7, '#ffffff', 1.05);
            cap.position.y = h * 0.82 - 1;
            g.add(cap);
        }
        return g;
    }

    function createVolcano(giant = false) {
        const g = new THREE.Group();
        const sc = giant ? 1.9 : (0.9 + Math.random() * 0.5);
        const h = 22 * sc;
        const rb = 15 * sc;
        const rt = 4.2 * sc;

        // Truncated dark obsidian volcano cone
        const coneMesh = cyl(rt, rb, h, 9, '#292524', 1.03);
        coneMesh.position.y = h / 2 - 1;
        g.add(coneMesh);

        // Glowing molten lava crater rim & glowing pool at top!
        const craterGlow = cyl(rt * 0.95, rt * 1.05, 1.4 * sc, 10, '#f97316', 0, {
            emissive: 0xff4500,
            emissiveIntensity: 1.0
        });
        craterGlow.position.y = h - 0.7 * sc;
        g.add(craterGlow);

        // 3 glowing lava rivers hugging the volcano slopes cleanly!
        for (let i = 0; i < 3; i++) {
            const ang = (i / 3) * Math.PI * 2 + 0.5;
            const streamGroup = new THREE.Group();
            streamGroup.rotation.y = ang;
            const stream = box(1.2 * sc, h * 0.92, 0.7 * sc, '#f97316', 0, {
                emissive: 0xff4500,
                emissiveIntensity: 0.95
            });
            const midR = (rt + rb) * 0.48;
            stream.position.set(0, h * 0.45, midR);
            stream.rotation.x = -Math.atan2(rb - rt, h);
            streamGroup.add(stream);
            g.add(streamGroup);
        }

        // Puffy volcanic smoke cloud & fiery sparks rising from crater!
        const smoke1 = sphere(3.6 * sc, 10, '#44403c', 1.06);
        smoke1.position.set(0, h + 3.2 * sc, 0);
        const smoke2 = sphere(2.8 * sc, 10, '#f97316', 0, { emissive: 0xf97316, emissiveIntensity: 0.7, transparent: true, opacity: 0.75 });
        smoke2.position.set(1.2 * sc, h + 1.4 * sc, 0.6 * sc);
        g.add(smoke1, smoke2);
        return g;
    }

    function createVolcanoRock() {
        const g = new THREE.Group();
        const h = 3.2 + Math.random() * 3.5;
        const spire = cone(1.6 + Math.random() * 0.9, h, 6, '#1c1917', 1.07);
        spire.position.y = h / 2 - 0.3;
        const crystal = cone(0.55, 1.9, 5, '#f97316', 1.08, { emissive: 0xff4500, emissiveIntensity: 0.9 });
        crystal.position.set(0.9, 0.9, 0.4);
        crystal.rotation.z = -0.35;
        g.add(spire, crystal);
        return g;
    }

    function createBeachUmbrella() {
        const g = new THREE.Group();
        const colors = ['#ef4444', '#38bdf8', '#facc15', '#f472b6', '#22c55e'];
        const col1 = colors[Math.floor(Math.random() * colors.length)];
        // Beach towel on sand
        const towel = box(2.4, 0.08, 3.6, col1, 1.05);
        towel.position.set(0.8, 0.06, 0);
        // Tilted umbrella pole + bright striped canopy
        const pole = cyl(0.08, 0.08, 3.5, 8, '#f8fafc', 1.12);
        pole.position.set(0, 1.75, 0);
        pole.rotation.z = 0.14;
        const canopy = cone(2.3, 1.15, 8, col1, 1.06);
        canopy.position.set(-0.22, 3.45, 0);
        canopy.rotation.z = 0.14;
        const cap = sphere(0.22, 8, '#ffffff', 1.12);
        cap.position.set(-0.28, 4.02, 0);
        g.add(towel, pole, canopy, cap);
        return g;
    }

    function createSandcastle() {
        const g = new THREE.Group();
        const sandCol = '#f59e0b';
        const sandLight = '#fcd34d';
        const keep = box(3.0, 2.0, 3.0, sandLight, 1.05);
        keep.position.y = 1.0;
        g.add(keep);
        [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]].forEach(([tx, tz]) => {
            const tower = cyl(0.55, 0.65, 2.8, 8, sandCol, 1.07);
            tower.position.set(tx, 1.4, tz);
            const roof = cone(0.68, 0.9, 8, '#ef4444', 1.08);
            roof.position.set(tx, 3.2, tz);
            g.add(tower, roof);
        });
        // Little fluttering red flag on center keep
        const flagPole = cyl(0.05, 0.05, 1.8, 6, '#78350f', 0);
        flagPole.position.set(0, 2.8, 0);
        const flag = box(0.9, 0.45, 0.08, '#ef4444', 1.1);
        flag.position.set(0.45, 3.45, 0);
        g.add(flagPole, flag);
        return g;
    }

    function createLifeguardTower() {
        const g = new THREE.Group();
        // 4 tall wooden stilts
        [[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].forEach(([sx, sz]) => {
            const stilt = cyl(0.14, 0.16, 4.2, 6, '#92400e', 1.1);
            stilt.position.set(sx, 2.1, sz);
            g.add(stilt);
        });
        const deck = box(3.6, 0.28, 3.6, '#b45309', 1.05);
        deck.position.y = 4.2;
        const shack = box(2.8, 2.4, 2.8, '#ffffff', 1.05);
        shack.position.y = 5.5;
        const roof = cone(2.5, 1.4, 4, '#ef4444', 1.05);
        roof.rotation.y = Math.PI / 4;
        roof.position.y = 7.4;
        // Iconic red/white lifesaver ring hanging on front!
        const buoy = new THREE.Mesh(
            new THREE.TorusGeometry(0.48, 0.14, 8, 14),
            T().toonMaterial('#ef4444')
        );
        buoy.position.set(0, 5.2, -1.52);
        T().addOutline(buoy, 1.1);
        g.add(deck, shack, roof, buoy);
        return g;
    }

    function createSailboat() {
        const g = new THREE.Group();
        const hull = box(2.2, 1.0, 5.2, '#ffffff', 1.06);
        hull.position.y = 0.5;
        const stripe = box(2.26, 0.28, 5.1, '#ef4444', 0);
        stripe.position.y = 0.85;
        const mast = cyl(0.09, 0.11, 6.2, 8, '#78350f', 1.1);
        mast.position.set(0, 3.8, 0.2);
        const sail = box(0.14, 4.8, 3.2, '#fef08a', 1.06);
        sail.position.set(0, 4.2, -0.7);
        sail.rotation.y = 0.25;
        g.add(hull, stripe, mast, sail);
        return g;
    }

    function createLighthouse() {
        const g = new THREE.Group();
        // Alternating red & white striped lighthouse tower!
        const rings = [
            { y: 4, rt: 4.0, rb: 4.8, col: '#ffffff' },
            { y: 12, rt: 3.3, rb: 4.0, col: '#ef4444' },
            { y: 20, rt: 2.7, rb: 3.3, col: '#ffffff' },
            { y: 28, rt: 2.2, rb: 2.7, col: '#ef4444' }
        ];
        rings.forEach((r) => {
            const seg = cyl(r.rt, r.rb, 8.1, 12, r.col, 1.04);
            seg.position.y = r.y;
            g.add(seg);
        });
        const gallery = cyl(3.1, 2.8, 1.1, 12, '#1e293b', 1.05);
        gallery.position.y = 32.5;
        const lantern = cyl(2.0, 2.0, 3.2, 12, '#fef08a', 0, { emissive: 0xfef08a, emissiveIntensity: 1.0 });
        lantern.position.y = 34.6;
        const cap = cone(2.5, 3.0, 12, '#dc2626', 1.06);
        cap.position.y = 37.6;
        g.add(gallery, lantern, cap);
        return g;
    }

    function createJungleArch() {
        const g = new THREE.Group();
        // High mossy jungle tree-branch canopy arch spanning wide over the road!
        const branch = new THREE.Mesh(
            new THREE.TorusGeometry(15.5, 0.65, 8, 22, Math.PI),
            T().toonMaterial('#5c4033')
        );
        branch.position.y = 0.5;
        T().addOutline(branch, 1.05);
        g.add(branch);

        // Leafy emerald canopy clusters along the overhead arch
        for (let i = 1; i <= 7; i++) {
            const ang = (i / 8) * Math.PI;
            const lx = Math.cos(ang) * 15.5;
            const ly = Math.sin(ang) * 15.5 + 0.5;
            const tuft = sphere(1.8 + (i % 2) * 0.5, 8, i % 2 === 0 ? '#15803d' : '#22c55e', 1.06);
            tuft.position.set(lx, ly, 0);
            g.add(tuft);
            // Hanging decorative jungle lianas along the edges (high center clearance for jumps!)
            if (i <= 2 || i >= 6) {
                const vLen = 3.8 + (i % 2) * 1.4;
                const vine = cyl(0.06, 0.06, vLen, 6, '#16a34a', 1.1);
                vine.position.set(lx, ly - vLen * 0.5, 0.4);
                g.add(vine);
            }
        }
        return g;
    }

    function createRainbowArch() {
        const g = new THREE.Group();
        const cols = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#a855f7'];
        cols.forEach((col, i) => {
            const r = 22.0 - i * 0.82;
            const arc = new THREE.Mesh(
                new THREE.TorusGeometry(r, 0.44, 8, 28, Math.PI),
                T().toonMaterial(col, { emissive: col, emissiveIntensity: 0.22 })
            );
            arc.position.y = 0.0;
            g.add(arc);
        });
        // Fluffy cartoon cloud pedestals wide outside the road so jumps never clip the arch!
        [-19.5, 19.5].forEach((cx) => {
            const c1 = sphere(3.4, 10, '#ffffff', 1.07);
            c1.position.set(cx, 0.4, 0);
            const c2 = sphere(2.5, 8, '#ffffff', 1.07);
            c2.position.set(cx + (cx > 0 ? 2.2 : -2.2), -0.3, 0.9);
            g.add(c1, c2);
        });
        return g;
    }

    function createCloudIsland() {
        const g = new THREE.Group();
        const puffs = [
            [0, 0, 0, 3.2],
            [-2.4, -0.4, 0.4, 2.3],
            [2.5, -0.3, -0.3, 2.5],
            [0.8, 1.1, 0.1, 2.1]
        ];
        puffs.forEach(([x, y, z, r]) => {
            const m = sphere(r, 10, '#ffffff', 1.07);
            m.position.set(x, y, z);
            g.add(m);
        });
        // Little glowing golden star floating above the cloud island!
        const st = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.65, 0),
            T().toonMaterial('#facc15', { emissive: 0xfef08a, emissiveIntensity: 0.85 })
        );
        st.position.set(0, 3.6, 0);
        T().addOutline(st, 1.12);
        g.add(st);
        return g;
    }

    function createEiffelTower() {
        const g = new THREE.Group();
        const col = '#5c4b42';
        // 4 curved-style legs
        [[-7, -7], [7, -7], [-7, 7], [7, 7]].forEach(([x, z]) => {
            const leg = box(3.2, 24, 3.2, col, 1.05);
            leg.position.set(x * 0.65, 11, z * 0.65);
            leg.rotation.z = x > 0 ? 0.22 : -0.22;
            leg.rotation.x = z > 0 ? -0.22 : 0.22;
            g.add(leg);
        });
        const deck1 = box(14, 1.8, 14, '#3f342e', 1.04);
        deck1.position.y = 20;
        const mid = cone(6.8, 32, 4, col, 1.04);
        mid.rotation.y = Math.PI / 4;
        mid.position.y = 36;
        const deck2 = box(8, 1.6, 8, '#3f342e', 1.05);
        deck2.position.y = 35;
        const spire = cyl(0.3, 1.6, 22, 6, col, 1.05);
        spire.position.y = 58;
        const beacon = sphere(1.4, 10, '#fef08a', 0, { emissive: 0xfef08a, emissiveIntensity: 1.0 });
        beacon.position.y = 70;
        g.add(deck1, mid, deck2, spire, beacon);
        return g;
    }

    function createCaveArch() {
        const g = new THREE.Group();
        const arch = new THREE.Mesh(
            new THREE.TorusGeometry(11.5, 2.6, 8, 14, Math.PI),
            T().toonMaterial('#27272a')
        );
        arch.position.y = -0.5;
        T().addOutline(arch, 1.04);
        g.add(arch);

        // Sturdy Wooden Mine-Tunnel Support Frame + Warm Glowing Miner Lanterns!
        const beamL = box(0.65, 8.8, 0.65, '#78350f', 1.06);
        beamL.position.set(-7.6, 4.2, 0);
        const beamR = beamL.clone();
        beamR.position.x = 7.6;
        const crossBeam = box(16.0, 0.7, 0.7, '#78350f', 1.04);
        crossBeam.position.set(0, 8.5, 0);
        g.add(beamL, beamR, crossBeam);

        // Bright warm glowing miner lanterns hanging prominently inside the wooden tunnel beams!
        [-6.9, 6.9].forEach((lx) => {
            const chain = cyl(0.05, 0.05, 1.2, 6, '#334155', 0);
            chain.position.set(lx, 7.6, 0.45);
            const lantern = new THREE.Mesh(
                new THREE.BoxGeometry(0.52, 0.68, 0.52),
                new THREE.MeshBasicMaterial({ color: 0xfef08a })
            );
            lantern.position.set(lx, 6.75, 0.45);
            T().addOutline(lantern, 1.12);
            const halo = new THREE.Mesh(
                new THREE.SphereGeometry(0.95, 10, 10),
                new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.28, depthWrite: false })
            );
            halo.position.set(lx, 6.75, 0.45);
            g.add(chain, lantern, halo);
        });

        // Hanging stalactites from ceiling + stalagmites on floor edges
        [-5, 0, 5].forEach((sx) => {
            const st = cone(0.65, 2.3 + Math.random() * 1.4, 6, '#3f3f46', 1.08);
            st.rotation.x = Math.PI;
            st.position.set(sx, 9.7 - Math.abs(sx) * 0.32, 0);
            g.add(st);
        });

        // Colorful Glowing Crystal Clusters (Cyan, Violet & Emerald) on both walls!
        const crystalPalette = [
            { col: '#38bdf8', em: 0x06b6d4 },
            { col: '#c084fc', em: 0x9333ea },
            { col: '#34d399', em: 0x10b981 }
        ];
        [-1, 1].forEach((side) => {
            const pal = crystalPalette[Math.floor(Math.random() * crystalPalette.length)];
            const mainC = cone(0.62, 2.6, 5, pal.col, 1.08, { emissive: pal.em, emissiveIntensity: 0.85 });
            mainC.position.set(side * 8.1, 1.4, 1.2);
            mainC.rotation.z = side * 0.28;
            const subC = cone(0.42, 1.7, 5, pal.col, 1.08, { emissive: pal.em, emissiveIntensity: 0.85 });
            subC.position.set(side * 7.4, 0.9, 1.9);
            subC.rotation.z = side * 0.55;
            g.add(mainC, subC);

            // Cute bioluminescent glowing cave mushroom sprouting beside the rails!
            const stem = cyl(0.14, 0.18, 0.7, 6, '#e2e8f0', 1.1);
            stem.position.set(side * 6.8, 0.35, -2.2);
            const cap = sphere(0.48, 8, side > 0 ? '#f472b6' : '#38bdf8', 1.1, {
                emissive: side > 0 ? 0xec4899 : 0x06b6d4,
                emissiveIntensity: 0.75
            });
            cap.scale.set(1.2, 0.6, 1.2);
            cap.position.set(side * 6.8, 0.75, -2.2);
            g.add(stem, cap);
        });
        return g;
    }

    function createStadiumStand(side = 1) {
        const g = new THREE.Group();

        // Advertising board facing the road with werbung.png!
        const adBoard = new THREE.Mesh(
            new THREE.BoxGeometry(0.45, 1.85, 16.0),
            new THREE.MeshBasicMaterial({ map: getAdTexture() })
        );
        adBoard.position.set(-side * 0.1, 0.95, 0);
        T().addOutline(adBoard, 1.03);
        g.add(adBoard);

        // 3 Stepped Bleacher Tiers (open toward the pitch so fans are clearly visible!)
        const tierColors = ['#334155', '#1e293b', '#0f172a'];
        const fans = [];
        const fanColors = ['#ef4444', '#ffffff', '#38bdf8', '#facc15', '#22c55e', '#f472b6'];

        for (let row = 0; row < 3; row++) {
            const tierH = 1.9 + row * 1.85;
            const tierX = side * (1.5 + row * 2.1);
            const tier = box(2.1, tierH, 16.2, tierColors[row], 1.04);
            tier.position.set(tierX, tierH / 2, 0);
            g.add(tier);

            // Bright bench stripe along front edge of each tier
            const bench = box(0.35, 0.25, 16.0, '#cbd5e1', 0);
            bench.position.set(tierX - side * 0.85, tierH + 0.12, 0);
            g.add(bench);

            // Animated cheering cartoon fans sitting ON TOP of each bleacher row!
            for (let col = 0; col < 7; col++) {
                const c = fanColors[(row * 5 + col * 3) % fanColors.length];
                const fan = new THREE.Group();
                const torso = cyl(0.36, 0.42, 0.75, 8, c, 1.12);
                torso.position.y = 0.38;
                const head = sphere(0.32, 8, '#fde68a', 1.14);
                head.position.y = 0.98;
                fan.add(torso, head);

                const fy = tierH + 0.15;
                const fz = -6.6 + col * 2.2;
                fan.position.set(tierX - side * 0.2, fy, fz);
                fan.userData = { baseY: fy, phase: col * 0.65 + row * 0.45 };
                g.add(fan);
                fans.push(fan);
            }
        }

        // Back wall & roof canopy behind top tier
        const backWall = box(0.6, 8.8, 16.4, '#1e293b', 1.03);
        backWall.position.set(side * 6.9, 4.4, 0);
        const canopy = box(7.4, 0.45, 16.6, '#475569', 1.03);
        canopy.position.set(side * 3.6, 8.8, 0);
        canopy.rotation.z = side * 0.12;
        g.add(backWall, canopy);

        // Floodlight pole
        const pole = cyl(0.24, 0.30, 15, 8, '#cbd5e1', 1.08);
        pole.position.set(side * 6.5, 7.5, 0);
        const lampHead = box(1.3, 1.5, 3.4, '#ffffff', 1.06, { emissive: 0xfef9c3, emissiveIntensity: 0.95 });
        lampHead.position.set(side * 5.6, 15.0, 0);
        g.add(pole, lampHead);

        g.userData = { fans };
        return g;
    }

    return {
        createPlayerRig,
        createBeanCharacter,
        createVehicle,
        createAnimalOrHazard,
        createSoapBubble,
        createRoadObstacle,
        createFinishArch,
        createTree,
        createBuilding,
        createMountain,
        createVolcano,
        createVolcanoRock,
        createBeachUmbrella,
        createSandcastle,
        createLifeguardTower,
        createSailboat,
        createLighthouse,
        createJungleArch,
        createRainbowArch,
        createCloudIsland,
        createEiffelTower,
        createCaveArch,
        createStadiumStand
    };
})();
