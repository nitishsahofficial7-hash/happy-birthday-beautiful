(() => {
  'use strict';
  const C = window.CONFIG;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const PALETTE = ['#ff6fa8', '#ff9ec7', '#b18cff', '#8fd3ff', '#ffd166', '#7ee0b5', '#ffb4a2'];

  $$('.her-name').forEach(el => (el.textContent = C.herName));
  document.title = `Happy Birthday ${C.herName} 💖`;
  const P = C.photos || {};

  /* twinkling stars */
  const stars = $('#stars');
  for (let i = 0; i < 36; i++) {
    const s = document.createElement('span');
    s.textContent = pick(['✦', '✧', '·', '✦']);
    s.style.left = rand(0, 100) + '%';
    s.style.top = rand(0, 100) + '%';
    s.style.fontSize = rand(8, 18) + 'px';
    s.style.animationDelay = rand(-3, 0) + 's';
    s.style.animationDuration = rand(2, 4.5) + 's';
    stars.appendChild(s);
  }

  /* =====================================================
     Floating background hearts
     ===================================================== */
  const bg = $('#bg-hearts');
  setInterval(() => {
    if (document.hidden) return;
    const h = document.createElement('span');
    h.className = 'bg-heart';
    h.textContent = pick(['💖', '💕', '💗', '🌸', '✨', '💓', '🎀']);
    h.style.left = rand(0, 100) + 'vw';
    h.style.fontSize = rand(14, 34) + 'px';
    const dur = rand(9, 16);
    h.style.animationDuration = dur + 's';
    bg.appendChild(h);
    setTimeout(() => h.remove(), dur * 1000);
  }, 750);

  /* =====================================================
     FX canvas: confetti, bursts, fireworks
     ===================================================== */
  const fx = $('#fx');
  const ctx = fx.getContext('2d');
  let parts = [];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fx.width = innerWidth * dpr;
    fx.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener('resize', resize);
  resize();

  function heartPath(s) {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.3);
    ctx.bezierCurveTo(0, 0, -s * 0.5, 0, -s * 0.5, s * 0.3);
    ctx.bezierCurveTo(-s * 0.5, s * 0.6, 0, s * 0.8, 0, s);
    ctx.bezierCurveTo(0, s * 0.8, s * 0.5, s * 0.6, s * 0.5, s * 0.3);
    ctx.bezierCurveTo(s * 0.5, 0, 0, 0, 0, s * 0.3);
    ctx.fill();
  }

  function confetti(n = 160) {
    for (let i = 0; i < n; i++) {
      parts.push({
        x: rand(0, innerWidth), y: rand(-innerHeight * 0.5, -10),
        vx: rand(-1.5, 1.5), vy: rand(2, 5), g: 0.05, drag: 1,
        size: rand(7, 13), color: pick(PALETTE), rot: rand(0, 6), vr: rand(-0.2, 0.2),
        life: 1, decay: 0.0025, shape: Math.random() < 0.25 ? 'heart' : 'rect', sway: rand(0, 6)
      });
    }
  }

  function burst(x, y, n = 40, color) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), sp = rand(2, 7);
      parts.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 0.08, drag: 0.97,
        size: rand(6, 12), color: color || pick(PALETTE), rot: rand(0, 6), vr: rand(-0.1, 0.1),
        life: 1, decay: rand(0.012, 0.022), shape: Math.random() < 0.5 ? 'heart' : 'circle'
      });
    }
  }

  function fireworks(ms = 6000) {
    const end = Date.now() + ms;
    const iv = setInterval(() => {
      if (Date.now() > end) return clearInterval(iv);
      burst(rand(0.12, 0.88) * innerWidth, rand(0.12, 0.45) * innerHeight, 70, pick(PALETTE));
      sfx.sparkle();
    }, 500);
  }

  // sparkle trail that follows her finger / mouse
  let lastTrail = 0;
  addEventListener('pointermove', e => {
    const now = performance.now();
    if (now - lastTrail < 40 || parts.length > 400) return;
    lastTrail = now;
    parts.push({
      x: e.clientX, y: e.clientY, vx: rand(-0.6, 0.6), vy: rand(-0.4, 0.8), g: 0.02, drag: 0.98,
      size: rand(5, 9), color: pick(['#f7dc9c', '#ff8fb1', '#ffffff', '#e8457c']), rot: 0, vr: 0.05,
      life: 1, decay: 0.03, shape: Math.random() < 0.5 ? 'heart' : 'circle'
    });
  }, { passive: true });

  (function loop() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 40);
    for (const p of parts) {
      p.vx *= p.drag; p.vy *= p.drag;
      p.vy += p.g;
      p.x += p.vx + (p.sway !== undefined ? Math.sin((p.sway += 0.05)) * 0.6 : 0);
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= p.decay;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.5));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'rect') ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      else if (p.shape === 'heart') { ctx.translate(0, -p.size / 2); heartPath(p.size); }
      else { ctx.beginPath(); ctx.arc(0, 0, p.size / 2.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    requestAnimationFrame(loop);
  })();

  /* =====================================================
     Audio: music box synth, sound effects, music file
     ===================================================== */
  let actx, master, bgGain, noiseBuf;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  function ensureCtx() {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      actx = new AC();
      master = actx.createGain();
      master.gain.value = 0.6;
      master.connect(actx.destination);
      bgGain = actx.createGain();
      bgGain.gain.value = 0.7;
      bgGain.connect(master);
      noiseBuf = actx.createBuffer(1, actx.sampleRate * 0.5, actx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (actx.state === 'suspended') actx.resume();
    return true;
  }

  // a soft "music box" note
  function pluck(freq, t, dur, vol, dest) {
    const o = actx.createOscillator(), o2 = actx.createOscillator();
    const g = actx.createGain(), g2 = actx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    o2.type = 'triangle'; o2.frequency.value = freq * 2;
    g2.gain.value = 0.12;
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(dest);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.start(t); o2.start(t);
    o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }

  const sfx = {
    pop() {
      if (!actx) return;
      const t = actx.currentTime;
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(900, t);
      o.frequency.exponentialRampToValueAtTime(120, t + 0.12);
      g.gain.setValueAtTime(0.35, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + 0.2);
      this.noise(0.08, 2500, 0.25);
    },
    noise(dur, freq, vol) {
      if (!actx) return;
      const t = actx.currentTime;
      const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
      s.buffer = noiseBuf;
      f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      s.connect(f); f.connect(g); g.connect(master);
      s.start(t); s.stop(t + dur + 0.05);
    },
    blow() { this.noise(0.45, 700, 0.35); },
    ding(i = 0) {
      if (!actx) return;
      const notes = [84, 86, 88, 91, 93, 96];
      pluck(mtof(notes[i % notes.length]), actx.currentTime, 0.7, 0.3, master);
    },
    click() { if (actx) pluck(mtof(88), actx.currentTime, 0.25, 0.15, master); },
    sparkle() {
      if (!actx) return;
      const t = actx.currentTime, base = pick([84, 88, 91]);
      [0, 4, 7].forEach((iv, k) => pluck(mtof(base + iv), t + k * 0.06, 0.5, 0.08, master));
    }
  };

  // Original gentle background melody (music box style)
  const BEAT = 0.5;
  const MEL = [
    [76, 1], [79, 1], [84, 1], [79, 1],  [81, 1], [79, 1], [76, 2],
    [77, 1], [81, 1], [84, 1], [81, 1],  [79, 2], [74, 1], [71, 1],
    [76, 1], [79, 1], [84, 1], [88, 1],  [86, 1], [84, 1], [81, 2],
    [77, 1], [76, 1], [74, 1], [79, 1],  [72, 4]
  ];
  const CHORDS = [48, 45, 41, 43, 48, 41, 43, 48];
  const LOOP_BEATS = 34; // 32 beats + a little breath
  const EVENTS = [];
  { let b = 0; for (const [m, d] of MEL) { EVENTS.push({ t: b, m, d: Math.max(d * BEAT * 1.8, 1), v: 0.2 }); b += d; } }
  CHORDS.forEach((r, i) => [0, 7, 12, 7].forEach((iv, k) => EVENTS.push({ t: i * 4 + k, m: r + iv, d: 1.3, v: 0.08 })));
  EVENTS.sort((a, b) => a.t - b.t);

  let synthTimer = null, loopStart = 0, evIdx = 0;
  function scheduleSynth() {
    const now = actx.currentTime, ahead = now + 0.5;
    for (;;) {
      const e = EVENTS[evIdx], time = loopStart + e.t * BEAT;
      if (time > ahead) break;
      if (time > now - 0.05) pluck(mtof(e.m), time, e.d, e.v, bgGain);
      if (++evIdx >= EVENTS.length) { evIdx = 0; loopStart += LOOP_BEATS * BEAT; }
    }
  }
  function startSynth() {
    if (synthTimer || !ensureCtx()) return;
    loopStart = actx.currentTime + 0.15; evIdx = 0;
    scheduleSynth();
    synthTimer = setInterval(scheduleSynth, 100);
  }
  function stopSynth() { clearInterval(synthTimer); synthTimer = null; }

  const musicBtn = $('#music-btn');
  const Music = {
    on: false, mode: null, audio: null,
    start() {
      ensureCtx();
      this.on = true;
      if (C.musicFile && this.mode !== 'synth') {
        if (!this.audio) {
          this.audio = new Audio(C.musicFile);
          this.audio.loop = true;
          this.audio.volume = 0.55;
        }
        this.audio.play()
          .then(() => { this.mode = 'file'; })
          .catch(() => { this.mode = 'synth'; if (this.on) startSynth(); });
      } else {
        this.mode = 'synth';
        startSynth();
      }
      this.ui();
    },
    stop() {
      this.on = false;
      if (this.audio) this.audio.pause();
      stopSynth();
      this.ui();
    },
    toggle() { this.on ? this.stop() : this.start(); },
    duck(down) {
      if (this.audio && this.mode === 'file') this.audio.volume = down ? 0.08 : 0.55;
      if (bgGain) bgGain.gain.setTargetAtTime(down ? 0.08 : 0.7, actx.currentTime, 0.3);
    },
    ui() {
      musicBtn.classList.toggle('playing', this.on);
      musicBtn.setAttribute('aria-label', this.on ? 'Pause music' : 'Play music');
    }
  };
  musicBtn.addEventListener('click', () => Music.toggle());
  document.addEventListener('visibilitychange', () => {
    if (!Music.on) return;
    if (document.hidden) { if (Music.audio) Music.audio.pause(); stopSynth(); }
    else Music.start();
  });

  // Happy Birthday tune (public domain), played when the candles go out
  function playHappyBirthday() {
    if (!ensureCtx()) return 0;
    const HB = [
      [67, .75], [67, .25], [69, 1], [67, 1], [72, 1], [71, 2],
      [67, .75], [67, .25], [69, 1], [67, 1], [74, 1], [72, 2],
      [67, .75], [67, .25], [79, 1], [76, 1], [72, 1], [71, 1], [69, 2],
      [77, .75], [77, .25], [76, 1], [72, 1], [74, 1], [72, 3]
    ];
    const beat = 0.42;
    let t = actx.currentTime + 0.2;
    for (const [m, d] of HB) {
      pluck(mtof(m + 12), t, Math.max(d * beat * 1.6, 0.6), 0.3, master);
      pluck(mtof(m), t, Math.max(d * beat * 1.6, 0.6), 0.12, master);
      t += d * beat;
    }
    const total = (t - actx.currentTime) * 1000;
    Music.duck(true);
    setTimeout(() => Music.duck(false), total + 300);
    return total;
  }

  /* =====================================================
     Navigation
     ===================================================== */
  const ORDER = ['intro', 'p1', 'p2', 'p3', 'p4'];
  function go(id) {
    $$('.page').forEach(p => p.classList.toggle('active', p.id === id));
    const idx = ORDER.indexOf(id);
    $$('#progress i').forEach((d, k) => d.classList.toggle('on', k < idx));
    $('#progress').classList.toggle('hidden', idx === 0);
    $('#' + id).scrollTop = 0;
    if (id === 'p4') setTimeout(() => confetti(60), 500);
  }
  $$('[data-next]').forEach(b => b.addEventListener('click', () => { sfx.click(); go(b.dataset.next); }));

  /* intro envelope */
  if (P.intro) $('#intro-photo').src = P.intro;
  $('#seal').addEventListener('click', () => {
    const env = $('#env');
    if (env.classList.contains('open')) return;
    ensureCtx();
    Music.start();
    musicBtn.classList.remove('hidden');
    env.classList.add('open');
    sfx.sparkle();
    const r = env.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height * 0.58, 50);
    $('#intro-title').textContent = `Happy Birthday!`;
    $('#intro-eyebrow').textContent = 'Today is all about you';
    $('#intro-sub').textContent = 'I made you a few little surprises… ready? 🥺';
    setTimeout(() => {
      confetti(140);
      $('#begin-btn').classList.remove('hidden');
    }, 1700);
  });
  $('#begin-btn').addEventListener('click', () => { sfx.click(); go('p1'); });

  // preview helper for you: open index.html#p3 to jump straight to a page
  if (ORDER.includes(location.hash.slice(1))) {
    go(location.hash.slice(1));
    musicBtn.classList.remove('hidden');
  }

  /* =====================================================
     PAGE 1: Pop the balloons
     ===================================================== */
  (function balloons() {
    const msg = C.secretMessage.toUpperCase();
    const word = $('#secret-word'), area = $('#balloon-area');
    const slots = [], letterIdx = [];
    [...msg].forEach((ch, i) => {
      const s = document.createElement('div');
      s.className = 'slot' + (ch === ' ' ? ' space' : '');
      word.appendChild(s);
      slots.push(s);
      if (ch !== ' ') letterIdx.push(i);
    });
    // shuffle so the letters appear in a fun order
    const order = letterIdx.slice().sort(() => Math.random() - 0.5);
    let left = order.length;
    const total = order.length;
    const frame = $('.reveal-frame');
    const photo = $('#balloon-photo');
    if (P.balloon) photo.src = P.balloon;
    area.style.gridTemplateColumns = `repeat(${Math.min(5, Math.ceil(total / 2))}, 1fr)`;
    const updateReveal = () => {
      const k = left / total;
      photo.style.setProperty('--blur', (k * 18).toFixed(1) + 'px');
      frame.style.setProperty('--veil', (k * 0.95).toFixed(2));
    };
    updateReveal();

    order.forEach(i => {
      const b = document.createElement('div');
      b.className = 'balloon';
      b.style.setProperty('--c', pick(PALETTE));
      b.style.animationDelay = rand(-3, 0) + 's';
      b.style.animationDuration = rand(2.6, 3.6) + 's';
      b.setAttribute('role', 'button');
      b.setAttribute('aria-label', 'Pop balloon');
      b.addEventListener('pointerdown', () => {
        if (b.classList.contains('popped')) return;
        const r = b.getBoundingClientRect();
        b.classList.add('popped');
        sfx.pop();
        burst(r.left + r.width / 2, r.top + r.height / 2, 28, getComputedStyle(b).getPropertyValue('--c').trim());
        slots[i].textContent = msg[i];
        slots[i].classList.add('filled');
        left--;
        updateReveal();
        if (left === 0) {
          frame.classList.add('revealed');
          setTimeout(() => {
            confetti(180);
            sfx.sparkle();
            const done = $('#balloon-done');
            done.textContent = C.balloonDoneText;
            done.classList.remove('hidden');
            $('#p1 .next').classList.remove('hidden');
          }, 500);
        }
      });
      area.appendChild(b);
    });
  })();

  /* =====================================================
     PAGE 2: Blow out the candles
     ===================================================== */
  (function cake() {
    const wrap = $('#candles');
    const candles = [];
    for (let i = 0; i < Math.max(1, Math.min(C.candles || 5, 9)); i++) {
      const c = document.createElement('div');
      c.className = 'candle';
      c.style.background = `repeating-linear-gradient(45deg, #fff 0 6px, ${PALETTE[i % PALETTE.length]} 6px 12px)`;
      c.innerHTML = '<div class="flame"></div>';
      c.addEventListener('pointerdown', () => blowOut(c));
      wrap.appendChild(c);
      candles.push(c);
    }
    let finished = false;
    const lit = () => candles.filter(c => !c.classList.contains('out'));

    function blowOut(c) {
      if (!c || c.classList.contains('out')) return;
      ensureCtx();
      c.classList.add('out');
      sfx.blow();
      const smoke = document.createElement('div');
      smoke.className = 'smoke';
      c.appendChild(smoke);
      setTimeout(() => smoke.remove(), 1300);
      if (!lit().length && !finished) {
        finished = true;
        setTimeout(celebrate, 500);
      }
    }

    function celebrate() {
      $('#cake-hint').textContent = 'Happy Birthday to you! 🎶';
      $('#mic-btn').classList.add('hidden');
      playHappyBirthday();
      confetti(220);
      fireworks(3500);
      const m = $('#wish-msg');
      m.textContent = C.wishText;
      m.classList.remove('hidden');
      setTimeout(() => $('#p2 .next').classList.remove('hidden'), 1500);
    }

    const micBtn = $('#mic-btn');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) micBtn.classList.add('hidden');
    micBtn.addEventListener('click', async () => {
      try {
        ensureCtx();
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const src = actx.createMediaStreamSource(stream);
        const an = actx.createAnalyser();
        an.fftSize = 512;
        src.connect(an);
        const data = new Uint8Array(an.fftSize);
        micBtn.textContent = '🌬️ Listening… blow!';
        micBtn.disabled = true;
        let last = 0;
        (function tick() {
          if (!lit().length) { stream.getTracks().forEach(t => t.stop()); return; }
          an.getByteTimeDomainData(data);
          let sum = 0;
          for (const v of data) { const x = (v - 128) / 128; sum += x * x; }
          const rms = Math.sqrt(sum / data.length);
          if (rms > 0.16 && performance.now() - last > 140) {
            last = performance.now();
            blowOut(lit()[0]);
          }
          requestAnimationFrame(tick);
        })();
      } catch (e) {
        micBtn.textContent = 'No mic? Just tap the flames 🕯️';
        micBtn.disabled = true;
      }
    });
  })();

  /* =====================================================
     PAGE 3: Catch the hearts
     ===================================================== */
  (function game() {
    const area = $('#game'), basket = $('#basket'), scoreEl = $('#score');
    const goal = C.reasons.length;
    $('#goal').textContent = goal;
    scoreEl.textContent = `💖 0 / ${goal}`;
    if (P.game) $('#game-photo').src = P.game;
    basket.style.transform = `translateX(${area.clientWidth / 2 - 29}px)`;
    let running = false, caught = 0, hearts = [], bx = 0.5, lastT = 0, spawnAcc = 0;

    const setX = clientX => {
      const r = area.getBoundingClientRect();
      bx = Math.max(0.06, Math.min(0.94, (clientX - r.left) / r.width));
    };
    area.addEventListener('pointermove', e => setX(e.clientX));
    area.addEventListener('pointerdown', e => setX(e.clientX));
    addEventListener('keydown', e => {
      if (!running) return;
      if (e.key === 'ArrowLeft') bx = Math.max(0.06, bx - 0.06);
      if (e.key === 'ArrowRight') bx = Math.min(0.94, bx + 0.06);
    });

    function spawn() {
      const w = area.clientWidth;
      const el = document.createElement('div');
      el.className = 'fheart';
      el.textContent = pick(['💖', '💗', '💕', '💓', '❤️', '💝']);
      const h = { el, x: rand(24, w - 24), y: -40, v: rand(110, 190), wob: rand(0, 6), dead: false };
      // tapping a heart directly also counts (makes it easy on phones)
      el.addEventListener('pointerdown', e => { e.stopPropagation(); catchHeart(h); });
      area.appendChild(el);
      hearts.push(h);
    }

    function catchHeart(h) {
      if (h.dead || !running) return;
      h.dead = true;
      h.el.remove();
      const r = area.getBoundingClientRect();
      burst(r.left + h.x, r.top + h.y + 15, 22);
      sfx.ding(caught);
      caught++;
      scoreEl.textContent = `💖 ${caught} / ${goal}`;
      $('#meter-fill').style.width = (caught / goal) * 100 + '%';
      area.style.setProperty('--reveal', caught >= goal ? 1 : (caught / goal) * 0.6);
      const pop = $('#reason-pop');
      pop.innerHTML = '';
      const span = document.createElement('span');
      span.textContent = C.reasons[caught - 1];
      pop.appendChild(span);
      if (caught >= goal) finish();
    }

    function finish() {
      running = false;
      hearts.forEach(h => h.el.remove());
      hearts = [];
      confetti(200);
      sfx.sparkle();
      setTimeout(() => {
        $('#reason-pop').innerHTML = '<span>You caught all my love! 🥰</span>';
        const list = $('#reasons-list');
        list.innerHTML = '';
        C.reasons.forEach((r, i) => {
          const li = document.createElement('li');
          li.textContent = r;
          li.style.animationDelay = i * 0.12 + 's';
          list.appendChild(li);
        });
        list.classList.remove('hidden');
        $('#p3 .next').classList.remove('hidden');
      }, 700);
    }

    function frame(t) {
      if (!running) return;
      const dt = Math.min(0.05, (t - lastT) / 1000 || 0);
      lastT = t;
      const w = area.clientWidth, H = area.clientHeight;
      const basketX = bx * w;
      basket.style.transform = `translateX(${basketX - 29}px)`;

      spawnAcc += dt;
      if (spawnAcc > 0.85) { spawnAcc = 0; spawn(); }

      for (const h of hearts) {
        if (h.dead) continue;
        h.y += h.v * dt;
        h.wob += dt * 3;
        const x = h.x + Math.sin(h.wob) * 10;
        h.el.style.transform = `translate(${x - 17}px, ${h.y}px)`;
        // basket catch zone
        if (h.y + 30 > H - 66 && h.y < H - 20 && Math.abs(x - basketX) < 46) { h.x = x; catchHeart(h); }
        else if (h.y > H + 10) { h.dead = true; h.el.remove(); }
      }
      hearts = hearts.filter(h => !h.dead);
      requestAnimationFrame(frame);
    }

    $('#game-start').addEventListener('click', e => {
      e.stopPropagation();
      ensureCtx();
      sfx.click();
      $('#game-overlay').classList.add('hidden');
      running = true;
      lastT = performance.now();
      spawn();
      requestAnimationFrame(frame);
    });
  })();

  /* =====================================================
     PAGE 4: Polaroids, gift and the letter
     ===================================================== */
  (function memories() {
    const grid = $('#polaroids');
    C.memories.forEach(m => {
      const p = document.createElement('div');
      p.className = 'polaroid';
      p.style.transform = `rotate(${(grid.children.length % 2 ? 1 : -1) * rand(2, 5)}deg)`;
      p.innerHTML = `
        <div class="tape"></div>
        <div class="pol-inner">
          <div class="pol-front"><div class="ph">${m.emoji || '💖'}</div><p></p></div>
          <div class="pol-back"><span></span></div>
        </div>`;
      p.querySelector('.pol-front p').textContent = m.caption || '';
      p.querySelector('.pol-back span').textContent = m.note || '';
      if (m.photo) {
        const img = new Image();
        img.alt = m.caption || 'memory';
        img.onload = () => p.querySelector('.ph').replaceWith(img);
        img.src = m.photo;
      }
      p.addEventListener('click', () => { p.classList.toggle('flipped'); sfx.click(); });
      grid.appendChild(p);
    });
  })();

  (function giftAndLetter() {
    const gift = $('#gift'), hint = $('#gift-hint'), modal = $('#letter-modal');
    let taps = 0, opened = false, typed = false;
    gift.classList.add('wiggle');

    gift.addEventListener('click', () => {
      ensureCtx();
      if (opened) { openLetter(); return; }
      taps++;
      gift.classList.remove('wiggle', 'shake');
      void gift.offsetWidth;
      gift.classList.add('shake');
      sfx.ding(taps);
      const r = gift.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 15);
      hint.textContent = ['', 'Ooh… keep going! 👀', 'Almost there! 🤭'][taps] || hint.textContent;
      if (taps >= 3) {
        opened = true;
        gift.classList.add('open');
        $('#gift-photo').classList.add('show');
        hint.textContent = 'A little piece of us 💞';
        burst(r.left + r.width / 2, r.top + r.height / 2, 80);
        confetti(250);
        fireworks(8000);
        setTimeout(() => $('#read-letter').classList.remove('hidden'), 1200);
        setTimeout(openLetter, 3200);
      }
    });

    // photos for the gift + letter
    if (P.gift) $('#gift-img').src = P.gift;
    $('#gift-caption').textContent = C.giftCaption || '';
    if (P.letter) {
      $('#letter-img').src = P.letter;
      $('#modal-bg').style.backgroundImage = `url("${P.letter}")`;
    } else {
      $('.letter-photo').classList.add('hidden');
    }
    $('#gift-photo').addEventListener('click', () => opened && openLetter());
    $('#read-letter').addEventListener('click', openLetter);

    function openLetter() {
      if (!modal.classList.contains('hidden')) return;
      modal.classList.remove('hidden');
      if (!typed) { typed = true; typeLetter(); }
    }
    $('#letter-close').addEventListener('click', e => { e.stopPropagation(); modal.classList.add('hidden'); });
    $('#modal-bg').addEventListener('click', () => modal.classList.add('hidden'));
    $('#replay-btn').addEventListener('click', () => location.reload());

    function typeLetter() {
      const box = $('#letter-text'), letter = $('.letter');
      let pi = 0, ci = 0, p = null, skip = false;
      letter.addEventListener('click', () => { skip = true; });
      (function step() {
        if (pi >= C.letter.length) {
          const s = $('#signature');
          s.textContent = C.signature;
          s.classList.add('show');
          $('#replay-btn').classList.remove('hidden');
          confetti(120);
          return;
        }
        if (!p) { p = document.createElement('p'); p.className = 'typing'; box.appendChild(p); }
        const text = C.letter[pi];
        ci = skip ? text.length : ci + 1;
        p.textContent = text.slice(0, ci);
        letter.scrollTop = letter.scrollHeight;
        if (ci >= text.length) {
          p.classList.remove('typing');
          pi++; ci = 0; p = null;
          setTimeout(step, skip ? 0 : 450);
        } else {
          setTimeout(step, text[ci - 1] === ',' || text[ci - 1] === '.' ? 160 : 35);
        }
      })();
    }
  })();
})();
