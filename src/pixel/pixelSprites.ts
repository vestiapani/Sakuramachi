import type { FacingDir, Gender, HairStyleId, OutfitId, Season } from '../types/game';

export type CharacterRole = 'player' | 'tanaka' | 'misaki' | 'miko';

export function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

/**
 * Draws a 100% pixel-aligned filled circle (ZERO anti-aliased mixels!)
 */
export function pxCircle(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.fillStyle = color;
  const rx = Math.round(cx);
  const ry = Math.round(cy);
  const rr = Math.round(r);
  for (let dy = -rr; dy <= rr; dy++) {
    const span = Math.floor(Math.sqrt(Math.max(0, rr * rr - dy * dy)));
    ctx.fillRect(rx - span, ry + dy, span * 2 + 1, 1);
  }
}

/**
 * Draws a 100% pixel-aligned filled ellipse (ZERO anti-aliased mixels!)
 */
export function pxEllipse(ctx: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, color: string) {
  ctx.fillStyle = color;
  const ix = Math.round(cx);
  const iy = Math.round(cy);
  const rxi = Math.max(1, Math.round(rx));
  const ryi = Math.max(1, Math.round(ry));
  for (let dy = -ryi; dy <= ryi; dy++) {
    const norm = dy / ryi;
    const span = Math.floor(rxi * Math.sqrt(Math.max(0, 1 - norm * norm)));
    ctx.fillRect(ix - span, iy + dy, span * 2 + 1, 1);
  }
}

function darken(hex: string, factor: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = Math.max(0, Math.min(255, Math.floor(((n >> 16) & 255) * factor)));
  const g = Math.max(0, Math.min(255, Math.floor(((n >> 8) & 255) * factor)));
  const b = Math.max(0, Math.min(255, Math.floor((n & 255) * factor)));
  return `rgb(${r},${g},${b})`;
}

function lighten(hex: string, amt: number): string {
  const n = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, ((n >> 16) & 255) + amt);
  const g = Math.min(255, ((n >> 8) & 255) + amt);
  const b = Math.min(255, (n & 255) + amt);
  return `rgb(${r},${g},${b})`;
}

interface CharPalette {
  ink: string;
  skin: string;
  skinShade: string;
  blush: string;
  hair: string;
  hairShade: string;
  hairHi: string;
  eye: string;
  top: string;
  topShade: string;
  bottom: string;
  bottomShade: string;
  accent: string;
  collar: string;
  isFemale: boolean;
  isLongRobe?: boolean;
  hasGlasses?: boolean;
  hairStyle: HairStyleId;
  isApron?: boolean;
  hasBroom?: boolean;
}

export function getCharPalette(cfg: {
  role: CharacterRole;
  gender?: Gender;
  hairStyle?: HairStyleId;
  hairColor?: string;
  eyeColor?: string;
  outfit?: OutfitId;
}): CharPalette {
  const ink = '#1e1626';
  const skin = '#ffe1c9';
  const skinShade = '#e8b99e';
  const blush = '#ffa3b5';

  if (cfg.role === 'tanaka') {
    return {
      ink, skin, skinShade, blush,
      hair: '#4f5561', hairShade: '#343942', hairHi: '#7e8694',
      eye: '#2d333d',
      top: '#4e6d8a', topShade: '#364d63', collar: '#f2f0eb',
      accent: '#b83c3c', bottom: '#3a3f4a', bottomShade: '#262930',
      isFemale: false, hairStyle: 'side_part' as HairStyleId, hasGlasses: true, isLongRobe: false, isApron: false, hasBroom: false,
    };
  }
  if (cfg.role === 'misaki') {
    return {
      ink, skin, skinShade, blush,
      hair: '#a65732', hairShade: '#783c20', hairHi: '#d48259',
      eye: '#b55628',
      top: '#faf7f2', topShade: '#dce0eb', collar: '#283e69',
      accent: '#e85d75', bottom: '#273a5e', bottomShade: '#192640',
      isFemale: true, hairStyle: 'twin_tails' as HairStyleId, hasGlasses: false, isLongRobe: false, isApron: false, hasBroom: false,
    };
  }
  if (cfg.role === 'miko') {
    return {
      ink, skin, skinShade, blush,
      hair: '#221c29', hairShade: '#14101a', hairHi: '#4a3f57',
      eye: '#4b2d5c',
      top: '#ffffff', topShade: '#e3e0eb', collar: '#c92e2e',
      accent: '#e03636', bottom: '#c42727', bottomShade: '#8c1b1b',
      isFemale: true, hairStyle: 'long_straight' as HairStyleId, hasGlasses: false, isLongRobe: true, isApron: false, hasBroom: true,
    };
  }

  const hair = cfg.hairColor ?? '#4A2C2A';
  const eye = cfg.eyeColor ?? '#5B408C';
  const isFemale = (cfg.gender ?? 'female') === 'female';
  const hairStyle: HairStyleId = cfg.hairStyle ?? (isFemale ? 'long_straight' : 'short_spiky');
  const outfit = cfg.outfit ?? 'summer_uniform';

  const outfitMap: Record<
    OutfitId,
    { top: string; topShade: string; collar: string; accent: string; bottom: string; isLongRobe?: boolean; isApron?: boolean }
  > = {
    summer_uniform: { top: '#faf7f2', topShade: '#dce1eb', collar: '#274373', accent: isFemale ? '#eb5975' : '#356099', bottom: '#273d63' },
    casual_jacket: { top: '#537ea6', topShade: '#38597a', collar: '#ffffff', accent: '#f2c97d', bottom: '#333a4a' },
    winter_blazer: { top: '#2b3654', topShade: '#1c243b', collar: '#ffffff', accent: '#c93b4b', bottom: '#4d4f5c' },
    hoodie_street: { top: '#f094b0', topShade: '#c96f8b', collar: '#fff5f8', accent: '#a2e4f5', bottom: '#272c38' },
    cafe_apron: { top: '#f5efe6', topShade: '#d9d0c1', collar: '#4d3224', accent: '#6b4530', bottom: '#3b261b', isApron: true },
    track_jersey: { top: '#2d7a64', topShade: '#1d5747', collar: '#ffffff', accent: '#ffe066', bottom: '#233038' },
    festival_yukata: { top: '#f29eb6', topShade: '#d47994', collar: '#fff5f8', accent: '#ffd966', bottom: '#d97e99', isLongRobe: true },
    shrine_hakama: { top: '#fcfaf5', topShade: '#dfd9cc', collar: '#8c2828', accent: '#d9ab48', bottom: '#9e2626', isLongRobe: true },
    trench_autumn: { top: '#c49664', topShade: '#9c7144', collar: '#6e492c', accent: '#8c2c2c', bottom: '#3b332f', isLongRobe: true },
    cyber_kimono: { top: '#2b2442', topShade: '#1b162e', collar: '#a2e4f5', accent: '#ff7aa8', bottom: '#1e2c4a', isLongRobe: true },
  };
  const o = outfitMap[outfit] ?? outfitMap.summer_uniform;

  return {
    ink, skin, skinShade, blush,
    hair, hairShade: darken(hair, 0.72), hairHi: lighten(hair, 36),
    eye,
    top: o.top, topShade: o.topShade, collar: o.collar, accent: o.accent,
    bottom: o.bottom, bottomShade: darken(o.bottom, 0.74),
    isFemale, hairStyle, hasGlasses: false, isLongRobe: !!o.isLongRobe, isApron: !!o.isApron, hasBroom: false,
  };
}

export function drawPixelCharacter(
  ctx: CanvasRenderingContext2D,
  cx: number,
  by: number,
  dir: FacingDir,
  frame: number,
  time: number,
  cfg: {
    role: CharacterRole;
    gender?: Gender;
    hairStyle?: HairStyleId;
    hairColor?: string;
    eyeColor?: string;
    outfit?: OutfitId;
    sitting?: boolean;
    squashX?: number;
    squashY?: number;
  }
) {
  const pal = getCharPalette(cfg);
  const footX = Math.round(cx);
  const footY = Math.round(by);

  // Soft Grounded Oval Contact Shadow (Directional offset slightly bottom-right!)
  ctx.fillStyle = 'rgba(20, 14, 32, 0.36)';
  pxEllipse(ctx, footX + 1, footY - 1, 7, 3, 'rgba(20, 14, 32, 0.36)');

  // Idle breathing + blinking cycle (unique phase per character!)
  const blinkPhase = (time + (cfg.role === 'player' ? 0 : cfg.role.length * 1.3)) % 3.8;
  const isBlinking = blinkPhase > 3.65;
  const idleBreath = frame === 0 && !cfg.sitting ? (Math.sin(time * 2.8 + footX * 0.1) > 0.6 ? 1 : 0) : 0;

  const bob = cfg.sitting ? 3 : frame === 1 || frame === 3 ? -1 : 0;
  const stepL = frame === 1 ? -1 : frame === 3 ? 1 : 0;
  const stepR = -stepL;
  const hairBounce = frame === 1 || frame === 3 ? 1 : 0;

  ctx.save();
  ctx.translate(footX, footY);
  const sx = (dir === 'left' ? -1 : 1) * (cfg.squashX ?? 1);
  const sy = cfg.squashY ?? 1;
  ctx.scale(sx, sy);

  // Local origin: feet at (0, 0), character spans x in [-10..10], y in [-28..0]
  const x = -10;
  const y = -28 + bob;
  const isSide = dir === 'right' || dir === 'left';
  const isUp = dir === 'up';

  // --- 1. BACK HAIR BY SELECTED HAIRSTYLE (8 DISTINCT MODELS!) ---
  if (pal.hairStyle === 'twin_tails') {
    if (isSide) {
      // Far-side twin-tail peeking slightly behind the back of the head (near-side tail drawn over head in step 6!)
      px(ctx, x + 0, y + 8 + hairBounce, 4, 9, pal.ink);
      px(ctx, x + 1, y + 9 + hairBounce, 2, 7, pal.hairShade);
      px(ctx, x + 1, y + 8 + hairBounce, 2, 1, pal.accent);
    } else {
      // Front & Back view: symmetrical left & right twin-tails
      px(ctx, x + 0, y + 7 + hairBounce, 4, 11, pal.ink);
      px(ctx, x + 1, y + 8 + hairBounce, 2, 9, pal.hair);
      px(ctx, x + 1, y + 7 + hairBounce, 2, 2, pal.accent);
      px(ctx, x + 16, y + 7 + hairBounce, 4, 11, pal.ink);
      px(ctx, x + 17, y + 8 + hairBounce, 2, 9, pal.hairShade);
      px(ctx, x + 17, y + 7 + hairBounce, 2, 2, pal.accent);
    }
  } else if (pal.hairStyle === 'ponytail') {
    if (isSide) {
      // Single ponytail sweeping cleanly behind the back of the head
      px(ctx, x - 1, y + 7 + hairBounce, 5, 10, pal.ink);
      px(ctx, x + 0, y + 8 + hairBounce, 3, 8, pal.hair);
      px(ctx, x + 0, y + 13 + hairBounce, 3, 3, pal.hairShade);
      px(ctx, x + 2, y + 6 + hairBounce, 2, 2, pal.accent);
    } else if (!isUp) {
      px(ctx, x + 15, y + 6 + hairBounce, 4, 10, pal.ink);
      px(ctx, x + 16, y + 7 + hairBounce, 2, 8, pal.hair);
      px(ctx, x + 15, y + 6 + hairBounce, 2, 2, pal.accent);
    }
  } else if (pal.hairStyle === 'bob_cut' && !isUp) {
    if (isSide) {
      px(ctx, x + 1, y + 8, 7, 6, pal.ink);
      px(ctx, x + 2, y + 9, 5, 4, pal.hairShade);
    } else {
      px(ctx, x + 2, y + 8, 16, 6, pal.ink);
      px(ctx, x + 3, y + 9, 14, 4, pal.hairShade);
    }
  } else if (pal.hairStyle === 'long_straight' && !isUp) {
    if (isSide) {
      px(ctx, x + 1, y + 7, 5, 13, pal.ink);
      px(ctx, x + 2, y + 8, 3, 11, pal.hairShade);
      px(ctx, x + 1, y + 16 + hairBounce, 4, 4, pal.hair);
    } else {
      px(ctx, x + 2, y + 8, 16, 12, pal.ink);
      px(ctx, x + 3, y + 9, 14, 10, pal.hairShade);
    }
  }

  // --- 2. LEGS, KNEE SOCKS & LOAFERS ---
  const legCol = pal.isFemale && !pal.isLongRobe ? pal.skin : pal.bottom;
  if (!cfg.sitting) {
    if (isSide) {
      const lx = x + 8 + stepL * 2;
      const rx = x + 9 + stepR * 2;
      px(ctx, lx, y + 21, 3, 5, pal.ink);
      px(ctx, lx + 1, y + 21, 2, 4, pal.bottomShade);
      px(ctx, lx, y + 25, 4, 2, '#382524');
      px(ctx, rx, y + 21, 3, 5, pal.ink);
      px(ctx, rx + 1, y + 21, 2, 4, pal.isFemale && !pal.isLongRobe ? '#ffffff' : legCol);
      px(ctx, rx, y + 25, 4, 2, '#4a302d');
    } else {
      // Left leg
      const ly = y + 21 + (stepL < 0 ? -1 : 0);
      px(ctx, x + 5, ly, 4, 6, pal.ink);
      px(ctx, x + 6, ly, 2, 4, legCol);
      if (pal.isFemale && !pal.isLongRobe) px(ctx, x + 6, ly + 2, 2, 2, '#ffffff');
      px(ctx, x + 5, ly + 4, 4, 2, '#3d2725');
      // Right leg
      const ry = y + 21 + (stepR < 0 ? -1 : 0);
      px(ctx, x + 11, ry, 4, 6, pal.ink);
      px(ctx, x + 12, ry, 2, 4, legCol);
      if (pal.isFemale && !pal.isLongRobe) px(ctx, x + 12, ry + 2, 2, 2, '#ffffff');
      px(ctx, x + 11, ry + 4, 4, 2, '#3d2725');
    }
  } else {
    px(ctx, x + 5, y + 22, 10, 3, pal.ink);
    px(ctx, x + 6, y + 23, 8, 2, '#3d2725');
  }

  // --- 3. TORSO, PLEATED SKIRT / YUKATA / CARDIGAN ---
  const ty = y + 13 + idleBreath;
  px(ctx, x + 4, ty, 12, 10, pal.ink);
  px(ctx, x + 5, ty + 1, 10, 6, pal.top);
  px(ctx, x + 12, ty + 1, 3, 6, pal.topShade);

  if (pal.isLongRobe) {
    px(ctx, x + 3, ty + 6, 14, 7, pal.ink);
    px(ctx, x + 4, ty + 6, 12, 6, pal.bottom);
    px(ctx, x + 12, ty + 6, 4, 6, pal.bottomShade);
    px(ctx, x + 4, ty + 5, 12, 2, pal.accent);
  } else if (pal.isFemale) {
    // Cute flared pleated skirt!
    px(ctx, x + 3, ty + 6, 14, 5, pal.ink);
    px(ctx, x + 4, ty + 6, 12, 4, pal.bottom);
    px(ctx, x + 6, ty + 7, 1, 3, pal.bottomShade);
    px(ctx, x + 9, ty + 7, 1, 3, pal.bottomShade);
    px(ctx, x + 13, ty + 7, 3, 3, pal.bottomShade);
  } else {
    px(ctx, x + 5, ty + 6, 10, 4, pal.bottom);
    px(ctx, x + 12, ty + 6, 3, 4, pal.bottomShade);
  }

  // Collar & Ribbon/Tie
  if (!pal.isLongRobe) {
    if (isUp) {
      px(ctx, x + 5, ty + 1, 10, 3, pal.collar);
      px(ctx, x + 6, ty + 3, 8, 1, '#ffffff');
    } else if (isSide) {
      px(ctx, x + 7, ty + 1, 6, 2, pal.collar);
      px(ctx, x + 11, ty + 3, 2, 3, pal.accent);
    } else {
      px(ctx, x + 5, ty + 1, 4, 2, pal.collar);
      px(ctx, x + 11, ty + 1, 4, 2, pal.collar);
      px(ctx, x + 9, ty + 2, 2, 3, pal.accent);
      px(ctx, x + 8, ty + 4, 4, 1, pal.accent);
    }
  }
  if (pal.isApron && !isUp) {
    px(ctx, x + 6, ty + 3, 8, 6, pal.accent);
    px(ctx, x + 7, ty + 4, 6, 4, pal.bottom);
    px(ctx, x + 8, ty + 6, 4, 1, '#f2e8d5');
  }

  // --- 4. ARMS, SCHOOL BAG & SHRINE BROOM ---
  if (isSide) {
    const ax = x + 8 + stepR * 2;
    px(ctx, ax, ty + 1, 3, 7, pal.ink);
    px(ctx, ax + 1, ty + 2, 2, 4, pal.top);
    px(ctx, ax + 1, ty + 6, 2, 1, pal.skin);
  } else {
    px(ctx, x + 2, ty + 1 + (stepR > 0 ? 1 : 0), 3, 7, pal.ink);
    px(ctx, x + 3, ty + 2 + (stepR > 0 ? 1 : 0), 1, 4, pal.top);
    px(ctx, x + 3, ty + 6 + (stepR > 0 ? 1 : 0), 1, 1, pal.skin);

    px(ctx, x + 15, ty + 1 + (stepL > 0 ? 1 : 0), 3, 7, pal.ink);
    px(ctx, x + 16, ty + 2 + (stepL > 0 ? 1 : 0), 1, 4, pal.topShade);
    px(ctx, x + 16, ty + 6 + (stepL > 0 ? 1 : 0), 1, 1, pal.skin);

    if (cfg.role === 'player') {
      px(ctx, x + 16, ty + 5, 3, 5, '#613825');
    } else if (cfg.role === 'misaki') {
      px(ctx, x + 16, ty + 5, 3, 5, '#d94559'); // Misaki's bright red tote bag!
    } else if (pal.hasBroom) {
      // Miko's wooden shrine bamboo broom!
      px(ctx, x + 17, y + 6, 2, 18, '#8c623d');
      px(ctx, x + 15, y + 21, 5, 5, '#c9a66b');
    }
  }

  // --- 5. BIG EXPRESSIVE CUTE ANIME HEAD (14x13 silhouette!) ---
  const hy = y + 1 + idleBreath;
  px(ctx, x + 2, hy + 2, 16, 11, pal.ink);
  px(ctx, x + 3, hy + 1, 14, 1, pal.ink);
  px(ctx, x + 4, hy + 0, 12, 1, pal.ink);
  px(ctx, x + 3, hy + 4, 14, 8, pal.skin);
  px(ctx, x + 4, hy + 12, 12, 1, pal.skinShade);

  if (!isUp) {
    if (isSide) {
      if (isBlinking) {
        px(ctx, x + 11, hy + 9, 4, 1, pal.ink);
      } else {
        px(ctx, x + 12, hy + 7, 3, 4, '#ffffff');
        px(ctx, x + 13, hy + 7, 2, 4, pal.eye);
        px(ctx, x + 13, hy + 7, 1, 1, '#ffffff');
        px(ctx, x + 12, hy + 6, 3, 1, pal.ink); // upper lash
      }
      px(ctx, x + 10, hy + 11, 2, 1, pal.blush);
    } else {
      // Big expressive 3x4 cute anime eyes with sparkle + upper lash!
      if (isBlinking) {
        px(ctx, x + 5, hy + 9, 3, 1, pal.ink);
        px(ctx, x + 12, hy + 9, 3, 1, pal.ink);
      } else {
        for (const ex of [x + 5, x + 12]) {
          px(ctx, ex, hy + 6, 3, 1, pal.ink); // lash
          px(ctx, ex, hy + 7, 3, 4, '#ffffff');
          px(ctx, ex + (ex === x + 5 ? 1 : 0), hy + 7, 2, 4, pal.eye);
          px(ctx, ex + 1, hy + 7, 1, 1, '#ffffff'); // anime eye shine!
        }
      }
      // Cute pink blush cheeks + tiny smile
      px(ctx, x + 4, hy + 11, 2, 1, pal.blush);
      px(ctx, x + 14, hy + 11, 2, 1, pal.blush);
      px(ctx, x + 9, hy + 11, 2, 1, '#c47272');

      if (pal.hasGlasses) {
        px(ctx, x + 4, hy + 7, 5, 1, '#363b45');
        px(ctx, x + 11, hy + 7, 5, 1, '#363b45');
        px(ctx, x + 9, hy + 8, 2, 1, '#363b45');
      }
    }
  }

  // --- 6. LUSH LAYERED ANIME HAIR CROWN, GLOSSY ANGEL-RING & BANGS ---
  px(ctx, x + 4, hy + 1, 12, 4, pal.hair);
  px(ctx, x + 3, hy + 2, 14, 4, pal.hair);
  px(ctx, x + 5, hy + 2, 10, 1, pal.hairHi); // glossy highlight halo
  if (pal.hairStyle === 'short_spiky') {
    px(ctx, x + 5, hy - 1, 2, 2, pal.hair);
    px(ctx, x + 9, hy - 1, 3, 2, pal.hair);
    px(ctx, x + 13, hy, 2, 1, pal.hairShade);
  } else if (pal.hairStyle === 'messy_fluffy') {
    px(ctx, x + 2, hy + 1, 2, 3, pal.hair);
    px(ctx, x + 16, hy + 1, 2, 3, pal.hairShade);
    px(ctx, x + 7, hy - 1, 6, 2, pal.hair);
  } else if (pal.hairStyle === 'slick_back') {
    px(ctx, x + 5, hy + 1, 10, 2, pal.hairHi);
  }
  px(ctx, x + 2, hy + 4, 2, 7, pal.hair);
  if (!isSide) px(ctx, x + 16, hy + 4, 2, 7, pal.hairShade);

  if (isUp) {
    px(ctx, x + 3, hy + 4, 14, 9, pal.hair);
    px(ctx, x + 3, hy + 10, 14, 3, pal.hairShade);

    if (pal.hairStyle === 'long_straight') {
      // Full lush long straight hair cascading down past the back & shoulders!
      const sway = stepL;
      px(ctx, x + 2, hy + 11, 16, 9, pal.ink);
      px(ctx, x + 3, hy + 11, 14, 8, pal.hair);
      px(ctx, x + 3, hy + 16, 14, 3, pal.hairShade);
      px(ctx, x + 5, hy + 12, 3, 2, pal.hairHi);
      px(ctx, x + 11, hy + 12, 3, 2, pal.hairHi);
      // Flowing lower hem that sways gently when walking
      px(ctx, x + 3 + sway, hy + 18, 14, 3, pal.ink);
      px(ctx, x + 4 + sway, hy + 18, 12, 2, pal.hairShade);
    } else if (pal.hairStyle === 'ponytail') {
      // Neat tied-up nape + centered hair bow + swaying ponytail!
      px(ctx, x + 7, hy + 9, 6, 2, pal.accent);
      px(ctx, x + 6 + stepL, hy + 11, 8, 8, pal.ink);
      px(ctx, x + 7 + stepL, hy + 11, 6, 7, pal.hair);
      px(ctx, x + 7 + stepL, hy + 15, 6, 3, pal.hairShade);
      px(ctx, x + 8 + stepL, hy + 12, 2, 2, pal.hairHi);
    } else if (pal.hairStyle === 'bob_cut') {
      // Clean rounded chin/nape-length bob cut from behind
      px(ctx, x + 2, hy + 11, 16, 4, pal.ink);
      px(ctx, x + 3, hy + 11, 14, 3, pal.hair);
      px(ctx, x + 3, hy + 13, 14, 1, pal.hairShade);
    } else if (pal.hairStyle === 'twin_tails') {
      // Twin-tails already flank left/right; add clean nape hairline + ribbon ties
      px(ctx, x + 3, hy + 11, 14, 2, pal.hairShade);
    }
  } else if (isSide) {
    px(ctx, x + 3, hy + 4, 7, 8, pal.hair);
    px(ctx, x + 3, hy + 9, 5, 3, pal.hairShade);
    px(ctx, x + 10, hy + 5, 5, 2, pal.hair);
    if (pal.hairStyle === 'long_straight') {
      px(ctx, x + 1, hy + 10, 6, 9, pal.ink);
      px(ctx, x + 2, hy + 10, 4, 8, pal.hair);
      px(ctx, x + 2, hy + 15, 4, 3, pal.hairShade);
      px(ctx, x + 9, hy + 7, 2, 6, pal.hair);
    } else if (pal.hairStyle === 'twin_tails') {
      // Side profile: near-side twin-tail tied at the side-back of head (behind ear) cascading cleanly down!
      px(ctx, x + 9, hy + 7, 2, 5, pal.hair);
      px(ctx, x + 3, hy + 6 + hairBounce, 5, 11, pal.ink);
      px(ctx, x + 4, hy + 7 + hairBounce, 3, 9, pal.hair);
      px(ctx, x + 4, hy + 13 + hairBounce, 3, 3, pal.hairShade);
      px(ctx, x + 5, hy + 8 + hairBounce, 1, 2, pal.hairHi);
      px(ctx, x + 4, hy + 5 + hairBounce, 3, 2, pal.accent); // visible side ribbon tie!
    } else if (pal.isFemale) {
      px(ctx, x + 9, hy + 7, 2, pal.hairStyle === 'bob_cut' ? 4 : 6, pal.hair);
    }
  } else {
    // Feathered anime bangs (Maegami) + twin cheek locks
    px(ctx, x + 4, hy + 5, 3, 2, pal.hair);
    px(ctx, x + 8, hy + 5, 4, 2, pal.hair);
    px(ctx, x + 13, hy + 5, 3, 2, pal.hair);
    px(ctx, x + 9, hy + 7, 2, 1, pal.hair);
    if (pal.isFemale) {
      const lockH = pal.hairStyle === 'bob_cut' ? 4 : 6;
      px(ctx, x + 2, hy + 9, 2, lockH, pal.ink);
      px(ctx, x + 3, hy + 9, 1, lockH - 1, pal.hair);
      px(ctx, x + 16, hy + 9, 2, lockH, pal.ink);
      px(ctx, x + 16, hy + 9, 1, lockH - 1, pal.hairShade);
      px(ctx, x + 12, hy + 4, 3, 1, pal.accent); // cute hairpin!
    }
  }

  ctx.restore();
}

export type PortraitMood = 'neutral' | 'happy' | 'surprised';

/**
 * Draws an expressive 36x36 Pixel-Art Anime Portrait Bust with Dynamic Facial Expressions!
 * Supports: 'neutral' (blinking/talking), 'happy' (joyful curved ^ ^ eyes + rosy blush), 'surprised' (wide eyes + sweatdrop!)
 */
export function drawPixelPortrait(
  ctx: CanvasRenderingContext2D,
  role: CharacterRole,
  time: number,
  cfg?: { gender?: Gender; hairStyle?: HairStyleId; hairColor?: string; eyeColor?: string; outfit?: OutfitId; mood?: PortraitMood }
) {
  const pal = getCharPalette({ role, ...cfg });
  const mood: PortraitMood = cfg?.mood ?? 'neutral';
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  const bg = ctx.createLinearGradient(0, 0, 0, 36);
  if (mood === 'happy') {
    bg.addColorStop(0, '#4f3359');
    bg.addColorStop(1, '#291c38');
  } else if (mood === 'surprised') {
    bg.addColorStop(0, '#2e3357');
    bg.addColorStop(1, '#1c1e36');
  } else {
    bg.addColorStop(0, '#3a2c4d');
    bg.addColorStop(1, '#21192e');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 36, 36);

  px(ctx, 4, 6, 2, 2, 'rgba(255,183,197,0.5)');
  px(ctx, 29, 9, 2, 1, 'rgba(255,183,197,0.5)');
  px(ctx, 26, 26, 2, 2, 'rgba(162,228,245,0.4)');

  const blink = (time % 3.6) > 3.45;
  const talk = Math.sin(time * 9) > 0.2;

  if (pal.hairStyle === 'twin_tails') {
    px(ctx, 3, 12, 6, 16, pal.ink);
    px(ctx, 4, 13, 4, 14, pal.hair);
    px(ctx, 27, 12, 6, 16, pal.ink);
    px(ctx, 28, 13, 4, 14, pal.hairShade);
  } else if (pal.isFemale) {
    px(ctx, 6, 12, 24, 22, pal.ink);
    px(ctx, 7, 13, 22, 20, pal.hairShade);
  }

  // Shoulders & Uniform Collar
  px(ctx, 6, 27, 24, 9, pal.ink);
  px(ctx, 7, 28, 22, 8, pal.top);
  px(ctx, 22, 28, 7, 8, pal.topShade);
  px(ctx, 11, 28, 14, 5, pal.collar);
  px(ctx, 16, 30, 4, 5, pal.accent);

  px(ctx, 15, 24, 6, 5, pal.skinShade);

  // Head
  px(ctx, 8, 5, 20, 20, pal.ink);
  px(ctx, 9, 6, 18, 18, pal.skin);
  px(ctx, 10, 23, 16, 2, pal.skinShade);

  // Dynamic Eyes & Mouth by Mood!
  if (mood === 'happy') {
    // Cheerful smiling ^ ^ anime eyes!
    for (const ex of [11, 20]) {
      px(ctx, ex + 1, 15, 3, 1, pal.ink);
      px(ctx, ex, 16, 1, 1, pal.ink);
      px(ctx, ex + 4, 16, 1, 1, pal.ink);
    }
    px(ctx, 10, 18, 4, 2, pal.blush);
    px(ctx, 22, 18, 4, 2, pal.blush);
    // Bright open happy smile
    px(ctx, 15, 20, 6, 3, '#c95d68');
    px(ctx, 16, 21, 4, 1, '#ffadb5');
    // Sparkle star beside face!
    px(ctx, 30, 5, 1, 3, '#ffe68a');
    px(ctx, 29, 6, 3, 1, '#ffe68a');
  } else if (mood === 'surprised') {
    // Wide startled eyes + comical anime sweatdrop!
    for (const ex of [11, 20]) {
      px(ctx, ex, 13, 5, 6, '#ffffff');
      px(ctx, ex, 13, 5, 1, pal.ink);
      px(ctx, ex + 1, 15, 3, 3, pal.eye);
      px(ctx, ex + 2, 16, 1, 1, '#181024');
      px(ctx, ex + 1, 14, 1, 1, '#ffffff');
    }
    px(ctx, 16, 20, 4, 3, '#b85a62');
    px(ctx, 17, 21, 2, 1, '#f29ea6');
    // Blue anime sweatdrop on temple
    px(ctx, 28, 10, 2, 4, '#8ce0ff');
    px(ctx, 28, 11, 1, 2, '#ffffff');
  } else {
    if (blink) {
      px(ctx, 11, 16, 5, 1, pal.ink);
      px(ctx, 20, 16, 5, 1, pal.ink);
    } else {
      for (const ex of [11, 20]) {
        px(ctx, ex, 13, 5, 1, pal.ink);
        px(ctx, ex, 14, 5, 5, '#ffffff');
        px(ctx, ex + 1, 14, 3, 5, pal.eye);
        px(ctx, ex + 2, 16, 1, 2, '#1a1224');
        px(ctx, ex + 1, 14, 2, 2, '#ffffff');
      }
    }
    px(ctx, 10, 19, 3, 2, pal.blush);
    px(ctx, 23, 19, 3, 2, pal.blush);
    if (talk) {
      px(ctx, 16, 21, 4, 2, '#c9656b');
      px(ctx, 17, 21, 2, 1, '#ff9ea6');
    } else {
      px(ctx, 16, 21, 4, 1, '#a8565c');
    }
  }

  if (pal.hasGlasses) {
    px(ctx, 10, 14, 7, 1, '#343942');
    px(ctx, 19, 14, 7, 1, '#343942');
    px(ctx, 17, 15, 2, 1, '#343942');
  }

  px(ctx, 7, 4, 22, 8, pal.ink);
  px(ctx, 8, 5, 20, 7, pal.hair);
  px(ctx, 10, 6, 16, 2, pal.hairHi);
  px(ctx, 9, 11, 4, 3, pal.hair);
  px(ctx, 15, 11, 5, 3, pal.hair);
  px(ctx, 22, 11, 5, 3, pal.hairShade);
  if (pal.isFemale) {
    px(ctx, 7, 11, 3, 12, pal.hair);
    px(ctx, 26, 11, 3, 12, pal.hairShade);
    px(ctx, 21, 8, 4, 2, pal.accent);
  }
}

/**
 * Cute clear pixel calico cat (Mike-neko) with ear twitch & tail wag
 */
export function drawPixelCat(ctx: CanvasRenderingContext2D, cx: number, by: number, time: number) {
  const x = Math.round(cx) - 7;
  const y = Math.round(by) - 12;
  const tailWave = Math.round(Math.sin(time * 3.5));

  pxEllipse(ctx, cx, by - 1, 6, 2, 'rgba(20, 14, 30, 0.34)');

  px(ctx, x + 2, y + 4, 10, 7, '#21162b');
  px(ctx, x + 3, y + 5, 8, 5, '#faf6f0');
  px(ctx, x + 7, y + 5, 4, 3, '#e07b39'); // orange patch
  px(ctx, x + 3, y + 7, 3, 3, '#383342'); // dark calico patch
  // Head & pointed ears
  px(ctx, x + 0, y + 1, 7, 6, '#21162b');
  px(ctx, x + 1, y + 0, 2, 2, '#21162b');
  px(ctx, x + 5, y + 0, 2, 2, '#21162b');
  px(ctx, x + 1, y + 2, 5, 4, '#faf6f0');
  px(ctx, x + 1, y + 1, 1, 1, '#ffb7c5');
  px(ctx, x + 5, y + 1, 1, 1, '#ffb7c5');
  px(ctx, x + 2, y + 4, 1, 1, '#21162b');
  px(ctx, x + 4, y + 4, 1, 1, '#21162b');
  // Red bell collar
  px(ctx, x + 2, y + 6, 4, 1, '#d94141');
  px(ctx, x + 3, y + 7, 2, 1, '#ffd966');
  // Wagging tail
  px(ctx, x + 12, y + 4 + tailWave, 2, 4, '#e07b39');
}

/**
 * Organic Round-Clustered Pixel Tree (Uses pxCircle instead of boxy squares!)
 * Supports split trunk vs overhead canopy for true RPG depth occlusion!
 */
export function drawPixelTree(
  ctx: CanvasRenderingContext2D,
  cx: number,
  by: number,
  kind: 'sakura' | 'maple' | 'pine',
  season: Season,
  time: number,
  scale = 1,
  part: 'all' | 'trunk' | 'canopy' = 'all'
) {
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(by));
  if (scale !== 1) ctx.scale(scale, scale);

  const sway = Math.round(Math.sin(time * 1.45 + cx * 0.05) * 1.15);

  if (part === 'all' || part === 'trunk') {
    // Directional Soft Ground Shadow
    pxEllipse(ctx, 4, -2, 17, 6, 'rgba(20, 16, 34, 0.28)');
    // Gnarled Bark Trunk & Roots
    px(ctx, -5, -19, 10, 19, '#24181a');
    px(ctx, -4, -19, 8, 18, '#593e38');
    px(ctx, -3, -18, 3, 16, '#7a584f');
    px(ctx, -7, -3, 3, 3, '#47302c');
    px(ctx, 4, -3, 3, 3, '#47302c');
    px(ctx, -11, -24, 7, 4, '#3d2926');
    px(ctx, 4, -24, 7, 4, '#3d2926');
  }

  if (part === 'trunk') {
    ctx.restore();
    return;
  }

  // Winter bare snow-dusted boughs
  if (season === 'winter' && kind !== 'pine') {
    px(ctx, -16 + sway, -31, 6, 2, '#4a3330');
    px(ctx, 10 + sway, -31, 6, 2, '#4a3330');
    px(ctx, -3 + sway, -35, 6, 10, '#4a3330');
    px(ctx, -15 + sway, -32, 6, 2, '#edf5fc');
    px(ctx, 10 + sway, -32, 6, 2, '#edf5fc');
    px(ctx, -11, -25, 7, 2, '#e2eef8');
    px(ctx, 4, -25, 7, 2, '#e2eef8');
    px(ctx, -3 + sway, -36, 6, 2, '#ffffff');
    ctx.restore();
    return;
  }

  let cOut = '#4a263b';
  let cDeep = '#9c5274';
  let cMid = '#eb96b2';
  let cLit = '#ffd4e3';
  let cSpec = '#fff0f6';

  if (kind === 'pine') {
    cOut = '#1a2e25';
    cDeep = '#274c3b';
    cMid = '#3b6e52';
    cLit = '#5a9168';
    cSpec = season === 'winter' ? '#eef5fc' : '#84b884';
  } else if (season === 'summer' || (kind === 'maple' && season === 'spring')) {
    cOut = '#203626';
    cDeep = '#33593a';
    cMid = '#50874e';
    cLit = '#79b366';
    cSpec = '#a8d482';
  } else if (season === 'autumn') {
    cOut = '#471d1d';
    cDeep = '#8f2f25';
    cMid = kind === 'maple' ? '#d4492c' : '#de7a35';
    cLit = kind === 'maple' ? '#f0823a' : '#f2b149';
    cSpec = '#ffe085';
  }

  const puffs: Array<[number, number, number]> = [
    [-11, -24, 9],
    [11, -24, 9],
    [0, -21, 10],
    [-8, -32, 9],
    [8, -31, 9],
    [0, -36, 10],
  ];

  // Layered Pixel-Circle Silhouette (Zero boxy squares!)
  for (const [ox, oy, r] of puffs) pxCircle(ctx, ox + sway, oy, r + 1, cOut);
  for (const [ox, oy, r] of puffs) pxCircle(ctx, ox + sway, oy, r, cDeep);
  for (const [ox, oy, r] of puffs) pxCircle(ctx, ox + sway - 1, oy - 2, r - 1, cMid);
  for (const [ox, oy, r] of puffs) pxCircle(ctx, ox + sway - 2, oy - 4, Math.max(3, r - 4), cLit);
  // Crisp sunlit blossom clusters & pixel sparkles
  pxCircle(ctx, -8 + sway, -36, 4, cSpec);
  pxCircle(ctx, 2 + sway, -40, 4, cSpec);
  px(ctx, -13 + sway, -27, 2, 2, cSpec);
  px(ctx, 10 + sway, -28, 2, 2, cSpec);
  px(ctx, 4 + sway, -23, 2, 2, cLit);

  ctx.restore();
}

/**
 * SPLIT TORII GATE: Pillars sorted at ground level; Overhead Kasagi Lintel rendered ABOVE player!
 * Fixes the visual bug where characters looked like they stood ON TOP of the Torii gate!
 */
export function drawPixelToriiPillars(ctx: CanvasRenderingContext2D, cx: number, by: number) {
  const x = Math.round(cx);
  const y = Math.round(by);
  pxEllipse(ctx, x - 16, y, 6, 3, 'rgba(20, 14, 30, 0.34)');
  pxEllipse(ctx, x + 16, y, 6, 3, 'rgba(20, 14, 30, 0.34)');
  // Granite bases
  px(ctx, x - 20, y - 6, 7, 7, '#272b33');
  px(ctx, x + 13, y - 6, 7, 7, '#272b33');
  // Vermilion pillars
  px(ctx, x - 19, y - 34, 5, 29, '#2b1414');
  px(ctx, x - 18, y - 34, 4, 28, '#c43a29');
  px(ctx, x - 18, y - 34, 1, 28, '#e35b44');
  px(ctx, x + 14, y - 34, 5, 29, '#2b1414');
  px(ctx, x + 14, y - 34, 4, 28, '#c43a29');
  px(ctx, x + 14, y - 34, 1, 28, '#e35b44');
}

export function drawPixelToriiOverhead(ctx: CanvasRenderingContext2D, cx: number, by: number) {
  const x = Math.round(cx);
  const y = Math.round(by);
  // Upper pillar stubs + Lower Nuki crossbeam
  px(ctx, x - 19, y - 40, 5, 7, '#2b1414');
  px(ctx, x - 18, y - 40, 4, 7, '#c43a29');
  px(ctx, x + 14, y - 40, 5, 7, '#2b1414');
  px(ctx, x + 14, y - 40, 4, 7, '#c43a29');

  px(ctx, x - 25, y - 35, 50, 5, '#2b1414');
  px(ctx, x - 24, y - 34, 48, 3, '#c43a29');
  // Hanging white paper Shide
  px(ctx, x - 10, y - 31, 2, 4, '#f7f5f0');
  px(ctx, x + 8, y - 31, 2, 4, '#f7f5f0');
  // Center wooden plaque
  px(ctx, x - 3, y - 40, 6, 8, '#231b18');
  px(ctx, x - 2, y - 39, 4, 6, '#3d2d22');
  px(ctx, x - 1, y - 37, 2, 3, '#e3be66');
  // Sweeping upturned Kasagi roof lintel
  px(ctx, x - 31, y - 45, 62, 6, '#231b1f');
  px(ctx, x - 30, y - 43, 60, 3, '#c43a29');
  px(ctx, x - 32, y - 46, 5, 3, '#231b1f');
  px(ctx, x + 27, y - 46, 5, 3, '#231b1f');
  px(ctx, x - 29, y - 44, 58, 1, '#525b6b');
}

export function drawPixelVendingMachine(ctx: CanvasRenderingContext2D, cx: number, by: number, lit: boolean) {
  const x = Math.round(cx) - 9;
  const y = Math.round(by) - 26;
  px(ctx, x + 1, by - 2, 19, 4, 'rgba(20, 14, 30, 0.34)');
  px(ctx, x, y, 18, 26, '#262933');
  px(ctx, x + 1, y + 1, 16, 24, '#e8edf2');
  px(ctx, x + 14, y + 1, 3, 24, '#bcc6d1');
  px(ctx, x + 2, y + 3, 13, 11, lit ? '#d9f7ff' : '#9ac4d6');
  const cans = ['#e84a4a', '#48a868', '#4298db', '#f0b840', '#e86898'];
  for (let i = 0; i < 5; i++) {
    px(ctx, x + 3 + i * 2, y + 5, 1, 3, cans[i]);
    px(ctx, x + 3 + i * 2, y + 10, 1, 3, cans[(i + 2) % 5]);
  }
  px(ctx, x + 2, y + 15, 6, 2, '#db4646');
  px(ctx, x + 8, y + 15, 7, 2, '#3d8ad4');
  px(ctx, x + 3, y + 19, 11, 4, '#2a303b');
}

export function drawPixelStreetlamp(ctx: CanvasRenderingContext2D, cx: number, by: number, isStone: boolean, lit: boolean) {
  const x = Math.round(cx);
  const y = Math.round(by);
  pxEllipse(ctx, x + 1, y - 1, 5, 2, 'rgba(20, 14, 30, 0.32)');
  if (isStone) {
    px(ctx, x - 4, y - 4, 8, 4, '#6e7275');
    px(ctx, x - 2, y - 13, 4, 9, '#8c9091');
    px(ctx, x - 4, y - 19, 8, 6, '#595d61');
    px(ctx, x - 2, y - 18, 4, 4, lit ? '#ffe699' : '#c9c4b8');
    px(ctx, x - 6, y - 22, 12, 3, '#6e7275');
    px(ctx, x - 3, y - 24, 6, 2, '#8c9091');
  } else {
    px(ctx, x - 2, y - 34, 4, 34, '#2d333d');
    px(ctx, x - 1, y - 34, 2, 33, '#4c5563');
    px(ctx, x - 2, y - 35, 8, 3, '#2d333d');
    px(ctx, x + 2, y - 33, 5, 4, lit ? '#fff2bd' : '#b8c4cf');
  }
}

export function drawPixelBench(ctx: CanvasRenderingContext2D, cx: number, by: number) {
  const x = Math.round(cx) - 14;
  const y = Math.round(by) - 13;
  // Soft directional drop shadow
  px(ctx, x + 2, by - 2, 26, 4, 'rgba(18, 12, 28, 0.34)');
  // Iron legs & armrests
  px(ctx, x + 1, y + 3, 3, 10, '#272c36');
  px(ctx, x + 24, y + 3, 3, 10, '#272c36');
  // Upper wooden backrest slats (2 distinct planks with gap!)
  px(ctx, x + 1, y, 26, 7, '#2b1812');
  px(ctx, x + 2, y + 1, 24, 2, '#bf8454');
  px(ctx, x + 2, y + 4, 24, 2, '#9e673e');
  // Seat plank with crisp highlight & front bevel
  px(ctx, x, y + 7, 28, 5, '#2b1812');
  px(ctx, x + 1, y + 8, 26, 2, '#d49a68');
  px(ctx, x + 1, y + 10, 26, 1, '#7d4d2c');
  // Iron armrest caps
  px(ctx, x, y + 6, 3, 3, '#464e5e');
  px(ctx, x + 25, y + 6, 3, 3, '#464e5e');
}

/**
 * Readable Japanese Mama-chari Bicycle (thin spoked pixel wheels, angled step-through frame, front basket & rear rack!)
 */
export function drawPixelBicycle(ctx: CanvasRenderingContext2D, cx: number, by: number, color: string) {
  const x = Math.round(cx) - 12;
  const y = Math.round(by) - 15;
  px(ctx, x + 2, by - 2, 20, 3, 'rgba(18, 12, 28, 0.32)');

  // Rear & Front Tires (crisp hollow rings with metallic hub)
  for (const wx of [x + 5, x + 19]) {
    const wy = y + 10;
    pxCircle(ctx, wx, wy, 4, '#222630');
    pxCircle(ctx, wx, wy, 3, '#c8d0d9'); // rim
    pxCircle(ctx, wx, wy, 2, 'rgba(70,76,88,0.22)'); // airy interior spokes
    px(ctx, wx, wy - 2, 1, 5, '#8f98a6');
    px(ctx, wx - 2, wy, 5, 1, '#8f98a6');
    px(ctx, wx, wy, 1, 1, '#222630');
    // Fender arch over wheel
    px(ctx, wx - 3, wy - 5, 7, 1, color);
  }

  // Step-through Mama-chari Frame + Chain Guard
  px(ctx, x + 5, y + 9, 7, 2, '#3b404d'); // rear stay & chain guard
  px(ctx, x + 9, y + 5, 2, 6, color);     // seat tube
  px(ctx, x + 10, y + 8, 7, 2, color);    // curved down tube
  px(ctx, x + 16, y + 4, 2, 7, color);    // front fork stem
  // Rear metallic luggage rack
  px(ctx, x + 2, y + 5, 7, 1, '#aeb6c2');
  // Brown leather saddle
  px(ctx, x + 7, y + 3, 5, 2, '#4a2b1d');
  // Curved upright chrome handlebars
  px(ctx, x + 15, y + 2, 4, 1, '#d8dfe8');
  px(ctx, x + 14, y + 2, 2, 2, '#2b2f38'); // grip
  // Iconic Japanese front wicker shopping basket!
  px(ctx, x + 18, y + 3, 6, 5, '#4a2e1d');
  px(ctx, x + 19, y + 4, 4, 3, '#c99c63');
  px(ctx, x + 20, y + 4, 1, 3, '#8f6539');
}

export function drawPixelFlowerPot(ctx: CanvasRenderingContext2D, cx: number, by: number, bloomColor: string) {
  const x = Math.round(cx) - 5;
  const y = Math.round(by) - 11;
  px(ctx, x + 1, by - 2, 9, 3, 'rgba(18, 12, 28, 0.3)');
  px(ctx, x + 1, y + 5, 8, 6, '#3b1e16');
  px(ctx, x + 2, y + 6, 6, 4, '#a65438');
  px(ctx, x + 0, y + 4, 10, 2, '#c96c4a');
  px(ctx, x + 1, y + 1, 8, 4, '#2d5c35');
  px(ctx, x + 2, y + 1, 6, 3, '#4c8f52');
  px(ctx, x + 1, y + 0, 2, 2, bloomColor);
  px(ctx, x + 6, y + 1, 2, 2, bloomColor);
  px(ctx, x + 4, y + 2, 2, 2, '#fff5b8');
}

/**
 * Tall Japanese Utility Pole (68px high) so overhead power wires drape gracefully high near roof eaves
 * without ever slicing across doorways, shop signs, or 2nd-floor windows!
 */
export function drawPixelUtilityPole(ctx: CanvasRenderingContext2D, cx: number, by: number) {
  const x = Math.round(cx);
  const y = Math.round(by);
  pxEllipse(ctx, x + 1, y - 1, 4, 2, 'rgba(18, 12, 28, 0.34)');
  px(ctx, x - 2, y - 68, 4, 68, '#323640');
  px(ctx, x - 1, y - 68, 2, 67, '#6d737d');
  // Subtle yellow-black caution band near base
  px(ctx, x - 2, y - 13, 4, 3, '#deb943');
  px(ctx, x - 2, y - 10, 4, 2, '#22242b');
  // High crossarm & insulators
  px(ctx, x - 9, y - 64, 18, 2, '#323640');
  px(ctx, x - 8, y - 66, 2, 2, '#d5dce6');
  px(ctx, x + 6, y - 66, 2, 2, '#d5dce6');
  // Transformer drum near top
  px(ctx, x + 2, y - 58, 5, 7, '#4c525e');
}


/**
 * Steel Japanese Bicycle Parking Rack + Kickstand Wheel Slot (駐輪場)
 */
export function drawPixelBikeRack(ctx: CanvasRenderingContext2D, cx: number, by: number) {
  const x = Math.round(cx) - 14;
  const y = Math.round(by) - 6;
  px(ctx, x, y + 3, 28, 3, 'rgba(20, 16, 30, 0.25)');
  px(ctx, x, y + 2, 28, 2, '#4a525e');
  px(ctx, x + 1, y + 2, 26, 1, '#aeb7c4');
  for (let rx = x + 3; rx <= x + 23; rx += 10) {
    px(ctx, rx, y - 3, 4, 6, '#5c6675');
    px(ctx, rx + 1, y - 2, 2, 4, '#cfd7e3');
  }
}

/**
 * Lush Layered Pixel Hedge Bush (seasonal colors, adds mid-level vegetation depth!)
 */
export function drawPixelBush(ctx: CanvasRenderingContext2D, cx: number, by: number, season: Season) {
  const x = Math.round(cx);
  const y = Math.round(by);
  pxEllipse(ctx, x + 1, y - 1, 10, 4, 'rgba(18, 14, 28, 0.3)');
  const cOut = season === 'autumn' ? '#4a261e' : '#1b3624';
  const cDeep = season === 'autumn' ? '#8c4427' : '#2d5c38';
  const cMid = season === 'autumn' ? '#bf6934' : '#4a874d';
  const cLit = season === 'winter' ? '#e8f2fa' : season === 'autumn' ? '#e69b45' : '#73b366';

  pxCircle(ctx, x - 5, y - 5, 6, cOut);
  pxCircle(ctx, x + 5, y - 5, 6, cOut);
  pxCircle(ctx, x, y - 7, 7, cOut);

  pxCircle(ctx, x - 5, y - 5, 5, cDeep);
  pxCircle(ctx, x + 5, y - 5, 5, cDeep);
  pxCircle(ctx, x, y - 7, 6, cDeep);

  pxCircle(ctx, x - 4, y - 6, 4, cMid);
  pxCircle(ctx, x + 4, y - 6, 4, cMid);
  pxCircle(ctx, x, y - 8, 5, cMid);

  px(ctx, x - 5, y - 9, 4, 2, cLit);
  px(ctx, x + 1, y - 10, 4, 2, cLit);
  if (season === 'spring') {
    px(ctx, x - 3, y - 6, 2, 2, '#ffd4e3');
    px(ctx, x + 4, y - 7, 2, 2, '#fff5b8');
  }
}
