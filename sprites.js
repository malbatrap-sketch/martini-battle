/* MARTINI BATTLE — HD 2D Cel-Shaded Comic Fighter & VFX Renderer */
(() => {
  'use strict';

  const OUTLINE = '#100b1c';
  const ASSET_MAP = window.__MB_ASSETS__ || {};
  const ASSET_VER = '?v=13';
  const assetUrl = (p) => {
    if (ASSET_MAP[p]) return ASSET_MAP[p];
    if (!p || p.startsWith('data:') || p.includes('?')) return p;
    return `${p}${ASSET_VER}`;
  };

  // Cache crisp full-body comic sprites
  const spriteImgs = {};
  const headImgs = {};
  ['enrico', 'nathan', 'manu', 'sergio', 'mark', 'driss', 'jose', 'andrea'].forEach((id) => {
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

  // Draw crisp fighter sprite with juicy squash/stretch, motion ghosts, slash arcs & Sergio giant head!
  function drawComicFighter(ctx, f) {
    const id = f.def.id;
    const t = f.animTime;
    const im = getBodyImg(f);

    // Proportions matched to IMG_4903.jpeg (tall, crisp, unmistakably recognizable!)
    const baseH = id === 'enrico' ? 276 : id === 'mark' ? 272 : id === 'jose' ? 270 : id === 'andrea' ? 268 : id === 'sergio' || id === 'driss' ? 266 : 262;
    const aspect = im ? im.naturalWidth / im.naturalHeight : 0.66;
    const drawW = baseH * aspect;
    const drawH = baseH;

    // Ground contact shadow
    const hRatio = Math.max(0.38, 1 - (612 - f.y) / 420);
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(f.x, 616, 68 * hRatio, 15 * hRatio, 0, 0, Math.PI * 2);
    ctx.fill();

    // Overhead triangle player marker (matches IMG_4903.jpeg!)
    const headBoost = id === 'sergio' ? (f.headScale - 1) * 68 : 0;
    const markerY = f.y - baseH - 18 - headBoost;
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

    // Pose transforms
    let sx = 1;
    let sy = 1;
    let rot = 0;
    let ox = 0;
    let oy = 0;
    let drawGhosts = false;
    let slashArc = null;

    if (f.state === 'idle') {
      const b = Math.sin(t * 5.2);
      sy = 1 + b * 0.026;
      sx = 1 - b * 0.018;
      oy = -Math.abs(b) * 3;
    } else if (f.state === 'walk') {
      const w = Math.sin(t * 14);
      rot = 0.09;
      oy = -Math.abs(w) * 10;
      sx = 1 + Math.abs(w) * 0.04;
      sy = 1 - Math.abs(w) * 0.04;
    } else if (f.state === 'crouch') {
      sy = 0.72;
      sx = 1.15;
    } else if (f.state === 'jump') {
      rot = f.vy < 0 ? -0.09 : 0.08;
      sy = 1.07;
      sx = 0.94;
    } else if (f.state === 'block') {
      rot = -0.09;
      sx = 0.95;
      ox = -8;
    } else if (f.state === 'hit') {
      rot = -0.18;
      ox = -14;
      sx = 0.94;
      sy = 1.05;
    } else if (f.state === 'knock') {
      rot = -1.38;
      oy = -28;
    } else if (f.state === 'victory') {
      const v = Math.abs(Math.sin(t * 7));
      oy = -v * 18;
      sy = 1 + v * 0.05;
      sx = 1 - v * 0.03;
    } else if (f.move?.kind === 'punch') {
      ox = 26;
      rot = 0.14;
      sx = 1.09;
      sy = 0.96;
      slashArc = { col: f.def.accent, r: 92, ang: -0.2, x: 58, y: -162 };
    } else if (f.move?.kind === 'kick' || f.move?.kind === 'nathan_sp2') {
      ox = 22;
      rot = -0.22;
      sx = 1.1;
      slashArc = { col: f.def.id === 'nathan' ? '#00e5ff' : '#ffe066', r: 108, ang: 0.35, x: 74, y: -96 };
      if (f.move?.kind === 'nathan_sp2') drawGhosts = true;
    } else if (f.move?.kind === 'sergio_sp1' || f.move?.kind === 'sergio_super') {
      ox = 32;
      rot = 0.32;
      sx = 1.08;
      drawGhosts = true;
    } else if (['special', 'super'].includes(f.state)) {
      ox = 20;
      rot = 0.11;
      sx = 1.06;
      sy = 0.97;
      drawGhosts = true;
    }

    // Super-ready subtle golden aura ring behind fighter
    if (f.super >= 100) {
      ctx.save();
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.42 + Math.sin(t * 14) * 0.25;
      ctx.beginPath();
      ctx.ellipse(f.x, f.y - drawH * 0.5, 76, drawH * 0.52, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Motion afterimage ghosts for fast dashes, specials & supers!
    if (drawGhosts && im) {
      [1, 2].forEach((gIdx) => {
        ctx.save();
        ctx.translate(f.x - f.facing * gIdx * 28, f.y + oy);
        ctx.scale(f.facing * sx, sy);
        ctx.rotate(rot);
        ctx.globalAlpha = gIdx === 1 ? 0.34 : 0.16;
        ctx.drawImage(im, -drawW / 2, -drawH + 8, drawW, drawH);
        ctx.restore();
      });
    }

    ctx.save();
    ctx.translate(f.x + f.facing * ox, f.y + oy);
    ctx.scale(f.facing * sx, sy);
    ctx.rotate(rot);

    // Impact white flash
    if (f.flashTimer > 0 && Math.floor(f.flashTimer * 40) % 2 === 0) {
      ctx.filter = 'brightness(2.3) contrast(1.25)';
    }

    if (im) {
      ctx.drawImage(im, -drawW / 2, -drawH + 8, drawW, drawH);
    } else {
      // Fallback silhouette while loading
      ctx.fillStyle = f.def.accent;
      ctx.fillRect(-45, -220, 90, 220);
    }

    // Comic impact slash arc on punches/kicks
    if (slashArc) {
      ctx.save();
      ctx.filter = 'none';
      ctx.translate(slashArc.x, slashArc.y);
      ctx.rotate(slashArc.ang);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, slashArc.r, -0.78, 0.72);
      ctx.stroke();
      ctx.strokeStyle = slashArc.col;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(4, 0, slashArc.r + 5, -0.82, 0.78);
      ctx.stroke();
      ctx.restore();
    }

    // SERGIO GIANT HEADBUTT — seamlessly scales HIS EXACT OWN comic head straight off his collar!
    if (id === 'sergio' && f.headScale > 1.04) {
      const hs = f.headScale;
      const hi = sergioHeadImg && sergioHeadImg.complete && sergioHeadImg.naturalWidth > 0 ? sergioHeadImg : null;
      const ax = -drawW / 2 + (162 / 291) * drawW;
      const ay = -drawH + 8 + (80 / 440) * drawH;
      const hw = (68 / 291) * drawW * hs;
      const hh = (85 / 440) * drawH * hs;

      ctx.save();
      ctx.filter = 'none';
      // Blazing golden-orange & violet kinetic shockwave arcs radiating straight off his forehead!
      const fx = ax + hw * 0.24;
      const fy = ay - hh * 0.62;
      const glow = ctx.createRadialGradient(fx, fy, 6, fx, fy, hw * 0.72);
      glow.addColorStop(0, hs > 2.4 ? 'rgba(255, 190, 46, 0.55)' : 'rgba(255, 190, 46, 0.32)');
      glow.addColorStop(0.55, 'rgba(192, 132, 252, 0.18)');
      glow.addColorStop(1, 'rgba(255, 84, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(fx, fy, hw * 0.72, 0, Math.PI * 2);
      ctx.fill();

      // Seamless enlarged head (NO oval mask, NO sticker border!)
      if (hi) {
        ctx.save();
        ctx.shadowColor = hs > 2.4 ? '#ff5400' : '#ffbe2e';
        ctx.shadowBlur = hs > 2.4 ? 26 : 16;
        ctx.drawImage(hi, ax - hw * 0.54, ay - hh * 0.94, hw, hh);
        ctx.restore();
      }

      // Forehead shockwave rings in front of giant head!
      ctx.strokeStyle = hs > 2.4 ? '#ffe066' : '#ffbe2e';
      ctx.lineWidth = hs > 2.4 ? 7 : 5;
      ctx.beginPath();
      ctx.arc(ax + hw * 0.32, ay - hh * 0.62, hw * 0.32, -1.15, 1.15);
      ctx.stroke();
      ctx.strokeStyle = '#ff5400';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(ax + hw * 0.44, ay - hh * 0.62, hw * 0.44, -0.95, 0.95);
      ctx.stroke();
      ctx.restore();
    }

    // Enrico glowing Grappa Poli bottle flash on specials/victory
    if (id === 'enrico' && (f.bottleGlow > 0 || f.state === 'victory')) {
      ctx.save();
      ctx.filter = 'none';
      ctx.translate(64, -182);
      ctx.rotate(-0.28);
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-10, -40, 20, 48, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff3b0';
      ctx.fillRect(-7, -22, 14, 16);
      ctx.fillStyle = '#ff5400';
      ctx.beginPath();
      ctx.arc(0, -44, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Mark glowing IQOS vapor puffs on specials/victory
    if (id === 'mark' && (f.state === 'special' || f.state === 'super' || f.state === 'victory')) {
      ctx.save();
      ctx.filter = 'none';
      ctx.fillStyle = 'rgba(224, 242, 254, 0.78)';
      ctx.beginPath();
      ctx.arc(70 + Math.sin(t * 14) * 5, -185, 18, 0, Math.PI * 2);
      ctx.arc(92, -200 + Math.cos(t * 12) * 5, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Driss sparkling soap bubbles & clean gleam on specials/victory
    if (id === 'driss' && (f.state === 'special' || f.state === 'super' || f.state === 'victory')) {
      ctx.save();
      ctx.filter = 'none';
      ctx.strokeStyle = '#e0fbff';
      ctx.fillStyle = 'rgba(200, 250, 255, 0.35)';
      ctx.lineWidth = 2.5;
      [[64, -172, 10], [84, -196, 7], [56, -206, 6]].forEach(([bx, by, br], i) => {
        ctx.beginPath();
        ctx.arc(bx + Math.sin(t * 10 + i) * 5, by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.restore();
    }

    // José radiant golden-white aura sparks on specials/super/victory
    if (id === 'jose' && (f.state === 'special' || f.state === 'super' || f.state === 'victory')) {
      ctx.save();
      ctx.filter = 'none';
      const glow = ctx.createRadialGradient(18, -142, 8, 18, -142, 96);
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.48)');
      glow.addColorStop(0.5, 'rgba(255, 190, 46, 0.25)');
      glow.addColorStop(1, 'rgba(255, 190, 46, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(18, -142, 96, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff9db';
      for (let i = 0; i < 4; i++) {
        const a = t * 6 + i * (Math.PI * 0.5);
        const sx = 18 + Math.cos(a) * 64;
        const sy = -148 + Math.sin(a) * 76;
        ctx.beginPath();
        ctx.arc(sx, sy, 4 + Math.sin(t * 14 + i) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Andrea fiery Ducati crimson aura on specials/super/victory
    if (id === 'andrea' && (f.state === 'special' || f.state === 'super' || f.state === 'victory')) {
      ctx.save();
      ctx.filter = 'none';
      const glow = ctx.createRadialGradient(12, -138, 12, 12, -138, 108);
      glow.addColorStop(0, 'rgba(255, 190, 46, 0.45)');
      glow.addColorStop(0.5, 'rgba(220, 38, 38, 0.34)');
      glow.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(12, -138, 108, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Nathan animated cyan sweat palm drops!
    if (id === 'nathan') {
      ctx.save();
      ctx.filter = 'none';
      ctx.fillStyle = '#00e5ff';
      const dy = (t * 58) % 24;
      ctx.beginPath();
      ctx.arc(76, -158 + dy, 4.5, 0, Math.PI * 2);
      ctx.arc(62, -148 + ((dy + 12) % 24), 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Kinetic block barrier (hugs fighter cleanly even in close quarters)
    if (f.state === 'block') {
      ctx.save();
      ctx.filter = 'none';
      const pulse = 0.88 + Math.sin(t * 20) * 0.12;
      ctx.fillStyle = `rgba(14, 165, 233, ${0.24 * pulse})`;
      ctx.beginPath();
      ctx.moveTo(4, -148);
      ctx.arc(6, -148, 68, -1.16, 1.16);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.96)';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(6, -148, 68, -1.12, 1.12);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(9, -148, 62, -0.95, 0.95);
      ctx.stroke();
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
      const big = pr.type === 'grappa_super' ? 2.1 : 1;
      ctx.scale(dir * big, big);
      ctx.fillStyle = 'rgba(255, 100, 0, 0.85)';
      ctx.beginPath();
      ctx.arc(-8, 0, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe066';
      ctx.beginPath();
      ctx.arc(0, 0, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(Math.PI * 0.48);
      ctx.fillStyle = '#d97706';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-11, -26, 22, 48, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fff3b0';
      ctx.fillRect(-8, -12, 16, 18);
      ctx.fillStyle = OUTLINE;
      ctx.font = '900 7.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('POLI', 0, 0);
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
    } else if (pr.type === 'ducati_super') {
      // DUCATI ROJA — blazing Italian sport superbike ridden by Andrea!
      const revBounce = Math.sin(pr.life * 45) * 3.5;
      ctx.translate(0, revBounce);
      ctx.scale(dir, 1);

      // Fiery headlight beam cone cutting across the terrace
      const beam = ctx.createLinearGradient(112, -20, 340, -10);
      beam.addColorStop(0, 'rgba(254, 249, 195, 0.72)');
      beam.addColorStop(1, 'rgba(254, 249, 195, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(108, -28);
      ctx.lineTo(340, -68);
      ctx.lineTo(340, 42);
      ctx.lineTo(108, 0);
      ctx.closePath();
      ctx.fill();

      // Speed shock lines behind exhaust
      ctx.strokeStyle = 'rgba(255, 224, 102, 0.85)';
      ctx.lineWidth = 4.5;
      ctx.lineCap = 'round';
      [-55, -25, 10, 40].forEach((ly, i) => {
        const len = 100 + ((pr.life * 520 + i * 44) % 90);
        ctx.beginPath();
        ctx.moveTo(-145, ly);
        ctx.lineTo(-145 - len, ly);
        ctx.stroke();
      });

      // Dual exhaust roaring flames!
      const fl = 1 + Math.sin(pr.life * 55) * 0.28;
      ctx.fillStyle = '#ff5400';
      ctx.beginPath();
      ctx.moveTo(-108, -2);
      ctx.quadraticCurveTo(-185 * fl, -26, -225 * fl, 6);
      ctx.quadraticCurveTo(-185 * fl, 34, -108, 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(-108, 2);
      ctx.quadraticCurveTo(-155 * fl, -12, -182 * fl, 7);
      ctx.quadraticCurveTo(-155 * fl, 22, -108, 14);
      ctx.closePath();
      ctx.fill();

      // Motion afterimage ghost
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.roundRect(-140, -65, 250, 95, 24);
      ctx.fill();
      ctx.restore();

      // Wheels (rear & front black alloy with red Ducati rim tape & spinning spokes!)
      const spin = pr.life * 40;
      [-88, 92].forEach((wx) => {
        ctx.save();
        ctx.translate(wx, 34);
        ctx.fillStyle = '#111827';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, 0, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Red rim tape ring
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, 31, 0, Math.PI * 2);
        ctx.stroke();
        // Inner alloy wheel + spinning spokes
        ctx.fillStyle = '#1f2937';
        ctx.beginPath();
        ctx.arc(0, 0, 27, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#9ca3af';
        ctx.lineWidth = 3.5;
        for (let i = 0; i < 5; i++) {
          const a = spin + (i * Math.PI * 2) / 5;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * 26, Math.sin(a) * 26);
          ctx.stroke();
        }
        // Brake rotor disc + center hub
        ctx.fillStyle = '#e5e7eb';
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Gold upside-down front racing forks
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(64, -36);
      ctx.lineTo(94, 34);
      ctx.stroke();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(60, -34);
      ctx.lineTo(90, 36);
      ctx.stroke();

      // Rear swingarm & red exhaust pipe
      ctx.fillStyle = '#374151';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-88, 30);
      ctx.lineTo(-18, 12);
      ctx.lineTo(-18, 28);
      ctx.lineTo(-86, 40);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Underseat silencer muffler
      ctx.fillStyle = '#4b5563';
      ctx.beginPath();
      ctx.roundRect(-114, -8, 52, 22, 6);
      ctx.fill();
      ctx.stroke();

      // Andrea's black suit torso tucked forward + tie flying backward!
      ctx.fillStyle = '#111827';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-46, -24);
      ctx.quadraticCurveTo(-8, -86, 48, -64);
      ctx.lineTo(58, -38);
      ctx.lineTo(-22, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Flying black suit lapel/coat tail streaming behind Andrea
      ctx.beginPath();
      ctx.moveTo(-46, -28);
      ctx.quadraticCurveTo(-96, -54 + Math.sin(pr.life * 32) * 8, -118, -38 + Math.cos(pr.life * 28) * 6);
      ctx.lineTo(-78, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // White collar glimpse + Andrea's smiling bald head leaning into the wind!
      const ah = headImgs.andrea;
      if (ah && ah.complete && ah.naturalWidth > 0) {
        ctx.save();
        ctx.translate(42, -88);
        ctx.rotate(0.24);
        ctx.drawImage(ah, -29, -32, 58, 64);
        ctx.restore();
      } else {
        ctx.fillStyle = '#e5a47d';
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(42, -86, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Sculpted aggressive Italian DUCATI RED superbike fairing!
      const rg = ctx.createLinearGradient(-40, -60, 80, 34);
      rg.addColorStop(0, '#ef4444');
      rg.addColorStop(0.45, '#dc2626');
      rg.addColorStop(1, '#991b1b');
      ctx.fillStyle = rg;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-116, -26); // sharp tail section
      ctx.lineTo(-56, -12);  // seat dip
      ctx.lineTo(-8, -42);   // fuel tank crest
      ctx.lineTo(44, -36);   // upper fairing shoulder
      ctx.lineTo(114, -22);  // aggressive nose cone
      ctx.lineTo(94, 4);     // lower cheek
      ctx.lineTo(42, 30);    // belly pan front
      ctx.lineTo(-34, 28);   // belly pan rear
      ctx.lineTo(-42, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // White & green Italian racing stripe decal on side fairing!
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(6, -20);
      ctx.lineTo(66, -14);
      ctx.lineTo(54, 4);
      ctx.lineTo(-2, -2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.moveTo(-6, -2);
      ctx.lineTo(54, 4);
      ctx.lineTo(48, 12);
      ctx.lineTo(-10, 6);
      ctx.closePath();
      ctx.fill();

      // Tinted racing bubble windscreen + glowing white LED headlight
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(52, -38);
      ctx.quadraticCurveTo(72, -64, 96, -34);
      ctx.lineTo(86, -24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.ellipse(106, -18, 9, 6, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Crisp specular highlight across red fairing
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, -34);
      ctx.lineTo(58, -28);
      ctx.stroke();
    }

    ctx.restore();
  }

  window.PixelSprites = {
    drawFighter: drawComicFighter,
    drawProjectile: drawComicProjectile,
    caballoImg,
  };
})();
