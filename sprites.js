/* MARTINI BATTLE — HD 2D Cel-Shaded Comic Fighter & VFX Renderer */
(() => {
  'use strict';

  const OUTLINE = '#100b1c';
  const ASSET_MAP = window.__MB_ASSETS__ || {};
  const ASSET_VER = '?v=77';
  const assetUrl = (p) => {
    if (ASSET_MAP[p]) return ASSET_MAP[p];
    if (!p || p.startsWith('data:') || p.includes('?')) return p;
    return `${p}${ASSET_VER}`;
  };

  // Cache crisp full-body comic sprites
  const spriteImgs = {};
  const headImgs = {};
  ['enrico', 'nathan', 'manu', 'sergio', 'mark', 'driss', 'jose', 'jose_almacen', 'andrea', 'nick', 'vanessa', 'matt', 'davide', 'blas', 'raul', 'pablo'].forEach((id) => {
    const si = new Image();
    si.src = assetUrl(`assets/s_${id}.png`);
    spriteImgs[id] = si;
    const hi = new Image();
    hi.src = assetUrl(`assets/h_${id}.png`);
    headImgs[id] = hi;
  });
  const sergioHeadImg = new Image();
  sergioHeadImg.src = assetUrl('assets/s_sergio_head.png');
  const caballoImg = new Image();
  caballoImg.src = assetUrl('assets/fx_caballo.png');
  const djBoothImg = new Image();
  djBoothImg.src = assetUrl('assets/fx_dj_booth.png');
  const poliBottleImg = new Image();
  poliBottleImg.src = assetUrl('assets/fx_poli_bottle.png');

  // Also grab custom uploaded images if the user swapped a photo at runtime
  function getBodyImg(f) {
    const id = f.def.id;
    const im = spriteImgs[id];
    if (im && im.complete && im.naturalWidth > 0) return im;
    return null;
  }

  function getHeadImg(f) {
    const id = f.def.id;
    const hi = headImgs[id];
    if (hi && hi.complete && hi.naturalWidth > 0) return hi;
    return null;
  }

  // HYBRID MODE (v76):
  // - Calm / intact stances (idle, block, victory, non-kick specials/supers): 100% untouched original HD sprite (assets/s_<id>.png) — ZERO seams or patches!
  // - Dynamic combat actions (walk, crouch, jump, land, hit, knock, getup, punch/kick high/mid/low, nathan_sp2, sergio headbutt):
  //   HD painted cut-out 2D skeletal rig (zero scaleY, rigid bones, 2-bone IK, 5-phase motion)!
  function drawComicFighter(ctx, f) {
    const id = f.def.id;
    const t = f.animTime;
    const noVfx = !!window.__MB_NOVFX__;
    const rig = window.FighterRig;
    const sc = (rig && rig.BASE_SCALE && rig.BASE_SCALE[id]) ? rig.BASE_SCALE[id] : 0.620;
    const baseH = 440 * sc;

    // Ground contact shadow (tracks real center of mass and lowers softly on knock)
    const hRatio = Math.max(0.38, 1 - (612 - f.y) / 420);
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    const shMult = f.state === 'knock' && f.y >= 606 ? 1.75 : f.state === 'crouch' || f.move?.kind === 'kick_low' ? 1.25 : 1;
    ctx.ellipse(f.x, 616, 62 * hRatio * shMult, 14 * hRatio * (f.state === 'knock' && f.y >= 606 ? 0.85 : 1), 0, 0, Math.PI * 2);
    ctx.fill();

    // Super-ready subtle golden aura ring behind fighter
    if (!noVfx && f.super >= 100) {
      ctx.save();
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.40 + Math.sin(t * 14) * 0.22;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y - baseH * 0.48, 72, baseH * 0.50, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const mk = f.move?.kind || '';
    const isDynamicRigState =
      f.state === 'walk' ||
      f.state === 'crouch' ||
      f.state === 'jump' ||
      f.state === 'land' ||
      f.state === 'hit' ||
      f.state === 'knock' ||
      f.state === 'getup' ||
      f.state === 'attack' ||
      mk === 'nathan_sp2' ||
      mk === 'sergio_sp1' ||
      mk === 'sergio_super';

    const im = getBodyImg(f);
    const useIntact = !isDynamicRigState && !!im && !(id === 'sergio' && f.headScale > 1.04);

    let sk = null;
    if (useIntact) {
      const aspect = im.naturalWidth / im.naturalHeight;
      const drawW = baseH * aspect;
      const breathBob = f.state === 'idle' ? -Math.abs(Math.sin(t * 4.5)) * 2.4 : f.state === 'victory' ? -Math.abs(Math.sin(t * 6.5)) * 10 : 0;
      ctx.save();
      ctx.translate(f.x, f.y + breathBob);
      ctx.scale(f.facing, 1);
      if (!noVfx && f.flashTimer > 0 && Math.floor(f.flashTimer * 40) % 2 === 0) {
        ctx.filter = 'brightness(2.2) contrast(1.2)';
      }
      ctx.drawImage(im, -drawW / 2, -baseH + 8, drawW, baseH);
      ctx.restore();
    } else if (rig && rig.draw) {
      sk = rig.draw(ctx, f);
    } else if (im) {
      const aspect = im.naturalWidth / im.naturalHeight;
      const dw = baseH * aspect;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.scale(f.facing, 1);
      ctx.drawImage(im, -dw / 2, -baseH + 8, dw, baseH);
      ctx.restore();
    }

    // Resolve live local effector points (relative to f.x, f.y, flipped by f.facing)
    const handF = sk ? { x: sk.fArm.ex, y: sk.fArm.ey } : { x: 64, y: -162 };
    const handR = sk ? { x: sk.bArm.ex, y: sk.bArm.ey } : (id === 'nick' ? { x: 60, y: -198 } : { x: 52, y: -222 });
    const footF = sk ? { x: sk.fLeg.ex, y: sk.fLeg.ey } : { x: 96, y: -116 };
    const kneeF = sk ? { x: sk.fLeg.jx, y: sk.fLeg.jy } : { x: 46, y: -96 };
    const neckP = sk ? sk.neck : { x: 0, y: -baseH * 0.78 };

    // Overhead triangle player marker (matches IMG_4903.jpeg)
    if (!noVfx) {
      const headBoost = id === 'sergio' ? (f.headScale - 1) * 68 : 0;
      const markerTop = Math.min(neckP.y - 68, -220) - 18 - headBoost;
      const markerY = f.y + markerTop;
      ctx.fillStyle = f.side === 0 ? '#ffe066' : '#00e5ff';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(Math.round(f.x), Math.round(markerY + 13));
      ctx.lineTo(Math.round(f.x - 11), Math.round(markerY - 3));
      ctx.lineTo(Math.round(f.x + 11), Math.round(markerY - 3));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Enter fighter-facing local frame for bone-synced props & VFX trails
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing, 1);

    // Bone-synced kinetic trails during active impact phase (HIDDEN when ?novfx=1!)
    if (!noVfx && f.move && f.move.dur > 0) {
      const prog = 1 - Math.max(0, f.stateTimer / f.move.dur);
      const isActive = prog >= 0.28 && prog <= 0.68;
      if (isActive) {
        const mk = f.move.kind;
        let tip = null;
        let origin = null;
        let col = f.def.accent || '#ffe066';
        let r = 68;
        let heavy = false;

        if (mk === 'kick_high') {
          tip = footF; origin = kneeF; col = '#ffbe2e'; r = 74; heavy = true;
        } else if (mk === 'kick' || mk === 'nathan_sp2') {
          tip = footF; origin = kneeF; col = id === 'nathan' ? '#00e5ff' : '#ffe066'; r = 62; heavy = true;
        } else if (mk === 'kick_low') {
          tip = footF; origin = kneeF; col = '#38bdf8'; r = 64; heavy = true;
        } else if (mk === 'punch_high') {
          tip = handF; origin = sk ? { x: sk.fArm.jx, y: sk.fArm.jy } : handF; col = f.def.accent2 || '#ffe066'; r = 56; heavy = true;
        } else if (mk === 'punch_low') {
          tip = handF; origin = sk ? { x: sk.fArm.jx, y: sk.fArm.jy } : handF; col = f.def.accent || '#f97316'; r = 46;
        } else if (mk === 'punch') {
          tip = handF; origin = sk ? { x: sk.fArm.jx, y: sk.fArm.jy } : handF; col = f.def.accent || '#ffe066'; r = 52;
        }

        if (tip) {
          const ang = origin ? Math.atan2(tip.y - origin.y, tip.x - origin.x) : 0;
          ctx.save();
          // Trailing kinetic streak hugging the EXACT limb vector (origin -> tip)
          if (origin && (mk === 'kick_high' || mk === 'kick_low' || mk === 'kick')) {
            const lg = ctx.createLinearGradient(origin.x, origin.y, tip.x, tip.y);
            lg.addColorStop(0, 'rgba(255,255,255,0)');
            lg.addColorStop(0.65, col);
            lg.addColorStop(1, '#ffffff');
            ctx.strokeStyle = lg;
            ctx.lineWidth = mk === 'kick_low' ? 14 : 18;
            ctx.lineCap = 'round';
            ctx.globalAlpha = 0.62;
            ctx.beginPath();
            ctx.moveTo(origin.x, origin.y);
            ctx.lineTo(tip.x, tip.y);
            ctx.stroke();
          }

          // Crisp arc right around the live foot/fist tip
          ctx.globalAlpha = 0.92;
          ctx.translate(tip.x, tip.y);
          ctx.rotate(ang);
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = heavy ? 8 : 6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(-r * 0.45, 0, r * 0.65, -0.78, 0.72);
          ctx.stroke();
          ctx.strokeStyle = col;
          ctx.lineWidth = heavy ? 6 : 4;
          ctx.beginPath();
          ctx.arc(-r * 0.45, 0, r * 0.76, -0.86, 0.80);
          ctx.stroke();

          // Small impact star burst on tip
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 3;
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 + t * 14;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * 5, Math.sin(a) * 5);
            ctx.lineTo(Math.cos(a) * (heavy ? 24 : 16), Math.sin(a) * (heavy ? 24 : 16));
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }

    // SERGIO GIANT HEAD shockwaves radiating off his real head center (skipped in novfx!)
    if (!noVfx && id === 'sergio' && f.headScale > 1.04) {
      const hs = f.headScale;
      const fx = neckP.x + 28 * hs;
      const fy = neckP.y - 36 * hs;
      ctx.save();
      const glow = ctx.createRadialGradient(fx, fy, 6, fx, fy, 52 * hs);
      glow.addColorStop(0, hs > 2.4 ? 'rgba(255, 190, 46, 0.52)' : 'rgba(255, 190, 46, 0.30)');
      glow.addColorStop(1, 'rgba(255, 84, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(fx, fy, 52 * hs, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = hs > 2.4 ? '#ffe066' : '#ffbe2e';
      ctx.lineWidth = hs > 2.4 ? 7 : 5;
      ctx.beginPath(); ctx.arc(fx + 10, fy, 26 * hs, -1.15, 1.15); ctx.stroke();
      ctx.strokeStyle = '#ff5400';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(fx + 20, fy, 34 * hs, -0.95, 0.95); ctx.stroke();
      ctx.restore();
    }

    // Enrico glowing HD comic Grappa Poli bottle anchored directly on his front hand!
    if (id === 'enrico' && (f.bottleGlow > 0 || f.state === 'victory')) {
      ctx.save();
      ctx.translate(handF.x, handF.y);
      ctx.rotate(0.18);
      if (!noVfx) {
        const fg = ctx.createRadialGradient(0, -48, 4, 0, -48, 30);
        fg.addColorStop(0, 'rgba(255, 243, 176, 0.92)');
        fg.addColorStop(0.5, 'rgba(255, 110, 0, 0.55)');
        fg.addColorStop(1, 'rgba(255, 80, 0, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath(); ctx.arc(0, -48, 30, 0, Math.PI * 2); ctx.fill();
      }
      if (poliBottleImg.complete && poliBottleImg.naturalWidth > 0) {
        const bh = 90;
        const bw = bh * (poliBottleImg.naturalWidth / poliBottleImg.naturalHeight);
        ctx.drawImage(poliBottleImg, -bw * 0.5, -bh * 0.80, bw, bh);
      }
      ctx.restore();
    }

    // Mark glowing IQOS vapor puffs anchored near head/hand
    if (!noVfx && id === 'mark' && (f.state === 'special' || f.state === 'super' || f.state === 'victory')) {
      ctx.save();
      ctx.fillStyle = 'rgba(224, 242, 254, 0.78)';
      ctx.beginPath();
      ctx.arc(handF.x + Math.sin(t * 14) * 5, handF.y - 12, 16, 0, Math.PI * 2);
      ctx.arc(handF.x + 22, handF.y - 26 + Math.cos(t * 12) * 5, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Driss sparkling soap bubbles anchored near front hand
    if (!noVfx && id === 'driss' && (f.state === 'special' || f.state === 'super' || f.state === 'victory')) {
      ctx.save();
      ctx.strokeStyle = '#e0fbff';
      ctx.fillStyle = 'rgba(200, 250, 255, 0.35)';
      ctx.lineWidth = 2.5;
      [[0, -14, 10], [20, -38, 7], [-8, -48, 6]].forEach(([bx, by, br], i) => {
        ctx.beginPath();
        ctx.arc(handF.x + bx + Math.sin(t * 10 + i) * 5, handF.y + by, br, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      });
      ctx.restore();
    }

    // José radiant golden-white aura sparks
    if (!noVfx && id === 'jose' && (f.state === 'special' || f.state === 'super' || f.state === 'victory')) {
      ctx.save();
      const glow = ctx.createRadialGradient(12, -138, 8, 12, -138, 92);
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
      glow.addColorStop(0.5, 'rgba(255, 190, 46, 0.25)');
      glow.addColorStop(1, 'rgba(255, 190, 46, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(12, -138, 92, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff9db';
      for (let i = 0; i < 4; i++) {
        const a = t * 6 + i * (Math.PI * 0.5);
        ctx.beginPath();
        ctx.arc(12 + Math.cos(a) * 62, -142 + Math.sin(a) * 72, 4 + Math.sin(t * 14 + i) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // NICK: Gleaming silver serving tray anchored LIVE onto his raised palm joint (handRear)!
    if (id === 'nick') {
      const trayThrown = f.move?.kind === 'nick_super' && f.move.spawned;
      const intense = f.state === 'special' || f.state === 'super' || f.state === 'victory';
      const trayHidden = f.state === 'knock' || f.state === 'getup' || f.move?.kind === 'kick_low';
      if (!trayThrown && !trayHidden) {
        ctx.save();
        const tilt = f.state === 'walk' ? Math.sin(t * 10.5) * 0.06 : f.state === 'attack' ? 0.10 : Math.sin(t * 3.8) * 0.025;
        ctx.translate(handR.x + 14, handR.y - 4);
        ctx.rotate(tilt);

        if (!noVfx && intense) {
          const tg = ctx.createRadialGradient(0, -28, 6, 0, -28, 72);
          tg.addColorStop(0, 'rgba(253, 224, 71, 0.58)');
          tg.addColorStop(0.55, 'rgba(244, 114, 182, 0.35)');
          tg.addColorStop(1, 'rgba(244, 114, 182, 0)');
          ctx.fillStyle = tg;
          ctx.beginPath(); ctx.arc(0, -28, 72, 0, Math.PI * 2); ctx.fill();
        }

        // Tall dark-green champagne bottle with gold foil neck
        ctx.fillStyle = '#064e3b'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.roundRect(-24, -50, 15, 44, 4); ctx.fill(); ctx.stroke();
        ctx.fillRect(-20, -68, 7, 20); ctx.strokeRect(-20, -68, 7, 20);
        ctx.fillStyle = '#fde047'; ctx.fillRect(-21, -70, 9, 10);
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(-22, -36, 11, 14);
        ctx.fillStyle = '#dc2626'; ctx.fillRect(-21, -31, 9, 4);

        // Tall slim spirit bottle beside it
        ctx.fillStyle = 'rgba(224, 242, 254, 0.88)'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(-6, -44, 12, 38, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#f472b6'; ctx.fillRect(-4, -26, 8, 12);
        ctx.fillStyle = '#0ea5e9'; ctx.fillRect(-3, -55, 6, 12); ctx.strokeRect(-3, -55, 6, 12);

        // Pink martini coupe glass with stem
        ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.1;
        ctx.beginPath(); ctx.moveTo(15, -6); ctx.lineTo(15, -24); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(9, -6); ctx.lineTo(21, -6); ctx.stroke();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath(); ctx.moveTo(5, -36); ctx.lineTo(25, -36); ctx.lineTo(15, -22); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath(); ctx.moveTo(8, -34); ctx.lineTo(22, -34); ctx.lineTo(15, -29); ctx.closePath(); ctx.fill();

        // Sparkling golden champagne flute
        ctx.beginPath(); ctx.moveTo(31, -6); ctx.lineTo(31, -24); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(26, -6); ctx.lineTo(36, -6); ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.roundRect(27, -44, 8, 22, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(30, -36, 1.5, 0, Math.PI * 2); ctx.arc(32, -41, 1.3, 0, Math.PI * 2); ctx.fill();

        // Gleaming chrome oval serving tray
        const trayG = ctx.createLinearGradient(-44, -8, 44, 4);
        trayG.addColorStop(0, '#94a3b8'); trayG.addColorStop(0.28, '#f8fafc');
        trayG.addColorStop(0.55, '#cbd5e1'); trayG.addColorStop(0.82, '#ffffff');
        trayG.addColorStop(1, '#475569');
        ctx.fillStyle = trayG; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.ellipse(0, -4, 46, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(0, -5, 38, 5, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        ctx.restore();
      }
      if (!noVfx && intense) {
        ctx.save();
        ctx.font = '900 26px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
        ctx.lineWidth = 4; ctx.strokeStyle = OUTLINE;
        ['♪', '♫', '♪'].forEach((nt, i) => {
          const nx = handR.x - 10 + i * 24 + Math.sin(t * 10 + i * 2) * 8;
          const ny = handR.y - 45 - i * 18 - ((t * 50 + i * 18) % 28);
          ctx.strokeText(nt, nx, ny);
          ctx.fillStyle = i % 2 === 0 ? '#f472b6' : '#fde047';
          ctx.fillText(nt, nx, ny);
        });
        ctx.restore();
      }
    }

    // Andrea fiery Ducati crimson aura on specials/super/victory
    if (!noVfx && id === 'andrea' && (f.state === 'special' || f.state === 'super' || f.state === 'victory')) {
      ctx.save();
      const glow = ctx.createRadialGradient(12, -138, 12, 12, -138, 102);
      glow.addColorStop(0, 'rgba(255, 190, 46, 0.45)');
      glow.addColorStop(0.5, 'rgba(220, 38, 38, 0.34)');
      glow.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(12, -138, 102, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Vanessa Paparelli luxury gold D&G baroque aura!
    if (!noVfx && id === 'vanessa') {
      ctx.save();
      const intense = f.state === 'special' || f.state === 'super' || f.state === 'victory';
      const glow = ctx.createRadialGradient(8, -142, 12, 8, -142, intense ? 122 : 90);
      glow.addColorStop(0, intense ? 'rgba(255, 243, 176, 0.56)' : 'rgba(250, 204, 21, 0.22)');
      glow.addColorStop(0.55, 'rgba(250, 204, 21, 0.14)');
      glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(8, -142, intense ? 122 : 90, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef08a';
      const count = intense ? 6 : 3;
      for (let i = 0; i < count; i++) {
        const a = t * (intense ? 5.5 : 2.6) + (i * Math.PI * 2) / count;
        const sx = 8 + Math.cos(a) * (intense ? 74 : 62);
        const sy = -148 + Math.sin(a) * 86;
        ctx.beginPath();
        ctx.moveTo(sx, sy - 6); ctx.lineTo(sx + 3, sy); ctx.lineTo(sx, sy + 6); ctx.lineTo(sx - 3, sy);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }

    // Nathan animated cyan sweat palm drops anchored on live front fist!
    if (!noVfx && id === 'nathan') {
      ctx.save();
      ctx.fillStyle = '#00e5ff';
      const dy = (t * 58) % 24;
      ctx.beginPath();
      ctx.arc(handF.x + 8, handF.y + dy, 4.2, 0, Math.PI * 2);
      ctx.arc(handF.x - 4, handF.y + 8 + ((dy + 12) % 24), 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Low crouch guard shield (blocks low sweeps cleanly with 0 damage!)
    if (!noVfx && f.lowBlockFlash > 0) {
      ctx.save();
      const a = Math.min(1, f.lowBlockFlash / 0.16);
      ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.30)';
      ctx.beginPath(); ctx.moveTo(8, -56); ctx.arc(10, -56, 56, -0.95, 1.05); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(10, -56, 56, -0.92, 1.02); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(13, -56, 50, -0.78, 0.88); ctx.stroke();
      ctx.restore();
    }

    // High kinetic block barrier
    if (!noVfx && f.state === 'block') {
      ctx.save();
      const pulse = 0.88 + Math.sin(t * 20) * 0.12;
      ctx.fillStyle = `rgba(14, 165, 233, ${0.24 * pulse})`;
      ctx.beginPath(); ctx.moveTo(4, -148); ctx.arc(6, -148, 66, -1.16, 1.16); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.96)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(6, -148, 66, -1.12, 1.12); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(9, -148, 60, -0.95, 0.95); ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  }

  // === CRISP CEL-SHADED COMIC PROJECTILES ===
  function drawComicProjectile(ctx, pr) {
    ctx.save();
    ctx.translate(pr.x, pr.y);
    const dir = Math.sign(pr.vx || 1);

    if (pr.type === 'grappa' || pr.type === 'grappa_super') {
      const isSup = pr.type === 'grappa_super';
      const big = isSup ? 2.05 : 1.05;
      ctx.scale(dir * big, big);
      // Fiery amber-gold flame bloom trailing the Poli bottle
      const fg = ctx.createRadialGradient(-4, 0, 4, -8, 0, 42);
      fg.addColorStop(0, 'rgba(255, 250, 210, 0.95)');
      fg.addColorStop(0.42, 'rgba(255, 130, 0, 0.85)');
      fg.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.ellipse(-6, 0, 44, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(Math.PI * 0.42 + (pr.rot || 0) * (isSup ? 0.16 : 0.25));
      if (poliBottleImg.complete && poliBottleImg.naturalWidth > 0) {
        const bh = 88;
        const bw = bh * (poliBottleImg.naturalWidth / poliBottleImg.naturalHeight);
        ctx.drawImage(poliBottleImg, -bw * 0.5, -bh * 0.5, bw, bh);
      }
    } else if (pr.type === 'sweat' || pr.type === 'sweat_super') {
      const big = pr.type === 'sweat_super';
      ctx.scale(dir, 1);
      const len = big ? 190 : 88;
      const h = big ? 74 : 28;
      const grad = ctx.createLinearGradient(-len, 0, 32, 0);
      grad.addColorStop(0, 'rgba(0, 229, 255, 0)');
      grad.addColorStop(0.5, '#00e5ff');
      grad.addColorStop(1, '#e0fbff');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(-len, -h / 2, len + 28, h, h / 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = big ? 6 : 3.5;
      ctx.beginPath();
      ctx.arc(16, 0, h * 0.56, -1.2, 1.2);
      ctx.stroke();
    } else if (pr.type === 'phone') {
      ctx.rotate(pr.rot);
      ctx.fillStyle = '#111827';
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-14, -26, 28, 52, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-10, -20, 20, 38);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-8, -12);
      ctx.lineTo(2, -1);
      ctx.lineTo(8, 10);
      ctx.stroke();
    } else if (pr.type === 'pineapple_super') {
      ctx.rotate(pr.rot * 0.45);
      ctx.fillStyle = 'rgba(255, 224, 102, 0.45)';
      ctx.beginPath();
      ctx.arc(0, 0, 74, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22c55e';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      [-24, 0, 24].forEach((ox, i) => {
        ctx.beginPath();
        ctx.moveTo(ox * 0.5, -36);
        ctx.lineTo(ox, -84 + Math.abs(i - 1) * 12);
        ctx.lineTo(ox * 0.5 + 15, -36);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.ellipse(0, 0, 42, 52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2.8;
      for (let i = -24; i <= 24; i += 16) {
        ctx.beginPath();
        ctx.moveTo(i - 18, -34);
        ctx.lineTo(i + 18, 34);
        ctx.moveTo(i + 18, -34);
        ctx.lineTo(i - 18, 34);
        ctx.stroke();
      }
    } else if (pr.type === 'shockwave') {
      ctx.scale(dir, 1);
      ctx.strokeStyle = '#ffbe2e';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(0, 0, 50, -1.25, 1.25);
      ctx.stroke();
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(-16, 0, 36, -1.15, 1.15);
      ctx.stroke();
    } else if (pr.type === 'iqos') {
      ctx.scale(dir, 1);
      ctx.fillStyle = 'rgba(224, 242, 254, 0.88)';
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(-14, 0, 22, 0, Math.PI * 2);
      ctx.arc(6, -10, 24, 0, Math.PI * 2);
      ctx.arc(14, 8, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(8, -4, 14, 0, Math.PI * 2);
      ctx.fill();
    } else if (pr.type === 'sukka_super') {
      ctx.scale(dir, 1);
      // Giant waving comic RUSSIAN FLAG shockwave (White / Blue / Red)!
      const fw = 176;
      const fh = 108;
      const wave = Math.sin(pr.life * 26) * 7;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(-fw / 2, -fh / 2 + wave, fw, fh, 10);
      ctx.clip();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-fw / 2, -fh / 2 + wave, fw, fh / 3);
      ctx.fillStyle = '#0039a6';
      ctx.fillRect(-fw / 2, -fh / 6 + wave, fw, fh / 3);
      ctx.fillStyle = '#d52b1e';
      ctx.fillRect(-fw / 2, fh / 6 + wave, fw, fh / 3);
      ctx.restore();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(-fw / 2, -fh / 2 + wave, fw, fh, 10);
      ctx.stroke();
      // IQOS smoke edge clouds!
      ctx.fillStyle = 'rgba(224, 242, 254, 0.9)';
      ctx.beginPath();
      ctx.arc(-fw / 2 - 10, -24, 18, 0, Math.PI * 2);
      ctx.arc(-fw / 2 - 16, 18, 20, 0, Math.PI * 2);
      ctx.fill();
    } else if (pr.type === 'glass') {
      // Spinning sparkling cocktail glass / tumbler!
      ctx.rotate(pr.rot);
      ctx.fillStyle = 'rgba(186, 242, 255, 0.72)';
      ctx.strokeStyle = '#0e0a16';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-18, -22);
      ctx.lineTo(18, -22);
      ctx.lineTo(12, 18);
      ctx.lineTo(-12, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Rim shine & soap glint
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fillRect(-10, -16, 5, 28);
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(-11, 2, 22, 11);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(14, -18, 5, 0, Math.PI * 2);
      ctx.stroke();
    } else if (pr.type === 'tamara_super') {
      // Giant glossy Medjool date (dátil / tamara) crackling with Moroccan crimson/gold/green energy!
      ctx.rotate(pr.rot * 0.42);
      const aura = ctx.createRadialGradient(0, 0, 18, 0, 0, 88);
      aura.addColorStop(0, 'rgba(255, 224, 102, 0.85)');
      aura.addColorStop(0.55, 'rgba(0, 98, 51, 0.45)');
      aura.addColorStop(1, 'rgba(193, 39, 45, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 88, 0, Math.PI * 2);
      ctx.fill();

      // Lightning spikes around giant date
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + pr.life * 8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 44, Math.sin(a) * 44);
        ctx.lineTo(Math.cos(a + 0.12) * 74, Math.sin(a + 0.12) * 74);
        ctx.stroke();
      }

      // Glossy Medjool date body!
      const dg = ctx.createRadialGradient(-14, -18, 6, 0, 0, 56);
      dg.addColorStop(0, '#c87d32');
      dg.addColorStop(0.5, '#7c3a14');
      dg.addColorStop(1, '#3b1806');
      ctx.fillStyle = dg;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 38, 56, 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Wrinkle texture ridges + top cap + glossy highlight
      ctx.strokeStyle = 'rgba(42, 16, 4, 0.65)';
      ctx.lineWidth = 3;
      [-20, -4, 14].forEach((oy) => {
        ctx.beginPath();
        ctx.arc(4, oy, 24, 2.3, 4.0);
        ctx.stroke();
      });
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.ellipse(-12, -22, 8, 18, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9a441';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(10, -52, 11, 7, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (pr.type === 'tripeo') {
      // Glowing comic word "TRIPEO" flying across the bar!
      const bob = Math.sin(pr.life * 18) * 6;
      const tilt = Math.sin(pr.life * 12) * 0.08;
      ctx.translate(0, bob);
      ctx.rotate(tilt);

      // Speed trail streaks behind word
      ctx.strokeStyle = pr.col || '#ffe066';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.72;
      [-20, 0, 20].forEach((ly, i) => {
        ctx.beginPath();
        ctx.moveTo(-dir * (58 + i * 10), ly);
        ctx.lineTo(-dir * (108 + i * 18), ly);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;

      // Soft neon halo behind text
      const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 74);
      glow.addColorStop(0, pr.glow || 'rgba(255, 190, 46, 0.55)');
      glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.ellipse(0, 0, 76, 36, 0, 0, Math.PI * 2);
      ctx.fill();

      // Bold slanted arcade typography (unflipped so always readable!)
      ctx.font = 'italic 900 44px Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 10;
      ctx.strokeStyle = OUTLINE;
      ctx.strokeText('TRIPEO', 0, 2);
      const tg = ctx.createLinearGradient(0, -20, 0, 22);
      tg.addColorStop(0, '#ffffff');
      tg.addColorStop(0.5, pr.col || '#ffe066');
      tg.addColorStop(1, pr.col2 || '#ff007f');
      ctx.fillStyle = tg;
      ctx.fillText('TRIPEO', 0, 2);
    } else if (pr.type === 'caballo_super') {
      // EL CABALLO BLANCO — majestic galloping white stallion in golden flames!
      const gallopY = Math.sin(pr.life * 26) * 14;
      const gallopRot = Math.cos(pr.life * 26) * 0.065;
      ctx.translate(0, gallopY);
      ctx.scale(dir, 1);

      // Blazing golden-white aura behind horse
      const aura = ctx.createRadialGradient(20, 0, 24, 20, 0, 220);
      aura.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
      aura.addColorStop(0.45, 'rgba(255, 190, 46, 0.42)');
      aura.addColorStop(1, 'rgba(255, 190, 46, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.ellipse(10, 0, 235, 145, 0, 0, Math.PI * 2);
      ctx.fill();

      // Speed shock lines streaming backward
      ctx.strokeStyle = 'rgba(255, 249, 219, 0.85)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      [-85, -35, 18, 68].forEach((ly, i) => {
        const len = 110 + ((pr.life * 400 + i * 50) % 90);
        ctx.beginPath();
        ctx.moveTo(-120, ly);
        ctx.lineTo(-120 - len, ly);
        ctx.stroke();
      });

      const w = 410;
      const h = caballoImg.naturalHeight ? w * (caballoImg.naturalHeight / caballoImg.naturalWidth) : 230;
      if (caballoImg.complete && caballoImg.naturalWidth > 0) {
        // Motion afterimage ghost
        ctx.save();
        ctx.translate(-46, 4);
        ctx.rotate(gallopRot);
        ctx.globalAlpha = 0.34;
        ctx.drawImage(caballoImg, -w / 2, -h / 2, w, h);
        ctx.restore();

        // Main crisp stallion
        ctx.rotate(gallopRot);
        ctx.drawImage(caballoImg, -w / 2, -h / 2, w, h);
      } else {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(0, 0, 120, 62, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (pr.type === 'oil_bottle') {
      // Jagged broken green glass olive oil bottle splashing golden oil!
      ctx.rotate(pr.rot);
      // Golden oil trail splash
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      [[-18, -28, 7], [6, -34, 5.5], [18, -22, 6]].forEach(([ox, oy, or]) => {
        ctx.beginPath();
        ctx.arc(ox, oy, or, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      // Green bottle base + neck
      const bg = ctx.createLinearGradient(-16, -24, 16, 28);
      bg.addColorStop(0, '#4d7c0f');
      bg.addColorStop(0.5, '#65a30d');
      bg.addColorStop(1, '#1a2e05');
      ctx.fillStyle = bg;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-16, -12);
      ctx.lineTo(-9, -24);
      ctx.lineTo(-3, -10);
      ctx.lineTo(4, -28);
      ctx.lineTo(11, -11);
      ctx.lineTo(16, -20);
      ctx.lineTo(15, 20);
      ctx.quadraticCurveTo(15, 28, 6, 28);
      ctx.lineTo(-6, 28);
      ctx.quadraticCurveTo(-15, 28, -15, 20);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Golden oil sloshing inside
      ctx.fillStyle = 'rgba(250, 204, 21, 0.86)';
      ctx.beginPath();
      ctx.moveTo(-11, -4);
      ctx.lineTo(11, -4);
      ctx.lineTo(11, 20);
      ctx.lineTo(-11, 20);
      ctx.closePath();
      ctx.fill();
      // Glossy glass highlight + vintage label stripe
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-11, 4, 22, 9);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fillRect(-10, -8, 4, 22);
    } else if (pr.type === 'paquete_super') {
      // ¡VAYA PAQUETE! — giant spinning comic cardboard shipping box!
      const aura = ctx.createRadialGradient(0, 0, 18, 0, 0, 118);
      aura.addColorStop(0, 'rgba(255, 224, 102, 0.72)');
      aura.addColorStop(0.55, 'rgba(220, 38, 38, 0.36)');
      aura.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 118, 0, Math.PI * 2);
      ctx.fill();

      // Speed shock lines behind flying package
      ctx.strokeStyle = 'rgba(255, 243, 176, 0.85)';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      [-48, -14, 22, 54].forEach((ly, i) => {
        const len = 72 + ((pr.life * 440 + i * 36) % 64);
        ctx.beginPath();
        ctx.moveTo(-dir * 66, ly);
        ctx.lineTo(-dir * (66 + len), ly);
        ctx.stroke();
      });

      ctx.rotate(pr.rot);

      // 3D isometric cardboard box faces (kraft tan cel-shading)
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 5;
      ctx.lineJoin = 'round';

      // Top flap face
      ctx.fillStyle = '#e5b880';
      ctx.beginPath();
      ctx.moveTo(-58, -42);
      ctx.lineTo(-32, -64);
      ctx.lineTo(68, -64);
      ctx.lineTo(46, -42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Right shadow side face
      ctx.fillStyle = '#8c5a2c';
      ctx.beginPath();
      ctx.moveTo(46, -42);
      ctx.lineTo(68, -64);
      ctx.lineTo(68, 18);
      ctx.lineTo(46, 44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Main front cardboard face
      const fg = ctx.createLinearGradient(-58, -42, 46, 44);
      fg.addColorStop(0, '#d8a66b');
      fg.addColorStop(1, '#b57b42');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.rect(-58, -42, 104, 86);
      ctx.fill();
      ctx.stroke();

      // Golden amber packing tape across top & center seam!
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-14, -42);
      ctx.lineTo(6, -64);
      ctx.lineTo(24, -64);
      ctx.lineTo(4, -42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillRect(-14, -42, 18, 86);
      ctx.strokeRect(-14, -42, 18, 86);

      // White shipping label sticker + barcode lines
      ctx.fillStyle = '#fffdf7';
      ctx.fillRect(-50, -32, 30, 26);
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.strokeRect(-50, -32, 30, 26);
      ctx.fillStyle = '#111827';
      [-45, -40, -36, -31, -26].forEach((bx, idx) => {
        ctx.fillRect(bx, -24, idx % 2 === 0 ? 2 : 3, 13);
      });

      // Red diagonal comic "FRÁGIL" stamp on bottom right!
      ctx.save();
      ctx.translate(22, 16);
      ctx.rotate(-0.22);
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.5;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.fillRect(-20, -10, 40, 20);
      ctx.strokeRect(-20, -10, 40, 20);
      ctx.fillStyle = '#dc2626';
      ctx.font = '900 9px Arial Black, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('FRÁGIL', 0, 1);
      ctx.restore();
    } else if (pr.type === 'dg_harmony' || pr.type === 'dg_super') {
      // DOLCE & GABBANA ARMONIZACIÓN — golden baroque medallion & concentric harmony rings!
      const isSup = pr.type === 'dg_super';
      const r = isSup ? 74 : 36;
      const pulse = 1 + Math.sin(pr.life * 20) * 0.08;

      // Golden radiant aura behind crest
      const aura = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 2.0);
      aura.addColorStop(0, isSup ? 'rgba(255, 248, 200, 0.85)' : 'rgba(255, 232, 130, 0.65)');
      aura.addColorStop(0.5, 'rgba(250, 204, 21, 0.35)');
      aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.0, 0, Math.PI * 2);
      ctx.fill();

      // Rotating harmonic energy rings
      ctx.strokeStyle = 'rgba(255, 243, 176, 0.82)';
      ctx.lineWidth = isSup ? 5 : 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.45 * pulse, r * 0.72, pr.life * 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.45 * pulse, r * 0.72, -pr.life * 5, 0, Math.PI * 2);
      ctx.stroke();

      // Obsidian & molten-gold D&G crest medallion
      const mg = ctx.createRadialGradient(-r * 0.25, -r * 0.25, 4, 0, 0, r);
      mg.addColorStop(0, '#2e2130');
      mg.addColorStop(0.75, '#110b16');
      mg.addColorStop(1, '#09060e');
      ctx.fillStyle = mg;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = isSup ? 8 : 5;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner filigree gold ring
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = isSup ? 3 : 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
      ctx.stroke();

      // Crisp luxury serif "D&G" monogram centered (unflipped!)
      ctx.fillStyle = '#fde047';
      ctx.font = `700 ${isSup ? 54 : 26}px Georgia, "Times New Roman", serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = isSup ? 5 : 3;
      ctx.strokeStyle = '#451a03';
      ctx.strokeText('D&G', 0, isSup ? 3 : 2);
      ctx.fillText('D&G', 0, isSup ? 3 : 2);

      // Orbiting golden diamond glints
      const glints = isSup ? 6 : 3;
      ctx.fillStyle = '#fffbeb';
      for (let i = 0; i < glints; i++) {
        const a = pr.life * 8 + (i * Math.PI * 2) / glints;
        const gx = Math.cos(a) * r * 1.18;
        const gy = Math.sin(a) * r * 1.18;
        const ds = isSup ? 11 : 6;
        ctx.beginPath();
        ctx.moveTo(gx, gy - ds);
        ctx.lineTo(gx + ds * 0.45, gy);
        ctx.lineTo(gx, gy + ds);
        ctx.lineTo(gx - ds * 0.45, gy);
        ctx.closePath();
        ctx.fill();
      }
    } else if (pr.type === 'vinyl') {
      // Matt Correa: Spinning 12" retro DJ vinyl record ("Vinilo Disyokei")
      const r = pr.r || 32;
      // Trailing cyan soundwave rings
      ctx.save();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.lineWidth = 4;
      for (let i = 1; i <= 2; i++) {
        ctx.beginPath();
        ctx.arc(-i * 18, 0, r * (0.72 + i * 0.14), Math.PI * 0.68, Math.PI * 1.32);
        ctx.stroke();
      }
      ctx.restore();

      ctx.rotate(pr.rot || pr.life * 16);
      // Black vinyl disc
      ctx.fillStyle = '#0e0c14';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Subtle groove rings
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.32)';
      ctx.lineWidth = 1.6;
      [0.82, 0.68, 0.54].forEach((k) => {
        ctx.beginPath();
        ctx.arc(0, 0, r * k, 0, Math.PI * 2);
        ctx.stroke();
      });
      // Glossy diagonal light sheen
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r - 2, -0.7, -0.15);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r - 2, Math.PI - 0.7, Math.PI - 0.15);
      ctx.closePath();
      ctx.fill();
      // Classic red/gold center label
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Spindle hole
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.08, 0, Math.PI * 2);
      ctx.fill();
    } else if (pr.type === 'aguinchi') {
      // Matt Correa SUPER: Colossal sparkling "AGÜINCHI" water-bottle wave!
      const r = pr.r || 88;
      // Glowing cyan water-aura halo
      const ag = ctx.createRadialGradient(0, 0, r * 0.18, 0, 0, r * 1.48);
      ag.addColorStop(0, 'rgba(224, 242, 254, 0.95)');
      ag.addColorStop(0.45, 'rgba(56, 189, 248, 0.85)');
      ag.addColorStop(1, 'rgba(2, 132, 199, 0)');
      ctx.fillStyle = ag;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.48, 0, Math.PI * 2);
      ctx.fill();

      // Dynamic water crest splashes trailing behind
      ctx.save();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(-28, 0, r * 1.12, Math.PI * 0.58, Math.PI * 1.42);
      ctx.stroke();
      ctx.restore();

      // Tilted giant comic water bottle
      ctx.save();
      ctx.rotate(-0.22 + Math.sin(pr.life * 18) * 0.07);
      const bw = r * 1.45;
      const bh = r * 0.82;
      // Crystal bottle body
      const bg = ctx.createLinearGradient(0, -bh * 0.5, 0, bh * 0.5);
      bg.addColorStop(0, '#bae6fd');
      bg.addColorStop(0.45, '#38bdf8');
      bg.addColorStop(1, '#0369a1');
      ctx.fillStyle = bg;
      ctx.strokeStyle = '#0c1220';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(-bw * 0.5, -bh * 0.5, bw * 0.82, bh, 18);
      ctx.fill();
      ctx.stroke();
      // Bottle neck
      ctx.beginPath();
      ctx.roundRect(bw * 0.3, -bh * 0.24, bw * 0.22, bh * 0.48, 6);
      ctx.fill();
      ctx.stroke();
      // Royal-blue cap
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath();
      ctx.roundRect(bw * 0.5, -bh * 0.27, bw * 0.14, bh * 0.54, 5);
      ctx.fill();
      ctx.stroke();
      // Crisp white/gold label reading "AGÜINCHI"
      ctx.fillStyle = '#fef9c3';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 4;
      ctx.fillRect(-bw * 0.24, -bh * 0.44, bw * 0.34, bh * 0.88);
      ctx.strokeRect(-bw * 0.24, -bh * 0.44, bw * 0.34, bh * 0.88);
      ctx.save();
      ctx.fillStyle = '#0369a1';
      ctx.font = 'italic 900 18px Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('AGÜINCHI', 0, -bw * 0.07);
      ctx.restore();
      // Glossy reflection highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.roundRect(-bw * 0.42, -bh * 0.36, bw * 0.12, bh * 0.72, 6);
      ctx.fill();
      ctx.restore();
    } else if (pr.type === 'invoice') {
      // Davide Apoza: Expensive Italian invoice ("FACTURA €999 · DE TOMAR")
      ctx.rotate(Math.sin(pr.life * 18) * 0.18);
      // Warm golden coin aura
      ctx.fillStyle = 'rgba(250, 204, 21, 0.38)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 48, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      // Cream paper bill with serrated red stamp
      ctx.fillStyle = '#fffbeb';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-34, -26, 68, 52, 5);
      ctx.fill();
      ctx.stroke();
      // Italian tricolor top strip
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(-32, -24, 21, 8);
      ctx.fillStyle = '#fff';
      ctx.fillRect(-11, -24, 22, 8);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(11, -24, 21, 8);
      // Crisp €999 price tag
      ctx.fillStyle = '#b91c1c';
      ctx.font = 'italic 900 22px Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('€999', 0, 2);
      ctx.fillStyle = '#78350f';
      ctx.font = '800 9px "Segoe UI", sans-serif';
      ctx.fillText('DE TOMAR', 0, 18);
    } else if (pr.type === 'davide_horse') {
      // Davide Apoza SUPER: Thundering equestrian horse charge with Italian/Russian ribbons!
      const hSize = 185;
      // Golden shockwave aura behind the horse
      const hg = ctx.createRadialGradient(0, 0, 16, 0, 0, 138);
      hg.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
      hg.addColorStop(0.55, 'rgba(245, 158, 11, 0.5)');
      hg.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.ellipse(0, 0, 148, 110, 0, 0, Math.PI * 2);
      ctx.fill();

      // Dynamic Italian tricolor speed ribbons trailing behind
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#16a34a';
      ctx.beginPath(); ctx.moveTo(-140, -34); ctx.lineTo(-30, -34); ctx.stroke();
      ctx.strokeStyle = '#f8fafc';
      ctx.beginPath(); ctx.moveTo(-160, -24); ctx.lineTo(-30, -24); ctx.stroke();
      ctx.strokeStyle = '#dc2626';
      ctx.beginPath(); ctx.moveTo(-140, -14); ctx.lineTo(-30, -14); ctx.stroke();

      // Draw galloping horse artwork tinted warmly to chestnut/bronze
      if (caballoImg && caballoImg.complete && caballoImg.naturalWidth > 0) {
        const hw = hSize * (caballoImg.naturalWidth / caballoImg.naturalHeight);
        ctx.save();
        ctx.translate(0, Math.sin(pr.life * 26) * 8);
        ctx.filter = 'sepia(0.6) saturate(1.8) brightness(0.95)';
        ctx.drawImage(caballoImg, -hw * 0.5, -hSize * 0.54, hw, hSize);
        ctx.filter = 'none';
        ctx.restore();
      }
      // Flying €€€ golden tag above saddle
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#1a0d02';
      ctx.lineWidth = 5;
      ctx.font = 'italic 900 32px Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText('€€€ ¡DE TOMAR! €€€', 0, -96);
      ctx.fillText('€€€ ¡DE TOMAR! €€€', 0, -96);
    } else if (pr.type === 'diapo') {
      // Blas: Flying inspection PowerPoint slide ("DIAPO #47 · ALÉRGENOS")
      ctx.rotate(Math.sin(pr.life * 16) * 0.12);
      // Crisp cyan hologram glow
      ctx.fillStyle = 'rgba(56, 189, 248, 0.36)';
      ctx.beginPath();
      ctx.roundRect(-52, -36, 104, 72, 10);
      ctx.fill();
      // Slide card
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-42, -28, 84, 56, 6);
      ctx.fill();
      ctx.stroke();
      // Navy presentation header bar
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(-40, -26, 80, 14);
      ctx.fillStyle = '#fde047';
      ctx.font = '900 8px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('LA DIAPO · #47', 0, -19);
      // Bullet lines + mini pie chart
      ctx.fillStyle = '#334155';
      ctx.fillRect(-34, -4, 34, 4);
      ctx.fillRect(-34, 4, 28, 4);
      ctx.fillRect(-34, 12, 32, 4);
      ctx.fillStyle = '#0284c7';
      ctx.beginPath(); ctx.moveTo(22, 6); ctx.arc(22, 6, 11, 0, Math.PI * 1.4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ef4444';
      ctx.beginPath(); ctx.moveTo(22, 6); ctx.arc(22, 6, 11, Math.PI * 1.4, Math.PI * 2); ctx.closePath(); ctx.fill();
      // Red rubber stamp "NO CONFORME"
      ctx.save();
      ctx.rotate(-0.22);
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.5;
      ctx.fillStyle = 'rgba(254, 226, 226, 0.85)';
      ctx.beginPath(); ctx.roundRect(-34, -7, 68, 17, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b91c1c';
      ctx.font = 'italic 900 9px Impact, "Arial Black", sans-serif';
      ctx.fillText('¡NO CONFORME!', 0, 2);
      ctx.restore();
      // Laser beam streak tail
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-78, 0); ctx.lineTo(-42, 0); ctx.stroke();
    } else if (pr.type === 'blas_super_diapo') {
      // Blas SUPER: Giant glowing UE 1169/2011 Allergen Projector Slide ("¡IMPERDONABLE!")
      const pulse = 1 + Math.sin(pr.life * 24) * 0.04;
      ctx.scale(pulse, pulse);
      const sg = ctx.createRadialGradient(0, 0, 24, 0, 0, 175);
      sg.addColorStop(0, 'rgba(125, 211, 252, 0.92)');
      sg.addColorStop(0.55, 'rgba(14, 165, 233, 0.5)');
      sg.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(0, 0, 178, 128, 0, 0, Math.PI * 2);
      ctx.fill();
      // Trailing laser & cyan projector beams
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(-195, -42); ctx.lineTo(-102, -32); ctx.stroke();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
      ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(-210, 0); ctx.lineTo(-102, 0); ctx.stroke();
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.92)';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(-185, 42); ctx.lineTo(-102, 32); ctx.stroke();
      // Massive white presentation screen
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(-104, -74, 208, 148, 12);
      ctx.fill();
      ctx.stroke();
      // Header bar
      ctx.fillStyle = '#075985';
      ctx.fillRect(-100, -70, 200, 32);
      ctx.fillStyle = '#fde047';
      ctx.font = 'italic 900 18px Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('REGLAMENTO UE 1169/2011', 0, -54);
      // Allergen chips grid
      const tags = [
        ['SO₂ > 10mg', -50, -18, '#fef3c7', '#b45309'],
        ['≤ 4 °C', 50, -18, '#dbeafe', '#1d4ed8'],
        ['GLUTEN', -50, 14, '#fee2e2', '#b91c1c'],
        ['APIO/SÉSAMO', 50, 14, '#dcfce7', '#15803d'],
      ];
      tags.forEach(([txt, tx, ty, bg, fg]) => {
        ctx.fillStyle = bg; ctx.strokeStyle = fg; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(tx - 44, ty - 11, 88, 22, 5); ctx.fill(); ctx.stroke();
        ctx.fillStyle = fg; ctx.font = '900 10px "Segoe UI", sans-serif';
        ctx.fillText(txt, tx, ty);
      });
      // Huge diagonal red rubber stamp "¡IMPERDONABLE!"
      ctx.save();
      ctx.rotate(-0.14);
      ctx.fillStyle = 'rgba(220, 38, 38, 0.94)';
      ctx.strokeStyle = '#09060f';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(-94, 24, 188, 38, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = 'italic 900 22px Impact, "Arial Black", sans-serif';
      ctx.fillText('¡IMPERDONABLE!', 0, 44, 174);
      ctx.restore();
      // Floating comic banner above
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#09060f';
      ctx.lineWidth = 6;
      ctx.font = 'italic 900 28px Impact, "Arial Black", sans-serif';
      ctx.strokeText('¡VAMOS A VER LA DIAPO!', 0, -96);
      ctx.fillText('¡VAMOS A VER LA DIAPO!', 0, -96);
    } else if (pr.type === 'bolsa') {
      // Sleek black luxury customer shopping bag spinning through the warehouse!
      ctx.rotate(pr.rot || 0);
      // Twisted rope handles
      ctx.strokeStyle = '#e5e7eb';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, -18, 10, Math.PI, 0, false); ctx.stroke();
      // Bag body
      ctx.fillStyle = '#111114';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.roundRect(-20, -18, 40, 42, 3); ctx.fill(); ctx.stroke();
      // Subtle highlight fold
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(-16, -14, 10, 34);
      // Gold CLIENTES tag
      ctx.fillStyle = '#fde047';
      ctx.font = '900 8px "Segoe UI", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('D&G', 0, 2);
      ctx.fillStyle = '#ef4444';
      ctx.font = '900 6.5px "Segoe UI", sans-serif';
      ctx.fillText('CLIENTES', 0, 12);
    } else if (pr.type === 'bolsa_super') {
      // José Almacén SUPER: GIANT black luxury customer bag ("¡NO LAS COJAS MÁS!")
      const pulse = 1 + Math.sin(pr.life * 22) * 0.05;
      ctx.scale(pulse, pulse);
      const sg = ctx.createRadialGradient(0, 0, 18, 0, 0, 165);
      sg.addColorStop(0, 'rgba(250, 204, 21, 0.85)');
      sg.addColorStop(0.55, 'rgba(239, 68, 68, 0.45)');
      sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(0, 0, 165, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(Math.sin(pr.life * 16) * 0.14);
      // Giant rope handles
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(0, -56, 30, Math.PI, 0, false); ctx.stroke();
      // Giant luxury black bag
      ctx.fillStyle = '#09090b';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.roundRect(-64, -56, 128, 126, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.fillRect(-52, -48, 28, 108);
      ctx.fillStyle = '#fde047';
      ctx.font = 'italic 900 32px Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('D&G', 0, -10);
      // Red stamp across bag
      ctx.save();
      ctx.rotate(-0.14);
      ctx.fillStyle = 'rgba(220, 38, 38, 0.94)';
      ctx.strokeStyle = '#09060f'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(-84, 14, 168, 36, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff';
      ctx.font = 'italic 900 20px Impact, "Arial Black", sans-serif';
      ctx.fillText('SOLO CLIENTES', 0, 32, 154);
      ctx.restore();
      // Floating banner
      ctx.fillStyle = '#fde047'; ctx.strokeStyle = '#09060f'; ctx.lineWidth = 6;
      ctx.font = 'italic 900 26px Impact, "Arial Black", sans-serif';
      ctx.strokeText('¡NO LAS COJAS MÁS!', 0, -88);
      ctx.fillText('¡NO LAS COJAS MÁS!', 0, -88);
    } else if (pr.type === 'nick_song') {
      // Nick SPECIAL: Singing sound wave & glowing pink/gold musical notes!
      const bob = Math.sin(pr.life * 20) * 8;
      ctx.translate(0, bob);
      const sg = ctx.createRadialGradient(0, 0, 10, 0, 0, 96);
      sg.addColorStop(0, 'rgba(244, 114, 182, 0.85)');
      sg.addColorStop(0.55, 'rgba(253, 224, 71, 0.45)');
      sg.addColorStop(1, 'rgba(244, 114, 182, 0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.ellipse(0, 0, 110, 56, 0, 0, Math.PI * 2); ctx.fill();

      // Curved neon soundwave arcs behind the lyrics
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-dir * 18, 0, 38, -0.9, 0.9, dir < 0); ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(-dir * 28, 0, 52, -0.8, 0.8, dir < 0); ctx.stroke();

      // Floating musical notes orbiting the lyric ribbon
      ctx.font = '900 32px "Segoe UI", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 5; ctx.strokeStyle = OUTLINE;
      [['♪', -52, -28, '#fde047'], ['♫', 56, -24, '#f472b6'], ['♪', 0, 30, '#f9a8d4']].forEach(([nt, nx, ny, col]) => {
        ctx.strokeText(nt, nx, ny); ctx.fillStyle = col; ctx.fillText(nt, nx, ny);
      });

      // Unflipped bold singing banner!
      ctx.fillStyle = 'rgba(24, 10, 32, 0.86)';
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.roundRect(-108, -19, 216, 38, 19); ctx.fill(); ctx.stroke();
      ctx.font = 'italic 900 18px Impact, "Arial Black", sans-serif';
      ctx.lineWidth = 4; ctx.strokeStyle = OUTLINE;
      ctx.strokeText('¡BABY, DIME LA VERDAD!', 0, 1);
      const lg = ctx.createLinearGradient(0, -10, 0, 12);
      lg.addColorStop(0, '#ffffff');
      lg.addColorStop(0.55, '#fde047');
      lg.addColorStop(1, '#f472b6');
      ctx.fillStyle = lg;
      ctx.fillText('¡BABY, DIME LA VERDAD!', 0, 1);
    } else if (pr.type === 'nick_tray_super') {
      // Nick SUPER: GIANT spinning silver serving tray piled with bottles & glasses!
      const aura = ctx.createRadialGradient(0, 0, 20, 0, 0, 175);
      aura.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
      aura.addColorStop(0.45, 'rgba(244, 114, 182, 0.55)');
      aura.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath(); ctx.arc(0, 0, 175, 0, Math.PI * 2); ctx.fill();

      ctx.save();
      ctx.rotate(pr.rot || 0);
      // Giant chrome disc tray seen dynamically angled
      const tg = ctx.createLinearGradient(-112, -26, 112, 26);
      tg.addColorStop(0, '#64748b');
      tg.addColorStop(0.28, '#f8fafc');
      tg.addColorStop(0.5, '#cbd5e1');
      tg.addColorStop(0.78, '#ffffff');
      tg.addColorStop(1, '#334155');
      ctx.fillStyle = tg;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(0, 14, 112, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Champagne bottles & cocktail glasses flying in formation on the tray!
      // Champagne bottle 1
      ctx.fillStyle = '#064e3b'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(-70, -78, 28, 86, 8); ctx.fill(); ctx.stroke();
      ctx.fillRect(-62, -108, 12, 34); ctx.strokeRect(-62, -108, 12, 34);
      ctx.fillStyle = '#fde047'; ctx.fillRect(-64, -110, 16, 14);
      ctx.fillStyle = '#fef9c3'; ctx.fillRect(-66, -54, 20, 26);
      // Spirit bottle 2
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath(); ctx.roundRect(-24, -68, 24, 76, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f472b6'; ctx.fillRect(-20, -40, 16, 20);
      // Giant pink martini coupe
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(28, 10); ctx.lineTo(28, -32); ctx.stroke();
      ctx.fillStyle = '#f472b6';
      ctx.beginPath(); ctx.moveTo(4, -62); ctx.lineTo(52, -62); ctx.lineTo(28, -28); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Golden champagne flute
      ctx.beginPath(); ctx.moveTo(74, 10); ctx.lineTo(74, -36); ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.roundRect(63, -84, 22, 50, 8); ctx.fill(); ctx.stroke();
      // Glittering silver sparkles
      ctx.fillStyle = '#ffffff';
      [[-92, -30], [92, -48], [0, -92]].forEach(([sx, sy]) => {
        ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill();
      });
      ctx.restore();

      // Always-readable floating comic banner
      ctx.fillStyle = '#fde047'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 6;
      ctx.font = 'italic 900 28px Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.strokeText('¡BANDEJA VOLADORA!', 0, -104);
      ctx.fillText('¡BANDEJA VOLADORA!', 0, -104);
    }

    ctx.restore();
  }

  window.PixelSprites = {
    drawFighter: drawComicFighter,
    drawProjectile: drawComicProjectile,
    caballoImg,
    djBoothImg,
    getSpriteImg: (id) => spriteImgs[id],
  };
})();
