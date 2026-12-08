// ============================================================================
// BOHNEN-BIKE 3D — 8 LEVEL WORLDS, DYNAMIC 3D ROAD & SCENERY
// ============================================================================

const Levels3D = (() => {
    const ROAD_WIDTH = 12.0;
    const HALF_ROAD = ROAD_WIDTH / 2;
    const LANES = [-3.6, 0, 3.6];
    const WORLD_SCALE = 0.085; // Converts 2D spawnDistance (e.g., 6000) -> 3D Z (~510m)

    const LEVEL_META = {
        1: {
            key: 'forest',
            name: 'Wald',
            music: 'Sprocket_Hill_Climb.mp3',
            theme: { skyColor: '#7dd3fc', groundColor: '#4ade80', surfaceColor: '#22c55e', sun: { active: true, color: '#FFD700' }, headlightOn: false },
            physics: { gravity: 32, jumpVelocity: 14.5, terrainType: 'flat', amp1: 0, freq1: 0, amp2: 0, freq2: 0, levelLength: 520 },
            fallbackObjects: [
                { id: 0, spawnDistance: 300, type: 'car', speed: 1.5, color: '#ef4444' },
                { id: 1, spawnDistance: 500, type: 'wasp', spawnY: 60, speed: 1.2 },
                { id: 2, spawnDistance: 800, type: 'car', speed: 2.0, color: '#2563eb' },
                { id: 3, spawnDistance: 1000, type: 'bird', spawnY: 40, speed: 1.5 },
                { id: 4, spawnDistance: 1200, type: 'round', width: 40, height: 25, color: '#64748b' },
                { id: 5, spawnDistance: 1600, type: 'car', speed: 1.8, color: '#16a34a' },
                { id: 6, spawnDistance: 1750, type: 'wasp', spawnY: 50, speed: 1.0 },
                { id: 7, spawnDistance: 2100, type: 'ramp', width: 40, height: 15, color: '#facc15' },
                { id: 8, spawnDistance: 2400, type: 'car', speed: 2.2, color: '#dc2626' },
                { id: 9, spawnDistance: 2550, type: 'bird', spawnY: 30, speed: 1.6 },
                { id: 10, spawnDistance: 3000, type: 'round', width: 60, height: 35, color: '#64748b' },
                { id: 11, spawnDistance: 3400, type: 'car', speed: 2.5, color: '#7c3aed' },
                { id: 12, spawnDistance: 3550, type: 'bird', spawnY: 25, speed: 1.4 },
                { id: 13, spawnDistance: 3900, type: 'block', width: 30, height: 20, color: '#b45309' },
                { id: 14, spawnDistance: 4300, type: 'car', speed: 2.0, color: '#0f766e' },
                { id: 15, spawnDistance: 4450, type: 'wasp', spawnY: 50, speed: 1.8 },
                { id: 16, spawnDistance: 4800, type: 'ramp', width: 70, height: 30, color: '#facc15' },
                { id: 17, spawnDistance: 5200, type: 'car', speed: 3.0, color: '#ea580c' },
                { id: 18, spawnDistance: 5350, type: 'bird', spawnY: 30, speed: 1.6 },
                { id: 19, spawnDistance: 5600, type: 'block', width: 30, height: 20, color: '#b45309' }
            ]
        },
        2: {
            key: 'snow',
            name: 'Schnee',
            music: 'Gravity_Pulls_the_Chain.mp3',
            theme: { skyColor: '#60a5fa', groundColor: '#f1f5f9', surfaceColor: '#ffffff', sun: { active: true, color: '#fff1f2' }, headlightOn: false },
            physics: { gravity: 32, jumpVelocity: 14.5, terrainType: 'wavy', amp1: 1.6, freq1: 0.032, amp2: 0.7, freq2: 0.075, levelLength: 520 },
            fallbackObjects: [
                { id: 0, spawnDistance: 400, type: 'snowcat', speed: 1.2 },
                { id: 1, spawnDistance: 700, type: 'ice_block', width: 50, height: 20, color: '#7dd3fc' },
                { id: 2, spawnDistance: 1000, type: 'bird', spawnY: 50, speed: 1.5 },
                { id: 3, spawnDistance: 1300, type: 'ramp', width: 60, height: 25, color: '#38bdf8' },
                { id: 4, spawnDistance: 1700, type: 'snowcat', speed: 1.8 },
                { id: 5, spawnDistance: 1900, type: 'bird', spawnY: 35, speed: 1.6 },
                { id: 6, spawnDistance: 2300, type: 'round', width: 50, height: 30, color: '#bae6fd' },
                { id: 7, spawnDistance: 2700, type: 'snowcat', speed: 2.0 },
                { id: 8, spawnDistance: 3000, type: 'ice_block', width: 40, height: 30, color: '#7dd3fc' },
                { id: 9, spawnDistance: 3300, type: 'bird', spawnY: 25, speed: 1.7 },
                { id: 10, spawnDistance: 3700, type: 'snowcat', speed: 1.5 },
                { id: 11, spawnDistance: 4100, type: 'ramp', width: 80, height: 35, color: '#38bdf8' },
                { id: 12, spawnDistance: 4400, type: 'ice_block', width: 60, height: 20, color: '#7dd3fc' },
                { id: 13, spawnDistance: 4700, type: 'snowcat', speed: 2.5 },
                { id: 14, spawnDistance: 4850, type: 'bird', spawnY: 45, speed: 1.4 },
                { id: 15, spawnDistance: 5200, type: 'round', width: 70, height: 40, color: '#bae6fd' },
                { id: 16, spawnDistance: 5600, type: 'snowcat', speed: 2.2 }
            ]
        },
        3: {
            key: 'moon',
            name: 'Mond',
            music: 'Blauer_Marmor.mp3',
            theme: { skyColor: '#050816', groundColor: '#4b5563', surfaceColor: '#9ca3af', sun: { active: false }, headlightOn: true },
            physics: { gravity: 15.5, jumpVelocity: 11.8, terrainType: 'wavy', amp1: 2.0, freq1: 0.025, amp2: 0.9, freq2: 0.06, levelLength: 620 },
            fallbackObjects: [
                { id: 0, spawnDistance: 400, type: 'rover', speed: 1.4 },
                { id: 1, spawnDistance: 800, type: 'meteorite', speed: 2.0 },
                { id: 2, spawnDistance: 1200, type: 'crater', width: 60, height: 20, color: '#64748b' },
                { id: 3, spawnDistance: 1600, type: 'rover', speed: 1.9 },
                { id: 4, spawnDistance: 1900, type: 'meteorite', speed: 2.5 },
                { id: 5, spawnDistance: 2300, type: 'ramp', width: 50, height: 25, color: '#facc15' },
                { id: 6, spawnDistance: 2700, type: 'rover', speed: 2.2 },
                { id: 7, spawnDistance: 3000, type: 'meteorite', speed: 3.0 },
                { id: 8, spawnDistance: 3300, type: 'crater', width: 80, height: 25, color: '#64748b' },
                { id: 9, spawnDistance: 3700, type: 'rover', speed: 1.5 },
                { id: 10, spawnDistance: 4000, type: 'meteorite', speed: 2.2 },
                { id: 11, spawnDistance: 4400, type: 'ramp', width: 70, height: 35, color: '#facc15' },
                { id: 12, spawnDistance: 4800, type: 'rover', speed: 2.8 },
                { id: 13, spawnDistance: 5100, type: 'meteorite', speed: 3.5 },
                { id: 14, spawnDistance: 5400, type: 'crater', width: 100, height: 30, color: '#64748b' },
                { id: 15, spawnDistance: 5700, type: 'rover', speed: 2.5 }
            ]
        },
        4: {
            key: 'jungle',
            name: 'Dschungel',
            music: 'Jungle_Theme.mp3',
            theme: { skyColor: '#34d399', groundColor: '#15803d', surfaceColor: '#166534', sun: { active: true, color: '#FFD700' }, headlightOn: false },
            physics: { gravity: 32, jumpVelocity: 14.5, terrainType: 'wavy', amp1: 1.2, freq1: 0.04, amp2: 0, freq2: 0, levelLength: 520 },
            fallbackObjects: [
                { id: 0, spawnDistance: 500, type: 'jeep', speed: 1.6 },
                { id: 1, spawnDistance: 800, type: 'monkey', speed: 1.2 },
                { id: 2, spawnDistance: 1100, type: 'liana_bridge', width: 150, height: 10 },
                { id: 3, spawnDistance: 1500, type: 'jeep', speed: 2.0 },
                { id: 4, spawnDistance: 1700, type: 'wasp', spawnY: 40, speed: 1.5 },
                { id: 5, spawnDistance: 2100, type: 'monkey', speed: 1.4 },
                { id: 6, spawnDistance: 2500, type: 'jeep', speed: 1.8 },
                { id: 7, spawnDistance: 2800, type: 'liana_bridge', width: 200, height: 15 },
                { id: 8, spawnDistance: 3300, type: 'monkey', speed: 1.6 },
                { id: 9, spawnDistance: 3600, type: 'jeep', speed: 2.5 },
                { id: 10, spawnDistance: 3800, type: 'wasp', spawnY: 60, speed: 1.8 },
                { id: 11, spawnDistance: 4200, type: 'liana_bridge', width: 120, height: 10 },
                { id: 12, spawnDistance: 4600, type: 'jeep', speed: 2.2 },
                { id: 13, spawnDistance: 4900, type: 'monkey', speed: 1.8 },
                { id: 14, spawnDistance: 5300, type: 'wasp', spawnY: 50, speed: 2.0 },
                { id: 15, spawnDistance: 5600, type: 'jeep', speed: 2.8 }
            ]
        },
        5: {
            key: 'cave',
            name: 'Höhle',
            music: 'Cold_Obsidian.mp3',
            theme: { skyColor: '#0d0d14', groundColor: '#0d0d14', surfaceColor: '#3f3f46', sun: { active: false }, headlightOn: true, cave: true },
            physics: { gravity: 32, jumpVelocity: 15.0, terrainType: 'wavy', amp1: 1.7, freq1: 0.045, amp2: 0.7, freq2: 0.08, levelLength: 620 },
            prefer3DObjects: true,
            fallbackObjects: [
                { id: 0, spawnDistance: 350, type: 'mud', width: 120, height: 5 },
                { id: 1, spawnDistance: 650, type: 'minecart', speed: 1.8 },
                { id: 2, spawnDistance: 950, type: 'bat', speed: 1.5 },
                { id: 3, spawnDistance: 1250, type: 'borer', speed: 1.4 },
                { id: 4, spawnDistance: 1550, type: 'falling_rock', speed: 2.5 },
                { id: 5, spawnDistance: 1900, type: 'mud', width: 160, height: 5 },
                { id: 6, spawnDistance: 2250, type: 'minecart', speed: 2.1 },
                { id: 7, spawnDistance: 2550, type: 'bat', speed: 1.8 },
                { id: 8, spawnDistance: 2900, type: 'falling_rock', speed: 3.0 },
                { id: 9, spawnDistance: 3180, type: 'ramp', width: 70, height: 28, color: '#38bdf8' },
                { id: 10, spawnDistance: 3320, type: 'chasm', width: 115 },
                { id: 11, spawnDistance: 3700, type: 'borer', speed: 2.0 },
                { id: 12, spawnDistance: 4000, type: 'bat', speed: 2.2 },
                { id: 13, spawnDistance: 4350, type: 'minecart', speed: 2.3 },
                { id: 14, spawnDistance: 4750, type: 'falling_rock', speed: 3.5 },
                { id: 15, spawnDistance: 5150, type: 'borer', speed: 1.9 },
                { id: 16, spawnDistance: 5480, type: 'ramp', width: 75, height: 30, color: '#c084fc' },
                { id: 17, spawnDistance: 5620, type: 'chasm', width: 110 },
                { id: 18, spawnDistance: 6000, type: 'bat', speed: 2.5 },
                { id: 19, spawnDistance: 6400, type: 'minecart', speed: 2.5 },
                { id: 20, spawnDistance: 6800, type: 'borer', speed: 2.5 },
                { id: 21, spawnDistance: 7100, type: 'mud', width: 150, height: 5 }
            ]
        },
        6: {
            key: 'paris',
            name: 'Paris',
            music: 'Gargoyle_Flight.mp3',
            theme: { skyColor: '#fb923c', groundColor: '#94a3b8', surfaceColor: '#cbd5e1', sun: { active: true, color: '#fef08a' }, headlightOn: false },
            physics: { gravity: 32, jumpVelocity: 14.5, terrainType: 'flat', amp1: 0, freq1: 0, amp2: 0, freq2: 0, levelLength: 600 },
            fallbackObjects: [
                { id: 0, spawnDistance: 300, type: 'taxi', speed: 1.5 },
                { id: 1, spawnDistance: 600, type: 'pigeon', spawnY: 60, speed: 1.2 },
                { id: 2, spawnDistance: 1000, type: 'cyclist', speed: 1.8 },
                { id: 3, spawnDistance: 1400, type: 'uber', speed: 2.2 },
                { id: 4, spawnDistance: 1800, type: 'escooter', speed: 2.0 },
                { id: 5, spawnDistance: 2200, type: 'pigeon', spawnY: 40, speed: 1.4 },
                { id: 6, spawnDistance: 2700, type: 'taxi', speed: 1.7 },
                { id: 7, spawnDistance: 3100, type: 'cyclist', speed: 1.5 },
                { id: 8, spawnDistance: 3500, type: 'pigeon', spawnY: 70, speed: 1.6 },
                { id: 9, spawnDistance: 4000, type: 'uber', speed: 2.5 },
                { id: 10, spawnDistance: 4400, type: 'escooter', speed: 2.2 },
                { id: 11, spawnDistance: 4800, type: 'taxi', speed: 2.0 },
                { id: 12, spawnDistance: 5300, type: 'pigeon', spawnY: 50, speed: 1.3 },
                { id: 13, spawnDistance: 5800, type: 'cyclist', speed: 2.5 },
                { id: 14, spawnDistance: 6200, type: 'uber', speed: 2.8 },
                { id: 15, spawnDistance: 6600, type: 'escooter', speed: 2.0 }
            ]
        },
        7: {
            key: 'beach',
            name: 'Strand',
            music: 'Snapping_at_the_Blue.mp3',
            theme: { skyColor: '#38bdf8', groundColor: '#fde68a', surfaceColor: '#fcd34d', sun: { active: true, color: '#FFD700' }, headlightOn: false },
            physics: { gravity: 32, jumpVelocity: 15.2, terrainType: 'wavy', amp1: 1.8, freq1: 0.025, amp2: 0.8, freq2: 0.055, levelLength: 660 },
            prefer3DObjects: true,
            fallbackObjects: [
                { id: 0, spawnDistance: 280, type: 'beach_ball', spawnY: 35, speed: 1.3 },
                { id: 1, spawnDistance: 460, type: 'beach_buggy', speed: 1.7, color: '#06b6d4' },
                { id: 2, spawnDistance: 720, type: 'ramp', width: 70, height: 28, color: '#f59e0b' },
                { id: 3, spawnDistance: 840, type: 'water', width: 250 },
                { id: 4, spawnDistance: 1120, type: 'crab', speed: 1.3 },
                { id: 5, spawnDistance: 1400, type: 'pelican', spawnY: 45, speed: 1.6 },
                { id: 6, spawnDistance: 1720, type: 'ice_cream_truck', speed: 1.9 },
                { id: 7, spawnDistance: 2050, type: 'beach_ball', spawnY: 40, speed: 1.5 },
                { id: 8, spawnDistance: 2350, type: 'ramp', width: 75, height: 32, color: '#f59e0b' },
                { id: 9, spawnDistance: 2480, type: 'water', width: 290 },
                { id: 10, spawnDistance: 2820, type: 'crab', speed: 1.5 },
                { id: 11, spawnDistance: 3120, type: 'beach_buggy', speed: 2.1, color: '#f472b6' },
                { id: 12, spawnDistance: 3450, type: 'pelican', spawnY: 55, speed: 1.8 },
                { id: 13, spawnDistance: 3800, type: 'beach_ball', spawnY: 30, speed: 1.6 },
                { id: 14, spawnDistance: 4100, type: 'ramp', width: 80, height: 32, color: '#f59e0b' },
                { id: 15, spawnDistance: 4230, type: 'water', width: 320 },
                { id: 16, spawnDistance: 4620, type: 'ice_cream_truck', speed: 2.2 },
                { id: 17, spawnDistance: 4950, type: 'crab', speed: 1.7 },
                { id: 18, spawnDistance: 5250, type: 'beach_ball', spawnY: 45, speed: 1.7 },
                { id: 19, spawnDistance: 5580, type: 'beach_buggy', speed: 2.4, color: '#22c55e' },
                { id: 20, spawnDistance: 5900, type: 'pelican', spawnY: 45, speed: 2.0 },
                { id: 21, spawnDistance: 6320, type: 'ramp', width: 80, height: 35, color: '#f59e0b' },
                { id: 22, spawnDistance: 6460, type: 'water', width: 340 },
                { id: 23, spawnDistance: 6950, type: 'crab', speed: 1.8 },
                { id: 24, spawnDistance: 7300, type: 'ice_cream_truck', speed: 2.4 }
            ]
        },
        8: {
            key: 'stadium',
            name: 'Stadion',
            music: 'Wucht_in_der_Mitte.mp3',
            theme: { skyColor: '#1e3a8a', groundColor: '#16a34a', surfaceColor: '#22c55e', sun: { active: true, color: '#ffffff' }, headlightOn: false },
            physics: { gravity: 32, jumpVelocity: 14.5, terrainType: 'flat', amp1: 0, freq1: 0, amp2: 0, freq2: 0, levelLength: 650 },
            fallbackObjects: [
                { id: 0, spawnDistance: 300, type: 'striker', speed: 1.2 },
                { id: 1, spawnDistance: 450, type: 'soccer_ball', speed: 0.8 },
                { id: 2, spawnDistance: 650, type: 'soccer_ball', speed: 0.5 },
                { id: 3, spawnDistance: 800, type: 'soccer_goal' },
                { id: 4, spawnDistance: 1050, type: 'goalkeeper', speed: 0 },
                { id: 5, spawnDistance: 1200, type: 'soccer_ball', speed: 1.2 },
                { id: 6, spawnDistance: 1700, type: 'striker', speed: 1.4 },
                { id: 7, spawnDistance: 2100, type: 'soccer_ball', speed: 0.8 },
                { id: 8, spawnDistance: 2400, type: 'soccer_goal' },
                { id: 9, spawnDistance: 2800, type: 'soccer_ball', speed: 1.1 },
                { id: 10, spawnDistance: 3200, type: 'striker', speed: 1.5 },
                { id: 11, spawnDistance: 3700, type: 'soccer_goal' },
                { id: 12, spawnDistance: 3900, type: 'goalkeeper', speed: 0 },
                { id: 13, spawnDistance: 4300, type: 'soccer_ball', speed: 1.0 },
                { id: 14, spawnDistance: 5000, type: 'soccer_goal' },
                { id: 15, spawnDistance: 5300, type: 'striker', speed: 1.6 },
                { id: 16, spawnDistance: 6200, type: 'soccer_ball', speed: 1.2 },
                { id: 17, spawnDistance: 6800, type: 'soccer_ball', speed: 1.5 },
                { id: 18, spawnDistance: 7100, type: 'soccer_goal' }
            ]
        },
        9: {
            key: 'volcano',
            name: 'Vulkan',
            music: 'Magma_Wheelie_Rush.mp3',
            fallbackMusic: 'Overtime_Rush.mp3',
            theme: { skyColor: '#450a0a', groundColor: '#1c1917', surfaceColor: '#292524', sun: { active: true, color: '#f97316' }, headlightOn: false },
            physics: { gravity: 31, jumpVelocity: 15.6, terrainType: 'wavy', amp1: 1.9, freq1: 0.028, amp2: 0.85, freq2: 0.065, levelLength: 640 },
            fallbackObjects: [
                { id: 0, spawnDistance: 320, type: 'monster_truck', speed: 1.6, color: '#ef4444' },
                { id: 1, spawnDistance: 620, type: 'ramp', width: 70, height: 30, color: '#facc15' },
                { id: 2, spawnDistance: 720, type: 'chasm', width: 110 },
                { id: 3, spawnDistance: 1050, type: 'phoenix', spawnY: 55, speed: 1.5 },
                { id: 4, spawnDistance: 1350, type: 'fireball', speed: 2.2 },
                { id: 5, spawnDistance: 1700, type: 'monster_truck', speed: 2.0, color: '#f97316' },
                { id: 6, spawnDistance: 2050, type: 'round', width: 55, height: 35, color: '#292524' },
                { id: 7, spawnDistance: 2400, type: 'ramp', width: 80, height: 35, color: '#facc15' },
                { id: 8, spawnDistance: 2520, type: 'chasm', width: 130 },
                { id: 9, spawnDistance: 2850, type: 'phoenix', spawnY: 45, speed: 1.8 },
                { id: 10, spawnDistance: 3200, type: 'monster_truck', speed: 2.3, color: '#dc2626' },
                { id: 11, spawnDistance: 3500, type: 'fireball', speed: 2.6 },
                { id: 12, spawnDistance: 3850, type: 'ramp', width: 75, height: 32, color: '#facc15' },
                { id: 13, spawnDistance: 4200, type: 'monster_truck', speed: 2.4, color: '#eab308' },
                { id: 14, spawnDistance: 4550, type: 'fireball', speed: 2.8 },
                { id: 15, spawnDistance: 4900, type: 'phoenix', spawnY: 60, speed: 1.9 },
                { id: 16, spawnDistance: 5250, type: 'ramp', width: 85, height: 38, color: '#facc15' },
                { id: 17, spawnDistance: 5380, type: 'chasm', width: 140 },
                { id: 18, spawnDistance: 5800, type: 'monster_truck', speed: 2.7, color: '#ef4444' },
                { id: 19, spawnDistance: 6200, type: 'fireball', speed: 3.0 },
                { id: 20, spawnDistance: 6650, type: 'monster_truck', speed: 2.8, color: '#f97316' },
                { id: 21, spawnDistance: 7050, type: 'phoenix', spawnY: 40, speed: 2.0 }
            ]
        },
        10: {
            key: 'rainbow',
            name: 'Regenbogen',
            music: 'Rainbow_Cloud_Rush.mp3',
            fallbackMusic: 'Overtime_Rush.mp3',
            theme: { skyColor: '#1e1b4b', groundColor: '#312e81', surfaceColor: '#facc15', sun: { active: true, color: '#fef08a' }, headlightOn: false },
            physics: { gravity: 25, jumpVelocity: 15.8, terrainType: 'wavy', amp1: 2.2, freq1: 0.022, amp2: 0.95, freq2: 0.052, levelLength: 640 },
            fallbackObjects: [
                { id: 0, spawnDistance: 300, type: 'star_ring' },
                { id: 1, spawnDistance: 550, type: 'ufo', speed: 1.8, color: '#38bdf8' },
                { id: 2, spawnDistance: 850, type: 'shooting_star', spawnY: 55, speed: 1.6 },
                { id: 3, spawnDistance: 1150, type: 'ramp', width: 75, height: 34, color: '#f472b6' },
                { id: 4, spawnDistance: 1320, type: 'star_ring' },
                { id: 5, spawnDistance: 1650, type: 'ufo', speed: 2.2, color: '#a855f7' },
                { id: 6, spawnDistance: 1950, type: 'shooting_star', spawnY: 45, speed: 1.8 },
                { id: 7, spawnDistance: 2250, type: 'ramp', width: 80, height: 35, color: '#38bdf8' },
                { id: 8, spawnDistance: 2380, type: 'chasm', width: 120 },
                { id: 9, spawnDistance: 2700, type: 'ufo', speed: 2.5, color: '#22c55e' },
                { id: 10, spawnDistance: 3000, type: 'star_ring' },
                { id: 11, spawnDistance: 3300, type: 'shooting_star', spawnY: 60, speed: 2.0 },
                { id: 12, spawnDistance: 3650, type: 'ufo', speed: 2.4, color: '#facc15' },
                { id: 13, spawnDistance: 4000, type: 'ramp', width: 85, height: 38, color: '#f472b6' },
                { id: 14, spawnDistance: 4180, type: 'star_ring' },
                { id: 15, spawnDistance: 4500, type: 'shooting_star', spawnY: 40, speed: 2.1 },
                { id: 16, spawnDistance: 4850, type: 'ufo', speed: 2.7, color: '#38bdf8' },
                { id: 17, spawnDistance: 5200, type: 'ramp', width: 85, height: 38, color: '#22c55e' },
                { id: 18, spawnDistance: 5340, type: 'chasm', width: 135 },
                { id: 19, spawnDistance: 5700, type: 'star_ring' },
                { id: 20, spawnDistance: 6050, type: 'ufo', speed: 2.9, color: '#f472b6' },
                { id: 21, spawnDistance: 6450, type: 'shooting_star', spawnY: 55, speed: 2.3 },
                { id: 22, spawnDistance: 6900, type: 'star_ring' }
            ]
        }
    };

    let activeConfig = LEVEL_META[1];
    let worldGroup = null;
    let roadMesh = null;
    let groundMesh = null;
    let oceanMesh = null;
    let sceneryItems = [];
    let stadiumFans = [];
    let eiffelRef = null;
    let finishArch = null;

    const ROAD_LEN = 230;
    const ROAD_SEGS = 90;

    function getTerrainHeight(z) {
        const p = activeConfig.physics;
        if (p.terrainType !== 'wavy') return 0;
        return (
            Math.sin(z * p.freq1) * p.amp1 +
            Math.cos(z * p.freq2) * p.amp2
        );
    }

    function getTerrainSlope(z) {
        const eps = 0.5;
        return (getTerrainHeight(z + eps) - getTerrainHeight(z - eps)) / (2 * eps);
    }

    async function loadLevel(levelNum) {
        const clamped = Math.max(1, Math.min(10, levelNum));
        const meta = JSON.parse(JSON.stringify(LEVEL_META[clamped]));

        // Try loading live JSON files from repo (works on HTTP server), fallback cleanly if file://
        let objects = meta.fallbackObjects;
        try {
            const [resLvl, resDes] = await Promise.all([
                fetch(`level${clamped}.json`),
                fetch(`design_level_${clamped}.json`)
            ]);
            if (resLvl.ok && !meta.prefer3DObjects) {
                const parsed = await resLvl.json();
                if (Array.isArray(parsed) && parsed.length > 0) objects = parsed;
            }
            if (resDes.ok) {
                const des = await resDes.json();
                if (des.theme && des.theme.music) meta.music = des.theme.music;
                if (des.physics && des.physics.levelDistance) {
                    meta.physics.levelLength = Math.round(des.physics.levelDistance * WORLD_SCALE);
                }
            }
        } catch (e) {
            // Running directly via file:// — built-in fallback data matches the JSONs!
        }

        // Double the length of every 3D level and populate the 2nd half with a spicier remix wave!
        const baseLength = meta.physics.levelLength;
        const baseDist2D = Math.round(baseLength / WORLD_SCALE);
        meta.physics.levelLength = baseLength * 2;

        const maxId = objects.reduce((m, o) => Math.max(m, o.id || 0), 0);
        const secondHalf = objects.map((obj, idx) => {
            const copy = Object.assign({}, obj);
            copy.id = maxId + 1 + idx;
            copy.spawnDistance = (obj.spawnDistance || 0) + baseDist2D;
            if (typeof copy.speed === 'number') {
                copy.speed = +(copy.speed * 1.18).toFixed(2);
            }
            return copy;
        });
        objects = objects.concat(secondHalf);

        activeConfig = meta;
        Engine3D.applyTheme(activeConfig);
        buildWorldGeometry();
        return { config: activeConfig, objects };
    }

    function buildWorldGeometry() {
        const scene = Engine3D.getScene();
        if (worldGroup) {
            scene.remove(worldGroup);
        }
        worldGroup = new THREE.Group();
        sceneryItems = [];
        stadiumFans = [];
        eiffelRef = null;
        oceanMesh = null;

        // 1) Dynamic wavy road ribbon
        const roadGeo = new THREE.PlaneGeometry(ROAD_WIDTH, ROAD_LEN, 1, ROAD_SEGS);
        roadGeo.rotateX(-Math.PI / 2);
        const roadTex = Engine3D.getRoadTexture(
            activeConfig.key,
            activeConfig.theme.surfaceColor,
            activeConfig.theme.groundColor
        );
        const roadMat = Engine3D.toonMaterial('#ffffff', { map: roadTex });
        roadMesh = new THREE.Mesh(roadGeo, roadMat);
        roadMesh.receiveShadow = true;
        worldGroup.add(roadMesh);

        // 2) Wide outer ground plane flanking the road (hidden in Level 10 Rainbow Road so it FLOATS in the sky!)
        const groundGeo = new THREE.PlaneGeometry(240, ROAD_LEN, 8, ROAD_SEGS);
        groundGeo.rotateX(-Math.PI / 2);
        const groundMat = Engine3D.toonMaterial(activeConfig.theme.groundColor);
        groundMesh = new THREE.Mesh(groundGeo, groundMat);
        groundMesh.position.y = -0.18;
        groundMesh.receiveShadow = true;
        groundMesh.visible = (activeConfig.key !== 'rainbow');
        worldGroup.add(groundMesh);

        // 3) Turquoise Ocean along screen-RIGHT (-X) in Level 7 (Beach) OR Bubbling Molten Lava Sea in Level 9 (Volcano)!
        if (activeConfig.key === 'beach') {
            const oceanGeo = new THREE.PlaneGeometry(120, ROAD_LEN, 2, 10);
            oceanGeo.rotateX(-Math.PI / 2);
            const oceanMat = Engine3D.toonMaterial('#06b6d4', { transparent: true, opacity: 0.88 });
            oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
            oceanMesh.position.set(-70, -0.35, 0);
            worldGroup.add(oceanMesh);
        } else if (activeConfig.key === 'volcano') {
            const lavaGeo = new THREE.PlaneGeometry(240, ROAD_LEN, 2, 10);
            lavaGeo.rotateX(-Math.PI / 2);
            const lavaMat = Engine3D.toonMaterial('#ea580c', { emissive: 0xdc2626, emissiveIntensity: 0.72 });
            oceanMesh = new THREE.Mesh(lavaGeo, lavaMat);
            oceanMesh.position.set(0, -3.5, 0);
            worldGroup.add(oceanMesh);
        }

        // 4) Scenery props along both sides of the road (recycled smoothly!)
        const key = activeConfig.key;
        if (key === 'cave') {
            for (let i = 0; i < 14; i++) {
                const arch = Models3D.createCaveArch();
                arch.userData.side = 0;
                arch.userData.xOffset = 0;
                arch.userData.zPos = -10 + i * 16;
                worldGroup.add(arch);
                sceneryItems.push(arch);
            }
        } else if (key === 'rainbow') {
            // Giant 3D Rainbow Arches overhead + Floating Cloud Islands beside & below the Rainbow Road!
            for (let i = 0; i < 6; i++) {
                const arch = Models3D.createRainbowArch();
                arch.userData.side = 0;
                arch.userData.xOffset = 0;
                arch.userData.zPos = 10 + i * 36;
                worldGroup.add(arch);
                sceneryItems.push(arch);
            }
            for (let i = 0; i < 24; i++) {
                const side = (i % 2 === 0) ? -1 : 1;
                const island = Models3D.createCloudIsland();
                island.userData.side = side;
                island.userData.xOffset = side * (HALF_ROAD + 7 + Math.random() * 20);
                island.userData.yOffset = -3.5 + Math.random() * 9.5;
                island.userData.zPos = -10 + i * 9.2;
                worldGroup.add(island);
                sceneryItems.push(island);
            }
        } else if (key === 'stadium') {
            for (let i = 0; i < 12; i++) {
                const zPos = -10 + i * 18;
                [-1, 1].forEach((side) => {
                    const stand = Models3D.createStadiumStand(side);
                    stand.userData.side = side;
                    stand.userData.xOffset = side * (HALF_ROAD + 1.5);
                    stand.userData.zPos = zPos;
                    worldGroup.add(stand);
                    sceneryItems.push(stand);
                    if (stand.userData.fans) {
                        stadiumFans.push(...stand.userData.fans);
                    }
                });
            }
        } else {
            // Iconic Eiffel Tower looming prominently over Paris, or Giant Erupting Volcano over Level 9!
            if (key === 'paris') {
                eiffelRef = Models3D.createEiffelTower();
                eiffelRef.scale.setScalar(1.32);
                eiffelRef.position.set(-4, 0, 130);
                worldGroup.add(eiffelRef);
            } else if (key === 'volcano') {
                eiffelRef = Models3D.createVolcano(true);
                eiffelRef.position.set(8, -2, 145);
                worldGroup.add(eiffelRef);
            } else if (key === 'beach') {
                // Iconic red-and-white coastal Lighthouse towering on the ocean horizon!
                eiffelRef = Models3D.createLighthouse();
                eiffelRef.position.set(-28, -0.5, 140);
                worldGroup.add(eiffelRef);
            } else if (key === 'jungle') {
                // High leafy Jungle Canopy Vine Arches overhead so the liana monkeys swing out of real treetops!
                for (let a = 0; a < 5; a++) {
                    const jArch = Models3D.createJungleArch();
                    jArch.userData.side = 0;
                    jArch.userData.xOffset = 0;
                    jArch.userData.zPos = 12 + a * 44;
                    worldGroup.add(jArch);
                    sceneryItems.push(jArch);
                }
            }

            const count = key === 'paris' ? 28 : 34;
            for (let i = 0; i < count; i++) {
                const side = (i % 2 === 0) ? -1 : 1;
                let prop;
                let distFromEdge = 4 + Math.random() * 14;

                if (key === 'forest') {
                    const r = Math.random();
                    if (r < 0.62) prop = Models3D.createTree('forest');
                    else if (r < 0.82) { prop = Models3D.createBuilding(false); distFromEdge = 9 + Math.random() * 10; }
                    else { prop = Models3D.createMountain('#64748b', false); distFromEdge = 28 + Math.random() * 20; }
                } else if (key === 'snow') {
                    if (Math.random() < 0.58) prop = Models3D.createTree('snow');
                    else { prop = Models3D.createMountain('#94a3b8', true); distFromEdge = 24 + Math.random() * 22; }
                } else if (key === 'moon') {
                    prop = Models3D.createMountain('#4b5563', false);
                    prop.scale.setScalar(0.55 + Math.random() * 0.6);
                    distFromEdge = 12 + Math.random() * 28;
                } else if (key === 'jungle') {
                    const r = Math.random();
                    if (r < 0.52) {
                        prop = Models3D.createTree('jungle');
                        distFromEdge = 3.5 + Math.random() * 14;
                    } else if (r < 0.86) {
                        prop = Models3D.createTree('palm');
                        distFromEdge = 3.0 + Math.random() * 12;
                    } else {
                        prop = Models3D.createMountain('#15803d', false);
                        distFromEdge = 24 + Math.random() * 16;
                    }
                } else if (key === 'paris') {
                    if (Math.random() < 0.72) {
                        prop = Models3D.createBuilding(true);
                        distFromEdge = 7.5 + Math.random() * 5;
                    } else {
                        prop = Models3D.createTree('forest');
                        distFromEdge = 3.2 + Math.random() * 1.5;
                    }
                } else if (key === 'beach') {
                    // Rich vibrant Beach Party scenery: Palms, Umbrellas, Sandcastles, Lifeguard Towers & Sailboats on the ocean!
                    if (side === -1 && Math.random() < 0.42) {
                        // Ocean is on screen-RIGHT (-X) -> bobbing white sailboats out on the turquoise sea!
                        prop = Models3D.createSailboat();
                        distFromEdge = 16 + Math.random() * 24;
                    } else {
                        const r = Math.random();
                        if (r < 0.36) {
                            prop = Models3D.createTree('palm');
                            distFromEdge = 3.2 + Math.random() * 14;
                        } else if (r < 0.64) {
                            prop = Models3D.createBeachUmbrella();
                            distFromEdge = 3.0 + Math.random() * 11;
                        } else if (r < 0.84) {
                            prop = Models3D.createSandcastle();
                            distFromEdge = 3.2 + Math.random() * 8;
                        } else {
                            prop = Models3D.createLifeguardTower();
                            distFromEdge = 6.5 + Math.random() * 9;
                        }
                    }
                } else if (key === 'volcano') {
                    if (Math.random() < 0.34) {
                        prop = Models3D.createVolcano(false);
                        distFromEdge = 24 + Math.random() * 24;
                    } else {
                        prop = Models3D.createVolcanoRock();
                        distFromEdge = 3.5 + Math.random() * 11;
                    }
                }

                if (prop) {
                    prop.userData.side = side;
                    prop.userData.xOffset = side * (HALF_ROAD + distFromEdge);
                    prop.userData.zPos = -15 + i * (215 / count);
                    worldGroup.add(prop);
                    sceneryItems.push(prop);
                }
            }
        }

        // 5) Finish Line Arch at level end
        finishArch = Models3D.createFinishArch();
        const fz = activeConfig.physics.levelLength;
        finishArch.position.set(0, getTerrainHeight(fz), fz);
        worldGroup.add(finishArch);

        scene.add(worldGroup);
        updateWorldFollow(0, 0);
    }

    function updateWorldFollow(playerZ, timeSec) {
        if (!roadMesh) return;

        // Center road & ground strip ahead of player
        const centerZ = playerZ + ROAD_LEN * 0.36;
        roadMesh.position.z = centerZ;
        groundMesh.position.z = centerZ;
        if (oceanMesh) {
            oceanMesh.position.z = centerZ;
            const baseSeaY = activeConfig.key === 'volcano' ? -3.5 : -0.38;
            oceanMesh.position.y = baseSeaY + Math.sin(timeSec * 2.4) * 0.16;
        }

        // Scroll road UV cleanly in sync with playerZ!
        const tex = roadMesh.material.map;
        if (tex) {
            const tileLen = ROAD_LEN / 18;
            tex.offset.y = -(centerZ / tileLen);
        }

        // Deform road & ground ribbon vertices for wavy terrain
        const isWavy = activeConfig.physics.terrainType === 'wavy';
        const rPos = roadMesh.geometry.attributes.position;
        for (let i = 0; i < rPos.count; i++) {
            const worldZ = centerZ + rPos.getZ(i);
            rPos.setY(i, isWavy ? getTerrainHeight(worldZ) : 0);
        }
        rPos.needsUpdate = true;

        const gPos = groundMesh.geometry.attributes.position;
        for (let i = 0; i < gPos.count; i++) {
            const worldZ = centerZ + gPos.getZ(i);
            const lx = gPos.getX(i);
            let h = isWavy ? getTerrainHeight(worldZ) : 0;
            // Slight rolling banks outside road
            if (Math.abs(lx) > HALF_ROAD + 2) {
                h += Math.sin(lx * 0.08 + worldZ * 0.03) * 0.9;
            }
            gPos.setY(i, h);
        }
        gPos.needsUpdate = true;

        // Recycle scenery props seamlessly ahead of the player
        const recycleBehind = playerZ - 26;
        const recycleSpan = 216;
        for (let i = 0; i < sceneryItems.length; i++) {
            const item = sceneryItems[i];
            while (item.userData.zPos < recycleBehind) {
                item.userData.zPos += recycleSpan;
            }
            while (item.userData.zPos > recycleBehind + recycleSpan) {
                item.userData.zPos -= recycleSpan;
            }
            const wz = item.userData.zPos;
            item.position.set(
                item.userData.xOffset,
                getTerrainHeight(wz) - 0.1 + (item.userData.yOffset || 0),
                wz
            );
        }

        // Keep Eiffel Tower looming in the golden horizon in Paris!
        if (eiffelRef) {
            eiffelRef.position.z = playerZ + 130;
        }

        // Mexican Wave cheering fans in Level 8 Stadium!
        if (stadiumFans.length > 0) {
            for (let i = 0; i < stadiumFans.length; i++) {
                const f = stadiumFans[i];
                const wave = Math.max(0, Math.sin(timeSec * 5.2 - f.userData.phase));
                f.position.y = f.userData.baseY + wave * 0.65;
            }
        }
    }

    return {
        ROAD_WIDTH,
        HALF_ROAD,
        LANES,
        WORLD_SCALE,
        LEVEL_META,
        loadLevel,
        getTerrainHeight,
        getTerrainSlope,
        updateWorldFollow,
        getActiveConfig: () => activeConfig
    };
})();
