/* MARTINI BATTLE — True 2D HD Painted Cut-Out Skeletal Fighting Engine
 * Combines 100% ORIGINAL HD painted anime body parts (assets/rp_<id>.png sliced from assets/s_<id>.png)
 * with rigid constant-length bones, 2-bone analytic IK, and 5-phase martial-arts combat animations.
 * ZERO scaleY squashing, ZERO whole-body rotation, 100% authentic original body shapes & outfits!
 */
(() => {
  'use strict';

  const ASSET_MAP = window.__MB_ASSETS__ || {};
  const ASSET_VER = '?v=77';
  const ATLASES = window.__MB_RIG_ATLASES__ || {};
  const assetUrl = (p) => {
    if (ASSET_MAP[p]) return ASSET_MAP[p];
    if (!p || p.startsWith('data:') || p.includes('?')) return p;
    return `${p}${ASSET_VER}`;
  };

  // Preload extracted real anime heads (already verified crisp on all 14 fighters!)
  const HEAD_META = {
    enrico:       { ax: 0.56, ay: 0.80, scale: 0.78 },
    nathan:       { ax: 0.54, ay: 0.80, scale: 0.80 },
    manu:         { ax: 0.48, ay: 0.80, scale: 0.79 },
    sergio:       { ax: 0.50, ay: 0.80, scale: 0.82 },
    mark:         { ax: 0.46, ay: 0.78, scale: 0.82 },
    driss:        { ax: 0.47, ay: 0.80, scale: 0.80 },
    jose:         { ax: 0.49, ay: 0.78, scale: 0.82 },
    jose_almacen: { ax: 0.49, ay: 0.82, scale: 0.79 },
    andrea:       { ax: 0.52, ay: 0.80, scale: 0.86 },
    nick:         { ax: 0.49, ay: 0.80, scale: 0.82 },
    vanessa:      { ax: 0.55, ay: 0.78, scale: 0.74 },
    matt:         { ax: 0.49, ay: 0.80, scale: 0.77 },
    davide:       { ax: 0.46, ay: 0.80, scale: 0.78 },
    blas:         { ax: 0.48, ay: 0.80, scale: 0.78 },
  };

  // Target in-game scale relative to 440px original sprites (~272px tall fighters!)
  const BASE_SCALE = {
    enrico: 0.630, nathan: 0.610, manu: 0.610, sergio: 0.620,
    mark: 0.628, driss: 0.612, jose: 0.620, jose_almacen: 0.620,
    andrea: 0.615, nick: 0.620, vanessa: 0.625, matt: 0.632,
    davide: 0.622, blas: 0.620,
  };

  const rigHeadImgs = {};
  const atlasImgs = {};
  Object.keys(HEAD_META).forEach((id) => {
    const hi = new Image();
    hi.src = assetUrl(`assets/rig_h_${id}.png`);
    rigHeadImgs[id] = hi;
    const ai = new Image();
    ai.src = assetUrl(`assets/rp_${id}.png`);
    atlasImgs[id] = ai;
  });
  const sergioHeadImg = new Image();
  sergioHeadImg.src = assetUrl('assets/s_sergio_head.png');

  // Analytic 2-bone Inverse Kinematics solver — STRICTLY rigid constant bone lengths!
  function solveIK(rootX, rootY, targetX, targetY, L1, L2, bendDir) {
    let dx = targetX - rootX;
    let dy = targetY - rootY;
    let d = Math.hypot(dx, dy);
    const maxD = L1 + L2 - 0.001;
    const minD = Math.abs(L1 - L2) + 0.001;
    if (d < 0.0001) { dx = 1; dy = 0; d = minD; }
    const clampedD = Math.max(minD, Math.min(maxD, d));
    const ux = dx / d;
    const uy = dy / d;
    const ex = rootX + ux * clampedD;
    const ey = rootY + uy * clampedD;
    const cosA = Math.max(-1, Math.min(1, (L1 * L1 + clampedD * clampedD - L2 * L2) / (2 * L1 * clampedD)));
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const px = -uy * bendDir;
    const py = ux * bendDir;
    return {
      jx: rootX + (ux * cosA + px * sinA) * L1,
      jy: rootY + (uy * cosA + py * sinA) * L1,
      ex, ey,
    };
  }

  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  function lerpPose(a, b, t) {
    const out = {};
    for (const k of Object.keys(a)) {
      out[k] = k.endsWith('Bend') ? (t < 0.5 ? a[k] : b[k]) : lerp(a[k], b[k], t);
    }
    return out;
  }

  function sampleTimeline(keyframes, prog) {
    const p = clamp(prog, 0, 1);
    if (p <= keyframes[0].t) return { ...keyframes[0].p };
    for (let i = 0; i < keyframes.length - 1; i++) {
      const k0 = keyframes[i];
      const k1 = keyframes[i + 1];
      if (p <= k1.t) {
        const localT = (p - k0.t) / Math.max(0.0001, k1.t - k0.t);
        const eased = k1.ease === 'out' ? easeOut(localT) : k1.ease === 'lin' ? localT : easeInOut(localT);
        return lerpPose(k0.p, k1.p, eased);
      }
    }
    return { ...keyframes[keyframes.length - 1].p };
  }

  // Wide, powerful arcade fighting guard (grounded feet squarely on floor!)
  const GUARD = {
    hipX: 0, hipY: -124,
    torsoAng: 0.10, headAng: -0.04, hipTurn: 0.34,
    fFootX: 44, fFootY: -16, fKneeBend: -1,
    bFootX: -40, bFootY: -16, bKneeBend: -1,
    fHandX: 38, fHandY: -172, fElbowBend: 1,
    bHandX: 60, bHandY: -168, bElbowBend: 1,
  };

  // True articulated crouch (deep knee bend, full-size painted torso & head!)
  const CROUCH = {
    hipX: 4, hipY: -76,
    torsoAng: 0.24, headAng: -0.10, hipTurn: 0.40,
    fFootX: 42, fFootY: -16, fKneeBend: -1,
    bFootX: -36, bFootY: -16, bKneeBend: -1,
    fHandX: 38, fHandY: -126, fElbowBend: 1,
    bHandX: 56, bHandY: -122, bElbowBend: 1,
  };

  const CROUCH_BLOCK = {
    ...CROUCH,
    hipX: -2, hipY: -72,
    torsoAng: 0.18, headAng: 0.08,
    fHandX: 46, fHandY: -126, fElbowBend: 1,
    bHandX: 52, bHandY: -96, bElbowBend: 1,
  };

  const HIGH_BLOCK = {
    hipX: -6, hipY: -120,
    torsoAng: -0.06, headAng: 0.08, hipTurn: 0.26,
    fFootX: 36, fFootY: -16, fKneeBend: -1,
    bFootX: -40, bFootY: -16, bKneeBend: -1,
    fHandX: 40, fHandY: -196, fElbowBend: 1,
    bHandX: 48, bHandY: -184, bElbowBend: 1,
  };

  // 5-PHASE ARTICULATED ATTACK TIMELINES
  const TL_KICK_HIGH = [
    { t: 0.00, p: GUARD },
    { t: 0.18, ease: 'inOut', p: {
      hipX: -8, hipY: -124, torsoAng: 0.02, headAng: 0.02, hipTurn: -0.10,
      fFootX: 30, fFootY: -118, fKneeBend: -1,
      bFootX: -14, bFootY: -16, bKneeBend: -1,
      fHandX: 16, fHandY: -176, fElbowBend: 1,
      bHandX: 48, bHandY: -186, bElbowBend: 1,
    }},
    { t: 0.30, ease: 'out', p: {
      hipX: -6, hipY: -126, torsoAng: -0.34, headAng: 0.12, hipTurn: -0.56,
      fFootX: 80, fFootY: -182, fKneeBend: -1,
      bFootX: -16, bFootY: -16, bKneeBend: -1,
      fHandX: -44, fHandY: -158, fElbowBend: -1,
      bHandX: 36, bHandY: -184, bElbowBend: 1,
    }},
    { t: 0.44, ease: 'out', p: {
      hipX: -2, hipY: -126, torsoAng: -0.44, headAng: 0.16, hipTurn: -0.66,
      fFootX: 108, fFootY: -206, fKneeBend: -1,
      bFootX: -18, bFootY: -16, bKneeBend: -1,
      fHandX: -56, fHandY: -152, fElbowBend: -1,
      bHandX: 42, bHandY: -178, bElbowBend: 1,
    }},
    { t: 0.62, ease: 'lin', p: {
      hipX: -2, hipY: -126, torsoAng: -0.42, headAng: 0.14, hipTurn: -0.64,
      fFootX: 106, fFootY: -204, fKneeBend: -1,
      bFootX: -18, bFootY: -16, bKneeBend: -1,
      fHandX: -54, fHandY: -154, fElbowBend: -1,
      bHandX: 44, bHandY: -176, bElbowBend: 1,
    }},
    { t: 0.80, ease: 'inOut', p: {
      hipX: -6, hipY: -124, torsoAng: -0.06, headAng: 0.04, hipTurn: -0.08,
      fFootX: 36, fFootY: -104, fKneeBend: -1,
      bFootX: -20, bFootY: -16, bKneeBend: -1,
      fHandX: 20, fHandY: -172, fElbowBend: 1,
      bHandX: 50, bHandY: -174, bElbowBend: 1,
    }},
    { t: 1.00, ease: 'inOut', p: GUARD },
  ];

  const TL_KICK_MID = [
    { t: 0.00, p: GUARD },
    { t: 0.18, ease: 'inOut', p: {
      hipX: -6, hipY: -122, torsoAng: 0.04, headAng: 0.02, hipTurn: 0.10,
      fFootX: 30, fFootY: -88, fKneeBend: -1,
      bFootX: -22, bFootY: -16, bKneeBend: -1,
      fHandX: 20, fHandY: -172, fElbowBend: 1,
      bHandX: 48, bHandY: -170, bElbowBend: 1,
    }},
    { t: 0.36, ease: 'out', p: {
      hipX: 4, hipY: -124, torsoAng: -0.24, headAng: 0.08, hipTurn: -0.26,
      fFootX: 124, fFootY: -116, fKneeBend: -1,
      bFootX: -22, bFootY: -16, bKneeBend: -1,
      fHandX: -32, fHandY: -162, fElbowBend: -1,
      bHandX: 44, bHandY: -178, bElbowBend: 1,
    }},
    { t: 0.58, ease: 'lin', p: {
      hipX: 5, hipY: -124, torsoAng: -0.22, headAng: 0.06, hipTurn: -0.24,
      fFootX: 122, fFootY: -116, fKneeBend: -1,
      bFootX: -22, bFootY: -16, bKneeBend: -1,
      fHandX: -30, fHandY: -164, fElbowBend: -1,
      bHandX: 46, bHandY: -176, bElbowBend: 1,
    }},
    { t: 0.78, ease: 'inOut', p: {
      hipX: -2, hipY: -122, torsoAng: -0.02, headAng: 0.02, hipTurn: 0.10,
      fFootX: 38, fFootY: -78, fKneeBend: -1,
      bFootX: -26, bFootY: -16, bKneeBend: -1,
      fHandX: 26, fHandY: -170, fElbowBend: 1,
      bHandX: 52, bHandY: -168, bElbowBend: 1,
    }},
    { t: 1.00, ease: 'inOut', p: GUARD },
  ];

  const TL_KICK_LOW = [
    { t: 0.00, p: GUARD },
    { t: 0.20, ease: 'inOut', p: {
      hipX: -10, hipY: -66, torsoAng: 0.24, headAng: -0.10, hipTurn: 0.20,
      fFootX: 16, fFootY: -18, fKneeBend: -1,
      bFootX: -30, bFootY: -16, bKneeBend: -1,
      fHandX: 30, fHandY: -116, fElbowBend: 1,
      bHandX: -28, bHandY: -26, bElbowBend: 1,
    }},
    { t: 0.36, ease: 'out', p: {
      hipX: -12, hipY: -50, torsoAng: -0.18, headAng: 0.22, hipTurn: -0.44,
      fFootX: 112, fFootY: -20, fKneeBend: -1,
      bFootX: -36, bFootY: -16, bKneeBend: -1,
      fHandX: 44, fHandY: -110, fElbowBend: 1,
      bHandX: -48, bHandY: -16, bElbowBend: -1,
    }},
    { t: 0.60, ease: 'lin', p: {
      hipX: -10, hipY: -50, torsoAng: -0.16, headAng: 0.20, hipTurn: -0.42,
      fFootX: 112, fFootY: -18, fKneeBend: -1,
      bFootX: -36, bFootY: -16, bKneeBend: -1,
      fHandX: 42, fHandY: -112, fElbowBend: 1,
      bHandX: -46, bHandY: -16, bElbowBend: -1,
    }},
    { t: 0.80, ease: 'inOut', p: {
      hipX: -4, hipY: -82, torsoAng: 0.16, headAng: -0.04, hipTurn: 0.10,
      fFootX: 38, fFootY: -16, fKneeBend: -1,
      bFootX: -32, bFootY: -16, bKneeBend: -1,
      fHandX: 34, fHandY: -138, fElbowBend: 1,
      bHandX: 50, bHandY: -132, bElbowBend: 1,
    }},
    { t: 1.00, ease: 'inOut', p: GUARD },
  ];

  const TL_PUNCH_HIGH = [
    { t: 0.00, p: GUARD },
    { t: 0.20, ease: 'inOut', p: {
      hipX: -8, hipY: -106, torsoAng: 0.24, headAng: -0.10, hipTurn: 0.72,
      fFootX: 40, fFootY: -16, fKneeBend: -1,
      bFootX: -40, bFootY: -16, bKneeBend: -1,
      fHandX: -16, fHandY: -134, fElbowBend: 1,
      bHandX: 40, bHandY: -172, bElbowBend: 1,
    }},
    { t: 0.40, ease: 'out', p: {
      hipX: 10, hipY: -124, torsoAng: 0.10, headAng: -0.02, hipTurn: -0.70,
      fFootX: 46, fFootY: -16, fKneeBend: -1,
      bFootX: -42, bFootY: -16, bKneeBend: -1,
      fHandX: 94, fHandY: -224, fElbowBend: 1,
      bHandX: 28, bHandY: -178, bElbowBend: 1,
    }},
    { t: 0.62, ease: 'lin', p: {
      hipX: 10, hipY: -124, torsoAng: 0.11, headAng: -0.02, hipTurn: -0.68,
      fFootX: 46, fFootY: -16, fKneeBend: -1,
      bFootX: -42, bFootY: -16, bKneeBend: -1,
      fHandX: 92, fHandY: -222, fElbowBend: 1,
      bHandX: 30, bHandY: -176, bElbowBend: 1,
    }},
    { t: 0.82, ease: 'inOut', p: {
      hipX: 4, hipY: -124, torsoAng: 0.12, headAng: -0.03, hipTurn: -0.10,
      fFootX: 42, fFootY: -16, fKneeBend: -1,
      bFootX: -40, bFootY: -16, bKneeBend: -1,
      fHandX: 48, fHandY: -184, fElbowBend: 1,
      bHandX: 52, bHandY: -170, bElbowBend: 1,
    }},
    { t: 1.00, ease: 'inOut', p: GUARD },
  ];

  const TL_PUNCH_MID = [
    { t: 0.00, p: GUARD },
    { t: 0.18, ease: 'inOut', p: {
      hipX: -8, hipY: -122, torsoAng: -0.04, headAng: 0.02, hipTurn: 0.68,
      fFootX: 40, fFootY: -16, fKneeBend: -1,
      bFootX: -40, bFootY: -16, bKneeBend: -1,
      fHandX: -20, fHandY: -166, fElbowBend: 1,
      bHandX: 44, bHandY: -176, bElbowBend: 1,
    }},
    { t: 0.38, ease: 'out', p: {
      hipX: 12, hipY: -120, torsoAng: 0.24, headAng: -0.10, hipTurn: -0.76,
      fFootX: 48, fFootY: -16, fKneeBend: -1,
      bFootX: -42, bFootY: -16, bKneeBend: -1,
      fHandX: 112, fHandY: -170, fElbowBend: 1,
      bHandX: 26, bHandY: -176, bElbowBend: 1,
    }},
    { t: 0.60, ease: 'lin', p: {
      hipX: 12, hipY: -120, torsoAng: 0.22, headAng: -0.09, hipTurn: -0.72,
      fFootX: 48, fFootY: -16, fKneeBend: -1,
      bFootX: -42, bFootY: -16, bKneeBend: -1,
      fHandX: 110, fHandY: -170, fElbowBend: 1,
      bHandX: 28, bHandY: -174, bElbowBend: 1,
    }},
    { t: 0.80, ease: 'inOut', p: {
      hipX: 4, hipY: -122, torsoAng: 0.14, headAng: -0.04, hipTurn: -0.10,
      fFootX: 42, fFootY: -16, fKneeBend: -1,
      bFootX: -40, bFootY: -16, bKneeBend: -1,
      fHandX: 52, fHandY: -172, fElbowBend: 1,
      bHandX: 54, bHandY: -168, bElbowBend: 1,
    }},
    { t: 1.00, ease: 'inOut', p: GUARD },
  ];

  const TL_PUNCH_LOW = [
    { t: 0.00, p: CROUCH },
    { t: 0.18, ease: 'inOut', p: {
      hipX: -2, hipY: -76, torsoAng: 0.24, headAng: -0.10, hipTurn: 0.65,
      fFootX: 42, fFootY: -16, fKneeBend: -1,
      bFootX: -38, bFootY: -16, bKneeBend: -1,
      fHandX: -16, fHandY: -118, fElbowBend: 1,
      bHandX: 40, bHandY: -128, bElbowBend: 1,
    }},
    { t: 0.40, ease: 'out', p: {
      hipX: 16, hipY: -74, torsoAng: 0.36, headAng: -0.14, hipTurn: -0.74,
      fFootX: 48, fFootY: -16, fKneeBend: -1,
      bFootX: -40, bFootY: -16, bKneeBend: -1,
      fHandX: 110, fHandY: -106, fElbowBend: 1,
      bHandX: 32, bHandY: -128, bElbowBend: 1,
    }},
    { t: 0.62, ease: 'lin', p: {
      hipX: 15, hipY: -74, torsoAng: 0.34, headAng: -0.13, hipTurn: -0.70,
      fFootX: 48, fFootY: -16, fKneeBend: -1,
      bFootX: -40, bFootY: -16, bKneeBend: -1,
      fHandX: 108, fHandY: -106, fElbowBend: 1,
      bHandX: 34, bHandY: -128, bElbowBend: 1,
    }},
    { t: 1.00, ease: 'inOut', p: CROUCH },
  ];

  const TL_SPECIAL = [
    { t: 0.00, p: GUARD },
    { t: 0.20, ease: 'inOut', p: {
      hipX: -10, hipY: -120, torsoAng: -0.14, headAng: 0.08, hipTurn: 0.68,
      fFootX: 40, fFootY: -16, fKneeBend: -1,
      bFootX: -42, bFootY: -16, bKneeBend: -1,
      fHandX: -24, fHandY: -186, fElbowBend: 1,
      bHandX: 36, bHandY: -196, bElbowBend: 1,
    }},
    { t: 0.42, ease: 'out', p: {
      hipX: 14, hipY: -118, torsoAng: 0.26, headAng: -0.10, hipTurn: -0.68,
      fFootX: 48, fFootY: -16, fKneeBend: -1,
      bFootX: -42, bFootY: -16, bKneeBend: -1,
      fHandX: 104, fHandY: -182, fElbowBend: 1,
      bHandX: -16, bHandY: -158, bElbowBend: -1,
    }},
    { t: 0.72, ease: 'lin', p: {
      hipX: 12, hipY: -119, torsoAng: 0.22, headAng: -0.08, hipTurn: -0.58,
      fFootX: 46, fFootY: -16, fKneeBend: -1,
      bFootX: -40, bFootY: -16, bKneeBend: -1,
      fHandX: 98, fHandY: -180, fElbowBend: 1,
      bHandX: -12, bHandY: -160, bElbowBend: -1,
    }},
    { t: 1.00, ease: 'inOut', p: GUARD },
  ];

  const SERGIO_HEADBUTT = {
    hipX: 16, hipY: -116, torsoAng: 0.42, headAng: 0.14, hipTurn: 0.1,
    fFootX: 46, fFootY: -16, fKneeBend: -1,
    bFootX: -44, bFootY: -16, bKneeBend: -1,
    fHandX: -24, fHandY: -144, fElbowBend: 1,
    bHandX: -14, bHandY: -156, bElbowBend: 1,
  };

  function computePose(f) {
    const t = f.animTime || 0;
    const st = f.state;
    const m = f.move;

    if (st === 'idle') {
      const b = Math.sin(t * 4.8);
      const bob = b * 3.0;
      return {
        ...GUARD,
        hipY: GUARD.hipY + bob,
        torsoAng: GUARD.torsoAng + b * 0.02,
        fHandX: GUARD.fHandX + Math.sin(t * 4.8 + 0.6) * 4,
        fHandY: GUARD.fHandY + bob * 1.4,
        bHandX: GUARD.bHandX + Math.sin(t * 4.8) * 5,
        bHandY: GUARD.bHandY + bob * 1.1,
      };
    }

    if (st === 'walk') {
      const dir = (f.vx || 0) * f.facing >= -4 ? 1 : -1;
      const ph = t * 10.5 * dir;
      const s1 = Math.sin(ph);
      const c1 = Math.cos(ph);
      const s2 = -s1;
      const c2 = -c1;
      const fLift = Math.max(0, c1) * 26;
      const bLift = Math.max(0, c2) * 26;
      return {
        hipX: 0, hipY: -122 + Math.abs(s1) * -4,
        torsoAng: dir > 0 ? 0.15 : -0.04,
        headAng: dir > 0 ? -0.06 : 0.02,
        hipTurn: s1 * 0.25,
        fFootX: s1 * 48, fFootY: -16 - fLift, fKneeBend: -1,
        bFootX: s2 * 48, bFootY: -16 - bLift, bKneeBend: -1,
        fHandX: 38 - s1 * 18, fHandY: -170 + s1 * 4, fElbowBend: 1,
        bHandX: 54 - s2 * 18, bHandY: -164 + s2 * 4, bElbowBend: 1,
      };
    }

    if (st === 'crouch') {
      if (f.lowBlockFlash > 0) return { ...CROUCH_BLOCK };
      const b = Math.sin(t * 6);
      return { ...CROUCH, hipY: CROUCH.hipY + b * 2, fHandY: CROUCH.fHandY + b * 2, bHandY: CROUCH.bHandY + b * 2 };
    }

    if (st === 'block') return { ...HIGH_BLOCK };

    if (st === 'land') {
      const p = clamp(1 - (f.landTimer || 0) / 0.13, 0, 1);
      const bend = Math.sin(p * Math.PI);
      return {
        ...GUARD,
        hipY: lerp(-124, -92, bend),
        torsoAng: lerp(0.10, 0.26, bend),
        fHandY: lerp(-172, -150, bend),
        bHandY: lerp(-168, -146, bend),
      };
    }

    if (st === 'jump') {
      const rising = (f.vy || 0) < 40;
      if (rising) {
        return {
          hipX: 0, hipY: -126, torsoAng: 0.14, headAng: -0.06, hipTurn: 0.25,
          fFootX: 40, fFootY: -56, fKneeBend: -1,
          bFootX: -34, bFootY: -28, bKneeBend: -1,
          fHandX: 32, fHandY: -194, fElbowBend: 1,
          bHandX: 54, bHandY: -186, bElbowBend: 1,
        };
      }
      return {
        hipX: 0, hipY: -124, torsoAng: -0.06, headAng: 0.08, hipTurn: 0.2,
        fFootX: 36, fFootY: -20, fKneeBend: -1,
        bFootX: -36, bFootY: -38, bKneeBend: -1,
        fHandX: 24, fHandY: -188, fElbowBend: 1,
        bHandX: 56, bHandY: -178, bElbowBend: 1,
      };
    }

    if (st === 'hit') {
      const k = clamp((f.stateTimer || 0) / 0.22, 0, 1);
      return {
        hipX: -12 * k, hipY: -122, torsoAng: -0.32 * k - 0.06, headAng: -0.26 * k, hipTurn: -0.3,
        fFootX: 34, fFootY: -16, fKneeBend: -1,
        bFootX: -40, bFootY: -16, bKneeBend: -1,
        fHandX: 8, fHandY: -162, fElbowBend: 1,
        bHandX: -14, bHandY: -174, bElbowBend: 1,
      };
    }

    if (st === 'knock') {
      if ((f.y || 612) < 606) {
        return {
          hipX: -10, hipY: -98, torsoAng: -0.92, headAng: -0.26, hipTurn: -0.2,
          fFootX: 60, fFootY: -86, fKneeBend: -1,
          bFootX: 34, bFootY: -44, bKneeBend: -1,
          fHandX: -22, fHandY: -190, fElbowBend: 1,
          bHandX: -54, bHandY: -158, bElbowBend: 1,
        };
      }
      return {
        hipX: -10, hipY: -20, torsoAng: -1.52, headAng: 0.16, hipTurn: 0.12,
        fFootX: 80, fFootY: -16, fKneeBend: -1,
        bFootX: 102, bFootY: -16, bKneeBend: -1,
        fHandX: -46, fHandY: -36, fElbowBend: 1,
        bHandX: -112, bHandY: -32, bElbowBend: 1,
      };
    }

    if (st === 'getup') {
      const p = clamp(1 - (f.getupTimer || 0) / 0.28, 0, 1);
      const lying = {
        hipX: -10, hipY: -20, torsoAng: -1.52, headAng: 0.16, hipTurn: 0.12,
        fFootX: 80, fFootY: -16, fKneeBend: -1,
        bFootX: 102, bFootY: -16, bKneeBend: -1,
        fHandX: -46, fHandY: -36, fElbowBend: 1,
        bHandX: -112, bHandY: -32, bElbowBend: 1,
      };
      const push = {
        hipX: -6, hipY: -60, torsoAng: 0.42, headAng: -0.18, hipTurn: 0.2,
        fFootX: 36, fFootY: -16, fKneeBend: -1,
        bFootX: -38, bFootY: -16, bKneeBend: -1,
        fHandX: 38, fHandY: -18, fElbowBend: 1,
        bHandX: -24, bHandY: -20, bElbowBend: 1,
      };
      if (p < 0.5) return lerpPose(lying, push, easeInOut(p * 2));
      return lerpPose(push, GUARD, easeOut((p - 0.5) * 2));
    }

    if (st === 'victory') {
      const v = Math.abs(Math.sin(t * 5.6));
      return {
        hipX: 0, hipY: -124 - v * 12, torsoAng: -0.06, headAng: -0.04, hipTurn: 0.25,
        fFootX: 40, fFootY: -16 - v * 6, fKneeBend: -1,
        bFootX: -38, bFootY: -16 - v * 6, bKneeBend: -1,
        fHandX: 46, fHandY: -248 - v * 10, fElbowBend: 1,
        bHandX: -36, bHandY: -214 - v * 6, bElbowBend: -1,
      };
    }

    if (m) {
      const prog = m.dur > 0 ? clamp(1 - f.stateTimer / m.dur, 0, 1) : 0.5;
      if (m.kind === 'kick_high') return sampleTimeline(TL_KICK_HIGH, prog);
      if (m.kind === 'kick_low') return sampleTimeline(TL_KICK_LOW, prog);
      if (m.kind === 'kick' || m.kind === 'nathan_sp2') return sampleTimeline(TL_KICK_MID, prog);
      if (m.kind === 'punch_high') return sampleTimeline(TL_PUNCH_HIGH, prog);
      if (m.kind === 'punch_low') return sampleTimeline(TL_PUNCH_LOW, prog);
      if (m.kind === 'punch') return sampleTimeline(TL_PUNCH_MID, prog);
      if (m.kind === 'sergio_sp1' || m.kind === 'sergio_super') return { ...SERGIO_HEADBUTT };
      if (st === 'special' || st === 'super') return sampleTimeline(TL_SPECIAL, prog);
    }

    return { ...GUARD };
  }

  function applySignaturePoseAdjust(f, pose) {
    if (f.def.id === 'nick') {
      const trayThrown = f.move?.kind === 'nick_super' && f.move.spawned;
      const busy = f.state === 'knock' || f.state === 'getup' || f.state === 'hit' || f.move?.kind === 'kick_low';
      if (!trayThrown && !busy) {
        const b = Math.sin((f.animTime || 0) * 4.5) * 3;
        pose.bHandX = 68;
        pose.bHandY = Math.min(pose.bHandY, -234 + b);
        pose.bElbowBend = 1;
      }
    }
    return pose;
  }

  // Transform a local point on the torso sprite around its pelvis pivot into character space
  function torsoPt(hipX, hipY, rot, tm, S, x, y) {
    const lx = (x - tm.px) * S;
    const ly = (y - tm.py) * S;
    const c = Math.cos(rot);
    const s = Math.sin(rot);
    return { x: hipX + lx * c - ly * s, y: hipY + lx * s + ly * c };
  }

  function solveSkeleton(f) {
    const id = f.def.id;
    const at = ATLASES[id] || ATLASES.enrico;
    const parts = at ? at.parts : null;
    const S = BASE_SCALE[id] || 0.62;
    const pose = applySignaturePoseAdjust(f, computePose(f));

    const hipX = pose.hipX;
    const hipY = pose.hipY;

    // Exact rigid painted bone lengths from the original HD sprite!
    const bThighL = parts ? parts.b_thigh.len * S : 58;
    const bShinL  = parts ? parts.b_shin.len * S  : 58;
    const fThighL = parts ? parts.f_thigh.len * S : 58;
    const fShinL  = parts ? parts.f_shin.len * S  : 58;
    const uArmL   = parts ? parts.uarm.len * S    : 44;
    const fArmL   = parts ? parts.farm.len * S    : 42;

    // Torso rotation relative to original painted sprite stance lean
    const tm = parts ? parts.torso : { px: 42, py: 140, neckX: 52, neckY: 0, fShX: 8, fShY: 36, bShX: 78, bShY: 36, baseAng: 0.08 };
    const torsoRot = pose.torsoAng - tm.baseAng;

    const neck = torsoPt(hipX, hipY, torsoRot, tm, S, tm.neckX, tm.neckY);
    const fSh  = torsoPt(hipX, hipY, torsoRot, tm, S, tm.fShX, tm.fShY);
    const bSh  = torsoPt(hipX, hipY, torsoRot, tm, S, tm.bShX, tm.bShY);
    const chest = { x: (fSh.x + bSh.x) * 0.5, y: (fSh.y + bSh.y) * 0.5 };

    // Hip sockets (slightly spread in pelvis)
    const fHip = { x: hipX + 10, y: hipY + 4 };
    const bHip = { x: hipX - 10, y: hipY + 2 };

    const fLeg = solveIK(fHip.x, fHip.y, pose.fFootX, pose.fFootY, fThighL, fShinL, pose.fKneeBend);
    const bLeg = solveIK(bHip.x, bHip.y, pose.bFootX, pose.bFootY, bThighL, bShinL, pose.bKneeBend);
    const fArm = solveIK(fSh.x, fSh.y, pose.fHandX, pose.fHandY, uArmL, fArmL, pose.fElbowBend);
    const bArm = solveIK(bSh.x, bSh.y, pose.bHandX, pose.bHandY, uArmL, fArmL, pose.bElbowBend);

    return {
      at, parts, tm, S, torsoRot, pose,
      hip: { x: hipX, y: hipY }, chest, neck,
      fHip, bHip, fSh, bSh,
      fLeg, bLeg, fArm, bArm,
    };
  }

  // Draw one REAL HD painted bone strip straight onto its live 2-bone IK segment!
  // Zero squashing/stretching: uses constant rigid bone scale S!
  function drawBonePart(ctx, img, part, x0, y0, x1, y1, S, brightness) {
    const ang = Math.atan2(y1 - y0, x1 - x0);
    ctx.save();
    ctx.translate(x0, y0);
    ctx.rotate(ang);
    if (brightness && brightness !== 1 && !window.__MB_NOVFX__) {
      ctx.filter = `brightness(${brightness})`;
    }
    ctx.drawImage(
      img,
      part.sx, part.sy, part.w, part.h,
      -part.px * S, -part.py * S, part.w * S, part.h * S
    );
    ctx.restore();
  }

  function drawHead(ctx, f, skel) {
    const id = f.def.id;
    const hm = HEAD_META[id] || HEAD_META.enrico;
    const headImg = id === 'sergio' && f.headScale > 1.04 && sergioHeadImg.complete && sergioHeadImg.naturalWidth > 0
      ? sergioHeadImg
      : rigHeadImgs[id];
    const headScale = id === 'sergio' ? Math.max(1, f.headScale || 1) : 1;
    const { neck, pose, S } = skel;
    // Scale head to match EXACT original 440px sprite head-to-body proportion (rig_h_<id>.png is 1:1 from s_<id>.png!)
    const hs = S * 1.03 * headScale;

    ctx.save();
    ctx.translate(neck.x, neck.y + 6);
    ctx.rotate(pose.torsoAng * 0.48 + pose.headAng);

    if (headImg && headImg.complete && headImg.naturalWidth > 0) {
      const hw = headImg.naturalWidth * hs;
      const hh = headImg.naturalHeight * hs;
      if (id === 'sergio' && headScale > 1.08 && !window.__MB_NOVFX__) {
        ctx.save();
        ctx.shadowColor = headScale > 2.4 ? '#ff5400' : '#ffbe2e';
        ctx.shadowBlur = headScale > 2.4 ? 26 : 16;
        ctx.drawImage(headImg, -hw * hm.ax, -hh * hm.ay, hw, hh);
        ctx.restore();
      } else {
        ctx.drawImage(headImg, -hw * hm.ax, -hh * hm.ay, hw, hh);
      }
    }
    ctx.restore();
  }

  function toWorld(f, pt) {
    return { x: f.x + f.facing * pt.x, y: f.y + pt.y };
  }

  function getEffectors(f) {
    const sk = solveSkeleton(f);
    return {
      handFront: toWorld(f, { x: sk.fArm.ex, y: sk.fArm.ey }),
      handRear:  toWorld(f, { x: sk.bArm.ex, y: sk.bArm.ey }),
      footFront: toWorld(f, { x: sk.fLeg.ex, y: sk.fLeg.ey }),
      footRear:  toWorld(f, { x: sk.bLeg.ex, y: sk.bLeg.ey }),
      kneeFront: toWorld(f, { x: sk.fLeg.jx, y: sk.fLeg.jy }),
      headPos:   toWorld(f, { x: sk.neck.x, y: sk.neck.y - 24 }),
      neckPos:   toWorld(f, sk.neck),
      local:     sk,
    };
  }

  function draw(ctx, f) {
    const id = f.def.id;
    const sk = solveSkeleton(f);
    const img = atlasImgs[id];
    const ready = img && img.complete && img.naturalWidth > 0 && sk.parts;
    const { parts, tm, S, torsoRot } = sk;

    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing, 1);

    const flash = f.flashTimer > 0 && Math.floor(f.flashTimer * 40) % 2 === 0 && !window.__MB_NOVFX__;
    if (flash) ctx.filter = 'brightness(2.2) contrast(1.2)';

    if (ready) {
      // Painter's order — 100% REAL HD PAINTED ANIME BODY PARTS!
      // 1. Far (rear) leg: thigh -> shin + shoe
      drawBonePart(ctx, img, parts.b_thigh, sk.bHip.x, sk.bHip.y, sk.bLeg.jx, sk.bLeg.jy, S, flash ? 1 : 0.86);
      drawBonePart(ctx, img, parts.b_shin,  sk.bLeg.jx, sk.bLeg.jy, sk.bLeg.ex, sk.bLeg.ey, S, flash ? 1 : 0.86);
      // 2. Far (rear) arm: upper -> forearm + hand
      drawBonePart(ctx, img, parts.uarm, sk.bSh.x, sk.bSh.y, sk.bArm.jx, sk.bArm.jy, S, flash ? 1 : 0.88);
      drawBonePart(ctx, img, parts.farm, sk.bArm.jx, sk.bArm.jy, sk.bArm.ex, sk.bArm.ey, S, flash ? 1 : 0.88);
      // 3. Real painted Torso (blazer, vest, chef apron, pink towel, D&G gold, headphones, sweater!)
      ctx.save();
      ctx.translate(sk.hip.x, sk.hip.y);
      ctx.rotate(torsoRot);
      ctx.drawImage(
        img,
        tm.sx, tm.sy, tm.w, tm.h,
        -tm.px * S, -tm.py * S, tm.w * S, tm.h * S
      );
      ctx.restore();
      // 4. Real extracted Anime Head (or Sergio giant head!)
      drawHead(ctx, f, sk);
      // 5. Near (front) leg: thigh -> shin + shoe
      drawBonePart(ctx, img, parts.f_thigh, sk.fHip.x, sk.fHip.y, sk.fLeg.jx, sk.fLeg.jy, S, 1);
      drawBonePart(ctx, img, parts.f_shin,  sk.fLeg.jx, sk.fLeg.jy, sk.fLeg.ex, sk.fLeg.ey, S, 1);
      // 6. Near (front) arm: upper -> forearm + fist
      drawBonePart(ctx, img, parts.uarm, sk.fSh.x, sk.fSh.y, sk.fArm.jx, sk.fArm.jy, S, 1);
      drawBonePart(ctx, img, parts.farm, sk.fArm.jx, sk.fArm.jy, sk.fArm.ex, sk.fArm.ey, S, 1);
    } else {
      // Lightweight fallback only during initial millisecond before atlas PNG loads
      drawHead(ctx, f, sk);
    }

    ctx.restore();
    return sk;
  }

  window.FighterRig = {
    draw,
    solveSkeleton,
    getEffectors,
    HEAD_META,
    BASE_SCALE,
  };
})();
