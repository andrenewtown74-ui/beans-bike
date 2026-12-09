function getTerrainY(worldX) {
    if (!designData || !designData.physics) return 185;
    const config = designData.physics;
    
    if (config.terrainType === 'flat') {
        return config.baseGroundY !== undefined ? config.baseGroundY : 185;
    } else if (config.terrainType === 'wavy') {
        let amp1 = config.amplitude1 !== undefined ? config.amplitude1 : 20;
        let freq1 = config.frequency1 !== undefined ? config.frequency1 : 0.003;
        let amp2 = config.amplitude2 !== undefined ? config.amplitude2 : 10;
        let freq2 = config.frequency2 !== undefined ? config.frequency2 : 0.007;
        let base = config.baseGroundY !== undefined ? config.baseGroundY : 165;
        
        let wave1 = Math.sin(worldX * freq1) * amp1; 
        let wave2 = Math.cos(worldX * freq2) * amp2; 
        return base - wave1 - wave2; 
    }
    return 185;
}

function getHorizonY() {
    if (designData && designData.physics && designData.physics.horizonY !== undefined) {
        return designData.physics.horizonY;
    }
    return 185;
}

function getObstacleSurface(x, obs) {
    if (x < obs.x || x > obs.x + obs.width) return null;
    
    if (obs.type === 'block' || obs.type === 'ice_block') return obs.baseY; 
    
    if (obs.type === 'ramp') {
        let progress = (x - obs.x) / obs.width;
        let tY = getTerrainY(worldDistance + x);
        return tY - (progress * obs.height);
    }
    if (obs.type === 'round') {
        let radius = obs.width / 2;
        let cx = obs.x + radius;
        let dx = x - cx;
        let dy = obs.height * Math.sqrt(Math.max(0, 1 - (dx * dx) / (radius * radius)));
        let tY = getTerrainY(worldDistance + x);
        return tY - dy;
    }
    if (obs.type === 'hill') {
        let progress = (x - obs.x) / obs.width;
        let dy = Math.sin(progress * Math.PI) * obs.height;
        let tY = getTerrainY(worldDistance + x);
        return tY - dy;
    }
    if (obs.type === 'crater') {
        let progress = (x - obs.x) / obs.width;
        let dy = Math.sin(progress * Math.PI) * obs.height;
        let tY = getTerrainY(worldDistance + x);
        return tY + dy; 
    }
    if (obs.type === 'water') {
        let progress = (x - obs.x) / obs.width;
        let tY = getTerrainY(worldDistance + x);
        let dip = Math.sin(progress * Math.PI) * 60; 
        return tY + dip; 
    }
    if (obs.type === 'liana_bridge') {
        let progress = (x - obs.x) / obs.width;
        if (progress < 0.05 || progress > 0.95) return 1000;
        let tY = getTerrainY(worldDistance + x);
        return tY + Math.sin(progress * Math.PI) * obs.height;
    }
    if (obs.type === 'chasm' || obs.type === 'lava') {
        return 1000; 
    }
    if (obs.type === 'mud' || obs.type === 'poop_splat') {
        return getTerrainY(worldDistance + x); 
    }
    return null;
}

function updateWheel(wheel, timeScale) {
    wheel.vy += player.gravity * timeScale;
    wheel.y += wheel.vy * timeScale;

    let currentSurface = getTerrainY(worldDistance + wheel.x);
    wheel.isHittingWall = false;
    wheel.onUphillLiana = false;
    wheel.inWater = false;
    let waterSurfaceY = currentSurface;
    let onRamp = false;
    let onLaunchRamp = false;
    let overChasm = false;

    for (let obs of obstacles) {
        let surface = getObstacleSurface(wheel.x, obs);
        if (surface !== null) {
            if (obs.type === 'chasm' || obs.type === 'lava') {
                overChasm = true;
                currentSurface = surface;
            } else if (obs.type === 'water') {
                wheel.inWater = true;
                waterSurfaceY = getTerrainY(worldDistance + wheel.x); 
                currentSurface = surface;
            } else if (obs.type === 'crater' || obs.type === 'mud' || obs.type === 'poop_splat') {
                currentSurface = surface;
            } else if (obs.type === 'liana_bridge') {
                overChasm = true; 
                currentSurface = surface;
                let progress = (wheel.x - obs.x) / obs.width;
                if (progress > 0.5 && progress < 0.95) wheel.onUphillLiana = true;
            } else if ((obs.type === 'block' || obs.type === 'ice_block') && wheel.x < obs.x + 5 && wheel.y > obs.y) {
                wheel.isHittingWall = true;
            } else if (obs.type === 'round' && wheel.x < obs.x + 8 && wheel.y > obs.y + (obs.height * 0.4)) {
                wheel.isHittingWall = true;
            } else if (surface < currentSurface) {
                currentSurface = surface;
                if (obs.type === 'ramp') { onRamp = true; onLaunchRamp = true; }
                else if (obs.type === 'round' || obs.type === 'hill') onRamp = true;
            }
        }
    }

    if (wheel.isHittingWall) {
        wheel.x -= gameSpeed * timeScale; 
        player.targetBikeX -= gameSpeed * timeScale;
    } else if (!isLevelComplete || (isLevelComplete && !bikeStopped)) {
        wheel.x += (wheel.defaultX - wheel.x) * (0.1 * timeScale);
    }

    if (!wheel.isJumping && !overChasm && wheel.y < currentSurface && wheel.y > currentSurface - 20) {
        wheel.y = currentSurface;
        wheel.vy = 0;
    }

    if (wheel.y >= currentSurface && !overChasm) {
        wheel.y = currentSurface;
        wheel.onSurface = true; 
        if (onLaunchRamp && !wheel.isHittingWall) {
            wheel.vy = Math.min(-gameSpeed * 2.2, -7.2);
            gameSpeed = Math.min(gameSpeed + 0.12 * timeScale, 3.8);
            wheel.isJumping = true;
        } else if (onRamp && !wheel.isHittingWall) {
            wheel.vy = -gameSpeed * 1.5;
            wheel.isJumping = true;
        } else {
            if (wheel.vy > 2) wheel.vy = -wheel.vy * 0.3;
            else {
                wheel.vy = 0;
                wheel.isJumping = false;
            }
        }
    } else {
        wheel.onSurface = false; 
    }

    if (wheel.inWater && wheel.y > waterSurfaceY) {
        wheel.vy *= 0.85; 
        
        let isRear = (wheel === player.rearWheel);
        let isFront = (wheel === player.frontWheel);
        
        if (isRear && (keys.rearJump || (typeof touchRearJump !== 'undefined' && touchRearJump))) {
            wheel.vy -= 0.9 * timeScale;
        }
        if (isFront && (keys.frontJump || (typeof touchFrontJump !== 'undefined' && touchFrontJump))) {
            wheel.vy -= 0.9 * timeScale;
        }
        
        wheel.isJumping = false; 
    }
}

function handleFrameCollision(timeScale) {
    if (player.rearWheel.inWater || player.frontWheel.inWater) return;

    let isScraping = false;
    let maxPenetration = 0;

    for (let i = 0.1; i < 1.0; i += 0.1) {
        let px = player.rearWheel.x + (player.frontWheel.x - player.rearWheel.x) * i;
        let py = player.rearWheel.y + (player.frontWheel.y - player.rearWheel.y) * i;
        
        let ty = getTerrainY(worldDistance + px);
        let overChasm = false;
        for (let obs of obstacles) {
            if ((obs.type === 'chasm' || obs.type === 'lava' || obs.type === 'liana_bridge' || obs.type === 'water') && px >= obs.x && px <= obs.x + obs.width) overChasm = true;
            if (obs.type === 'crater' && px >= obs.x && px <= obs.x + obs.width) {
                let craterSur = getObstacleSurface(px, obs);
                if (craterSur !== null) ty = craterSur;
            }
        }
        if (!overChasm && py > ty) {
            let pen = py - ty;
            if (pen > maxPenetration) maxPenetration = pen;
        }

        for (let obs of obstacles) {
            if (obs.type === 'ramp' || obs.type === 'chasm' || obs.type === 'lava' || obs.type === 'water' || obs.type === 'mud' || obs.type === 'poop_splat') continue;
            if (px >= obs.x && px <= obs.x + obs.width) {
                let surfaceY = getObstacleSurface(px, obs);
                if (surfaceY !== null && py > surfaceY && surfaceY !== 1000) {
                    let pen = py - surfaceY;
                    if (pen > maxPenetration) maxPenetration = pen;
                }
            }
        }
    }

    if (maxPenetration > 0) {
        player.rearWheel.y -= maxPenetration;
        player.frontWheel.y -= maxPenetration;
        if (player.rearWheel.vy > 0) player.rearWheel.vy *= 0.5;
        if (player.frontWheel.vy > 0) player.frontWheel.vy *= 0.5;
        if (maxPenetration > 3.0) {
            isScraping = true;
        }
        player.rearWheel.onSurface = true;
        player.frontWheel.onSurface = true;
    }

    if (isScraping && !isLevelComplete) {
        player.targetBikeX -= (gameSpeed * 1.2) * timeScale;
    }
}

function startCrash(type) {
    if (window.isInvincible && type !== 'fall') return; 

    if (isCrashing) return;
    isCrashing = true;
    crashType = type;
    lives--; 
    
    if (type === 'flip') {
        if (typeof playHit === 'function') playHit();
        crashAngle = Math.atan2(player.frontWheel.y - player.rearWheel.y, player.frontWheel.x - player.rearWheel.x);
        if (crashAngle < 0) crashAngle += Math.PI * 2;
        crashBikeLength = Math.hypot(player.frontWheel.x - player.rearWheel.x, player.frontWheel.y - player.rearWheel.y);
    } else if (type === 'tear') {
        if (typeof playTear === 'function') playTear();
        bikeParts = {
            rear: { x: player.rearWheel.x, y: player.rearWheel.y, vx: -4, vy: -4, rot: 0, rotV: -0.2 },
            front: { x: player.frontWheel.x, y: player.frontWheel.y, vx: gameSpeed * 2, vy: -6, rot: 0, rotV: 0.3 }
        };
    } else if (type === 'fall') {
        if (typeof playTear === 'function') playTear();
    }
    
    const cx = (player.rearWheel.x + player.frontWheel.x) / 2;
    const cy = (player.rearWheel.y + player.frontWheel.y) / 2;
    beanCrash.x = cx;
    beanCrash.y = cy - 20;
    beanCrash.vx = gameSpeed * 2.5; 
    beanCrash.vy = -5; 
    beanCrash.rotation = 0;
    beanCrash.isSplat = false;
}

function updateCrashAnimation(timeScale) {
    if (crashType === 'flip') {
        let targetAngle = Math.PI; 
        if (crashAngle < targetAngle) {
            crashAngle += 0.08 * timeScale;
            if (crashAngle > targetAngle) crashAngle = targetAngle;
        }
        let tY = getTerrainY(worldDistance + player.frontWheel.x);
        if (player.frontWheel.y < tY) {
            player.frontWheel.y += player.gravity * timeScale;
        }
        player.rearWheel.x = player.frontWheel.x - Math.cos(crashAngle) * crashBikeLength;
        player.rearWheel.y = player.frontWheel.y - Math.sin(crashAngle) * crashBikeLength;
    } else if (crashType === 'tear') {
        ['rear', 'front'].forEach(function(part) {
            let p = bikeParts[part];
            p.vy += player.gravity * timeScale;
            p.x += p.vx * timeScale;
            p.y += p.vy * timeScale;
            p.rot += p.rotV * timeScale;
            
            let tY = getTerrainY(worldDistance + p.x);
            if (p.y > tY + 5) {
                p.y = tY + 5;
                p.vy = -p.vy * 0.4;
                p.vx *= 0.8;
            }
        });
    }

    if (!beanCrash.isSplat) {
        beanCrash.vy += player.gravity * timeScale;
        beanCrash.x += beanCrash.vx * timeScale;
        beanCrash.y += beanCrash.vy * timeScale;
        beanCrash.rotation += 0.2 * timeScale;

        let tY = getTerrainY(worldDistance + beanCrash.x);
        if (beanCrash.y >= tY + 5) {
            beanCrash.y = tY + 5;
            beanCrash.isSplat = true;
            if (!hasPlayedSplatSound) {
                if (typeof playCrash === 'function') playCrash();
                hasPlayedSplatSound = true;
            }
        }
    } else {
        gameOverTimer += timeScale * 16.66;
        if (gameOverTimer > 1200) {
            if (lives > 0) {
                if (typeof respawnPlayer === 'function') respawnPlayer();
            } else {
                isGameOver = true;
                if (typeof bgMusic !== 'undefined') {
                    bgMusic.pause();
                }
            }
        }
    }
}

function shatter2DVehicle(obj, carW) {
    if (!obj || obj.shattered) return;
    obj.shattered = true;
    if (typeof stopEngineSound === 'function') stopEngineSound(obj);
    if (typeof playCrash === 'function') playCrash();

    const bodyCol = obj.color || (
        obj.type === 'taxi' ? '#FFFFFF' :
        obj.type === 'snowcat' ? '#FF4500' :
        obj.type === 'jeep' ? '#556B2F' :
        obj.type === 'ice_cream_truck' ? '#FBCFE8' :
        obj.type === 'beach_buggy' ? '#06B6D4' :
        obj.type === 'minecart' ? '#FACC15' :
        obj.type === 'ufo' ? '#38BDF8' :
        obj.type === 'uber' ? '#1E293B' : '#EF4444'
    );
    const cx = obj.x + (carW || 50) * 0.5;
    const cy = obj.y - 16;

    // 1) Flying colored body panels / metal shreds ("Fetzen")
    const cols = [bodyCol, '#FACC15', '#94A3B8', bodyCol, '#334155'];
    for (let k = 0; k < 12; k++) {
        window.weatherParticles.push({
            x: cx + (Math.random() - 0.5) * 32,
            y: cy + (Math.random() - 0.5) * 16,
            vx: (obj.vx || 1) * 0.5 + (Math.random() - 0.4) * 6,
            vy: -3.5 - Math.random() * 5.5,
            w: 6 + Math.random() * 10,
            h: 3 + Math.random() * 5,
            rot: Math.random() * Math.PI * 2,
            rotV: (Math.random() - 0.5) * 0.45,
            type: 'debris',
            color: cols[k % cols.length],
            life: 1.4 + Math.random() * 0.7
        });
    }

    // 2) 2 Flying bouncing rubber tires!
    const wheelSize = obj.type === 'monster_truck' ? 10 : 6;
    [-14, 14].forEach(function(offX) {
        window.weatherParticles.push({
            x: cx + offX,
            y: obj.y - 6,
            vx: (obj.vx || 1) * 0.6 + (offX > 0 ? 2.5 : -2.2) + (Math.random() - 0.5) * 2,
            vy: -4.5 - Math.random() * 3.5,
            size: wheelSize,
            rot: 0,
            rotV: offX > 0 ? 0.35 : -0.35,
            type: 'wheel_debris',
            life: 1.8 + Math.random() * 0.5
        });
    });

    // 3) Fiery cartoon sparks & smoke cloud!
    for (let s = 0; s < 10; s++) {
        window.weatherParticles.push({
            x: cx + (Math.random() - 0.5) * 20,
            y: cy + (Math.random() - 0.5) * 12,
            vx: (Math.random() - 0.5) * 7,
            vy: -2 - Math.random() * 5,
            type: 'spark',
            color: s % 2 === 0 ? '#FACC15' : '#F97316',
            life: 0.7 + Math.random() * 0.4
        });
    }
    for (let sm = 0; sm < 5; sm++) {
        window.weatherParticles.push({
            x: cx + (Math.random() - 0.5) * 24,
            y: cy - Math.random() * 10,
            vx: (Math.random() - 0.5) * 1.6,
            vy: -1.0 - Math.random() * 1.4,
            type: 'smoke',
            color: 'rgba(150, 150, 150, 0.7)',
            life: 1.0
        });
    }
}

function updateFlyingObjects(timeScale, moveScale) {
    let cx = (player.rearWheel.x + player.frontWheel.x) / 2;
    let cy = (player.rearWheel.y + player.frontWheel.y) / 2;
    let beanX = cx;
    let beanY = cy - 25;
    const vehicleTypes = ['car', 'snowcat', 'rover', 'jeep', 'borer', 'minecart', 'taxi', 'uber', 'beach_buggy', 'ice_cream_truck', 'monster_truck', 'ufo'];

    for (let i = flyingObjects.length - 1; i >= 0; i--) {
        let obj = flyingObjects[i];

        if (obj.type === 'bubble') {
            obj.vy -= 0.05 * timeScale;
            obj.x += (obj.vx * timeScale) - (gameSpeed * moveScale);
            obj.y += obj.vy * timeScale;
            
            if (obj.y < -50 || obj.x < -100) {
                flyingObjects.splice(i, 1);
            }
            continue;
        }

        if (obj.type === 'soccer_goal') {
            obj.x += (obj.vx * timeScale) - (gameSpeed * moveScale);
            obj.y = getTerrainY(worldDistance + obj.x) + 10; 
            
            let goalW = 60;
            let goalTop = obj.y - 35;
            let goalBottom = obj.y;

            let rx = player.rearWheel.x, ry = player.rearWheel.y;
            let fx = player.frontWheel.x, fy = player.frontWheel.y;
            let onRoof = false;

            let inGoalX = function(x) { return x > obj.x && x < obj.x + goalW; };

            if (inGoalX(rx) && ry >= goalTop - 15 && ry <= goalTop + 10 && player.rearWheel.vy >= 0) {
                player.rearWheel.y = goalTop;
                player.rearWheel.vy = player.jumpStrength * 1.8; 
                player.rearWheel.isJumping = true;
                player.rearWheel.onSurface = false;
                onRoof = true;
            }
            if (inGoalX(fx) && fy >= goalTop - 15 && fy <= goalTop + 10 && player.frontWheel.vy >= 0) {
                player.frontWheel.y = goalTop;
                player.frontWheel.vy = player.jumpStrength * 1.8;
                player.frontWheel.isJumping = true;
                player.frontWheel.onSurface = false;
                onRoof = true;
            }

            if (onRoof) {
                if (!obj.stomped) {
                    obj.stomped = true;
                    score += 10; 
                    if (typeof playScore === 'function') playScore();
                }
                if (typeof playJump === 'function') playJump();
            } else if (!isCrashing && !window.isInvincible) {
                let hitRear = rx > obj.x && rx < obj.x + 10 && ry > goalTop + 5 && ry <= goalBottom;
                let hitFront = fx > obj.x && fx < obj.x + 10 && fy > goalTop + 5 && fy <= goalBottom;
                
                if (hitRear || hitFront) {
                    startCrash('flip');
                    obj.crashed = true;
                    if (typeof playHit === 'function') playHit();
                }
            }
            
            if (!isCrashing && !obj.passed && obj.x + goalW < player.rearWheel.defaultX) {
                obj.passed = true;
                score += 5; 
                if (typeof playScore === 'function') playScore();
            }
            
            if (obj.x < -200) flyingObjects.splice(i, 1);
            continue;
        }

        if (obj.type === 'striker' || obj.type === 'goalkeeper') {
            if (!obj.crashed) {
                obj.x += (obj.vx * timeScale) - (gameSpeed * moveScale);
                obj.y = getTerrainY(worldDistance + obj.x) + 10;
                
                if (obj.type === 'goalkeeper') {
                    obj.y -= Math.abs(Math.sin(performance.now() * 0.005 + obj.id)) * 15;
                }
                
                let rx = player.rearWheel.x, ry = player.rearWheel.y;
                let fx = player.frontWheel.x, fy = player.frontWheel.y;

                let inPlayerX = Math.abs(rx - obj.x) < 15 || Math.abs(fx - obj.x) < 15;

                if (!isCrashing && !window.isInvincible && inPlayerX) {
                    let hitTopRear = Math.abs(rx - obj.x) < 15 && ry <= obj.y - 15 && player.rearWheel.vy >= 0;
                    let hitTopFront = Math.abs(fx - obj.x) < 15 && fy <= obj.y - 15 && player.frontWheel.vy >= 0;

                    if (hitTopRear || hitTopFront) {
                        obj.type = 'bubble';
                        obj.vx = -gameSpeed * 0.5;
                        obj.vy = -2.0;
                        score += 5;
                        if (typeof playScore === 'function') playScore();
                        if (typeof playJump === 'function') playJump();

                        if (hitTopRear) {
                            player.rearWheel.vy = player.jumpStrength * 1.3;
                            player.rearWheel.isJumping = true;
                            player.rearWheel.onSurface = false;
                        }
                        if (hitTopFront) {
                            player.frontWheel.vy = player.jumpStrength * 1.3;
                            player.frontWheel.isJumping = true;
                            player.frontWheel.onSurface = false;
                        }
                        continue;
                    } else if (ry > obj.y - 20 || fy > obj.y - 20) {
                        startCrash('flip');
                        obj.crashed = true;
                        if (typeof playHit === 'function') playHit();
                    }
                }
            } else {
                obj.x -= gameSpeed * moveScale;
            }

            if (!isCrashing && !obj.passed && obj.x < player.rearWheel.defaultX - 20) {
                obj.passed = true;
                score += 2; 
                if (typeof playScore === 'function') playScore();
            }

            if (obj.x < -200) flyingObjects.splice(i, 1);
            continue;
        }

        if (obj.type === 'soccer_ball') {
            obj.vy += player.gravity * 0.4 * timeScale; 
            obj.x += (obj.vx * timeScale) - (gameSpeed * moveScale);
            obj.y += obj.vy * timeScale;
            
            let tY = getTerrainY(worldDistance + obj.x);
            if (obj.y > tY - 7) {
                obj.y = tY - 7;
                obj.vy = -Math.abs(obj.vy) * (0.7 + Math.random() * 0.25); 
                obj.vx += (Math.random() - 0.5) * 0.5;
            }

            let rDist = Math.hypot(player.rearWheel.x - obj.x, player.rearWheel.y - obj.y);
            let fDist = Math.hypot(player.frontWheel.x - obj.x, player.frontWheel.y - obj.y);
            let bDist = Math.hypot(beanX - obj.x, beanY - obj.y);

            if (!obj.deflected && !isCrashing) {
                if (bDist < 25 || rDist < 25 || fDist < 25) {
                    obj.deflected = true;
                    obj.type = 'bubble'; 
                    obj.vx = -gameSpeed * 0.5;
                    obj.vy = -2.0;
                    score += 5; 
                    if (typeof playScore === 'function') playScore();
                }
            }
            if (obj.x < -200 || obj.x > canvas.width + 200) flyingObjects.splice(i, 1);
            continue;
        }

        if (vehicleTypes.includes(obj.type)) {
            if (obj.shattered) {
                flyingObjects.splice(i, 1);
                continue;
            }
            if (!obj.engineStarted && typeof startEngineSound === 'function') {
                startEngineSound(obj);
            }

            let carW = 50;
            let roofYOffset = 25;
            if (obj.type === 'snowcat') { carW = 60; roofYOffset = 30; }
            else if (obj.type === 'rover') { carW = 55; roofYOffset = 25; }
            else if (obj.type === 'jeep') { carW = 55; roofYOffset = 35; }
            else if (obj.type === 'borer') { carW = 80; roofYOffset = 40; }
            else if (obj.type === 'minecart') { carW = 46; roofYOffset = 26; }
            else if (obj.type === 'beach_buggy') { carW = 54; roofYOffset = 28; }
            else if (obj.type === 'ice_cream_truck') { carW = 62; roofYOffset = 36; }
            else if (obj.type === 'monster_truck') { carW = 68; roofYOffset = 42; }
            else if (obj.type === 'ufo') { carW = 58; roofYOffset = 28; }

            let carLeft = obj.x;
            let carRight = obj.x + carW;
            let centerCarX = obj.x + carW / 2;
            
            let currentSurfaceY = getTerrainY(worldDistance + carLeft);
            let yRight = getTerrainY(worldDistance + carRight);
            
            let fatalWall = false;
            let hitObstacleRef = null;
            let overHole = false;
            let onRamp = false;
            let onLaunchRamp = false;

            for (let obs of obstacles) {
                if (carRight > obs.x && carLeft < obs.x + obs.width) {
                    if (['chasm', 'lava', 'water'].includes(obs.type)) {
                        if (centerCarX > obs.x && centerCarX < obs.x + obs.width) {
                            overHole = true;
                            let surface = getObstacleSurface(centerCarX, obs);
                            if (surface !== null) {
                                currentSurfaceY = surface;
                                yRight = surface;
                            }
                        }
                    } else if (['crater', 'block', 'ice_block', 'round'].includes(obs.type)) {
                        // Only fatal if the vehicle is NOT flying cleanly above the obstacle!
                        let obsTop = getTerrainY(worldDistance + centerCarX) - (obs.height || 20);
                        if (obj.y > obsTop + 4) {
                            fatalWall = true;
                            hitObstacleRef = obs;
                        }
                    }
                }
                
                let sLeft = getObstacleSurface(carLeft, obs);
                if (sLeft !== null && !['chasm', 'lava', 'water', 'block', 'ice_block', 'crater'].includes(obs.type)) {
                    if (sLeft < currentSurfaceY) {
                        currentSurfaceY = sLeft;
                        if (obs.type === 'ramp') { onRamp = true; onLaunchRamp = true; }
                        else if (['hill'].includes(obs.type)) onRamp = true;
                    }
                }
                
                let sRight = getObstacleSurface(carRight, obs);
                if (sRight !== null && !['chasm', 'lava', 'water', 'block', 'ice_block', 'crater'].includes(obs.type)) {
                    if (sRight < yRight) {
                        yRight = sRight;
                    }
                }
            }

            // Check Vehicle-vs-Vehicle collision -> BOTH shatter into flying 2D debris!
            let vehicleHitOther = false;
            for (let j = 0; j < flyingObjects.length; j++) {
                if (i === j) continue;
                let other = flyingObjects[j];
                if (!other || other.shattered) continue;
                if (vehicleTypes.includes(other.type)) {
                    if (Math.abs(obj.x - other.x) < 48 && Math.abs(obj.y - other.y) < 28) {
                        shatter2DVehicle(obj, carW);
                        shatter2DVehicle(other, 55);
                        vehicleHitOther = true;
                        break;
                    }
                }
            }
            if (vehicleHitOther) {
                flyingObjects.splice(i, 1);
                continue;
            }

            // Solid obstacle impact -> SHATTER vehicle into 2D Fetzen & smash breakable obstacles!
            if (fatalWall && !obj.crashed) {
                if (hitObstacleRef && ['block', 'ice_block', 'round'].includes(hitObstacleRef.type)) {
                    let oIdx = obstacles.indexOf(hitObstacleRef);
                    if (oIdx !== -1) obstacles.splice(oIdx, 1);
                }
                shatter2DVehicle(obj, carW);
                flyingObjects.splice(i, 1);
                continue;
            }

            // Falling into a deep chasm/lava pit (only if actually dropping into the pit, NOT flying over it!)
            let groundRefY = getTerrainY(worldDistance + centerCarX);
            if (overHole && obj.y > groundRefY + 26 && !obj.shattered) {
                shatter2DVehicle(obj, carW);
                flyingObjects.splice(i, 1);
                continue;
            }

            // Move & Apply Real 2D Gravity + Airborne Rollover Spin!
            if (obj.crashed) {
                if (obj.vx > 0) {
                    obj.vx -= 0.1 * timeScale;
                    if (obj.vx < 0) obj.vx = 0;
                    obj.smokeTimer = (obj.smokeTimer || 0) + timeScale;
                    if (obj.smokeTimer > 2) {
                        obj.smokeTimer = 0;
                        window.weatherParticles.push({
                            x: obj.x + 20 + Math.random() * 20,
                            y: obj.y - 15,
                            vx: -0.5 + Math.random(),
                            vy: -1 - Math.random(),
                            type: 'smoke',
                            color: 'rgba(150, 150, 150, 0.6)',
                            life: 1.0
                        });
                    }
                }
                if (obj.speechTimer > 0) obj.speechTimer -= timeScale;
                obj.x += (obj.vx * timeScale) - (gameSpeed * moveScale);
                if (overHole) {
                    obj.vy = (obj.vy || 0) + player.gravity * timeScale;
                    obj.y += obj.vy * timeScale;
                    obj.rotation = (obj.rotation || 0) + 0.08 * timeScale;
                } else {
                    obj.y = currentSurfaceY;
                    obj.vy = 0;
                }
            } else {
                obj.x += (obj.vx * timeScale) - (gameSpeed * moveScale);
                obj.vy = (obj.vy || 0) + player.gravity * timeScale;
                obj.y += obj.vy * timeScale;

                if (obj.y >= currentSurfaceY && !overHole) {
                    obj.y = currentSurfaceY;

                    if (obj.airborne) {
                        obj.airborne = false;
                        // Check if vehicle over-rotated (Überschlag / landed on roof or nose!) -> SHATTER!
                        let tiltErr = Math.abs(Math.sin((obj.rotation || 0) * 0.5));
                        if (tiltErr > 0.52) {
                            shatter2DVehicle(obj, carW);
                            flyingObjects.splice(i, 1);
                            continue;
                        } else {
                            // Clean bouncy stunt landing!
                            obj.rotVel = 0;
                            obj.vy = obj.vy > 3 ? -obj.vy * 0.25 : 0;
                            for (let d = 0; d < 4; d++) {
                                window.weatherParticles.push({
                                    x: centerCarX + (Math.random() - 0.5) * 24,
                                    y: obj.y - 4,
                                    vx: (Math.random() - 0.5) * 3,
                                    vy: -1.5 - Math.random() * 2,
                                    type: 'spark',
                                    color: '#FACC15',
                                    life: 0.45
                                });
                            }
                        }
                    }

                    if (onLaunchRamp) {
                        // BIG REALISTIC RAMP JUMP! Too fast -> dramatic mid-air rollover ("Überschlag")!
                        obj.airborne = true;
                        obj.vy = Math.min(-Math.abs(obj.vx) * 1.85, -6.8);
                        if (obj.vx > 3.1) {
                            obj.rotVel = 0.085 + Math.random() * 0.075; // wild frontflip rollover!
                        } else {
                            obj.rotVel = -0.025; // clean nose-up stunt hop!
                        }
                    } else if (onRamp) {
                        obj.vy = -gameSpeed * 1.3;
                    } else if (!obj.airborne) {
                        obj.vy = 0;
                    }
                } else {
                    // Airborne: spin if rolling over, or gently tilt with trajectory!
                    if (obj.airborne) {
                        obj.rotation = (obj.rotation || 0) + (obj.rotVel || 0) * timeScale;
                    } else if (overHole) {
                        obj.rotation = (obj.rotation || 0) + 0.05 * timeScale;
                    }
                }

                // Follow terrain slope smoothly while driving on solid ground
                if (!obj.airborne && !overHole) {
                    let targetRot = Math.atan2(yRight - currentSurfaceY, carW);
                    obj.rotation = (obj.rotation || 0) + (targetRot - (obj.rotation || 0)) * 0.22;
                }
                
                let rx = player.rearWheel.x, ry = player.rearWheel.y;
                let fx = player.frontWheel.x, fy = player.frontWheel.y;
                let onRoof = false;
                
                let R = obj.rotation || 0;
                let cosR = Math.cos(R);
                let sinR = Math.sin(R);
                
                let localRx = (rx - obj.x) * cosR + (ry - obj.y) * sinR;
                let localRy = -(rx - obj.x) * sinR + (ry - obj.y) * cosR;
                
                let localFx = (fx - obj.x) * cosR + (fy - obj.y) * sinR;
                let localFy = -(fx - obj.x) * sinR + (fy - obj.y) * cosR;
                
                let localRoofTop = -roofYOffset - 15;
                let localRoofBottom = -roofYOffset + 5;
                
                if (localRx > -5 && localRx < carW + 5 && localRy >= localRoofTop && localRy <= localRoofBottom && player.rearWheel.vy >= 0) {
                    player.rearWheel.vy = player.jumpStrength * 1.5; 
                    player.rearWheel.isJumping = true;
                    player.rearWheel.onSurface = false;
                    onRoof = true;
                }
                if (localFx > -5 && localFx < carW + 5 && localFy >= localRoofTop && localFy <= localRoofBottom && player.frontWheel.vy >= 0) {
                    player.frontWheel.vy = player.jumpStrength * 1.5;
                    player.frontWheel.isJumping = true;
                    player.frontWheel.onSurface = false;
                    onRoof = true;
                }

                if (onRoof) {
                    if (!obj.stomped) {
                        obj.stomped = true;
                        score += 5;
                        if (typeof playScore === 'function') playScore();
                    }
                    if (typeof playJump === 'function') playJump();
                } else if (!isCrashing && !window.isInvincible) {
                    let localBeanX = (beanX - obj.x) * cosR + (beanY - obj.y) * sinR;
                    let localBeanY = -(beanX - obj.x) * sinR + (beanY - obj.y) * cosR;
                    
                    if ((localRx > 0 && localRx < carW && localRy > localRoofBottom) || 
                        (localFx > 0 && localFx < carW && localFy > localRoofBottom) ||
                        (localBeanX > 0 && localBeanX < carW && localBeanY > localRoofBottom)) {
                        
                        startCrash('flip');
                        
                        obj.crashed = true;
                        obj.speechTimer = 100; 
                        if (typeof stopEngineSound === 'function') stopEngineSound(obj);
                        if (typeof playSqueal === 'function') playSqueal();
                        setTimeout(function() { if (typeof playYell === 'function') playYell(); }, 400);
                        continue;
                    }
                }
                
                if (obj.engineOsc && obj.engineGain) {
                    let targetFreq = 40 + (obj.vx * 5);
                    obj.engineOsc.frequency.linearRampToValueAtTime(targetFreq, window.audioCtx.currentTime + 0.1);
                }
            }
            
            if (obj.x > canvas.width + 200 || obj.x < -200 || obj.y > canvas.height + 100) {
                if (typeof stopEngineSound === 'function') stopEngineSound(obj);
                flyingObjects.splice(i, 1);
            }
            continue; 
        }

        if (['cyclist', 'escooter'].includes(obj.type)) {
            let centerBikeX = obj.x;
            let bikeLeft = obj.x - 15;
            let bikeRight = obj.x + 15;
            let currentSurfaceY = getTerrainY(worldDistance + centerBikeX);
            let fatalWall = false;
            let overHole = false;
            let onRamp = false;

            for (let obs of obstacles) {
                if (bikeRight > obs.x && bikeLeft < obs.x + obs.width) {
                    if (['chasm', 'lava', 'water'].includes(obs.type)) {
                        if (centerBikeX > obs.x && centerBikeX < obs.x + obs.width) {
                            overHole = true;
                            let surface = getObstacleSurface(centerBikeX, obs);
                            if (surface !== null) currentSurfaceY = surface;
                        }
                    } else if (['crater', 'block', 'ice_block'].includes(obs.type)) {
                        fatalWall = true;
                    }
                }
                
                let surface = getObstacleSurface(centerBikeX, obs);
                if (surface !== null && !['chasm', 'lava', 'water', 'block', 'ice_block', 'crater'].includes(obs.type)) {
                    if (surface < currentSurfaceY) {
                        currentSurfaceY = surface;
                        if (['ramp', 'hill', 'round'].includes(obs.type)) onRamp = true;
                    }
                }
            }

            if ((fatalWall || overHole) && !obj.crashed) {
                obj.crashed = true;
                obj.speechTimer = 100;
                obj.vx = 0; 
                if (typeof playHit === 'function') playHit();
            }

            if (obj.crashed) {
                obj.x -= gameSpeed * moveScale;
                if (obj.speechTimer > 0) obj.speechTimer -= timeScale;
                
                if (overHole) {
                    obj.vy = (obj.vy || 0) + player.gravity * timeScale;
                    obj.y += obj.vy * timeScale;
                } else {
                    obj.y = currentSurfaceY;
                    obj.vy = 0;
                }

            } else {
                obj.x += (obj.vx * timeScale) - (gameSpeed * moveScale);
                
                obj.vy = (obj.vy || 0) + player.gravity * timeScale;
                obj.y += obj.vy * timeScale;

                if (obj.y >= currentSurfaceY && !overHole) {
                    obj.y = currentSurfaceY;
                    if (onRamp) {
                        obj.vy = -gameSpeed * 1.2; 
                    } else {
                        obj.vy = 0;
                    }
                }

                if (!isCrashing && !window.isInvincible && Math.abs(cx - obj.x) < 25 && Math.abs(cy - obj.y) < 30) {
                    startCrash('flip');
                    obj.crashed = true;
                    obj.speechTimer = 100;
                    if (typeof playYell === 'function') setTimeout(playYell, 100);
                }
            }
            if (obj.x < -200 || obj.x > canvas.width + 200 || obj.y > canvas.height + 100) {
                flyingObjects.splice(i, 1);
            }
            continue;
        }

        if (obj.type === 'motorboat') {
            if (!obj.crashed) {
                obj.x -= gameSpeed * moveScale; 
                
                let targetY = getTerrainY(worldDistance + obj.x) + 5;
                let wave = Math.sin(performance.now() * 0.015 + obj.x * 0.05) * 4; 
                obj.y = targetY + wave;
                obj.rotation = Math.cos(performance.now() * 0.015 + obj.x * 0.05) * 0.15;

                if (!isCrashing && !window.isInvincible) {
                    let boatW = 60; 
                    let boatTop = obj.y - 25; 
                    let boatBottom = obj.y + 15; 
                    
                    let rx = player.rearWheel.x, ry = player.rearWheel.y;
                    let fx = player.frontWheel.x, fy = player.frontWheel.y;

                    let inBoatX = function(x) { return x > obj.x - boatW/2 && x < obj.x + boatW/2; };

                    let hitRear = inBoatX(rx) && ry > boatTop && ry < boatBottom;
                    let hitFront = inBoatX(fx) && fy > boatTop && fy < boatBottom;

                    if (hitRear || hitFront) {
                        if (hitRear) {
                            player.rearWheel.y = boatTop;
                            player.rearWheel.vy = player.jumpStrength * 1.5; 
                            player.rearWheel.isJumping = true;
                            player.rearWheel.onSurface = false;
                        }
                        if (hitFront) {
                            player.frontWheel.y = boatTop;
                            player.frontWheel.vy = player.jumpStrength * 1.5;
                            player.frontWheel.isJumping = true;
                            player.frontWheel.onSurface = false;
                        }
                        
                        if (!obj.stomped) {
                            obj.stomped = true;
                            score += 5;
                            if (typeof playScore === 'function') playScore();
                        }
                        if (typeof playJump === 'function') playJump();
                    }
                }
            } else {
                obj.x -= gameSpeed * moveScale;
                if (obj.speechTimer > 0) obj.speechTimer -= timeScale;
            }
            if (obj.x < -200) {
                flyingObjects.splice(i, 1);
            }
            continue;
        }
        
        if (obj.type === 'shark') {
            obj.minX -= gameSpeed * moveScale;
            obj.maxX -= gameSpeed * moveScale;
            
            if (obj.state === 'patrol') {
                obj.x += (obj.vx * timeScale) - (gameSpeed * moveScale);
                
                if (obj.x < obj.minX) { obj.x = obj.minX; obj.vx = 2.0; }
                if (obj.x > obj.maxX) { obj.x = obj.maxX; obj.vx = -2.0; }
                
                let tY = getTerrainY(worldDistance + obj.x);
                obj.y = tY + 40 + Math.sin(performance.now() * 0.005 + obj.id) * 10; 
                
                let distToPlayer = obj.x - player.targetBikeX;
                let playerInWater = player.rearWheel.y > tY; 
                let seesPlayerLeft = (obj.vx < 0 && distToPlayer > 0 && distToPlayer < 220 && playerInWater);
                let seesPlayerRight = (obj.vx > 0 && distToPlayer < 0 && distToPlayer > -220 && playerInWater);
                
                if (seesPlayerLeft || seesPlayerRight) {
                    obj.state = 'attack';
                    obj.vy = -6; 
                    obj.vx = (seesPlayerLeft) ? -4 : 4;
                }
            } else if (obj.state === 'attack') {
                obj.vy += player.gravity * timeScale;
                obj.x += (obj.vx * timeScale) - (gameSpeed * moveScale);
                obj.y += obj.vy * timeScale;
                
                let rDist = Math.hypot(player.rearWheel.x - obj.x, player.rearWheel.y - obj.y);
                let fDist = Math.hypot(player.frontWheel.x - obj.x, player.frontWheel.y - obj.y);
                let bDist = Math.hypot(beanX - obj.x, beanY - obj.y);

                if (!isCrashing && !window.isInvincible && (rDist < 30 || fDist < 30 || bDist < 30)) {
                    let hitFromBehind = (obj.vx < 0 && cx > obj.x + 15) || (obj.vx > 0 && cx < obj.x - 15);
                    
                    if (hitFromBehind) {
                        obj.deflected = true;
                        obj.type = 'bubble';
                        obj.vx = -gameSpeed * 0.5;
                        obj.vy = -1.0;
                        score += 15; 
                        if (typeof playScore === 'function') playScore();
                    } else {
                        startCrash('tear');
                        obj.crashed = true;
                    }
                }
            }
            
            if (!isCrashing && !obj.passed && obj.x < player.rearWheel.defaultX - 20) {
                obj.passed = true;
                if (obj.id > highestScoredObstacle) {
                    score += 1;
                    highestScoredObstacle = obj.id;
                    if (typeof playScore === 'function') playScore();
                }
            }

            if (obj.x < -200 || obj.y > canvas.height + 100) {
                flyingObjects.splice(i, 1);
            }
            continue; 
        }
        else if (obj.type === 'pigeon' && !obj.deflected) {
            obj.time = (obj.time || 0) + timeScale * 0.1;
            obj.x += (obj.vx * timeScale) - (gameSpeed * moveScale);
            obj.y = obj.spawnY + Math.sin(obj.time) * 15;

            obj.poopTimer = (obj.poopTimer || (Math.random() * 100 + 50)) - timeScale;
            if (obj.poopTimer <= 0) {
                obj.poopTimer = 150 + Math.random() * 100;
                flyingObjects.push({
                    id: 90000 + Math.floor(Math.random() * 1000),
                    x: obj.x, y: obj.y + 10, vx: obj.vx, vy: 0,
                    type: 'pigeon_poop', passed: true 
                });
            }
        } else if (obj.type === 'pigeon_poop') {
            obj.vy += player.gravity * timeScale;
            obj.x += (obj.vx * timeScale) - (gameSpeed * moveScale);
            obj.y += obj.vy * timeScale;

            let tY = getTerrainY(worldDistance + obj.x);
            if (obj.y >= tY) {
                obstacles.push({
                    id: 30000 + Math.floor(Math.random() * 1000),
                    x: obj.x - 10, y: tY + 5, baseY: tY + 5, width: 20, height: 5,
                    type: 'poop_splat', color: '#E8E8E8', passed: true
                });
                flyingObjects.splice(i, 1);
                continue;
            }
        } else if (obj.type === 'monkey' && !obj.deflected) {
            obj.time = (obj.time || 0) + timeScale * 0.04;
            obj.x += (obj.vx * timeScale) - (gameSpeed * moveScale);
            obj.y = obj.spawnY + Math.abs(Math.sin(obj.time)) * 100;
        } else if (obj.type === 'bat' && !obj.deflected) {
            obj.time = (obj.time || 0) + timeScale * 0.1;
            obj.x += (obj.vx * timeScale) - (gameSpeed * moveScale);
            obj.y = obj.spawnY + Math.sin(obj.time) * 20;
        } else if (obj.type === 'pelican' || obj.type === 'phoenix' || obj.type === 'shooting_star') {
            if (!obj.deflected) {
                obj.time = (obj.time || 0) + timeScale * 0.09;
                obj.x += (obj.vx * timeScale) - (gameSpeed * moveScale);
                obj.y = obj.spawnY + Math.sin(obj.time) * 16;
            }
        } else if (obj.type === 'star_ring' && !obj.deflected) {
            obj.x -= (gameSpeed * moveScale);
            obj.y = getTerrainY(worldDistance + obj.x) - 52;
            let ringDist = Math.hypot(((player.rearWheel.x + player.frontWheel.x) / 2) - obj.x, ((player.rearWheel.y + player.frontWheel.y) / 2 - 15) - obj.y);
            if (!obj.scored && ringDist < 34) {
                obj.scored = true;
                obj.deflected = true;
                score += 15;
                if (typeof playScore === 'function') playScore();
            }
        } else if (obj.type === 'crab' && !obj.deflected) {
            obj.time = (obj.time || 0) + timeScale * 0.14;
            obj.x += (obj.vx * timeScale) - (gameSpeed * moveScale);
            obj.y = getTerrainY(worldDistance + obj.x) - 6;
        } else if (obj.type === 'beach_ball' && !obj.deflected) {
            obj.vy = (obj.vy || 0) + 0.14 * timeScale;
            obj.x += (obj.vx * timeScale) - (gameSpeed * moveScale);
            obj.y += obj.vy * timeScale;
            let tY = getTerrainY(worldDistance + obj.x);
            if (obj.y >= tY - 10) {
                obj.y = tY - 10;
                obj.vy = -4.2;
            }
        } else if (obj.type === 'fireball' && !obj.deflected) {
            obj.vy += 0.15 * timeScale; 
            obj.x += (obj.vx * timeScale) - (gameSpeed * moveScale);
            obj.y += obj.vy * timeScale;
        } else if (obj.type === 'falling_rock' && !obj.deflected) {
            obj.vy += 0.2 * timeScale; 
            obj.x -= (gameSpeed * moveScale); 
            obj.y += obj.vy * timeScale;
        } else if (obj.type !== 'shark' && obj.type !== 'soccer_ball' && obj.type !== 'soccer_goal' && obj.type !== 'striker' && obj.type !== 'goalkeeper') {
            obj.x += (obj.vx * timeScale) - (gameSpeed * moveScale);
            obj.y += obj.vy * timeScale;
        }

        let isCatchable = ['wasp', 'bird', 'bat', 'monkey', 'meteorite', 'fireball', 'falling_rock', 'pigeon', 'pelican', 'soccer_ball', 'phoenix', 'shooting_star', 'beach_ball', 'crab'].includes(obj.type);

        if (obj.type === 'meteorite' && !obj.deflected) {
            let tY = getTerrainY(worldDistance + obj.x);
            if (obj.y >= tY) {
                obstacles.push({
                    id: 20000 + obj.id, 
                    x: obj.x - 20, 
                    y: tY + 5, 
                    baseY: tY + 5,
                    width: 40,
                    height: 15,
                    type: 'crater',
                    color: '#333333',
                    passed: false
                });
                if (typeof playCrash === 'function') playCrash(); 
                flyingObjects.splice(i, 1);
                continue;
            }
        }
        
        if (obj.type === 'falling_rock' && !obj.deflected) {
            let tY = getTerrainY(worldDistance + obj.x);
            if (obj.y >= tY) {
                if (typeof playCrash === 'function') playCrash(); 
                flyingObjects.splice(i, 1);
                continue;
            }
        }

        let rDist = Math.hypot(player.rearWheel.x - obj.x, player.rearWheel.y - obj.y);
        let fDist = Math.hypot(player.frontWheel.x - obj.x, player.frontWheel.y - obj.y);
        
        let rx = player.rearWheel.x, ry = player.rearWheel.y;
        let fx = player.frontWheel.x, fy = player.frontWheel.y;
        let l2 = (fx - rx) * (fx - rx) + (fy - ry) * (fy - ry);
        let frameDist = 1000;
        if (l2 > 0) {
            let t = Math.max(0, Math.min(1, ((obj.x - rx) * (fx - rx) + (obj.y - ry) * (fy - ry)) / l2));
            let projX = rx + t * (fx - rx);
            let projY = ry + t * (fy - ry);
            frameDist = Math.hypot(obj.x - projX, obj.y - projY);
        }
        
        let bDist = Math.hypot(beanX - obj.x, beanY - obj.y);

        if (isCatchable && !obj.deflected && !isCrashing) {
            if (bDist < 20 || frameDist < 15 || rDist < 20 || fDist < 20) {
                obj.type = 'bubble';
                obj.deflected = true;
                obj.vx = -gameSpeed * 0.5;
                obj.vy = -1.0;
                score += 5;
                if (typeof playScore === 'function') playScore(); 
                continue;
            }
        }

        if (!isCrashing && !obj.passed && obj.x < player.rearWheel.defaultX - 10) {
            obj.passed = true;
            if (obj.id > highestScoredObstacle && obj.type !== 'pigeon_poop' && obj.type !== 'water') {
                score += 1;
                highestScoredObstacle = obj.id;
                if (typeof playScore === 'function') playScore();
            }
        }

        if (obj.x < -200 || obj.x > canvas.width + 200 || obj.y > canvas.height + 100 || obj.y < -150) {
            flyingObjects.splice(i, 1);
        }
    }
}