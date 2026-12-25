import { useEffect, useRef } from 'react';
import { GUIDED_QUEST_STEPS, useGameStore } from '../store/useGameStore';
import {
  BENCHES,
  BICYCLES,
  BUILDINGS,
  detectZone,
  FLOWER_POTS,
  isBlockedTile,
  MAP_H,
  MAP_W,
  NPCS,
  STREETLAMPS,
  TILE,
  TREES,
  UTILITY_POLES,
  WORLD_INTERACTABLES,
} from '../data/pixelWorldData';
import {
  drawPixelBench,
  drawPixelBicycle,
  drawPixelBikeRack,
  drawPixelBush,
  drawPixelCat,
  drawPixelCharacter,
  drawPixelFlowerPot,
  drawPixelStreetlamp,
  drawPixelToriiOverhead,
  drawPixelToriiPillars,
  drawPixelTree,
  drawPixelUtilityPole,
  drawPixelVendingMachine,
  px,
  pxCircle,
  pxEllipse,
} from './pixelSprites';
import {
  drawApatoChabudai,
  drawApatoInteriorBase,
  drawBookstoreInterior,
  drawBuildingEmissivePass,
  drawCafeInterior,
  drawKonbiniInterior,
  drawRamenInterior,
  drawShopCounterOverlay,
  drawEkimaeStation,
  drawPixelBridge,
  drawPixelBuilding,
} from './pixelBuildings';
import { soundEngine } from '../utils/audio';
import type { FacingDir, Season, Weather, WorldInteractable } from '../types/game';

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function valueNoise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function isBlockedInterior(x: number, y: number): boolean {
  if (x < 4.2 || x > 15.8 || y < 5.7 || y > 13.7) return true;
  // Wardrobe (top-left)
  if (x < 6.4 && y < 6.5) return true;
  // Study Desk (top-center)
  if (x > 8.2 && x < 12.2 && y < 6.7) return true;
  // Kitchenette & Fridge (top-right)
  if (x > 13.4 && y < 8.4) return true;
  // Cozy Futon (bottom-left)
  if (x < 7.2 && y > 8.8 && y < 12.6) return true;
  // Round Chabudai Tea Table (center-bottom — prevents player standing on table!)
  const cdx = (x - 10.25) / 1.55;
  const cdy = (y - 9.9) / 1.05;
  if (cdx * cdx + cdy * cdy < 1.0) return true;
  // Potted Monstera Plant (bottom-right)
  if (x > 14.2 && y > 11.2) return true;
  return false;
}

/**
 * Draws an organic asymmetrical jagged cliff rock mass (replaces concentric "tire" circles!)
 */

function isBlockedShopInterior(x: number, y: number): boolean {
  if (x < 4.1 || x > 15.9 || y < 5.0 || y > 13.7) return true;
  // Service counter island (x = 6.2..13.8, y = 5.9..7.1) — open left & right staff passages!
  if (x > 6.2 && x < 13.8 && y > 5.85 && y < 7.15) return true;
  // Side shopping gondolas / booths (leave generous aisles & center runner!)
  if ((x < 7.9 || x > 12.1) && y > 8.7 && y < 11.7) return true;
  return false;
}

function drawJaggedCliffWall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  mossCol: string,
  side: 'left' | 'right'
) {
  // Carve organic rocky crag clusters instead of repeating uniform stair-step rows!
  const seed = side === 'left' ? 1.7 : 8.3;
  const crags = 9;
  for (let i = 0; i < crags; i++) {
    const t = i / (crags - 1);
    const cy = y + Math.round(t * (h - 14)) + 6;
    const radX = 11 + Math.round(hash2(i, seed) * 9);
    const radY = 9 + Math.round(hash2(seed, i) * 7);
    const cx =
      side === 'left'
        ? x + radX - 2 + Math.round((hash2(i * 3, seed) - 0.5) * 8)
        : x + w - radX + 2 + Math.round((hash2(i * 3, seed) - 0.5) * 8);
    pxEllipse(ctx, cx, cy, radX + 1, radY + 1, '#22262e');
    pxEllipse(ctx, cx, cy, radX, radY, i % 2 === 0 ? '#575c63' : '#464a52');
    // Faceted rock bevel highlight on top-left face
    pxEllipse(ctx, cx - 2, cy - 3, Math.max(4, radX - 4), Math.max(3, radY - 4), '#737880');
    // Organic hanging moss cap on upper crags
    if (i < 3 || i % 3 === 1) {
      pxEllipse(ctx, cx - 1, cy - radY + 3, Math.max(4, radX - 3), 3, mossCol);
    }
  }
}

function buildGroundLayer(season: Season, weather: Weather): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = MAP_W * TILE;
  c.height = MAP_H * TILE;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;

  const isWet = weather === 'rain';
  const grassPal =
    season === 'spring'
      ? ['#4d7c41', '#5a8c4a', '#689c52', '#7ab05d']
      : season === 'summer'
        ? ['#3d6e38', '#4b8242', '#59944c', '#6fa857']
        : season === 'autumn'
          ? ['#8a6631', '#a1783a', '#b58a45', '#c99c51']
          : ['#c8d6e6', '#d8e4f0', '#e6eff7', '#f5f9fd'];

  // 1. Multi-octave organic turf (zero grid checkerboard!)
  const step = 4;
  for (let py = 0; py < c.height; py += step) {
    for (let px0 = 0; px0 < c.width; px0 += step) {
      const n = valueNoise2D(px0 * 0.025, py * 0.025) * 0.7 + valueNoise2D(px0 * 0.09, py * 0.09) * 0.3;
      const idx = n < 0.32 ? 0 : n < 0.56 ? 1 : n < 0.78 ? 2 : 3;
      px(ctx, px0, py, step, step, grassPal[idx]);
    }
  }

  for (let i = 0; i < 1200; i++) {
    const gx = Math.floor(hash2(i, 1.7) * c.width);
    const gy = Math.floor(hash2(i, 5.3) * c.height);
    if (gy > 38 * TILE && gy < 48 * TILE) continue;
    px(ctx, gx, gy, 2, 1, grassPal[3]);
    px(ctx, gx + 1, gy + 1, 2, 1, grassPal[0]);
    if (season === 'spring' && i % 7 === 0) {
      px(ctx, gx + 2, gy - 1, 2, 2, i % 14 === 0 ? '#ffd6e5' : '#fff5b8');
    } else if (season === 'autumn' && i % 6 === 0) {
      px(ctx, gx + 2, gy - 1, 2, 2, i % 12 === 0 ? '#d95732' : '#eda63b');
    }
  }

  // 2. North Hillside Terraced Cliff Face (y = 15..18)
  for (let tx = 0; tx < MAP_W; tx++) {
    const bx = tx * TILE;
    const cy = 15 * TILE;
    px(ctx, bx, cy, TILE, 3 * TILE, '#494c52');
    for (let r = 0; r < 3; r++) {
      const shade = hash2(tx, r * 5) > 0.5 ? '#64676e' : '#404348';
      px(ctx, bx + 1, cy + r * TILE + 2, TILE - 2, TILE - 4, shade);
      px(ctx, bx + 2, cy + r * TILE + 2, TILE - 4, 2, '#7b7f85');
    }
    const lipH = 4 + Math.floor(hash2(tx, 9.1) * 5);
    px(ctx, bx, cy - 2, TILE, lipH, grassPal[0]);
    px(ctx, bx, cy - 3, TILE, 3, grassPal[1]);
    px(ctx, bx, cy + 3 * TILE, TILE, 6, 'rgba(18, 15, 28, 0.34)');
  }

  // Carved Natural Rocky Gorge Cliff Flanks for Waterfall (x = 16..23.5, y = 13..20)
  // Upper dark mossy cliff rim behind waterfall crest
  px(ctx, 17.5 * TILE, 12.6 * TILE, 4.8 * TILE, 10, '#3a3d42');
  px(ctx, 17.8 * TILE, 12.8 * TILE, 4.2 * TILE, 5, '#4c6e46');
  // Jagged asymmetrical rocky cliff walls left & right (ZERO concentric tire circles!)
  drawJaggedCliffWall(ctx, 16.4 * TILE, 13.4 * TILE, 26, 7.0 * TILE, grassPal[0], 'left');
  drawJaggedCliffWall(ctx, 21.4 * TILE, 13.4 * TILE, 26, 7.0 * TILE, grassPal[0], 'right');

  // 3. Stone Plazas, Staircases & Viewpoint Deck
  const drawStonePath = (x0: number, y0: number, w: number, h: number, stepped = false) => {
    for (let ty = y0; ty < y0 + h; ty++) {
      for (let tx = x0; tx < x0 + w; tx++) {
        const bx = tx * TILE;
        const by = ty * TILE;
        const hVal = hash2(tx * 2, ty * 3);
        const tone = hVal > 0.62 ? '#b0ada4' : hVal < 0.25 ? '#96938a' : '#a3a097';
        px(ctx, bx, by, TILE, TILE, '#75726b');
        px(ctx, bx + 1, by + 1, TILE - 2, TILE - 2, tone);
        if (stepped) {
          px(ctx, bx, by + 12, TILE, 3, '#5e5b55');
          px(ctx, bx, by + 1, TILE, 2, '#ccc9bf');
        }
      }
    }
  };

  drawStonePath(23, 9, 14, 6, false);
  if (season === 'autumn') {
    for (let lf = 0; lf < 45; lf++) {
      const lx = Math.floor((23.5 + hash2(lf, 3.3) * 13) * TILE);
      const ly = Math.floor((9.4 + hash2(lf, 8.9) * 5.2) * TILE);
      px(ctx, lx, ly, 3, 2, lf % 2 === 0 ? '#d94c2b' : '#eda038');
    }
  }
  drawStonePath(28, 15, 4, 5, true);
  drawStonePath(28, 27, 4, 12, false);
  drawStonePath(9, 11, 4, 9, true);
  drawStonePath(13, 11, 10, 3, false);

  // === MIHARASHIDAI HIGH HILLTOP CLIFF DROP-OFF & CONTINUOUS GUARD FENCE ===
  // 1. Deep Atmospheric Misty Valley Forest FAR BELOW the North Cliff (y = 0..4.1, x = 0..23.5)
  const cliffW = Math.round(23.5 * TILE);
  const valleyH = Math.round(4.0 * TILE);
  const cliffTopY = Math.round(5.6 * TILE);

  // Deep muted atmospheric valley floor (recedes visually so it clearly reads as far below!)
  const valGrad = ctx.createLinearGradient(0, 0, 0, valleyH);
  valGrad.addColorStop(0, season === 'winter' ? '#8ea2b8' : season === 'autumn' ? '#4a3d2b' : '#223d35');
  valGrad.addColorStop(1, season === 'winter' ? '#a5b7c9' : season === 'autumn' ? '#5e492e' : '#2d4f3d');
  ctx.fillStyle = valGrad;
  ctx.fillRect(0, 0, cliffW, valleyH);

  // Dense Overlapping Distant Valley Canopy Waves (Soft atmospheric clusters — NO giant floating buttons!)
  for (let row = 0; row < 4; row++) {
    const ry = 8 + row * 14;
    for (let cx0 = -4; cx0 < cliffW + 12; cx0 += 14) {
      const jitter = Math.round((hash2(cx0, row * 3.1) - 0.5) * 6);
      const rad = 8 + Math.floor(hash2(row, cx0 * 0.7) * 4);
      const isSakura = hash2(cx0 * 1.3, row + 7) > 0.76;
      const baseC = isSakura
        ? season === 'autumn'
          ? '#9e5a38'
          : season === 'winter'
            ? '#c9d6e3'
            : '#b58498'
        : season === 'autumn'
          ? '#6e4c2c'
          : season === 'winter'
            ? '#748a9e'
            : '#2c543c';
      const hiC = isSakura
        ? season === 'autumn'
          ? '#bd7848'
          : season === 'winter'
            ? '#dce6f0'
            : '#d6a5b9'
        : season === 'autumn'
          ? '#8a6238'
          : season === 'winter'
            ? '#93a8bd'
            : '#3d6e4c';
      pxCircle(ctx, cx0 + jitter, ry, rad, baseC);
      pxCircle(ctx, cx0 + jitter - 2, ry - 2, Math.max(3, rad - 3), hiC);
    }
  }
  // Soft atmospheric mist veil separating valley floor from upper hilltop!
  const mistVeil = ctx.createLinearGradient(0, 0, 0, valleyH);
  mistVeil.addColorStop(0, 'rgba(198, 218, 238, 0.48)');
  mistVeil.addColorStop(0.75, 'rgba(198, 218, 238, 0.20)');
  mistVeil.addColorStop(1, 'rgba(20, 26, 36, 0.25)');
  ctx.fillStyle = mistVeil;
  ctx.fillRect(0, 0, cliffW, valleyH);

  // Steep Layered Stone Retaining Wall & Cliff Drop-off Face (y = 4.0..5.6 — clearly marks the cliff drop!)
  px(ctx, 0, valleyH, cliffW, cliffTopY - valleyH, '#363b45');
  for (let row = 0; row < 2; row++) {
    const by = valleyH + 2 + row * 11;
    for (let bx = 0; bx < cliffW; bx += 16) {
      const off = (row % 2) * 8;
      const shade = hash2(bx + off, row * 4.3) > 0.5 ? '#555b66' : '#464b54';
      px(ctx, bx + off + 1, by, 14, 9, shade);
      px(ctx, bx + off + 1, by, 14, 2, '#747b87');
    }
  }
  // Stone Coping Rim Cap along exact Cliff Edge (y = 5.5..5.8)
  px(ctx, 0, cliffTopY - 3, cliffW, 5, '#2b2f38');
  px(ctx, 0, cliffTopY - 2, cliffW, 3, '#989fa8');
  px(ctx, 0, cliffTopY + 2, cliffW, 3, 'rgba(16, 18, 28, 0.32)');

  // Continuous Timber Guard Fence flanking BOTH sides of the Observatory Deck (x = 0..5 and x = 16..23.5)
  // so the player visually sees an unbroken cliff boundary across the entire hilltop!
  for (const [fxStart, fxEnd] of [[0, 5 * TILE], [16 * TILE, cliffW]]) {
    px(ctx, fxStart, cliffTopY - 7, fxEnd - fxStart, 3, '#362015');
    px(ctx, fxStart, cliffTopY - 6, fxEnd - fxStart, 1, '#c28c61');
    for (let fpx = fxStart + 4; fpx < fxEnd; fpx += 16) {
      px(ctx, fpx, cliffTopY - 9, 4, 11, '#362015');
      px(ctx, fpx + 1, cliffTopY - 8, 2, 9, '#a67149');
    }
  }

  // 2. Rich Wooden Observatory Deck (x = 5..16, y = 6..11)
  px(ctx, 5 * TILE - 2, 6 * TILE - 2, 11 * TILE + 4, 5 * TILE + 4, '#2b1a12');
  for (let py = 6 * TILE; py < 11 * TILE; py += 5) {
    px(ctx, 5 * TILE, py, 11 * TILE, 4, '#8c5f3f');
    px(ctx, 5 * TILE, py, 11 * TILE, 1, '#b07c56');
  }
  // Vertical plank seam nails
  for (let px0 = 5 * TILE + 24; px0 < 16 * TILE; px0 += 32) {
    px(ctx, px0, 6 * TILE, 1, 5 * TILE, 'rgba(45, 24, 14, 0.28)');
  }
  // Timber Safety Railings along North, West & East edges of Observatory Deck!
  px(ctx, 5 * TILE - 1, 6 * TILE - 4, 11 * TILE + 2, 4, '#362015');
  px(ctx, 5 * TILE, 6 * TILE - 3, 11 * TILE, 2, '#c28c61');
  for (let rx0 = 5 * TILE; rx0 <= 16 * TILE - 4; rx0 += 22) {
    px(ctx, rx0, 6 * TILE - 6, 4, 10, '#362015');
    px(ctx, rx0 + 1, 6 * TILE - 5, 2, 8, '#a67149');
  }
  // Twin Coin-Operated Silver Sightseeing Binoculars (双眼鏡) mounted on North Railing!
  for (const bx of [7.6 * TILE, 13.4 * TILE]) {
    px(ctx, bx - 2, 6 * TILE - 11, 4, 11, '#3b424d');
    px(ctx, bx - 1, 6 * TILE - 10, 2, 9, '#c4cdd9');
    px(ctx, bx - 5, 6 * TILE - 14, 10, 5, '#2b313b');
    px(ctx, bx - 4, 6 * TILE - 13, 8, 3, '#e2e9f2');
    px(ctx, bx - 3, 6 * TILE - 13, 2, 2, '#78c2e8'); // binocular lenses
    px(ctx, bx + 1, 6 * TILE - 13, 2, 2, '#78c2e8');
  }
  // Cozy Sakura Picnic Blanket + Tea Thermos & Bento on Right Side of Deck!
  px(ctx, 13.0 * TILE, 7.6 * TILE, 36, 26, '#3b242c');
  for (let my = 0; my < 4; my++) {
    for (let mx = 0; mx < 6; mx++) {
      px(ctx, 13.0 * TILE + 2 + mx * 5, 7.6 * TILE + 2 + my * 5, 5, 5, (mx + my) % 2 === 0 ? '#ffd6e2' : '#fff8fa');
    }
  }
  px(ctx, 13.4 * TILE + 6, 8.0 * TILE + 4, 7, 7, '#d95745'); // bento box
  px(ctx, 13.4 * TILE + 17, 8.0 * TILE + 5, 4, 7, '#a2e4f5'); // thermos
  // Scenic Town Guide Signpost on Left Side of Deck
  px(ctx, 5.7 * TILE, 6.9 * TILE, 18, 12, '#362015');
  px(ctx, 5.7 * TILE + 1, 6.9 * TILE + 1, 16, 10, '#f2e8d5');
  px(ctx, 5.7 * TILE + 3, 6.9 * TILE + 3, 12, 3, '#6c9c70');
  px(ctx, 5.7 * TILE + 3, 6.9 * TILE + 7, 12, 2, '#5ca8c4');
  // Four Warm Corner Wooden Lantern Posts on Deck!
  for (const [lx, ly] of [[5.1, 6.1], [15.5, 6.1], [5.1, 10.5], [15.5, 10.5]]) {
    px(ctx, lx * TILE, ly * TILE - 7, 6, 10, '#2e1b12');
    px(ctx, lx * TILE + 1, ly * TILE - 5, 4, 5, '#ffe8a3');
  }

  drawStonePath(55, 14, 5, 6, true);
  drawStonePath(55, 20, 4, 19, false);
  drawStonePath(10, 27, 18, 3, false);
  drawStonePath(12, 30, 4, 9, false);

  // 4. Main Town Asphalt Road (y = 40..46) + Sidewalks, Curbs, Manholes, Storm Drains & Crosswalks
  const roadCol = isWet ? '#2d3340' : '#474c59';
  const roadHi = isWet ? '#3d4557' : '#565c6b';
  drawStonePath(0, 38, MAP_W, 2, false);
  drawStonePath(0, 46, MAP_W, 2, false);

  px(ctx, 0, 40 * TILE - 2, MAP_W * TILE, 3, '#c7c3ba');
  px(ctx, 0, 40 * TILE + 1, MAP_W * TILE, 3, '#262a33');
  px(ctx, 0, 40 * TILE + 3, MAP_W * TILE, 6 * TILE - 5, roadCol);
  px(ctx, 0, 46 * TILE - 2, MAP_W * TILE, 3, '#b8b4ab');

  for (let i = 0; i < 750; i++) {
    const rx = Math.floor(hash2(i, 1.9) * MAP_W * TILE);
    const ry = 40 * TILE + 4 + Math.floor(hash2(i, 4.7) * (6 * TILE - 8));
    px(ctx, rx, ry, 2, 1, i % 2 === 0 ? roadHi : '#2d313b');
  }
  for (const cx of [10, 25, 39, 52, 66]) {
    px(ctx, cx * TILE, 42 * TILE, 6, 1, '#2b2f38');
    px(ctx, cx * TILE + 5, 42 * TILE + 1, 5, 1, '#2b2f38');
    px(ctx, cx * TILE + 9, 42 * TILE + 2, 4, 1, '#2b2f38');
  }

  for (const mx of [12, 26, 40, 53, 68]) {
    const mpx = mx * TILE + 8;
    const mpy = 44 * TILE + 4;
    pxCircle(ctx, mpx, mpy, 6, '#30343d');
    pxCircle(ctx, mpx, mpy, 5, '#59606e');
    pxCircle(ctx, mpx, mpy, 3, '#444a57');
    px(ctx, mpx - 1, mpy - 1, 2, 2, '#737c8c');
  }
  for (let gx = 4; gx < MAP_W - 2; gx += 10) {
    const gpx = gx * TILE;
    px(ctx, gpx, 40 * TILE + 2, 10, 5, '#262a33');
    for (let bar = 1; bar < 9; bar += 2) px(ctx, gpx + bar, 40 * TILE + 3, 1, 3, '#616875');
  }

  px(ctx, 0, 40 * TILE + 8, MAP_W * TILE, 2, '#e6e3db');
  px(ctx, 0, 46 * TILE - 8, MAP_W * TILE, 2, '#e6e3db');

  const crosswalkXs = [15, 29, 43, 56];
  for (let cx = 8; cx < MAP_W * TILE; cx += 34) {
    const inCrosswalk = crosswalkXs.some((xw) => cx + 20 > xw * TILE - 6 && cx < (xw + 2) * TILE + 6);
    if (!inCrosswalk) px(ctx, cx, 43 * TILE - 1, 18, 2, '#d9d5cc');
  }
  for (const cx of crosswalkXs) {
    for (let sy = 40 * TILE + 12; sy < 46 * TILE - 12; sy += 12) {
      px(ctx, cx * TILE, sy, 2 * TILE, 7, '#edeae2');
    }
  }

  // Varied Japanese Guardrails by District:
  // 1) Apato Residential Frontage: Cozy dark-bronze chain bollards (less highway-like!)
  for (const [xStart, xEnd] of [[2, 13.0], [18.5, 24.5]] as Array<[number, number]>) {
    const rx = Math.round(xStart * TILE);
    const rw = Math.round((xEnd - xStart) * TILE);
    const ry = 40 * TILE - 8;
    px(ctx, rx, ry + 7, rw, 2, 'rgba(18, 14, 28, 0.28)');
    for (let postX = rx; postX <= rx + rw - 4; postX += 18) {
      px(ctx, postX, ry, 4, 8, '#28242e');
      px(ctx, postX + 1, ry + 1, 2, 6, '#5c5463');
      px(ctx, postX + 1, ry + 1, 2, 1, '#d9c5a0'); // subtle brass cap
      if (postX + 18 <= rx + rw) {
        // Sagging dark chain between bollards
        px(ctx, postX + 4, ry + 3, 4, 1, '#3b3642');
        px(ctx, postX + 8, ry + 4, 6, 1, '#3b3642');
        px(ctx, postX + 14, ry + 3, 4, 1, '#3b3642');
      }
    }
  }
  // 2) Shotengai & Main Avenue: Continuous White Steel Pipe Guardrails with Joint Collars!
  for (const [xStart, xEnd] of [[32.5, 41.5], [46.5, 54.5], [59.5, 81]] as Array<[number, number]>) {
    const rx = Math.round(xStart * TILE);
    const rw = Math.round((xEnd - xStart) * TILE);
    const ry = 40 * TILE - 8;
    px(ctx, rx, ry + 7, rw, 2, 'rgba(18, 14, 28, 0.34)');
    for (let postX = rx + 2; postX <= rx + rw - 4; postX += 22) {
      px(ctx, postX, ry, 4, 8, '#2d333d');
      px(ctx, postX + 1, ry + 1, 2, 6, '#e8edf2');
      // Pipe joint collar sleeve
      px(ctx, postX - 1, ry + 1, 6, 2, '#9ca5b3');
    }
    px(ctx, rx, ry, rw, 3, '#2d333d');
    px(ctx, rx + 1, ry + 1, rw - 2, 1, '#ffffff');
    px(ctx, rx, ry + 4, rw, 2, '#434a57');
    px(ctx, rx + 1, ry + 4, rw - 2, 1, '#cfd6de');
  }

  // 4b. NISHIKIGOI PARK ENHANCEMENTS: Gentle Curved Garden Stepping-Stone Walkways + Flowerbed Border!
  // Stepping stones curving around the eastern & southern garden lawn (never cutting awkwardly into the pond!)
  for (const [stx, sty] of [
    [46, 29], [48, 29], [50, 29], [52, 29.5], [54, 29.8], [56, 29.8], [58, 29.5],
    [60, 29], [62, 28.5], [63.5, 27], [64.2, 25], [64.2, 23], [63.5, 21], [61.5, 19.8], [59, 19.5],
  ]) {
    pxEllipse(ctx, stx * TILE + 8, sty * TILE + 8, 9, 6, '#6e6b63');
    pxEllipse(ctx, stx * TILE + 8, sty * TILE + 7, 8, 5, '#aba89e');
    px(ctx, stx * TILE + 5, sty * TILE + 5, 5, 2, '#c9c6bc');
  }
  // Charming Wooden Park Signpost ("にしきごいこうえん") & Flowerbeds on East Lawn!
  px(ctx, 66 * TILE, 26 * TILE, 20, 14, '#362118');
  px(ctx, 66 * TILE + 1, 26 * TILE + 1, 18, 10, '#f2e6cf');
  px(ctx, 66 * TILE + 4, 26 * TILE + 4, 12, 2, '#2d5c38');
  px(ctx, 66 * TILE + 4, 26 * TILE + 7, 10, 2, '#c95f76');
  px(ctx, 66 * TILE + 8, 26 * TILE + 12, 4, 8, '#5c3c28');

  // 5. Natural Stone Riverbanks (x = 0..46.5) curving organically into the Stone Dam & Koi Pond!
  px(ctx, 0, 20 * TILE - 3, 46.5 * TILE, 5, '#595751');
  px(ctx, 0, 20 * TILE - 2, 46.5 * TILE, 2, '#99958c');
  px(ctx, 0, 26 * TILE - 1, 46.5 * TILE, 5, '#595751');
  px(ctx, 0, 26 * TILE, 46.5 * TILE, 2, '#8c8880');

  // Upper Mountain Spring Pool feeding the Waterfall Crest (x = 18..22, y = 9.8..13.2)
  pxEllipse(ctx, 19.9 * TILE, 11.4 * TILE, 34, 20, '#4f5452');
  pxEllipse(ctx, 19.9 * TILE, 11.5 * TILE, 30, 17, '#2d7d96');
  pxEllipse(ctx, 19.9 * TILE, 11.7 * TILE, 24, 13, '#449cb5');
  for (const [srx, sry, sr] of [
    [17.8 * TILE, 11.0 * TILE, 8],
    [22.0 * TILE, 11.2 * TILE, 9],
    [18.5 * TILE, 10.2 * TILE, 7],
    [21.2 * TILE, 10.3 * TILE, 7],
  ]) {
    pxCircle(ctx, srx, sry, sr + 1, '#272b30');
    pxCircle(ctx, srx, sry, sr, '#636866');
    pxCircle(ctx, srx - 2, sry - 2, Math.max(3, sr - 3), '#8a8f8c');
  }

  return c;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
}

interface DustPuff {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

export function PixelCanvas({ onInteract }: { onInteract: (item: WorldInteractable) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const season = useGameStore((s) => s.season);
  const weather = useGameStore((s) => s.weather);
  const groundRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    groundRef.current = buildGroundLayer(season, weather);
  }, [season, weather]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let pxPos = useGameStore.getState().playerX;
    let pyPos = useGameStore.getState().playerY;
    let pDir: FacingDir = useGameStore.getState().playerDir;
    let walkAnim = 0;
    let camX = pxPos * TILE;
    let camY = pyPos * TILE;
    let tapGoal: { x: number; y: number } | null = null;
    let dustCooldown = 0;
    let squashTimer = 0;
    const keys: Record<string, boolean> = {};
    const dustPuffs: DustPuff[] = [];

    const envParticles: Particle[] = Array.from({ length: 85 }, (_, i) => ({
      x: hash2(i, 1.3) * MAP_W * TILE,
      y: hash2(i, 7.1) * MAP_H * TILE,
      vx: 10 + hash2(i, 3.2) * 14,
      vy: 14 + hash2(i, 5.4) * 18,
      size: i % 3 === 0 ? 3 : 2,
      phase: i * 1.1,
    }));

    const rainDrops = Array.from({ length: 130 }, (_, i) => ({
      nx: hash2(i, 2.2),
      ny: hash2(i, 9.4),
      speed: 0.72 + (i % 5) * 0.14,
      len: 14 + (i % 3) * 5,
    }));

    const worldRipples = Array.from({ length: 34 }, (_, i) => {
      const onRiver = i % 3 === 0;
      const rx = onRiver ? hash2(i, 4.1) * 44 * TILE : hash2(i, 6.2) * (MAP_W - 2) * TILE;
      const ry = onRiver ? (20.8 + hash2(i, 2.7) * 4.4) * TILE : (39.2 + hash2(i, 8.3) * 6.8) * TILE;
      return { x: rx, y: ry, r: hash2(i, 1.1) * 5, maxR: 5 + (i % 3) * 1.5 };
    });

    const koiFish = Array.from({ length: 9 }, (_, i) => ({
      ang: (i / 9) * Math.PI * 2,
      rx: 24 + (i % 4) * 21,
      ry: 12 + (i % 3) * 13,
      speed: 0.36 + (i % 4) * 0.14,
      size: i % 3 === 0 ? 1.3 : i % 3 === 1 ? 1.0 : 0.78,
      color: ['#ff5e3a', '#ffffff', '#ffa82e', '#f24444', '#ffd166'][i % 5],
    }));

    const onKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
      const st = useGameStore.getState();
      if (!st.started) return;
      if (e.code === 'KeyE' && st.modal.type === 'none' && st.nearbyInteractable) {
        squashTimer = 0.16;
        onInteract(st.nearbyInteractable);
      } else if (e.code === 'KeyF' && st.modal.type === 'none') {
        st.toggleFurigana();
      } else if (e.code === 'KeyR' && st.modal.type === 'none') {
        st.toggleRomaji();
      } else if (e.code === 'KeyM') {
        st.setModal(st.modal.type === 'sumaho' ? { type: 'none' } : { type: 'sumaho', payload: { app: 'home' } });
      } else if (e.code === 'Tab') {
        e.preventDefault();
        st.setModal(st.modal.type === 'dictionary' ? { type: 'none' } : { type: 'dictionary' });
      } else if (e.code === 'Escape') {
        st.closeModal();
        if (st.isSitting) st.setSitting(false);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      const st = useGameStore.getState();
      if (!st.started || st.modal.type !== 'none') return;
      const rect = canvas.getBoundingClientRect();
      const isMobile = window.innerWidth < 768;
      const zoom = st.cameraOverride?.zoom ?? (isMobile ? 2.4 : 3.15);
      const clickX = (e.clientX - rect.left - rect.width / 2) / zoom + camX;
      const clickY = (e.clientY - rect.top - rect.height / 2) / zoom + camY;
      tapGoal = { x: clickX / TILE, y: clickY / TILE };
      if (st.isSitting) st.setSitting(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointerdown', onPointerDown);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;
    let fpsFrames = 0;
    let fpsTimer = 0;

    const drawQuestBeacon = (tx: number, ty: number) => {
      const bx = Math.round(tx * TILE);
      const bobY = Math.round(Math.sin(elapsed * 5.2) * 3.5);
      const by = Math.round(ty * TILE - 34 + bobY);
      // Crisp golden-pink pixel arrow pointing down at next guided learning spot!
      px(ctx, bx - 5, by - 8, 10, 5, '#261829');
      px(ctx, bx - 4, by - 7, 8, 3, '#ffd966');
      px(ctx, bx - 3, by - 3, 6, 3, '#261829');
      px(ctx, bx - 2, by - 3, 4, 2, '#ffb7c5');
      px(ctx, bx - 1, by, 2, 2, '#ffffff');
    };

    const drawGlow = (gx: number, gy: number, radius: number, colorRgba: string) => {
      const grad = ctx.createRadialGradient(gx, gy, 2, gx, gy, radius);
      grad.addColorStop(0, colorRgba);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(gx - radius, gy - radius, radius * 2, radius * 2);
    };

    const loop = (now: number) => {
      const rawDt = (now - lastTs) / 1000;
      lastTs = now;
      const dt = Math.min(0.05, rawDt);
      elapsed += dt;

      fpsFrames++;
      fpsTimer += rawDt;
      if (fpsTimer >= 0.5) {
        useGameStore.getState().setFps(Math.round(fpsFrames / fpsTimer));
        fpsFrames = 0;
        fpsTimer = 0;
      }

      const st = useGameStore.getState();
      if (st.shakePower > 0) st.decayShake();

      if (st.teleportTarget) {
        pxPos = st.teleportTarget.x;
        pyPos = st.teleportTarget.y;
        camX = pxPos * TILE;
        camY = pyPos * TILE;
        tapGoal = null;
        st.clearTeleport();
      }

      // Snap cleanly onto bench seat center facing down when sitting so posture matches the wooden bench!
      if (st.isSitting && st.sitBenchPos) {
        pxPos = st.sitBenchPos.x;
        pyPos = st.sitBenchPos.y + 0.14;
        pDir = 'down';
      }

      let mx = st.joystickInput.x;
      let my = st.joystickInput.y;
      if (st.started && st.modal.type === 'none' && !st.isSitting) {
        if (keys['KeyW'] || keys['ArrowUp']) my -= 1;
        if (keys['KeyS'] || keys['ArrowDown']) my += 1;
        if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
        if (keys['KeyD'] || keys['ArrowRight']) mx += 1;
      }

      if (Math.hypot(mx, my) > 0.1) {
        tapGoal = null;
      } else if (tapGoal && st.started && st.modal.type === 'none' && !st.isSitting) {
        const dx = tapGoal.x - pxPos;
        const dy = tapGoal.y - pyPos;
        const d = Math.hypot(dx, dy);
        if (d < 0.28) tapGoal = null;
        else {
          mx = dx / d;
          my = dy / d;
        }
      }

      const mLen = Math.hypot(mx, my);
      const sprinting = !!(keys['ShiftLeft'] || keys['ShiftRight'] || st.isSprintingTouch);
      const speed = mLen > 0.1 ? (sprinting ? 8.8 : 5.4) : 0;

      if (speed > 0) {
        const nx = (mx / Math.max(1, mLen)) * speed * dt;
        const ny = (my / Math.max(1, mLen)) * speed * dt;
        if (Math.abs(mx) > Math.abs(my)) pDir = mx > 0 ? 'right' : 'left';
        else pDir = my > 0 ? 'down' : 'up';

        if (st.sceneLocation === 'apato_interior') {
          if (!isBlockedInterior(pxPos + nx, pyPos)) pxPos += nx;
          if (!isBlockedInterior(pxPos, pyPos + ny)) pyPos += ny;
          soundEngine.playFootstep('wood');
        } else if (st.sceneLocation !== 'town') {
          if (!isBlockedShopInterior(pxPos + nx, pyPos)) pxPos += nx;
          if (!isBlockedShopInterior(pxPos, pyPos + ny)) pyPos += ny;
          soundEngine.playFootstep('wood');
        } else {
          if (!isBlockedTile(pxPos + nx, pyPos)) pxPos += nx;
          if (!isBlockedTile(pxPos, pyPos + ny)) pyPos += ny;
          soundEngine.playFootstep(pyPos > 38 && pyPos < 47 ? 'stone' : 'grass');
        }
        walkAnim += dt * (sprinting ? 10.5 : 7.2);

        dustCooldown -= dt;
        if (dustCooldown <= 0) {
          dustPuffs.push({ x: pxPos * TILE, y: pyPos * TILE - 1, life: 0, maxLife: 0.34 });
          dustCooldown = sprinting ? 0.1 : 0.22;
        }
      } else {
        walkAnim = 0;
      }

      if (squashTimer > 0) squashTimer = Math.max(0, squashTimer - dt);

      const zoneId = st.sceneLocation === 'apato_interior' ? 'apato' : st.sceneLocation !== 'town' ? 'shotengai' : detectZone(pxPos, pyPos);
      if (zoneId !== st.currentZone) st.setCurrentZone(zoneId);
      soundEngine.setBgmMoodFromWorld(st.sceneLocation, zoneId, st.timeOfDay);

      // Kurir Delivery: must walk right up to recipient NPC to hand over package!
      if (st.delivery?.active && st.sceneLocation === 'town') {
        const targetNpc = NPCS.find((n) => n.id === st.delivery?.targetNpcId);
        if (targetNpc && Math.hypot(pxPos - targetNpc.x, pyPos - targetNpc.y) <= 2.4) {
          st.completeDelivery();
        }
      }

      let closest: WorldInteractable | null = null;
      let bestD = Infinity;
      for (const item of WORLD_INTERACTABLES) {
        if (item.scene !== st.sceneLocation) continue;
        const d = Math.hypot(pxPos - item.x, pyPos - item.y);
        if (d <= item.radius && d < bestD) {
          bestD = d;
          closest = item;
        }
      }
      if (closest?.id !== st.nearbyInteractable?.id) {
        st.setNearbyInteractable(closest);
        if (closest?.zukanId) {
          const isNew = st.unlockZukan(closest.zukanId);
          if (isNew) st.showToast(`Zukan Baru: ${closest.labelJp} (+25 XP)`);
        }
      }

      if (Math.hypot(pxPos - st.playerX, pyPos - st.playerY) > 0.22) {
        st.setPlayerPos(pxPos, pyPos, pDir);
      }

      // Camera Framing (Mobile vertical safe offset keeps player clearly visible ABOVE bottom joystick & prompt!)
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewW = canvas.width / dpr;
      const viewH = canvas.height / dpr;
      const isPortraitMobile = viewW < 680;
      const isShortLandscape = viewH < 520;
      const isTablet = viewW >= 680 && viewW < 1080 && !isShortLandscape;
      const isInterior = st.sceneLocation !== 'town';

      const autoZoom = isInterior
        ? isPortraitMobile
          ? Math.min(2.6, (viewW - 24) / (15 * TILE))
          : isShortLandscape
            ? Math.min(2.3, (viewH - 36) / (12.5 * TILE))
            : isTablet
              ? 3.35
              : 4.1
        : isPortraitMobile
          ? 2.25
          : isShortLandscape
            ? 2.05
            : isTablet
              ? 2.65
              : 3.15;

      const zoom = st.cameraOverride?.zoom ?? autoZoom;
      const mobileSafeOffsetY =
        (isPortraitMobile || isShortLandscape) && st.started && st.sceneLocation === 'town'
          ? (isShortLandscape ? 1.1 : 1.8) * TILE
          : 0;

      const targetCamX = st.cameraOverride
        ? st.cameraOverride.x * TILE
        : isInterior
          ? 10 * TILE
          : !st.started
            ? 22 * TILE + Math.sin(elapsed * 0.22) * 48
            : pxPos * TILE;
      const targetCamY = st.cameraOverride
        ? st.cameraOverride.y * TILE
        : isInterior
          ? 8.6 * TILE
          : !st.started
            ? 36.8 * TILE
            : pyPos * TILE + mobileSafeOffsetY;

      camX += (targetCamX - camX) * (st.cameraOverride ? 1 : Math.min(1, dt * 7));
      camY += (targetCamY - camY) * (st.cameraOverride ? 1 : Math.min(1, dt * 7));

      if (st.sceneLocation === 'town' && !st.cameraOverride) {
        const halfW = viewW / (2 * zoom);
        const halfH = viewH / (2 * zoom);
        camX = Math.max(halfW, Math.min(MAP_W * TILE - halfW, camX));
        camY = Math.max(halfH, Math.min(MAP_H * TILE - halfH, camY));
      }

      const shakeX = st.shakePower > 0 ? (Math.random() - 0.5) * st.shakePower * 2 : 0;
      const shakeY = st.shakePower > 0 ? (Math.random() - 0.5) * st.shakePower * 2 : 0;

      // =========================================================================
      // RENDER PASS 1: BASE PIXEL WORLD
      // =========================================================================
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = '#16111E';
      ctx.fillRect(0, 0, viewW, viewH);

      const applyWorldCamera = () => {
        ctx.translate(Math.round(viewW / 2 + shakeX), Math.round(viewH / 2 + shakeY));
        ctx.scale(zoom, zoom);
        ctx.translate(-Math.round(camX), -Math.round(camY));
      };

      ctx.save();
      applyWorldCamera();

      const isLit = st.timeOfDay === 'blue_hour' || st.timeOfDay === 'night';
      const walkFrame = speed > 0 ? Math.floor(walkAnim) % 4 : 0;
      const squashAmt = squashTimer > 0 ? Math.sin((squashTimer / 0.16) * Math.PI) * 0.14 : 0;
      const stepSquash = speed > 0 ? Math.sin(walkAnim * Math.PI) * 0.04 : 0;
      const pSquashX = 1 + squashAmt - stepSquash * 0.5;
      const pSquashY = 1 - squashAmt + stepSquash;

      if (st.sceneLocation === 'apato_interior') {
        drawApatoInteriorBase(ctx, st.timeOfDay, st.weather, isLit, elapsed);
        // Proper Y-Sorting between Player & Round Chabudai Tea Table!
        const chabudaiY = 10.45 * TILE;
        const playerDrawY = pyPos * TILE;
        const drawPlayer = () =>
          drawPixelCharacter(ctx, pxPos * TILE, playerDrawY, pDir, walkFrame, elapsed, {
            role: 'player',
            gender: st.gender,
            hairStyle: st.hairStyle,
            hairColor: st.hairColor,
            eyeColor: st.eyeColor,
            outfit: st.outfit,
            sitting: st.isSitting,
            squashX: pSquashX,
            squashY: pSquashY,
          });
        if (playerDrawY < chabudaiY) {
          drawPlayer();
          drawApatoChabudai(ctx, elapsed);
        } else {
          drawApatoChabudai(ctx, elapsed);
          drawPlayer();
        }
        if (st.started && st.questStep < GUIDED_QUEST_STEPS.length) {
          const qs = GUIDED_QUEST_STEPS[st.questStep];
          if (qs.targetScene === 'apato_interior') {
            drawQuestBeacon(qs.targetX, qs.targetY);
          } else {
            drawQuestBeacon(10.0, 13.3);
          }
        }
      } else if (st.sceneLocation !== 'town') {
        // PLAYABLE BAITO SHOP INTERIORS — Player is the STAFF BEHIND the counter, serving Customers IN FRONT!
        const shopScene = st.sceneLocation as 'konbini_interior' | 'ramen_interior' | 'cafe_interior' | 'bookstore_interior';
        if (shopScene === 'konbini_interior') drawKonbiniInterior(ctx, elapsed);
        else if (shopScene === 'ramen_interior') drawRamenInterior(ctx, elapsed);
        else if (shopScene === 'cafe_interior') drawCafeInterior(ctx, elapsed);
        else drawBookstoreInterior(ctx, elapsed);

        // Queueing Customer NPC IN FRONT of counter facing UP toward Player Staff, plus 2nd browsing Customer!
        const primaryCustomer =
          shopScene === 'konbini_interior'
            ? 'misaki'
            : shopScene === 'ramen_interior'
              ? 'tanaka'
              : shopScene === 'cafe_interior'
                ? 'miko'
                : 'misaki';
        const browsingCustomer = primaryCustomer === 'misaki' ? 'tanaka' : 'misaki';

        const shopEntities: Array<{ sortY: number; draw: () => void }> = [
          {
            sortY: 7.05 * TILE,
            draw: () => drawShopCounterOverlay(ctx, shopScene, elapsed),
          },
          {
            sortY: 8.15 * TILE,
            draw: () =>
              drawPixelCharacter(ctx, 10.0 * TILE, 8.15 * TILE, 'up', 0, elapsed, { role: primaryCustomer }),
          },
          {
            sortY: 11.4 * TILE,
            draw: () =>
              drawPixelCharacter(ctx, 12.6 * TILE, 11.4 * TILE, 'left', 0, elapsed + 1.5, { role: browsingCustomer }),
          },
          {
            sortY: pyPos * TILE,
            draw: () =>
              drawPixelCharacter(ctx, pxPos * TILE, pyPos * TILE, pDir, walkFrame, elapsed, {
                role: 'player',
                gender: st.gender,
                hairStyle: st.hairStyle,
                hairColor: st.hairColor,
                eyeColor: st.eyeColor,
                outfit: st.outfit,
                squashX: pSquashX,
                squashY: pSquashY,
              }),
          },
        ];
        shopEntities.sort((a, b) => a.sortY - b.sortY);
        for (const ent of shopEntities) ent.draw();

        // Quest Beacon right on Staff Work Mat BEHIND counter for Step 2!
        if (st.started && st.questStep === 2 && shopScene === 'konbini_interior') {
          drawQuestBeacon(10.0, 5.5);
        }
      } else {
        if (groundRef.current) ctx.drawImage(groundRef.current, 0, 0);

        const waterBase = st.timeOfDay === 'night' ? '#17384d' : st.timeOfDay === 'blue_hour' ? '#244f6e' : '#2d7d96';
        const waterMid = st.timeOfDay === 'night' ? '#214d66' : st.timeOfDay === 'blue_hour' ? '#366f94' : '#449cb5';
        const waterDeep = st.timeOfDay === 'night' ? '#10293b' : '#20637a';
        const waterGlint = st.timeOfDay === 'blue_hour' ? '#ffc285' : '#a8edf2';

        // --- A. SAKURAGAWA RIVER CLIPPED CLEANLY + SEAMLESS CONNECTING CREEK INTO KOI POND! ---
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 20 * TILE + 2, 47.2 * TILE, 6 * TILE - 3);
        ctx.clip();

        px(ctx, 0, 20 * TILE + 2, 47.2 * TILE, 6 * TILE - 3, waterBase);
        px(ctx, 0, 20 * TILE + 6, 47.2 * TILE, 4 * TILE, waterMid);
        px(ctx, 0, 21 * TILE + 6, 47.2 * TILE, 2 * TILE, waterDeep);

        const flowShift = Math.floor(elapsed * 22) % 32;
        for (let wy = 20 * TILE + 8; wy < 26 * TILE - 6; wy += 10) {
          for (let wx = -32; wx < 48 * TILE; wx += 32) {
            const sx = wx + flowShift + ((wy * 3) % 16);
            px(ctx, sx, wy, 9, 2, waterGlint);
            px(ctx, sx + 14, wy + 4, 4, 1, 'rgba(255,255,255,0.45)');
          }
        }
        ctx.restore();

        // ORGANIC BI-LOBED JAPANESE GARDEN KOI POND + OVER-WATER TIMBER PIER (Zero rigid oval, zero foam ladder!)
        const pcx = Math.round(56.5 * TILE);
        const pcy = Math.round(24.6 * TILE);

        // Multi-lobe organic natural pond silhouette (West cove + Main basin + East bay)
        const pondLobes: Array<[number, number, number, number]> = [
          [49.0 * TILE, 23.6 * TILE, 40, 38],
          [pcx - 18, pcy + 2, 82, 54],
          [pcx + 36, pcy - 6, 66, 44],
          [pcx + 28, pcy + 16, 58, 34],
        ];
        // Outer mossy stone rim
        for (const [lx, ly, rx0, ry0] of pondLobes) pxEllipse(ctx, lx, ly + 1, rx0 + 6, ry0 + 6, '#4c524b');
        for (const [lx, ly, rx0, ry0] of pondLobes) pxEllipse(ctx, lx, ly - 1, rx0 + 3, ry0 + 3, '#838a80');
        // Shallow turquoise water
        for (const [lx, ly, rx0, ry0] of pondLobes) pxEllipse(ctx, lx, ly + 1, rx0, ry0, waterBase);
        // Mid-depth water
        for (const [lx, ly, rx0, ry0] of pondLobes) pxEllipse(ctx, lx, ly + 2, Math.max(12, rx0 - 11), Math.max(8, ry0 - 9), waterMid);
        // Deep center basin
        pxEllipse(ctx, pcx + 6, pcy + 2, 54, 24, waterDeep);
        pxEllipse(ctx, pcx + 32, pcy - 4, 32, 16, waterDeep);

        // Natural Shore Boulders & Mossy Rocks nestled asymmetrically around pond perimeter!
        const shoreRocks: Array<[number, number, number, number]> = [
          [46.8 * TILE, 20.5 * TILE, 10, 7],
          [47.5 * TILE, 21.8 * TILE, 7, 6],
          [47.2 * TILE, 23.4 * TILE, 6, 5],
          [47.6 * TILE, 25.0 * TILE, 8, 6],
          [46.8 * TILE, 26.3 * TILE, 10, 7],
          [pcx - 56, pcy - 44, 11, 7],
          [pcx + 86, pcy - 26, 12, 8],
          [pcx + 76, pcy + 28, 10, 7],
          [pcx - 74, pcy + 40, 9, 6],
        ];
        for (const [bx, by, brx, bry] of shoreRocks) {
          pxEllipse(ctx, bx, by + 2, brx + 1, bry + 1, '#252a2e');
          pxEllipse(ctx, bx, by, brx, bry, '#686e6b');
          pxEllipse(ctx, bx - 1, by - 2, Math.max(3, brx - 3), Math.max(2, bry - 3), '#979e9a');
          if (brx >= 9) px(ctx, bx - 3, by - bry + 2, 6, 3, '#4c7d48'); // moss cap!
        }

        // Organic Staggered Spillway Foam Curls ONLY in the gaps between weir rocks!
        const fWave = Math.round(Math.sin(elapsed * 5.2) * 1.5);
        for (const [fx, fy, fw] of [
          [48.2 * TILE, 21.1 * TILE, 7],
          [48.5 * TILE, 22.6 * TILE, 9],
          [48.3 * TILE, 24.1 * TILE, 8],
          [48.0 * TILE, 25.6 * TILE, 6],
        ]) {
          pxEllipse(ctx, fx + fWave, fy, fw, 3, 'rgba(215, 248, 252, 0.72)');
          px(ctx, fx + fWave - 2, fy - 1, Math.max(3, fw - 3), 2, '#ffffff');
        }

        // Aquatic Reeds & Underwater Pebbles
        for (const [ux, uy, ur] of [
          [pcx - 45, pcy - 24, 3],
          [pcx + 42, pcy + 24, 4],
          [pcx + 70, pcy - 8, 3],
        ]) {
          pxCircle(ctx, ux, uy, ur, 'rgba(20, 48, 56, 0.45)');
        }
        for (const [rx0, ry0] of [
          [pcx - 86, pcy + 24],
          [pcx + 84, pcy - 18],
          [pcx + 70, pcy + 34],
        ]) {
          px(ctx, rx0, ry0 - 9, 2, 11, '#2a5e38');
          px(ctx, rx0 + 3, ry0 - 12, 2, 14, '#468a50');
          px(ctx, rx0 + 6, ry0 - 7, 2, 9, '#2a5e38');
        }

        // OVER-WATER WOODEN VIEWING PIER (Drawn AFTER pond water with water shadow & pilings dipping cleanly into the pond!)
        const pierX = Math.round(51.4 * TILE);
        const pierY = Math.round(26.4 * TILE);
        const pierW = Math.round(4.8 * TILE);
        const pierH = Math.round(2.8 * TILE);
        // Dark reflection shadow cast onto pond water beneath pier!
        px(ctx, pierX + 2, pierY + pierH - 2, pierW, 6, 'rgba(10, 26, 38, 0.46)');
        // Submerged timber pilings
        for (const pilX of [pierX + 4, pierX + pierW - 8]) {
          px(ctx, pilX, pierY - 2, 4, pierH + 6, '#362014');
          px(ctx, pilX + 1, pierY - 2, 2, pierH + 4, '#593723');
        }
        // Warm horizontal cedar planks extending right out OVER the water!
        px(ctx, pierX, pierY, pierW, pierH, '#301c12');
        for (let py = pierY + 2; py < pierY + pierH - 2; py += 5) {
          px(ctx, pierX + 2, py, pierW - 4, 4, '#a67047');
          px(ctx, pierX + 2, py, pierW - 4, 1, '#c98e5f');
        }
        // Wooden mooring corner posts at north water edge
        px(ctx, pierX, pierY - 4, 5, 8, '#3d2417');
        px(ctx, pierX + 1, pierY - 3, 3, 5, '#bd8457');
        px(ctx, pierX + pierW - 5, pierY - 4, 5, 8, '#3d2417');
        px(ctx, pierX + pierW - 4, pierY - 3, 3, 5, '#bd8457');

        // Soft Tree Canopy Reflections on Koi Pond & River Surface!
        const reflCol = st.season === 'spring' ? 'rgba(235, 165, 195, 0.16)' : st.season === 'autumn' ? 'rgba(220, 110, 62, 0.16)' : 'rgba(42, 96, 62, 0.18)';
        pxEllipse(ctx, pcx - 74, pcy - 26, 20, 10, reflCol);
        pxEllipse(ctx, pcx + 76, pcy - 22, 24, 12, reflCol);
        pxEllipse(ctx, 24.5 * TILE, 21.6 * TILE, 18, 9, reflCol);
        pxEllipse(ctx, 35.5 * TILE, 21.6 * TILE, 20, 10, reflCol);

        // Varied-Size Swimming Pixel Koi Fish
        for (const k of koiFish) {
          const ang = k.ang + elapsed * k.speed;
          const kx = Math.round(pcx + Math.cos(ang) * k.rx);
          const ky = Math.round(pcy + Math.sin(ang) * k.ry);
          const tail = Math.round(Math.sin(elapsed * 9 + k.ang));
          const len = Math.round(7 * k.size);
          const thick = Math.max(2, Math.round(3 * k.size));
          px(ctx, kx - 2, ky + 3, len, 2, 'rgba(10, 28, 38, 0.42)');
          px(ctx, kx - Math.floor(len / 2), ky - 1, len, thick, k.color);
          px(ctx, kx - 1, ky - 1, Math.max(2, Math.floor(len / 3)), Math.max(1, thick - 1), k.color === '#ffffff' ? '#ff5238' : '#ffffff');
          px(ctx, kx + (Math.sin(ang) > 0 ? Math.ceil(len / 2) : -Math.ceil(len / 2) - 2), ky - 1 + tail, 3, 2, '#ffd6a8');
        }

        // Pixelated Lily Pads & Pink Lotus
        for (const [lx, ly, hasFlower] of [
          [pcx - 56, pcy - 18, true],
          [pcx - 42, pcy - 12, false],
          [pcx + 56, pcy - 16, true],
          [pcx + 68, pcy + 14, false],
          [pcx - 32, pcy + 28, true],
          [pcx + 22, pcy + 24, false],
        ] as [number, number, boolean][]) {
          pxEllipse(ctx, lx, ly, 7, 5, '#265c3d');
          pxEllipse(ctx, lx, ly - 1, 6, 4, '#46945d');
          px(ctx, lx + 2, ly - 1, 4, 2, waterMid);
          if (hasFlower) {
            px(ctx, lx - 3, ly - 5, 6, 4, '#ff9cb8');
            px(ctx, lx - 2, ly - 6, 4, 2, '#ffd4e2');
            px(ctx, lx - 1, ly - 4, 2, 1, '#ffe478');
          }
        }

        // Animated shimmer in Upper Mountain Spring Pool feeding Waterfall Crest!
        const spShift = Math.floor(elapsed * 16) % 16;
        px(ctx, 18.8 * TILE + (spShift % 6), 11.4 * TILE, 10, 2, '#b6f0f5');
        px(ctx, 19.6 * TILE, 12.2 * TILE + (spShift % 4), 14, 2, '#dff8fa');

        // --- B. ORGANIC NATURAL WATERFALL (Uneven pinched-to-fanning width, mid-rock split, varied flow streaks & plunge foam!) ---
        const wfCenterX = Math.round(19.9 * TILE);
        const wfTopY = Math.round(13.2 * TILE);
        const wfH = Math.round(7.6 * TILE);

        // Dark wet gorge shadow + uneven cascading turquoise water column (narrow at crest, widens into plunge pool!)
        for (let row = 0; row < wfH; row += 3) {
          const t = row / wfH;
          const halfW = Math.round(13 + t * 12 + Math.sin(t * 7.0) * 3);
          px(ctx, wfCenterX - halfW - 2, wfTopY + row, (halfW + 2) * 2, 3, '#2b4a59');
          px(ctx, wfCenterX - halfW, wfTopY + row, halfW * 2, 3, t < 0.25 ? '#75c4d6' : '#56a6bd');
          px(ctx, wfCenterX - halfW + 4, wfTopY + row, Math.max(4, (halfW - 4) * 2), 3, '#9be0eb');
        }
        // Jagged mid-waterfall mossy rock ledge splitting the flow organically!
        px(ctx, wfCenterX - 6, wfTopY + 34, 13, 10, '#363b40');
        px(ctx, wfCenterX - 5, wfTopY + 35, 11, 7, '#5c6166');
        px(ctx, wfCenterX - 4, wfTopY + 34, 8, 3, '#4c7544');

        // Varied Long & Short Animated Vertical Foam Streaks (never repetitive bricks!)
        const streaks = [
          { dx: -11, len: 18, speed: 68, phase: 0 },
          { dx: -5, len: 11, speed: 84, phase: 22 },
          { dx: 1, len: 22, speed: 74, phase: 45 },
          { dx: 7, len: 14, speed: 92, phase: 11 },
          { dx: 12, len: 16, speed: 64, phase: 33 },
        ];
        for (const sr of streaks) {
          for (let rep = 0; rep < 3; rep++) {
            const sy = wfTopY + ((Math.floor(elapsed * sr.speed + sr.phase + rep * 38)) % (wfH - 12));
            const spread = ((sy - wfTopY) / wfH) * 1.35 + 0.7;
            px(ctx, wfCenterX + Math.round(sr.dx * spread), sy, 3, Math.min(sr.len, wfTopY + wfH - sy - 4), '#eefbff');
          }
        }
        // Foamy crest lip + billowing animated plunge pool whitewater + bouncing spray droplets!
        px(ctx, wfCenterX - 15, wfTopY, 30, 5, '#e8f9fc');
        const fp = Math.round(Math.sin(elapsed * 6.5) * 2);
        pxEllipse(ctx, wfCenterX - 10, wfTopY + wfH - 2, 14 + fp, 7, '#dcf5fa');
        pxEllipse(ctx, wfCenterX + 10, wfTopY + wfH - 1, 15 - fp, 7, '#dcf5fa');
        pxEllipse(ctx, wfCenterX, wfTopY + wfH + 1, 22, 8, '#ffffff');
        for (let d = 0; d < 8; d++) {
          const dropY = wfTopY + wfH - 5 - Math.abs(Math.sin(elapsed * 5.2 + d * 0.9)) * 10;
          px(ctx, wfCenterX - 18 + d * 5, dropY, 2, 2, '#ffffff');
        }

        // --- C. Bridge & Ekimae JR Station ---
        drawPixelBridge(ctx, 27.5, 19.5);
        drawEkimaeStation(ctx, st.season, isLit, elapsed);

        // World-Space Rain Puddle Ripples ONLY on Road/Sidewalk/River
        if (st.weather === 'rain') {
          ctx.strokeStyle = 'rgba(205, 232, 255, 0.42)';
          ctx.lineWidth = 1;
          for (const rp of worldRipples) {
            rp.r += dt * 11;
            if (rp.r > rp.maxR) rp.r = 1;
            ctx.beginPath();
            ctx.ellipse(rp.x, rp.y, rp.r * 1.35, rp.r * 0.65, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // Footstep Dust Puffs
        for (let i = dustPuffs.length - 1; i >= 0; i--) {
          const df = dustPuffs[i];
          df.life += dt;
          if (df.life >= df.maxLife) {
            dustPuffs.splice(i, 1);
            continue;
          }
          const a = (1 - df.life / df.maxLife) * 0.55;
          const s = 2 + Math.floor((df.life / df.maxLife) * 3);
          ctx.fillStyle = `rgba(235, 226, 212, ${a.toFixed(2)})`;
          ctx.fillRect(Math.round(df.x - s / 2), Math.round(df.y - df.life * 10), s, s);
        }

        // --- C2. GROUND-LEVEL WET PUDDLES, REFLECTIONS & CURB RUNOFF (Drawn UNDER player & NPCs!) ---
        if (st.weather === 'rain') {
          // Trickling rainwater runoff along north curb
          const runShift = Math.floor(elapsed * 28) % 24;
          px(ctx, 0, 40 * TILE + 2, MAP_W * TILE, 3, 'rgba(65, 98, 148, 0.44)');
          for (let rx = -24; rx < MAP_W * TILE; rx += 24) {
            px(ctx, rx + runShift, 40 * TILE + 3, 8, 1, 'rgba(186, 224, 255, 0.5)');
          }

          const puddlePools: Array<{ x: number; y: number; rx: number; ry: number; depth: number; col: string }> = [
            { x: 14.5 * TILE, y: 42.2 * TILE, rx: 32, ry: 12, depth: 0.85, col: isLit ? 'rgba(255, 206, 130, 0.48)' : 'rgba(165, 200, 232, 0.34)' },
            { x: 21.6 * TILE, y: 41.6 * TILE, rx: 22, ry: 10, depth: 0.9, col: isLit ? 'rgba(130, 224, 255, 0.52)' : 'rgba(155, 198, 232, 0.34)' },
            { x: 30.5 * TILE, y: 42.4 * TILE, rx: 42, ry: 14, depth: 0.95, col: isLit ? 'rgba(165, 250, 226, 0.48)' : 'rgba(165, 206, 235, 0.34)' },
            { x: 39.2 * TILE, y: 42.0 * TILE, rx: 24, ry: 11, depth: 0.95, col: isLit ? 'rgba(255, 118, 78, 0.54)' : 'rgba(160, 195, 228, 0.34)' },
            { x: 42.8 * TILE, y: 42.8 * TILE, rx: 44, ry: 15, depth: 1.0, col: isLit ? 'rgba(255, 192, 108, 0.50)' : 'rgba(165, 200, 232, 0.34)' },
            { x: 46.2 * TILE, y: 41.8 * TILE, rx: 22, ry: 10, depth: 0.85, col: isLit ? 'rgba(255, 118, 78, 0.50)' : 'rgba(160, 195, 228, 0.34)' },
            { x: 54.5 * TILE, y: 42.4 * TILE, rx: 36, ry: 13, depth: 0.88, col: isLit ? 'rgba(255, 200, 120, 0.44)' : 'rgba(165, 200, 232, 0.34)' },
          ];

          for (const p of puddlePools) {
            pxEllipse(ctx, p.x, p.y, p.rx, p.ry, 'rgba(16, 26, 48, 0.46)');
            pxEllipse(ctx, p.x + p.rx * 0.42, p.y + 3, p.rx * 0.58, p.ry * 0.72, 'rgba(16, 26, 48, 0.40)');
            pxEllipse(ctx, p.x - p.rx * 0.35, p.y - 2, p.rx * 0.48, p.ry * 0.65, 'rgba(24, 38, 66, 0.34)');
          }

          // Broken vertical light reflections INSIDE the puddles (strictly UNDERNEATH player!)
          for (const p of puddlePools) {
            const rows = Math.round(p.ry * 1.8);
            for (let dy = -Math.floor(rows * 0.45); dy < Math.floor(rows * 0.55); dy += 3) {
              const fade = (1 - Math.abs(dy) / (rows * 0.6)) * p.depth;
              const sh = Math.round(Math.sin(elapsed * 4.8 + dy * 0.55 + p.x) * 2.2);
              const segW = Math.max(4, Math.round(p.rx * 0.72 * fade));
              ctx.fillStyle = p.col;
              ctx.globalAlpha = Math.max(0.1, fade * 0.82);
              ctx.fillRect(Math.round(p.x - segW / 2 + sh), Math.round(p.y + dy), segW, 2);
            }
          }
          ctx.globalAlpha = 1;

          // Animated Rain Splash Crowns hitting wet asphalt (under player!)
          for (let sp = 0; sp < 14; sp++) {
            const phase = (elapsed * 3.8 + sp * 0.43) % 1;
            const sx = (10 + hash2(sp, Math.floor(elapsed * 2)) * 56) * TILE;
            const sy = (40.5 + hash2(sp + 5, 2.3) * 4.8) * TILE;
            if (phase < 0.35) {
              px(ctx, sx - 2, sy, 5, 1, 'rgba(216, 238, 255, 0.65)');
              px(ctx, sx - 1, sy - 2, 1, 2, 'rgba(255, 255, 255, 0.75)');
              px(ctx, sx + 1, sy - 2, 1, 2, 'rgba(255, 255, 255, 0.75)');
            }
          }
        }

        // --- C3. DRIFTING CLOUD SHADOWS DURING CLOUDY WEATHER (Clear visual distinction from Clear!) ---
        if (st.weather === 'cloudy') {
          ctx.fillStyle = 'rgba(24, 34, 58, 0.16)';
          for (let c = 0; c < 6; c++) {
            const cx = ((elapsed * 18 + c * 260) % (MAP_W * TILE + 260)) - 130;
            const cy = (8 + (c * 11) % 44) * TILE;
            pxEllipse(ctx, cx, cy, 96, 44, 'rgba(24, 34, 58, 0.15)');
            pxEllipse(ctx, cx + 48, cy + 12, 68, 32, 'rgba(24, 34, 58, 0.12)');
          }
        }

        // --- D. Y-SORTED WORLD ENTITIES ---
        const drawables: Array<{ sortY: number; draw: () => void }> = [];

        for (const b of BUILDINGS) {
          drawables.push({
            sortY: (b.ty + b.fh) * TILE,
            draw: () => drawPixelBuilding(ctx, b, st.season, isLit, elapsed),
          });
        }
        for (const t of TREES) {
          drawables.push({
            sortY: t.y * TILE,
            draw: () => drawPixelTree(ctx, t.x * TILE, t.y * TILE, t.kind, st.season, elapsed, t.scale ?? 1, 'all'),
          });
        }

        drawables.push({ sortY: 19.5 * TILE, draw: () => drawPixelToriiPillars(ctx, 30 * TILE, 19.5 * TILE) });
        drawables.push({ sortY: 14.8 * TILE, draw: () => drawPixelToriiPillars(ctx, 30 * TILE, 14.8 * TILE) });
        drawables.push({ sortY: 38.2 * TILE, draw: () => drawPixelVendingMachine(ctx, 21.6 * TILE, 38.2 * TILE, isLit) });
        drawables.push({
          sortY: 10.8 * TILE,
          draw: () => {
            px(ctx, 24 * TILE, 9.6 * TILE, 16, 20, '#362118');
            px(ctx, 24 * TILE + 1, 9.6 * TILE + 1, 14, 18, '#a66b41');
            px(ctx, 24 * TILE + 3, 9.6 * TILE + 4, 10, 6, '#f5efe6');
            px(ctx, 35 * TILE, 9.5 * TILE, 26, 22, '#362118');
            px(ctx, 35 * TILE + 2, 9.5 * TILE + 2, 22, 14, '#7d4d2e');
            for (let ex = 0; ex < 4; ex++) px(ctx, 35 * TILE + 4 + ex * 5, 9.5 * TILE + 5, 4, 5, '#f2dba8');
          },
        });

        for (const bn of BENCHES) drawables.push({ sortY: bn.y * TILE, draw: () => drawPixelBench(ctx, bn.x * TILE, bn.y * TILE) });
        for (const sl of STREETLAMPS) drawables.push({ sortY: sl.y * TILE, draw: () => drawPixelStreetlamp(ctx, sl.x * TILE, sl.y * TILE, sl.y < 30, isLit) });
        for (const [plx, ply] of [[50.6, 28.5], [56.8, 28.5], [61.5, 21.0]]) {
          drawables.push({ sortY: ply * TILE, draw: () => drawPixelStreetlamp(ctx, plx * TILE, ply * TILE, true, isLit) });
        }
        for (const up of UTILITY_POLES) drawables.push({ sortY: up.y * TILE, draw: () => drawPixelUtilityPole(ctx, up.x * TILE, up.y * TILE) });
        for (const bike of BICYCLES) {
          drawables.push({ sortY: (bike.y - 0.15) * TILE, draw: () => drawPixelBikeRack(ctx, bike.x * TILE, bike.y * TILE) });
          drawables.push({ sortY: bike.y * TILE, draw: () => drawPixelBicycle(ctx, bike.x * TILE, bike.y * TILE, bike.color) });
        }
        // Lush Mid-Level Bushes for organic residential, riverside & shrine depth
        for (const [bx, by] of [
          [7.4, 38.4], [20.2, 38.4], [25.6, 38.4], [47.4, 38.4], [59.8, 38.4],
          [22.4, 27.6], [37.4, 27.6], [44.2, 28.2], [50.2, 29.4], [58.5, 29.5], [63.5, 25.0], [56.0, 19.6], [23.8, 12.6], [36.2, 12.6],
        ]) {
          drawables.push({ sortY: by * TILE, draw: () => drawPixelBush(ctx, bx * TILE, by * TILE, st.season) });
        }
        for (const pot of FLOWER_POTS) drawables.push({ sortY: pot.y * TILE, draw: () => drawPixelFlowerPot(ctx, pot.x * TILE, pot.y * TILE, pot.color) });

        drawables.push({ sortY: 39.2 * TILE, draw: () => drawPixelCat(ctx, 11.2 * TILE, 39.2 * TILE, elapsed) });

        for (const npc of NPCS) {
          let nx = npc.x;
          let ny = npc.y;
          let ndir: FacingDir = npc.dir;
          let nframe = 0;
          const distToPlayer = Math.hypot(pxPos - npc.x, pyPos - npc.y);

          if (distToPlayer < 3.0) {
            const dx = pxPos - nx;
            const dy = pyPos - ny;
            ndir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up';
          } else if (npc.patrolAxis && npc.patrolRange) {
            const wave = Math.sin(elapsed * 0.65 + npc.x);
            const deriv = Math.cos(elapsed * 0.65 + npc.x);
            if (Math.abs(deriv) > 0.28) {
              nx += wave * npc.patrolRange;
              ndir = deriv > 0 ? 'right' : 'left';
              nframe = Math.floor(elapsed * 5) % 4;
            }
          }
          drawables.push({
            sortY: ny * TILE,
            draw: () => drawPixelCharacter(ctx, nx * TILE, ny * TILE, ndir, nframe, elapsed, { role: npc.id }),
          });
        }

        drawables.push({
          sortY: pyPos * TILE + (st.isSitting ? 4 : 0),
          draw: () =>
            drawPixelCharacter(ctx, pxPos * TILE, pyPos * TILE, pDir, walkFrame, elapsed, {
              role: 'player',
              gender: st.gender,
              hairStyle: st.hairStyle,
              hairColor: st.hairColor,
              eyeColor: st.eyeColor,
              outfit: st.outfit,
              sitting: st.isSitting,
              squashX: pSquashX,
              squashY: pSquashY,
            }),
        });

        drawables.sort((a, b) => a.sortY - b.sortY);
        for (const d of drawables) d.draw();

        // --- GUIDED QUEST BEACON ARROW (So player ALWAYS knows where to go next!) ---
        if (st.started && st.questStep < GUIDED_QUEST_STEPS.length) {
          const qs = GUIDED_QUEST_STEPS[st.questStep];
          if (qs.targetScene === 'town') {
            drawQuestBeacon(qs.targetX, qs.targetY);
          } else {
            drawQuestBeacon(14.5, 38.4); // Guide player into Apato doorway!
          }
        }
        if (st.delivery?.active) {
          const recip = NPCS.find((n) => n.id === st.delivery?.targetNpcId);
          if (recip) drawQuestBeacon(recip.x, recip.y);
        }

        // --- OVERHEAD FOREGROUND LAYER (Torii Arches + High Subtle Power Lines at Roof Eaves!) ---
        drawPixelToriiOverhead(ctx, 30 * TILE, 19.5 * TILE);
        drawPixelToriiOverhead(ctx, 30 * TILE, 14.8 * TILE);

        // Raised to y - 64 with gentle 5px sag & subtle opacity so they NEVER slice through windows/doors!
        ctx.strokeStyle = 'rgba(26, 24, 38, 0.36)';
        ctx.lineWidth = 0.85;
        for (let i = 0; i < UTILITY_POLES.length - 1; i++) {
          const p1 = UTILITY_POLES[i];
          const p2 = UTILITY_POLES[i + 1];
          for (const wireOff of [-7, 7]) {
            const x1 = p1.x * TILE + wireOff;
            const y1 = p1.y * TILE - 64;
            const x2 = p2.x * TILE + wireOff;
            const y2 = p2.y * TILE - 64;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 5, x2, y2);
            ctx.stroke();
          }
        }

        // Steam Puffs (Ramen & Sento Chimney)
        for (const ss of [
          { x: 42.5 * TILE, y: 34.2 * TILE, big: false },
          { x: 5.1 * TILE, y: 21.8 * TILE, big: true },
        ]) {
          for (let k = 0; k < 4; k++) {
            const cyc = (elapsed * 0.45 + k * 0.25) % 1;
            const sx = ss.x + Math.sin(elapsed * 2 + k * 1.5) * 4;
            const sy = ss.y - cyc * (ss.big ? 28 : 14);
            const r = (ss.big ? 5 : 3) + cyc * (ss.big ? 6 : 3);
            ctx.fillStyle = `rgba(250, 246, 242, ${(Math.sin(cyc * Math.PI) * 0.45).toFixed(2)})`;
            ctx.fillRect(Math.round(sx - r), Math.round(sy - r), Math.round(r * 2), Math.round(r * 1.5));
          }
        }

        // Seasonal Particles
        for (const p of envParticles) {
          p.x += (p.vx + Math.sin(elapsed * 1.8 + p.phase) * 10) * dt;
          p.y += p.vy * (st.weather === 'snow' ? 1.3 : 0.75) * dt;
          if (p.x > MAP_W * TILE) p.x -= MAP_W * TILE;
          if (p.y > MAP_H * TILE) p.y -= MAP_H * TILE;

          if (st.weather === 'snow' || st.season === 'winter') {
            px(ctx, p.x, p.y, p.size, p.size, '#ffffff');
          } else if (st.season === 'spring') {
            px(ctx, p.x, p.y, p.size, p.size - 1, '#ffd0e2');
            px(ctx, p.x + 1, p.y, 1, 1, '#ffffff');
          } else if (st.season === 'autumn') {
            px(ctx, p.x, p.y, p.size, p.size, p.phase % 2 > 1 ? '#e85a35' : '#f0a63a');
          } else if (isLit) {
            const glow = 0.45 + 0.55 * Math.sin(elapsed * 4 + p.phase);
            ctx.fillStyle = `rgba(195, 255, 130, ${glow.toFixed(2)})`;
            ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
          }
        }
      }

      ctx.restore(); // Exit World Camera Transform

      // =========================================================================
      // RENDER PASS 2: AMBIENT LIGHTING GRADE
      // Inside Apato: warm cozy lamp-lit amber tint instead of muddy outdoor cold blue!
      // =========================================================================
      if (st.sceneLocation !== 'town') {
        if (isLit && st.sceneLocation === 'apato_interior') {
          ctx.save();
          ctx.globalCompositeOperation = 'multiply';
          ctx.fillStyle = st.timeOfDay === 'night' ? '#8c7e9c' : '#b8a9bd';
          ctx.fillRect(0, 0, viewW, viewH);
          ctx.restore();
        }
      } else if (st.weather === 'cloudy' && !isLit) {
        // Unmistakable Cool Overcast Silver-Slate Cloudy Sky Grade!
        ctx.fillStyle = 'rgba(108, 126, 158, 0.24)';
        ctx.fillRect(0, 0, viewW, viewH);
      } else if (st.timeOfDay === 'morning') {
        ctx.fillStyle = 'rgba(255, 206, 145, 0.16)';
        ctx.fillRect(0, 0, viewW, viewH);
      } else if (st.timeOfDay === 'day' && st.weather === 'clear') {
        // Subtle crisp sunny warmth on Clear Days!
        ctx.fillStyle = 'rgba(255, 242, 205, 0.08)';
        ctx.fillRect(0, 0, viewW, viewH);
      } else if (st.timeOfDay === 'blue_hour') {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = '#4a558a';
        ctx.fillRect(0, 0, viewW, viewH);
        ctx.restore();
        const dg = ctx.createLinearGradient(0, 0, 0, viewH * 0.4);
        dg.addColorStop(0, 'rgba(245, 146, 132, 0.14)');
        dg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = dg;
        ctx.fillRect(0, 0, viewW, viewH);
      } else if (st.timeOfDay === 'night') {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = '#2a335e';
        ctx.fillRect(0, 0, viewW, viewH);
        ctx.restore();
      }

      // =========================================================================
      // RENDER PASS 3: POST-MULTIPLY CRISP EMISSIVE WINDOWS, SIGNS, SOFT HALOS & VERTICAL PUDDLE REFLECTIONS!
      // =========================================================================
      if (isLit) {
        ctx.save();
        applyWorldCamera();

        if (st.sceneLocation !== 'town') {
          ctx.globalCompositeOperation = 'lighter';
          drawGlow(10.0 * TILE, 8.4 * TILE, 108, 'rgba(255, 208, 132, 0.22)');
          drawGlow(11.4 * TILE, 5.2 * TILE, 48, 'rgba(255, 224, 148, 0.34)');
          drawGlow(3.7 * TILE, 10.8 * TILE, 36, 'rgba(255, 214, 138, 0.32)');
        } else {
          // 1. Re-paint CRISP LIT WINDOWS, GLOWING KANBAN SIGNS & RED CHOCHIN LANTERNS over the darkness pass!
          for (const b of BUILDINGS) drawBuildingEmissivePass(ctx, b);
          // Crisp lit Vending Machine display panel
          px(ctx, 21.6 * TILE - 7, 38.2 * TILE - 23, 13, 11, '#d9f7ff');

          // 2. Soft Additive Light Falloff Halos (restrained — zero excessive bloom blur!)
          ctx.globalCompositeOperation = 'lighter';
          for (const sl of STREETLAMPS) {
            const isStone = sl.y < 30;
            const lx = sl.x * TILE + (isStone ? 0 : 4);
            const ly = sl.y * TILE - (isStone ? 16 : 31);
            drawGlow(lx, ly, isStone ? 24 : 34, 'rgba(255, 206, 122, 0.42)');
            drawGlow(lx, sl.y * TILE + 2, isStone ? 26 : 42, 'rgba(255, 186, 102, 0.24)');
          }

          drawGlow(14.5 * TILE, 36.2 * TILE, 42, 'rgba(255, 198, 114, 0.26)');
          drawGlow(21.6 * TILE, 37.0 * TILE, 32, 'rgba(130, 224, 255, 0.34)');
          drawGlow(30.5 * TILE, 36.8 * TILE, 44, 'rgba(185, 248, 228, 0.28)');
          drawGlow(42.5 * TILE, 36.8 * TILE, 48, 'rgba(255, 118, 72, 0.36)');
          drawGlow(54.5 * TILE, 36.8 * TILE, 42, 'rgba(255, 194, 112, 0.28)');
          drawGlow(43.0 * TILE, 50.5 * TILE, 40, 'rgba(255, 204, 132, 0.24)');
          drawGlow(10.5 * TILE, 25.5 * TILE, 44, 'rgba(255, 188, 112, 0.28)');
          drawGlow(30.0 * TILE, 7.2 * TILE, 58, 'rgba(255, 186, 98, 0.34)');
          drawGlow(65.0 * TILE, 12.2 * TILE, 68, 'rgba(215, 238, 255, 0.24)');

          // 3. Subtle Character Readability Halo on Dark Streets!
          drawGlow(pxPos * TILE, pyPos * TILE - 12, 24, 'rgba(255, 232, 210, 0.22)');

        }
        ctx.restore();
      }

      // =========================================================================
      // RENDER PASS 4: FULL-VIEWPORT PIXEL RAIN STREAKS + CINEMATIC VIGNETTE
      // =========================================================================
      if (st.weather === 'rain' && st.sceneLocation === 'town') {
        // Subtle awning rain droplets dripping along Shotengai rooftops
        ctx.save();
        applyWorldCamera();
        ctx.fillStyle = 'rgba(186, 224, 255, 0.55)';
        for (let dx = 10 * TILE; dx < 62 * TILE; dx += 22) {
          const dropY = 38.2 * TILE + ((Math.floor(elapsed * 42 + dx * 3)) % 14);
          ctx.fillRect(dx, dropY, 1, 3);
        }
        ctx.restore();

        ctx.fillStyle = 'rgba(20, 30, 52, 0.12)';
        ctx.fillRect(0, 0, viewW, viewH);
        ctx.strokeStyle = 'rgba(190, 224, 255, 0.5)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        for (const r of rainDrops) {
          r.ny += r.speed * dt;
          r.nx -= 0.12 * r.speed * dt;
          if (r.ny > 1.04) {
            r.ny = -0.04;
            r.nx = Math.random();
          }
          if (r.nx < -0.04) r.nx += 1.08;
          const sx = r.nx * viewW;
          const sy = r.ny * viewH;
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - 4, sy + r.len);
        }
        ctx.stroke();
      }

      const outerR = Math.hypot(viewW, viewH) * 0.62;
      const innerR = outerR * 0.56;
      const vig = ctx.createRadialGradient(viewW / 2, viewH / 2, innerR, viewW / 2, viewH / 2, outerR);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(12, 8, 22, 0.30)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, viewW, viewH);

      ctx.restore();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onPointerDown);
    };
  }, [onInteract]);

  return <canvas ref={canvasRef} className="pixel-canvas block w-full h-full cursor-pointer" />;
}
