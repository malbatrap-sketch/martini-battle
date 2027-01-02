/* ============================================================================
 * 02 · MINIJUEGO: «Dos cafés, por favor» · DG Martini Puerto Banús
 * Integrated cleanly with 01 · Cinemática via 'cafes.iniciar' -> 'cafes.servidos'
 * Virtual canvas: 1672 x 941 (exact montaje.json coordinates & transforms)
 * ============================================================================ */
(() => {
  'use strict';

  const VW = 1672;
  const VH = 941;
  const TOTAL_TIME = 60;
  const ASSET_VER = '?v=80';

  function assetUrl(path) {
    if (window.__MB_ASSETS__ && window.__MB_ASSETS__[path]) return window.__MB_ASSETS__[path];
    return path + ASSET_VER;
  }

  // All 25 individual gameplay WebPs (laminas/ omitted intentionally)
  const ASSET_LIST = {
    encimera:        'assets/m_03_encimera.webp',
    cafetera:        'assets/m_04_cafetera.webp',
    mostrador:       'assets/m_05_mostrador.webp',
    tras_barra:      'assets/m_05_tras_barra.webp',
    servicio:        'assets/m_06_servicio.webp',
    azucar:          'assets/m_azucar.webp',
    chocolate:       'assets/m_chocolate.webp',
    cucharilla:      'assets/m_cucharilla.webp',
    espolvoreador:   'assets/m_espolvoreador.webp',
    galleta:         'assets/m_galleta.webp',
    jarra_leche:     'assets/m_jarra_leche.webp',
    plantilla_dg:    'assets/m_plantilla_dg.webp',
    plato_negro:     'assets/m_plato_negro.webp',
    taza_vacia:      'assets/m_01_vacia.webp',
    taza_espresso:   'assets/m_02_espresso.webp',
    taza_espuma:     'assets/m_03_espuma.webp',
    taza_cacao_dg:   'assets/m_04_cacao_dg.webp',
    frontal_espresso:'assets/m_frontal_espresso.webp',
    frontal_vacia:   'assets/m_frontal_vacia.webp',
    fx_cacao:        'assets/m_cacao.webp',
    fx_chorro_cafe:  'assets/m_chorro_cafe.webp',
    fx_chorro_leche: 'assets/m_chorro_leche.webp',
    fx_derrame:      'assets/m_derrame.webp',
    paso_bandeja:    'assets/m_paso_bandeja.webp',
    paso_derecha:    'assets/m_paso_derecha.webp',
    // Existing portraits reused for interruptions & lose screen
    p_sergio:        'assets/p_sergio.jpg',
    p_jose:          'assets/p_jose.jpg',
    p_enrico:        'assets/p_enrico.jpg',
    p_manu:          'assets/p_manu.jpg',
    p_driss:         'assets/p_driss.jpg',
    p_andrea:        'assets/p_andrea.jpg',
    p_nathan:        'assets/p_nathan.jpg',
  };

  // Exact montaje.json coordinates on 1672x941 virtual stage
  const PLATE_SLOTS = [
    { id: 'plato_negro', label: 'PLATO',      x: 397, y: 195, w: 878, h: 602, mirror: false, startX: 80,   startY: 380, startW: 320, startH: 220 },
    { id: 'cucharilla',  label: 'CUCHARILLA', x: 906, y: 361, w: 292, h: 267, mirror: true,  startX: 1325, startY: 220, startW: 255, startH: 232 },
    { id: 'galleta',     label: 'GALLETA',    x: 496, y: 466, w: 220, h: 163, mirror: false, startX: 90,   startY: 620, startW: 240, startH: 177 },
    { id: 'chocolate',   label: 'CHOCOLATE',  x: 723, y: 574, w: 166, h: 149, mirror: false, startX: 1365, startY: 560, startW: 210, startH: 188 },
  ];

  // Serve cup final target on prepared plate
  const SERVE_CUP_SLOT = { x: 661, y: 129, w: 428, h: 428 };

  // Espresso machine coordinates (from montaje.json + pixel scan of 04_cafetera.webp)
  const ESPRESSO_GROUPS = [
    {
      spouts: [[586, 483], [657, 483]],
      cup: { x: 559, y: 507, w: 160, h: 141 },
      base: [622, 640],
      button: { cx: 611.5, cy: 254, r: 72, box: [596, 239, 31, 30] },
    },
    {
      spouts: [[1013, 483], [1084, 483]],
      cup: { x: 985, y: 507, w: 160, h: 141 },
      base: [1048, 640],
      button: { cx: 1022.5, cy: 254, r: 72, box: [1007, 240, 31, 29] },
    },
  ];

  // Close-up cup coords for Milk & Cocoa phases
  const MILK_CUP = { x: 486, y: 325, w: 502, h: 502 };
  const MILK_PITCHER_HOME = { x: 1060, y: 145, w: 368, h: 371, rot: 0 };
  const MILK_PITCHER_POUR = { x: 750,  y: 42,  w: 368, h: 371, rot: -42 };
  const COCOA_CUP = { x: 607, y: 393, w: 472, h: 472 };
  const STENCIL_HOME = { x: 1125, y: 405, w: 413, h: 221 };
  const STENCIL_TARGET = { x: 608, y: 386, w: 413, h: 221 };
  const SHAKER_HOME = { x: 1155, y: 140, w: 154, h: 228, rot: 14 };
  const SHAKER_SIZE = { w: 154, h: 228 };
  const FINAL_CUP_HERO = { x: 543, y: 175, w: 631, h: 631 };

  // Interruptions roster (exact 7 from 02_Prompt_Minijuego.txt)
  const INTERRUPTIONS = [
    { id: 'nunez',  name: 'SERGIO NÚÑEZ', img: 'p_sergio', quote: '«Qué pereza…»',                        sprite: 'paso_derecha', sfx: 'sigh',   side: 'left'  },
    { id: 'jose',   name: 'JOSÉ',         img: 'p_jose',   quote: '«¡Venga, que viene a recogerme!»',     sprite: 'paso_derecha', sfx: 'steps',  side: 'right' },
    { id: 'enrico', name: 'ENRICO',       img: 'p_enrico', quote: '«¿Habéis comido?»',                    sprite: 'paso_derecha', sfx: 'steps',  side: 'left'  },
    { id: 'manu',   name: 'MANU',         img: 'p_manu',   quote: '«¡Eres malísimo, te gana hasta Sergio!»', sprite: 'paso_derecha', sfx: 'laugh', side: 'right' },
    { id: 'driss',  name: 'DRISS',        img: 'p_driss',  quote: '¡Aparta el sobre de azúcar!',          sprite: 'paso_derecha', sfx: 'steps',  side: 'right', isSugar: true },
    { id: 'andrea', name: 'ANDREA',       img: 'p_andrea', quote: '«¡Bienvenuti!»',                       sprite: 'paso_bandeja', sfx: 'steps',  side: 'left'  },
    { id: 'nathan', name: 'NATHAN',       img: 'p_nathan', quote: '¡Cuidado, que resbala el vaso!',       sprite: 'paso_bandeja', sfx: 'clink',  side: 'right' },
  ];

  // =========================================================================
  // Lightweight Procedural Web Audio (standalone safe, honors sound toggle)
  // =========================================================================
  class CafeAudio {
    constructor() {
      this.ctx = null;
      this.loopNode = null;
      this.loopGain = null;
      this.loopKind = null;
    }
    enabled() {
      const btn = document.getElementById('btn-sound');
      if (btn && !btn.classList.contains('tb-btn-on')) return false;
      return true;
    }
    ensure() {
      if (!this.enabled()) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }
    tone(f1, f2, dur, type = 'sine', vol = 0.06, delay = 0) {
      const ctx = this.ensure();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(f1, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, f2), now + dur);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }
    noise(dur, vol, freq, type = 'bandpass', delay = 0) {
      const ctx = this.ensure();
      if (!ctx || ctx.state !== 'running') return;
      const now = ctx.currentTime + delay;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filt = ctx.createBiquadFilter();
      filt.type = type;
      filt.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      src.connect(filt).connect(g).connect(ctx.destination);
      src.start(now);
    }
    startLoop(kind) {
      if (this.loopKind === kind) return;
      this.stopLoop();
      const ctx = this.ensure();
      if (!ctx || ctx.state !== 'running') return;
      const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filt = ctx.createBiquadFilter();
      if (kind === 'espresso') {
        filt.type = 'bandpass';
        filt.frequency.value = 1150;
        filt.Q.value = 0.8;
      } else {
        filt.type = 'lowpass';
        filt.frequency.value = 720;
      }
      const g = ctx.createGain();
      g.gain.value = kind === 'espresso' ? 0.055 : 0.05;
      src.connect(filt).connect(g).connect(ctx.destination);
      src.start();
      this.loopNode = src;
      this.loopGain = g;
      this.loopKind = kind;
    }
    stopLoop() {
      if (this.loopNode) {
        try { this.loopNode.stop(); } catch (_) {}
        this.loopNode = null;
        this.loopGain = null;
        this.loopKind = null;
      }
    }
    clink() { this.tone(2420, 1980, 0.16, 'sine', 0.055); this.tone(3280, 2900, 0.12, 'triangle', 0.032, 0.015); }
    porcelain() { this.tone(1850, 1420, 0.09, 'sine', 0.065); this.tone(2640, 2100, 0.07, 'sine', 0.03, 0.01); }
    metal() { this.tone(1480, 920, 0.11, 'triangle', 0.055); }
    denied() { this.tone(210, 150, 0.09, 'square', 0.045); }
    perfect() {
      this.tone(523.25, 523.25, 0.11, 'triangle', 0.07, 0);
      this.tone(659.25, 659.25, 0.11, 'triangle', 0.07, 0.08);
      this.tone(783.99, 1046.5, 0.24, 'triangle', 0.08, 0.16);
    }
    spill() { this.noise(0.28, 0.08, 900, 'lowpass'); this.tone(180, 72, 0.22, 'sawtooth', 0.06); }
    shaker() { this.noise(0.06, 0.04, 3400, 'highpass'); }
    steam() { this.noise(0.45, 0.075, 2200, 'highpass'); }
    steps() {
      this.tone(125, 50, 0.07, 'triangle', 0.055, 0);
      this.tone(140, 52, 0.07, 'triangle', 0.06, 0.19);
      this.tone(128, 48, 0.07, 'triangle', 0.065, 0.38);
    }
    sigh() { this.noise(0.42, 0.065, 520, 'bandpass'); }
    laugh() {
      this.tone(360, 440, 0.07, 'triangle', 0.05, 0);
      this.tone(420, 320, 0.07, 'triangle', 0.05, 0.09);
      this.tone(460, 340, 0.08, 'triangle', 0.05, 0.18);
    }
    dodge() { this.tone(440, 880, 0.12, 'triangle', 0.07); }
    bump() { this.tone(150, 55, 0.18, 'sawtooth', 0.09); this.noise(0.14, 0.08, 600, 'lowpass'); }
    cupComplete() {
      this.tone(587.33, 587.33, 0.1, 'sine', 0.065, 0);
      this.tone(880, 880, 0.18, 'sine', 0.075, 0.09);
    }
    lose() {
      this.tone(310, 260, 0.22, 'sawtooth', 0.06, 0);
      this.tone(240, 165, 0.38, 'sawtooth', 0.06, 0.22);
    }
  }

  const sfx = new CafeAudio();
  const imgs = {};
  let preloadPromise = null;

  function preloadAll() {
    if (preloadPromise) return preloadPromise;
    const entries = Object.entries(ASSET_LIST);
    preloadPromise = Promise.all(
      entries.map(([k, url]) => new Promise((resolve) => {
        const im = new Image();
        im.onload = () => resolve();
        im.onerror = () => resolve();
        im.src = assetUrl(url);
        imgs[k] = im;
      }))
    );
    return preloadPromise;
  }

  // =========================================================================
  // DOM References (wired lazily on first open so load order is safe)
  // =========================================================================
  let dom = null;
  function getDom() {
    if (dom) return dom;
    dom = {
      screen:       document.getElementById('screen-cafe'),
      canvas:       document.getElementById('cafe-canvas'),
      ctx:          document.getElementById('cafe-canvas')?.getContext('2d'),
      hud:          document.getElementById('cafe-hud'),
      cupBadge:     document.getElementById('cafe-cup-badge'),
      phaseBadge:   document.getElementById('cafe-phase-badge'),
      timerEl:      document.getElementById('cafe-timer'),
      scoreEl:      document.getElementById('cafe-score'),
      hintBar:      document.getElementById('cafe-hint'),
      introOverlay: document.getElementById('cafe-intro'),
      btnStart:     document.getElementById('btn-cafe-start'),
      btnExit:      document.getElementById('btn-cafe-exit'),
      alertBox:     document.getElementById('cafe-alert'),
      alertArrowL:  document.getElementById('cafe-arrow-left'),
      alertArrowR:  document.getElementById('cafe-arrow-right'),
      alertImg:     document.getElementById('cafe-alert-img'),
      alertName:    document.getElementById('cafe-alert-name'),
      alertQuote:   document.getElementById('cafe-alert-quote'),
      btnDodge:     document.getElementById('btn-cafe-dodge'),
      toast:        document.getElementById('cafe-toast'),
      resultBox:    document.getElementById('cafe-result'),
      resTitle:     document.getElementById('cafe-res-title'),
      resQuote:     document.getElementById('cafe-res-quote'),
      resBreakdown: document.getElementById('cafe-res-breakdown'),
      resImg:       document.getElementById('cafe-res-img'),
      resActions:   document.getElementById('cafe-res-actions'),
      btnRetry:     document.getElementById('btn-cafe-retry'),
      btnResExit:   document.getElementById('btn-cafe-res-exit'),
    };
    return dom;
  }

  // =========================================================================
  // Game State
  // =========================================================================
  let M = null;
  let rafId = null;
  let lastTs = 0;
  let viewRect = { bx: 0, by: 0, bw: VW, bh: VH, scale: 1 };
  let listenersBound = false;
  let _servidosDispatched = false;
  let _activeSession = null; // { fromStory: bool, heroId: string, onExitStandalone }

  function freshCupData() {
    return {
      // Phase A: Plate pieces
      placed: [false, false, false, false],
      plateIdx: 0,
      plateScore: 0,
      plateAccSum: 0,
      pieces: PLATE_SLOTS.map((s) => ({ x: s.startX, y: s.startY, w: s.startW, h: s.startH })),
      // Phase B: Espresso
      espLevel: 0, // 0..1.18
      espRunning: false,
      espDone: false,
      espSpillT: 0,
      espDripT: 0,
      espPenalty: 0,
      espScore: 0,
      // Phase C: Milk
      milkLevel: 0, // 0..1.16
      milkPouring: false,
      milkSpillT: 0,
      milkPenalty: 0,
      milkScore: 0,
      // Phase D: Cocoa
      stencilPlaced: false,
      stencilX: STENCIL_HOME.x,
      stencilY: STENCIL_HOME.y,
      shakerX: SHAKER_HOME.x,
      shakerY: SHAKER_HOME.y,
      shakerActive: false,
      shakerTilt: 0,
      cocoaZones: new Array(12).fill(0), // 6 cols x 2 rows
      cocoaCoverage: 0,
      cocoaShakeDust: 0,
      cocoaPenalty: 0,
      cocoaRevealT: 0,
      cocoaScore: 0,
      // Phase E: Serve
      serveCupX: 1125,
      serveCupY: 280,
      serveCupPlaced: false,
    };
  }

  function makeInitialState() {
    return {
      phase: 'intro', // intro | plate | espresso | milk | cocoa | cocoa_reveal | serve | cup_done | victory | lose
      cupIdx: 0,      // 0 (first cup, left group) | 1 (second cup, right group)
      cup: freshCupData(),
      savedCups: [null, null],
      timeLeft: TOTAL_TIME,
      clockActive: false,
      paused: false,
      scoreBase: 0,
      dodges: 0,
      perfectCups: 0,
      phaseHitFlash: 0,
      camShake: 0,
      // Dragging
      drag: null, // { type: 'plate'|'stencil'|'shaker'|'serve'|'milk', idx?, ox, oy, pid, lastX, lastY }
      // Interruptions
      intState: 'none', // none | warn | cut
      intCurrent: null,
      intTimer: 0,
      intCountThisCup: 0,
      intLastId: null,
      intCooldown: 4.5,
      intFirstCupPlateDone: false,
      intCutX: 0,
      sugar: null, // { x, y, w, h, active }
      lastIntAtCup: [0, 0],
      // Visual particles / transitions
      fxT: 0,
      toastT: 0,
      toastText: '',
      toastColor: '#ffe18a',
      victoryT: 0,
      cupDoneT: 0,
      shakerParticles: [],
    };
  }

  // Toast helper
  function showToast(text, color = '#ffe18a', dur = 1.15) {
    if (!M) return;
    const d = getDom();
    M.toastText = text;
    M.toastT = dur;
    if (d.toast) {
      d.toast.textContent = text;
      d.toast.style.color = color;
      d.toast.classList.add('is-on');
    }
  }

  function syncHud() {
    if (!M) return;
    const d = getDom();
    const cupNum = M.cupIdx + 1;
    if (d.cupBadge) d.cupBadge.textContent = `CAFÉ ${cupNum} DE 2`;
    if (d.timerEl) {
      const s = Math.max(0, Math.ceil(M.timeLeft));
      d.timerEl.textContent = `${s}s`;
      d.timerEl.classList.toggle('is-low', s <= 12);
    }
    if (d.scoreEl) d.scoreEl.textContent = `${M.scoreBase + M.dodges * 50}`;
    const phaseNames = {
      intro: 'LISTO',
      plate: '1 · PLATO',
      espresso: '2 · ESPRESSO',
      milk: '3 · LECHE',
      cocoa: '4 · CACAO DG',
      cocoa_reveal: '4 · ¡LISTO!',
      serve: '5 · SERVIR',
      cup_done: 'SERVIDO',
      victory: '¡COMPLETADO!',
      lose: 'TIEMPO AGOTADO',
    };
    if (d.phaseBadge) d.phaseBadge.textContent = phaseNames[M.phase] || '';

    // Short instruction hint ONLY on Café 1 (retired on Café 2 once learned!)
    if (d.hintBar) {
      if (M.cupIdx === 0 && M.intState === 'none' && !['intro', 'cup_done', 'victory', 'lose'].includes(M.phase)) {
        let txt = '';
        if (M.phase === 'plate') {
          const nxt = PLATE_SLOTS[M.cup.plateIdx];
          txt = nxt ? `Arrastra: ${nxt.label} al punto marcado` : '';
        } else if (M.phase === 'espresso') {
          txt = M.cup.espRunning ? '¡Pulsa el botón iluminado para PARAR en la zona verde!' : 'Pulsa el botón iluminado del grupo IZQUIERDO';
        } else if (M.phase === 'milk') {
          txt = 'Mantén pulsada la JARRA para verter y suelta en la zona verde';
        } else if (M.phase === 'cocoa') {
          txt = !M.cup.stencilPlaced
            ? 'Arrastra la plantilla DG sobre la espuma'
            : 'Desliza el espolvoreador de lado a lado sobre el logo DG';
        } else if (M.phase === 'serve') {
          txt = 'Arrastra la taza terminada al centro del plato';
        }
        d.hintBar.textContent = txt;
        d.hintBar.classList.toggle('hidden', !txt);
      } else {
        d.hintBar.classList.add('hidden');
      }
    }
  }

  // =========================================================================
  // Coordinate Mapping (EXACT same transform for images, masks & hitboxes)
  // =========================================================================
  function computeViewport(cW, cH) {
    const isPort = cH > cW;
    let bw, bh, bx, by;
    if (isPort) {
      bw = cW;
      bh = (cW * VH) / VW;
      bx = 0;
      // Keep cleanly below top HUD bar and above safe area
      by = Math.max(76, Math.round((cH - bh) * 0.44));
    } else {
      // Full 16:9 contain-cover fit with zero cropping of interactive corners
      const s = Math.min(cW / VW, cH / VH);
      bw = VW * s;
      bh = VH * s;
      bx = (cW - bw) * 0.5;
      by = (cH - bh) * 0.5;
    }
    viewRect = { bx, by, bw, bh, scale: bw / VW, isPort };
    return viewRect;
  }

  function clientToVirtual(clientX, clientY) {
    const d = getDom();
    const r = d.canvas.getBoundingClientRect();
    const sx = d.canvas.width / r.width;
    const sy = d.canvas.height / r.height;
    const cx = (clientX - r.left) * sx;
    const cy = (clientY - r.top) * sy;
    return {
      x: (cx - viewRect.bx) / viewRect.scale,
      y: (cy - viewRect.by) / viewRect.scale,
    };
  }

  function drawLayer(ctx, key, x, y, w, h, rotDeg = 0, mirrorX = false, alpha = 1) {
    const im = imgs[key];
    if (!im || !im.complete || !im.naturalWidth) return;
    ctx.save();
    if (alpha < 1) ctx.globalAlpha = alpha;
    ctx.translate(x + w * 0.5, y + h * 0.5);
    if (rotDeg) ctx.rotate((rotDeg * Math.PI) / 180);
    if (mirrorX) ctx.scale(-1, 1);
    ctx.drawImage(im, -w * 0.5, -h * 0.5, w, h);
    ctx.restore();
  }

  function drawDropShadowLayer(ctx, key, x, y, w, h, rotDeg = 0, mirrorX = false, alpha = 1) {
    ctx.save();
    ctx.shadowColor = 'rgba(20, 4, 6, 0.42)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 10;
    drawLayer(ctx, key, x, y, w, h, rotDeg, mirrorX, alpha);
    ctx.restore();
  }

  // =========================================================================
  // Interruptions Scheduler & Resolution
  // =========================================================================
  function canTriggerInterruption() {
    if (!M || !M.clockActive || M.paused || M.intState !== 'none') return false;
    if (!['plate', 'espresso', 'milk', 'cocoa', 'serve'].includes(M.phase)) return false;
    // Café 1: ONLY 1 interruption, and only AFTER player learned to place the plate!
    if (M.cupIdx === 0) {
      if (M.intCountThisCup >= 1) return false;
      if (!M.intFirstCupPlateDone) return false;
    } else {
      // Café 2: 2–3 interruptions separated >= 4.0s
      if (M.intCountThisCup >= 3) return false;
    }
    if (M.intCooldown > 0) return false;
    // Avoid critical stop moments
    if (M.phase === 'espresso' && M.cup.espRunning && M.cup.espLevel >= 0.5) return false;
    if (M.phase === 'milk' && M.cup.milkPouring && M.cup.milkLevel >= 0.55) return false;
    if (M.phase === 'cocoa' && M.cup.cocoaCoverage > 0.72) return false;
    return true;
  }

  function pickInterruption() {
    const pool = INTERRUPTIONS.filter((it) => it.id !== M.intLastId);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    M.intLastId = chosen.id;
    return chosen;
  }

  function startInterruption() {
    if (!M) return;
    const it = pickInterruption();
    M.intCurrent = it;
    M.intState = 'warn';
    M.intTimer = 1.05; // ~1s warning before hit
    M.intCountThisCup++;

    // Audio telegraph
    if (it.sfx === 'sigh') sfx.sigh();
    else if (it.sfx === 'clink') sfx.clink();
    else if (it.sfx === 'laugh') sfx.laugh();
    else sfx.steps();

    // Driss interactive sugar packet right on canvas!
    if (it.isSugar) {
      M.sugar = { x: 1210, y: 310, w: 230, h: 279, active: true };
    } else {
      M.sugar = null;
    }

    const d = getDom();
    if (d.alertImg) d.alertImg.src = assetUrl(ASSET_LIST[it.img]);
    if (d.alertName) d.alertName.textContent = it.name;
    if (d.alertQuote) d.alertQuote.textContent = it.quote;
    if (d.btnDodge) d.btnDodge.textContent = it.isSugar ? '✋ APARTAR' : '⚡ ESQUIVAR';
    if (d.alertArrowL) d.alertArrowL.classList.toggle('hidden', it.side !== 'left');
    if (d.alertArrowR) d.alertArrowR.classList.toggle('hidden', it.side !== 'right');
    if (d.alertBox) d.alertBox.classList.remove('hidden');
    syncHud();
  }

  function hideAlertUI() {
    const d = getDom();
    if (d.alertBox) d.alertBox.classList.add('hidden');
    M && (M.sugar = null);
  }

  function dodgeInterruption(silentMilkLift = false) {
    if (!M || M.intState !== 'warn') return;
    hideAlertUI();
    M.intState = 'none';
    M.intCurrent = null;
    M.intCooldown = M.cupIdx === 0 ? 99 : 4.6;
    M.dodges++;
    sfx.dodge();
    showToast(silentMilkLift ? '¡ESQUIVADO AL SOLTAR! +50' : '¡ESQUIVADO! +50', '#4ade80', 1.15);
    syncHud();
  }

  function triggerInterruptionHit() {
    if (!M || !M.intCurrent) return;
    const it = M.intCurrent;
    hideAlertUI();
    // Freeze active pours & dragging cleanly without losing finished cups
    if (M.phase === 'milk') M.cup.milkPouring = false;
    sfx.stopLoop();
    M.drag = null;

    M.intState = 'cut';
    M.intTimer = 0.72; // ~0.7s reaction cut behind red bar counter
    M.intCutX = it.side === 'left' ? -300 : VW - 260;
    M.camShake = 0.55;
    M.phaseHitFlash = 0.4;
    sfx.bump();

    // Small precision penalty on current phase (never deletes a saved cup!)
    if (M.phase === 'espresso') M.cup.espPenalty = Math.min(40, M.cup.espPenalty + 15);
    else if (M.phase === 'milk') M.cup.milkPenalty = Math.min(30, M.cup.milkPenalty + 12);
    else if (M.phase === 'cocoa') M.cup.cocoaPenalty = Math.min(35, M.cup.cocoaPenalty + 15);
    else if (M.phase === 'plate') M.cup.plateAccSum = Math.max(0, M.cup.plateAccSum - 0.15);
    showToast(`¡EMPujón de ${it.name.split(' ')[0]}!`.toUpperCase(), '#fca5a5', 0.95);
    syncHud();
  }

  // =========================================================================
  // Phase Transitions & Scoring
  // =========================================================================
  function startEspressoPhase() {
    M.phase = 'espresso';
    M.cup.espRunning = false;
    M.cup.espDone = false;
    M.cup.espLevel = 0;
    M.cup.espSpillT = 0;
    M.cup.espDripT = 0;
    if (M.cupIdx === 0) M.intCooldown = Math.max(M.intCooldown, 3.2);
    syncHud();
  }

  function startMilkPhase() {
    sfx.stopLoop();
    M.phase = 'milk';
    M.cup.milkLevel = 0;
    M.cup.milkPouring = false;
    M.cup.milkSpillT = 0;
    syncHud();
  }

  function startCocoaPhase() {
    sfx.stopLoop();
    M.phase = 'cocoa';
    M.cup.stencilPlaced = false;
    M.cup.stencilX = STENCIL_HOME.x;
    M.cup.stencilY = STENCIL_HOME.y;
    M.cup.shakerX = SHAKER_HOME.x;
    M.cup.shakerY = SHAKER_HOME.y;
    M.cup.shakerActive = false;
    M.cup.shakerTilt = 0;
    M.cup.cocoaZones = new Array(12).fill(0);
    M.cup.cocoaCoverage = 0;
    M.shakerParticles = [];
    syncHud();
  }

  function startServePhase() {
    M.phase = 'serve';
    M.cup.serveCupX = 1150;
    M.cup.serveCupY = 260;
    M.cup.serveCupPlaced = false;
    syncHud();
  }

  function finishCurrentCup() {
    M.savedCups[M.cupIdx] = {
      plate: M.cup.plateScore,
      espresso: M.cup.espScore,
      milk: M.cup.milkScore,
      cacao: M.cup.cocoaScore,
    };
    const cupTotal = M.cup.plateScore + M.cup.espScore + M.cup.milkScore + M.cup.cocoaScore;
    M.scoreBase += cupTotal;
    if (cupTotal >= 485) M.perfectCups++;
    sfx.cupComplete();

    if (M.cupIdx === 0) {
      M.phase = 'cup_done';
      M.cupDoneT = 1.15;
      showToast('¡CAFÉ 1 DE 2 SERVIDO!', '#ffd166', 1.15);
      syncHud();
    } else {
      // Both cups done! Stop clock, disable interruptions, show 06_servicio.webp ~1.5s
      M.clockActive = false;
      M.intState = 'none';
      hideAlertUI();
      sfx.stopLoop();
      M.phase = 'victory';
      M.victoryT = 1.65;
      const timeBonus = Math.round(M.timeLeft * 8);
      const dodgeBonus = M.dodges * 50;
      const isPerfect = M.scoreBase >= 960 && M.timeLeft >= 10;
      M.finalResult = {
        score: M.scoreBase + timeBonus + dodgeBonus,
        baseScore: M.scoreBase,
        timeBonus,
        dodgeBonus,
        timeLeft: Math.round(M.timeLeft),
        dodges: M.dodges,
        perfect: isPerfect,
        cups: M.savedCups,
      };
      showVictoryResultUI();
      syncHud();
    }
  }

  function showVictoryResultUI() {
    const d = getDom();
    const r = M.finalResult;
    if (d.resultBox) d.resultBox.classList.remove('hidden');
    if (d.resImg) {
      d.resImg.classList.add('hidden');
    }
    if (d.resTitle) {
      d.resTitle.textContent = r.perfect ? '¡PERFECT! · DOS CAFÉS LISTOS' : '¡SERVICIO COMPLETADO!';
      d.resTitle.style.color = r.perfect ? '#ffe066' : '#86efac';
    }
    if (d.resQuote) d.resQuote.textContent = `Base ${r.baseScore} / 1000 · Tiempo +${r.timeBonus} · Esquivas +${r.dodgeBonus}`;
    if (d.resBreakdown) {
      d.resBreakdown.innerHTML = `
        <span><strong>TOTAL:</strong> ${r.score} PTS</span>
        <span>Café 1: ${r.cups[0].plate + r.cups[0].espresso + r.cups[0].milk + r.cups[0].cacao}/500</span>
        <span>Café 2: ${r.cups[1].plate + r.cups[1].espresso + r.cups[1].milk + r.cups[1].cacao}/500</span>
      `;
    }
    // Hide retry button during story flow victory (it will transition cleanly to Cierre!)
    const fromStory = !!(_activeSession && _activeSession.fromStory);
    if (d.resActions) d.resActions.classList.toggle('hidden', fromStory);
    if (d.btnRetry) d.btnRetry.classList.toggle('hidden', fromStory);
    if (d.btnResExit) d.btnResExit.textContent = fromStory ? 'CONTINUAR »' : 'SALIR DE LA PRUEBA';
  }

  function emitServidosOnce() {
    if (_servidosDispatched) return;
    _servidosDispatched = true;
    const detail = Object.assign({}, M?.finalResult || { score: 0 });
    stopLoop();
    const d = getDom();
    if (d.resultBox) d.resultBox.classList.add('hidden');
    window.dispatchEvent(new CustomEvent('cafes.servidos', { detail }));
  }

  function triggerLose() {
    if (!M || M.phase === 'lose' || M.phase === 'victory') return;
    M.clockActive = false;
    M.intState = 'none';
    M.drag = null;
    sfx.stopLoop();
    hideAlertUI();
    M.phase = 'lose';
    sfx.lose();
    const d = getDom();
    if (d.resultBox) d.resultBox.classList.remove('hidden');
    if (d.resImg) {
      d.resImg.src = assetUrl(ASSET_LIST.p_sergio);
      d.resImg.classList.remove('hidden');
    }
    if (d.resTitle) {
      d.resTitle.textContent = 'SERGIO NÚÑEZ';
      d.resTitle.style.color = '#fca5a5';
    }
    if (d.resQuote) d.resQuote.textContent = '«Pffff… Vaya paquete»';
    if (d.resBreakdown) {
      d.resBreakdown.innerHTML = `<span>Se acabó el tiempo · Base conseguida: ${M.scoreBase} / 1000</span>`;
    }
    if (d.resActions) d.resActions.classList.remove('hidden');
    if (d.btnRetry) d.btnRetry.classList.remove('hidden');
    if (d.btnResExit) d.btnResExit.textContent = 'SALIR';
    syncHud();
  }

  function retryMinigame() {
    if (!M) return;
    sfx.stopLoop();
    hideAlertUI();
    const d = getDom();
    if (d.resultBox) d.resultBox.classList.add('hidden');
    if (d.introOverlay) d.introOverlay.classList.add('hidden');
    _servidosDispatched = false;
    M = makeInitialState();
    M.phase = 'plate';
    M.clockActive = true;
    M.intCooldown = 3.5;
    syncHud();
  }

  // =========================================================================
  // Pointer Input Handlers (Mouse + Multi-Touch Unified)
  // =========================================================================
  function hitRect(px, py, x, y, w, h, pad = 22) {
    return px >= x - pad && px <= x + w + pad && py >= y - pad && py <= y + h + pad;
  }

  function handlePointerDown(e) {
    if (!M || M.paused || ['intro', 'cup_done', 'victory', 'lose'].includes(M.phase)) return;
    if (M.intState === 'cut') return;
    sfx.ensure();
    const p = clientToVirtual(e.clientX, e.clientY);

    // Driss sugar packet swat on canvas!
    if (M.intState === 'warn' && M.sugar && M.sugar.active) {
      if (hitRect(p.x, p.y, M.sugar.x, M.sugar.y, M.sugar.w, M.sugar.h, 30)) {
        dodgeInterruption(false);
        return;
      }
    }

    if (M.phase === 'plate') {
      const idx = M.cup.plateIdx;
      // Check if user grabbed the right next piece first
      const targetPiece = M.cup.pieces[idx];
      if (targetPiece && !M.cup.placed[idx] && hitRect(p.x, p.y, targetPiece.x, targetPiece.y, targetPiece.w, targetPiece.h, 28)) {
        M.drag = { type: 'plate', idx, ox: p.x - targetPiece.x, oy: p.y - targetPiece.y, pid: e.pointerId };
        e.target.setPointerCapture?.(e.pointerId);
        return;
      }
      // Wrong piece feedback
      for (let i = 0; i < M.cup.pieces.length; i++) {
        if (!M.cup.placed[i] && i !== idx) {
          const pc = M.cup.pieces[i];
          if (hitRect(p.x, p.y, pc.x, pc.y, pc.w, pc.h, 14)) {
            sfx.denied();
            showToast(`¡Primero: ${PLATE_SLOTS[idx].label}!`, '#fca5a5', 0.9);
            return;
          }
        }
      }
    } else if (M.phase === 'espresso') {
      const grp = ESPRESSO_GROUPS[M.cupIdx];
      const dx = p.x - grp.button.cx;
      const dy = p.y - grp.button.cy;
      if (dx * dx + dy * dy <= grp.button.r * grp.button.r) {
        if (!M.cup.espRunning) {
          if (M.cup.espSpillT > 0) return;
          M.cup.espRunning = true;
          sfx.startLoop('espresso');
          syncHud();
        } else {
          // Stop extraction & evaluate!
          M.cup.espRunning = false;
          M.cup.espDripT = 0.35;
          sfx.stopLoop();
          const lv = M.cup.espLevel;
          if (lv < 0.68) {
            showToast('¡Falta café! Pulsa otra vez', '#ffd166', 0.95);
          } else if (lv <= 1.0) {
            const dist = Math.abs(lv - 0.78);
            const isPerf = dist <= 0.06 && M.cup.espPenalty === 0;
            const raw = isPerf ? 150 : Math.max(70, Math.round(150 - dist * 240));
            M.cup.espScore = Math.max(50, raw - M.cup.espPenalty);
            if (isPerf) { sfx.perfect(); showToast('¡PERFECT! +150', '#ffe066', 1.1); }
            else { sfx.porcelain(); showToast(`ESPRESSO +${M.cup.espScore}`, '#86efac', 0.95); }
            M.cup.espDone = true;
            setTimeout(() => { if (M && M.phase === 'espresso' && M.cup.espDone) startMilkPhase(); }, 480);
          }
          syncHud();
        }
      }
    } else if (M.phase === 'milk') {
      if (M.cup.milkSpillT > 0) return;
      const px = M.cup.milkPouring ? MILK_PITCHER_POUR.x : MILK_PITCHER_HOME.x;
      const py = M.cup.milkPouring ? MILK_PITCHER_POUR.y : MILK_PITCHER_HOME.y;
      if (hitRect(p.x, p.y, px, py, 368, 371, 60) || hitRect(p.x, p.y, 486, 60, 920, 740, 0)) {
        M.cup.milkPouring = true;
        M.drag = { type: 'milk', pid: e.pointerId };
        sfx.startLoop('milk');
        e.target.setPointerCapture?.(e.pointerId);
      }
    } else if (M.phase === 'cocoa') {
      if (!M.cup.stencilPlaced) {
        if (hitRect(p.x, p.y, M.cup.stencilX, M.cup.stencilY, STENCIL_HOME.w, STENCIL_HOME.h, 38)) {
          M.drag = { type: 'stencil', ox: p.x - M.cup.stencilX, oy: p.y - M.cup.stencilY, pid: e.pointerId };
          e.target.setPointerCapture?.(e.pointerId);
        }
      } else {
        if (hitRect(p.x, p.y, M.cup.shakerX, M.cup.shakerY, SHAKER_SIZE.w, SHAKER_SIZE.h, 60) ||
            hitRect(p.x, p.y, STENCIL_TARGET.x - 40, STENCIL_TARGET.y - 160, 500, 420, 0)) {
          M.cup.shakerActive = true;
          M.drag = { type: 'shaker', ox: SHAKER_SIZE.w * 0.5, oy: SHAKER_SIZE.h * 0.55, pid: e.pointerId, lastX: p.x, lastY: p.y };
          e.target.setPointerCapture?.(e.pointerId);
        }
      }
    } else if (M.phase === 'serve') {
      if (!M.cup.serveCupPlaced && hitRect(p.x, p.y, M.cup.serveCupX, M.cup.serveCupY, 428, 428, 28)) {
        M.drag = { type: 'serve', ox: p.x - M.cup.serveCupX, oy: p.y - M.cup.serveCupY, pid: e.pointerId };
        e.target.setPointerCapture?.(e.pointerId);
      }
    }
  }

  function handlePointerMove(e) {
    if (!M || !M.drag || M.drag.pid !== e.pointerId) return;
    if (M.intState === 'cut') return;
    const p = clientToVirtual(e.clientX, e.clientY);

    if (M.drag.type === 'plate') {
      const pc = M.cup.pieces[M.drag.idx];
      pc.x = p.x - M.drag.ox;
      pc.y = p.y - M.drag.oy;
    } else if (M.drag.type === 'stencil') {
      M.cup.stencilX = p.x - M.drag.ox;
      M.cup.stencilY = p.y - M.drag.oy;
    } else if (M.drag.type === 'shaker') {
      const nx = Math.max(460, Math.min(1260, p.x - M.drag.ox));
      const ny = Math.max(20, Math.min(360, p.y - M.drag.oy));
      const moveDist = Math.hypot(p.x - M.drag.lastX, p.y - M.drag.lastY);
      M.cup.shakerX = nx;
      M.cup.shakerY = ny;
      M.drag.lastX = p.x;
      M.drag.lastY = p.y;

      // Dust particles & multi-zone DG monogram coverage!
      const dropX = nx + SHAKER_SIZE.w * 0.5;
      if (moveDist > 4 && dropX >= 610 && dropX <= 1020) {
        if (Math.random() < 0.5) sfx.shaker();
        for (let k = 0; k < 3; k++) {
          M.shakerParticles.push({
            x: dropX + (Math.random() - 0.5) * 65,
            y: ny + 185 + Math.random() * 20,
            vy: 190 + Math.random() * 140,
            r: 2.5 + Math.random() * 4.5,
            life: 0.45,
          });
        }
        // Map x to 6 horizontal zones across the DG logo + y band to 2 rows (12 zones total)
        const col = Math.max(0, Math.min(5, Math.floor(((dropX - 655) / 315) * 6)));
        const row = ny > 155 ? 1 : 0;
        const idx = row * 6 + col;
        // Also gently sprinkle adjacent row so normal side-to-side sweeping fills cleanly!
        M.cup.cocoaZones[idx] = Math.min(1, M.cup.cocoaZones[idx] + Math.min(0.42, moveDist * 0.015));
        M.cup.cocoaZones[(1 - row) * 6 + col] = Math.min(1, M.cup.cocoaZones[(1 - row) * 6 + col] + Math.min(0.28, moveDist * 0.01));
        const cov = M.cup.cocoaZones.reduce((a, b) => a + b, 0) / M.cup.cocoaZones.length;
        M.cup.cocoaCoverage = cov;
        if (cov >= 0.88 && M.phase === 'cocoa') {
          M.cup.shakerActive = false;
          M.drag = null;
          const isPerf = M.cup.cocoaPenalty === 0;
          M.cup.cocoaScore = Math.max(80, 150 - M.cup.cocoaPenalty);
          if (isPerf) { sfx.perfect(); showToast('¡PERFECT! +150', '#ffe066', 1.15); }
          else { sfx.porcelain(); showToast(`CACAO DG +${M.cup.cocoaScore}`, '#86efac', 0.95); }
          M.phase = 'cocoa_reveal';
          M.cup.cocoaRevealT = 1.15;
          syncHud();
        }
      }
    } else if (M.drag.type === 'serve') {
      M.cup.serveCupX = p.x - M.drag.ox;
      M.cup.serveCupY = p.y - M.drag.oy;
    }
  }

  function handlePointerUp(e) {
    if (!M) return;
    if (M.drag && M.drag.pid !== e.pointerId) return;
    const dType = M.drag?.type;
    const dIdx = M.drag?.idx;
    M.drag = null;

    if (dType === 'plate') {
      const slot = PLATE_SLOTS[dIdx];
      const pc = M.cup.pieces[dIdx];
      const cx = pc.x + pc.w * 0.5;
      const cy = pc.y + pc.h * 0.5;
      const tx = slot.x + slot.w * 0.5;
      const ty = slot.y + slot.h * 0.5;
      const dist = Math.hypot(cx - tx, cy - ty);
      if (dist <= 165) {
        // Snap cleanly into exact montaje.json target!
        pc.x = slot.x; pc.y = slot.y; pc.w = slot.w; pc.h = slot.h;
        M.cup.placed[dIdx] = true;
        M.cup.plateAccSum += Math.max(0.6, 1 - dist / 280);
        M.cup.plateIdx++;
        sfx.porcelain();
        if (M.cup.plateIdx >= PLATE_SLOTS.length) {
          M.cup.plateScore = Math.min(100, Math.round((M.cup.plateAccSum / 4) * 100));
          if (M.cup.plateScore >= 96) { sfx.perfect(); showToast('¡PERFECT! +100', '#ffe066', 0.95); }
          else showToast(`PLATO +${M.cup.plateScore}`, '#86efac', 0.85);
          if (M.cupIdx === 0) M.intFirstCupPlateDone = true;
          setTimeout(() => { if (M && M.phase === 'plate') startEspressoPhase(); }, 340);
        }
        syncHud();
      } else {
        // Wrong drop returns piece cleanly while keeping already-placed pieces
        pc.x = slot.startX; pc.y = slot.startY; pc.w = slot.startW; pc.h = slot.startH;
        sfx.denied();
      }
    } else if (dType === 'milk') {
      if (M.phase === 'milk' && M.cup.milkPouring) {
        M.cup.milkPouring = false;
        sfx.stopLoop();
        // Per spec: if warning is active during milk pour, lifting finger dodges cleanly!
        if (M.intState === 'warn') {
          dodgeInterruption(true);
        }
        const lv = M.cup.milkLevel;
        if (lv >= 0.72 && lv <= 1.0) {
          const dist = Math.abs(lv - 0.82);
          const isPerf = dist <= 0.055 && M.cup.milkPenalty === 0;
          const raw = isPerf ? 100 : Math.max(55, Math.round(100 - dist * 190));
          M.cup.milkScore = Math.max(40, raw - M.cup.milkPenalty);
          if (isPerf) { sfx.perfect(); showToast('¡PERFECT! +100', '#ffe066', 1.05); }
          else { sfx.porcelain(); showToast(`ESPUMA +${M.cup.milkScore}`, '#86efac', 0.9); }
          setTimeout(() => { if (M && M.phase === 'milk') startCocoaPhase(); }, 460);
        }
      }
    } else if (dType === 'stencil') {
      const cx = M.cup.stencilX + STENCIL_TARGET.w * 0.5;
      const cy = M.cup.stencilY + STENCIL_TARGET.h * 0.5;
      const tx = STENCIL_TARGET.x + STENCIL_TARGET.w * 0.5;
      const ty = STENCIL_TARGET.y + STENCIL_TARGET.h * 0.5;
      if (Math.hypot(cx - tx, cy - ty) <= 155) {
        M.cup.stencilX = STENCIL_TARGET.x;
        M.cup.stencilY = STENCIL_TARGET.y;
        M.cup.stencilPlaced = true;
        sfx.metal();
        showToast('¡Barrido de lado a lado!', '#ffd166', 0.95);
        syncHud();
      } else {
        M.cup.stencilX = STENCIL_HOME.x;
        M.cup.stencilY = STENCIL_HOME.y;
        sfx.denied();
      }
    } else if (dType === 'shaker') {
      M.cup.shakerActive = false;
    } else if (dType === 'serve') {
      const cx = M.cup.serveCupX + SERVE_CUP_SLOT.w * 0.5;
      const cy = M.cup.serveCupY + SERVE_CUP_SLOT.h * 0.5;
      const tx = SERVE_CUP_SLOT.x + SERVE_CUP_SLOT.w * 0.5;
      const ty = SERVE_CUP_SLOT.y + SERVE_CUP_SLOT.h * 0.5;
      if (Math.hypot(cx - tx, cy - ty) <= 170) {
        M.cup.serveCupX = SERVE_CUP_SLOT.x;
        M.cup.serveCupY = SERVE_CUP_SLOT.y;
        M.cup.serveCupPlaced = true;
        finishCurrentCup();
      } else {
        M.cup.serveCupX = 1150;
        M.cup.serveCupY = 260;
        sfx.denied();
      }
    }
  }

  function cancelActiveGesture() {
    if (!M) return;
    if (M.phase === 'milk' && M.cup.milkPouring) {
      M.cup.milkPouring = false;
      sfx.stopLoop();
    }
    if (M.phase === 'cocoa') M.cup.shakerActive = false;
    M.drag = null;
  }

  // =========================================================================
  // Update & Fixed Timestep Loop
  // =========================================================================
  function update(dt) {
    if (!M || M.paused) return;
    M.fxT += dt;
    if (M.camShake > 0) M.camShake = Math.max(0, M.camShake - dt * 2.2);
    if (M.phaseHitFlash > 0) M.phaseHitFlash = Math.max(0, M.phaseHitFlash - dt * 2.4);
    if (M.toastT > 0) {
      M.toastT -= dt;
      if (M.toastT <= 0) getDom().toast?.classList.remove('is-on');
    }

    // Reaction cut FREEZES clock, pours & gauges cleanly
    if (M.intState === 'cut') {
      M.intTimer -= dt;
      const dir = M.intCurrent?.side === 'left' ? 1 : -1;
      M.intCutX += dir * dt * 2100;
      if (M.intTimer <= 0) {
        M.intState = 'none';
        M.intCurrent = null;
        M.intCooldown = M.cupIdx === 0 ? 99 : 4.4;
        syncHud();
      }
      return;
    }

    // Main countdown clock
    if (M.clockActive) {
      M.timeLeft -= dt;
      if (M.timeLeft <= 0) {
        M.timeLeft = 0;
        triggerLose();
        return;
      }
      syncHud();
    }

    // Interruption timer
    if (M.intState === 'warn') {
      M.intTimer -= dt;
      if (M.intTimer <= 0) {
        triggerInterruptionHit();
        return;
      }
    } else if (M.clockActive) {
      M.intCooldown = Math.max(0, M.intCooldown - dt);
      if (canTriggerInterruption()) {
        startInterruption();
      }
    }

    // Phase-specific simulation
    if (M.phase === 'espresso') {
      if (M.cup.espDripT > 0) M.cup.espDripT = Math.max(0, M.cup.espDripT - dt);
      if (M.cup.espSpillT > 0) {
        M.cup.espSpillT -= dt;
        if (M.cup.espSpillT <= 0) {
          M.cup.espLevel = 0;
          syncHud();
        }
      } else if (M.cup.espRunning) {
        M.cup.espLevel += dt * 0.42;
        if (M.cup.espLevel > 1.0) {
          // Overflow! Show spill, deduct precision, retry only extraction
          M.cup.espRunning = false;
          M.cup.espSpillT = 0.85;
          M.cup.espPenalty = Math.min(60, M.cup.espPenalty + 25);
          sfx.stopLoop();
          sfx.spill();
          showToast('¡SE DESBORDÓ! Repite la extracción', '#fca5a5', 1.05);
        }
      }
    } else if (M.phase === 'milk') {
      if (M.cup.milkSpillT > 0) {
        M.cup.milkSpillT -= dt;
        if (M.cup.milkSpillT <= 0) {
          M.cup.milkLevel = 0;
          syncHud();
        }
      } else if (M.cup.milkPouring) {
        M.cup.milkLevel += dt * 0.48;
        if (M.cup.milkLevel > 1.0) {
          M.cup.milkPouring = false;
          M.cup.milkSpillT = 0.85;
          M.cup.milkPenalty = Math.min(50, M.cup.milkPenalty + 20);
          sfx.stopLoop();
          sfx.spill();
          showToast('¡SE REBOSÓ LA LECHE! Repite esta fase', '#fca5a5', 1.05);
        }
      }
    } else if (M.phase === 'cocoa') {
      for (let i = M.shakerParticles.length - 1; i >= 0; i--) {
        const pt = M.shakerParticles[i];
        pt.y += pt.vy * dt;
        pt.life -= dt;
        if (pt.life <= 0) M.shakerParticles.splice(i, 1);
      }
    } else if (M.phase === 'cocoa_reveal') {
      M.cup.cocoaRevealT -= dt;
      if (M.cup.cocoaRevealT <= 0) startServePhase();
    } else if (M.phase === 'cup_done') {
      M.cupDoneT -= dt;
      if (M.cupDoneT <= 0) {
        M.cupIdx = 1;
        M.cup = freshCupData();
        M.intCountThisCup = 0;
        M.intCooldown = 4.2;
        M.phase = 'plate';
        syncHud();
      }
    } else if (M.phase === 'victory') {
      if (_activeSession && _activeSession.fromStory) {
        M.victoryT -= dt;
        if (M.victoryT <= 0) emitServidosOnce();
      }
    }
  }

  // =========================================================================
  // Precision Gauge Helper (zone ideal marked + color)
  // =========================================================================
  function drawPrecisionGauge(ctx, x, y, w, h, level, minIdeal, maxIdeal, label) {
    ctx.save();
    ctx.fillStyle = 'rgba(18, 10, 12, 0.86)';
    ctx.strokeStyle = 'rgba(225, 183, 138, 0.78)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fill(); ctx.stroke();

    // Inner track
    const pad = 10;
    const tx = x + pad, ty = y + pad, tw = w - pad * 2, th = h - pad * 2;
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.beginPath(); ctx.roundRect(tx, ty, tw, th, 10); ctx.fill();

    // Ideal green zone
    const gx = tx + tw * minIdeal;
    const gw = tw * (maxIdeal - minIdeal);
    ctx.fillStyle = 'rgba(74, 222, 128, 0.34)';
    ctx.fillRect(gx, ty, gw, th);
    ctx.strokeStyle = '#4ade80';
    ctx.lineWidth = 3;
    ctx.strokeRect(gx, ty, gw, th);

    // Fill level
    const clamped = Math.max(0, Math.min(1, level));
    const col = clamped > maxIdeal ? '#f87171' : clamped >= minIdeal ? '#4ade80' : '#fbbf24';
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.roundRect(tx, ty, tw * clamped, th, 8); ctx.fill();

    // Label
    ctx.fillStyle = '#fff4e3';
    ctx.font = '800 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + w * 0.5, y - 14);
    ctx.restore();
  }

  // =========================================================================
  // Main Render Loop (1672 x 941 virtual space)
  // =========================================================================
  function render() {
    if (!M) return;
    const d = getDom();
    if (!d.canvas || !d.ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = d.canvas.getBoundingClientRect();
    const targetW = Math.max(1, Math.round(rect.width * dpr));
    const targetH = Math.max(1, Math.round(rect.height * dpr));
    if (d.canvas.width !== targetW || d.canvas.height !== targetH) {
      d.canvas.width = targetW;
      d.canvas.height = targetH;
    }
    const ctx = d.ctx;
    const cW = d.canvas.width;
    const cH = d.canvas.height;
    const { bx, by, bw, bh, scale, isPort } = computeViewport(cW, cH);

    ctx.save();
    ctx.fillStyle = '#160e10';
    ctx.fillRect(0, 0, cW, cH);

    // Camera shake during interruption bump
    const shkX = M.camShake > 0 ? (Math.random() - 0.5) * 26 * M.camShake : 0;
    const shkY = M.camShake > 0 ? (Math.random() - 0.5) * 20 * M.camShake : 0;

    ctx.beginPath();
    ctx.rect(bx, by, bw, bh);
    ctx.clip();
    ctx.translate(bx + shkX, by + shkY);
    ctx.scale(scale, scale);

    if (M.phase === 'intro') {
      drawLayer(ctx, 'cafetera', 0, 0, VW, VH);
    } else if (M.intState === 'cut') {
      // Exact montaje.json "¡Paso!" layering: 05_tras_barra -> character -> 05_mostrador foreground!
      drawLayer(ctx, 'tras_barra', 0, 0, VW, VH);
      const spKey = M.intCurrent?.sprite || 'paso_derecha';
      const sw = spKey === 'paso_bandeja' ? 532 : 511;
      const sh = spKey === 'paso_bandeja' ? 503 : 529;
      drawLayer(ctx, spKey, M.intCutX, 200, sw, sh, 0, M.intCurrent?.side === 'right' && spKey === 'paso_derecha');
      drawLayer(ctx, 'mostrador', 0, 685, VW, 256);
    } else if (M.phase === 'plate' || M.phase === 'serve' || M.phase === 'cup_done') {
      drawLayer(ctx, 'encimera', 0, 0, VW, VH);

      // Highlight ONLY the next required target slot during phase A
      if (M.phase === 'plate' && M.cup.plateIdx < PLATE_SLOTS.length) {
        const s = PLATE_SLOTS[M.cup.plateIdx];
        const pulse = 0.55 + Math.sin(M.fxT * 6) * 0.25;
        ctx.save();
        ctx.strokeStyle = `rgba(255, 224, 102, ${pulse})`;
        ctx.fillStyle = `rgba(255, 224, 102, ${pulse * 0.16})`;
        ctx.lineWidth = 5;
        ctx.setLineDash([16, 10]);
        ctx.beginPath(); ctx.roundRect(s.x, s.y, s.w, s.h, 28); ctx.fill(); ctx.stroke();
        ctx.restore();
      }

      // Draw placed plate pieces in exact montaje.json order
      PLATE_SLOTS.forEach((s, i) => {
        if (M.cup.placed[i]) {
          drawDropShadowLayer(ctx, s.id, s.x, s.y, s.w, s.h, 0, s.mirror);
        }
      });

      // Draw unplaced side pieces (dragged piece drawn on top!)
      if (M.phase === 'plate') {
        PLATE_SLOTS.forEach((s, i) => {
          if (!M.cup.placed[i] && (!M.drag || M.drag.idx !== i)) {
            const pc = M.cup.pieces[i];
            const dim = i === M.cup.plateIdx ? 1 : 0.72;
            drawDropShadowLayer(ctx, s.id, pc.x, pc.y, pc.w, pc.h, 0, s.mirror, dim);
          }
        });
        if (M.drag && M.drag.type === 'plate') {
          const i = M.drag.idx;
          const pc = M.cup.pieces[i];
          drawDropShadowLayer(ctx, PLATE_SLOTS[i].id, pc.x, pc.y, pc.w, pc.h, 0, PLATE_SLOTS[i].mirror);
        }
      }

      // Phase E: Serve cup target + draggable cup
      if (M.phase === 'serve' || M.phase === 'cup_done') {
        if (!M.cup.serveCupPlaced) {
          const pulse = 0.55 + Math.sin(M.fxT * 6) * 0.25;
          ctx.save();
          ctx.strokeStyle = `rgba(255, 224, 102, ${pulse})`;
          ctx.fillStyle = `rgba(255, 224, 102, ${pulse * 0.14})`;
          ctx.lineWidth = 5;
          ctx.setLineDash([16, 10]);
          ctx.beginPath(); ctx.ellipse(SERVE_CUP_SLOT.x + 214, SERVE_CUP_SLOT.y + 214, 165, 165, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
        // Layer cup behind spoon/cookie/chocolate? Actually in montaje.json "Colocar la taza", cup sits between plato_negro & cucharilla!
        const cx = M.cup.serveCupPlaced ? SERVE_CUP_SLOT.x : M.cup.serveCupX;
        const cy = M.cup.serveCupPlaced ? SERVE_CUP_SLOT.y : M.cup.serveCupY;
        drawDropShadowLayer(ctx, 'taza_cacao_dg', cx, cy, SERVE_CUP_SLOT.w, SERVE_CUP_SLOT.h);
        if (M.cup.serveCupPlaced) {
          // Redraw foreground accessories over cup rim base exactly like montaje.json
          ['cucharilla', 'galleta', 'chocolate'].forEach((id) => {
            const s = PLATE_SLOTS.find((it) => it.id === id);
            drawDropShadowLayer(ctx, s.id, s.x, s.y, s.w, s.h, 0, s.mirror);
          });
        }
      }
    } else if (M.phase === 'espresso') {
      drawLayer(ctx, 'cafetera', 0, 0, VW, VH);
      const grp = ESPRESSO_GROUPS[M.cupIdx];

      // Glow active button ONLY on active group!
      const [bxBtn, byBtn, bwBtn, bhBtn] = grp.button.box;
      const pulse = 0.55 + Math.sin(M.fxT * 7) * 0.35;
      ctx.save();
      ctx.shadowColor = M.cup.espRunning ? '#4ade80' : '#ffe066';
      ctx.shadowBlur = 28;
      ctx.strokeStyle = M.cup.espRunning ? '#4ade80' : '#ffe066';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(bxBtn - 8, byBtn - 8, bwBtn + 16, bhBtn + 16, 10); ctx.stroke();
      ctx.fillStyle = M.cup.espRunning ? `rgba(74,222,128,${pulse * 0.42})` : `rgba(255,224,102,${pulse * 0.42})`;
      ctx.fill();
      ctx.restore();

      // Cup streams (two independent chorro_cafe instances behind cup rim front!)
      if (M.cup.espRunning) {
        const wob = Math.sin(M.fxT * 28) * 1.5;
        grp.spouts.forEach(([sx, sy]) => {
          drawLayer(ctx, 'fx_chorro_cafe', sx - 9 + wob, sy, 18, 44 + (M.fxT * 40) % 6);
        });
      } else if (M.cup.espDripT > 0) {
        const p = 1 - M.cup.espDripT / 0.35;
        ctx.save();
        ctx.fillStyle = '#3b1e10';
        ctx.beginPath(); ctx.arc(grp.spouts[0][0], grp.spouts[0][1] + 6 + p * 36, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // Draw stationary cup + elliptical espresso fill transitioning cleanly to frontal_espresso!
      drawLayer(ctx, 'frontal_vacia', grp.cup.x, grp.cup.y, grp.cup.w, grp.cup.h);
      if (M.cup.espLevel > 0.05) {
        ctx.save();
        // Clip inside cup inner rim ellipse (scaled from 542x476 -> 160x141)
        const rx = grp.cup.w / 542;
        const ry = grp.cup.h / 476;
        const ecx = grp.cup.x + 210 * rx;
        const ecy = grp.cup.y + 54 * ry;
        ctx.beginPath();
        ctx.ellipse(ecx, ecy, 184 * rx, 34 * ry, 0, 0, Math.PI * 2);
        ctx.clip();
        ctx.fillStyle = `rgba(54, 24, 12, ${Math.min(0.95, M.cup.espLevel * 1.25)})`;
        ctx.fillRect(grp.cup.x, grp.cup.y, grp.cup.w, grp.cup.h * 0.35);
        ctx.restore();
        if (M.cup.espLevel >= 0.48) {
          drawLayer(ctx, 'frontal_espresso', grp.cup.x, grp.cup.y, grp.cup.w, grp.cup.h, 0, false, Math.min(1, (M.cup.espLevel - 0.48) / 0.42));
        }
      }

      // Overflow spill graphic
      if (M.cup.espSpillT > 0) {
        drawLayer(ctx, 'fx_derrame', grp.cup.x - 110, grp.cup.y + 92, 380, 194, 0, false, Math.min(1, M.cup.espSpillT * 2));
      }

      // Precision bar with marked ideal zone
      drawPrecisionGauge(ctx, 526, 720, 620, 56, M.cup.espLevel, 0.68, 0.88, M.cup.espRunning ? '¡PARA EN LA ZONA VERDE!' : 'PULSA EL BOTÓN ILUMINADO');
    } else if (M.phase === 'milk') {
      drawLayer(ctx, 'encimera', 0, 0, VW, VH);

      // Stationary close-up espresso cup (NEVER scaled!)
      drawDropShadowLayer(ctx, 'taza_espresso', MILK_CUP.x, MILK_CUP.y, MILK_CUP.w, MILK_CUP.h);

      // Milk foam growing smoothly inside the exact top ellipse (210,126 in 544x544)
      if (M.cup.milkLevel > 0.02) {
        const sc = MILK_CUP.w / 544;
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(MILK_CUP.x + 210 * sc, MILK_CUP.y + 126 * sc, 178 * sc, 94 * sc, 0, 0, Math.PI * 2);
        ctx.clip();
        drawLayer(ctx, 'taza_espuma', MILK_CUP.x, MILK_CUP.y, MILK_CUP.w, MILK_CUP.h, 0, false, Math.min(1, M.cup.milkLevel * 1.15));
        ctx.restore();
      }

      // Pouring milk stream anchored between tilted spout & cup opening!
      if (M.cup.milkPouring) {
        drawLayer(ctx, 'fx_chorro_leche', 646, 255, 120, 238);
      }

      // Pitcher (home upright or tilted pouring!)
      const pCfg = M.cup.milkPouring ? MILK_PITCHER_POUR : MILK_PITCHER_HOME;
      drawDropShadowLayer(ctx, 'jarra_leche', pCfg.x, pCfg.y, pCfg.w, pCfg.h, pCfg.rot);

      if (M.cup.milkSpillT > 0) {
        drawLayer(ctx, 'fx_derrame', MILK_CUP.x - 40, MILK_CUP.y + 340, 628, 320, 0, false, Math.min(1, M.cup.milkSpillT * 2));
      }

      drawPrecisionGauge(ctx, 62, 232, 378, 54, M.cup.milkLevel, 0.72, 0.92, M.cup.milkPouring ? 'SUELTA EN ZONA VERDE' : 'MANTÉN LA JARRA');
    } else if (M.phase === 'cocoa') {
      drawLayer(ctx, 'encimera', 0, 0, VW, VH);
      drawDropShadowLayer(ctx, 'taza_espuma', COCOA_CUP.x, COCOA_CUP.y, COCOA_CUP.w, COCOA_CUP.h);

      // Subtle cocoa dusting deposited strictly inside the DG monogram zone under stencil
      if (M.cup.cocoaCoverage > 0.04) {
        const sc = COCOA_CUP.w / 544;
        ctx.save();
        ctx.beginPath();
        ctx.rect(COCOA_CUP.x + 88 * sc, COCOA_CUP.y + 72 * sc, 252 * sc, 118 * sc);
        ctx.clip();
        drawLayer(ctx, 'taza_cacao_dg', COCOA_CUP.x, COCOA_CUP.y, COCOA_CUP.w, COCOA_CUP.h, 0, false, Math.min(0.95, M.cup.cocoaCoverage * 1.05));
        ctx.restore();
      }

      // Target highlight before stencil is centered
      if (!M.cup.stencilPlaced) {
        const pulse = 0.5 + Math.sin(M.fxT * 6) * 0.25;
        ctx.save();
        ctx.strokeStyle = `rgba(255, 224, 102, ${pulse})`;
        ctx.lineWidth = 5;
        ctx.setLineDash([14, 10]);
        ctx.beginPath(); ctx.roundRect(STENCIL_TARGET.x, STENCIL_TARGET.y, STENCIL_TARGET.w, STENCIL_TARGET.h, 30); ctx.stroke();
        ctx.restore();
      }

      // Stencil
      drawDropShadowLayer(ctx, 'plantilla_dg', M.cup.stencilX, M.cup.stencilY, STENCIL_TARGET.w, STENCIL_TARGET.h);

      // Cocoa shaker & dust cloud once stencil placed
      if (M.cup.stencilPlaced) {
        if (M.cup.shakerActive) {
          drawLayer(ctx, 'fx_cacao', M.cup.shakerX - 24, M.cup.shakerY + 185, 198, 254);
        }
        M.shakerParticles.forEach((pt) => {
          ctx.fillStyle = `rgba(82, 42, 20, ${Math.min(0.85, pt.life * 2)})`;
          ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2); ctx.fill();
        });
        const tilt = M.cup.shakerActive ? 166 + Math.sin(M.fxT * 24) * 10 : SHAKER_HOME.rot;
        drawDropShadowLayer(ctx, 'espolvoreador', M.cup.shakerX, M.cup.shakerY, SHAKER_SIZE.w, SHAKER_SIZE.h, tilt);

        drawPrecisionGauge(ctx, 74, 250, 448, 54, M.cup.cocoaCoverage, 0.88, 1.0, 'COBERTURA DEL DG');
      }
    } else if (M.phase === 'cocoa_reveal') {
      drawLayer(ctx, 'encimera', 0, 0, VW, VH);
      drawDropShadowLayer(ctx, 'taza_cacao_dg', FINAL_CUP_HERO.x, FINAL_CUP_HERO.y, FINAL_CUP_HERO.w, FINAL_CUP_HERO.h);
    } else if (M.phase === 'victory') {
      drawLayer(ctx, 'servicio', 0, 0, VW, VH);
    } else if (M.phase === 'lose') {
      drawLayer(ctx, 'encimera', 0, 0, VW, VH);
    }

    // Driss interactive sugar packet during warning!
    if (M.intState === 'warn' && M.sugar && M.sugar.active) {
      const wob = Math.sin(M.fxT * 18) * 8;
      drawDropShadowLayer(ctx, 'azucar', M.sugar.x, M.sugar.y + wob, M.sugar.w, M.sugar.h, Math.sin(M.fxT * 14) * 8);
    }

    // Hit flash vignette
    if (M.phaseHitFlash > 0.02) {
      ctx.fillStyle = `rgba(230, 57, 70, ${M.phaseHitFlash * 0.4})`;
      ctx.fillRect(0, 0, VW, VH);
    }
    ctx.restore();

    if (isPort) {
      ctx.save();
      ctx.strokeStyle = 'rgba(225, 183, 138, 0.45)';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.restore();
    }
  }

  function loop(ts) {
    if (!M) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (rafId) cancelAnimationFrame(rafId);
    lastTs = 0;
    rafId = requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    sfx.stopLoop();
    hideAlertUI();
  }

  // =========================================================================
  // Bind DOM & Global Listeners Once
  // =========================================================================
  function bindOnce() {
    if (listenersBound) return;
    listenersBound = true;
    const d = getDom();
    if (!d.canvas) return;

    d.canvas.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', cancelActiveGesture);

    d.btnStart?.addEventListener('click', () => {
      if (!M) return;
      sfx.ensure();
      sfx.porcelain();
      d.introOverlay?.classList.add('hidden');
      M.phase = 'plate';
      M.clockActive = true;
      M.intCooldown = 3.5;
      syncHud();
    });

    d.btnDodge?.addEventListener('click', () => {
      dodgeInterruption(false);
    });

    d.btnRetry?.addEventListener('click', () => {
      retryMinigame();
    });

    const exitFn = () => {
      close();
      if (_activeSession && typeof _activeSession.onExit === 'function') _activeSession.onExit();
      else if (typeof window.__mbSetScreen === 'function') window.__mbSetScreen('title');
    };
    d.btnExit?.addEventListener('click', exitFn);
    d.btnResExit?.addEventListener('click', () => {
      if (M && M.phase === 'victory' && _activeSession?.fromStory) emitServidosOnce();
      else exitFn();
    });

    // Pause cleanly on tab/window blur & cancel any active pour
    document.addEventListener('visibilitychange', () => {
      if (!M) return;
      if (document.hidden) {
        M.paused = true;
        cancelActiveGesture();
      } else {
        M.paused = false;
        lastTs = 0;
      }
    });
    window.addEventListener('blur', () => {
      if (!M) return;
      cancelActiveGesture();
    });
  }

  // =========================================================================
  // Public API + 'cafes.iniciar' Listener (connects Paquete 01 -> 02 -> 01!)
  // =========================================================================
  async function open(opts = {}) {
    bindOnce();
    _servidosDispatched = false;
    _activeSession = {
      fromStory: !!opts.fromStory,
      heroId: opts.heroId || 'enrico',
      onExit: opts.onExit || null,
    };

    const d = getDom();
    if (!d.screen) return;

    // Switch screen cleanly through main app (hides combat touch deck!)
    if (typeof window.__mbSetScreen === 'function') window.__mbSetScreen('cafe');
    else {
      document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
      d.screen.classList.add('active');
    }

    M = makeInitialState();
    d.introOverlay?.classList.remove('hidden');
    d.resultBox?.classList.add('hidden');
    d.alertBox?.classList.add('hidden');
    if (d.btnStart) {
      d.btnStart.disabled = true;
      d.btnStart.textContent = 'CARGANDO…';
    }
    syncHud();
    startLoop();

    // Preload all 25 WebPs before enabling the timer start!
    await preloadAll();
    if (d.btnStart) {
      d.btnStart.disabled = false;
      d.btnStart.textContent = 'EMPEZAR';
    }
    sfx.steam();
  }

  function close() {
    stopLoop();
    M = null;
  }

  // Listen to 'cafes.iniciar' from Paquete 01!
  window.addEventListener('cafes.iniciar', (e) => {
    e.preventDefault(); // Take over seamlessly!
    open({
      fromStory: true,
      heroId: e.detail?.heroId || 'enrico',
    });
  });

  window.MartiniCafe = { open, close, retry: retryMinigame };
})();
