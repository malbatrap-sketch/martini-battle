/* MARTINI BATTLE — True 2D Articulated Skeletal Fighting Engine (Path2D cel-shading, heroic anime proportions, rigid bones + 2-bone IK) */
(() => {
  'use strict';

  const OUTLINE = '#100b1c';
  const ASSET_MAP = window.__MB_ASSETS__ || {};
  const ASSET_VER = '?v=74';
  const assetUrl = (p) => {
    if (ASSET_MAP[p]) return ASSET_MAP[p];
    if (!p || p.startsWith('data:') || p.includes('?')) return p;
    return `${p}${ASSET_VER}`;
  };

  // Preload extracted real anime heads for all 14 fighters (tuned scale & neck seat for seamless collar merge!)
  const HEAD_META = {
    enrico:       { w: 91, h: 83, ax: 0.56, ay: 0.80, scale: 0.78 },
    nathan:       { w: 70, h: 81, ax: 0.54, ay: 0.80, scale: 0.80 },
    manu:         { w: 81, h: 83, ax: 0.48, ay: 0.80, scale: 0.79 },
    sergio:       { w: 66, h: 78, ax: 0.50, ay: 0.80, scale: 0.82 },
    mark:         { w: 70, h: 79, ax: 0.45, ay: 0.77, scale: 0.82 },
    driss:        { w: 78, h: 81, ax: 0.47, ay: 0.80, scale: 0.80 },
    jose:         { w: 66, h: 78, ax: 0.48, ay: 0.77, scale: 0.82 },
    jose_almacen: { w: 57, h: 81, ax: 0.49, ay: 0.82, scale: 0.79 },
    andrea:       { w: 56, h: 69, ax: 0.52, ay: 0.80, scale: 0.86 },
    nick:         { w: 62, h: 73, ax: 0.49, ay: 0.80, scale: 0.82 },
    vanessa:      { w: 101, h: 90, ax: 0.55, ay: 0.78, scale: 0.74 },
    matt:         { w: 88, h: 90, ax: 0.49, ay: 0.80, scale: 0.77 },
    davide:       { w: 79, h: 86, ax: 0.46, ay: 0.80, scale: 0.78 },
    blas:         { w: 77, h: 81, ax: 0.48, ay: 0.80, scale: 0.78 },
  };

  const rigHeadImgs = {};
  Object.keys(HEAD_META).forEach((id) => {
    const im = new Image();
    im.src = assetUrl(`assets/rig_h_${id}.png`);
    rigHeadImgs[id] = im;
  });
  const sergioHeadImg = new Image();
  sergioHeadImg.src = assetUrl('assets/s_sergio_head.png');

  // Exact outfit & proportion profiles matching all 14 original anime sprites
  const RIG_PROFILES = {
    enrico: {
      scale: 1.01, build: 'athletic',
      skin: '#e6b89c', skinSh: '#c08969',
      top: 'blazer', topMain: '#282a38', topSh: '#151620', inner: '#171923', lapelHi: '#3d4154',
      sleeve: 'long', sleeveMain: '#282a38', sleeveSh: '#151620',
      pants: '#222430', pantsSh: '#12131b',
      shoe: 'dress', shoeMain: '#1f1d24', sole: '#3a3644',
      belt: '#3b2b20', buckle: '#e2e8f0', watch: '#e2e8f0',
    },
    nathan: {
      scale: 0.98, build: 'athletic',
      skin: '#e5bc9f', skinSh: '#bd8a69',
      top: 'vest', topMain: '#222533', topSh: '#12141e', inner: '#2b3d5c', lapelHi: '#353a4f',
      sleeve: 'rolled', sleeveMain: '#2b3d5c', sleeveSh: '#1a253b',
      pants: '#1d1f29', pantsSh: '#101118',
      shoe: 'dress', shoeMain: '#1b1b22', sole: '#353542',
      belt: '#231f1c', buckle: '#cbd5e1',
    },
    manu: {
      scale: 0.98, build: 'slim',
      skin: '#e9c1a6', skinSh: '#c29172',
      top: 'vest', topMain: '#232531', topSh: '#13141d', inner: '#3d4254', lapelHi: '#373b4c',
      sleeve: 'rolled', sleeveMain: '#3d4254', sleeveSh: '#242733',
      pants: '#21232e', pantsSh: '#12131b',
      shoe: 'vans', shoeMain: '#21232c', sole: '#f1f5f9',
      tattoo: true, belt: '#24201c', buckle: '#cbd5e1',
    },
    sergio: {
      scale: 1.00, build: 'athletic',
      skin: '#e7bd9f', skinSh: '#bf8c6b',
      top: 'suit3', topMain: '#373b4a', topSh: '#20222c', inner: '#f1f5f9', tie: '#14151c', lapelHi: '#4e5468',
      sleeve: 'long', sleeveMain: '#373b4a', sleeveSh: '#20222c',
      pants: '#2d303d', pantsSh: '#181a24',
      shoe: 'dress', shoeMain: '#221c18', sole: '#3d332c',
      belt: '#241e1b', buckle: '#e2e8f0',
    },
    mark: {
      scale: 1.01, build: 'broad',
      skin: '#ecc5ad', skinSh: '#c49376',
      top: 'chef', topMain: '#f1f5f9', topSh: '#cbd5e1', inner: '#e2e8f0',
      sleeve: 'rolled', sleeveMain: '#f1f5f9', sleeveSh: '#cbd5e1',
      pants: '#232632', pantsSh: '#13151d',
      shoe: 'dress', shoeMain: '#1e1f26', sole: '#3b3f4c',
      apron: true, towel: '#f8fafc', tattoo: true,
    },
    driss: {
      scale: 0.99, build: 'athletic',
      skin: '#d9a47e', skinSh: '#b07953',
      top: 'tee', topMain: '#272a36', topSh: '#151720',
      sleeve: 'short', sleeveMain: '#272a36', sleeveSh: '#151720',
      pants: '#232632', pantsSh: '#13151d',
      shoe: 'sneaker', shoeMain: '#2d3140', sole: '#e2e8f0',
      towel: '#ec4899',
    },
    jose: {
      scale: 1.00, build: 'athletic',
      skin: '#dfad84', skinSh: '#b77f56',
      top: 'vest', topMain: '#232530', topSh: '#12141c', inner: '#f4f6fa', lapelHi: '#383c4c',
      sleeve: 'rolled', sleeveMain: '#f4f6fa', sleeveSh: '#cbd5e1',
      pants: '#21232e', pantsSh: '#12131b',
      shoe: 'dress', shoeMain: '#1b1b22', sole: '#363642',
      chain: '#facc15', belt: '#1d1d22', buckle: '#facc15',
    },
    jose_almacen: {
      scale: 1.00, build: 'athletic',
      skin: '#e7b999', skinSh: '#be8b68',
      top: 'tee', topMain: '#262936', topSh: '#151720',
      sleeve: 'short', sleeveMain: '#262936', sleeveSh: '#151720',
      pants: '#222430', pantsSh: '#12131b',
      shoe: 'sneaker', shoeMain: '#f1f5f9', sole: '#cbd5e1',
      chain: '#e2e8f0', tattoo: true,
    },
    andrea: {
      scale: 0.99, build: 'athletic',
      skin: '#e4b393', skinSh: '#ba8361',
      top: 'suit3', topMain: '#3b3f4f', topSh: '#222530', inner: '#f1f5f9', tie: '#14151d', lapelHi: '#53586e',
      sleeve: 'long', sleeveMain: '#3b3f4f', sleeveSh: '#222530',
      pants: '#2f3240', pantsSh: '#1a1c26',
      shoe: 'dress', shoeMain: '#1c1c23', sole: '#383844',
      belt: '#241e1b', buckle: '#e2e8f0',
    },
    nick: {
      scale: 1.00, build: 'athletic',
      skin: '#e8bc9f', skinSh: '#c08c6b',
      top: 'vest', topMain: '#242632', topSh: '#12141c', inner: '#f8fafc', tie: '#14151c', lapelHi: '#393d4f',
      sleeve: 'rolled', sleeveMain: '#f8fafc', sleeveSh: '#cbd5e1',
      pants: '#20222d', pantsSh: '#11121a',
      shoe: 'dress', shoeMain: '#1c1c22', sole: '#363642',
      mic: true, belt: '#1d1d22', buckle: '#e2e8f0',
    },
    vanessa: {
      scale: 0.99, build: 'female',
      skin: '#ecc5ad', skinSh: '#c59578',
      top: 'dg_blazer', topMain: '#221e28', topSh: '#110f16', inner: '#f8fafc', lapelHi: '#3b3446',
      sleeve: 'long', sleeveMain: '#221e28', sleeveSh: '#110f16',
      pants: '#1d1a24', pantsSh: '#0e0c14',
      shoe: 'heel', shoeMain: '#1f1c26', sole: '#eab308',
      belt: '#1b1820', buckle: '#facc15', goldTrim: '#facc15',
    },
    matt: {
      scale: 1.02, build: 'stocky',
      skin: '#e8b998', skinSh: '#be8966',
      top: 'tee', topMain: '#262936', topSh: '#141620',
      sleeve: 'short', sleeveMain: '#262936', sleeveSh: '#141620',
      pants: '#32425c', pantsSh: '#1d2738',
      shoe: 'sneaker', shoeMain: '#f1f5f9', sole: '#94a3b8',
      headphones: true, chain: '#e2e8f0',
    },
    davide: {
      scale: 1.00, build: 'athletic',
      skin: '#e3b494', skinSh: '#ba8665',
      top: 'tee', topMain: '#252834', topSh: '#141620',
      sleeve: 'short', sleeveMain: '#252834', sleeveSh: '#141620',
      pants: '#c7b490', pantsSh: '#9a8764',
      shoe: 'boot_tall', shoeMain: '#6b4226', sole: '#341f12',
      belt: '#52321d', buckle: '#facc15',
    },
    blas: {
      scale: 1.00, build: 'athletic',
      skin: '#ebc0a4', skinSh: '#c39172',
      top: 'oxford', topMain: '#93c5ec', topSh: '#6196bf', inner: '#f8fafc',
      sleeve: 'rolled', sleeveMain: '#93c5ec', sleeveSh: '#6196bf',
      pants: '#d0bc98', pantsSh: '#a38f6b',
      shoe: 'loafer', shoeMain: '#6e4228', sole: '#331e12',
      sweater: '#1e3256', belt: '#5c361e', buckle: '#eab308',
    },
  };

  // Heroic 2D arcade fighter proportions (broad chest, athletic thighs/calves, solid forearms!)
  function getBuildDims(build) {
    if (build === 'female') {
      return {
        hipW: 34, waistW: 25, shW: 40, neckW: 13,
        thighL: 58, shinL: 58, thighW: 15.5, kneeW: 10.5, calfW: 10.8, ankleW: 6.8,
        spineL: 34, chestL: 42, neckL: 11,
        uArmL: 42, fArmL: 40, uArmW: 9.2, elbowW: 7.5, wristW: 5.8, fistR: 8.8,
        footL: 28, footH: 11,
      };
    }
    if (build === 'stocky') {
      return {
        hipW: 44, waistW: 46, shW: 62, neckW: 18,
        thighL: 56, shinL: 56, thighW: 21, kneeW: 14.5, calfW: 15, ankleW: 9.5,
        spineL: 36, chestL: 44, neckL: 9,
        uArmL: 45, fArmL: 42, uArmW: 15.5, elbowW: 12.2, wristW: 9.5, fistR: 13,
        footL: 34, footH: 12.5,
      };
    }
    if (build === 'broad') {
      return {
        hipW: 42, waistW: 40, shW: 60, neckW: 17.5,
        thighL: 58, shinL: 57, thighW: 20, kneeW: 13.8, calfW: 14.2, ankleW: 8.8,
        spineL: 36, chestL: 44, neckL: 10,
        uArmL: 46, fArmL: 43, uArmW: 14.8, elbowW: 11.5, wristW: 9.0, fistR: 12.5,
        footL: 34, footH: 12.5,
      };
    }
    if (build === 'slim') {
      return {
        hipW: 36, waistW: 32, shW: 50, neckW: 14.5,
        thighL: 58, shinL: 58, thighW: 16.5, kneeW: 11.8, calfW: 12.2, ankleW: 7.8,
        spineL: 35, chestL: 42, neckL: 10,
        uArmL: 44, fArmL: 41, uArmW: 11.8, elbowW: 9.2, wristW: 7.4, fistR: 10.6,
        footL: 31, footH: 11.5,
      };
    }
    // Athletic default
    return {
      hipW: 40, waistW: 36, shW: 56, neckW: 16,
      thighL: 58, shinL: 58, thighW: 18.8, kneeW: 13.0, calfW: 13.6, ankleW: 8.4,
      spineL: 36, chestL: 43, neckL: 10,
      uArmL: 45, fArmL: 42, uArmW: 13.2, elbowW: 10.4, wristW: 8.2, fistR: 11.6,
      footL: 32, footH: 12,
    };
  }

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

  // Wide, powerful arcade fighting guard!
  const GUARD = {
    hipX: 0, hipY: -116,
    torsoAng: 0.12, headAng: -0.05, hipTurn: 0.36,
    fFootX: 38, fFootY: -12, fFootAng: 0, fKneeBend: -1,
    bFootX: -36, bFootY: -12, bFootAng: 0, bKneeBend: -1,
    fHandX: 34, fHandY: -170, fElbowBend: 1,
    bHandX: 58, bHandY: -164, bElbowBend: 1,
  };

  // True articulated crouch (deep knee bend, full-size torso/head!)
  const CROUCH = {
    hipX: 4, hipY: -72,
    torsoAng: 0.24, headAng: -0.10, hipTurn: 0.42,
    fFootX: 38, fFootY: -12, fFootAng: 0, fKneeBend: -1,
    bFootX: -34, bFootY: -12, bFootAng: 0, bKneeBend: -1,
    fHandX: 36, fHandY: -126, fElbowBend: 1,
    bHandX: 54, bHandY: -120, bElbowBend: 1,
  };

  const CROUCH_BLOCK = {
    ...CROUCH,
    hipX: -2, hipY: -68,
    torsoAng: 0.18, headAng: 0.08,
    fHandX: 46, fHandY: -124, fElbowBend: 1,
    bHandX: 52, bHandY: -94, bElbowBend: 1,
  };

  const HIGH_BLOCK = {
    hipX: -6, hipY: -114,
    torsoAng: -0.06, headAng: 0.08, hipTurn: 0.28,
    fFootX: 32, fFootY: -12, fFootAng: 0, fKneeBend: -1,
    bFootX: -38, bFootY: -12, bFootAng: 0, bKneeBend: -1,
    fHandX: 38, fHandY: -194, fElbowBend: 1,
    bHandX: 46, bHandY: -182, bElbowBend: 1,
  };

  // 5-PHASE ARTICULATED ATTACK TIMELINES
  const TL_KICK_HIGH = [
    { t: 0.00, p: GUARD },
    { t: 0.18, ease: 'inOut', p: {
      hipX: -8, hipY: -119, torsoAng: 0.02, headAng: 0.02, hipTurn: -0.12,
      fFootX: 28, fFootY: -118, fFootAng: 0.55, fKneeBend: -1,
      bFootX: -14, bFootY: -12, bFootAng: -0.06, bKneeBend: -1,
      fHandX: 16, fHandY: -176, fElbowBend: 1,
      bHandX: 48, bHandY: -186, bElbowBend: 1,
    }},
    { t: 0.30, ease: 'out', p: {
      hipX: -6, hipY: -121, torsoAng: -0.34, headAng: 0.12, hipTurn: -0.58,
      fFootX: 76, fFootY: -180, fFootAng: -0.45, fKneeBend: -1,
      bFootX: -16, bFootY: -12, bFootAng: -0.14, bKneeBend: -1,
      fHandX: -24, fHandY: -168, fElbowBend: 1,
      bHandX: 34, bHandY: -190, bElbowBend: 1,
    }},
    { t: 0.44, ease: 'out', p: {
      hipX: -2, hipY: -121, torsoAng: -0.46, headAng: 0.16, hipTurn: -0.68,
      fFootX: 102, fFootY: -206, fFootAng: -0.72, fKneeBend: -1,
      bFootX: -18, bFootY: -12, bFootAng: -0.18, bKneeBend: -1,
      fHandX: -54, fHandY: -152, fElbowBend: -1,
      bHandX: 38, bHandY: -178, bElbowBend: 1,
    }},
    { t: 0.62, ease: 'lin', p: {
      hipX: -2, hipY: -121, torsoAng: -0.44, headAng: 0.14, hipTurn: -0.66,
      fFootX: 100, fFootY: -204, fFootAng: -0.70, fKneeBend: -1,
      bFootX: -18, bFootY: -12, bFootAng: -0.18, bKneeBend: -1,
      fHandX: -52, fHandY: -154, fElbowBend: -1,
      bHandX: 40, bHandY: -176, bElbowBend: 1,
    }},
    { t: 0.80, ease: 'inOut', p: {
      hipX: -6, hipY: -118, torsoAng: -0.08, headAng: 0.04, hipTurn: -0.08,
      fFootX: 34, fFootY: -102, fFootAng: 0.4, fKneeBend: -1,
      bFootX: -20, bFootY: -12, bFootAng: -0.04, bKneeBend: -1,
      fHandX: 18, fHandY: -170, fElbowBend: 1,
      bHandX: 48, bHandY: -174, bElbowBend: 1,
    }},
    { t: 1.00, ease: 'inOut', p: GUARD },
  ];

  const TL_KICK_MID = [
    { t: 0.00, p: GUARD },
    { t: 0.18, ease: 'inOut', p: {
      hipX: -6, hipY: -118, torsoAng: 0.04, headAng: 0.02, hipTurn: 0.1,
      fFootX: 28, fFootY: -88, fFootAng: 0.45, fKneeBend: -1,
      bFootX: -22, bFootY: -12, bFootAng: -0.04, bKneeBend: -1,
      fHandX: 20, fHandY: -172, fElbowBend: 1,
      bHandX: 48, bHandY: -170, bElbowBend: 1,
    }},
    { t: 0.36, ease: 'out', p: {
      hipX: 4, hipY: -119, torsoAng: -0.24, headAng: 0.08, hipTurn: -0.28,
      fFootX: 120, fFootY: -116, fFootAng: -0.20, fKneeBend: -1,
      bFootX: -22, bFootY: -12, bFootAng: -0.12, bKneeBend: -1,
      fHandX: -24, fHandY: -162, fElbowBend: 1,
      bHandX: 40, bHandY: -178, bElbowBend: 1,
    }},
    { t: 0.58, ease: 'lin', p: {
      hipX: 5, hipY: -119, torsoAng: -0.22, headAng: 0.06, hipTurn: -0.25,
      fFootX: 118, fFootY: -116, fFootAng: -0.18, fKneeBend: -1,
      bFootX: -22, bFootY: -12, bFootAng: -0.10, bKneeBend: -1,
      fHandX: -22, fHandY: -164, fElbowBend: 1,
      bHandX: 42, bHandY: -176, bElbowBend: 1,
    }},
    { t: 0.78, ease: 'inOut', p: {
      hipX: -2, hipY: -118, torsoAng: -0.02, headAng: 0.02, hipTurn: 0.1,
      fFootX: 34, fFootY: -78, fFootAng: 0.35, fKneeBend: -1,
      bFootX: -26, bFootY: -12, bFootAng: 0, bKneeBend: -1,
      fHandX: 26, fHandY: -170, fElbowBend: 1,
      bHandX: 50, bHandY: -168, bElbowBend: 1,
    }},
    { t: 1.00, ease: 'inOut', p: GUARD },
  ];

  const TL_KICK_LOW = [
    { t: 0.00, p: GUARD },
    { t: 0.20, ease: 'inOut', p: {
      hipX: -10, hipY: -62, torsoAng: 0.26, headAng: -0.10, hipTurn: 0.2,
      fFootX: 14, fFootY: -16, fFootAng: 0.15, fKneeBend: -1,
      bFootX: -28, bFootY: -12, bFootAng: -0.10, bKneeBend: -1,
      fHandX: 28, fHandY: -114, fElbowBend: 1,
      bHandX: -28, bHandY: -24, bElbowBend: 1,
    }},
    { t: 0.36, ease: 'out', p: {
      hipX: -12, hipY: -46, torsoAng: -0.18, headAng: 0.22, hipTurn: -0.46,
      fFootX: 106, fFootY: -16, fFootAng: -0.04, fKneeBend: -1,
      bFootX: -34, bFootY: -12, bFootAng: -0.22, bKneeBend: -1,
      fHandX: 44, fHandY: -108, fElbowBend: 1,
      bHandX: -48, bHandY: -14, bElbowBend: -1,
    }},
    { t: 0.60, ease: 'lin', p: {
      hipX: -10, hipY: -46, torsoAng: -0.16, headAng: 0.20, hipTurn: -0.44,
      fFootX: 106, fFootY: -15, fFootAng: -0.04, fKneeBend: -1,
      bFootX: -34, bFootY: -12, bFootAng: -0.22, bKneeBend: -1,
      fHandX: 42, fHandY: -110, fElbowBend: 1,
      bHandX: -46, bHandY: -14, bElbowBend: -1,
    }},
    { t: 0.80, ease: 'inOut', p: {
      hipX: -4, hipY: -78, torsoAng: 0.16, headAng: -0.04, hipTurn: 0.1,
      fFootX: 34, fFootY: -12, fFootAng: 0, fKneeBend: -1,
      bFootX: -30, bFootY: -12, bFootAng: 0, bKneeBend: -1,
      fHandX: 32, fHandY: -136, fElbowBend: 1,
      bHandX: 48, bHandY: -130, bElbowBend: 1,
    }},
    { t: 1.00, ease: 'inOut', p: GUARD },
  ];

  const TL_PUNCH_HIGH = [
    { t: 0.00, p: GUARD },
    { t: 0.20, ease: 'inOut', p: {
      hipX: -8, hipY: -102, torsoAng: 0.24, headAng: -0.10, hipTurn: 0.72,
      fFootX: 36, fFootY: -12, fFootAng: 0, fKneeBend: -1,
      bFootX: -38, bFootY: -12, bFootAng: 0, bKneeBend: -1,
      fHandX: -14, fHandY: -132, fElbowBend: 1,
      bHandX: 38, bHandY: -170, bElbowBend: 1,
    }},
    { t: 0.40, ease: 'out', p: {
      hipX: 10, hipY: -120, torsoAng: 0.10, headAng: -0.02, hipTurn: -0.72,
      fFootX: 42, fFootY: -12, fFootAng: 0, fKneeBend: -1,
      bFootX: -38, bFootY: -12, bFootAng: -0.08, bKneeBend: -1,
      fHandX: 90, fHandY: -222, fElbowBend: 1,
      bHandX: 26, bHandY: -176, bElbowBend: 1,
    }},
    { t: 0.62, ease: 'lin', p: {
      hipX: 10, hipY: -120, torsoAng: 0.11, headAng: -0.02, hipTurn: -0.68,
      fFootX: 42, fFootY: -12, fFootAng: 0, fKneeBend: -1,
      bFootX: -38, bFootY: -12, bFootAng: -0.08, bKneeBend: -1,
      fHandX: 88, fHandY: -220, fElbowBend: 1,
      bHandX: 28, bHandY: -174, bElbowBend: 1,
    }},
    { t: 0.82, ease: 'inOut', p: {
      hipX: 4, hipY: -117, torsoAng: 0.12, headAng: -0.03, hipTurn: -0.1,
      fFootX: 38, fFootY: -12, fFootAng: 0, fKneeBend: -1,
      bFootX: -36, bFootY: -12, bFootAng: 0, bKneeBend: -1,
      fHandX: 46, fHandY: -182, fElbowBend: 1,
      bHandX: 50, bHandY: -168, bElbowBend: 1,
    }},
    { t: 1.00, ease: 'inOut', p: GUARD },
  ];

  const TL_PUNCH_MID = [
    { t: 0.00, p: GUARD },
    { t: 0.18, ease: 'inOut', p: {
      hipX: -8, hipY: -116, torsoAng: -0.04, headAng: 0.02, hipTurn: 0.68,
      fFootX: 36, fFootY: -12, fFootAng: 0, fKneeBend: -1,
      bFootX: -36, bFootY: -12, bFootAng: 0, bKneeBend: -1,
      fHandX: -20, fHandY: -164, fElbowBend: 1,
      bHandX: 42, bHandY: -174, bElbowBend: 1,
    }},
    { t: 0.38, ease: 'out', p: {
      hipX: 12, hipY: -115, torsoAng: 0.24, headAng: -0.10, hipTurn: -0.78,
      fFootX: 44, fFootY: -12, fFootAng: 0, fKneeBend: -1,
      bFootX: -40, bFootY: -12, bFootAng: -0.1, bKneeBend: -1,
      fHandX: 112, fHandY: -168, fElbowBend: 1,
      bHandX: 24, bHandY: -174, bElbowBend: 1,
    }},
    { t: 0.60, ease: 'lin', p: {
      hipX: 12, hipY: -115, torsoAng: 0.22, headAng: -0.09, hipTurn: -0.74,
      fFootX: 44, fFootY: -12, fFootAng: 0, fKneeBend: -1,
      bFootX: -40, bFootY: -12, bFootAng: -0.1, bKneeBend: -1,
      fHandX: 110, fHandY: -168, fElbowBend: 1,
      bHandX: 26, bHandY: -172, bElbowBend: 1,
    }},
    { t: 0.80, ease: 'inOut', p: {
      hipX: 4, hipY: -116, torsoAng: 0.14, headAng: -0.04, hipTurn: -0.1,
      fFootX: 38, fFootY: -12, fFootAng: 0, fKneeBend: -1,
      bFootX: -36, bFootY: -12, bFootAng: 0, bKneeBend: -1,
      fHandX: 50, fHandY: -170, fElbowBend: 1,
      bHandX: 52, bHandY: -166, bElbowBend: 1,
    }},
    { t: 1.00, ease: 'inOut', p: GUARD },
  ];

  const TL_PUNCH_LOW = [
    { t: 0.00, p: CROUCH },
    { t: 0.18, ease: 'inOut', p: {
      hipX: -2, hipY: -72, torsoAng: 0.24, headAng: -0.10, hipTurn: 0.65,
      fFootX: 38, fFootY: -12, fFootAng: 0, fKneeBend: -1,
      bFootX: -36, bFootY: -12, bFootAng: 0, bKneeBend: -1,
      fHandX: -16, fHandY: -116, fElbowBend: 1,
      bHandX: 38, bHandY: -126, bElbowBend: 1,
    }},
    { t: 0.40, ease: 'out', p: {
      hipX: 16, hipY: -70, torsoAng: 0.36, headAng: -0.14, hipTurn: -0.74,
      fFootX: 46, fFootY: -12, fFootAng: 0, fKneeBend: -1,
      bFootX: -38, bFootY: -12, bFootAng: -0.1, bKneeBend: -1,
      fHandX: 108, fHandY: -104, fElbowBend: 1,
      bHandX: 30, bHandY: -126, bElbowBend: 1,
    }},
    { t: 0.62, ease: 'lin', p: {
      hipX: 15, hipY: -70, torsoAng: 0.34, headAng: -0.13, hipTurn: -0.70,
      fFootX: 46, fFootY: -12, fFootAng: 0, fKneeBend: -1,
      bFootX: -38, bFootY: -12, bFootAng: -0.1, bKneeBend: -1,
      fHandX: 106, fHandY: -104, fElbowBend: 1,
      bHandX: 32, bHandY: -126, bElbowBend: 1,
    }},
    { t: 1.00, ease: 'inOut', p: CROUCH },
  ];

  const TL_SPECIAL = [
    { t: 0.00, p: GUARD },
    { t: 0.20, ease: 'inOut', p: {
      hipX: -10, hipY: -114, torsoAng: -0.14, headAng: 0.08, hipTurn: 0.68,
      fFootX: 36, fFootY: -12, fFootAng: 0, fKneeBend: -1,
      bFootX: -38, bFootY: -12, bFootAng: -0.08, bKneeBend: -1,
      fHandX: -24, fHandY: -186, fElbowBend: 1,
      bHandX: 36, bHandY: -196, bElbowBend: 1,
    }},
    { t: 0.42, ease: 'out', p: {
      hipX: 14, hipY: -112, torsoAng: 0.26, headAng: -0.10, hipTurn: -0.68,
      fFootX: 46, fFootY: -12, fFootAng: 0, fKneeBend: -1,
      bFootX: -40, bFootY: -12, bFootAng: -0.12, bKneeBend: -1,
      fHandX: 102, fHandY: -182, fElbowBend: 1,
      bHandX: -16, bHandY: -158, bElbowBend: -1,
    }},
    { t: 0.72, ease: 'lin', p: {
      hipX: 12, hipY: -113, torsoAng: 0.22, headAng: -0.08, hipTurn: -0.58,
      fFootX: 44, fFootY: -12, fFootAng: 0, fKneeBend: -1,
      bFootX: -38, bFootY: -12, bFootAng: -0.1, bKneeBend: -1,
      fHandX: 96, fHandY: -180, fElbowBend: 1,
      bHandX: -12, bHandY: -160, bElbowBend: -1,
    }},
    { t: 1.00, ease: 'inOut', p: GUARD },
  ];

  const SERGIO_HEADBUTT = {
    hipX: 16, hipY: -110, torsoAng: 0.42, headAng: 0.14, hipTurn: 0.1,
    fFootX: 44, fFootY: -12, fFootAng: 0, fKneeBend: -1,
    bFootX: -42, bFootY: -12, bFootAng: -0.14, bKneeBend: -1,
    fHandX: -24, fHandY: -144, fElbowBend: 1,
    bHandX: -14, bHandY: -156, bElbowBend: 1,
  };

  function computePose(f) {
    const t = f.animTime || 0;
    const st = f.state;
    const m = f.move;

    if (st === 'idle') {
      const b = Math.sin(t * 4.8);
      const bob = b * 3.5;
      return {
        ...GUARD,
        hipY: GUARD.hipY + bob,
        torsoAng: GUARD.torsoAng + b * 0.025,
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
        hipX: 0, hipY: -116 + Math.abs(s1) * -4,
        torsoAng: dir > 0 ? 0.16 : -0.04,
        headAng: dir > 0 ? -0.06 : 0.02,
        hipTurn: s1 * 0.25,
        fFootX: s1 * 46, fFootY: -12 - fLift, fFootAng: fLift > 4 ? -0.22 : 0, fKneeBend: -1,
        bFootX: s2 * 46, bFootY: -12 - bLift, bFootAng: bLift > 4 ? -0.22 : 0, bKneeBend: -1,
        fHandX: 36 - s1 * 18, fHandY: -168 + s1 * 4, fElbowBend: 1,
        bHandX: 52 - s2 * 18, bHandY: -162 + s2 * 4, bElbowBend: 1,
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
        hipY: lerp(-116, -86, bend),
        torsoAng: lerp(0.12, 0.26, bend),
        fHandY: lerp(-170, -148, bend),
        bHandY: lerp(-164, -144, bend),
      };
    }

    if (st === 'jump') {
      const rising = (f.vy || 0) < 40;
      if (rising) {
        return {
          hipX: 0, hipY: -122, torsoAng: 0.14, headAng: -0.06, hipTurn: 0.25,
          fFootX: 36, fFootY: -54, fFootAng: 0.45, fKneeBend: -1,
          bFootX: -30, bFootY: -26, bFootAng: 0.35, bKneeBend: -1,
          fHandX: 30, fHandY: -194, fElbowBend: 1,
          bHandX: 50, bHandY: -186, bElbowBend: 1,
        };
      }
      return {
        hipX: 0, hipY: -120, torsoAng: -0.06, headAng: 0.08, hipTurn: 0.2,
        fFootX: 32, fFootY: -18, fFootAng: -0.15, fKneeBend: -1,
        bFootX: -34, bFootY: -36, bFootAng: 0.25, bKneeBend: -1,
        fHandX: 22, fHandY: -188, fElbowBend: 1,
        bHandX: 54, bHandY: -178, bElbowBend: 1,
      };
    }

    if (st === 'hit') {
      const k = clamp((f.stateTimer || 0) / 0.22, 0, 1);
      return {
        hipX: -12 * k, hipY: -116, torsoAng: -0.32 * k - 0.06, headAng: -0.26 * k, hipTurn: -0.3,
        fFootX: 30, fFootY: -12, fFootAng: 0, fKneeBend: -1,
        bFootX: -38, bFootY: -12, bFootAng: -0.08, bKneeBend: -1,
        fHandX: 8, fHandY: -160, fElbowBend: 1,
        bHandX: -14, bHandY: -172, bElbowBend: 1,
      };
    }

    if (st === 'knock') {
      if ((f.y || 612) < 606) {
        return {
          hipX: -10, hipY: -96, torsoAng: -0.92, headAng: -0.26, hipTurn: -0.2,
          fFootX: 60, fFootY: -86, fFootAng: -0.45, fKneeBend: -1,
          bFootX: 34, bFootY: -44, bFootAng: 0.35, bKneeBend: -1,
          fHandX: -22, fHandY: -190, fElbowBend: 1,
          bHandX: -54, bHandY: -158, bElbowBend: -1,
        };
      }
      // Flat on the floor — ALL limbs cleanly above ground line y=0!
      return {
        hipX: -10, hipY: -18, torsoAng: -1.52, headAng: 0.16, hipTurn: 0.12,
        fFootX: 78, fFootY: -12, fFootAng: -0.9, fKneeBend: -1,
        bFootX: 98, bFootY: -12, bFootAng: -1.1, bKneeBend: -1,
        fHandX: -46, fHandY: -34, fElbowBend: 1,
        bHandX: -112, bHandY: -30, bElbowBend: 1,
      };
    }

    if (st === 'getup') {
      const p = clamp(1 - (f.getupTimer || 0) / 0.28, 0, 1);
      const lying = {
        hipX: -10, hipY: -18, torsoAng: -1.52, headAng: 0.16, hipTurn: 0.12,
        fFootX: 78, fFootY: -12, fFootAng: -0.9, fKneeBend: -1,
        bFootX: 98, bFootY: -12, bFootAng: -1.1, bKneeBend: -1,
        fHandX: -46, fHandY: -34, fElbowBend: 1,
        bHandX: -112, bHandY: -30, bElbowBend: 1,
      };
      const push = {
        hipX: -6, hipY: -56, torsoAng: 0.42, headAng: -0.18, hipTurn: 0.2,
        fFootX: 34, fFootY: -12, fFootAng: 0, fKneeBend: -1,
        bFootX: -36, bFootY: -12, bFootAng: -0.1, bKneeBend: -1,
        fHandX: 38, fHandY: -14, fElbowBend: 1,
        bHandX: -24, bHandY: -18, bElbowBend: -1,
      };
      if (p < 0.5) return lerpPose(lying, push, easeInOut(p * 2));
      return lerpPose(push, GUARD, easeOut((p - 0.5) * 2));
    }

    if (st === 'victory') {
      const v = Math.abs(Math.sin(t * 5.6));
      return {
        hipX: 0, hipY: -116 - v * 12, torsoAng: -0.06, headAng: -0.04, hipTurn: 0.25,
        fFootX: 36, fFootY: -12 - v * 6, fFootAng: 0, fKneeBend: -1,
        bFootX: -34, bFootY: -12 - v * 6, bFootAng: 0, bKneeBend: -1,
        fHandX: 44, fHandY: -248 - v * 10, fElbowBend: 1,
        bHandX: -34, bHandY: -214 - v * 6, bElbowBend: -1,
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

  function solveSkeleton(f) {
    const id = f.def.id;
    const prof = RIG_PROFILES[id] || RIG_PROFILES.enrico;
    const d = getBuildDims(prof.build);
    const sc = prof.scale;
    const pose = applySignaturePoseAdjust(f, computePose(f));

    const hipX = pose.hipX * sc;
    const hipY = pose.hipY * sc;
    const spineL = d.spineL * sc;
    const chestL = d.chestL * sc;
    const neckL = d.neckL * sc;
    const sinT = Math.sin(pose.torsoAng);
    const cosT = Math.cos(pose.torsoAng);

    const midX = hipX + sinT * spineL;
    const midY = hipY - cosT * spineL;
    const chestX = midX + sinT * chestL;
    const chestY = midY - cosT * chestL;
    const neckX = chestX + sinT * neckL;
    const neckY = chestY - cosT * neckL;

    const shHalf = d.shW * 0.38 * sc;
    const twist = pose.hipTurn;
    const fShX = chestX - twist * shHalf;
    const fShY = chestY + 6 * sc;
    const bShX = chestX + twist * shHalf;
    const bShY = chestY + 4 * sc;

    const hipHalf = d.hipW * 0.28 * sc;
    const fHipX = hipX - twist * hipHalf;
    const fHipY = hipY + 3 * sc;
    const bHipX = hipX + twist * hipHalf;
    const bHipY = hipY + 1 * sc;

    const fLeg = solveIK(fHipX, fHipY, pose.fFootX * sc, pose.fFootY * sc, d.thighL * sc, d.shinL * sc, pose.fKneeBend);
    const bLeg = solveIK(bHipX, bHipY, pose.bFootX * sc, pose.bFootY * sc, d.thighL * sc, d.shinL * sc, pose.bKneeBend);
    const fArm = solveIK(fShX, fShY, pose.fHandX * sc, pose.fHandY * sc, d.uArmL * sc, d.fArmL * sc, pose.fElbowBend);
    const bArm = solveIK(bShX, bShY, pose.bHandX * sc, pose.bHandY * sc, d.uArmL * sc, d.fArmL * sc, pose.bElbowBend);

    return {
      prof, d, sc, pose,
      hip: { x: hipX, y: hipY }, mid: { x: midX, y: midY }, chest: { x: chestX, y: chestY }, neck: { x: neckX, y: neckY },
      fHip: { x: fHipX, y: fHipY }, bHip: { x: bHipX, y: bHipY },
      fSh: { x: fShX, y: fShY }, bSh: { x: bShX, y: bShY },
      fLeg, bLeg, fArm, bArm,
    };
  }

  // Path2D muscle-tapered capsule: ZERO stray lines from clip/restore!
  function buildCapsulePath(x0, y0, x1, y1, r0, r1) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const ang = Math.atan2(dy, dx);
    const p = new Path2D();
    p.moveTo(x0 + nx * r0, y0 + ny * r0);
    p.lineTo(x1 + nx * r1, y1 + ny * r1);
    p.arc(x1, y1, r1, ang + Math.PI * 0.5, ang - Math.PI * 0.5, true);
    p.lineTo(x0 - nx * r0, y0 - ny * r0);
    p.arc(x0, y0, r0, ang - Math.PI * 0.5, ang + Math.PI * 0.5, true);
    p.closePath();
    return { path: p, nx, ny, ang };
  }

  function drawTaperedLimb(ctx, x0, y0, x1, y1, r0, r1, fill, shade, isFar, extras) {
    const { path, nx, ny } = buildCapsulePath(x0, y0, x1, y1, r0, r1);
    ctx.save();
    ctx.fillStyle = isFar ? shade : fill;
    ctx.fill(path);

    if (!isFar) {
      ctx.save();
      ctx.clip(path);
      // Clean 2-tone cel shade on underside/back half
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.moveTo(x0 - nx * 1, y0 - ny * 1);
      ctx.lineTo(x1 - nx * 1, y1 - ny * 1);
      ctx.lineTo(x1 - nx * (r1 + 8), y1 - ny * (r1 + 8));
      ctx.lineTo(x0 - nx * (r0 + 8), y0 - ny * (r0 + 8));
      ctx.closePath();
      ctx.fill();

      // Subtle rim specular on front/top muscle edge
      ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
      ctx.beginPath();
      ctx.moveTo(x0 + nx * (r0 * 0.35), y0 + ny * (r0 * 0.35));
      ctx.lineTo(x1 + nx * (r1 * 0.35), y1 + ny * (r1 * 0.35));
      ctx.lineTo(x1 + nx * (r1 + 4), y1 + ny * (r1 + 4));
      ctx.lineTo(x0 + nx * (r0 + 4), y0 + ny * (r0 + 4));
      ctx.closePath();
      ctx.fill();

      // Subtle organic forearm tattoo sleeve shading (NO zebra bars!)
      if (extras && extras.tattoo) {
        ctx.strokeStyle = 'rgba(18, 28, 42, 0.38)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(lerp(x0, x1, 0.18) + nx * r0 * 0.3, lerp(y0, y1, 0.18) + ny * r0 * 0.3);
        ctx.quadraticCurveTo(lerp(x0, x1, 0.45) - nx * r0 * 0.4, lerp(y0, y1, 0.45) - ny * r0 * 0.4, lerp(x0, x1, 0.72) + nx * r1 * 0.25, lerp(y0, y1, 0.72) + ny * r1 * 0.25);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.0;
    ctx.lineJoin = 'round';
    ctx.stroke(path);
    ctx.restore();
  }

  function drawFoot(ctx, ankleX, ankleY, footAng, prof, d, sc, isFar) {
    ctx.save();
    ctx.translate(ankleX, ankleY);
    ctx.rotate(footAng);
    const L = d.footL * sc;
    const H = d.footH * sc;
    const main = isFar ? '#14141d' : prof.shoeMain;

    ctx.lineWidth = 2.8;
    ctx.strokeStyle = OUTLINE;
    ctx.lineJoin = 'round';

    if (prof.shoe === 'heel') {
      ctx.fillStyle = main;
      ctx.beginPath();
      ctx.moveTo(-9 * sc, -4 * sc);
      ctx.lineTo(6 * sc, -4 * sc);
      ctx.lineTo(L * 0.88, 5 * sc);
      ctx.lineTo(L * 0.75, H);
      ctx.lineTo(0, H * 0.65);
      ctx.lineTo(-4 * sc, H);
      ctx.lineTo(-9 * sc, H);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (prof.shoe === 'vans' || prof.shoe === 'sneaker') {
      ctx.fillStyle = main;
      ctx.beginPath();
      ctx.roundRect(-10 * sc, -4 * sc, L + 4 * sc, H + 2 * sc, 5.5 * sc);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = prof.sole;
      ctx.fillRect(-9 * sc, H - 3.2 * sc, L + 1.5 * sc, 4 * sc);
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8;
      ctx.strokeRect(-9 * sc, H - 3.2 * sc, L + 1.5 * sc, 4 * sc);
    } else {
      ctx.fillStyle = main;
      ctx.beginPath();
      ctx.moveTo(-10 * sc, -4 * sc);
      ctx.lineTo(7 * sc, -4 * sc);
      ctx.quadraticCurveTo(L * 0.96, -1 * sc, L, H - 2 * sc);
      ctx.lineTo(L * 0.86, H);
      ctx.lineTo(-10 * sc, H);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      if (!isFar) {
        ctx.fillStyle = 'rgba(255,255,255,0.22)';
        ctx.beginPath();
        ctx.ellipse(6 * sc, 1.5 * sc, 8 * sc, 2.2 * sc, 0.15, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawFist(ctx, x, y, wristAng, prof, d, sc, isFar) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(wristAng);
    const r = d.fistR * sc;
    ctx.fillStyle = isFar ? prof.skinSh : prof.skin;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-r * 0.72, -r * 0.76, r * 1.65, r * 1.52, r * 0.55);
    ctx.fill(); ctx.stroke();
    if (!isFar) {
      ctx.strokeStyle = prof.skinSh; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(r * 0.18, -r * 0.34); ctx.lineTo(r * 0.18, r * 0.34);
      ctx.moveTo(r * 0.56, -r * 0.28); ctx.lineTo(r * 0.56, r * 0.32);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawLeg(ctx, hip, leg, footAng, prof, d, sc, isFar) {
    const isBoot = prof.shoe === 'boot_tall';
    const shinFill = isBoot ? prof.shoeMain : prof.pants;
    const shinSh = isBoot ? prof.sole : prof.pantsSh;
    drawTaperedLimb(ctx, hip.x, hip.y, leg.jx, leg.jy, d.thighW * sc, d.kneeW * sc, prof.pants, prof.pantsSh, isFar);
    drawTaperedLimb(ctx, leg.jx, leg.jy, leg.ex, leg.ey, d.calfW * sc, d.ankleW * sc, shinFill, shinSh, isFar);
    if (isBoot && !isFar) {
      ctx.save();
      ctx.translate(leg.jx, leg.jy);
      ctx.fillStyle = '#855633'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-d.calfW * sc * 0.98, -3 * sc, d.calfW * 1.96 * sc, 7.5 * sc, 3);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    drawFoot(ctx, leg.ex, leg.ey, footAng, prof, d, sc, isFar);
  }

  function drawArm(ctx, sh, arm, prof, d, sc, isFar, isNearArm) {
    const sl = prof.sleeve;
    const fIsSkin = sl === 'short' || sl === 'rolled';
    const fFill = fIsSkin ? prof.skin : prof.sleeveMain;
    const fSh = fIsSkin ? prof.skinSh : prof.sleeveSh;

    if (sl === 'short') {
      const mx = lerp(sh.x, arm.jx, 0.54);
      const my = lerp(sh.y, arm.jy, 0.54);
      drawTaperedLimb(ctx, sh.x, sh.y, mx, my, d.uArmW * sc, d.uArmW * 0.96 * sc, prof.sleeveMain, prof.sleeveSh, isFar);
      drawTaperedLimb(ctx, mx, my, arm.jx, arm.jy, d.uArmW * 0.86 * sc, d.elbowW * sc, prof.skin, prof.skinSh, isFar);
    } else {
      drawTaperedLimb(ctx, sh.x, sh.y, arm.jx, arm.jy, d.uArmW * sc, d.elbowW * sc, prof.sleeveMain, prof.sleeveSh, isFar);
    }

    drawTaperedLimb(ctx, arm.jx, arm.jy, arm.ex, arm.ey, d.elbowW * 0.98 * sc, d.wristW * sc, fFill, fSh, isFar, {
      tattoo: prof.tattoo && isNearArm && fIsSkin,
    });

    if (sl === 'rolled' && !isFar) {
      const ang = Math.atan2(arm.jy - sh.y, arm.jx - sh.x);
      ctx.save();
      ctx.translate(arm.jx, arm.jy);
      ctx.rotate(ang);
      ctx.fillStyle = prof.sleeveMain; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.roundRect(-7 * sc, -d.elbowW * 1.15 * sc, 11 * sc, d.elbowW * 2.3 * sc, 3);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    if (prof.watch && isNearArm) {
      const ang = Math.atan2(arm.ey - arm.jy, arm.ex - arm.jx);
      ctx.save();
      ctx.translate(lerp(arm.jx, arm.ex, 0.85), lerp(arm.jy, arm.ey, 0.85));
      ctx.rotate(ang);
      ctx.fillStyle = prof.watch; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.8;
      ctx.fillRect(-3.2 * sc, -d.wristW * 1.05 * sc, 6.4 * sc, d.wristW * 2.1 * sc);
      ctx.strokeRect(-3.2 * sc, -d.wristW * 1.05 * sc, 6.4 * sc, d.wristW * 2.1 * sc);
      ctx.restore();
    }
    if (prof.goldTrim && isNearArm) {
      const ang = Math.atan2(arm.ey - arm.jy, arm.ex - arm.jx);
      ctx.save();
      ctx.translate(lerp(arm.jx, arm.ex, 0.85), lerp(arm.jy, arm.ey, 0.85));
      ctx.rotate(ang);
      ctx.fillStyle = prof.goldTrim;
      ctx.fillRect(-3.2 * sc, -d.wristW * 1.1 * sc, 5.5 * sc, d.wristW * 2.2 * sc);
      ctx.restore();
    }

    drawFist(ctx, arm.ex, arm.ey, Math.atan2(arm.ey - arm.jy, arm.ex - arm.jx), prof, d, sc, isFar);
  }

  // Heroic Path2D torso with proper rounded shoulders, chest cel-shading, lapels, shirt, vest, tie, apron, towel & collar!
  function drawTorso(ctx, skel) {
    const { prof, d, sc, pose, hip, chest } = skel;
    const len = (d.spineL + d.chestL) * sc;
    const hwTop = (d.shW * 0.50 - Math.abs(pose.hipTurn) * 2.5) * sc;
    const hwMid = d.waistW * 0.52 * sc;
    const hwBot = d.hipW * 0.52 * sc;

    const tp = new Path2D();
    tp.moveTo(-hwBot, 7 * sc);
    tp.lineTo(-hwMid, -len * 0.42);
    tp.quadraticCurveTo(-hwTop * 1.06, -len * 0.90, -hwTop * 0.72, -len - 4 * sc);
    tp.lineTo(hwTop * 0.72, -len - 4 * sc);
    tp.quadraticCurveTo(hwTop * 1.06, -len * 0.90, hwMid, -len * 0.42);
    tp.lineTo(hwBot, 7 * sc);
    tp.closePath();

    ctx.save();
    ctx.translate(hip.x, hip.y);
    ctx.rotate(pose.torsoAng);

    ctx.fillStyle = prof.topMain;
    ctx.fill(tp);

    ctx.save();
    ctx.clip(tp);
    // Clean 2-tone cel shade across back half
    ctx.fillStyle = prof.topSh;
    ctx.fillRect(-hwTop - 10, -len - 10, hwTop * 0.90 + 10, len + 24);
    // Subtle chest highlight on front half
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fillRect(hwTop * 0.16, -len - 6, hwTop, len * 0.75);

    if (prof.top === 'blazer' || prof.top === 'dg_blazer' || prof.top === 'suit3') {
      // Crisp shirt V-front
      ctx.fillStyle = prof.inner;
      ctx.beginPath();
      ctx.moveTo(-10 * sc, -len - 4 * sc);
      ctx.lineTo(14 * sc, -len - 4 * sc);
      ctx.lineTo(6 * sc, -len * 0.36);
      ctx.lineTo(-2 * sc, -len * 0.36);
      ctx.closePath();
      ctx.fill();

      // Suit lapels
      ctx.fillStyle = prof.lapelHi || prof.topMain;
      ctx.beginPath();
      ctx.moveTo(-10 * sc, -len - 4 * sc); ctx.lineTo(-20 * sc, -len * 0.72); ctx.lineTo(-2 * sc, -len * 0.36); ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(14 * sc, -len - 4 * sc); ctx.lineTo(22 * sc, -len * 0.72); ctx.lineTo(6 * sc, -len * 0.36); ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-10 * sc, -len - 4 * sc); ctx.lineTo(-20 * sc, -len * 0.72); ctx.lineTo(-2 * sc, -len * 0.36);
      ctx.moveTo(14 * sc, -len - 4 * sc); ctx.lineTo(22 * sc, -len * 0.72); ctx.lineTo(6 * sc, -len * 0.36);
      ctx.stroke();

      if (prof.tie) {
        ctx.fillStyle = prof.tie;
        ctx.beginPath();
        ctx.moveTo(1 * sc, -len + 2 * sc); ctx.lineTo(8 * sc, -len + 2 * sc);
        ctx.lineTo(9 * sc, -len * 0.42); ctx.lineTo(4.5 * sc, -len * 0.33); ctx.lineTo(0, -len * 0.42);
        ctx.closePath(); ctx.fill();
      }
      if (prof.goldTrim) {
        ctx.strokeStyle = prof.goldTrim; ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-12 * sc, -len); ctx.lineTo(-1 * sc, -len * 0.36); ctx.lineTo(14 * sc, -len);
        ctx.stroke();
        ctx.fillStyle = prof.goldTrim;
        ctx.font = `900 ${Math.round(9.5 * sc)}px Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.fillText('D&G', -12 * sc, -len * 0.56);
        ctx.fillRect(-hwBot + 2 * sc, -5 * sc, hwBot * 2 - 4 * sc, 3.5 * sc);
      }
    } else if (prof.top === 'vest') {
      // Waiter vest + white/navy shirt front
      ctx.fillStyle = prof.inner;
      ctx.beginPath();
      ctx.moveTo(-10 * sc, -len - 4 * sc);
      ctx.lineTo(14 * sc, -len - 4 * sc);
      ctx.lineTo(6 * sc, -len * 0.48);
      ctx.lineTo(-1 * sc, -len * 0.48);
      ctx.closePath(); ctx.fill();
      // Vest buttons
      ctx.fillStyle = '#cbd5e1';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.arc(4 * sc, -len * 0.42 + i * 11 * sc, 2.4 * sc, 0, Math.PI * 2); ctx.fill();
      }
      if (prof.tie) {
        ctx.fillStyle = prof.tie;
        ctx.beginPath();
        ctx.moveTo(1 * sc, -len + 2 * sc); ctx.lineTo(8 * sc, -len + 2 * sc);
        ctx.lineTo(9 * sc, -len * 0.50); ctx.lineTo(4.5 * sc, -len * 0.42); ctx.lineTo(0, -len * 0.50);
        ctx.closePath(); ctx.fill();
      }
      if (prof.mic) {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(11 * sc, -len * 0.78, 5 * sc, 6 * sc);
      }
    } else if (prof.top === 'chef') {
      // Double-breasted white chef jacket + buttons + apron band
      ctx.fillStyle = '#1e293b';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(-5 * sc, -len * 0.78 + i * 11 * sc, 2.4 * sc, 0, Math.PI * 2);
        ctx.arc(10 * sc, -len * 0.78 + i * 11 * sc, 2.4 * sc, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#1c1f29';
      ctx.fillRect(-hwBot - 6, -len * 0.16, hwBot * 2 + 12, len * 0.30);
    } else if (prof.top === 'oxford') {
      // Blas oxford shirt placket + navy sweater knotted across shoulders!
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(5 * sc, -len); ctx.lineTo(5 * sc, 6 * sc); ctx.stroke();
      ctx.fillStyle = prof.sweater;
      ctx.beginPath();
      ctx.moveTo(-hwTop - 4, -len - 6);
      ctx.lineTo(hwTop + 4, -len - 6);
      ctx.lineTo(hwTop - 2, -len + 18 * sc);
      ctx.lineTo(5 * sc, -len + 30 * sc);
      ctx.lineTo(-hwTop + 4, -len + 18 * sc);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.4; ctx.stroke();
    }

    if (prof.chain) {
      ctx.strokeStyle = prof.chain; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.arc(3 * sc, -len - 1 * sc, 13 * sc, 0.25, Math.PI - 0.25); ctx.stroke();
    }

    if (prof.headphones) {
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 5.5;
      ctx.beginPath(); ctx.arc(2 * sc, -len + 1 * sc, 16 * sc, 0.15, Math.PI - 0.15); ctx.stroke();
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-13 * sc, -len + 11 * sc, 6 * sc, 8 * sc, 0.3, 0, Math.PI * 2);
      ctx.ellipse(16 * sc, -len + 11 * sc, 6 * sc, 8 * sc, -0.3, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    if (prof.belt) {
      ctx.fillStyle = prof.belt;
      ctx.fillRect(-hwBot - 4, -6 * sc, hwBot * 2 + 8, 9 * sc);
      ctx.fillStyle = prof.buckle || '#e2e8f0';
      ctx.fillRect(1 * sc, -5.5 * sc, 10 * sc, 8 * sc);
    }

    ctx.restore();

    // Exact torso silhouette outline (using Path2D tp!)
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.2;
    ctx.lineJoin = 'round';
    ctx.stroke(tp);

    // Waist towel (pink for Driss, white for Mark)
    if (prof.towel) {
      ctx.fillStyle = prof.towel; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(hwBot * 0.10, 3 * sc);
      ctx.lineTo(hwBot * 0.88, 3 * sc);
      ctx.lineTo(hwBot * 1.02, 40 * sc);
      ctx.lineTo(hwBot * 0.02, 34 * sc);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (prof.apron) {
      ctx.fillStyle = '#1c1f29'; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(-hwBot * 0.94, 0);
      ctx.lineTo(hwBot * 0.94, 0);
      ctx.lineTo(hwBot * 1.06, 44 * sc);
      ctx.lineTo(-hwBot * 1.00, 44 * sc);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    ctx.restore();

    // Thick shaded neck bridge seamlessly joining head to collar!
    ctx.save();
    ctx.fillStyle = prof.skin;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.6;
    const nAng = Math.atan2(skel.neck.y - chest.y, skel.neck.x - chest.x);
    ctx.translate(chest.x, chest.y);
    ctx.rotate(nAng + Math.PI * 0.5);
    ctx.beginPath();
    ctx.roundRect(-d.neckW * 0.52 * sc, -d.neckL * 1.45 * sc, d.neckW * 1.04 * sc, d.neckL * 1.9 * sc, 5);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function drawHead(ctx, f, skel) {
    const id = f.def.id;
    const hm = HEAD_META[id] || HEAD_META.enrico;
    const headImg = id === 'sergio' && f.headScale > 1.04 && sergioHeadImg.complete && sergioHeadImg.naturalWidth > 0
      ? sergioHeadImg
      : rigHeadImgs[id];
    const headScale = id === 'sergio' ? Math.max(1, f.headScale || 1) : 1;
    const { neck, pose, sc } = skel;

    ctx.save();
    ctx.translate(neck.x, neck.y + 4 * sc);
    ctx.rotate(pose.torsoAng * 0.52 + pose.headAng);

    if (headImg && headImg.complete && headImg.naturalWidth > 0) {
      const s = hm.scale * sc * headScale;
      const hw = headImg.naturalWidth * s;
      const hh = headImg.naturalHeight * s;
      if (id === 'sergio' && headScale > 1.08 && !window.__MB_NOVFX__) {
        ctx.save();
        ctx.shadowColor = headScale > 2.4 ? '#ff5400' : '#ffbe2e';
        ctx.shadowBlur = headScale > 2.4 ? 26 : 16;
        ctx.drawImage(headImg, -hw * hm.ax, -hh * hm.ay, hw, hh);
        ctx.restore();
      } else {
        ctx.drawImage(headImg, -hw * hm.ax, -hh * hm.ay, hw, hh);
      }
    } else {
      ctx.fillStyle = skel.prof.skin; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -24 * sc, 20 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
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
      headPos:   toWorld(f, { x: sk.neck.x, y: sk.neck.y - 24 * sk.sc }),
      neckPos:   toWorld(f, sk.neck),
      local:     sk,
    };
  }

  function draw(ctx, f) {
    const sk = solveSkeleton(f);
    const { prof, d, sc, pose } = sk;

    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.facing, 1);

    if (f.flashTimer > 0 && Math.floor(f.flashTimer * 40) % 2 === 0 && !window.__MB_NOVFX__) {
      ctx.filter = 'brightness(2.2) contrast(1.2)';
    }

    // Painter's order:
    drawLeg(ctx, sk.bHip, sk.bLeg, pose.bFootAng, prof, d, sc, true);
    drawArm(ctx, sk.bSh, sk.bArm, prof, d, sc, true, false);
    // Solid rounded pelvis/hips cap bridging legs & torso seamlessly
    ctx.save();
    ctx.fillStyle = prof.pants; ctx.strokeStyle = OUTLINE; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(sk.hip.x, sk.hip.y + 6 * sc, d.hipW * 0.50 * sc, 13 * sc, pose.torsoAng * 0.35, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.restore();
    drawTorso(ctx, sk);
    drawHead(ctx, f, sk);
    drawLeg(ctx, sk.fHip, sk.fLeg, pose.fFootAng, prof, d, sc, false);
    drawArm(ctx, sk.fSh, sk.fArm, prof, d, sc, false, true);

    ctx.restore();
    return sk;
  }

  window.FighterRig = {
    draw,
    solveSkeleton,
    getEffectors,
    HEAD_META,
    RIG_PROFILES,
  };
})();
