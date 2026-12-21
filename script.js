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
  if (/[?&]still/.test(location.search)) document.documentElement.classList.add('still');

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
    h.textContent = pick(['💖', '💕', '💗', '💞', '✨', '💓', '⭐', '🌸']);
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

  /* ---------- the soft music box (plays after the song has faded out) ---------- */
  let userMuted = false; // she pressed pause: don't start anything by ourselves
  const Music = {
    on: false, mode: null, audio: null,
    start(fadeIn) {
      if (!ensureCtx()) return;
      this.on = true;
      if (fadeIn && bgGain) { bgGain.gain.cancelScheduledValues(actx.currentTime); bgGain.gain.setValueAtTime(0.0001, actx.currentTime); bgGain.gain.exponentialRampToValueAtTime(0.6, actx.currentTime + 5); }
      if (C.musicFile && this.mode !== 'synth') {
        if (!this.audio) { this.audio = new Audio(C.musicFile); this.audio.loop = true; this.audio.volume = 0.45; }
        this.audio.play().then(() => { this.mode = 'file'; }).catch(() => { this.mode = 'synth'; if (this.on) startSynth(); });
      } else { this.mode = 'synth'; startSynth(); }
      musicUI();
    },
    stop() { this.on = false; if (this.audio) this.audio.pause(); stopSynth(); musicUI(); },
    duck(down) {
      if (this.audio && this.mode === 'file') this.audio.volume = down ? 0.06 : 0.45;
      if (bgGain) bgGain.gain.setTargetAtTime(down ? 0.06 : 0.6, actx.currentTime, 0.3);
    }
  };

  /* ---------- the song, from YouTube (config: youtubeSong) ----------
     Starts on the very first page (browsers need one tap first), rises in gently,
     plays through the rose and the bouquet, then fades out as she goes to the cake. */
  const YT_ID = (() => {
    const s = String(C.youtubeSong || '').trim();
    const m = s.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/) || s.match(/^([\w-]{11})$/);
    return m ? m[1] : null;
  })();
  const SONG_VOL = Math.max(5, Math.min(100, C.songVolume || 35));
  const SONG_PAGES = ['landing', 'rose', 'bouquet'];
  const Tube = { player: null, ready: false, failed: !YT_ID };
  const Song = {
    state: 'idle', vol: 0, timer: null, want: false,
    setVol(v) { this.vol = v; if (Tube.ready) Tube.player.setVolume(Math.round(v)); },
    fade(to, ms, done) {
      clearInterval(this.timer);
      const from = this.vol, t0 = performance.now();
      this.timer = setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / ms), e = k * k * (3 - 2 * k);
        this.setVol(from + (to - from) * e);
        if (k >= 1) { clearInterval(this.timer); if (done) done(); }
      }, 50);
    },
    play() { // call from a tap
      if (this.state === 'playing' || this.state === 'done') return;
      if (Tube.failed) { this.state = 'done'; Music.start(true); return; }
      const fresh = this.state === 'idle';
      this.state = 'playing'; userMuted = false;
      if (Tube.ready) { this.setVol(fresh ? 0 : this.vol); Tube.player.playVideo(); } else this.want = true;
      this.fade(SONG_VOL, fresh ? 5000 : 1500);
      clearTimeout(this.check); // if YouTube never starts, the music box steps in
      this.check = setTimeout(() => {
        const st = Tube.ready ? Tube.player.getPlayerState() : -2;
        if (this.state === 'playing' && st !== 1 && st !== 3) { this.state = 'done'; Music.start(true); }
      }, 10000);
      musicUI();
    },
    pause() {
      if (this.state !== 'playing') return;
      this.state = 'paused';
      this.fade(0, 600, () => { if (Tube.ready) Tube.player.pauseVideo(); });
      musicUI();
    },
    end() { // slow fade out, then the music box rises in
      if (this.state === 'done') return;
      const was = this.state;
      this.state = 'done';
      musicUI();
      if (was !== 'playing') return;
      this.fade(0, 4500, () => {
        if (Tube.ready) Tube.player.pauseVideo();
        if (!userMuted) Music.start(true);
      });
    }
  };
  if (YT_ID) {
    window.onYouTubeIframeAPIReady = () => {
      const start = Math.max(0, C.youtubeStart | 0);
      Tube.player = new YT.Player('yt-player', {
        width: 200, height: 200, videoId: YT_ID, host: 'https://www.youtube-nocookie.com',
        playerVars: { autoplay: 0, controls: 0, disablekb: 1, fs: 0, rel: 0, iv_load_policy: 3, playsinline: 1, start },
        events: {
          onReady: () => {
            Tube.ready = true;
            Tube.player.setVolume(Math.round(Song.vol));
            if (Song.want && Song.state === 'playing') Tube.player.playVideo();
          },
          onStateChange: e => { if (e.data === YT.PlayerState.ENDED && Song.state === 'playing') { Tube.player.seekTo(start, true); Tube.player.playVideo(); } },
          onError: () => { Tube.failed = true; if (Song.state === 'playing') { Song.state = 'done'; Music.start(true); } }
        }
      });
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.onerror = () => { Tube.failed = true; };
    document.head.appendChild(tag);
  }

  function musicUI() {
    const on = Song.state === 'playing' || Music.on;
    musicBtn.classList.toggle('playing', on);
    musicBtn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
  }
  musicBtn.addEventListener('click', e => {
    e.stopPropagation();
    if (Song.state === 'playing') { Song.pause(); userMuted = true; }
    else if (Song.state === 'paused' || (Song.state === 'idle' && SONG_PAGES.includes(($('.page.active') || {}).id))) Song.play();
    else if (Music.on) { Music.stop(); userMuted = true; }
    else { userMuted = false; Music.start(); }
  });
  if (/[?&]debug/.test(location.search)) window.__music = { Music, Tube, Song };

  // the first tap anywhere starts the song (browsers don't allow sound before a tap)
  let tapped = false;
  const firstTap = () => {
    if (tapped) return;
    tapped = true;
    ensureCtx();
    musicBtn.classList.remove('hidden');
    const hint = $('#tap-hint'); if (hint) hint.classList.add('gone');
    const page = ($('.page.active') || {}).id;
    if (Song.state === 'idle' && SONG_PAGES.includes(page)) Song.play();
    else if (Song.state !== 'playing' && !Music.on) Music.start(true);
  };
  ['pointerup', 'click', 'keydown', 'touchend'].forEach(ev => addEventListener(ev, firstTap, { capture: true }));

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (Song.state === 'playing' && Tube.ready) Tube.player.pauseVideo();
      if (Music.on) { if (Music.audio) Music.audio.pause(); stopSynth(); }
    } else {
      if (Song.state === 'playing' && Tube.ready) Tube.player.playVideo();
      if (Music.on) Music.start();
    }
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
  const ORDER = ['landing', 'rose', 'bouquet', 'cake', 'cut', 'memories', 'wish'];
  let startRose = null;
  const onEnter = {};
  function go(id) {
    $$('.page').forEach(p => p.classList.toggle('active', p.id === id));
    if (id === 'rose' && startRose) startRose();
    if (onEnter[id]) onEnter[id]();
    if (!SONG_PAGES.includes(id)) Song.end(); // the song fades out after the bouquet
    const idx = ORDER.indexOf(id) - 1; // landing + rose come before the 5 story pages
    $$('#progress i').forEach((d, k) => d.classList.toggle('on', k < idx));
    $('#progress').classList.toggle('hidden', idx <= 0);
    $('#' + id).scrollTop = 0;
  }
  $$('[data-next]').forEach(b => b.addEventListener('click', () => { sfx.click(); go(b.dataset.next); }));

  /* =====================================================
     LANDING: small hearts gather into her photo, then her eyes blink
     ===================================================== */
  (function landing() {
    const sec = $('#landing');
    if (!sec || !P.landing) { if (sec) sec.remove(); setTimeout(() => go('rose')); return; }
    const cv = $('#land-canvas'), lc = cv.getContext('2d');
    const frameEl = $('#land-frame');
    $('#land-eyebrow').textContent = C.landingLine || '';

    // Eye positions in the original 768x245 photo (centre, half-width, half-height, tilt)
    const SRC_H = 245;
    // band = how much eyelid skin above the eye gets stretched down to close it
    const EYES = [
      { cx: 466, cy: 147, rx: 52, ry: 17, a: 0.34, band: 12, gap: 7 },
      { cx: 645, cy: 184, rx: 47, ry: 19, a: 0.04, band: 12, gap: 9 }
    ];
    const lidCanvas = document.createElement('canvas');
    const lo = lidCanvas.getContext('2d');
    const HEART = new Path2D('M0,0.3 C0,0 -0.5,0 -0.5,0.3 C-0.5,0.6 0,0.8 0,1 C0,0.8 0.5,0.6 0.5,0.3 C0.5,0 0,0 0,0.3 Z');
    const PINKS = ['#ff8fb1', '#e8457c', '#ffc2d5', '#f7dc9c', '#c9b0ff'];
    const debugClosed = /[?&]closed/.test(location.search);
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    const img = new Image();
    let crop = { sx: 0, sw: 768 }, rect = null, dpr = 1, W = 0, H = 0;
    let parts = [], t0 = 0, running = true, textShown = false, settleT = 0;
    let nextBlink = 0, blinkStart = -1, doubleBlink = false;

    function layout() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      // on tall phone screens, trim the left side (teddy) so her eyes + flower stay big
      crop = W < H * 0.9 ? { sx: 230, sw: 538 } : { sx: 0, sw: 768 };
      frameEl.style.aspectRatio = `${crop.sw} / ${SRC_H}`;
      const r = frameEl.getBoundingClientRect();
      rect = { x: r.left, y: r.top, w: r.width, h: r.height };
    }

    // Small canvas, one pixel per heart: the photo (with eyelids drawn on it during a blink)
    // is drawn here and each heart takes the colour of its pixel.
    const sampleCv = document.createElement('canvas');
    const sc = sampleCv.getContext('2d', { willReadFrequently: true });
    let canSample = false;

    function sample(b) {
      const cols = sampleCv.width, rows = sampleCv.height;
      sc.setTransform(1, 0, 0, 1, 0, 0);
      sc.clearRect(0, 0, cols, rows);
      sc.setTransform(cols / crop.sw, 0, 0, rows / SRC_H, -crop.sx * cols / crop.sw, 0);
      sc.imageSmoothingEnabled = true;
      sc.imageSmoothingQuality = 'high';
      sc.drawImage(img, 0, 0);
      if (b > 0) EYES.forEach(e => drawLid(e, b, sc));
      try { return sc.getImageData(0, 0, cols, rows).data; } catch (e) { return null; } // local file: no colours
    }

    function build() {
      // more, smaller hearts = a clearer picture (phones get fewer so it stays smooth)
      const step = Math.max(3.5, rect.w / (W < 600 ? 92 : 170));
      const cols = Math.round(rect.w / step), rows = Math.round(rect.h / step);
      sampleCv.width = cols; sampleCv.height = rows;
      const data = sample(0);
      canSample = !!data;
      parts = [];
      cacheKey = '';
      settleT = 0;
      const cw = rect.w / cols, ch = rect.h / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const i = (r * cols + c) * 4;
          const col = data ? `rgb(${data[i]},${data[i + 1]},${data[i + 2]})` : pick(PINKS);
          parts.push({
            u: (c + 0.5) / cols, v: (r + 0.5) / rows, // target, relative to the photo frame
            x0: rand(-0.15, 1.15) * W, y0: rand(-0.1, 1.25) * H,
            delay: rand(0, 1.0) + Math.abs(c / cols - 0.5) * 0.7,
            dur: rand(1.2, 1.8), wob: rand(0, 6.28), szf: (Math.max(cw, ch) * 1.28) / rect.w,
            col, pink: pick(PINKS)
          });
          const last = parts[parts.length - 1];
          settleT = Math.max(settleT, last.delay + last.dur);
        }
      }
    }

    const clamp01 = v => Math.max(0, Math.min(1, v));
    const easeOut = v => 1 - Math.pow(1 - v, 3);

    function blinkAmount(now) {
      if (debugClosed) return 1;
      if (blinkStart < 0) return 0;
      // a slow, gentle blink: ~0.35s closing, rests closed, ~0.5s opening
      const t = (now - blinkStart) / 1000;
      const smooth = v => v * v * (3 - 2 * v);
      if (t < 0.35) return smooth(t / 0.35);
      if (t < 0.6) return 1;
      if (t < 1.1) return 1 - smooth((t - 0.6) / 0.5);
      blinkStart = -1;
      if (doubleBlink) { doubleBlink = false; nextBlink = now + 300; }
      return 0;
    }

    // The closing eyelid is her real lid skin (the band just above the eye) stretched
    // down over the eye, with soft edges and a lash line, drawn in the eye's own tilted frame.
    function drawLid(e, b, ctx) {
      if (b <= 0.02) return;
      const S = 3, pad = 8;
      const hw = e.rx + pad, hh = e.ry + pad + e.band + e.gap;
      lidCanvas.width = hw * 2 * S;
      lidCanvas.height = hh * 2 * S;
      lo.setTransform(S, 0, 0, S, hw * S, hh * S); // local eye coords, origin = eye centre

      // lower edge of the lid travels from the top of the eye to its bottom
      const edge = -e.ry - 2 + b * (2 * e.ry + 5);
      const lrx = e.rx * 1.6, lry = e.ry * 1.8, ly = edge - lry;

      // 1) stretched skin, clipped to the lid shape
      lo.save();
      lo.beginPath();
      lo.ellipse(0, ly, lrx, lry, 0, 0, Math.PI * 2);
      lo.clip();
      // skin band sits a little above the lash line (gap) so no lashes get stretched
      const y0 = -e.ry - e.gap - e.band;
      const srcBottom = Math.min(edge, -e.ry - e.gap);
      const k = (edge - y0) / (srcBottom - y0);
      lo.translate(0, y0); lo.scale(1, Math.max(1, k)); lo.translate(0, -y0);
      lo.rotate(-e.a);
      lo.translate(-e.cx, -e.cy);
      lo.filter = `blur(${Math.min(2.2, (k - 1) * 1.2) * S}px)`; // eyelid skin is smooth: hide stretch streaks
      lo.drawImage(img, 0, 0);
      lo.filter = 'none';
      lo.restore();

      // 2) a touch of shadow near the lash line so the lid looks rounded
      lo.save();
      lo.beginPath();
      lo.ellipse(0, ly, lrx, lry, 0, 0, Math.PI * 2);
      lo.clip();
      const sh = lo.createLinearGradient(0, edge - 9, 0, edge);
      sh.addColorStop(0, 'rgba(60,30,20,0)');
      sh.addColorStop(1, 'rgba(60,30,20,.35)');
      lo.fillStyle = sh;
      lo.fillRect(-hw, edge - 9, hw * 2, 10);
      lo.restore();

      // 3) lashes along the closing edge
      lo.save();
      lo.strokeStyle = 'rgba(25,12,8,.95)';
      lo.lineCap = 'round';
      lo.lineWidth = 2.4;
      lo.beginPath();
      lo.ellipse(0, ly, lrx, lry, 0, 0.16 * Math.PI, 0.84 * Math.PI);
      lo.stroke();
      if (b > 0.6) {
        lo.lineWidth = 1.1;
        lo.globalAlpha = (b - 0.6) / 0.4;
        for (let i = -4; i <= 4; i++) {
          const ang = Math.PI / 2 - i * 0.075;
          const px = lrx * Math.cos(ang), py = ly + lry * Math.sin(ang);
          lo.beginPath();
          lo.moveTo(px, py);
          lo.lineTo(px - i * 0.9, py + 4.5);
          lo.stroke();
        }
      }
      lo.restore();

      // 4) feather the outside so it melts into the surrounding skin
      lo.save();
      lo.globalCompositeOperation = 'destination-in';
      lo.filter = `blur(${2 * S}px)`;
      lo.fillStyle = '#000';
      lo.beginPath();
      const up = e.band + e.gap;
      lo.ellipse(0, -up * 0.4, e.rx + 2, e.ry + up * 0.6 + 3, 0, 0, Math.PI * 2);
      lo.fill();
      lo.restore();

      ctx.save();
      ctx.translate(e.cx, e.cy);
      ctx.rotate(e.a);
      ctx.drawImage(lidCanvas, -hw, -hh, hw * 2, hh * 2);
      ctx.restore();
    }

    // recolour the hearts while her eyes blink; returns true while the eyes are moving
    let lastB = 0;
    function updateBlink(now) {
      const b = blinkAmount(now);
      if (!canSample || (b === 0 && lastB === 0)) return false;
      lastB = b;
      const data = sample(b);
      if (!data) return false;
      for (let i = 0; i < parts.length; i++) {
        const j = i * 4;
        parts[i].col = `rgb(${data[j]},${data[j + 1]},${data[j + 2]})`;
      }
      return true;
    }

    function drawHearts(ctx, t) {
      for (const p of parts) {
        const k = clamp01((t - p.delay) / p.dur), e = easeOut(k);
        const tx = rect.x + p.u * rect.w, ty = rect.y + p.v * rect.h;
        const x = p.x0 + (tx - p.x0) * e + Math.sin(p.wob + t * 3) * 14 * (1 - e);
        const y = p.y0 + (ty - p.y0) * e + Math.cos(p.wob + t * 2) * 10 * (1 - e);
        const size = p.szf * rect.w * (0.35 + 0.65 * e);
        ctx.globalAlpha = 0.35 + 0.65 * Math.min(1, k * 2);
        ctx.fillStyle = k > 0.6 ? p.col : p.pink;
        ctx.setTransform(dpr * size, 0, 0, dpr * size, dpr * x, dpr * (y - size * 0.55));
        ctx.fill(HEART);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalAlpha = 1;
    }

    // Once every heart has landed, the picture is drawn once into a cache and reused,
    // so the page stays smooth on phones. It's only redrawn while she blinks.
    const cacheCv = document.createElement('canvas');
    const cc = cacheCv.getContext('2d');
    let cacheKey = '';

    function frame(now) {
      if (!running) return;
      const t = (now - t0) / 1000;
      // re-measure the frame every time: fonts loading or text appearing can shift it
      const r = frameEl.getBoundingClientRect();
      rect = { x: r.left, y: r.top, w: r.width, h: r.height };
      lc.setTransform(dpr, 0, 0, dpr, 0, 0);
      lc.clearRect(0, 0, W, H);

      // the picture stays made of hearts; only the eye hearts change when she blinks
      const blinking = textShown && updateBlink(now);
      const settled = t > settleT;

      if (!settled || blinking) {
        drawHearts(lc, t);
      } else {
        const key = [Math.round(rect.x), Math.round(rect.y), Math.round(rect.w), W, H, dpr].join();
        if (key !== cacheKey) {
          cacheKey = key;
          cacheCv.width = W * dpr; cacheCv.height = H * dpr;
          cc.setTransform(dpr, 0, 0, dpr, 0, 0);
          drawHearts(cc, t);
        }
        lc.setTransform(1, 0, 0, 1, 0, 0);
        lc.drawImage(cacheCv, 0, 0);
        lc.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      if (t > 3.4 && !textShown) {
        textShown = true;
        $('#land-eyebrow').classList.add('show');
        $('#land-text').classList.add('show');
        nextBlink = now + 1200;
      }
      // slow, natural blinking every 3.5–6.5s, now and then a soft double blink
      if (textShown && blinkStart < 0 && now >= nextBlink) {
        blinkStart = now;
        if (!doubleBlink) {
          nextBlink = now + rand(3500, 6500);
          doubleBlink = Math.random() < 0.15;
        }
      }
      requestAnimationFrame(frame);
    }

    function start() {
      layout();
      build();
      // preview helper: index.html?t=2 jumps the animation to second 2
      const seek = parseFloat(new URLSearchParams(location.search).get('t')) || 0;
      t0 = performance.now() - (reduce ? 6000 : seek * 1000);
      requestAnimationFrame(frame);
    }

    addEventListener('resize', () => {
      if (!running) return;
      layout();
      if ((performance.now() - t0) / 1000 < 3.6) build();
    });

    // a tap while the hearts are still gathering skips ahead to the photo
    sec.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      const t = (performance.now() - t0) / 1000;
      if (t < 3.0) t0 = performance.now() - 3000;
    });

    $('#land-btn').addEventListener('click', () => {
      ensureCtx();
      Song.play();
      musicBtn.classList.remove('hidden');
      sfx.sparkle();
      go('rose');
      setTimeout(() => { running = false; }, 900);
    });

    img.onload = start;
    img.onerror = () => { sec.remove(); go('rose'); };
    img.src = P.landing;
  })();

  /* =====================================================
     ROSE: a rose woven from "I love you" in many languages.
     It grows (stem → leaves → bloom); tap it to zoom in and read.
     ===================================================== */
  (function rosePage() {
    const sec = $('#rose');
    if (!sec) return;
    const cv = $('#rose-canvas'), rc = cv.getContext('2d');
    const clamp01 = v => Math.max(0, Math.min(1, v));
    const FONT = 'Nunito, "Noto Sans", "Segoe UI", "Nirmala UI", system-ui, sans-serif';

    const LOVE = [
      ['English', 'I love you'], ['Bengali', 'আমি তোমাকে ভালোবাসি'], ['Hindi', 'मैं तुमसे प्यार करता हूँ'],
      ['Urdu', 'میں تم سے محبت کرتا ہوں'], ['Tamil', 'நான் உன்னை காதலிக்கிறேன்'], ['Telugu', 'నేను నిన్ను ప్రేమిస్తున్నాను'],
      ['Kannada', 'ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ'], ['Malayalam', 'ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു'], ['Marathi', 'मी तुझ्यावर प्रेम करतो'],
      ['Gujarati', 'હું તને પ્રેમ કરું છું'], ['Punjabi', 'ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ'], ['Odia', 'ମୁଁ ତୁମକୁ ଭଲ ପାଏ'],
      ['Assamese', 'মই তোমাক ভাল পাওঁ'], ['Nepali', 'म तिमीलाई माया गर्छु'], ['Sinhala', 'මම ඔයාට ආදරෙයි'],
      ['French', "Je t'aime"], ['Spanish', 'Te amo'], ['Portuguese', 'Eu te amo'], ['Italian', 'Ti amo'],
      ['German', 'Ich liebe dich'], ['Dutch', 'Ik hou van jou'], ['Swedish', 'Jag älskar dig'], ['Norwegian', 'Jeg elsker deg'],
      ['Danish', 'Jeg elsker dig'], ['Finnish', 'Minä rakastan sinua'], ['Icelandic', 'Ég elska þig'], ['Polish', 'Kocham cię'],
      ['Czech', 'Miluji tě'], ['Slovak', 'Ľúbim ťa'], ['Hungarian', 'Szeretlek'], ['Romanian', 'Te iubesc'],
      ['Greek', "Σ' αγαπώ"], ['Russian', 'Я тебя люблю'], ['Ukrainian', 'Я тебе кохаю'], ['Bulgarian', 'Обичам те'],
      ['Serbian', 'Волим те'], ['Croatian', 'Volim te'], ['Turkish', 'Seni seviyorum'], ['Arabic', 'أحبك'],
      ['Hebrew', 'אני אוהב אותך'], ['Persian', 'دوستت دارم'], ['Japanese', '愛してる'], ['Mandarin', '我爱你'],
      ['Cantonese', '我愛你'], ['Korean', '사랑해'], ['Vietnamese', 'Anh yêu em'], ['Thai', 'ฉันรักเธอ'],
      ['Indonesian', 'Aku cinta kamu'], ['Malay', 'Saya cintakan awak'], ['Filipino', 'Mahal kita'], ['Swahili', 'Nakupenda'],
      ['Zulu', 'Ngiyakuthanda'], ['Xhosa', 'Ndiyakuthanda'], ['Afrikaans', 'Ek is lief vir jou'], ['Amharic', 'እወድሻለሁ'],
      ['Yoruba', 'Mo nifẹ rẹ'], ['Igbo', "A hụrụ m gị n'anya"], ['Somali', 'Waan ku jeclahay'], ['Malagasy', 'Tiako ianao'],
      ['Hawaiian', 'Aloha au iā ʻoe'], ['Māori', 'Kei te aroha au ki a koe'], ['Samoan', 'Ou te alofa ia te oe'],
      ['Irish', 'Is breá liom thú'], ['Welsh', "Rwy'n dy garu di"], ['Scottish Gaelic', 'Tha gaol agam ort'],
      ['Esperanto', 'Mi amas vin'], ['Latin', 'Te amo'], ['Lithuanian', 'Aš tave myliu'], ['Latvian', 'Es tevi mīlu'],
      ['Estonian', 'Ma armastan sind'], ['Albanian', 'Të dua'], ['Armenian', 'Ես քեզ սիրում եմ'], ['Georgian', 'მიყვარხარ'],
      ['Khmer', 'ខ្ញុំស្រលាញ់អ្នក'], ['Burmese', 'ချစ်တယ်'], ['Lao', 'ຂ້ອຍຮັກເຈົ້າ'], ['Mongolian', 'Би чамд хайртай'],
      ['Kazakh', 'Мен сені жақсы көремін'], ['Uzbek', 'Men seni sevaman'], ['Azerbaijani', 'Mən səni sevirəm'],
      ['Kurdish', 'Ez ji te hez dikim'], ['Pashto', 'زه تا سره مینه لرم'], ['Catalan', "T'estimo"], ['Basque', 'Maite zaitut'],
      ['Galician', 'Quérote']
    ];

    /* ---------- phrases + measuring ---------- */
    const meas = document.createElement('canvas').getContext('2d');
    meas.font = `100px ${FONT}`;
    const widths = new Map();
    const textW = s => { let w = widths.get(s); if (w === undefined) { w = meas.measureText(s).width / 100; widths.set(s, w); } return w; };
    const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    let deck = [], di = 0;
    const nextPhrase = () => { if (di >= deck.length) { deck = shuffle(LOVE.map((_, i) => i)); di = 0; } return LOVE[deck[di++]]; };
    const normAng = a => { while (a > Math.PI / 2) a -= Math.PI; while (a < -Math.PI / 2) a += Math.PI; return a; };

    /* ---------- the rose, as phrases written along curves (world units, y down) ---------- */
    let items = [];
    function along(fn, o) {
      const N = 180, pts = [];
      let L = 0, prev = fn(0);
      pts.push([prev[0], prev[1], 0]);
      for (let i = 1; i <= N; i++) {
        const p = fn(i / N);
        L += Math.hypot(p[0] - prev[0], p[1] - prev[1]);
        pts.push([p[0], p[1], L]);
        prev = p;
      }
      if (L < o.size * 4) return;
      let seg = 1, s = (o.s0Frac || 0) * L + rand(0, o.size * 2.5);
      for (;;) {
        const [lang, text] = nextPhrase();
        const w = textW(text) * o.size;
        if (s + w > L) break;
        const sc = s + w / 2;
        while (seg < N && pts[seg][2] < sc) seg++;
        const a = pts[seg - 1], b = pts[seg], f = (sc - a[2]) / Math.max(1e-6, b[2] - a[2]);
        items.push({
          x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f,
          a: normAng(Math.atan2(b[1] - a[1], b[0] - a[0])),
          text, lang, size: o.size, color: typeof o.color === 'function' ? o.color(sc / L) : o.color,
          at: o.t0 + (o.t1 - o.t0) * (o.timeBy ? o.timeBy(sc / L) : sc / L), z: o.z, bloom: !!o.bloom
        });
        s += w + o.size * 0.9;
      }
    }

    // classic long-stem rose: bloom on top, long thin stem, compound leaves
    const STEM_BOTTOM = 540, STEM_TOP = -195;
    const stemX = t => 10 * Math.sin(t * Math.PI * 1.2 + 0.3) - 10 * Math.sin(0.3);
    const stemY = t => STEM_BOTTOM + (STEM_TOP - STEM_BOTTOM) * t;
    const tAtY = y => (y - STEM_BOTTOM) / (STEM_TOP - STEM_BOTTOM);
    const mixHex = (a, b, k) => {
      const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
      const ch = sh => Math.round(((pa >> sh) & 255) + ((((pb >> sh) & 255) - ((pa >> sh) & 255)) * k));
      return '#' + [ch(16), ch(8), ch(0)].map(v => v.toString(16).padStart(2, '0')).join('');
    };

    function buildRose() {
      items = [];
      // stem: a few thin strands, growing upward
      [-4.5, -1.5, 1.5, 4.5].forEach((d, i) => along(
        u => [stemX(u) + d, stemY(u)],
        { size: 6, color: i === 1 || i === 2 ? '#7fdca8' : '#3f9e6f', t0: 0.2, t1: 2.2, z: 1 }
      ));

      // one leaflet: a solid green body with text veins running tip-ward
      const leaflet = (bx, by, ang, len, wid, t0, z) => {
        const dx = Math.cos(ang), dy = Math.sin(ang), nx = -dy, ny = dx;
        const droop = 0.12 * len;
        const P = (t, w) => [bx + dx * len * t + nx * w, by + dy * len * t + ny * w + droop * t * t];
        const half = t => wid / 2 * Math.pow(Math.sin(Math.PI * Math.min(1, t)), 0.8) * (t < 0.45 ? 1 : 1 - 0.25 * (t - 0.45));
        const pts = [];
        for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push(P(t, -half(t))); }
        for (let i = 30; i >= 0; i--) { const t = i / 30; pts.push(P(t, half(t))); }
        items.push({ kind: 'poly', pts, at: t0, z, grad: [P(0, 0), P(1, 0), '#0c3a24', '#1d6a44'] });
        for (let k = -0.8; k <= 0.801; k += 0.4) {
          along(u => P(0.04 + 0.92 * u, k * half(0.04 + 0.92 * u)),
            { size: 5, color: mixHex('#9af5c6', '#4fbf88', Math.abs(k)), t0, t1: t0 + 0.6, z: z + 1 });
        }
      };
      // a compound leaf: petiole off the stem with paired leaflets and one at the tip
      let lz = 2;
      const compound = (y, side, ang, plen, size, t0) => {
        const t = tAtY(y), sx = stemX(t), sy = y;
        const a = ang * Math.PI / 180, dx = Math.cos(a), dy = Math.sin(a);
        const Q = u => [sx + dx * plen * u, sy + dy * plen * u + 0.15 * plen * u * u];
        along(u => Q(u), { size: 5, color: '#5fc893', t0, t1: t0 + 0.3, z: lz });
        const pairs = size > 0.8 ? [0.35, 0.7] : [0.6];
        pairs.forEach((u, j) => {
          const [px, py] = Q(u);
          [-1, 1].forEach(s => leaflet(px, py, a + s * 0.95 - side * 0.05, 72 * size, 40 * size, t0 + 0.15 + j * 0.15, lz += 2));
        });
        const [tx, ty] = Q(1);
        leaflet(tx, ty, a + 0.1 * side, 95 * size, 52 * size, t0 + 0.5, lz += 2);
      };
      compound(330, -1, 200, 120, 1.0, 1.2);  // low, to the left
      compound(170, 1, -15, 140, 1.1, 1.5);   // middle right
      compound(140, -1, 195, 120, 1.0, 1.6);  // middle left
      compound(-40, 1, -30, 85, 0.75, 1.9);   // small, under the bloom
      compound(-70, -1, 210, 70, 0.65, 2.0);

      /* ----- the bloom: a cupped rose head, back to front ----- */
      let pz = 40, pt = 2.6;
      const RX = stemX(1), RY = STEM_TOP; // receptacle
      const petal = (bx0, by0, angDeg, L, Wd, bend, dark, light) => {
        const bx = RX + bx0, by = by0;
        const ang = angDeg * Math.PI / 180;
        const dx = Math.cos(ang), dy = Math.sin(ang);
        const nx = -dy, ny = dx;
        const out = Math.abs(dx) < 1e-3 ? 0 : Math.sign(dx) * bend * L; // tips roll outward, away from the centre
        const half = t => (Wd / 2) * (t < 0.62 ? Math.pow(t / 0.62, 0.5) : Math.sqrt(Math.max(0, 1 - ((t - 0.62) / 0.38) ** 2)));
        const P = (x, t) => [bx + dx * L * t + nx * x + out * t * t, by + dy * L * t + ny * x];
        const outline = [];
        for (let i = 0; i <= 40; i++) { const t = i / 40; outline.push([-half(t), t]); }
        for (let i = 40; i >= 0; i--) { const t = i / 40; outline.push([half(t), t]); }
        const z = pz; pz += 3;
        const t0 = pt; pt += 0.28;
        items.push({
          kind: 'poly', pts: outline.map(([x, t]) => P(x, t)), at: t0, z, bloom: true,
          grad: [P(0, 0), P(0, 1), mixHex('#0d0003', dark, 0.7), dark]
        });
        // text veins from the base out to the edge
        const edge = outline.filter(([, t]) => t > 0.18);
        const elen = []; let acc = 0;
        edge.forEach((p, i) => { if (i) acc += Math.hypot(p[0] - edge[i - 1][0], (p[1] - edge[i - 1][1]) * L); elen.push(acc); });
        for (let s = 3; s < acc; s += 6.2) {
          let i = 1; while (i < elen.length - 1 && elen[i] < s) i++;
          const f = (s - elen[i - 1]) / Math.max(1e-6, elen[i] - elen[i - 1]);
          const ex = edge[i - 1][0] + (edge[i][0] - edge[i - 1][0]) * f, et = edge[i - 1][1] + (edge[i][1] - edge[i - 1][1]) * f;
          along(u => {
            const cx = ex * 0.55, ct = et * 0.5, a = 1 - u;
            return P(2 * a * u * cx + u * u * ex, 0.03 * a * a + 2 * a * u * ct + u * u * et);
          }, { size: 6.5, color: k => mixHex(mixHex(dark, light, 0.35), light, Math.pow(k, 0.8)), s0Frac: 0.12, t0, t1: t0 + 1.0, z: z + 1, bloom: true });
        }
        // bright rolled rim along the top edge
        [1, 0.92].forEach((sc, j) => along(u => {
          const t = 0.42 + 0.58 * Math.sin(Math.PI * u);
          return P((u < 0.5 ? -1 : 1) * half(t) * sc, t * (j ? 0.96 : 1));
        }, { size: j ? 6 : 7, color: j ? light : '#ffd6dc', t0: t0 + 0.6, t1: t0 + 1.1, z: z + 2, bloom: true }));
      };

      // sepals: small green points curling down under the bloom
      [[-1, 150], [1, 30], [-1, 115], [1, 65]].forEach(([s, deg], i) => {
        const a = deg * Math.PI / 180, L = 58 - i * 6;
        const P = (t, w) => [RX + Math.cos(a) * L * t - Math.sin(a) * w, RY - 8 + Math.sin(a) * L * t + Math.cos(a) * w + 10 * t * t];
        const pts = [];
        for (let k = 0; k <= 16; k++) { const t = k / 16; pts.push(P(t, -9 * (1 - t))); }
        for (let k = 16; k >= 0; k--) { const t = k / 16; pts.push(P(t, 9 * (1 - t))); }
        items.push({ kind: 'poly', pts, at: 2.3, z: 30 + i, grad: [P(0, 0), P(1, 0), '#14502f', '#3a9a66'] });
      });

      const R1 = '#5a000f', R2 = '#7a0616', R3 = '#930b1e';
      // back petals, rising tall behind the centre
      petal(0, RY - 25, -90, 205, 150, 0.0, R1, "#ff5a6b");
      petal(-18, RY - 20, -106, 190, 135, 0.1, R1, "#ff5a6b");
      petal(18, RY - 20, -74, 190, 135, 0.1, R1, "#ff5a6b");
      // the heart of the rose: a tight spiral, seen from slightly above
      const budX = RX, budY = RY - 172, br = 52;
      items.push({
        kind: "poly", pts: Array.from({ length: 60 }, (_, i) => [budX + br * Math.cos(i / 60 * Math.PI * 2), budY + br * 0.55 * Math.sin(i / 60 * Math.PI * 2)]),
        at: pt, z: pz, bloom: true, grad: [[budX, budY + br * 0.55], [budX, budY - br * 0.55], "#2a0006", "#8a0a1d"]
      });
      along(u => {
        const th = u * Math.PI * 2 * 3.4 + 0.6, r = 5 + br * 0.95 * Math.pow(u, 0.85);
        return [budX + r * Math.cos(th), budY + r * 0.55 * Math.sin(th)];
      }, { size: 6.5, color: k => mixHex("#ffc4cc", "#ff4d60", k), t0: pt, t1: pt + 1.0, z: pz + 1, bloom: true });
      pz += 3; pt += 0.3;
      // petals wrapping the centre, low enough to leave the spiral showing
      petal(-22, RY - 12, -112, 128, 105, 0.12, R2, "#ff6b7a");
      petal(22, RY - 12, -68, 128, 105, 0.12, R2, "#ff6b7a");
      // side petals forming the cup, rims rolling outward
      petal(-14, RY - 4, -116, 150, 118, 0.2, R2, "#ff7584");
      petal(14, RY - 4, -64, 150, 118, 0.2, R2, "#ff7584");
      // front petals closing the cup
      petal(-8, RY, -99, 118, 120, 0.08, R3, "#ff8593");
      petal(8, RY, -81, 118, 120, 0.08, R3, "#ff8593");
      petal(0, RY + 2, -90, 88, 135, 0.0, R3, "#ff97a3");
    }

    /* ---------- view + caches ---------- */
    let W = 0, H = 0, dpr = 1, base = null, view = null, anim = null, zoomed = false;
    const baseCv = document.createElement('canvas'), bctx = baseCv.getContext('2d');
    const zoomCv = document.createElement('canvas'), zctx = zoomCv.getContext('2d');
    let zoomReady = false, byAt = [], byZ = [], gi = 0, t0 = 0, active = false, built = false;
    let hl = null, nextAuto = 0, finished = false;
    const langsSeen = new Set();
    let phrasesShown = 0;
    const countIt = it => { if (!it.kind) { phrasesShown++; langsSeen.add(it.lang); } };
    const DONE_T = 7.3;

    function fitView() {
      const top = 70, bottom = 190;
      const s = Math.min((W * 0.94) / 600, (H - top - bottom) / 1000);
      const worldCY = 40, availCY = top + (H - top - bottom) / 2;
      return { s, cx: 0, cy: worldCY - (availCY - H / 2) / s };
    }
    const toScreen = (v, x, y) => [(x - v.cx) * v.s + W / 2, (y - v.cy) * v.s + H / 2];
    const toWorld = (v, X, Y) => [(X - W / 2) / v.s + v.cx, (Y - H / 2) / v.s + v.cy];

    function drawItem(ctx, it, v, cull) {
      if (it.kind === 'poly') { // a petal's dark body, so petals behind it are hidden
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.beginPath();
        it.pts.forEach(([x, y], i) => { const [X, Y] = toScreen(v, x, y); i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
        ctx.closePath();
        const [b, tp, c0, c1] = it.grad;
        const [bX, bY] = toScreen(v, b[0], b[1]), [tX, tY] = toScreen(v, tp[0], tp[1]);
        const g = ctx.createLinearGradient(bX, bY, tX, tY);
        g.addColorStop(0, c0); g.addColorStop(1, c1);
        ctx.fillStyle = g; ctx._col = null;
        ctx.fill();
        return;
      }
      const [X, Y] = toScreen(v, it.x, it.y);
      if (cull && (X < -200 || X > W + 200 || Y < -60 || Y > H + 60)) return;
      const c = Math.cos(it.a) * v.s * dpr, s = Math.sin(it.a) * v.s * dpr;
      ctx.setTransform(c, s, -s, c, X * dpr, Y * dpr);
      if (ctx._font !== it.size) { ctx.font = `${it.size}px ${FONT}`; ctx._font = it.size; }
      if (ctx._col !== it.color) { ctx.fillStyle = it.color; ctx._col = it.color; }
      ctx.fillText(it.text, 0, 0);
    }
    function prep(ctx) { ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx._font = ctx._col = null; }

    function layout() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = sec.clientWidth; H = sec.clientHeight;
      cv.width = baseCv.width = zoomCv.width = W * dpr;
      cv.height = baseCv.height = zoomCv.height = H * dpr;
      base = fitView();
      if (!zoomed) view = { ...base };
      redrawBase();
      zoomReady = false;
    }

    // redraw everything that has grown so far, strictly back-to-front
    function redrawBase() {
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      bctx.clearRect(0, 0, baseCv.width, baseCv.height);
      prep(bctx);
      for (const it of byZ) if (it.drawn) drawItem(bctx, it, base, false);
    }

    function renderZoom() {
      zctx.setTransform(1, 0, 0, 1, 0, 0);
      zctx.clearRect(0, 0, zoomCv.width, zoomCv.height);
      prep(zctx);
      for (const it of byZ) if (it.drawn) drawItem(zctx, it, view, true);
      zoomReady = true;
    }

    const easeIO = k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
    let lastNow = 0; // time of the latest animation frame (keeps zoom timing on the same clock)
    function flyTo(to, dur = 1000) {
      anim = { from: { ...view }, to, start: lastNow, dur };
      zoomReady = false;
    }

    function showCard(it) {
      $('#rc-lang').textContent = it.lang;
      $('#rc-text').textContent = it.text;
      $('#rose-card').classList.add('show');
    }

    function nearest(wx, wy, onlyBloom) {
      let best = null, bd = Infinity;
      for (const it of byAt) {
        if (!it.drawn || it.kind || (onlyBloom && !it.bloom)) continue;
        const d = (it.x - wx) ** 2 + (it.y - wy) ** 2;
        if (d < bd) { bd = d; best = it; }
      }
      return best;
    }

    function finishGrowth() {
      while (gi < byAt.length) { const it = byAt[gi++]; it.drawn = true; countIt(it); }
      redrawBase();
      t0 = Math.min(t0, lastNow - DONE_T * 1000);
    }

    cv.addEventListener('click', e => {
      const t = (lastNow - t0) / 1000;
      if (t < DONE_T) { finishGrowth(); return; }
      const r = cv.getBoundingClientRect();
      const X = e.clientX - r.left, Y = e.clientY - r.top;
      if (zoomed) { zoomOut(); return; }
      const [wx, wy] = toWorld(view, X, Y);
      const it = nearest(wx, wy, false);
      if (!it) return;
      hl = it; showCard(it); sfx.sparkle();
      const s = Math.max(base.s * 3.6, 2.1);
      zoomed = true; cv.classList.add('zoomed');
      $('#rose-out').classList.remove('hidden');
      $('#rose-hint').textContent = 'tap again to zoom out';
      flyTo({ s, cx: it.x, cy: it.y });
    });
    function zoomOut() {
      zoomed = false; cv.classList.remove('zoomed');
      $('#rose-out').classList.add('hidden');
      $('#rose-hint').textContent = 'tap anywhere on the rose to zoom in 🔍';
      flyTo({ ...base }, 900);
      nextAuto = lastNow + 1500;
    }
    $('#rose-out').addEventListener('click', zoomOut);
    $('#rose-next').addEventListener('click', () => { sfx.click(); go('bouquet'); });
    addEventListener('resize', () => { if (active) { zoomed = false; cv.classList.remove('zoomed'); anim = null; layout(); } });

    const PHASES = [['stem', 0, 1.2], ['leaves', 1.2, 3.0], ['bloom', 3.0, DONE_T], ['love', DONE_T, 1e9]];
    let lastN = -1;

    function frame(now) {
      if (!sec.classList.contains('active')) { active = false; return; }
      lastNow = now;
      const t = (now - t0) / 1000;

      // grow: draw the phrases whose time has come into the base picture
      prep(bctx); bctx._font = bctx._col = null;
      while (gi < byAt.length && byAt[gi].at <= t) {
        const it = byAt[gi++]; it.drawn = true; countIt(it);
        drawItem(bctx, it, base, false);
      }
      if (gi !== lastN) {
        lastN = gi;
        $('#rose-n').textContent = phrasesShown.toLocaleString();
        $('#rose-l').textContent = langsSeen.size;
      }

      // camera
      if (anim) {
        const k = clamp01((now - anim.start) / anim.dur), e = easeIO(k);
        const ls = Math.log(anim.from.s) + (Math.log(anim.to.s) - Math.log(anim.from.s)) * e;
        view = { s: Math.exp(ls), cx: anim.from.cx + (anim.to.cx - anim.from.cx) * e, cy: anim.from.cy + (anim.to.cy - anim.from.cy) * e };
        if (k >= 1) { view = { ...anim.to }; anim = null; if (zoomed) renderZoom(); }
      }

      rc.setTransform(1, 0, 0, 1, 0, 0);
      rc.clearRect(0, 0, cv.width, cv.height);

      // soft glow behind the bloom
      const bloomK = clamp01((t - 3.0) / 3.5);
      if (bloomK > 0) {
        const [gx, gy] = toScreen(view, 0, -150);
        const gr = 330 * view.s;
        const g = rc.createRadialGradient(gx * dpr, gy * dpr, 0, gx * dpr, gy * dpr, gr * dpr);
        g.addColorStop(0, `rgba(255,70,130,${0.28 * bloomK})`);
        g.addColorStop(1, 'rgba(255,70,130,0)');
        rc.fillStyle = g;
        rc.fillRect(0, 0, cv.width, cv.height);
      }

      // the rose: crisp re-render when zoomed in, otherwise the (scaled) base picture
      if (zoomReady && zoomed && !anim) {
        rc.drawImage(zoomCv, 0, 0);
      } else {
        const k = view.s / base.s;
        const ox = (view.cx - base.cx) * base.s, oy = (view.cy - base.cy) * base.s;
        rc.setTransform(k, 0, 0, k, (W / 2) * dpr * (1 - k) - ox * k * dpr, (H / 2) * dpr * (1 - k) - oy * k * dpr);
        rc.drawImage(baseCv, 0, 0);
        rc.setTransform(1, 0, 0, 1, 0, 0);
      }

      // highlighted phrase glows
      if (hl && t > DONE_T) {
        const pulse = 0.75 + 0.25 * Math.sin(now / 250);
        const v = view, [X, Y] = toScreen(v, hl.x, hl.y);
        const scale = Math.max(v.s, 13 / hl.size); // always readable
        const c = Math.cos(hl.a) * scale * dpr, s = Math.sin(hl.a) * scale * dpr;
        rc.setTransform(c, s, -s, c, X * dpr, Y * dpr);
        rc.textAlign = 'center'; rc.textBaseline = 'middle';
        rc.font = `700 ${hl.size}px ${FONT}`;
        rc.shadowColor = `rgba(255,120,170,${pulse})`;
        rc.shadowBlur = 14 * dpr;
        rc.fillStyle = '#fff';
        rc.fillText(hl.text, 0, 0);
        rc.shadowBlur = 0;
        rc.setTransform(1, 0, 0, 1, 0, 0);
      }

      // phase chips
      $$('#rose-chips span').forEach(el => {
        const p = PHASES.find(q => q[0] === el.dataset.p);
        el.classList.toggle('on', t >= p[1] && t < p[2]);
        el.classList.toggle('done', t >= p[2]);
      });

      // once fully bloomed: invite her to tap, and gently "read" phrases on its own
      if (t >= DONE_T && !finished) {
        finished = true;
        redrawBase(); // fix any layering from the growth animation
        $('#rose-title').textContent = `${byAt.filter(i => !i.kind).length.toLocaleString()} ways to say "I love you"`;
        $('#rose-hint').textContent = 'tap anywhere on the rose to zoom in 🔍';
        $('#rose-next').classList.remove('hidden');
        nextAuto = now + 600;
        sfx.sparkle();
      }
      if (finished && !zoomed && !anim && now >= nextAuto) {
        const pool = byAt.filter(i => i.bloom && !i.kind);
        hl = pick(pool);
        showCard(hl);
        nextAuto = now + 2800;
      }
      requestAnimationFrame(frame);
    }

    startRose = () => {
      if (active) return;
      active = true;
      if (!built) {
        built = true;
        buildRose();
        byAt = items.slice().sort((a, b) => a.at - b.at);
        byZ = items.slice().sort((a, b) => a.z - b.z);
        const seek = parseFloat(new URLSearchParams(location.search).get('rt')) || 0;
        t0 = performance.now() - seek * 1000;
      }
      requestAnimationFrame(() => { layout(); requestAnimationFrame(frame); });
    };
  })();

  /* =====================================================
     Butterflies drifting around every page
     ===================================================== */
  (function butterflies() {
    const layer = $('#flutter');
    const COLS = [['#ff8fb1', '#ffd1e0'], ['#ff6f9c', '#ffc2d6'], ['#c9b0ff', '#f0e6ff'], ['#ffb4a2', '#ffe1d6'], ['#ff9ec7', '#fff0f6']];
    const wing = (a, b) => `
      <path d="M20,16 C14,0 0,-2 2,10 C3,16 12,17 20,16Z" fill="${a}"/>
      <path d="M20,16 C10,19 4,30 12,31 C17,31 20,23 20,16Z" fill="${b}"/>
      <circle cx="9" cy="9" r="2.2" fill="#fff" opacity=".7"/>`;
    const n = innerWidth < 600 ? 5 : 8;
    for (let i = 0; i < n; i++) {
      const [a, b] = COLS[i % COLS.length];
      const el = document.createElement('div');
      el.className = 'bfly';
      el.innerHTML = `<svg viewBox="0 0 40 32">
        <g class="w">${wing(a, b)}</g>
        <g class="w" style="animation-delay:-.11s"><g transform="translate(40 0) scale(-1 1)">${wing(a, b)}</g></g>
        <ellipse cx="20" cy="17" rx="1.8" ry="9" fill="#7a2a4a"/>
        <path d="M20,9 C18,4 15,2 13,2 M20,9 C22,4 25,2 27,2" stroke="#7a2a4a" stroke-width="1" fill="none"/></svg>`;
      const s = rand(0.6, 1.1);
      el.style.width = 38 * s + 'px'; el.style.height = 30 * s + 'px';
      el.querySelectorAll('.w').forEach(w => (w.style.animationDuration = rand(0.18, 0.3) + 's'));
      layer.appendChild(el);
      // wander between random points, tilting toward the direction of travel
      let x = rand(0, innerWidth), y = rand(0, innerHeight);
      (function fly() {
        const nx = rand(-40, innerWidth), ny = rand(-20, innerHeight - 20);
        const ang = Math.max(-35, Math.min(35, (nx - x) / 12));
        const dur = rand(6000, 11000);
        const mx = (x + nx) / 2 + rand(-120, 120), my = (y + ny) / 2 + rand(-120, 120);
        el.animate([
          { transform: `translate(${x}px,${y}px) rotate(${ang}deg)` },
          { transform: `translate(${mx}px,${my}px) rotate(${-ang / 2}deg)` },
          { transform: `translate(${nx}px,${ny}px) rotate(${ang}deg)` }
        ], { duration: dur, easing: 'ease-in-out', fill: 'forwards' }).onfinish = () => { x = nx; y = ny; fly(); };
      })();
    }
  })();

  /* =====================================================
     1. BOUQUET: roses pop open, Happy Birthday drops in
     ===================================================== */
  (function bouquet() {
    const t = $('#bq-title');
    [...'Happy Birthday'].forEach((ch, i) => {
      const s = document.createElement('span');
      s.textContent = ch === ' ' ? '\u00a0' : ch;
      s.style.setProperty('--i', i);
      t.appendChild(s);
    });
    $('#bq-line').textContent = C.bouquetLine || '';
    const sp = $('.bq-sparkles');
    for (let i = 0; i < 14; i++) {
      const s = document.createElement('i');
      s.textContent = pick(['✦', '✧', '♥', '✦']);
      s.style.left = rand(0, 100) + '%'; s.style.top = rand(0, 85) + '%';
      s.style.fontSize = rand(10, 20) + 'px';
      s.style.animationDelay = rand(-2.4, 0) + 's';
      sp.appendChild(s);
    }
    let timers = [];
    onEnter.bouquet = () => {
      const sec = $('#bouquet');
      timers.forEach(clearTimeout); timers = [];
      sec.classList.remove('play'); void sec.offsetWidth; sec.classList.add('play');
      $('#bq-next').classList.add('hidden');
      // a soft pop for every rose as it opens
      [1.3, 1.45, 1.6, 1.75, 1.9, 2.05, 2.2].forEach((d, i) => timers.push(setTimeout(() => sfx.ding(i), d * 1000 + 200)));
      timers.push(setTimeout(() => {
        const r = $('.bq-stage').getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height * 0.3, 60);
        sfx.sparkle();
      }, 2700));
      timers.push(setTimeout(() => { confetti(120); }, 3400));
      timers.push(setTimeout(() => $('#bq-next').classList.remove('hidden'), 4600));
    };
  })();

  /* =====================================================
     2. CAKE: blow out the candles (microphone or touch)
     ===================================================== */
  (function cake() {
    const wrap = $('#candles');
    const candles = [];
    for (let i = 0; i < Math.max(1, Math.min(C.candles || 5, 9)); i++) {
      const c = document.createElement('div');
      c.className = 'candle';
      c.style.background = `repeating-linear-gradient(45deg, #fff 0 6px, ${PALETTE[i % PALETTE.length]} 6px 12px)`;
      c.innerHTML = '<div class="flame"></div>';
      c.addEventListener('pointerdown', () => { if (mode === 'touch' || mode === 'mic') blowOut(c); else askHow(); });
      wrap.appendChild(c);
      candles.push(c);
    }
    let finished = false, mode = null, stream = null;
    const lit = () => candles.filter(c => !c.classList.contains('out'));
    const modal = $('#blow-modal'), hint = $('#cake-hint'), chooseBtn = $('#blow-choose');

    function askHow() { if (!finished) modal.classList.remove('hidden'); }
    onEnter.cake = () => { if (!finished && !mode) setTimeout(() => { if ($('#cake').classList.contains('active')) askHow(); }, 900); };
    chooseBtn.addEventListener('click', () => { sfx.click(); askHow(); });
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      $('#blow-mic').classList.add('hidden');
      $('#blow-note').textContent = 'Your browser has no microphone access, so just tap the flames 💕';
    }

    function useTouch(msg) {
      mode = 'touch';
      modal.classList.add('hidden');
      chooseBtn.classList.add('hidden');
      $('#blow-meter').classList.add('hidden');
      hint.textContent = msg || 'Tap each flame to blow it out 🕯️';
    }
    $('#blow-touch').addEventListener('click', () => { ensureCtx(); sfx.click(); useTouch(); });

    $('#blow-mic').addEventListener('click', async () => {
      ensureCtx(); sfx.click();
      modal.classList.add('hidden');
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      } catch (e) {
        useTouch('Couldn\'t open the mic, so just tap the flames 🕯️');
        return;
      }
      mode = 'mic';
      chooseBtn.textContent = '👆 Use touch instead';
      chooseBtn.onclick = e => { e.stopImmediatePropagation(); stopMic(); useTouch(); };
      hint.textContent = 'Now blow gently towards your phone… 🌬️';
      const meter = $('#blow-meter'), bar = meter.querySelector('span');
      meter.classList.remove('hidden');
      const src = actx.createMediaStreamSource(stream);
      const an = actx.createAnalyser();
      an.fftSize = 1024;
      src.connect(an);
      const data = new Uint8Array(an.fftSize);
      let last = 0, strong = 0;
      Music.duck(true);
      (function tick() {
        if (mode !== 'mic') return;
        if (!lit().length) { stopMic(); return; }
        an.getByteTimeDomainData(data);
        let sum = 0;
        for (const v of data) { const x = (v - 128) / 128; sum += x * x; }
        const rms = Math.sqrt(sum / data.length);
        bar.style.width = Math.min(100, rms * 600) + '%';
        // blowing is a loud, steady rush of air: needs a few loud frames in a row
        strong = rms > 0.12 ? strong + 1 : 0;
        if (strong >= 3 && performance.now() - last > 160) {
          last = performance.now();
          blowOut(lit()[0]);
        }
        requestAnimationFrame(tick);
      })();
    });
    function stopMic() {
      if (stream) stream.getTracks().forEach(t => t.stop());
      stream = null;
      Music.duck(false);
      $('#blow-meter').classList.add('hidden');
    }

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
        stopMic();
        setTimeout(celebrate, 500);
      }
    }

    function celebrate() {
      hint.textContent = 'Happy Birthday to you! 🎶';
      chooseBtn.classList.add('hidden');
      playHappyBirthday();
      confetti(220);
      fireworks(3500);
      const m = $('#wish-msg');
      m.textContent = C.wishText;
      m.classList.remove('hidden');
      setTimeout(() => $('#cake .next').classList.remove('hidden'), 1500);
    }
  })();

  /* =====================================================
     3. CUT THE CAKE: drag a finger down through it
     ===================================================== */
  (function cutCake() {
    const stage = $('#cut-stage'), knife = $('#knife'), cv = $('#cut-trail'), tc = cv.getContext('2d');
    const cakeHTML = `<div class="cc">
        <div class="cc-body"></div><div class="cc-text">${(C.herName || '').replace(/[<&]/g, '')} 💕</div>
        <div class="cc-drip"></div><div class="cc-top"></div>
        <div class="cc-deco"><span>🍓</span><span>💗</span><span>🍓</span><span>💗</span><span>🍓</span></div>
      </div>`;
    stage.querySelectorAll('.half').forEach(h => (h.innerHTML = cakeHTML));
    let pts = [], down = false, done = false;
    const sizeCv = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = stage.clientWidth * dpr; cv.height = stage.clientHeight * dpr;
      tc.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const local = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const CAKE = { x0: 30, x1: 270, y0: 80, y1: 262 }; // the cake inside the 300×290 stage

    function drawTrail() {
      tc.clearRect(0, 0, stage.clientWidth, stage.clientHeight);
      if (pts.length < 2) return;
      tc.lineCap = 'round'; tc.lineJoin = 'round';
      [[14, 'rgba(255,143,177,.35)'], [5, 'rgba(255,255,255,.95)']].forEach(([w, c]) => {
        tc.lineWidth = w; tc.strokeStyle = c;
        tc.beginPath();
        pts.forEach(([x, y], i) => (i ? tc.lineTo(x, y) : tc.moveTo(x, y)));
        tc.stroke();
      });
    }
    const moveKnife = (x, y) => { knife.style.transform = `translate(${x - 10}px, ${y - 40}px) rotate(-100deg)`; };

    stage.addEventListener('pointerdown', e => {
      if (done) return;
      ensureCtx();
      try { stage.setPointerCapture(e.pointerId); } catch (_) {}
      down = true; sizeCv();
      pts = [local(e)];
      knife.classList.add('on'); moveKnife(...pts[0]);
      $('#cut-guide').classList.add('hidden');
    });
    stage.addEventListener('pointermove', e => {
      const p = local(e);
      if (!done) { knife.classList.add('on'); moveKnife(...p); }
      if (!down) return;
      pts.push(p);
      drawTrail();
      if (pts.length % 4 === 0) sfx.noise(0.05, 3200, 0.05);
      check();
    });
    const end = () => {
      if (!down) return;
      down = false;
      if (!done) {
        pts = []; drawTrail();
        $('#cut-hint').textContent = 'Almost! Drag all the way down through the cake 🔪';
      }
    };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('pointerleave', () => { if (!down && !done) knife.classList.remove('on'); });

    function check() {
      // the cut counts once the stroke has crossed most of the cake's height inside it
      const inside = pts.filter(([x, y]) => x > CAKE.x0 + 20 && x < CAKE.x1 - 20 && y > CAKE.y0 - 20 && y < CAKE.y1 + 10);
      if (inside.length < 4) return;
      const ys = inside.map(p => p[1]);
      if (Math.max(...ys) - Math.min(...ys) < (CAKE.y1 - CAKE.y0) * 0.65) return;
      done = true; down = false;
      const avgX = inside.reduce((s, p) => s + p[0], 0) / inside.length;
      stage.style.setProperty('--x', Math.round(Math.max(110, Math.min(190, avgX))) + 'px');
      knife.classList.remove('on');
      sfx.noise(0.35, 1800, 0.3);
      setTimeout(() => {
        stage.classList.add('cut');
        tc.clearRect(0, 0, stage.clientWidth, stage.clientHeight);
        const r = stage.getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height * 0.45, 70);
        confetti(160);
        sfx.sparkle();
        $('#cut-hint').textContent = 'Perfect cut! 🎉';
        const m = $('#cut-msg');
        m.textContent = C.cutDoneText || '';
        m.classList.remove('hidden');
        setTimeout(() => $('#cut .next').classList.remove('hidden'), 1200);
      }, 250);
    }
  })();

  /* =====================================================
     4. OUR PICTURES: polaroids pegged on fairy lights
     ===================================================== */
  (function memories() {
    const box = $('#lines'), modal = $('#photo-modal');
    const list = C.memories || [];
    function open(m) {
      const pi = $('#pc-img');
      pi.innerHTML = '';
      if (m.photo) { const img = new Image(); img.alt = m.caption || ''; img.src = m.photo; img.onerror = () => (pi.textContent = '📷'); pi.appendChild(img); }
      else pi.textContent = '📷';
      $('#pc-cap').textContent = m.caption || '';
      $('#pc-note').textContent = m.note || '';
      modal.classList.remove('hidden');
      sfx.sparkle();
    }
    $('#photo-close').addEventListener('click', () => modal.classList.add('hidden'));
    modal.addEventListener('click', e => { if (e.target === modal) modal.classList.add('hidden'); });

    let perRow = 0;
    function build() {
      const w = box.clientWidth || Math.min(innerWidth - 32, 760);
      const n = w < 420 ? 2 : 3;
      if (n === perRow && box.children.length) return;
      perRow = n;
      box.innerHTML = '';
      for (let r = 0; r * n < list.length; r++) {
        const row = list.slice(r * n, r * n + n);
        const line = document.createElement('div');
        line.className = 'line';
        const pw = Math.min(200, (w / n) * 0.8), sag = 34;
        line.style.height = pw * 1.42 + 70 + 'px';
        line.innerHTML = `<svg class="str" viewBox="0 0 100 70" preserveAspectRatio="none">
          <path d="M0,10 Q50,${10 + sag * 2} 100,10" fill="none" stroke="#b07a8e" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`;
        const yAt = u => 10 + 4 * sag * u * (1 - u);
        for (let b = 0; b <= 14; b++) {
          const u = b / 14, d = document.createElement('i');
          d.className = 'bulb';
          d.style.left = u * 100 + '%'; d.style.top = yAt(u) + 'px';
          d.style.animationDelay = -rand(0, 1.8) + 's';
          line.appendChild(d);
        }
        row.forEach((m, k) => {
          const u = (k + 0.5) / row.length;
          const h = document.createElement('div');
          h.className = 'hang';
          h.style.left = u * 100 + '%'; h.style.top = yAt(u) - 4 + 'px'; h.style.width = pw + 'px';
          const tilt = rand(2, 4) * (k % 2 ? 1 : -1);
          h.style.setProperty('--r1', tilt + 'deg'); h.style.setProperty('--r2', -tilt * 0.6 + 'deg');
          h.style.animationDelay = -rand(0, 4) + 's';
          h.innerHTML = '<span class="peg"></span><div class="pol"><div class="ph">📷<br>photo coming soon</div><p></p></div>';
          h.querySelector('p').textContent = m.caption || '';
          if (m.photo) {
            const img = new Image();
            img.alt = m.caption || 'us';
            img.onload = () => { const ph = h.querySelector('.ph'); ph.innerHTML = ''; ph.appendChild(img); };
            img.src = m.photo;
          }
          h.addEventListener('click', () => open(m));
          line.appendChild(h);
        });
        box.appendChild(line);
      }
    }
    onEnter.memories = () => requestAnimationFrame(build);
    addEventListener('resize', () => { if ($('#memories').classList.contains('active')) build(); });
  })();

  /* =====================================================
     5. THE WISH: a short note that writes itself
     ===================================================== */
  (function wish() {
    if (P.wish) { $('#wish-img').src = P.wish; $('#wish-photo').classList.remove('hidden'); }
    let started = false;
    onEnter.wish = () => {
      if (started) return;
      started = true;
      setTimeout(() => { confetti(160); fireworks(4000); }, 600);
      const box = $('#wish-text'), lines = C.wishLines || [];
      let pi = 0, ci = 0, p = null;
      setTimeout(function step() {
        if (pi >= lines.length) {
          const s = $('#signature');
          s.textContent = C.signature || '';
          s.classList.add('show');
          $('#replay-btn').classList.remove('hidden');
          sfx.sparkle();
          return;
        }
        if (!p) { p = document.createElement('p'); p.className = 'typing'; box.appendChild(p); }
        const text = lines[pi];
        ci++;
        p.textContent = text.slice(0, ci);
        if (ci >= text.length) { p.classList.remove('typing'); pi++; ci = 0; p = null; setTimeout(step, 500); }
        else setTimeout(step, /[,.!]/.test(text[ci - 1]) ? 180 : 45);
      }, 1200);
    };
    $('#replay-btn').addEventListener('click', () => { location.hash = ''; location.reload(); });
  })();

  // preview helper: open index.html#cake (or #bouquet, #cut, …) to jump straight to a page
  if (ORDER.includes(location.hash.slice(1))) {
    go(location.hash.slice(1));
    musicBtn.classList.remove('hidden');
  }
})();
