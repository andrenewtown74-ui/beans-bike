// ============================================================================
// BOHNEN-BIKE 3D — CARTOON / TOON-SHADING ENGINE (Three.js r147)
// ============================================================================

const Engine3D = (() => {
    let scene, camera, renderer;
    let sunLight, hemiLight, ambientLight;
    let skyGroup, sunMesh, moonEarthMesh, starPoints;
    let weatherGroup = null;
    let toonGradient3 = null;
    let toonGradient4 = null;
    let outlineMatBlack = null;
    let outlineMatDark = null;

    // Reusable procedural canvas textures
    const textureCache = {};

    function createToonGradient(steps) {
        const data = new Uint8Array(steps * 4);
        for (let i = 0; i < steps; i++) {
            // Bright cartoon ramp so colors stay punchy and vibrant
            const t = i / (steps - 1);
            const v = Math.round(95 + t * 160);
            data[i * 4 + 0] = v;
            data[i * 4 + 1] = v;
            data[i * 4 + 2] = v;
            data[i * 4 + 3] = 255;
        }
        const tex = new THREE.DataTexture(data, steps, 1, THREE.RGBAFormat);
        tex.minFilter = THREE.NearestFilter;
        tex.magFilter = THREE.NearestFilter;
        tex.generateMipmaps = false;
        tex.needsUpdate = true;
        return tex;
    }

    function init(container) {
        scene = new THREE.Scene();
        scene.background = new THREE.Color('#7dd3fc');
        scene.fog = new THREE.Fog('#7dd3fc', 65, 220);

        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;

        camera = new THREE.PerspectiveCamera(62, w / h, 0.2, 420);
        camera.position.set(0, 5.2, -9.5);
        camera.lookAt(0, 2.0, 18);

        renderer = new THREE.WebGLRenderer({
            antialias: true,
            powerPreference: 'high-performance'
        });
        const isTouchDevice = ('ontouchstart' in window || navigator.maxTouchPoints > 0);
        renderer.setSize(w, h);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouchDevice ? 1.5 : 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.outputEncoding = THREE.sRGBEncoding;

        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        toonGradient3 = createToonGradient(3);
        toonGradient4 = createToonGradient(4);

        outlineMatBlack = new THREE.MeshBasicMaterial({
            color: 0x111111,
            side: THREE.BackSide
        });
        outlineMatDark = new THREE.MeshBasicMaterial({
            color: 0x1f2937,
            side: THREE.BackSide
        });

        // Cartoon lighting rig
        hemiLight = new THREE.HemisphereLight(0xffffff, 0x4b5563, 0.72);
        hemiLight.position.set(0, 60, 0);
        scene.add(hemiLight);

        ambientLight = new THREE.AmbientLight(0xffffff, 0.25);
        scene.add(ambientLight);

        sunLight = new THREE.DirectionalLight(0xfffbe6, 1.05);
        sunLight.position.set(28, 52, -18);
        sunLight.castShadow = true;
        sunLight.shadow.mapSize.width = 1024;
        sunLight.shadow.mapSize.height = 1024;
        sunLight.shadow.camera.near = 5;
        sunLight.shadow.camera.far = 160;
        const d = 42;
        sunLight.shadow.camera.left = -d;
        sunLight.shadow.camera.right = d;
        sunLight.shadow.camera.top = d;
        sunLight.shadow.camera.bottom = -d;
        sunLight.shadow.bias = -0.0008;
        scene.add(sunLight);
        scene.add(sunLight.target);

        // Sky group that follows player Z so sun/stars/earth stay in the distance
        skyGroup = new THREE.Group();
        scene.add(skyGroup);

        // Cartoon Sun with outline ring
        const sunGeom = new THREE.SphereGeometry(9, 18, 18);
        const sunMat = new THREE.MeshBasicMaterial({ color: 0xffd700 });
        sunMesh = new THREE.Mesh(sunGeom, sunMat);
        const sunGlow = new THREE.Mesh(
            new THREE.SphereGeometry(11.5, 18, 18),
            new THREE.MeshBasicMaterial({ color: 0xfff59d, transparent: true, opacity: 0.35 })
        );
        sunMesh.add(sunGlow);
        sunMesh.position.set(48, 62, 160);
        skyGroup.add(sunMesh);

        // Cartoon Earth ("Blauer Marmor" for Level 3 Moon)
        moonEarthMesh = new THREE.Group();
        const earthCore = new THREE.Mesh(
            new THREE.SphereGeometry(14, 24, 24),
            toonMaterial('#1e90ff')
        );
        addOutline(earthCore, 1.04);
        moonEarthMesh.add(earthCore);
        // Continents
        const contMat = toonMaterial('#32cd32');
        const c1 = new THREE.Mesh(new THREE.SphereGeometry(5.5, 10, 10), contMat);
        c1.scale.set(1.3, 0.8, 0.4);
        c1.position.set(-4, 4, 12.2);
        moonEarthMesh.add(c1);
        const c2 = new THREE.Mesh(new THREE.SphereGeometry(4.8, 10, 10), contMat);
        c2.scale.set(0.9, 1.2, 0.4);
        c2.position.set(5, -2, 12.0);
        moonEarthMesh.add(c2);
        const c3 = new THREE.Mesh(new THREE.SphereGeometry(6.5, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 }));
        c3.scale.set(1.6, 0.3, 0.25);
        c3.position.set(1, 7, 13.0);
        moonEarthMesh.add(c3);
        moonEarthMesh.position.set(-38, 56, 155);
        moonEarthMesh.visible = false;
        skyGroup.add(moonEarthMesh);

        // Starfield for Moon / Night Stadium
        const starGeo = new THREE.BufferGeometry();
        const starPos = [];
        for (let i = 0; i < 320; i++) {
            starPos.push((Math.random() - 0.5) * 320);
            starPos.push(18 + Math.random() * 110);
            starPos.push(20 + Math.random() * 200);
        }
        starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
        starPoints = new THREE.Points(
            starGeo,
            new THREE.PointsMaterial({ color: 0xffffff, size: 1.35, sizeAttenuation: true })
        );
        starPoints.visible = false;
        skyGroup.add(starPoints);

        // Cartoon puffy clouds
        const cloudGroup = new THREE.Group();
        cloudGroup.name = 'clouds';
        for (let i = 0; i < 14; i++) {
            const c = createCloud();
            c.position.set(
                (Math.random() - 0.5) * 210,
                32 + Math.random() * 26,
                20 + Math.random() * 170
            );
            const s = 0.8 + Math.random() * 1.1;
            c.scale.set(s, s, s);
            cloudGroup.add(c);
        }
        skyGroup.add(cloudGroup);

        window.addEventListener('resize', () => onResize(container));
        return { scene, camera, renderer };
    }

    function createCloud() {
        const g = new THREE.Group();
        const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const puffs = [
            [0, 0, 0, 3.6],
            [-3.0, -0.5, 0.2, 2.7],
            [3.1, -0.4, -0.2, 2.9],
            [1.2, 1.4, 0.1, 2.5],
            [-1.3, 1.1, -0.1, 2.4]
        ];
        puffs.forEach(([x, y, z, r]) => {
            const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 10), mat);
            m.position.set(x, y, z);
            addOutline(m, 1.07);
            g.add(m);
        });
        return g;
    }

    function onResize(container) {
        if (!renderer || !camera) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    }

    function toonMaterial(color, opts = {}) {
        return new THREE.MeshToonMaterial({
            color: color,
            gradientMap: opts.steps === 4 ? toonGradient4 : toonGradient3,
            emissive: opts.emissive || 0x000000,
            emissiveIntensity: opts.emissiveIntensity || 0,
            transparent: !!opts.transparent,
            opacity: opts.opacity !== undefined ? opts.opacity : 1,
            side: opts.side || THREE.FrontSide,
            map: opts.map || null
        });
    }

    function addOutline(mesh, scale = 1.06, dark = false) {
        const outline = new THREE.Mesh(
            mesh.geometry,
            dark ? outlineMatDark : outlineMatBlack
        );
        outline.scale.setScalar(scale);
        outline.renderOrder = -1;
        mesh.add(outline);
        return outline;
    }

    // Add crisp comic edge lines to boxy geometry
    function addEdgeInk(mesh, color = 0x111111) {
        const edges = new THREE.EdgesGeometry(mesh.geometry, 25);
        const line = new THREE.LineSegments(
            edges,
            new THREE.LineBasicMaterial({ color })
        );
        mesh.add(line);
        return line;
    }

    function getRoadTexture(themeKey, surfaceColor, groundColor) {
        const key = `${themeKey}_${surfaceColor}_${groundColor}`;
        if (textureCache[key]) return textureCache[key];

        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 512;
        const ctx = c.getContext('2d');

        // Base road color
        let roadFill = '#52525b';
        let stripeColor = '#fef08a';
        let borderColor = '#111111';

        if (themeKey === 'forest') {
            roadFill = '#8d6e63'; // dirt trail
            stripeColor = '#d7ccc8';
        } else if (themeKey === 'snow') {
            roadFill = '#e0f2fe';
            stripeColor = '#7dd3fc';
        } else if (themeKey === 'moon') {
            roadFill = '#6b7280';
            stripeColor = '#9ca3af';
        } else if (themeKey === 'jungle') {
            roadFill = '#6d4c41';
            stripeColor = '#a1887f';
        } else if (themeKey === 'cave') {
            roadFill = '#3f3f46';
            stripeColor = '#71717a';
        } else if (themeKey === 'paris') {
            roadFill = '#64748b';
            stripeColor = '#ffffff';
        } else if (themeKey === 'beach') {
            roadFill = '#fcd34d';
            stripeColor = '#fef3c7';
        } else if (themeKey === 'stadium') {
            roadFill = '#22c55e';
            stripeColor = '#ffffff';
        } else if (themeKey === 'cave') {
            // Dark obsidian mine tunnel with subtle rail tracks & faint glowing crystal veins!
            ctx.strokeStyle = 'rgba(168, 85, 247, 0.35)';
            ctx.lineWidth = 3;
            for (let i = 0; i < 8; i++) {
                const sx = 30 + (i * 63) % 440;
                const sy = (i * 87) % 460;
                ctx.beginPath();
                ctx.moveTo(sx, sy);
                ctx.lineTo(sx + 22, sy + 28);
                ctx.stroke();
            }
            // Wooden sleepers & faint iron mine rails down center lane
            ctx.fillStyle = 'rgba(120, 53, 15, 0.55)';
            for (let y = 12; y < 512; y += 44) {
                ctx.fillRect(195, y, 122, 10);
            }
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(212, 0, 7, 512);
            ctx.fillRect(293, 0, 7, 512);
            ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
            for (let y = 18; y < 512; y += 110) {
                ctx.fillRect(160, y, 6, 46);
                ctx.fillRect(346, y, 6, 46);
            }
        } else if (themeKey === 'volcano') {
            roadFill = '#292524';
            stripeColor = '#f97316';
            borderColor = '#ff4500';
        } else if (themeKey === 'rainbow') {
            roadFill = '#a855f7';
            stripeColor = '#ffffff';
            borderColor = '#ffffff';
        }

        ctx.fillStyle = roadFill;
        ctx.fillRect(0, 0, 512, 512);

        // Subtle cartoon surface pattern
        if (themeKey === 'stadium') {
            // Mowed grass stripes
            ctx.fillStyle = '#16a34a';
            ctx.fillRect(0, 0, 512, 256);
            // White touchlines & center dashed line
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(14, 0, 14, 512);
            ctx.fillRect(484, 0, 14, 512);
            ctx.fillRect(250, 0, 12, 512);
            // Cross pitch lines
            ctx.fillRect(14, 248, 484, 12);
        } else if (themeKey === 'paris') {
            // Cobblestone grid
            ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
            ctx.lineWidth = 3;
            for (let y = 0; y < 512; y += 32) {
                ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
                const off = (y / 32) % 2 === 0 ? 0 : 24;
                for (let x = off; x < 512; x += 48) {
                    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 32); ctx.stroke();
                }
            }
            // Lane lines (3 lanes)
            ctx.fillStyle = '#ffffff';
            for (let y = 20; y < 512; y += 96) {
                ctx.fillRect(168, y, 10, 52);
                ctx.fillRect(334, y, 10, 52);
            }
        } else if (themeKey === 'cave') {
            // Dark obsidian mine tunnel with subtle rail tracks & faint glowing crystal veins!
            ctx.strokeStyle = 'rgba(168, 85, 247, 0.35)';
            ctx.lineWidth = 3;
            for (let i = 0; i < 8; i++) {
                const sx = 30 + (i * 63) % 440;
                const sy = (i * 87) % 460;
                ctx.beginPath();
                ctx.moveTo(sx, sy);
                ctx.lineTo(sx + 22, sy + 28);
                ctx.stroke();
            }
            // Wooden sleepers & faint iron mine rails down center lane
            ctx.fillStyle = 'rgba(120, 53, 15, 0.55)';
            for (let y = 12; y < 512; y += 44) {
                ctx.fillRect(195, y, 122, 10);
            }
            ctx.fillStyle = '#94a3b8';
            ctx.fillRect(212, 0, 7, 512);
            ctx.fillRect(293, 0, 7, 512);
            ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
            for (let y = 18; y < 512; y += 110) {
                ctx.fillRect(160, y, 6, 46);
                ctx.fillRect(346, y, 6, 46);
            }
        } else if (themeKey === 'volcano') {
            // Cracked dark basalt highway with glowing magma fissures!
            ctx.strokeStyle = '#f97316';
            ctx.lineWidth = 4;
            for (let i = 0; i < 12; i++) {
                const sx = (i * 89) % 440 + 36;
                const sy = (i * 113) % 460 + 20;
                ctx.beginPath();
                ctx.moveTo(sx, sy);
                ctx.lineTo(sx + 28, sy + 24);
                ctx.lineTo(sx + 10, sy + 52);
                ctx.stroke();
            }
            ctx.fillStyle = '#facc15';
            for (let y = 18; y < 512; y += 110) {
                ctx.fillRect(168, y, 8, 48);
                ctx.fillRect(336, y, 8, 48);
            }
        } else if (themeKey === 'rainbow') {
            // Iconic 6-stripe vibrant Cartoon Rainbow Road with sparkling white stars!
            const bands = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#a855f7'];
            const bw = 488 / bands.length;
            bands.forEach((col, idx) => {
                ctx.fillStyle = col;
                ctx.fillRect(12 + idx * bw, 0, Math.ceil(bw) + 1, 512);
            });
            // Subtle white star sparkles & lane guides
            ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
            for (let i = 0; i < 24; i++) {
                const sx = 24 + ((i * 97) % 464);
                const sy = (i * 67) % 496;
                ctx.fillRect(sx, sy, 6, 6);
            }
            ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
            for (let y = 16; y < 512; y += 96) {
                ctx.fillRect(168, y, 6, 42);
                ctx.fillRect(338, y, 6, 42);
            }
        } else {
            // Cartoon pebbles / speckles
            ctx.fillStyle = 'rgba(0,0,0,0.08)';
            for (let i = 0; i < 65; i++) {
                const px = (i * 73) % 480 + 16;
                const py = (i * 137) % 480 + 16;
                ctx.beginPath();
                ctx.arc(px, py, 4 + (i % 6), 0, Math.PI * 2);
                ctx.fill();
            }
            // 3-lane subtle guide dashes
            ctx.fillStyle = stripeColor;
            ctx.globalAlpha = 0.65;
            for (let y = 16; y < 512; y += 128) {
                ctx.fillRect(168, y, 8, 56);
                ctx.fillRect(336, y, 8, 56);
            }
            ctx.globalAlpha = 1.0;
        }

        // Bold cartoon black curbs / ink edges on road sides
        ctx.fillStyle = borderColor;
        ctx.fillRect(0, 0, 12, 512);
        ctx.fillRect(500, 0, 12, 512);

        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(1, 18);
        tex.anisotropy = 4;
        textureCache[key] = tex;
        return tex;
    }

    function getCheckerTexture() {
        if (textureCache.checker) return textureCache.checker;
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 64;
        const ctx = c.getContext('2d');
        const sz = 32;
        for (let y = 0; y < 64; y += sz) {
            for (let x = 0; x < 256; x += sz) {
                ctx.fillStyle = ((x / sz + y / sz) % 2 === 0) ? '#111111' : '#ffffff';
                ctx.fillRect(x, y, sz, sz);
            }
        }
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        textureCache.checker = tex;
        return tex;
    }

    function applyTheme(levelConfig) {
        const t = levelConfig.theme;
        scene.background = new THREE.Color(t.skyColor);
        const fogNear = t.cave ? 30 : 75;
        const fogFar = t.cave ? 135 : 240;
        scene.fog = new THREE.Fog(t.skyColor, fogNear, fogFar);

        // Lighting adaptation
        if (t.cave) {
            hemiLight.intensity = 0.35;
            ambientLight.intensity = 0.2;
            sunLight.intensity = 0.35;
            sunLight.color.set('#a5b4fc');
        } else if (levelConfig.key === 'moon') {
            hemiLight.intensity = 0.42;
            ambientLight.intensity = 0.18;
            sunLight.intensity = 0.72;
            sunLight.color.set('#e0f2fe');
        } else if (levelConfig.key === 'stadium') {
            hemiLight.intensity = 0.75;
            ambientLight.intensity = 0.3;
            sunLight.intensity = 1.15;
            sunLight.color.set('#ffffff');
        } else if (levelConfig.key === 'paris') {
            hemiLight.intensity = 0.72;
            ambientLight.intensity = 0.26;
            sunLight.intensity = 1.1;
            sunLight.color.set('#ffd59e');
        } else if (levelConfig.key === 'volcano') {
            hemiLight.intensity = 0.65;
            ambientLight.intensity = 0.28;
            sunLight.intensity = 1.15;
            sunLight.color.set('#fb923c');
        } else if (levelConfig.key === 'rainbow') {
            hemiLight.intensity = 0.88;
            ambientLight.intensity = 0.35;
            sunLight.intensity = 1.15;
            sunLight.color.set('#fef9c3');
        } else {
            hemiLight.intensity = 0.76;
            ambientLight.intensity = 0.25;
            sunLight.intensity = 1.05;
            sunLight.color.set('#fffbe6');
        }

        // Sky props
        sunMesh.visible = !!(t.sun && t.sun.active);
        if (t.sun && t.sun.active) {
            sunMesh.material.color.set(t.sun.color || '#FFD700');
        }
        moonEarthMesh.visible = (levelConfig.key === 'moon');
        starPoints.visible = (levelConfig.key === 'moon' || levelConfig.key === 'stadium' || levelConfig.key === 'rainbow');

        const clouds = skyGroup.getObjectByName('clouds');
        if (clouds) {
            clouds.visible = !t.cave && levelConfig.key !== 'moon';
        }

        setupWeather(levelConfig.key);
    }

    function setupWeather(themeKey) {
        if (weatherGroup) {
            scene.remove(weatherGroup);
            weatherGroup = null;
        }
        if (themeKey !== 'snow' && themeKey !== 'jungle' && themeKey !== 'volcano' && themeKey !== 'rainbow' && themeKey !== 'cave') return;

        const count = themeKey === 'snow' ? 240 : (themeKey === 'cave' ? 160 : (themeKey === 'volcano' || themeKey === 'rainbow' ? 220 : 280));
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
            positions[i * 3 + 0] = (Math.random() - 0.5) * (themeKey === 'cave' ? 22 : 48);
            positions[i * 3 + 1] = Math.random() * (themeKey === 'cave' ? 11 : 24);
            positions[i * 3 + 2] = (Math.random() - 0.2) * 75;
        }
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        const mat = new THREE.PointsMaterial({
            color: themeKey === 'snow' ? 0xffffff : (themeKey === 'cave' ? 0x38bdf8 : (themeKey === 'volcano' ? 0xf97316 : (themeKey === 'rainbow' ? 0xfef08a : 0xbae6fd))),
            size: themeKey === 'snow' ? 0.45 : (themeKey === 'cave' ? 0.36 : (themeKey === 'volcano' || themeKey === 'rainbow' ? 0.46 : 0.28)),
            transparent: true,
            opacity: themeKey === 'snow' ? 0.92 : (themeKey === 'cave' ? 0.85 : (themeKey === 'volcano' || themeKey === 'rainbow' ? 0.92 : 0.65))
        });

        weatherGroup = new THREE.Points(geo, mat);
        weatherGroup.userData = { type: themeKey };
        scene.add(weatherGroup);
    }

    function updateWeather(playerZ, dt, timeSec) {
        if (!weatherGroup) return;
        const wType = weatherGroup.userData.type;
        const isRain = wType === 'jungle';
        const isRising = (wType === 'volcano' || wType === 'rainbow' || wType === 'cave');
        // Rain intervals in jungle just like original!
        if (isRain) {
            const rainPhase = Math.sin(timeSec * 0.22);
            weatherGroup.visible = rainPhase > -0.15;
            if (!weatherGroup.visible) return;
        }
        weatherGroup.position.z = playerZ;
        const pos = weatherGroup.geometry.attributes.position;
        const fallSpeed = isRain ? 28 : (wType === 'cave' ? -0.9 : (isRising ? -3.8 : 5.5));
        const maxH = wType === 'cave' ? 11.5 : 24;
        for (let i = 0; i < pos.count; i++) {
            let y = pos.getY(i) - fallSpeed * dt;
            let x = pos.getX(i) + (isRain ? -3.0 : Math.sin(timeSec * 2.5 + i) * 1.8) * dt;
            if (isRising) {
                if (y > maxH) {
                    y = 0.5 + Math.random() * 2;
                    x = (Math.random() - 0.5) * (wType === 'cave' ? 22 : 48);
                }
            } else if (y < 0) {
                y = 22 + Math.random() * 4;
                x = (Math.random() - 0.5) * 44;
            }
            pos.setXYZ(i, x, y, pos.getZ(i));
        }
        pos.needsUpdate = true;
    }

    function updateWeatherPos(playerX, playerZ, dt, timeSec) {
        if (!weatherGroup) return;
        weatherGroup.position.x = playerX;
        updateWeather(playerZ, dt, timeSec);
    }

    function updateSkyFollow(playerZ, dt) {
        skyGroup.position.set(0, 0, playerZ);
        sunLight.position.set(28, 52, playerZ - 18);
        sunLight.target.position.set(0, 0, playerZ + 12);
        sunLight.target.updateMatrixWorld();
        if (moonEarthMesh.visible) {
            moonEarthMesh.rotation.y += dt * 0.08;
        }
    }

    function updateSkyFollowPos(playerX, playerZ, dt) {
        skyGroup.position.set(playerX, 0, playerZ);
        sunLight.position.set(playerX + 28, 52, playerZ - 18);
        sunLight.target.position.set(playerX, 0, playerZ + 12);
        sunLight.target.updateMatrixWorld();
        if (moonEarthMesh.visible) {
            moonEarthMesh.rotation.y += dt * 0.08;
        }
    }

    function render() {
        renderer.render(scene, camera);
    }

    return {
        init,
        applyTheme,
        updateSkyFollow,
        updateSkyFollowPos,
        updateWeather,
        updateWeatherPos,
        render,
        toonMaterial,
        addOutline,
        addEdgeInk,
        getRoadTexture,
        getCheckerTexture,
        getScene: () => scene,
        getCamera: () => camera,
        getRenderer: () => renderer
    };
})();
