import { TILE, type BuildingPlacement } from '../data/pixelWorldData';
import type { Season } from '../types/game';
import { px, pxCircle, pxEllipse } from './pixelSprites';

function drawKawaraRoof(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  roofBase: string,
  roofHi: string,
  roofDark: string,
  season: Season,
  curved = true
) {
  px(ctx, x - 3, y + h, w + 6, 5, 'rgba(18, 12, 28, 0.42)');
  px(ctx, x - 4, y + 2, w + 8, h - 1, '#1d1f2b');
  px(ctx, x - 2, y, w + 4, h + 1, '#1d1f2b');

  for (let row = 0; row < h - 2; row += 4) {
    const inset = curved ? Math.max(0, Math.floor((1 - row / h) * 8)) : Math.floor((1 - row / h) * 4);
    px(ctx, x - 2 + inset, y + 1 + row, w + 4 - inset * 2, 4, roofBase);
    px(ctx, x - 2 + inset, y + 1 + row, w + 4 - inset * 2, 1, roofHi);
    px(ctx, x - 2 + inset, y + 4 + row, w + 4 - inset * 2, 1, roofDark);
    for (let tx = x + inset; tx < x + w - inset; tx += 6) {
      px(ctx, tx, y + 1 + row, 1, 3, roofDark);
    }
  }
  px(ctx, x + 8, y, w - 16, 4, '#232836');
  px(ctx, x + 9, y + 1, w - 18, 1, '#5d6880');

  if (curved) {
    px(ctx, x - 6, y + h - 4, 5, 4, '#1d1f2b');
    px(ctx, x - 5, y + h - 3, 4, 2, roofHi);
    px(ctx, x + w + 1, y + h - 4, 5, 4, '#1d1f2b');
    px(ctx, x + w + 1, y + h - 3, 4, 2, roofHi);
  }

  if (season === 'winter') {
    px(ctx, x + 4, y + 1, w - 8, 6, '#ebf3fa');
    px(ctx, x + 8, y + 1, w - 16, 2, '#ffffff');
    for (let sx = x + 6; sx < x + w - 10; sx += 10) {
      px(ctx, sx, y + 7, 6, 3, '#d7e5f2');
    }
  }
}

function drawWindow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  lit: boolean,
  isShoji = false,
  hasCurtain = false
) {
  px(ctx, x, y, w, h, '#26212b');
  if (lit) {
    px(ctx, x + 1, y + 1, w - 2, h - 2, isShoji ? '#ffca6b' : '#ffd982');
    px(ctx, x + 2, y + 2, w - 4, Math.floor((h - 4) * 0.65), '#fff4c4');
  } else {
    px(ctx, x + 1, y + 1, w - 2, h - 2, isShoji ? '#e6dac3' : '#43627d');
    if (hasCurtain) {
      px(ctx, x + 1, y + 1, 4, h - 2, '#d6c7b4');
      px(ctx, x + w - 5, y + 1, 4, h - 2, '#d6c7b4');
    }
    px(ctx, x + 2, y + 2, Math.max(2, w - 8), 3, isShoji ? '#f5eee0' : '#7ba6c4');
    px(ctx, x + 2, y + 5, 3, 3, isShoji ? '#f5eee0' : '#7ba6c4');
  }
  const midX = x + Math.floor(w / 2);
  const midY = y + Math.floor(h / 2);
  px(ctx, midX, y + 1, 1, h - 2, '#3a2d28');
  px(ctx, x + 1, midY, w - 2, 1, '#3a2d28');
  if (isShoji && w > 12) {
    px(ctx, x + Math.floor(w / 4), y + 1, 1, h - 2, '#4d3a2f');
    px(ctx, x + Math.floor((w * 3) / 4), y + 1, 1, h - 2, '#4d3a2f');
  }
  px(ctx, x - 1, y + h, w + 2, 2, '#594235');
}

function drawPixelSign(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  w: number,
  h: number,
  bg: string,
  border: string,
  text: string,
  lit: boolean
) {
  const x = Math.round(cx - w / 2);
  px(ctx, x - 1, y - 1, w + 2, h + 2, '#1e1924');
  px(ctx, x, y, w, h, bg);
  px(ctx, x + 1, y + 1, w - 2, 1, border);
  px(ctx, x + 1, y + h - 2, w - 2, 1, border);
  ctx.fillStyle = lit ? '#fff8e0' : '#f5f0e6';
  ctx.font = 'bold 8px "DotGothic16", "Noto Sans JP", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, Math.round(cx), Math.round(y + h / 2 + 0.5));
}

export function drawPixelBuilding(
  ctx: CanvasRenderingContext2D,
  b: BuildingPlacement,
  season: Season,
  lit: boolean,
  time: number
) {
  const x = b.tx * TILE;
  const baseY = (b.ty + b.fh) * TILE;
  const w = b.fw * TILE;
  const h = b.visualH * TILE;
  const topY = baseY - h;

  ctx.fillStyle = 'rgba(18, 13, 30, 0.36)';
  ctx.fillRect(x + 4, baseY - 4, w + 10, 12);

  if (b.kind === 'pagoda') {
    px(ctx, x - 4, baseY - 12, w + 8, 12, '#3d4047');
    px(ctx, x - 3, baseY - 11, w + 6, 10, '#8f8c82');
    for (let sx = x; sx < x + w; sx += 14) px(ctx, sx, baseY - 11, 1, 10, '#66645e');

    px(ctx, x + 4, baseY - 56, w - 8, 45, '#2b1818');
    px(ctx, x + 5, baseY - 55, w - 10, 43, '#b83d2c');
    for (let i = 0; i < 4; i++) drawWindow(ctx, x + 14 + i * 33, baseY - 46, 24, 30, lit, true);
    for (let i = 0; i < 5; i++) {
      px(ctx, x + 8 + i * 33, baseY - 55, 5, 44, '#8c281b');
      px(ctx, x + 9 + i * 33, baseY - 55, 2, 44, '#d9533f');
    }
    drawKawaraRoof(ctx, x - 6, baseY - 82, w + 12, 28, '#364152', '#526178', '#222936', season, true);

    const sw = w - 44;
    const sx = x + 22;
    px(ctx, sx, baseY - 112, sw, 32, '#2b1818');
    px(ctx, sx + 1, baseY - 111, sw - 2, 30, '#a83627');
    for (let i = 0; i < 3; i++) drawWindow(ctx, sx + 12 + i * 31, baseY - 105, 22, 20, lit, true);
    drawKawaraRoof(ctx, sx - 8, baseY - 140, sw + 16, 30, '#364152', '#526178', '#222936', season, true);
    px(ctx, x + w / 2 - 2, baseY - 150, 4, 11, '#d9ad48');
    px(ctx, x + w / 2 - 4, baseY - 146, 8, 2, '#f2cf6d');
    px(ctx, x + w / 2 - 4, baseY - 44, 8, 8, '#deb048');
    px(ctx, x + w / 2 - 1, baseY - 36, 2, 14, '#e8dcc8');
    return;
  }

  if (b.kind === 'pavilion') {
    px(ctx, x, baseY - 8, w, 8, '#5e3c28');
    px(ctx, x + 2, baseY - 7, w - 4, 4, '#85583c');
    px(ctx, x + 4, baseY - 44, 5, 38, '#4a2e1f');
    px(ctx, x + w - 9, baseY - 44, 5, 38, '#4a2e1f');
    drawWindow(ctx, x + 12, baseY - 40, w - 24, 28, lit, true);
    px(ctx, x + 18, baseY - 42, 6, 9, lit ? '#ffbe5c' : '#d48646');
    px(ctx, x + w - 24, baseY - 42, 6, 9, lit ? '#ffbe5c' : '#d48646');
    drawKawaraRoof(ctx, x - 4, baseY - 72, w + 8, 30, '#423a36', '#5e534d', '#292320', season, true);
    return;
  }

  if (b.kind === 'kurir_booth') {
    px(ctx, x, baseY - 5, w, 5, '#6b6a66');
    px(ctx, x, topY + 26, w, h - 30, '#24222c');
    px(ctx, x + 1, topY + 27, w - 2, h - 32, '#e8eef5');
    px(ctx, x + 4, baseY - 34, w - 8, 8, '#1f3654');
    for (let ax = x + 5; ax < x + w - 6; ax += 8) {
      px(ctx, ax, baseY - 33, 4, 6, '#2d6ea6');
      px(ctx, ax + 4, baseY - 33, 4, 6, '#f2f7fc');
    }
    drawWindow(ctx, x + 10, baseY - 26, w - 34, 18, lit, false);
    px(ctx, x + w - 20, baseY - 14, 12, 10, '#c7975c');
    px(ctx, x + w - 20, baseY - 14, 12, 2, '#deb278');
    px(ctx, x + w - 18, baseY - 22, 10, 8, '#b5844c');
    drawPixelSign(ctx, x + w / 2, topY + 34, 62, 13, '#1e4e7d', '#a2e4f5', '桜町宅配便', lit);
    drawKawaraRoof(ctx, x - 3, topY, w + 6, 26, '#2e4a69', '#456b94', '#1d3047', season, false);
    return;
  }

  if (b.kind === 'apato') {
    px(ctx, x, baseY - 6, w, 6, '#75736c');
    px(ctx, x, topY + 34, w, h - 38, '#28222a');
    px(ctx, x + 1, topY + 35, w - 2, h - 40, '#ebe2d3');
    for (let sy = topY + 42; sy < baseY - 8; sy += 8) px(ctx, x + 2, sy, w - 4, 1, '#d9ceb9');
    px(ctx, x + 2, baseY - 22, w - 4, 16, '#6e4c36');
    for (let kx = x + 4; kx < x + w - 4; kx += 5) px(ctx, kx, baseY - 22, 1, 16, '#4d3323');

    px(ctx, x + 1, topY + 35, 5, h - 40, '#5c3c28');
    px(ctx, x + w - 6, topY + 35, 5, h - 40, '#5c3c28');
    px(ctx, x + w - 3, topY + 34, 3, h - 36, '#5c6470');

    const doorX = x + Math.floor(w / 2) - 16;
    px(ctx, doorX - 2, baseY - 34, 36, 34, '#3b2419');
    px(ctx, doorX, baseY - 32, 32, 32, lit ? '#f2c87d' : '#7a5c44');
    px(ctx, doorX + 3, baseY - 28, 26, 20, lit ? '#ffe6a3' : '#c9b38b');
    px(ctx, doorX + 2, baseY - 8, 28, 8, '#a6ad6e');
    px(ctx, doorX + 20, baseY - 31, 11, 30, '#85583c');
    px(ctx, doorX + 22, baseY - 28, 7, 16, '#ebe4d5');

    drawWindow(ctx, x + 16, baseY - 32, 22, 20, lit, false, true);
    drawWindow(ctx, x + w - 38, baseY - 32, 22, 20, lit, false, true);
    px(ctx, x + 8, baseY - 12, 14, 10, '#d8dde3');
    px(ctx, x + 10, baseY - 10, 6, 6, '#48505c');
    px(ctx, doorX - 12, baseY - 15, 7, 11, '#c43b3b');
    px(ctx, doorX - 11, baseY - 13, 5, 2, '#241c24');

    px(ctx, x - 2, topY + 76, w + 4, 6, '#5c3c28');
    px(ctx, x - 2, topY + 76, w + 4, 2, '#8a5d3e');
    drawWindow(ctx, x + 18, topY + 46, 22, 24, lit, false, true);
    drawWindow(ctx, x + Math.floor(w / 2) - 11, topY + 46, 22, 24, lit, false, true);
    drawWindow(ctx, x + w - 40, topY + 46, 22, 24, lit, false, true);
    px(ctx, x + 2, topY + 64, w - 4, 2, '#424b59');
    for (let rx = x + 6; rx < x + w - 6; rx += 10) px(ctx, rx, topY + 64, 2, 13, '#424b59');
    const wave = Math.round(Math.sin(time * 3.2));
    px(ctx, x + 46, topY + 54, 10, 11 + wave, '#e8f2fa');
    px(ctx, x + 48, topY + 56, 6, 4, '#92c0e8');
    px(ctx, x + 60, topY + 55, 10, 10 - wave, '#ffd6e2');
    px(ctx, x + 62, topY + 57, 6, 4, '#f09bb4');

    drawPixelSign(ctx, x + w - 42, topY + 84, 58, 14, '#243a5e', '#d6c39c', '桜荘アパート', lit);
    drawKawaraRoof(ctx, x - 4, topY, w + 8, 36, '#364559', '#516680', '#232e3d', season, true);
    return;
  }

  if (b.kind === 'sento') {
    // Tall Traditional Brick Bathhouse Chimney rising cleanly behind left roofline
    px(ctx, x + 10, topY - 38, 16, 48, '#2b2220');
    px(ctx, x + 11, topY - 37, 14, 46, '#9e6b5b');
    px(ctx, x + 11, topY - 37, 5, 46, '#ba8473');
    for (let cy = topY - 32; cy < topY + 4; cy += 6) px(ctx, x + 11, cy, 14, 1, '#6e4539');
    px(ctx, x + 9, topY - 40, 18, 4, '#473936');

    // Stone Foundation + Timber-Framed Plaster Facade (Compact, rich & ZERO blank wall!)
    px(ctx, x, baseY - 6, w, 6, '#6e6b64');
    px(ctx, x, topY + 34, w, h - 38, '#261e24');
    px(ctx, x + 1, topY + 35, w - 2, h - 40, '#e8dcc8');
    // Dark Cedar Wainscoting & Vertical Koshi Timber Slats
    px(ctx, x + 2, baseY - 26, w - 4, 20, '#593b29');
    for (let kx = x + 4; kx < x + w - 4; kx += 5) px(ctx, kx, baseY - 26, 1, 20, '#3b2518');
    // Corner Structural Pillars + Decorative Crossbeam
    px(ctx, x + 1, topY + 35, 5, h - 40, '#4a2f20');
    px(ctx, x + w - 6, topY + 35, 5, h - 40, '#4a2f20');
    px(ctx, x + 2, topY + 54, w - 4, 3, '#4a2f20');

    // Glowing Shoji Bathhouse Windows (Left & Right) + Upper Transom Lattice
    drawWindow(ctx, x + 12, baseY - 48, 28, 22, lit, true);
    drawWindow(ctx, x + w - 40, baseY - 48, 28, 22, lit, true);
    // Warm Paper Lanterns flanking entrance!
    for (const lx of [x + 44, x + w - 52]) {
      px(ctx, lx, baseY - 34, 8, 12, '#2e1515');
      px(ctx, lx + 1, baseY - 33, 6, 10, lit ? '#ffbc5c' : '#e69b4c');
      px(ctx, lx + 2, baseY - 31, 4, 6, '#fff2c2');
    }

    // Center Wooden Entrance Porch + Flowing Indigo "ゆ" Noren Curtains!
    const doorCx = x + Math.floor(w / 2);
    px(ctx, doorCx - 24, baseY - 34, 48, 34, '#362116');
    px(ctx, doorCx - 22, baseY - 32, 44, 32, lit ? '#f2c87d' : '#785a42');
    const nw = Math.round(Math.sin(time * 2.8));
    for (let i = 0; i < 4; i++) {
      px(ctx, doorCx - 22 + i * 11, baseY - 32, 10, 15 + (i % 2 === 0 ? nw : -nw), '#224a78');
      px(ctx, doorCx - 20 + i * 11, baseY - 27, 6, 4, '#f0f5fa');
    }
    // Iconic Curved Karahafu Entrance Porch Roof + Crisp Signboard!
    drawKawaraRoof(ctx, doorCx - 30, baseY - 48, 60, 16, '#2d394a', '#495b73', '#1c2430', season, true);
    drawPixelSign(ctx, doorCx, topY + 42, 54, 14, '#1f426e', '#a2e4f5', 'さくら湯', lit);
    drawKawaraRoof(ctx, x - 5, topY, w + 10, 36, '#344052', '#4f5e75', '#212936', season, true);
    return;
  }

  const styles: Record<
    string,
    { wall: string; roof: [string, string, string]; awning: string; signBg: string; signText: string; hasNoren?: boolean }
  > = {
    konbini: { wall: '#f2f0eb', roof: ['#2a3d4a', '#405d70', '#1c2933'], awning: '#1f8564', signBg: '#196e52', signText: 'さくらマート' },
    ramen: { wall: '#e3d1b8', roof: ['#45322e', '#664a44', '#2b1e1b'], awning: '#8c2924', signBg: '#8c2222', signText: '麺屋はなび', hasNoren: true },
    cafe: { wall: '#e8ddd0', roof: ['#4a3a32', '#6b5448', '#2e241f'], awning: '#7a4b30', signBg: '#4d3426', signText: '喫茶こもれび' },
    bookstore: { wall: '#ebe4d8', roof: ['#313e52', '#4b5c78', '#1f2836'], awning: '#2e578c', signBg: '#274978', signText: '本屋・青空' },
    house_a: { wall: '#e6dccd', roof: ['#384252', '#526075', '#242b36'], awning: '#6b4d38', signBg: '', signText: '' },
    house_b: { wall: '#ded4c5', roof: ['#4d3b38', '#6e5550', '#302422'], awning: '#4e6352', signBg: '', signText: '' },
  };
  const st = styles[b.kind] ?? styles.house_a;

  // SOUTH-ROW NORTH-FACING BUILDINGS (Bookstore & South Houses face the sidewalk cleanly — ZERO doors in grass!)
  if (b.facing === 'north') {
    // 1. Cozy North Street-Facing Entrance Awning & Signboard right along the South Sidewalk!
    if (st.signText) {
      px(ctx, x + 12, topY + 2, w - 24, 12, '#1f2836');
      for (let ax = x + 13; ax < x + w - 14; ax += 8) {
        px(ctx, ax, topY + 3, 4, 8, st.awning);
        px(ctx, ax + 4, topY + 3, 4, 8, '#f5efe6');
      }
      // Illuminated entryway welcome mat on sidewalk
      px(ctx, x + Math.floor(w / 2) - 14, topY - 4, 28, 7, '#2d4973');
      px(ctx, x + Math.floor(w / 2) - 12, topY - 3, 24, 5, lit ? '#ffe6a3' : '#a8c2d9');
    } else {
      // Residential north entry porch canopy facing the sidewalk
      px(ctx, x + Math.floor(w / 2) - 14, topY + 2, 28, 8, '#3b261b');
      px(ctx, x + Math.floor(w / 2) - 12, topY + 3, 24, 5, '#6e4934');
      px(ctx, x + Math.floor(w / 2) - 10, topY - 3, 20, 6, '#9e9b92');
    }

    // 2. Main Rear Wall (facing south grass — backyard windows + wooden fence, NO awkward door into grass!)
    px(ctx, x, baseY - 6, w, 6, '#75726b');
    px(ctx, x, topY + 46, w, h - 50, '#26202a');
    px(ctx, x + 1, topY + 47, w - 2, h - 52, st.wall);
    px(ctx, x + 2, baseY - 18, w - 4, 12, '#5c3f2e');
    for (let kx = x + 4; kx < x + w - 4; kx += 5) px(ctx, kx, baseY - 18, 1, 12, '#3d281c');
    px(ctx, x + 1, topY + 47, 4, h - 52, '#4a3022');
    px(ctx, x + w - 5, topY + 47, 4, h - 52, '#4a3022');

    // Rear upper windows + backyard AC unit + cozy wooden garden fence along south edge!
    drawWindow(ctx, x + 16, topY + 56, 22, 18, lit, false, true);
    drawWindow(ctx, x + w - 38, topY + 56, 22, 18, lit, false, true);
    if (w > 130) drawWindow(ctx, x + Math.floor(w / 2) - 11, topY + 56, 22, 18, lit, false, true);
    px(ctx, x + 10, baseY - 11, 14, 9, '#d8dde3');
    px(ctx, x + 12, baseY - 9, 6, 5, '#48505c');
    // Low wooden backyard garden fence & planter box
    px(ctx, x + 28, baseY - 9, w - 38, 7, '#4a3020');
    for (let fx = x + 30; fx < x + w - 12; fx += 6) px(ctx, fx, baseY - 8, 4, 5, '#85583c');

    // 3. Pitched Kawara Roof + North-Facing Shop Signboard clearly visible from the street!
    drawKawaraRoof(ctx, x - 4, topY + 10, w + 8, 38, st.roof[0], st.roof[1], st.roof[2], season, true);
    if (st.signText) {
      drawPixelSign(ctx, x + w / 2, topY + 18, Math.min(w - 14, 72), 14, st.signBg, '#e6d5b8', st.signText, lit);
    }
    return;
  }

  px(ctx, x, baseY - 6, w, 6, '#75726b');
  px(ctx, x, topY + 32, w, h - 36, '#26202a');
  px(ctx, x + 1, topY + 33, w - 2, h - 38, st.wall);
  px(ctx, x + 2, baseY - 22, w - 4, 16, '#5c3f2e');
  for (let kx = x + 4; kx < x + w - 4; kx += 5) px(ctx, kx, baseY - 22, 1, 16, '#3d281c');
  px(ctx, x + 1, topY + 33, 4, h - 38, '#4a3022');
  px(ctx, x + w - 5, topY + 33, 4, h - 38, '#4a3022');

  drawWindow(ctx, x + 16, topY + 42, 22, 20, lit, b.kind === 'ramen', b.kind !== 'ramen');
  drawWindow(ctx, x + w - 38, topY + 42, 22, 20, lit, b.kind === 'ramen', b.kind !== 'ramen');
  if (w > 130) drawWindow(ctx, x + Math.floor(w / 2) - 11, topY + 42, 22, 20, lit, false, true);

  if (st.signText) {
    px(ctx, x + 6, baseY - 38, w - 12, 10, '#241c24');
    for (let ax = x + 7; ax < x + w - 7; ax += 8) {
      px(ctx, ax, baseY - 37, 4, 8, st.awning);
      px(ctx, ax + 4, baseY - 37, 4, 8, b.kind === 'konbini' ? '#f08a35' : '#f5efe6');
    }
    drawWindow(ctx, x + 12, baseY - 28, w - 24, 22, lit || b.kind === 'konbini', b.kind === 'ramen');

    if (b.kind === 'konbini') {
      for (let sx = x + 16; sx < x + w - 22; sx += 14) {
        px(ctx, sx, baseY - 18, 10, 4, '#54b878');
        px(ctx, sx + 2, baseY - 12, 8, 4, '#f0786c');
      }
    } else if (b.kind === 'bookstore') {
      const bookCols = ['#c94a4a', '#4a7cc9', '#d9a441', '#4aa86d', '#8c5eb8'];
      for (let bx = x + 18; bx < x + w - 20; bx += 5) {
        px(ctx, bx, baseY - 17, 3, 9, bookCols[(bx >> 2) % bookCols.length]);
      }
    } else if (b.kind === 'cafe') {
      px(ctx, x + 10, baseY - 14, 12, 13, '#3b2419');
      px(ctx, x + 12, baseY - 12, 8, 9, '#23302b');
      px(ctx, x + 13, baseY - 10, 6, 1, '#f2ead8');
      px(ctx, x + 13, baseY - 7, 5, 1, '#ffb7c5');
    }

    if (st.hasNoren) {
      const nw = Math.round(Math.sin(time * 3.1));
      for (let i = 0; i < 4; i++) {
        px(ctx, x + Math.floor(w / 2) - 22 + i * 11, baseY - 29, 9, 12 + (i % 2 === 0 ? nw : -nw), '#a62626');
        px(ctx, x + Math.floor(w / 2) - 20 + i * 11, baseY - 25, 5, 3, '#f7eee0');
      }
      for (const lx of [x + 12, x + w - 20]) {
        px(ctx, lx, baseY - 31, 8, 12, '#3b1515');
        px(ctx, lx + 1, baseY - 30, 6, 10, lit ? '#ff6448' : '#cf3d2e');
        px(ctx, lx + 2, baseY - 28, 4, 6, lit ? '#ffe6a3' : '#e85b42');
      }
    }
    drawPixelSign(ctx, x + w / 2, topY + 66, Math.min(w - 14, 72), 14, st.signBg, '#e6d5b8', st.signText, lit);
  } else {
    px(ctx, x + Math.floor(w / 2) - 10, baseY - 28, 20, 26, '#3d271c');
    px(ctx, x + Math.floor(w / 2) - 8, baseY - 26, 16, 24, '#7d5438');
    drawWindow(ctx, x + 12, baseY - 28, 18, 16, lit, true);
    drawWindow(ctx, x + w - 30, baseY - 28, 18, 16, lit, true);
  }

  if (b.kind === 'konbini') {
    px(ctx, x - 3, topY + 12, w + 6, 22, '#242b36');
    px(ctx, x - 2, topY + 13, w + 4, 18, '#e8edf2');
    px(ctx, x - 2, topY + 23, w + 4, 4, '#218766');
    px(ctx, x - 2, topY + 27, w + 4, 3, '#eb8938');
  } else {
    drawKawaraRoof(ctx, x - 4, topY, w + 8, 34, st.roof[0], st.roof[1], st.roof[2], season, true);
  }
}

/**
 * POST-MULTIPLY EMISSIVE ARCHITECTURE PASS (Blue Hour & Night!)
 * Re-renders lit windows, glowing shopfronts, neon Kanban signs & red Chochin lanterns
 * AFTER the blue-hour darkness layer so they genuinely illuminate the street!
 */
export function drawBuildingEmissivePass(ctx: CanvasRenderingContext2D, b: BuildingPlacement) {
  const x = b.tx * TILE;
  const baseY = (b.ty + b.fh) * TILE;
  const w = b.fw * TILE;
  const h = b.visualH * TILE;
  const topY = baseY - h;

  const paintGlowPane = (ctx: CanvasRenderingContext2D, gx: number, gy: number, gw: number, gh: number, fill: string, core: string) => {
    px(ctx, gx, gy, gw, gh, '#2b201c');
    px(ctx, gx + 1, gy + 1, gw - 2, gh - 2, fill);
    px(ctx, gx + 2, gy + 2, gw - 4, Math.max(2, Math.floor((gh - 4) * 0.68)), core);
    px(ctx, gx + Math.floor(gw / 2), gy + 1, 1, gh - 2, 'rgba(65,42,28,0.62)');
    px(ctx, gx + 1, gy + Math.floor(gh / 2), gw - 2, 1, 'rgba(65,42,28,0.62)');
  };

  // Warm light spilling onto sidewalk directly below glowing storefronts!
  const paintSidewalkSpill = (sx: number, sw: number, colRgba: string) => {
    const g = ctx.createLinearGradient(0, baseY - 2, 0, baseY + 24);
    g.addColorStop(0, colRgba);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(sx, baseY - 2, sw, 26);
  };

  if (b.kind === 'konbini') {
    // Only right upper apartment window lit (natural lived-in asymmetry!)
    paintGlowPane(ctx, x + w - 38, topY + 42, 22, 20, '#ffce70', '#fff3c4');
    // Bright crisp 24h Konbini showcase glass + cyan-white spill onto sidewalk!
    paintGlowPane(ctx, x + 12, baseY - 28, w - 24, 22, '#c7faec', '#f2fffb');
    paintSidewalkSpill(x + 8, w - 16, 'rgba(180, 250, 232, 0.36)');
    drawPixelSign(ctx, x + w / 2, topY + 66, Math.min(w - 14, 72), 14, '#1b8a66', '#b8ffe6', 'さくらマート', true);
  } else if (b.kind === 'ramen') {
    // Left upper window warm golden lit, right dark/curtained!
    paintGlowPane(ctx, x + 16, topY + 42, 22, 20, '#ffc766', '#fff0b8');
    // Warm amber ramen shopfront + red chochin glow spilling onto sidewalk!
    paintGlowPane(ctx, x + 12, baseY - 28, w - 24, 22, '#ffbc5e', '#ffefb8');
    paintSidewalkSpill(x + 8, w - 16, 'rgba(255, 168, 92, 0.44)');
    drawPixelSign(ctx, x + w / 2, topY + 66, Math.min(w - 14, 72), 14, '#b82a2a', '#ffe0a3', '麺屋はなび', true);
    for (const lx of [x + 12, x + w - 20]) {
      px(ctx, lx + 1, baseY - 30, 6, 10, '#ff6845');
      px(ctx, lx + 2, baseY - 28, 4, 6, '#fff2ba');
    }
  } else if (b.kind === 'cafe') {
    // Right upper window lit warmly; left dark
    paintGlowPane(ctx, x + w - 38, topY + 42, 22, 20, '#ffcb70', '#fff0ba');
    paintGlowPane(ctx, x + 12, baseY - 28, w - 24, 22, '#ffc96e', '#fff2bf');
    paintSidewalkSpill(x + 8, w - 16, 'rgba(255, 198, 118, 0.38)');
    drawPixelSign(ctx, x + w / 2, topY + 66, Math.min(w - 14, 72), 14, '#6e452e', '#ffe0a8', '喫茶こもれび', true);
  } else if (b.kind === 'bookstore') {
    paintGlowPane(ctx, x + 16, topY + 42, 22, 20, '#ffd480', '#fff4c4');
    paintGlowPane(ctx, x + 12, baseY - 28, w - 24, 22, '#ffd685', '#fff5cc');
    paintSidewalkSpill(x + 8, w - 16, 'rgba(255, 210, 132, 0.32)');
    drawPixelSign(ctx, x + w / 2, topY + 66, Math.min(w - 14, 72), 14, '#2d5c9e', '#c7e9ff', '本屋・青空', true);
  } else if (b.kind === 'apato') {
    // Player's room & one neighbor lit; middle window dark for realism
    paintGlowPane(ctx, x + 18, topY + 46, 22, 24, '#ffcf78', '#fff2bf');
    paintGlowPane(ctx, x + w - 40, topY + 46, 22, 24, '#ffcf78', '#fff2bf');
    paintGlowPane(ctx, x + 16, baseY - 32, 22, 20, '#ffcb70', '#fff0ba');
    paintSidewalkSpill(x + Math.floor(w / 2) - 18, 36, 'rgba(255, 204, 128, 0.35)');
    drawPixelSign(ctx, x + w - 42, topY + 84, 58, 14, '#2b4a7a', '#ffe8ba', '桜荘アパート', true);
  } else if (b.kind === 'sento') {
    paintGlowPane(ctx, x + 12, baseY - 48, 28, 22, '#ffc766', '#ffefb8');
    paintGlowPane(ctx, x + w - 40, baseY - 48, 28, 22, '#ffc766', '#ffefb8');
    paintSidewalkSpill(x + 24, w - 48, 'rgba(255, 192, 114, 0.38)');
    drawPixelSign(ctx, x + w / 2, topY + 42, 54, 14, '#2b558a', '#b8f0ff', 'さくら湯', true);
  } else if (b.kind === 'kurir_booth') {
    paintGlowPane(ctx, x + 10, baseY - 26, w - 34, 18, '#c7ecff', '#f0fbff');
    paintSidewalkSpill(x + 8, w - 16, 'rgba(155, 224, 255, 0.3)');
    drawPixelSign(ctx, x + w / 2, topY + 34, 62, 13, '#256099', '#b8f0ff', '桜町宅配便', true);
  } else if (b.kind === 'pagoda') {
    for (let i = 0; i < 4; i++) paintGlowPane(ctx, x + 14 + i * 33, baseY - 46, 24, 30, '#ffc65c', '#ffefb3');
    for (let i = 0; i < 3; i++) paintGlowPane(ctx, x + 34 + i * 31, baseY - 105, 22, 20, '#ffc65c', '#ffefb3');
  } else if (b.kind === 'pavilion') {
    paintGlowPane(ctx, x + 12, baseY - 40, w - 24, 28, '#ffc863', '#fff0b8');
  } else {
    // Only one cozy window lit on residential houses
    paintGlowPane(ctx, x + 16, topY + 42, 22, 20, '#ffcb70', '#fff0ba');
    paintGlowPane(ctx, x + 12, baseY - 28, 18, 16, '#ffcb70', '#fff0ba');
  }
}

/**
 * Enhanced Arched Japanese Drum Bridge (Taikobashi) — clear arch shading gradient + curved side beam + water shadow!
 */
export function drawPixelBridge(ctx: CanvasRenderingContext2D, tx: number, ty: number) {
  const x = tx * TILE;
  const y = ty * TILE;
  const w = 5 * TILE;
  const h = 8 * TILE;

  // Curved Arch Shadow falling into river water on east/right side!
  for (let py = 8; py < h - 6; py += 4) {
    const norm = Math.abs(py / h - 0.5) * 2;
    const shadowSpread = Math.round((1 - norm * norm) * 14);
    ctx.fillStyle = 'rgba(10, 22, 36, 0.42)';
    ctx.fillRect(x + w - 2, y + py, 6 + shadowSpread, 4);
  }

  // Arched Side Timber Fascia & Stone Abutments
  px(ctx, x - 2, y - 3, w + 4, 6, '#5c5b57');
  px(ctx, x - 2, y + h - 3, w + 4, 6, '#5c5b57');

  // Strong 5-band light-to-shadow arch plank gradation (bright sunlit apex -> deep shaded approaches!)
  for (let py = 0; py < h; py += 5) {
    const norm = Math.abs(py / h - 0.5) * 2; // 0 = top crest, 1 = bridge foot
    const archLift = Math.round((1 - norm * norm) * 7);
    const col =
      norm < 0.22
        ? '#d49d6a'
        : norm < 0.45
          ? '#bd8555'
          : norm < 0.72
            ? '#99653d'
            : '#6e4528';
    const deckX = x + 4;
    const deckW = w - 8;
    // Plank body + dark wooden underside lip revealing arch height!
    px(ctx, deckX, y + py - archLift, deckW, 4, col);
    px(ctx, deckX, y + py - archLift + 4, deckW, 1, '#472a18');
    // Subtle wood plank grain highlight at crest
    if (norm < 0.35) px(ctx, deckX + 4, y + py - archLift, deckW - 8, 1, '#e8b884');
  }

  // Curved Vermilion Handrails + Dark Structural Arch Under-Beam + Golden Giboshi Finials
  for (let py = 0; py <= h; py += 3) {
    const norm = Math.abs(py / h - 0.5) * 2;
    const archLift = Math.round((1 - norm * norm) * 8);
    for (const rx of [x + 1, x + w - 6]) {
      // Dark curved timber arch support visible beneath handrail
      px(ctx, rx, y + py - archLift + 1, 5, 4, '#3b2116');
      // Vermilion railing bar
      px(ctx, rx, y + py - archLift - 5, 5, 5, '#2b1212');
      px(ctx, rx + 1, y + py - archLift - 4, 3, 4, norm < 0.4 ? '#e0533f' : '#b83827');
    }
  }
  for (let py = 0; py <= h; py += 24) {
    const norm = Math.abs(py / h - 0.5) * 2;
    const archLift = Math.round((1 - norm * norm) * 8);
    for (const rx of [x + 1, x + w - 6]) {
      px(ctx, rx - 1, y + py - archLift - 9, 7, 10, '#2b1212');
      px(ctx, rx, y + py - archLift - 8, 5, 8, '#d94c38');
      px(ctx, rx + 1, y + py - archLift - 11, 3, 3, '#f2d36b'); // gleaming bronze giboshi!
    }
  }
}

export function drawEkimaeStation(
  ctx: CanvasRenderingContext2D,
  season: Season,
  lit: boolean,
  time: number
) {
  const sx = 54 * TILE;
  const sy = 5 * TILE;
  const pw = 27 * TILE;
  const trackLeft = sx - 44;
  const trackRight = 84 * TILE; // Extends seamlessly all the way to East Map Edge!
  const trackW = trackRight - trackLeft;

  // 1. Continuous Ballast Gravel Bed, Wooden Sleepers & Steel Rails from West Tunnel to East Tunnel!
  px(ctx, trackLeft, sy - 4, trackW, 70, '#4c4944');
  px(ctx, trackLeft, sy, trackW, 62, '#5e5a54');
  for (let rx = trackLeft + 4; rx < trackRight; rx += 12) {
    px(ctx, rx, sy + 14, 5, 34, '#7d7870');
  }
  px(ctx, trackLeft, sy + 20, trackW, 3, '#aeb6bf');
  px(ctx, trackLeft, sy + 40, trackW, 3, '#aeb6bf');

  // 2. Smoothly Entering/Departing Chuo Line Train Clipped Cleanly Between West & East Tunnel Mouths!
  const cycle = time % 18;
  let trainOffset = 0;
  if (cycle < 3.5) {
    const p = cycle / 3.5;
    trainOffset = -(1 - p) * (1 - p) * 440;
  } else if (cycle > 13.5) {
    const p = (cycle - 13.5) / 4.5;
    trainOffset = p * p * 540;
  }

  const tx = Math.round(sx + 24 + trainOffset);
  const ty = sy + 6;
  ctx.save();
  ctx.beginPath();
  ctx.rect(trackLeft + 18, sy - 8, trackW - 36, 72);
  ctx.clip();

  for (let car = 0; car < 2; car++) {
    const cx = tx + car * 176;
    const cw = 168;
    ctx.fillStyle = 'rgba(14, 16, 22, 0.45)';
    ctx.fillRect(cx + 2, ty + 46, cw, 6);
    px(ctx, cx, ty, cw, 48, '#262b33');
    px(ctx, cx + 1, ty + 1, cw - 2, 16, '#aeb6bf');
    px(ctx, cx + 1, ty + 17, cw - 2, 29, '#dce1e8');
    px(ctx, cx + 28, ty + 3, 38, 10, '#8d96a1');
    px(ctx, cx + 102, ty + 3, 38, 10, '#8d96a1');
    px(ctx, cx + 1, ty + 18, cw - 2, 3, '#e35424');
    px(ctx, cx + 1, ty + 38, cw - 2, 4, '#e35424');
    for (let d = 0; d < 4; d++) {
      const dx = cx + 12 + d * 40;
      px(ctx, dx, ty + 22, 18, 22, '#3a424d');
      px(ctx, dx + 1, ty + 23, 7, 13, lit ? '#ffe4a3' : '#2f455c');
      px(ctx, dx + 10, ty + 23, 7, 13, lit ? '#ffe4a3' : '#2f455c');
      if (d < 3) {
        px(ctx, dx + 21, ty + 23, 16, 12, lit ? '#ffeaad' : '#293d52');
        px(ctx, dx + 22, ty + 24, 5, 4, '#7aa4bf');
      }
    }
    if (car === 1) px(ctx, cx + cw - 5, ty + 32, 4, 5, '#fff4b8');
  }
  ctx.restore();

  // 3. West & East Concrete-and-Stone Railway Tunnel Portals (Train smoothly enters/exits tunnels!)
  for (const portalX of [trackLeft - 2, trackRight - 22]) {
    px(ctx, portalX, sy - 10, 24, 78, '#32363d');
    px(ctx, portalX + 2, sy - 8, 20, 74, '#6e737a');
    px(ctx, portalX + 2, sy - 8, 20, 4, '#9ea4ad');
    // Dark tunnel arch mouth
    px(ctx, portalX + 4, sy + 6, 16, 52, '#17191f');
    // Top concrete arch keystone & grassy hillside cap
    px(ctx, portalX, sy - 12, 24, 6, season === 'winter' ? '#e6eff7' : '#4a7a42');
  }

  // 4. Grounded Concrete Passenger Platform + End Safety Fences + Ticket Gate Booth!
  const py = sy + 64;
  px(ctx, sx - 2, py, pw + 4, 98, '#3d3c38');
  for (let gx = sx; gx < sx + pw; gx += 16) {
    for (let gy = py + 4; gy < py + 92; gy += 16) {
      const v = ((gx * 7 + gy * 13) % 3) * 6;
      px(ctx, gx + 1, gy + 1, 14, 14, `rgb(${156 + v},${151 + v},${142 + v})`);
    }
  }
  // Yellow Tactile Paving Strip (Tenji Block)
  px(ctx, sx + 4, py + 12, pw - 8, 8, '#d4ab35');
  for (let bx = sx + 7; bx < sx + pw - 8; bx += 6) {
    px(ctx, bx, py + 14, 2, 2, '#f0ce59');
    px(ctx, bx + 2, py + 17, 2, 2, '#9e7c1c');
  }
  // Platform Safety Screen Gates
  for (let gx = sx + 8; gx < sx + pw - 22; gx += 42) {
    px(ctx, gx, py - 4, 16, 12, '#bcc2c9');
    px(ctx, gx + 1, py - 1, 14, 2, '#d44528');
    px(ctx, gx + 16, py - 2, 22, 8, 'rgba(150, 195, 220, 0.55)');
    px(ctx, gx + 16, py + 1, 22, 2, '#d44528');
  }

  // Proper East & West End Steel Safety Railings + Caution Striping (Platform never looks abruptly sliced off!)
  for (const fx of [sx - 2, sx + pw - 4]) {
    px(ctx, fx, py + 2, 6, 94, '#2a2e36');
    for (let fy = py + 4; fy < py + 92; fy += 10) {
      px(ctx, fx + 1, fy, 4, 5, '#e8bf38');
      px(ctx, fx + 1, fy + 5, 4, 5, '#2b2e36');
    }
  }

  // Compact JR Ticket Gate Booth (改札口) on West Platform Entry
  px(ctx, sx + 8, py + 56, 40, 28, '#28303d');
  px(ctx, sx + 10, py + 58, 36, 24, '#e3e8ee');
  px(ctx, sx + 12, py + 60, 32, 10, '#36699e');
  px(ctx, sx + 14, py + 62, 28, 6, lit ? '#ffebad' : '#9cc8e6');
  px(ctx, sx + 12, py + 74, 12, 6, '#218766'); // IC Suica gate light

  drawPixelSign(ctx, sx + 128, py + 24, 72, 16, '#1f252e', '#e35424', '3 中央線 桜町', lit);
  drawPixelSign(ctx, sx + 258, py + 24, 72, 16, '#14171c', '#4ce880', '快速 17:28 東京', true);

  for (let cx = sx + 64; cx < sx + pw - 24; cx += 96) {
    px(ctx, cx, py + 38, 10, 24, '#363b45');
    px(ctx, cx + 1, py + 39, 8, 22, '#cfc9be');
    px(ctx, cx + 1, py + 48, 8, 3, '#7ea38e');
    if (season === 'winter') px(ctx, cx, py + 38, 10, 2, '#edf4fa');
  }
}

/**
 * COMPLETELY POLISHED APATO TATAMI INTERIOR (Crisp outlines, textured wood/fabric, contact shadows, warm indoor lighting!)
 */
export function drawApatoInteriorBase(
  ctx: CanvasRenderingContext2D,
  timeOfDay: string,
  weather: string,
  lit: boolean,
  time: number
) {
  const rx = 3 * TILE;
  const ry = 3 * TILE;
  const rw = 14 * TILE;
  const rh = 11 * TILE;

  // Outer Dark-Cedar Architectural Frame
  px(ctx, rx - 10, ry - 10, rw + 20, rh + 20, '#181120');
  px(ctx, rx - 6, ry - 6, rw + 12, rh + 12, '#4a3123');
  px(ctx, rx - 4, ry - 4, rw + 8, rh + 8, '#734d36');

  // Warm Cedar Perimeter Floorboards
  px(ctx, rx, ry + 40, rw, rh - 40, '#8c5f3f');
  for (let fy = ry + 42; fy < ry + rh; fy += 6) px(ctx, rx, fy, rw, 1, '#6e492f');

  // 6 Richly Woven Japanese Tatami Mats with Dark Green Brocade Borders (Heri)
  for (let my = 0; my < 2; my++) {
    for (let mx = 0; mx < 3; mx++) {
      const tx = rx + 8 + mx * 69;
      const ty = ry + 44 + my * 60;
      px(ctx, tx, ty, 67, 58, '#294030');
      px(ctx, tx + 3, ty + 3, 61, 52, (mx + my) % 2 === 0 ? '#c7cc85' : '#bcc27a');
      for (let sy = ty + 5; sy < ty + 53; sy += 3) {
        px(ctx, tx + 4, sy, 59, 1, 'rgba(116, 124, 66, 0.24)');
      }
      // Subtle tatami rim specular
      px(ctx, tx + 3, ty + 3, 61, 2, 'rgba(255, 250, 215, 0.24)');
    }
  }

  // North Shikkui Plaster Wall + Cedar Wainscoting + Exposed Structural Pillars
  px(ctx, rx, ry, rw, 44, '#ede3d1');
  px(ctx, rx, ry + 32, rw, 12, '#875b3e');
  px(ctx, rx, ry + 30, rw, 2, '#5c3d28');
  for (let pxCol = rx; pxCol <= rx + rw - 4; pxCol += 56) {
    px(ctx, pxCol, ry, 5, 44, '#5c3d28');
    px(ctx, pxCol + 1, ry, 2, 44, '#7d5438');
  }

  // Hanging Japanese Calligraphy Scroll (Kakejiku)
  px(ctx, rx + 58, ry + 4, 16, 25, '#2b1b14');
  px(ctx, rx + 59, ry + 5, 14, 23, '#785a44');
  px(ctx, rx + 61, ry + 7, 10, 19, '#f7f1e1');
  px(ctx, rx + 64, ry + 10, 4, 4, '#241c24');
  px(ctx, rx + 63, ry + 16, 6, 4, '#241c24');
  px(ctx, rx + 68, ry + 22, 2, 2, '#c93b3b');

  // Shoji Window showing live outside sky + sakura branch!
  const skyCol =
    timeOfDay === 'night'
      ? '#1d2d57'
      : timeOfDay === 'blue_hour'
        ? '#5b6eab'
        : weather === 'rain'
          ? '#8fa4ba'
          : '#9ed8f7';
  px(ctx, rx + 82, ry + 4, 58, 26, '#2b1b14');
  px(ctx, rx + 84, ry + 6, 54, 22, skyCol);
  px(ctx, rx + 86, ry + 7, 12, 7, '#ffc4d9');
  px(ctx, rx + 124, ry + 8, 10, 6, '#ffc4d9');
  px(ctx, rx + 110, ry + 6, 2, 22, '#4f3526');
  px(ctx, rx + 84, ry + 16, 54, 2, '#4f3526');

  // 1. DETAILED WOODEN WARDROBE (FUSUMA / CLOSET) — Top Left with Cast Shadow & Outlines
  px(ctx, rx + 12, ry + 50, 44, 5, 'rgba(24, 16, 28, 0.35)');
  px(ctx, rx + 10, ry + 6, 44, 46, '#211410');
  px(ctx, rx + 12, ry + 8, 40, 42, '#855739');
  // Wood plank grain lines
  for (let wy = ry + 12; wy < ry + 48; wy += 6) px(ctx, rx + 32, wy, 18, 1, '#6b442b');
  // Open left bay showing neatly hung student outfits + wooden rod!
  px(ctx, rx + 13, ry + 10, 17, 38, '#332018');
  px(ctx, rx + 14, ry + 14, 15, 2, '#b0b8c4'); // steel hanger rod
  px(ctx, rx + 15, ry + 16, 5, 20, '#faf7f2'); // summer uniform
  px(ctx, rx + 15, ry + 16, 5, 4, '#2b4a78');  // sailor collar
  px(ctx, rx + 21, ry + 16, 4, 20, '#5a82a8'); // casual jacket
  px(ctx, rx + 26, ry + 16, 4, 22, '#f09eb7'); // sakura yukata!
  // Right closed cedar door with brass handle
  px(ctx, rx + 31, ry + 10, 20, 38, '#966544');
  px(ctx, rx + 32, ry + 11, 18, 36, '#a6724e');
  px(ctx, rx + 34, ry + 25, 2, 7, '#f0cf7d');

  // 2. STUDY DESK + GLOWING LAMP + OPEN LAPTOP + BOOKSHELF — Top Center
  px(ctx, rx + 90, ry + 54, 56, 5, 'rgba(24, 16, 28, 0.34)');
  px(ctx, rx + 86, ry + 30, 58, 26, '#261812');
  px(ctx, rx + 88, ry + 32, 54, 20, '#ba8356');
  px(ctx, rx + 88, ry + 32, 54, 3, '#d49d6e'); // sunlit tabletop bevel
  // Desk drawers underneath
  px(ctx, rx + 90, ry + 52, 16, 4, '#7d5234');
  px(ctx, rx + 124, ry + 52, 16, 4, '#7d5234');
  // Open Laptop + Kanji Notebook + Red Pen + Warm Desk Lamp!
  px(ctx, rx + 92, ry + 35, 16, 12, '#242933');
  px(ctx, rx + 94, ry + 36, 12, 8, '#a2e4f5');
  px(ctx, rx + 95, ry + 37, 8, 2, '#ffffff');
  px(ctx, rx + 111, ry + 36, 14, 11, '#261f29');
  px(ctx, rx + 112, ry + 37, 12, 9, '#fcf8f0');
  px(ctx, rx + 114, ry + 39, 8, 1, '#555');
  px(ctx, rx + 114, ry + 42, 6, 1, '#ffb7c5');
  // Desk Lamp (warm brass shade!)
  px(ctx, rx + 130, ry + 30, 10, 10, '#2b201a');
  px(ctx, rx + 131, ry + 31, 8, 8, lit ? '#ffeb99' : '#f2dfaa');
  // Cushioned Zabuton Study Seat
  px(ctx, rx + 106, ry + 57, 22, 15, '#222b3d');
  px(ctx, rx + 108, ry + 59, 18, 11, '#5878b0');
  px(ctx, rx + 110, ry + 61, 14, 7, '#7294cf');

  // 3. DETAILED KITCHENETTE (TILED BACKSPLASH + FRIDGE + GAS STOVE + STEAMING RED KETTLE) — Top Right
  px(ctx, rx + 174, ry + 50, 38, 4, 'rgba(24, 16, 28, 0.32)');
  px(ctx, rx + 172, ry + 5, 38, 47, '#272c36');
  px(ctx, rx + 174, ry + 7, 34, 43, '#eef3f7');
  px(ctx, rx + 174, ry + 7, 6, 43, '#ffffff'); // glossy left edge highlight
  px(ctx, rx + 174, ry + 27, 34, 2, '#99a4b0');
  px(ctx, rx + 201, ry + 14, 3, 10, '#85919e'); // fridge handle
  px(ctx, rx + 179, ry + 13, 5, 5, '#ff7b8a');  // sakura memo magnet
  px(ctx, rx + 186, ry + 16, 6, 4, '#7cd4f0');  // blue postcard
  // Kitchen Counter with White Tiles + Sink + Gas Burner + Red Kettle
  px(ctx, rx + 168, ry + 54, 46, 32, '#2b211c');
  px(ctx, rx + 170, ry + 56, 42, 28, '#e0d9cc');
  px(ctx, rx + 174, ry + 60, 14, 15, '#59636e');
  px(ctx, rx + 176, ry + 62, 10, 11, '#8c99a6'); // steel sink basin
  px(ctx, rx + 180, ry + 58, 3, 5, '#cfd8e0');   // faucet
  px(ctx, rx + 193, ry + 61, 14, 14, '#2f343d'); // stove top
  px(ctx, rx + 195, ry + 62, 9, 9, '#2b1414');
  px(ctx, rx + 196, ry + 63, 7, 7, '#e35542');   // cute red enamel kettle!
  px(ctx, rx + 198, ry + 64, 3, 2, '#ff9c8a');   // kettle highlight

  // 4. PLUSH TEXTURED FUTON + FOLDED QUILT + BEDSIDE MANGA STACK — Bottom Left
  px(ctx, rx + 18, ry + 150, 52, 5, 'rgba(24, 16, 28, 0.36)');
  px(ctx, rx + 16, ry + 94, 52, 58, '#231b2e');
  px(ctx, rx + 18, ry + 96, 48, 54, '#f7f3eb'); // crisp white cotton sheet
  px(ctx, rx + 18, ry + 146, 48, 4, '#d9d2c5'); // mattress thickness bevel
  // Fluffed Pillow with crease
  px(ctx, rx + 26, ry + 99, 32, 13, '#d4cdc2');
  px(ctx, rx + 27, ry + 100, 30, 11, '#ffffff');
  px(ctx, rx + 36, ry + 104, 12, 2, '#e6e0d5');
  // Folded Quilted Comforter with Sakura Pattern & Soft Shading
  px(ctx, rx + 18, ry + 114, 48, 36, '#364d78');
  px(ctx, rx + 19, ry + 115, 46, 34, '#5a7cb5');
  px(ctx, rx + 19, ry + 115, 46, 8, '#84a6de'); // folded top collar of quilt!
  px(ctx, rx + 19, ry + 123, 46, 2, '#3f5a8a'); // fold crease shadow
  // Sakura blossom motif embroidered on quilt
  px(ctx, rx + 25, ry + 129, 4, 4, '#ffb7c5');
  px(ctx, rx + 26, ry + 130, 2, 2, '#fff0f5');
  px(ctx, rx + 43, ry + 137, 4, 4, '#ffb7c5');
  px(ctx, rx + 54, ry + 127, 4, 4, '#ffb7c5');
  // Cute bedside wooden tray with alarm clock & manga stack
  px(ctx, rx + 6, ry + 102, 9, 18, '#4a3122');
  px(ctx, rx + 7, ry + 104, 7, 6, '#f0d878'); // alarm clock
  px(ctx, rx + 7, ry + 112, 7, 6, '#ffb7c5'); // manga volume

  // 5. LUSH TEXTURED POTTED MONSTERA PLANT — Bottom Right Corner
  pxEllipse(ctx, rx + 196, ry + 148, 12, 4, 'rgba(24, 16, 28, 0.34)');
  px(ctx, rx + 187, ry + 132, 18, 16, '#361b14');
  px(ctx, rx + 189, ry + 134, 14, 12, '#b05a3b');
  px(ctx, rx + 186, ry + 130, 20, 4, '#cf704c'); // terracotta rim
  // Individual layered leafy fronds!
  pxCircle(ctx, rx + 190, ry + 124, 7, '#214d2c');
  pxCircle(ctx, rx + 202, ry + 124, 7, '#214d2c');
  pxCircle(ctx, rx + 196, ry + 118, 8, '#2b6337');
  pxCircle(ctx, rx + 191, ry + 123, 5, '#468c4d');
  pxCircle(ctx, rx + 201, ry + 123, 5, '#468c4d');
  pxCircle(ctx, rx + 196, ry + 116, 6, '#65b063');
  px(ctx, rx + 194, ry + 114, 3, 2, '#92d483');

  // 6. HIRAGANA KANA CHART WALL POSTER (あいうえお) on Right Wall!
  px(ctx, rx + 146, ry + 5, 22, 24, '#36231a');
  px(ctx, rx + 147, ry + 6, 20, 22, '#faf4e6');
  px(ctx, rx + 149, ry + 8, 16, 3, '#ffb7c5'); // pink header bar
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      px(ctx, rx + 149 + col * 4, ry + 13 + row * 3, 2, 2, (row + col) % 2 === 0 ? '#3a3245' : '#635875');
    }
  }

  // 7. FOLDED CLOTHES STACK & SCHOOL BAG beside Wardrobe & Desk!
  // Neatly folded pink/cream sweater stack on tatami
  px(ctx, rx + 58, ry + 52, 16, 12, '#291c26');
  px(ctx, rx + 59, ry + 56, 14, 7, '#5a82a8');
  px(ctx, rx + 59, ry + 53, 14, 4, '#f09eb7');
  px(ctx, rx + 61, ry + 53, 10, 1, '#ffd4e2');
  // Student Leather School Bag resting beside study desk
  px(ctx, rx + 148, ry + 48, 14, 15, '#261812');
  px(ctx, rx + 149, ry + 49, 12, 13, '#6e3f28');
  px(ctx, rx + 150, ry + 50, 10, 5, '#8a5236');
  px(ctx, rx + 154, ry + 54, 2, 3, '#e8c468'); // brass clasp!

  // 8. STACKED TEXTBOOKS & WARM BEDSIDE LAMP beside Futon!
  px(ctx, rx + 72, ry + 132, 14, 11, '#261c29');
  px(ctx, rx + 73, ry + 138, 12, 4, '#4a7cc9');
  px(ctx, rx + 73, ry + 134, 12, 4, '#d95757');
  px(ctx, rx + 75, ry + 133, 8, 2, '#f5efe6');
  // Cute glowing lantern-style bedside lamp!
  px(ctx, rx + 6, ry + 124, 9, 12, '#291d19');
  px(ctx, rx + 7, ry + 125, 7, 8, lit ? '#ffeb99' : '#f2dfaa');
  px(ctx, rx + 8, ry + 133, 5, 2, '#6e4934');

  // 9. TWIN COZY ZABUTON FLOOR CUSHIONS flanking the Chabudai Tea Table!
  // Left cushion
  px(ctx, rx + 77, ry + 102, 16, 16, '#291e2e');
  px(ctx, rx + 78, ry + 103, 14, 14, '#c95f76');
  px(ctx, rx + 80, ry + 105, 10, 10, '#e37b92');
  px(ctx, rx + 84, ry + 109, 2, 2, '#ffd4e2'); // center tuft button
  // Right cushion
  px(ctx, rx + 141, ry + 102, 16, 16, '#1f2b36');
  px(ctx, rx + 142, ry + 103, 14, 14, '#4c809e');
  px(ctx, rx + 144, ry + 105, 10, 10, '#6ba3c2');
  px(ctx, rx + 148, ry + 109, 2, 2, '#c7ecff');

  // 10. CORNER & WALL-JUNCTION AMBIENT OCCLUSION (grounds furniture & walls cleanly!)
  const wallAo = ctx.createLinearGradient(0, ry + 40, 0, ry + 56);
  wallAo.addColorStop(0, 'rgba(20, 14, 28, 0.36)');
  wallAo.addColorStop(1, 'rgba(20, 14, 28, 0)');
  ctx.fillStyle = wallAo;
  ctx.fillRect(rx, ry + 40, rw, 16);

  // Subtle corner shadow darkening on left & right walls
  const leftAo = ctx.createLinearGradient(rx, 0, rx + 18, 0);
  leftAo.addColorStop(0, 'rgba(20, 14, 28, 0.28)');
  leftAo.addColorStop(1, 'rgba(20, 14, 28, 0)');
  ctx.fillStyle = leftAo;
  ctx.fillRect(rx, ry, 18, rh);

  const rightAo = ctx.createLinearGradient(rx + rw, 0, rx + rw - 18, 0);
  rightAo.addColorStop(0, 'rgba(20, 14, 28, 0.28)');
  rightAo.addColorStop(1, 'rgba(20, 14, 28, 0)');
  ctx.fillStyle = rightAo;
  ctx.fillRect(rx + rw - 18, ry, 18, rh);

  // Authentic Fusuma Sliding Door Accent on Left Wall beneath Wardrobe
  px(ctx, rx + 2, ry + 56, 4, 34, '#3b261a');
  px(ctx, rx + 3, ry + 58, 2, 30, '#e6dcc9');

  // Exit Genkan Wooden Entryway & Cute Pink Slippers
  px(ctx, rx + 90, ry + rh - 14, 44, 14, '#473326');
  px(ctx, rx + 94, ry + rh - 12, 36, 10, '#85664e');
  px(ctx, rx + 102, ry + rh - 9, 5, 7, '#ffb7c5');
  px(ctx, rx + 110, ry + rh - 9, 5, 7, '#ffb7c5');

  // Subtle sunlit floor shafts during clear day
  if (!lit && weather === 'clear') {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 245, 205, 0.16)';
    ctx.beginPath();
    ctx.moveTo(rx + 84, ry + 28);
    ctx.lineTo(rx + 138, ry + 28);
    ctx.lineTo(rx + 162, ry + 100);
    ctx.lineTo(rx + 96, ry + 100);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

/**
 * Y-SORTED LOW CHABUDAI TEA TABLE (Drawn at sortY = 10.4 * TILE so player walks BEHIND and IN FRONT cleanly!)
 */
export function drawApatoChabudai(ctx: CanvasRenderingContext2D, time: number) {
  const rx = 3 * TILE;
  const ry = 3 * TILE;
  const cx = rx + 116;
  const cy = ry + 110;

  pxEllipse(ctx, cx + 2, cy + 5, 23, 13, 'rgba(24, 16, 28, 0.34)');
  pxEllipse(ctx, cx, cy + 2, 22, 13, '#2b1912');
  pxEllipse(ctx, cx, cy, 20, 11, '#9c6540');
  pxEllipse(ctx, cx, cy - 1, 18, 9, '#bd8257');
  // Steaming green tea cup + plate of tricolor Sakura Dango!
  px(ctx, cx - 8, cy - 5, 6, 6, '#2e2629');
  px(ctx, cx - 7, cy - 4, 4, 4, '#f5f0e6');
  px(ctx, cx - 7, cy - 4, 4, 2, '#6ca852');
  const stOff = Math.round(Math.sin(time * 4));
  px(ctx, cx - 6 + stOff, cy - 9, 2, 3, 'rgba(255,255,255,0.68)');
  px(ctx, cx + 3, cy - 3, 10, 6, '#38323d');
  px(ctx, cx + 4, cy - 2, 8, 4, '#f2ede4');
  px(ctx, cx + 5, cy - 1, 2, 2, '#ffb7c5');
  px(ctx, cx + 7, cy - 1, 2, 2, '#ffffff');
  px(ctx, cx + 9, cy - 1, 2, 2, '#78b86a');
}


/**
 * Shared Helper: Subtle Interior Wall & Corner Ambient Occlusion
 */
function drawInteriorAO(ctx: CanvasRenderingContext2D, rx: number, ry: number, rw: number, rh: number, wallH = 34) {
  const topAo = ctx.createLinearGradient(0, ry + wallH, 0, ry + wallH + 14);
  topAo.addColorStop(0, 'rgba(16, 12, 24, 0.34)');
  topAo.addColorStop(1, 'rgba(16, 12, 24, 0)');
  ctx.fillStyle = topAo;
  ctx.fillRect(rx, ry + wallH, rw, 14);

  const lAo = ctx.createLinearGradient(rx, 0, rx + 14, 0);
  lAo.addColorStop(0, 'rgba(16, 12, 24, 0.24)');
  lAo.addColorStop(1, 'rgba(16, 12, 24, 0)');
  ctx.fillStyle = lAo;
  ctx.fillRect(rx, ry, 14, rh);

  const rAo = ctx.createLinearGradient(rx + rw, 0, rx + rw - 14, 0);
  rAo.addColorStop(0, 'rgba(16, 12, 24, 0.24)');
  rAo.addColorStop(1, 'rgba(16, 12, 24, 0)');
  ctx.fillStyle = rAo;
  ctx.fillRect(rx + rw - 14, ry, 14, rh);
}

/**
 * Glowing Staff Position Floor Mat BEHIND the counter so employee role is crystal clear!
 */
function drawStaffWorkMat(ctx: CanvasRenderingContext2D, cx: number, cy: number, time: number, accent: string) {
  const pulse = 0.45 + 0.35 * Math.sin(time * 4.2);
  px(ctx, cx - 14, cy - 7, 28, 14, '#24222c');
  px(ctx, cx - 13, cy - 6, 26, 12, '#3a3c4a');
  ctx.strokeStyle = accent;
  ctx.globalAlpha = pulse;
  ctx.lineWidth = 1;
  ctx.strokeRect(cx - 12.5, cy - 5.5, 25, 11);
  ctx.globalAlpha = 1;
}

/**
 * 1. KONBINI (SAKURA MART) — RICH LIVED-IN INTERIOR (BASE FLOOR + WALLS + AISLES + PROPS)
 */
export function drawKonbiniInterior(ctx: CanvasRenderingContext2D, time: number) {
  const rx = 3 * TILE;
  const ry = 3 * TILE;
  const rw = 14 * TILE;
  const rh = 11 * TILE;

  px(ctx, rx - 10, ry - 10, rw + 20, rh + 20, '#161822');
  px(ctx, rx - 6, ry - 6, rw + 12, rh + 12, '#1e6e54');
  px(ctx, rx - 4, ry - 4, rw + 8, rh + 8, '#299672');

  // Warm cream-mint Konbini tiled floor with subtle aisle guide strips
  for (let ty = 0; ty < 11; ty++) {
    for (let tx = 0; tx < 14; tx++) {
      px(ctx, rx + tx * TILE, ry + ty * TILE, TILE, TILE, (tx + ty) % 2 === 0 ? '#ebe9e1' : '#e0ddd3');
    }
  }
  // Subtle green customer queue floor marker strip in front of counter
  px(ctx, rx + 82, ry + 78, 60, 3, '#218766');
  px(ctx, rx + 96, ry + 83, 32, 2, '#eb8938');

  // North Back Wall (Staff Zone) — Bright Konbini Brand Fascia + Back-Office Wall Equipment
  px(ctx, rx, ry, rw, 34, '#d9e0e6');
  px(ctx, rx, ry + 24, rw, 4, '#218766');
  px(ctx, rx, ry + 28, rw, 3, '#eb8938');
  px(ctx, rx, ry + 31, rw, 3, '#98a4b0');

  // Left Back Wall: Illuminated 3-Tier Beverage Chiller Cooler (お茶・コーヒー・ジュース)
  px(ctx, rx + 6, ry + 4, 58, 30, '#222b36');
  px(ctx, rx + 8, ry + 6, 54, 25, '#c7f2ff');
  const drinkCols = ['#38a86b', '#e04f4f', '#3b8ad4', '#e8b038', '#f082a4', '#4eb89a'];
  for (let row = 0; row < 3; row++) {
    px(ctx, rx + 8, ry + 13 + row * 8, 54, 1, '#5d7b94');
    for (let col = 0; col < 10; col++) {
      px(ctx, rx + 10 + col * 5, ry + 8 + row * 8, 3, 5, drinkCols[(col + row * 2) % drinkCols.length]);
    }
  }

  // Center Back Wall (Behind Staff): Coffee Self-Serve Machine, Cigarette/Receipt Rack & Staff Clock!
  px(ctx, rx + 70, ry + 5, 22, 26, '#2e343d');
  px(ctx, rx + 72, ry + 7, 18, 12, '#4a3022'); // espresso beans hopper
  px(ctx, rx + 75, ry + 20, 12, 8, '#1b1f26'); // drip tray
  px(ctx, rx + 78, ry + 22, 6, 5, '#ffffff');  // cup
  // Hanging Konbini Banner ("さくらマート 24H")
  drawPixelSign(ctx, rx + 114, ry + 9, 44, 12, '#1b7a5b', '#b8ffe6', '24H レジ', true);
  // Bento Microwave & Staff Memo Board
  px(ctx, rx + 140, ry + 7, 20, 22, '#343c47');
  px(ctx, rx + 142, ry + 9, 12, 10, '#1e242b');
  px(ctx, rx + 155, ry + 10, 3, 8, '#8be8c2');

  // Right Back Wall: Bento, Onigiri & Sandwich Refrigerated Showcase!
  px(ctx, rx + rw - 60, ry + 4, 54, 30, '#222b36');
  px(ctx, rx + rw - 58, ry + 6, 50, 25, '#fff5de');
  for (let col = 0; col < 5; col++) {
    px(ctx, rx + rw - 55 + col * 9, ry + 8, 7, 6, '#2e333d');
    px(ctx, rx + rw - 54 + col * 9, ry + 9, 5, 4, '#ffffff'); // onigiri
    px(ctx, rx + rw - 55 + col * 9, ry + 18, 7, 7, '#d95240'); // bento box
    px(ctx, rx + rw - 54 + col * 9, ry + 19, 3, 5, '#faf6eb');
  }

  // Staff Work Mat BEHIND the Cashier Counter (Player stands here to serve!)
  drawStaffWorkMat(ctx, rx + 112, ry + 42, time, '#7cf0c2');

  // Left Wall: Konbini Bank ATM + Trash/Recycling Bins (もえるごみ / ペットボトル)
  px(ctx, rx + 4, ry + 54, 16, 24, '#273647');
  px(ctx, rx + 6, ry + 56, 12, 10, '#a2e4f5'); // ATM screen
  px(ctx, rx + 6, ry + 68, 12, 6, '#d8e2eb');  // keypad
  px(ctx, rx + 4, ry + 132, 18, 16, '#38404a');
  px(ctx, rx + 6, ry + 134, 6, 12, '#d95745'); // burnable bin
  px(ctx, rx + 14, ry + 134, 6, 12, '#3b8ad4'); // PET bottle bin

  // Right Wall: Ice Cream Freezer Chest + Magazine Rack by Front Window!
  px(ctx, rx + rw - 22, ry + 54, 18, 30, '#364557');
  px(ctx, rx + rw - 20, ry + 56, 14, 26, '#dff5ff');
  for (let iy = 0; iy < 3; iy++) {
    px(ctx, rx + rw - 18, ry + 59 + iy * 8, 10, 5, iy % 2 === 0 ? '#ffb7c5' : '#ffe68a');
  }
  px(ctx, rx + rw - 20, ry + 130, 16, 24, '#4d3626');
  for (let my = 0; my < 3; my++) {
    px(ctx, rx + rw - 18, ry + 132 + my * 7, 12, 5, drinkCols[(my + 1) % drinkCols.length]);
  }

  // Center Shopping Gondola Aisles (Detailed snacks, cup ramen & contact shadows!)
  for (const ax of [rx + 28, rx + 138]) {
    px(ctx, ax + 2, ry + 124, 58, 5, 'rgba(18, 16, 28, 0.25)');
    px(ctx, ax, ry + 90, 58, 36, '#2f3842');
    px(ctx, ax + 2, ry + 92, 54, 32, '#f5f7fa');
    px(ctx, ax + 2, ry + 107, 54, 2, '#99a6b3');
    for (let sx = 0; sx < 7; sx++) {
      px(ctx, ax + 5 + sx * 7, ry + 95, 5, 10, drinkCols[sx % drinkCols.length]);
      px(ctx, ax + 5 + sx * 7, ry + 95, 5, 2, '#ffffff');
      px(ctx, ax + 5 + sx * 7, ry + 111, 5, 10, drinkCols[(sx + 3) % drinkCols.length]);
    }
  }

  // Automatic Sliding Door Welcome Mat (Bottom Center)
  px(ctx, rx + 88, ry + rh - 14, 48, 14, '#1b664d');
  px(ctx, rx + 91, ry + rh - 11, 42, 8, '#309e78');
  px(ctx, rx + 100, ry + rh - 8, 24, 2, '#d9fff2');

  drawInteriorAO(ctx, rx, ry, rw, rh, 34);
}

/**
 * 2. RAMEN SHOP (MENYA HANABI) — RICH LIVED-IN INTERIOR
 */
export function drawRamenInterior(ctx: CanvasRenderingContext2D, time: number) {
  const rx = 3 * TILE;
  const ry = 3 * TILE;
  const rw = 14 * TILE;
  const rh = 11 * TILE;

  px(ctx, rx - 10, ry - 10, rw + 20, rh + 20, '#181012');
  px(ctx, rx - 6, ry - 6, rw + 12, rh + 12, '#6e211e');
  px(ctx, rx - 4, ry - 4, rw + 8, rh + 8, '#9e332d');

  // Rich aged dark-cedar floorboards
  px(ctx, rx, ry, rw, rh, '#664532');
  for (let fy = ry; fy < ry + rh; fy += 8) px(ctx, rx, fy, rw, 1, '#4d3223');
  for (let fx = rx + 24; fx < rx + rw; fx += 44) px(ctx, fx, ry + 36, 1, rh - 36, 'rgba(30, 18, 12, 0.25)');

  // North Open Kitchen Wall: Red Tile Backsplash + Hanging Wooden Menu Boards + Boiling Cauldrons!
  px(ctx, rx, ry, rw, 36, '#3d281e');
  // Stainless Steel Range Hood & Menu Plaques
  for (let i = 0; i < 7; i++) {
    px(ctx, rx + 12 + i * 29, ry + 5, 22, 24, '#241510');
    px(ctx, rx + 13 + i * 29, ry + 6, 20, 22, '#ebd4ad');
    px(ctx, rx + 21 + i * 29, ry + 9, 4, 15, '#2b1b16');
  }
  // Simmering Stock Pots & Noodle Boiler Behind Staff Walkway!
  for (const cx of [rx + 36, rx + 188]) {
    px(ctx, cx - 14, ry + 26, 28, 14, '#474f5c');
    pxCircle(ctx, cx, ry + 32, 8, '#2b3038');
    pxCircle(ctx, cx, ry + 32, 6, '#db9c44'); // golden tonkotsu/miso broth!
    const stY = Math.round(Math.sin(time * 4.5 + cx) * 3);
    px(ctx, cx - 4, ry + 18 + stY, 8, 4, 'rgba(255, 248, 236, 0.52)');
  }

  // Glowing Staff Chef Mat BEHIND Ramen Counter!
  drawStaffWorkMat(ctx, rx + 112, ry + 42, time, '#ff9c66');

  // Red Round Counter Stools in front of counter (Customers sit/stand here!)
  for (let i = 0; i < 5; i++) {
    const sx = rx + 62 + i * 25;
    pxEllipse(ctx, sx, ry + 78, 8, 5, 'rgba(18, 10, 10, 0.35)');
    pxCircle(ctx, sx, ry + 75, 7, '#291212');
    pxCircle(ctx, sx, ry + 74, 5, '#c9342a');
    pxCircle(ctx, sx - 1, ry + 73, 2, '#f0675d');
  }

  // Iconic Japanese Ramen Ticket Vending Machine (食券機) on Bottom-Left Wall!
  px(ctx, rx + 8, ry + 118, 26, 34, '#262b33');
  px(ctx, rx + 10, ry + 120, 22, 16, '#f5efe6');
  for (let by = 0; by < 2; by++) {
    for (let bx = 0; bx < 4; bx++) {
      px(ctx, rx + 12 + bx * 5, ry + 123 + by * 6, 3, 4, by === 0 ? '#d94c38' : '#3d85c6');
    }
  }
  px(ctx, rx + 13, ry + 140, 16, 8, '#1a1e24');

  // Cozy Wooden Dining Booths with Water Pitchers (Left & Right)
  for (const bx of [rx + 28, rx + 144]) {
    px(ctx, bx + 2, ry + 124, 52, 5, 'rgba(18, 10, 10, 0.34)');
    px(ctx, bx, ry + 96, 52, 28, '#2e1a12');
    px(ctx, bx + 2, ry + 98, 48, 24, '#a66d42');
    px(ctx, bx + 2, ry + 98, 48, 3, '#c98b5b');
    // Soy sauce, chili oil & water pitcher on booth table
    px(ctx, bx + 20, ry + 105, 5, 7, '#a2e4f5');
    px(ctx, bx + 28, ry + 106, 4, 6, '#361a14');
  }

  // Hanging Indoor Red Chochin Lanterns (Top Left & Right corners)
  for (const lx of [rx + 12, rx + rw - 22]) {
    px(ctx, lx, ry + 40, 10, 14, '#361212');
    px(ctx, lx + 1, ry + 41, 8, 12, '#e84835');
    px(ctx, lx + 3, ry + 43, 4, 8, '#ffe6a3');
  }

  // Red Noren Exit Mat
  px(ctx, rx + 88, ry + rh - 14, 48, 14, '#591a18');
  px(ctx, rx + 91, ry + rh - 11, 42, 8, '#a62a26');

  drawInteriorAO(ctx, rx, ry, rw, rh, 36);
}

/**
 * 3. KISSATEN CAFE (KISSA KOMOREBI) — RICH RETRO SHOWA INTERIOR
 */
export function drawCafeInterior(ctx: CanvasRenderingContext2D, time: number) {
  const rx = 3 * TILE;
  const ry = 3 * TILE;
  const rw = 14 * TILE;
  const rh = 11 * TILE;

  px(ctx, rx - 10, ry - 10, rw + 20, rh + 20, '#181210');
  px(ctx, rx - 6, ry - 6, rw + 12, rh + 12, '#593b28');
  px(ctx, rx - 4, ry - 4, rw + 8, rh + 8, '#80553a');

  // Warm herringbone parquet wood floor + Vintage Burgundy Center Runner Rug!
  px(ctx, rx, ry, rw, rh, '#785239');
  for (let fy = ry; fy < ry + rh; fy += 8) px(ctx, rx, fy, rw, 1, '#5e3e2a');
  px(ctx, rx + 88, ry + 76, 48, 84, '#4f1e29');
  px(ctx, rx + 91, ry + 79, 42, 78, '#732c3b');
  px(ctx, rx + 94, ry + 82, 36, 72, '#5e2330');

  // North Exposed-Brick & Mahogany Back Bar Wall + Vinyl Jazz Shelf + Brass Coffee Siphons!
  px(ctx, rx, ry, rw, 36, '#4a3024');
  for (let by = ry + 4; by < ry + 32; by += 8) {
    for (let bx = rx + ((by % 16) === 4 ? 4 : 12); bx < rx + rw - 8; bx += 18) {
      px(ctx, bx, by, 15, 6, '#6e4533');
    }
  }
  // Hanging Coffee Cup Shelf & Espresso Machine behind Staff Bar
  px(ctx, rx + 14, ry + 8, 52, 22, '#291a14');
  px(ctx, rx + 16, ry + 10, 48, 18, '#5c3c28');
  for (let c = 0; c < 6; c++) {
    px(ctx, rx + 19 + c * 7, ry + 12, 5, 5, '#faf5eb');
    px(ctx, rx + 19 + c * 7, ry + 20, 5, 6, c % 2 === 0 ? '#85583c' : '#3a4a5e');
  }
  // Brass Espresso / Siphon Bar Machine
  px(ctx, rx + 152, ry + 8, 28, 24, '#363b45');
  px(ctx, rx + 155, ry + 11, 22, 12, '#d4af6a');
  px(ctx, rx + 160, ry + 24, 12, 6, '#241c1a');
  // Framed Jazz Poster on Right Wall
  px(ctx, rx + rw - 36, ry + 6, 26, 26, '#241712');
  px(ctx, rx + rw - 34, ry + 8, 22, 22, '#e6d3b3');
  px(ctx, rx + rw - 30, ry + 12, 14, 10, '#365a80');
  px(ctx, rx + rw - 28, ry + 24, 10, 3, '#c44536');

  // Staff Barista Mat BEHIND the Coffee Bar!
  drawStaffWorkMat(ctx, rx + 112, ry + 42, time, '#ffd98a');

  // Twin Vintage Crimson Velvet Café Booths + Warm Table Lamps!
  for (const bx of [rx + 18, rx + rw - 72]) {
    px(ctx, bx, ry + 90, 54, 12, '#4a1822');
    px(ctx, bx + 2, ry + 92, 50, 8, '#7d2838');
    px(ctx, bx + 4, ry + 106, 46, 22, '#2e1b12');
    px(ctx, bx + 6, ry + 108, 42, 18, '#9e6942');
    px(ctx, bx + 6, ry + 108, 42, 2, '#bf8458');
    // Steaming coffee cup + small warm table lamp
    px(ctx, bx + 14, ry + 113, 6, 6, '#faf5eb');
    px(ctx, bx + 34, ry + 112, 6, 7, '#ffeb99');
    px(ctx, bx, ry + 132, 54, 12, '#4a1822');
    px(ctx, bx + 2, ry + 134, 50, 8, '#7d2838');
  }

  // Potted Monstera Plants in Bottom Corners
  for (const px0 of [rx + 12, rx + rw - 24]) {
    px(ctx, px0, ry + rh - 22, 12, 12, '#8c4930');
    pxCircle(ctx, px0 + 6, ry + rh - 24, 7, '#2d6339');
    pxCircle(ctx, px0 + 6, ry + rh - 26, 5, '#4b9452');
  }

  // Exit Mat
  px(ctx, rx + 88, ry + rh - 14, 48, 14, '#3d281c');
  px(ctx, rx + 91, ry + rh - 11, 42, 8, '#785036');

  drawInteriorAO(ctx, rx, ry, rw, rh, 36);
  const g = ctx.createRadialGradient(rx + rw / 2, ry + rh / 2, 10, rx + rw / 2, ry + rh / 2, 130);
  g.addColorStop(0, `rgba(255, 206, 132, ${(0.13 + Math.sin(time * 2) * 0.02).toFixed(3)})`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(rx, ry, rw, rh);
}

/**
 * 4. BOOKSTORE (HONYA AOZORA) — RICH COZY LIBRARY INTERIOR
 */
export function drawBookstoreInterior(ctx: CanvasRenderingContext2D, time: number) {
  const rx = 3 * TILE;
  const ry = 3 * TILE;
  const rw = 14 * TILE;
  const rh = 11 * TILE;

  px(ctx, rx - 10, ry - 10, rw + 20, rh + 20, '#141924');
  px(ctx, rx - 6, ry - 6, rw + 12, rh + 12, '#274978');
  px(ctx, rx - 4, ry - 4, rw + 8, rh + 8, '#3b6aa8');

  // Warm honey-oak floorboards + Cozy Navy Center Carpet
  px(ctx, rx, ry, rw, rh, '#9c7856');
  for (let fy = ry; fy < ry + rh; fy += 8) px(ctx, rx, fy, rw, 1, '#826142');
  px(ctx, rx + 86, ry + 78, 52, 82, '#233a5e');
  px(ctx, rx + 89, ry + 81, 46, 76, '#335382');

  // Towering Wooden Bookshelves along North Back Wall with Category Headers (料理・歴史・辞書・漫画)!
  px(ctx, rx, ry, rw, 36, '#4f3322');
  const bookPalette = ['#c94a4a', '#4a7cc9', '#e0ad42', '#4aa86d', '#8c5eb8', '#e882a2', '#f2ece1'];
  for (let shelf = 0; shelf < 3; shelf++) {
    const sx = rx + 8 + shelf * 72;
    px(ctx, sx, ry + 3, 64, 32, '#291910');
    px(ctx, sx + 2, ry + 5, 60, 28, '#69442e');
    for (let row = 0; row < 2; row++) {
      for (let b = 0; b < 11; b++) {
        px(ctx, sx + 4 + b * 5, ry + 7 + row * 12, 4, 10, bookPalette[(b + row * 3 + shelf * 2) % bookPalette.length]);
      }
    }
  }

  // Staff Bookstore Clerk Mat BEHIND Service Counter!
  drawStaffWorkMat(ctx, rx + 112, ry + 42, time, '#a2e4f5');

  // Twin Browsing Book Display Islands + POP Recommendation Cards!
  for (const tx of [rx + 22, rx + 144]) {
    px(ctx, tx + 2, ry + 132, 58, 5, 'rgba(18, 14, 24, 0.3)');
    px(ctx, tx, ry + 92, 58, 40, '#2e1e14');
    px(ctx, tx + 2, ry + 94, 54, 36, '#a8774e');
    px(ctx, tx + 2, ry + 94, 54, 3, '#c79367');
    for (let b = 0; b < 5; b++) {
      px(ctx, tx + 5 + b * 10, ry + 99, 8, 12, bookPalette[(b + tx) % bookPalette.length]);
      px(ctx, tx + 5 + b * 10, ry + 115, 8, 12, bookPalette[(b + 3) % bookPalette.length]);
    }
    // Cute Yellow POP "おすすめ" Sign Card!
    px(ctx, tx + 22, ry + 88, 14, 7, '#ffe066');
    px(ctx, tx + 24, ry + 90, 10, 2, '#c93b3b');
  }

  // Side Wall Reading Bench & Warm Lamp
  px(ctx, rx + 6, ry + 56, 12, 26, '#5c3c28');
  px(ctx, rx + rw - 18, ry + 56, 12, 26, '#5c3c28');

  // Exit Mat
  px(ctx, rx + 88, ry + rh - 14, 48, 14, '#1d375c');
  px(ctx, rx + 91, ry + rh - 11, 42, 8, '#4a7cc9');

  drawInteriorAO(ctx, rx, ry, rw, rh, 36);
}

/**
 * Y-SORTED BAITO SHOP SERVICE COUNTER (Rendered at y = 6.9 * TILE so Staff stands BEHIND and Customers stand IN FRONT!)
 */
export function drawShopCounterOverlay(
  ctx: CanvasRenderingContext2D,
  scene: 'konbini_interior' | 'ramen_interior' | 'cafe_interior' | 'bookstore_interior',
  time: number
) {
  const rx = 3 * TILE;
  const ry = 3 * TILE;
  // Counter sits at x = rx + 56 .. rx + 168 (leaves open staff walkways left & right!), y = ry + 48 .. ry + 66
  const cx = rx + 56;
  const cy = ry + 48;
  const cw = 112;
  const ch = 18;

  // Cast shadow onto customer side
  px(ctx, cx + 2, cy + ch, cw - 2, 4, 'rgba(16, 12, 24, 0.34)');

  if (scene === 'konbini_interior') {
    px(ctx, cx, cy, cw, ch, '#1c3029');
    px(ctx, cx + 2, cy + 2, cw - 4, ch - 4, '#f5f8fa');
    px(ctx, cx + 2, cy + ch - 5, cw - 4, 3, '#218766');
    // POS Register + Barcode Scanner
    px(ctx, cx + 22, cy - 3, 18, 12, '#242933');
    px(ctx, cx + 24, cy - 1, 14, 7, '#7cf0c2');
    // Hot Nikuman & Karaage Glass Steamer Case!
    px(ctx, cx + 68, cy - 5, 28, 14, '#543c2c');
    px(ctx, cx + 70, cy - 3, 24, 10, '#ffebc2');
    px(ctx, cx + 73, cy + 1, 5, 4, '#ffffff');
    px(ctx, cx + 80, cy + 1, 5, 4, '#ffffff');
    px(ctx, cx + 87, cy + 1, 5, 4, '#e09a48'); // karaage
  } else if (scene === 'ramen_interior') {
    px(ctx, cx - 10, cy, cw + 20, ch, '#291512');
    px(ctx, cx - 8, cy + 2, cw + 16, ch - 4, '#b87a48');
    px(ctx, cx - 8, cy + 2, cw + 16, 3, '#db9d67');
    px(ctx, cx - 8, cy + ch - 4, cw + 16, 2, '#992c26');
    // Steaming Fresh Ramen Bowl on Counter!
    pxCircle(ctx, cx + 56, cy + 7, 7, '#241c24');
    pxCircle(ctx, cx + 56, cy + 7, 5, '#e8a848');
    px(ctx, cx + 53, cy + 5, 3, 3, '#ffffff'); // narutomaki
    px(ctx, cx + 57, cy + 5, 3, 3, '#4aa854'); // negi
    const st = Math.round(Math.sin(time * 5) * 2);
    px(ctx, cx + 54 + st, cy - 3, 4, 3, 'rgba(255,255,255,0.65)');
    // Chopstick box & condiment bottles
    px(ctx, cx + 16, cy + 4, 10, 6, '#3d2419');
    px(ctx, cx + 88, cy + 3, 5, 8, '#c93b2b');
  } else if (scene === 'cafe_interior') {
    px(ctx, cx - 4, cy, cw + 8, ch, '#291912');
    px(ctx, cx - 2, cy + 2, cw + 4, ch - 4, '#8c5a3a');
    px(ctx, cx - 2, cy + 2, cw + 4, 3, '#b57b52');
    // Illuminated Glass Cake Showcase (Strawberry Shortcake & Matcha Roll!)
    px(ctx, cx + 64, cy - 5, 38, 15, '#2b3440');
    px(ctx, cx + 66, cy - 3, 34, 11, '#e8f5fa');
    px(ctx, cx + 70, cy + 1, 8, 6, '#fff7eb');
    px(ctx, cx + 73, cy - 1, 3, 3, '#e64258'); // strawberry!
    px(ctx, cx + 84, cy + 1, 9, 6, '#6ca852'); // matcha roll!
    // Coffee Cup & Siphon Tray
    px(ctx, cx + 22, cy + 4, 10, 7, '#faf5eb');
  } else {
    px(ctx, cx, cy, cw, ch, '#291a12');
    px(ctx, cx + 2, cy + 2, cw - 4, ch - 4, '#b07b4f');
    px(ctx, cx + 2, cy + 2, cw - 4, 3, '#cf996b');
    // Catalog PC + Wrapping Paper Roll + Stacked Returns
    px(ctx, cx + 24, cy - 3, 18, 12, '#242b36');
    px(ctx, cx + 26, cy - 1, 14, 7, '#a2e4f5');
    px(ctx, cx + 72, cy + 2, 14, 10, '#c94a4a');
    px(ctx, cx + 74, cy + 0, 10, 8, '#4a7cc9');
  }
}
