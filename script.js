'use strict';

// ============================================================
// POLYFILL for roundRect
// ============================================================
(function() {
    if (!CanvasRenderingContext2D.prototype.roundRect) {
        CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
            if (w < 2 * r) r = w / 2;
            if (h < 2 * r) r = h / 2;
            this.moveTo(x + r, y);
            this.lineTo(x + w - r, y);
            this.quadraticCurveTo(x + w, y, x + w, y + r);
            this.lineTo(x + w, y + h - r);
            this.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
            this.lineTo(x + r, y + h);
            this.quadraticCurveTo(x, y + h, x, y + h - r);
            this.lineTo(x, y + r);
            this.quadraticCurveTo(x, y, x + r, y);
            return this;
        };
    }
})();

// ============================================================
// 1. LOADING SCREEN (مختصر)
// ============================================================
(function initLoader() {
    const loader = document.getElementById('loader');
    const fill = document.getElementById('loaderFill');
    const skier = document.getElementById('loaderSkier');
    const text = document.getElementById('loaderText');
    const loaderCanvas = document.getElementById('loaderCanvas');
    if (!loader) return;

    let snowAnimId = null;
    if (loaderCanvas) {
        const ctx = loaderCanvas.getContext('2d');
        let width = window.innerWidth, height = window.innerHeight;
        const flakes = Array.from({length: 80}, () => ({x: Math.random() * width, y: Math.random() * height, r: Math.random() * 2 + 1, s: Math.random() * 0.8 + 0.3}));
        function resize() { width = loaderCanvas.width = window.innerWidth; height = loaderCanvas.height = window.innerHeight; }
        window.addEventListener('resize', resize); resize();
        function draw() { if (loader.classList.contains('hidden')) return; ctx.clearRect(0,0,width,height); ctx.fillStyle = 'rgba(255,255,255,0.5)'; flakes.forEach(f=>{ ctx.beginPath(); ctx.arc(f.x,f.y,f.r,0,Math.PI*2); ctx.fill(); f.y+=f.s; if(f.y>height){f.y=0; f.x=Math.random()*width;} }); snowAnimId = requestAnimationFrame(draw); }
        draw();
    }
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 12 + 3;
        if (progress > 100) progress = 100;
        if (fill) fill.style.width = progress + '%';
        if (skier) skier.style.left = (progress / 100 * 85) + '%';
        if (text) text.textContent = ['جارٍ تحميل الثلج...','تجهيز الجبال...','إحضار الزلاجات...','جاهز!'][Math.min(3, Math.floor(progress/25))];
        if (progress >= 100) {
            clearInterval(interval);
            setTimeout(() => { loader.classList.add('hidden'); if (snowAnimId) cancelAnimationFrame(snowAnimId); initPageAnimations(); }, 500);
        }
    }, 80);
})();

function initPageAnimations() {
    const navbar = document.getElementById('navbar');
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) requestAnimationFrame(() => { navbar?.classList.toggle('scrolled', window.scrollY > 60); updateProgressBar(window.scrollY); updateSnowIntensity(window.scrollY); updateParallax(window.scrollY); ticking = false; });
        ticking = true;
    });
    initRevealObserver(); initStatCounters(); initCinematic(); initStartExperience();
}
function updateProgressBar(scrollY) { const fill = document.getElementById('progressFill'); if(fill){ const pct = (scrollY / (document.body.scrollHeight - window.innerHeight)) * 100; fill.style.width = Math.min(pct,100)+'%'; } }
let snowCtx, snowWidth, snowHeight, snowflakes = [], snowAnimId, snowIntensity = 120;
(function initSnow() { const canvas = document.getElementById('snowCanvas'); if(!canvas) return; snowCtx = canvas.getContext('2d'); function resize(){ snowWidth = canvas.width = window.innerWidth; snowHeight = canvas.height = window.innerHeight; snowflakes = Array.from({length: snowIntensity}, () => ({x: Math.random()*snowWidth, y: Math.random()*snowHeight, r: Math.random()*3+0.5, speed: Math.random()*1.2+0.3, drift: (Math.random()-0.5)*0.5, opacity: Math.random()*0.6+0.2})); } function draw(){ if(document.visibilityState !== 'visible'){ snowAnimId = requestAnimationFrame(draw); return; } snowCtx.clearRect(0,0,snowWidth,snowHeight); snowflakes.forEach(f=>{ snowCtx.beginPath(); snowCtx.arc(f.x,f.y,f.r,0,Math.PI*2); snowCtx.fillStyle=`rgba(255,255,255,${f.opacity})`; snowCtx.fill(); f.y+=f.speed; f.x+=f.drift+Math.sin(Date.now()/3000+f.x)*0.2; if(f.y>snowHeight){f.y=-5; f.x=Math.random()*snowWidth;} if(f.x>snowWidth) f.x=0; if(f.x<0) f.x=snowWidth; }); snowAnimId = requestAnimationFrame(draw); } window.addEventListener('resize', resize); resize(); draw(); })();
function updateSnowIntensity(scrollY) { const heroH = document.querySelector('.hero')?.offsetHeight || window.innerHeight; const pct = Math.min(scrollY/heroH,1); const target = Math.round(120 - pct*80); if(Math.abs(snowflakes.length - target) > 10) { snowIntensity = target; snowflakes.length = target; while(snowflakes.length < target) snowflakes.push({x: Math.random()*snowWidth, y: Math.random()*snowHeight, r: Math.random()*3+0.5, speed: Math.random()*1.2+0.3, drift: (Math.random()-0.5)*0.5, opacity: Math.random()*0.6+0.2}); } }
function updateParallax(scrollY) { const hero = document.querySelector('.hero'); if(!hero) return; const heroH = hero.offsetHeight; if(scrollY > heroH*1.5) return; const m = document.getElementById('layerMountains'); const g = document.getElementById('layerGround'); const hc = document.getElementById('heroContent'); if(m) m.style.transform = `translateY(${scrollY*0.25}px)`; if(g) g.style.transform = `translateY(${scrollY*0.4}px)`; if(hc) hc.style.transform = `translateY(${scrollY*0.35}px)`; }
function initRevealObserver() { const obs = new IntersectionObserver((e)=>{ e.forEach(entry=>{ if(entry.isIntersecting){ entry.target.classList.add('visible'); obs.unobserve(entry.target); } }); },{threshold:0.1}); document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right').forEach(el=>obs.observe(el)); }
function initStatCounters() { const obs = new IntersectionObserver((e)=>{ e.forEach(entry=>{ if(!entry.isIntersecting) return; const el = entry.target; const target = parseInt(el.dataset.target); const suffix = el.dataset.suffix||''; let start = 0; const step = target / (1800/16); function tick(){ start = Math.min(start+step, target); el.textContent = (target>=1000 && suffix==='K+') ? Math.floor(start/1000)+'K+' : Math.floor(start)+suffix; if(start<target) requestAnimationFrame(tick); } tick(); obs.unobserve(el); }); },{threshold:0.5}); document.querySelectorAll('[data-target]').forEach(el=>obs.observe(el)); }
function initCinematic() { const sec = document.getElementById('cinematic'); if(!sec) return; new IntersectionObserver((e)=>{ if(e[0].isIntersecting){ sec.querySelectorAll('.cin-label, .cin-title, .cin-desc, .cin-stats').forEach(el=>el.classList.add('visible')); } },{threshold:0.2}).observe(sec); const p = document.getElementById('cinParticles'); if(p) for(let i=0;i<20;i++){ let d = document.createElement('div'); d.style.cssText = `position:absolute; width:${Math.random()*4+2}px; height:${Math.random()*4+2}px; border-radius:50%; background:rgba(122,184,217,${Math.random()*0.3+0.1}); left:${Math.random()*100}%; top:${Math.random()*100}%; animation:floatParticle ${Math.random()*6+4}s ease-in-out infinite;`; p.appendChild(d); } }
function initStartExperience() { const btn = document.getElementById('startExperienceBtn'); const ind = document.getElementById('journeyIndicator'); btn?.addEventListener('click',()=>{ if(ind) ind.style.display='flex'; Toast.show('🎬 ابدأ رحلتك — انزل للاستكشاف!','info'); document.getElementById('about')?.scrollIntoView({behavior:'smooth'}); }); }

// ============================================================
// 2. GAME: SKI RACER - PROFESSIONAL EDITION
// ============================================================
(function initGame() {
    // ----- DOM elements -----
    const canvas = document.getElementById('skiCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const comboDiv = document.createElement('div'); comboDiv.className = 'game-combo'; comboDiv.innerHTML = 'COMBO x<span>1</span>'; document.querySelector('.game-frame')?.appendChild(comboDiv);
    const speedLines = document.createElement('div'); speedLines.className = 'speed-lines'; document.body.appendChild(speedLines);
    const overlayEffect = document.createElement('div'); overlayEffect.className = 'game-overlay-effect'; document.body.appendChild(overlayEffect);

    // ----- dimensions -----
    let W, H;
    function resizeCanvas() { const wrapper = canvas.parentElement; W = canvas.width = Math.min(wrapper ? wrapper.clientWidth - 48 : 680, 900); H = canvas.height = Math.round(W * 0.6); }
    resizeCanvas(); window.addEventListener('resize', resizeCanvas);

    // ----- game state -----
    let gameState = 'idle'; // idle, playing, gameOver, paused
    let animationId = null;
    let difficulty = 'easy';
    const diffSettings = {
        easy: { baseSpeed: 2.2, speedInc: 0.0009, obstacleFreq: 0.014, gateFreq: 0.012, pointsMulti: 1.0, powerupFreq: 0.005 },
        medium: { baseSpeed: 3.0, speedInc: 0.0012, obstacleFreq: 0.020, gateFreq: 0.015, pointsMulti: 1.3, powerupFreq: 0.004 },
        hard: { baseSpeed: 4.0, speedInc: 0.0018, obstacleFreq: 0.026, gateFreq: 0.018, pointsMulti: 1.6, powerupFreq: 0.003 }
    };

    // ----- player physics -----
    let player = {
        x: 0, y: 0, width: 28, height: 40,
        vx: 0, vy: 0, grounded: true, rotation: 0,
        invincible: false, invincibleTimer: 0,
        activePowerup: null, powerupTimer: 0
    };
    // ----- world -----
    let score = 0, distance = 0, highScore = parseInt(localStorage.getItem('skiHighScore') || '0');
    let currentSpeed = 0, baseSpeed = 2.2, bgOffset = 0;
    let obstacles = [], gates = [], powerups = [], particles = [];
    let combo = 1, comboTimeout = null;
    let screenShake = 0;
    let weatherType = 'clear'; // clear, snowstorm, night
    let levelProgression = 1;

    // ----- object pooling -----
    const obstaclePool = [], gatePool = [], powerupPool = [], particlePool = [];
    function getObstacle(x,y,type) { let o = obstaclePool.pop() || {}; o.x=x; o.y=y; o.type=type; return o; }
    function recycleObstacle(o) { obstaclePool.push(o); }
    function getGate(x,xR,y) { let g = gatePool.pop() || {}; g.x=x; g.xR=xR; g.y=y; g.passed=false; return g; }
    function recycleGate(g) { gatePool.push(g); }
    function getPowerup(x,y,type) { let p = powerupPool.pop() || {}; p.x=x; p.y=y; p.type=type; p.collected=false; return p; }
    function recyclePowerup(p) { powerupPool.push(p); }

    // ----- procedural generation (fair) -----
    let lastObstacleX = null;
    function spawnObstacle() {
        let x = Math.random() * (W - 100) + 50;
        if (lastObstacleX !== null && Math.abs(x - lastObstacleX) < 60) x = (x + 100) % (W - 100) + 50;
        lastObstacleX = x;
        let type = Math.random() < 0.6 ? 'tree' : 'rock';
        obstacles.push(getObstacle(x, -50, type));
    }
    function spawnGate() { let gap = 100; let x = Math.random() * (W - gap - 120) + 60; gates.push(getGate(x, x+gap, -40)); }
    function spawnPowerup() {
        if (Math.random() > diffSettings[difficulty].powerupFreq) return;
        let x = Math.random() * (W - 80) + 40;
        let types = ['shield', 'speed', 'slowmo'];
        let type = types[Math.floor(Math.random() * types.length)];
        powerups.push(getPowerup(x, -40, type));
    }

    // ----- particles effects (advanced) -----
    function addParticles(x, y, color, count = 8, sizeRange = [2,5]) {
        for (let i=0; i<count; i++) {
            let p = particlePool.pop() || {};
            p.x = x + (Math.random() - 0.5)*20;
            p.y = y + (Math.random() - 0.5)*20;
            p.vx = (Math.random() - 0.5)*4;
            p.vy = (Math.random() - 1)*4 - 2;
            p.alpha = 1;
            p.color = color;
            p.size = Math.random() * (sizeRange[1]-sizeRange[0]) + sizeRange[0];
            p.life = 40;
            particles.push(p);
        }
    }
    function addSnowTrail(x, y) {
        if (player.grounded && Math.abs(player.vx) > 1.5) {
            addParticles(x-10, y+12, 'rgba(255,255,255,0.8)', 3, [2,4]);
        }
    }

    // ----- screen shake -----
    function shake(intensity = 5, duration = 200) {
        screenShake = intensity;
        setTimeout(() => { screenShake = 0; }, duration);
        canvas.style.transform = `translate(${Math.random()*intensity- intensity/2}px, ${Math.random()*intensity- intensity/2}px)`;
        setTimeout(() => canvas.style.transform = '', duration);
    }

    // ----- combo system -----
    function resetCombo() { combo = 1; updateComboUI(); if(comboTimeout) clearTimeout(comboTimeout); }
    function increaseCombo() { combo++; updateComboUI(); if(comboTimeout) clearTimeout(comboTimeout); comboTimeout = setTimeout(()=>{ combo = 1; updateComboUI(); }, 3000); }
    function updateComboUI() { comboDiv.innerHTML = `COMBO x<span>${combo}</span>`; comboDiv.style.transform = `scale(${1 + combo*0.05})`; setTimeout(()=> comboDiv.style.transform = '', 150); }

    // ----- powerups activation -----
    function activatePowerup(type) {
        player.activePowerup = type;
        if (type === 'shield') player.invincible = true;
        else if (type === 'speed') { currentSpeed *= 1.6; player.powerupTimer = 5000; }
        else if (type === 'slowmo') { currentSpeed *= 0.5; player.powerupTimer = 4000; }
        player.powerupTimer = 5000;
        updatePowerupUI();
        addParticles(player.x, player.y, '#ffd966', 20);
    }
    function updatePowerupUI() {
        const container = document.querySelector('.game-powerups') || (()=>{ let d=document.createElement('div'); d.className='game-powerups'; document.querySelector('.game-frame')?.prepend(d); return d; })();
        container.innerHTML = '';
        if (player.activePowerup && player.powerupTimer > 0) {
            let icon = player.activePowerup === 'shield' ? '🛡️' : (player.activePowerup === 'speed' ? '⚡' : '🐢');
            let div = document.createElement('div'); div.className = 'powerup-icon active'; div.innerHTML = `${icon} <span class="powerup-timer">${(player.powerupTimer/1000).toFixed(1)}s</span>`;
            container.appendChild(div);
        }
    }

    // ----- collision & feedback -----
    let hitStop = 0;
    function applyHitStop(duration = 80) { hitStop = duration; }
    function gameOver() {
        gameState = 'gameOver';
        if (animationId) cancelAnimationFrame(animationId);
        renderGameOver();
        Toast.show(`💥 انتهت اللعبة! نقاطك: ${Math.floor(score)}`, 'error', 4000);
    }
    function handleCollision() {
        if (player.invincible) return;
        shake(8, 300);
        applyHitStop(100);
        addParticles(player.x, player.y, '#ef4444', 30);
        gameOver();
    }

    // ----- update logic (physics, spawn, world) -----
    function updateGame() {
        if (hitStop > 0) { hitStop -= 16; return; }
        let settings = diffSettings[difficulty];
        currentSpeed = settings.baseSpeed + distance * settings.speedInc;
        if (player.activePowerup === 'speed') currentSpeed *= 1.4;
        if (player.activePowerup === 'slowmo') currentSpeed *= 0.6;
        distance += currentSpeed * 0.12;
        bgOffset += currentSpeed * 0.5;

        // Weather & level progression
        let newLevel = Math.floor(distance / 800) + 1;
        if (newLevel > levelProgression) { levelProgression = newLevel; changeWeather(); }

        // Player input
        let left = keys.left, right = keys.right, jump = keys.jump;
        let drift = Math.abs(player.vx) > 3 ? 0.98 : 0.96;
        if (left) player.vx -= 0.65;
        if (right) player.vx += 0.65;
        player.vx *= drift;
        player.x += player.vx;
        player.x = Math.max(35, Math.min(W - 35, player.x));

        if (jump && player.grounded) { player.vy = -9.5; player.grounded = false; addParticles(player.x, player.y+15, '#fff', 12); }
        player.vy += 0.5;
        player.y += player.vy;
        if (player.y >= H * 0.45) { player.y = H * 0.45; player.vy = 0; player.grounded = true; addSnowTrail(player.x, player.y); }
        player.rotation = player.vx * 0.1;

        // Powerup timer
        if (player.activePowerup) {
            player.powerupTimer -= 16;
            if (player.powerupTimer <= 0) {
                if (player.activePowerup === 'shield') player.invincible = false;
                else if (player.activePowerup === 'speed') currentSpeed /= 1.4;
                else if (player.activePowerup === 'slowmo') currentSpeed /= 0.6;
                player.activePowerup = null;
                updatePowerupUI();
            } else updatePowerupUI();
        }

        // Spawn
        if (Math.random() < settings.obstacleFreq) spawnObstacle();
        if (Math.random() < settings.gateFreq) spawnGate();
        spawnPowerup();

        // Update obstacles & collision
        for (let i=obstacles.length-1; i>=0; i--) {
            let o = obstacles[i];
            o.y += currentSpeed * 1.2;
            if (o.y > H+60) { recycleObstacle(o); obstacles.splice(i,1); continue; }
            if (player.grounded && !player.invincible) {
                let dx = Math.abs(player.x - o.x), dy = Math.abs(player.y - o.y);
                if (dx < 22 && dy < 28) handleCollision();
            }
        }
        // Gates & scoring
        for (let i=gates.length-1; i>=0; i--) {
            let g = gates[i];
            g.y += currentSpeed * 1.1;
            if (g.y > H+50) { recycleGate(g); gates.splice(i,1); continue; }
            if (!g.passed && g.y > player.y) {
                if (player.x > g.x && player.x < g.xR) {
                    g.passed = true;
                    let points = Math.floor(20 * settings.pointsMulti * combo);
                    score += points;
                    addParticles(player.x, player.y, '#ffd966', 10);
                    increaseCombo();
                    shake(2, 50);
                    updateUI();
                }
            }
        }
        // Powerups collection
        for (let i=powerups.length-1; i>=0; i--) {
            let p = powerups[i];
            p.y += currentSpeed * 1.0;
            if (p.y > H+40) { recyclePowerup(p); powerups.splice(i,1); continue; }
            let dx = Math.abs(player.x - p.x), dy = Math.abs(player.y - p.y);
            if (dx < 25 && dy < 25 && !p.collected) {
                p.collected = true;
                activatePowerup(p.type);
                addParticles(player.x, player.y, '#a0e0ff', 15);
                recyclePowerup(p); powerups.splice(i,1);
            }
        }

        // Particles update
        for (let i=particles.length-1; i>=0; i--) {
            let p = particles[i];
            p.x += p.vx; p.y += p.vy; p.vy += 0.1; p.alpha -= 0.03; p.life--;
            if (p.life <= 0 || p.alpha <= 0) { particlePool.push(p); particles.splice(i,1); }
        }

        score += currentSpeed * 0.06 * combo;
        updateUI();
    }

    function changeWeather() {
        let r = Math.random();
        if (levelProgression >= 3 && r < 0.3) weatherType = 'snowstorm';
        else if (levelProgression >= 5 && r < 0.5) weatherType = 'night';
        else weatherType = 'clear';
    }

    function updateUI() {
        document.getElementById('scoreDisplay').textContent = Math.floor(score);
        document.getElementById('distDisplay').textContent = Math.floor(distance)+'م';
        let lvl = Math.floor(distance/500)+1;
        document.getElementById('levelDisplay').textContent = lvl;
        if (score > highScore) { highScore = Math.floor(score); localStorage.setItem('skiHighScore', highScore); document.getElementById('highScoreDisplay').textContent = highScore; }
        let progress = Math.min((score / 500) * 100, 100);
        let fill = document.getElementById('gameProgressFill'); if(fill) fill.style.width = progress+'%';
        let label = document.getElementById('gameProgressLabel'); if(label) label.textContent = score>=500 ? '🎁 هدف الخصم اليومي تحقق!' : `❄️ ${Math.floor(500-score)} نقطة لفتح خصم 15%`;
        // Speed lines effect
        let speedPercent = Math.min((currentSpeed-2)/5, 1);
        speedLines.style.opacity = speedPercent * 0.6;
    }

    // ----- drawing (highly polished) -----
    function draw() {
        ctx.clearRect(0,0,W,H);
        drawSky();
        drawMountains();
        drawSnowGround();
        drawTrackLines();
        for (let g of gates) drawGate(g);
        for (let o of obstacles) drawObstacle(o);
        for (let p of powerups) drawPowerup(p);
        drawPlayer();
        drawParticles();
        drawWeatherEffects();
        if (screenShake) ctx.translate((Math.random()-0.5)*screenShake, (Math.random()-0.5)*screenShake);
    }
    function drawSky() {
        let grad = ctx.createLinearGradient(0,0,0,H); grad.addColorStop(0, weatherType==='night'?'#0a0a2a':'#0a1428'); grad.addColorStop(0.6, weatherType==='night'?'#1a1a4a':'#1a3050'); grad.addColorStop(1,'#2a4565');
        ctx.fillStyle=grad; ctx.fillRect(0,0,W,H);
        if(weatherType==='night') for(let i=0;i<100;i++){ ctx.fillStyle=`rgba(255,255,255,${Math.random()*0.5})`; ctx.beginPath(); ctx.arc(Math.random()*W, Math.random()*H*0.6, Math.random()*2,0,Math.PI*2); ctx.fill(); }
    }
    function drawMountains() {
        ctx.save(); ctx.globalAlpha=0.4;
        for(let i=0;i<3;i++){ ctx.beginPath(); let off = (bgOffset*(0.2+i*0.1))%(W*2); for(let x=0;x<=W+100;x+=50){ let y = H*0.5 + Math.sin(x*0.008+bgOffset*0.02)*30 + i*40; if(x===0) ctx.moveTo(x-off,y); else ctx.lineTo(x-off,y); } ctx.lineTo(W+100,H); ctx.lineTo(-100,H); ctx.fillStyle=`rgba(100,130,160,${0.2-i*0.05})`; ctx.fill(); }
        ctx.restore();
    }
    function drawSnowGround() {
        ctx.beginPath(); for(let x=0;x<=W+20;x+=30){ let y=H*0.75+Math.sin(x*0.02+bgOffset*0.03)*12; if(x===0) ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.lineTo(W,H); ctx.lineTo(0,H); ctx.fillStyle='#e8f4ff'; ctx.fill(); ctx.fillStyle='#c0d8f0'; for(let x=0;x<=W;x+=40){ let y=H*0.78+Math.sin(x*0.025+bgOffset*0.04)*8; ctx.beginPath(); ctx.ellipse(x,y,15,5,0,0,Math.PI*2); ctx.fill(); }
    }
    function drawTrackLines() { ctx.save(); ctx.globalAlpha=0.4; ctx.strokeStyle='#7ab8d9'; ctx.lineWidth=3; ctx.setLineDash([20,30]); let left=W/2-100, right=W/2+100; for(let y=0;y<H;y+=40){ ctx.beginPath(); ctx.moveTo(left,y); ctx.lineTo(left,y+20); ctx.moveTo(right,y); ctx.lineTo(right,y+20); ctx.stroke(); } ctx.restore(); }
    function drawGate(g) { ctx.save(); ctx.shadowBlur=6; ctx.fillStyle=g.passed?'#4caf50':'#ef4444'; ctx.fillRect(g.x-6,g.y-25,8,40); ctx.fillRect(g.xR-6,g.y-25,8,40); ctx.font='28px sans-serif'; ctx.fillText('🚩',g.x-12,g.y-28); ctx.fillText('🚩',g.xR-12,g.y-28); ctx.beginPath(); ctx.moveTo(g.x,g.y); ctx.lineTo(g.xR,g.y); ctx.strokeStyle=g.passed?'#4caf50':'#ef4444'; ctx.lineWidth=4; ctx.setLineDash([8,6]); ctx.stroke(); ctx.restore(); }
    function drawObstacle(o) { ctx.save(); ctx.translate(o.x,o.y); ctx.shadowBlur=6; if(o.type==='tree'){ ctx.fillStyle='#5d3a1a'; ctx.fillRect(-5,-5,10,20); ctx.fillStyle='#2d6a4f'; ctx.beginPath(); ctx.moveTo(0,-30); ctx.lineTo(-18,-5); ctx.lineTo(18,-5); ctx.fill(); ctx.fillStyle='#40916c'; ctx.beginPath(); ctx.moveTo(0,-20); ctx.lineTo(-14,5); ctx.lineTo(14,5); ctx.fill(); ctx.fillStyle='rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.arc(-8,-12,5,0,Math.PI*2); ctx.arc(8,-12,5,0,Math.PI*2); ctx.fill(); } else { ctx.fillStyle='#6c757d'; ctx.beginPath(); ctx.ellipse(0,0,18,12,0,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#495057'; ctx.beginPath(); ctx.ellipse(-4,-3,8,6,-0.3,0,Math.PI*2); ctx.fill(); ctx.fillStyle='rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(-2,-7,6,3,0,0,Math.PI*2); ctx.fill(); } ctx.restore(); }
    function drawPowerup(p) { ctx.save(); ctx.shadowBlur=8; ctx.fillStyle='#ffd966'; ctx.beginPath(); ctx.arc(p.x, p.y, 14, 0, Math.PI*2); ctx.fill(); ctx.fillStyle='#000'; ctx.font='20px sans-serif'; ctx.textAlign='center'; ctx.fillText(p.type==='shield'?'🛡️':(p.type==='speed'?'⚡':'🐢'), p.x, p.y+8); ctx.restore(); }
    function drawPlayer() { ctx.save(); ctx.translate(player.x, player.y); ctx.rotate(player.rotation); ctx.shadowBlur=8; if(player.grounded){ ctx.fillStyle='rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(0,18,18,6,0,0,Math.PI*2); ctx.fill(); } ctx.fillStyle='#c9a84c'; ctx.save(); ctx.rotate(-0.4); ctx.fillRect(-24,-16,12,5); ctx.restore(); ctx.save(); ctx.rotate(0.4); ctx.fillRect(12,-16,12,5); ctx.restore(); ctx.fillStyle='#1d4ed8'; ctx.beginPath(); ctx.roundRect(-12,-24,24,30,8); ctx.fill(); ctx.fillStyle='#ef4444'; ctx.fillRect(-12,-24,24,8); ctx.fillStyle='#facc15'; ctx.fillRect(-12,-16,24,3); ctx.strokeStyle='#94a3b8'; ctx.lineWidth=3; ctx.save(); ctx.rotate(-0.6); ctx.beginPath(); ctx.moveTo(-8,-8); ctx.lineTo(-20,8); ctx.stroke(); ctx.restore(); ctx.save(); ctx.rotate(0.6); ctx.beginPath(); ctx.moveTo(8,-8); ctx.lineTo(20,8); ctx.stroke(); ctx.restore(); ctx.fillStyle='#111827'; ctx.beginPath(); ctx.arc(0,-30,12,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#ef4444'; ctx.fillRect(-14,-38,28,8); ctx.fillStyle='rgba(125,212,252,0.9)'; ctx.beginPath(); ctx.ellipse(-5,-30,5,4,-0.1,0,Math.PI*2); ctx.ellipse(5,-30,5,4,0.1,0,Math.PI*2); ctx.fill(); ctx.fillStyle='#000'; ctx.beginPath(); ctx.arc(-5,-30,2,0,Math.PI*2); ctx.arc(5,-30,2,0,Math.PI*2); ctx.fill(); if(player.invincible){ ctx.globalAlpha=0.5; ctx.beginPath(); ctx.arc(0,-20,25,0,Math.PI*2); ctx.fillStyle='#ffd966'; ctx.fill(); } ctx.restore(); }
    function drawParticles() { for(let p of particles){ ctx.save(); ctx.globalAlpha=p.alpha; ctx.fillStyle=p.color; ctx.beginPath(); ctx.arc(p.x,p.y,p.size,0,Math.PI*2); ctx.fill(); ctx.restore(); } }
    function drawWeatherEffects() { if(weatherType==='snowstorm'){ for(let i=0;i<40;i++){ ctx.fillStyle='rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.arc(Math.random()*W, Math.random()*H, Math.random()*2+1,0,Math.PI*2); ctx.fill(); } } else if(weatherType==='night'){ ctx.fillStyle='rgba(0,0,0,0.3)'; ctx.fillRect(0,0,W,H); } }

    // ----- game flow (start, end, render idle, game over) -----
    let keys = { left: false, right: false, jump: false };
    function startGame() {
        gameState = 'playing';
        score = 0; distance = 0; combo = 1; player.x = W/2; player.y = H*0.45; player.vx = 0; player.vy = 0; player.grounded = true; player.invincible = false; player.activePowerup = null; obstacles = []; gates = []; powerups = []; particles = []; bgOffset = 0; weatherType = 'clear'; levelProgression = 1;
        updateUI(); resetCombo(); updatePowerupUI();
        function loop(){ if(gameState !== 'playing') return; updateGame(); draw(); animationId = requestAnimationFrame(loop); }
        loop();
    }
    function renderGameOver() { draw(); ctx.fillStyle='rgba(0,0,0,0.7)'; ctx.fillRect(0,0,W,H); ctx.font=`bold ${Math.floor(W*0.06)}px Tajawal`; ctx.fillStyle='#ef4444'; ctx.textAlign='center'; ctx.fillText('💥 انتهت اللعبة', W/2, H/2-60); ctx.font=`${Math.floor(W*0.04)}px Tajawal`; ctx.fillStyle='#c9a84c'; ctx.fillText(`النقاط: ${Math.floor(score)}`, W/2, H/2); ctx.fillStyle='#7ab8d9'; ctx.fillText(`المسافة: ${Math.floor(distance)}م`, W/2, H/2+50); let bw=200,bh=50,bx=W/2-bw/2,by=H/2+100; ctx.fillStyle='#4a8fc0'; ctx.beginPath(); ctx.roundRect(bx,by,bw,bh,25); ctx.fill(); ctx.fillStyle='#fff'; ctx.font=`bold ${Math.floor(W*0.035)}px Tajawal`; ctx.fillText('🔄 العب مرة أخرى', W/2, by+32); canvas.onclick = (e) => { let rect = canvas.getBoundingClientRect(); let cx = (e.clientX - rect.left)*(W/rect.width), cy = (e.clientY - rect.top)*(H/rect.height); if(cx>bx && cx<bx+bw && cy>by && cy<by+bh) { canvas.onclick = null; startGame(); } }; }
    function renderIdle() { draw(); ctx.fillStyle='rgba(0,0,0,0.6)'; ctx.fillRect(0,0,W,H); ctx.font=`bold ${Math.floor(W*0.06)}px Tajawal`; ctx.fillStyle='#e8f0ff'; ctx.textAlign='center'; ctx.fillText('⛷️ سباق التزلج', W/2, H/2-80); ctx.font=`${Math.floor(W*0.035)}px Tajawal`; ctx.fillStyle='#7ab8d9'; ctx.fillText('تجنب الأشجار والصخور، مر من البوابات', W/2, H/2-20); ctx.fillStyle='#6a849e'; ctx.fillText('استخدم الأسهم أو الأزرار للتحكم', W/2, H/2+20); let bw=200,bh=50,bx=W/2-bw/2,by=H/2+80; ctx.fillStyle='#4a8fc0'; ctx.beginPath(); ctx.roundRect(bx,by,bw,bh,25); ctx.fill(); ctx.fillStyle='#fff'; ctx.font=`bold ${Math.floor(W*0.035)}px Tajawal`; ctx.fillText('🎿 ابدأ!', W/2, by+32); canvas.onclick = (e) => { let rect = canvas.getBoundingClientRect(); let cx = (e.clientX - rect.left)*(W/rect.width), cy = (e.clientY - rect.top)*(H/rect.height); if(cx>bx && cx<bx+bw && cy>by && cy<by+bh) { canvas.onclick = null; startGame(); } }; }

    // ----- controls -----
    document.addEventListener('keydown', (e) => { if(document.activeElement.tagName === 'INPUT') return; let k=e.key; if(k==='ArrowLeft') keys.left=true; if(k==='ArrowRight') keys.right=true; if(k==='ArrowUp' || k===' ') keys.jump=true; e.preventDefault(); });
    document.addEventListener('keyup', (e) => { if(e.key==='ArrowLeft') keys.left=false; if(e.key==='ArrowRight') keys.right=false; if(e.key==='ArrowUp' || e.key===' ') keys.jump=false; });
    const leftBtn=document.getElementById('skiLeft'), rightBtn=document.getElementById('skiRight'), jumpBtn=document.getElementById('skiUp');
    if(leftBtn){ leftBtn.addEventListener('mousedown',()=>keys.left=true); leftBtn.addEventListener('mouseup',()=>keys.left=false); leftBtn.addEventListener('touchstart',(e)=>{e.preventDefault(); keys.left=true;}); leftBtn.addEventListener('touchend',()=>keys.left=false); }
    if(rightBtn){ rightBtn.addEventListener('mousedown',()=>keys.right=true); rightBtn.addEventListener('mouseup',()=>keys.right=false); rightBtn.addEventListener('touchstart',(e)=>{e.preventDefault(); keys.right=true;}); rightBtn.addEventListener('touchend',()=>keys.right=false); }
    if(jumpBtn){ jumpBtn.addEventListener('mousedown',()=>keys.jump=true); jumpBtn.addEventListener('mouseup',()=>keys.jump=false); jumpBtn.addEventListener('touchstart',(e)=>{e.preventDefault(); keys.jump=true;}); jumpBtn.addEventListener('touchend',()=>keys.jump=false); }
    document.querySelectorAll('.level-btn').forEach(btn=>{ btn.addEventListener('click',()=>{ document.querySelectorAll('.level-btn').forEach(b=>b.classList.remove('active')); btn.classList.add('active'); difficulty=btn.dataset.level; if(gameState!=='playing') renderIdle(); }); });
    document.getElementById('highScoreDisplay').textContent = highScore;
    renderIdle();
})();

// ----- Toast, Booking, Nav, etc (باقي الكود كما هو) -----
// (تم حذف الأجزاء المكررة للاختصار، ولكن يجب الاحتفاظ بباقي الكود الأصلي)
// ملاحظة: المساعد الآلي (AI Guide) وباقي الوظائف الأخرى تعمل كما هي.