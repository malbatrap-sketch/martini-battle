/* MARTINI BATTLE — Retro 16-bit Pixel Art Fighter & Projectile Renderer */
(() => {
  'use strict';

  const OUTLINE = '#100b1c';

  // Helper to paint pixels onto a small offscreen canvas with an auto dark ink outline
  function createPixelBuffer(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    return { c, g, w, h };
  }

  function applyOutline(buf, color = OUTLINE) {
    const { g, w, h } = buf;
    const img = g.getImageData(0, 0, w, h);
    const d = img.data;
    const out = new Uint8ClampedArray(d);
    const r = parseInt(color.slice(1, 3), 16);
    const gr = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);
    const isSolid = (x, y) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return false;
      return d[(y * w + x) * 4 + 3] > 20;
    };
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (d[i + 3] <= 20) {
          if (isSolid(x - 1, y) || isSolid(x + 1, y) || isSolid(x, y - 1) || isSolid(x, y + 1)) {
            out[i] = r;
            out[i + 1] = gr;
            out[i + 2] = b;
            out[i + 3] = 255;
          }
        }
      }
    }
    img.data.set(out);
    g.putImageData(img, 0, 0);
  }

  function px(g, x, y, w, h, col) {
    g.fillStyle = col;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Per-fighter pixel palettes
  const PAL = {
    enrico: {
      skin: '#f0c19e',
      skinHi: '#fad6b9',
      skinSh: '#d49d79',
      hair: '#96774d',
      hairHi: '#bfa06c',
      hairSh: '#6b5231',
      eye: '#38bdf8',
      beard: '#856b46',
      suit: '#1d202b',
      suitHi: '#343a4c',
      suitSh: '#101218',
      shirt: '#0f1015',
      pants: '#171922',
      pantsHi: '#2a2f40',
      shoe: '#111217',
      watch: '#a8a285',
      accent: '#ff9f1c',
      metal: '#e2e8f0',
    },
    nathan: {
      skin: '#d9a176',
      skinHi: '#ecb992',
      skinSh: '#b87f56',
      hair: '#1a1b24',
      hairHi: '#35384a',
      hairSh: '#0e0f14',
      eye: '#1c1512',
      beard: '#251e1c',
      suit: '#1c1f29',
      suitHi: '#303647',
      suitSh: '#101218',
      shirt: '#232836',
      pants: '#161820',
      pantsHi: '#282d3d',
      shoe: '#101116',
      watch: '#475569',
      accent: '#00e5ff',
      metal: '#fbbf24',
    },
    manu: {
      skin: '#eab58f',
      skinHi: '#f7cfb0',
      skinSh: '#cc916b',
      hair: '#694732',
      hairHi: '#8a6045',
      hairSh: '#472e1f',
      eye: '#261a14',
      beard: '#4f382a',
      suit: '#1b1e28',
      suitHi: '#2f3546',
      suitSh: '#0f1116',
      shirt: '#262b3a',
      pants: '#161821',
      pantsHi: '#2b3042',
      shoe: '#18181f',
      watch: '#111318',
      accent: '#ffd166',
      metal: '#cbd5e1',
    },
    sergio: {
      skin: '#edb391',
      skinHi: '#f9ceb3',
      skinSh: '#cb8e6e',
      cheek: '#ef8686',
      hair: '#3d2c24',
      hairHi: '#594236',
      hairSh: '#241914',
      eye: '#3b2b20',
      beard: '#4a3326',
      suit: '#3c424f',
      suitHi: '#586073',
      suitSh: '#262a33',
      shirt: '#f8fafc',
      pants: '#323744',
      pantsHi: '#4b5264',
      shoe: '#14161c',
      tie: '#1d2028',
      accent: '#c084fc',
      metal: '#cbd5e1',
    },
    mark: {
      skin: '#f2c4a6',
      skinHi: '#fbdcc6',
      skinSh: '#d49d7d',
      hair: '#9c7d56',
      hairHi: '#bfa074',
      hairSh: '#6d5436',
      eye: '#334155',
      beard: '#786048',
      suit: '#f1f5f9',      // crisp white chef jacket!
      suitHi: '#ffffff',
      suitSh: '#cbd5e1',
      apron: '#171921',     // black kitchen bib apron!
      tattoo: '#262a33',    // full neck tattoo!
      pants: '#1a1d26',
      pantsHi: '#2f3546',
      shoe: '#111217',
      accent: '#d52b1e',    // Russian red!
      metal: '#fbbf24',     // gold chef button!
    },
  };

  // === PIXEL HEAD GENERATOR (24×24 logical pixels, cached per fighter + ponytail frame) ===
  const headCache = {};
  function getPixelHead(id, swing = 0) {
    const key = `${id}_${swing}`;
    if (headCache[key]) return headCache[key];

    const buf = createPixelBuffer(28, 24);
    const { g } = buf;
    const p = PAL[id] || PAL.enrico;

    // Offset so face sits nicely centered around (15, 12)
    const ox = 8;
    const oy = 4;

    // Enrico's flowing ponytail behind head!
    if (id === 'enrico') {
      const py = swing;
      px(g, ox - 5, oy + 5 + py, 5, 4, p.hairSh);
      px(g, ox - 4, oy + 4 + py, 4, 3, p.hair);
      px(g, ox - 6, oy + 8 + py, 4, 5, p.hair);
      px(g, ox - 7, oy + 11 + py, 3, 4, p.hairSh);
      px(g, ox - 5, oy + 8 + py, 1, 3, p.hairHi);
      // Hair tie
      px(g, ox - 1, oy + 5, 2, 3, '#1e1b26');
    }

    // Back ear
    px(g, ox - 1, oy + 7, 2, 4, p.skinSh);

    // Cranium & face base (slightly wider jaw for Sergio's strong look)
    px(g, ox + 1, oy + 2, 12, 13, p.skin);
    px(g, ox + 2, oy + 1, 10, 2, p.skin);
    px(g, ox + 2, oy + 14, 10, 2, p.skinSh);
    // Highlight on cheek/forehead
    px(g, ox + 5, oy + 3, 6, 4, p.skinHi);
    px(g, ox + 8, oy + 8, 4, 3, p.skinHi);
    // Shadow side left
    px(g, ox + 1, oy + 4, 2, 10, p.skinSh);

    // Ears
    px(g, ox + 0, oy + 7, 1, 3, p.skinSh);
    if (id === 'enrico' || id === 'manu') {
      // Small silver hoop earring!
      px(g, ox + 0, oy + 10, 2, 2, p.metal);
    }
    if (id === 'manu') {
      px(g, ox + 13, oy + 10, 1, 2, p.metal);
    }

    // Hair per coworker
    if (id === 'enrico') {
      px(g, ox + 1, oy + 0, 11, 3, p.hair);
      px(g, ox + 0, oy + 2, 10, 3, p.hair);
      px(g, ox + 0, oy + 5, 4, 2, p.hairSh);
      px(g, ox + 2, oy + 1, 8, 1, p.hairHi);
      px(g, ox + 4, oy + 2, 5, 1, p.hairHi);
    } else if (id === 'nathan') {
      // Skin-fade short black hair, textured front
      px(g, ox + 2, oy + 0, 11, 3, p.hair);
      px(g, ox + 1, oy + 2, 12, 2, p.hair);
      px(g, ox + 4, oy + 0, 3, 1, p.hairHi);
      px(g, ox + 9, oy + 1, 3, 1, p.hairHi);
      px(g, ox + 1, oy + 4, 2, 3, '#3c3430'); // fade
    } else if (id === 'manu') {
      // Short messy brown fringe
      px(g, ox + 1, oy + 0, 12, 4, p.hair);
      px(g, ox + 0, oy + 2, 13, 3, p.hair);
      px(g, ox + 3, oy + 4, 2, 2, p.hair);
      px(g, ox + 7, oy + 4, 2, 2, p.hair);
      px(g, ox + 10, oy + 4, 2, 2, p.hairSh);
      px(g, ox + 3, oy + 1, 5, 1, p.hairHi);
      px(g, ox + 9, oy + 2, 3, 1, p.hairHi);
    } else if (id === 'sergio') {
      // Clean short dark brown fade + neat top
      px(g, ox + 2, oy + 0, 10, 2, p.hair);
      px(g, ox + 1, oy + 1, 12, 2, p.hair);
      px(g, ox + 4, oy + 0, 4, 1, p.hairHi);
      px(g, ox + 1, oy + 3, 2, 4, p.skinSh); // high fade side
      px(g, ox + 12, oy + 3, 1, 3, p.skinSh);
      // Rosy cheeks!
      px(g, ox + 4, oy + 9, 2, 2, p.cheek);
      px(g, ox + 10, oy + 9, 2, 2, p.cheek);
    } else if (id === 'mark') {
      // Swept-up short light-brown Russian chef hair!
      px(g, ox + 2, oy + 0, 11, 3, p.hair);
      px(g, ox + 1, oy + 2, 11, 2, p.hair);
      px(g, ox + 4, oy + 0, 6, 1, p.hairHi);
      px(g, ox + 10, oy + 0, 3, 2, p.hairHi);
      px(g, ox + 1, oy + 4, 2, 3, p.hairSh);
    }

    // Eyebrows
    const browCol = id === 'enrico' ? p.hairSh : p.hair;
    const browH = id === 'sergio' ? 2 : 1;
    px(g, ox + 4, oy + 6 - (browH === 2 ? 1 : 0), 3, browH, browCol);
    px(g, ox + 9, oy + 6 - (browH === 2 ? 1 : 0), 4, browH, browCol);

    // Eyes (facing right!)
    px(g, ox + 4, oy + 7, 3, 2, '#f8fafc');
    px(g, ox + 5, oy + 7, 2, 2, p.eye);
    px(g, ox + 9, oy + 7, 3, 2, '#f8fafc');
    px(g, ox + 10, oy + 7, 2, 2, p.eye);
    if (id === 'manu') {
      // Extra wide funny expressive eyes for Manu!
      px(g, ox + 6, oy + 7, 1, 1, '#fff');
      px(g, ox + 11, oy + 7, 1, 1, '#fff');
    }

    // Nose (+ Mark's silver nose hoop!)
    px(g, ox + 8, oy + 9, 2, 2, p.skinSh);
    if (id === 'mark') {
      px(g, ox + 9, oy + 10, 2, 1, '#e2e8f0');
    }

    // Facial hair & mouth
    if (id === 'enrico') {
      // Light stubble + confident grin
      px(g, ox + 5, oy + 12, 6, 1, p.beard);
      px(g, ox + 6, oy + 13, 5, 1, '#f8fafc'); // smirk teeth!
      px(g, ox + 4, oy + 14, 7, 1, p.beard);
    } else if (id === 'nathan') {
      // Crisp thin mustache + chin goatee
      px(g, ox + 5, oy + 11, 6, 1, p.beard);
      px(g, ox + 6, oy + 12, 5, 1, '#5c2a24');
      px(g, ox + 6, oy + 14, 4, 2, p.beard);
    } else if (id === 'manu') {
      // Mustache + goatee + surprised/determined mouth
      px(g, ox + 5, oy + 11, 6, 1, p.beard);
      px(g, ox + 6, oy + 12, 4, 1, '#4a1d1f');
      px(g, ox + 6, oy + 14, 4, 2, p.beard);
    } else if (id === 'sergio') {
      // Full neatly trimmed brown beard & mustache!
      px(g, ox + 2, oy + 11, 11, 5, p.beard);
      px(g, ox + 1, oy + 9, 2, 4, p.beard);
      px(g, ox + 12, oy + 10, 1, 3, p.beard);
      // Mouth inside beard
      px(g, ox + 6, oy + 12, 5, 1, '#c97b72');
      px(g, ox + 5, oy + 14, 5, 1, '#2b1c15');
    } else if (id === 'mark') {
      // Cool calm smirk + dark neck tattoo peeking right under chin!
      px(g, ox + 6, oy + 12, 5, 1, '#8c5a52');
      px(g, ox + 10, oy + 11, 1, 1, '#8c5a52');
      px(g, ox + 3, oy + 15, 9, 2, p.tattoo);
      px(g, ox + 5, oy + 15, 2, 1, '#475569');
      px(g, ox + 9, oy + 16, 1, 1, '#475569');
    }

    applyOutline(buf);
    headCache[key] = buf.c;
    return buf.c;
  }

  // === PIXEL BODY GENERATOR (38×40 logical pixels, cached per fighter + pose) ===
  const bodyCache = {};
  function getPixelBody(id, pose) {
    const key = `${id}_${pose}`;
    if (bodyCache[key]) return bodyCache[key];

    const buf = createPixelBuffer(40, 40);
    const { g } = buf;
    const p = PAL[id] || PAL.enrico;

    // Slight shifts per pose
    const crouch = pose === 'crouch';
    const isPunch = pose === 'punch' || pose === 'special';
    const isKick = pose === 'kick';
    const isWalkA = pose === 'walkA';
    const isWalkB = pose === 'walkB';
    const isBlock = pose === 'block';
    const isHit = pose === 'hit';
    const isVic = pose === 'victory';
    const isHead = pose === 'headbutt';
    const ty = crouch ? 8 : isHead ? 5 : 0; // torso vertical offset

    // Helper for arms with cuff/skin/watch/tattoo details
    const drawArm = (x, y, w, h, fistX, fistY, front = true) => {
      px(g, x, y, w, h, p.suit);
      if (front) px(g, x, y, Math.max(1, w - 2), 2, p.suitHi);
      // Rolled forearm for Manu
      if (id === 'manu' && front) {
        px(g, fistX - 1, fistY, 5, 4, p.skin);
        px(g, fistX - 1, fistY + 1, 2, 2, '#3b4252'); // tattoo hint!
        px(g, fistX - 1, fistY, 4, 2, p.watch); // smartwatch!
      }
      // Sand G-Shock watch for Enrico
      if (id === 'enrico' && front) {
        px(g, fistX - 2, fistY, 4, 3, p.watch);
      }
      // Hand / fist
      px(g, fistX, fistY, 5, 5, p.skin);
      px(g, fistX + 1, fistY, 3, 2, p.skinHi);
      // Nathan glowing cyan sweat palm!
      if (id === 'nathan' && front) {
        px(g, fistX + 1, fistY + 1, 4, 4, '#67e8f9');
        px(g, fistX + 3, fistY + 4, 2, 2, '#00e5ff');
      }
    };

    // === LEGS ===
    if (isKick) {
      // Planted back leg
      px(g, 11, 23 + ty, 7, 13, p.pants);
      px(g, 10, 35 + ty, 9, 4, p.shoe);
      // Extended front high kick!
      px(g, 18, 19 + ty, 14, 6, p.pants);
      px(g, 18, 19 + ty, 12, 2, p.pantsHi);
      px(g, 31, 17 + ty, 7, 7, p.shoe);
    } else if (crouch) {
      px(g, 9, 28, 8, 8, p.pants);
      px(g, 19, 28, 9, 8, p.pants);
      px(g, 7, 35, 9, 4, p.shoe);
      px(g, 20, 35, 10, 4, p.shoe);
    } else if (pose === 'jump') {
      px(g, 10, 22, 7, 10, p.pants);
      px(g, 20, 19, 7, 10, p.pants);
      px(g, 8, 31, 8, 4, p.shoe);
      px(g, 21, 28, 8, 4, p.shoe);
    } else {
      const bLegX = isWalkA ? 6 : isWalkB ? 11 : isHead ? 5 : 9;
      const fLegX = isWalkA ? 23 : isWalkB ? 19 : isHead ? 19 : 21;
      // Back leg
      px(g, bLegX, 21 + ty, 7, 14, p.pants);
      px(g, bLegX - 1, 34 + ty, 9, 4, p.shoe);
      // Front leg
      px(g, fLegX, 21 + ty, 7, 14, p.pants);
      px(g, fLegX + 1, 21 + ty, 3, 12, p.pantsHi);
      px(g, fLegX, 34 + ty, 10, 4, p.shoe);
    }

    // === BACK ARM ===
    if (isVic) {
      drawArm(5, 2, 5, 10, 4, -1, false);
    } else if (isBlock) {
      drawArm(21, 8 + ty, 6, 10, 22, 4 + ty, false);
    } else if (isHead) {
      drawArm(3, 11 + ty, 10, 5, 1, 12 + ty, false);
    } else if (isPunch) {
      drawArm(7, 10 + ty, 6, 9, 6, 14 + ty, false);
    } else {
      drawArm(8, 10 + ty, 5, 10, 8, 16 + ty, false);
    }

    // === TORSO ===
    const tx = isHit ? 10 : isHead ? 14 : 11;
    px(g, tx, 8 + ty, 16, 15, p.suit);
    px(g, tx + 1, 8 + ty, 14, 3, p.suitHi);
    px(g, tx, 18 + ty, 16, 5, p.suitSh);

    // Belt + buckle
    px(g, tx, 21 + ty, 16, 2, '#0b0c10');
    px(g, tx + 7, 21 + ty, 3, 2, p.metal);

    // Outfit specifics!
    if (id === 'sergio') {
      // Crisp white shirt V + dark charcoal tie + waistcoat buttons
      px(g, tx + 5, 8 + ty, 7, 8, p.shirt);
      px(g, tx + 8, 8 + ty, 2, 9, p.tie);
      px(g, tx + 7, 15 + ty, 3, 2, p.tie);
      px(g, tx + 8, 18 + ty, 1, 1, p.metal);
      px(g, tx + 8, 20 + ty, 1, 1, p.metal);
    } else if (id === 'enrico') {
      // Black crew tee inside sleek open black blazer
      px(g, tx + 5, 8 + ty, 6, 13, p.shirt);
      px(g, tx + 3, 9 + ty, 2, 11, p.suitHi);
      px(g, tx + 11, 9 + ty, 2, 11, p.suitHi);
    } else if (id === 'mark') {
      // Full black neck tattoo + crisp white chef jacket + black bib apron + gold button!
      px(g, tx + 4, 6 + ty, 8, 4, p.tattoo);
      px(g, tx + 6, 7 + ty, 2, 1, '#475569');
      px(g, tx + 1, 9 + ty, 14, 14, p.apron);
      px(g, tx + 3, 8 + ty, 2, 10, p.apron); // left strap
      px(g, tx + 11, 8 + ty, 2, 10, p.apron); // right strap
      px(g, tx + 4, 11 + ty, 2, 2, p.metal); // gold chef button!
      // White chef collar edges
      px(g, tx + 0, 8 + ty, 3, 5, p.suitHi);
      px(g, tx + 13, 8 + ty, 3, 5, p.suitHi);
    } else {
      // Bartender waistcoat (Nathan & Manu) with crisp gold/silver buttons!
      px(g, tx + 8, 8 + ty, 1, 13, '#0b0c10');
      px(g, tx + 9, 11 + ty, 1, 1, p.metal);
      px(g, tx + 9, 14 + ty, 1, 1, p.metal);
      px(g, tx + 9, 17 + ty, 1, 1, p.metal);
      // Mandarin collar rim
      px(g, tx + 5, 7 + ty, 6, 2, p.shirt);
    }

    // === FRONT ARM ===
    if (isVic) {
      drawArm(25, 2, 5, 11, 25, -1, true);
    } else if (isPunch) {
      drawArm(22, 9 + ty, 11, 5, 32, 9 + ty, true);
    } else if (isBlock) {
      drawArm(23, 9 + ty, 6, 10, 24, 5 + ty, true);
    } else if (isHit) {
      drawArm(23, 6 + ty, 6, 9, 25, 4 + ty, true);
    } else if (isHead) {
      drawArm(6, 13 + ty, 10, 5, 4, 15 + ty, true);
    } else {
      drawArm(20, 10 + ty, 6, 9, 25, 13 + ty, true);
    }

    // Enrico glowing Grappa Poli bottle when throwing/victory!
    if (id === 'enrico' && (pose === 'special' || pose === 'victory')) {
      const bx = pose === 'victory' ? 27 : 33;
      const by = pose === 'victory' ? -6 : 3 + ty;
      px(g, bx, by + 3, 4, 8, '#f59e0b');
      px(g, bx + 1, by, 2, 3, '#d97706');
      px(g, bx + 1, by + 6, 2, 3, '#fff3b0');
      px(g, bx, by - 2, 4, 2, '#ff5400'); // flame!
    }

    // Mark IQOS device with icy vapor puff!
    if (id === 'mark' && (pose === 'special' || pose === 'victory' || pose === 'idle')) {
      const ix = pose === 'victory' ? 27 : pose === 'special' ? 33 : 27;
      const iy = pose === 'victory' ? -4 : pose === 'special' ? 6 + ty : 9 + ty;
      px(g, ix, iy, 2, 6, '#334155');
      px(g, ix, iy - 2, 2, 2, '#e2e8f0'); // stick
      px(g, ix + 1, iy + 2, 1, 1, '#38bdf8'); // LED
      if (pose === 'special' || pose === 'victory') {
        px(g, ix + 2, iy - 5, 4, 4, '#e0f2fe');
        px(g, ix + 4, iy - 8, 3, 3, '#ffffff');
      }
    }

    applyOutline(buf);
    bodyCache[key] = buf.c;
    return buf.c;
  }

  // === MAIN PUBLIC DRAW CALL ===
  function drawPixelFighter(ctx, f) {
    const id = f.def.id;
    const t = f.animTime;
    const scale = 4.4; // crisp chunky retro 16-bit arcade size (~200px tall!)

    // Ground contact shadow
    const hRatio = Math.max(0.38, 1 - (612 - f.y) / 420);
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
    ctx.beginPath();
    ctx.ellipse(f.x, 618, 58 * hRatio, 13 * hRatio, 0, 0, Math.PI * 2);
    ctx.fill();

    // Overhead pixel triangle marker
    const markerY = f.y - 238 - (f.headScale - 1) * 62;
    ctx.fillStyle = f.side === 0 ? '#ffe066' : '#00e5ff';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(Math.round(f.x), Math.round(markerY + 12));
    ctx.lineTo(Math.round(f.x - 10), Math.round(markerY - 3));
    ctx.lineTo(Math.round(f.x + 10), Math.round(markerY - 3));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Determine pose
    let pose = 'idle';
    if (f.state === 'walk') pose = Math.floor(t * 10) % 2 === 0 ? 'walkA' : 'walkB';
    else if (f.state === 'crouch') pose = 'crouch';
    else if (f.state === 'jump') pose = 'jump';
    else if (f.state === 'block') pose = 'block';
    else if (f.state === 'hit' || f.state === 'knock') pose = 'hit';
    else if (f.state === 'victory') pose = 'victory';
    else if (f.move?.kind === 'sergio_sp1' || f.move?.kind === 'sergio_super') pose = 'headbutt';
    else if (f.move?.kind === 'kick' || f.move?.kind === 'nathan_sp2') pose = 'kick';
    else if (f.move?.kind === 'punch') pose = 'punch';
    else if (['special', 'super'].includes(f.state)) pose = 'special';

    const bob = f.state === 'idle' ? (Math.floor(t * 4) % 2 === 0 ? 0 : -4) : 0;

    ctx.translate(Math.round(f.x), Math.round(f.y + bob));
    ctx.scale(f.facing, 1);
    ctx.imageSmoothingEnabled = false;

    if (f.state === 'knock') {
      ctx.translate(0, -28);
      ctx.rotate(-1.35);
    } else if (f.state === 'hit') {
      ctx.rotate(-0.12);
    } else if (pose === 'headbutt') {
      ctx.rotate(0.24);
    }

    // White pixel flash on impact
    if (f.flashTimer > 0 && Math.floor(f.flashTimer * 40) % 2 === 0) {
      ctx.filter = 'brightness(2.5) contrast(1.3)';
    }

    // Super ready subtle golden pixel aura!
    if (f.super >= 100 && Math.floor(t * 12) % 2 === 0) {
      ctx.save();
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.ellipse(0, -102, 54, 98, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw crisp pixel BODY
    const body = getPixelBody(id, pose);
    const bw = body.width * scale;
    const bh = body.height * scale;
    ctx.drawImage(body, -bw / 2, -bh + 4, bw, bh);

    // Draw crisp pixel HEAD (scaled independently so Sergio's head goes GIANT 2.2x–3.2x!)
    const swing = id === 'enrico' ? (Math.floor(t * 7) % 2 === 0 ? 0 : 1) : 0;
    const head = getPixelHead(id, swing);
    const hs = f.headScale;
    const hw = head.width * scale * hs;
    const hh = head.height * scale * hs;
    const neckY = pose === 'crouch' ? -104 : pose === 'headbutt' ? -114 : -136;
    const headX = pose === 'headbutt' ? 18 : pose === 'hit' ? -8 : 0;

    // Sergio giant headbutt pixel shockwave rings!
    if (id === 'sergio' && hs > 1.25) {
      ctx.save();
      ctx.translate(headX + 10, neckY - hh * 0.42);
      const rr = hw * 0.48 + (Math.floor(t * 20) % 2) * 8;
      ctx.strokeStyle = hs > 2.4 ? '#ff5400' : '#ffbe2e';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, rr, -1.2, 1.2);
      ctx.stroke();
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-6, 0, rr + 14, -1.0, 1.0);
      ctx.stroke();
      ctx.restore();
    }

    // Note: anchor center of face right above neck!
    ctx.drawImage(head, headX - hw * 0.52, neckY - hh * 0.88, hw, hh);

    // Nathan extra animated dripping sweat pixels!
    if (id === 'nathan' && Math.floor(t * 8) % 2 === 0) {
      ctx.fillStyle = '#00e5ff';
      const dy = (t * 60) % 18;
      ctx.fillRect(36, -110 + dy, 6, 6);
      ctx.fillRect(46, -102 + ((dy + 9) % 18), 5, 5);
    }

    // Block pixel shield
    if (f.state === 'block') {
      ctx.fillStyle = 'rgba(0, 229, 255, 0.25)';
      ctx.strokeStyle = '#00e5ff';
      ctx.lineWidth = 5;
      ctx.fillRect(32, -168, 22, 128);
      ctx.strokeRect(32, -168, 22, 128);
    }

    ctx.restore();
  }

  // === PIXEL PROJECTILES ===
  function drawPixelProjectile(ctx, pr) {
    ctx.save();
    ctx.translate(Math.round(pr.x), Math.round(pr.y));
    ctx.imageSmoothingEnabled = false;
    const dir = Math.sign(pr.vx || 1);

    if (pr.type === 'grappa' || pr.type === 'grappa_super') {
      const big = pr.type === 'grappa_super' ? 2.1 : 1;
      ctx.scale(dir * big, big);
      // Pixel flame trail
      ctx.fillStyle = '#ff5400';
      ctx.fillRect(-44, -16, 36, 32);
      ctx.fillStyle = '#ffbe2e';
      ctx.fillRect(-32, -10, 28, 20);
      // Pixel Poli bottle
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(-10, -14, 34, 28);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(-6, -10, 26, 20);
      ctx.fillStyle = '#fff3b0';
      ctx.fillRect(0, -7, 12, 14);
      ctx.fillStyle = '#e63946';
      ctx.fillRect(20, -6, 10, 12);
    } else if (pr.type === 'sweat' || pr.type === 'sweat_super') {
      const big = pr.type === 'sweat_super';
      ctx.scale(dir, 1);
      const len = big ? 170 : 72;
      const h = big ? 64 : 24;
      ctx.fillStyle = '#0096c7';
      ctx.fillRect(-len, -h / 2, len + 20, h);
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(-len + 16, -h * 0.35, len + 4, h * 0.7);
      ctx.fillStyle = '#e0fbff';
      ctx.fillRect(-20, -h * 0.25, 42, h * 0.5);
      // Pixel splashes
      ctx.fillStyle = '#00e5ff';
      ctx.fillRect(10, -h * 0.75, 10, 10);
      ctx.fillRect(18, h * 0.55, 10, 10);
    } else if (pr.type === 'phone') {
      ctx.rotate(pr.rot);
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(-16, -26, 32, 52);
      ctx.fillStyle = '#ffe066';
      ctx.fillRect(-13, -23, 26, 46);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-10, -20, 20, 40);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-8, -16, 16, 30);
      // Pixel crack!
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-6, -10, 6, 4);
      ctx.fillRect(-2, -6, 6, 4);
      ctx.fillRect(2, -2, 5, 4);
    } else if (pr.type === 'pineapple_super') {
      ctx.rotate(pr.rot * 0.4);
      const ps = 6;
      // Glowing pixel aura
      ctx.fillStyle = 'rgba(255, 224, 102, 0.38)';
      ctx.fillRect(-68, -68, 136, 136);
      // Pixel crown leaves
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(-3 * ps, -12 * ps, 6 * ps, 6 * ps);
      ctx.fillRect(-5 * ps, -10 * ps, 10 * ps, 4 * ps);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(-1 * ps, -13 * ps, 2 * ps, 6 * ps);
      // Pixel pineapple body
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(-7 * ps, -6 * ps, 14 * ps, 14 * ps);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(-6 * ps, -5 * ps, 12 * ps, 12 * ps);
      ctx.fillStyle = '#fde047';
      for (let gy = -4; gy <= 4; gy += 4) {
        for (let gx = -4; gx <= 4; gx += 4) {
          ctx.fillRect(gx * ps, gy * ps, 2 * ps, 2 * ps);
        }
      }
      ctx.fillStyle = '#92400e';
      for (let gy = -2; gy <= 6; gy += 4) {
        for (let gx = -2; gx <= 2; gx += 4) {
          ctx.fillRect(gx * ps, gy * ps, 2 * ps, 2 * ps);
        }
      }
    } else if (pr.type === 'shockwave') {
      ctx.scale(dir, 1);
      ctx.fillStyle = '#ffbe2e';
      ctx.fillRect(-6, -42, 14, 84);
      ctx.fillRect(6, -30, 12, 60);
      ctx.fillRect(16, -16, 10, 32);
      ctx.fillStyle = '#c084fc';
      ctx.fillRect(-20, -34, 10, 68);
    } else if (pr.type === 'iqos') {
      ctx.scale(dir, 1);
      // Swirling pixel IQOS vapor cloud!
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-34, -18, 44, 36);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(-22, -26, 42, 48);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-8, -16, 34, 30);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(18, -6, 12, 12);
    } else if (pr.type === 'sukka_super') {
      ctx.scale(dir, 1);
      // Giant waving pixel RUSSIAN FLAG shockwave (White / Blue / Red)!
      const fw = 154;
      const fh = 96;
      const wave = Math.sin(pr.life * 28) * 6;
      ctx.fillStyle = OUTLINE;
      ctx.fillRect(-fw / 2 - 5, -fh / 2 - 5 + wave, fw + 10, fh + 10);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-fw / 2, -fh / 2 + wave, fw, fh / 3);
      ctx.fillStyle = '#0039a6';
      ctx.fillRect(-fw / 2, -fh / 6 + wave, fw, fh / 3);
      ctx.fillStyle = '#d52b1e';
      ctx.fillRect(-fw / 2, fh / 6 + wave, fw, fh / 3);
      // IQOS smoke edge puffs!
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(-fw / 2 - 22, -32, 24, 24);
      ctx.fillRect(-fw / 2 - 14, 10, 22, 22);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(fw / 2 - 8, -22, 18, 44);
    }

    ctx.restore();
  }

  window.PixelSprites = {
    drawFighter: drawPixelFighter,
    drawProjectile: drawPixelProjectile,
  };
})();
