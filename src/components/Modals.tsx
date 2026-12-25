import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Scissors,
  Compass,
  Eraser,
  Eye,
  EyeOff,
  GraduationCap,
  Music,
  RotateCcw,
  RotateCw,
  Search,
  Shirt,
  Snail,
  Volume2,
  X,
} from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import {
  BAITO_QUESTIONS,
  DELIVERY_ROUTES,
  DIALOGUES,
  EMA_WISHES,
  GRAMMAR_LESSONS,
  HIRAGANA_ROWS,
  KAKI_PRACTICE_CHARS,
  KATAKANA_ROWS,
  LEVEL_UP_EXAM_BANK,
  OMIKUJI_LIST,
  STATION_TIMETABLE_QUIZ,
  VOCAB_LIST,
  VOCAB_MAP,
} from '../data/curriculum';
import {
  drawPixelCharacter,
  drawPixelPortrait,
  type CharacterRole,
  type PortraitMood,
} from '../pixel/pixelSprites';
import { LEVEL_ORDER, levelToBand, type BaitoType, type FacingDir, type HairStyleId, type JapaneseLevel, type OutfitId } from '../types/game';
import { JapaneseText } from './JapaneseText';
import { SumahoPhone } from './SumahoPhone';
import { Tooltip } from './Tooltip';
import { soundEngine } from '../utils/audio';

function deterministicShuffle<T>(arr: T[], seed: number): T[] {
  const out = [...arr];
  let s = seed || 1;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// CRISP MODAL SHELL — Zero background blur so the pixel-art world & Tatami Room remain razor sharp behind popups!
function ModalShell({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-[#0d0914]/45"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="rpg-panel animate-panel-pop w-full max-w-2xl rounded-2xl p-5 max-h-[88vh] overflow-y-auto text-[#F8F6FA]"
      >
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/15">
          <div>
            <h2 className="text-lg sm:text-xl font-bold font-jp text-[#FFB7C5]">{title}</h2>
            {subtitle && <p className="text-xs text-[#E2D1F9]/80 mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="btn-micro p-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white/85"
            aria-label="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </div>
    </div>
  );
}

function NpcPortraitCanvas({ role, mood = 'neutral' }: { role: CharacterRole; mood?: PortraitMood }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const c = ref.current;
      if (c) {
        const ctx = c.getContext('2d')!;
        drawPixelPortrait(ctx, role, (now - start) / 1000, { mood });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [role, mood]);

  return (
    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-[#FFB7C5]/60 shrink-0 shadow-xl bg-[#21192e]">
      <canvas ref={ref} width={36} height={36} className="pixel-canvas w-full h-full" />
    </div>
  );
}

// Live 4x Pixel Outfit Preview inside the Wardrobe so player sees their new outfit crisply!
function WardrobePreviewCanvas({ outfit, hairStyle, dir = 'down', onRotate }: { outfit: OutfitId; hairStyle: HairStyleId; dir?: FacingDir; onRotate?: () => void }) {
  const gender = useGameStore((s) => s.gender);
  const hairColor = useGameStore((s) => s.hairColor);
  const eyeColor = useGameStore((s) => s.eyeColor);
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const c = ref.current;
      if (c) {
        const ctx = c.getContext('2d')!;
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, c.width, c.height);
        const t = (now - start) / 1000;
        ctx.fillStyle = '#241b36';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.fillStyle = '#473663';
        ctx.fillRect(14, 102, 100, 14);
        ctx.save();
        ctx.scale(3.6, 3.6);
        drawPixelCharacter(ctx, 17.8, 30, dir, Math.floor(t * 4) % 4, t, {
          role: 'player',
          gender,
          hairStyle,
          hairColor,
          eyeColor,
          outfit,
        });
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [gender, hairStyle, hairColor, eyeColor, outfit, dir]);

  return (
    <div className="relative w-32 h-32 rounded-2xl overflow-hidden border-2 border-[#FFB7C5]/50 mx-auto sm:mx-0 shrink-0 shadow-lg">
      <canvas ref={ref} width={128} height={128} className="pixel-canvas w-32 h-32" />
      {onRotate && (
        <button
          type="button"
          onClick={onRotate}
          aria-label="Putar karakter"
          className="btn-micro absolute bottom-1.5 right-1.5 p-1.5 rounded-lg bg-[#16111E]/90 border border-white/25 text-[#FFB7C5]"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

function ScenicPanoramaCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const season = useGameStore((s) => s.season);
  const weather = useGameStore((s) => s.weather);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const render = (now: number) => {
      const c = ref.current;
      if (c) {
        const ctx = c.getContext('2d')!;
        ctx.imageSmoothingEnabled = false;
        const W = c.width; // 240
        const H = c.height; // 132
        const t = (now - start) / 1000;
        const isNight = timeOfDay === 'night';
        const isDusk = timeOfDay === 'blue_hour';
        const isLit = isNight || isDusk;

        const put = (x: number, y: number, w: number, h: number, col: string) => {
          ctx.fillStyle = col;
          ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
        };

        // 1. MULTI-BAND PIXEL-DITHERED ANIME SKY (Zero smooth flat gradients!)
        const skyPal = isNight
          ? ['#0c1026', '#141a3b', '#1e2854', '#2c3a6e', '#3a4a7a']
          : isDusk
            ? ['#1b2352', '#3c346e', '#7c4c7d', '#c96f80', '#f5a982']
            : weather === 'cloudy' || weather === 'rain'
              ? ['#677891', '#7f90a8', '#99a9bf', '#b3c2d4', '#cdd8e3']
              : timeOfDay === 'morning'
                ? ['#4882c7', '#6da6de', '#9bc9ed', '#d4e6f5', '#ffdcc4']
                : ['#2d75c4', '#4d96db', '#7bb9eb', '#aed8f7', '#dff0fc'];

        const horizonY = 78;
        const bandH = Math.ceil(horizonY / skyPal.length);
        for (let b = 0; b < skyPal.length; b++) {
          const y0 = b * bandH;
          put(0, y0, W, bandH + 1, skyPal[b]);
          if (b + 1 < skyPal.length) {
            // Crisp 2px Bayer checkerboard pixel dither along band seam
            ctx.fillStyle = skyPal[b + 1];
            for (let dx = 0; dx < W; dx += 2) {
              ctx.fillRect(dx, y0 + bandH - 2, 1, 1);
              ctx.fillRect(dx + 1, y0 + bandH - 1, 1, 1);
            }
          }
        }

        // Stars / Crescent Moon / Warm Sun with pixel halo rings
        if (isNight) {
          for (let s = 0; s < 42; s++) {
            const sx = (s * 53 + 17) % W;
            const sy = (s * 23 + 5) % 52;
            const tw = Math.sin(t * 2.5 + s) > 0.3;
            put(sx, sy, 1, 1, tw ? '#fffbe0' : '#9fb4e3');
          }
          // Pixel Crescent Moon
          put(188, 14, 12, 12, '#fff5c2');
          put(192, 12, 10, 10, skyPal[1]);
        } else if (weather === 'clear') {
          const sunX = isDusk ? 120 : 186;
          const sunY = isDusk ? 56 : 22;
          put(sunX - 10, sunY - 10, 20, 20, isDusk ? 'rgba(255,180,120,0.22)' : 'rgba(255,248,200,0.24)');
          put(sunX - 6, sunY - 6, 12, 12, isDusk ? '#ffbe82' : '#fff7c4');
          put(sunX - 4, sunY - 4, 8, 8, '#fffef0');
        }

        // 2. SCULPTED PIXEL CUMULUS CLOUDS (Sunlit crown + shaded underside!)
        const cloudTop = isNight ? '#33406e' : isDusk ? '#ffd0ba' : weather === 'cloudy' ? '#dce4ed' : '#ffffff';
        const cloudMid = isNight ? '#242e54' : isDusk ? '#c97e91' : weather === 'cloudy' ? '#b0bfcf' : '#dcebf7';
        const cloudShadow = isNight ? '#192140' : isDusk ? '#6e4e7d' : '#8fa5bd';
        const cloudSpecs = [
          { x: 18, y: 20, w: 34, spd: 2.2 },
          { x: 96, y: 12, w: 46, spd: 1.5 },
          { x: 176, y: 26, w: 38, spd: 1.9 },
          { x: 222, y: 16, w: 30, spd: 1.2 },
        ];
        for (const cl of cloudSpecs) {
          const cx = Math.floor(((cl.x + t * cl.spd) % (W + 64)) - 32);
          put(cx + 6, cl.y - 4, cl.w - 14, 5, cloudTop);
          put(cx + 2, cl.y, cl.w - 4, 5, cloudTop);
          put(cx, cl.y + 4, cl.w, 4, cloudMid);
          put(cx + 3, cl.y + 7, cl.w - 6, 2, cloudShadow);
        }

        // 3. CURVE-CORRECT VOLCANIC MT. FUJI (Mathematical catenary slope + jagged snow ridges + twilight shading!)
        const fujiCx = 120;
        const fujiBaseY = 74;
        const fujiPeakH = 44;
        const fujiBodyL = isNight ? '#1d274d' : isDusk ? '#4a3c6b' : '#4a6899';
        const fujiBodyR = isNight ? '#151d3b' : isDusk ? '#362b54' : '#3a5480';
        const fujiSnowL = isNight ? '#9eb2d9' : isDusk ? '#ffe0d4' : '#ffffff';
        const fujiSnowR = isNight ? '#6d82b0' : isDusk ? '#cfa0b8' : '#cfe2f5';

        for (let x = 36; x <= 204; x++) {
          const dx = Math.abs(x - fujiCx);
          const norm = Math.max(0, dx - 6) / 42;
          const h = Math.round(fujiPeakH * Math.exp(-Math.pow(norm, 1.48)));
          if (h <= 1) continue;
          const topY = fujiBaseY - h;
          const isRight = x > fujiCx + 2;
          // Natural jagged snowline hanging down the upper third of Fuji
          const snowDrop = 13 + Math.round(Math.sin(x * 0.48) * 3 + Math.cos(x * 0.9) * 2);
          const snowBot = Math.min(fujiBaseY - 4, topY + snowDrop);
          put(x, topY, 1, h, isRight ? fujiBodyR : fujiBodyL);
          if (h > 25) {
            put(x, topY, 1, Math.max(1, snowBot - topY), isRight ? fujiSnowR : fujiSnowL);
          }
        }
        // Subtle horizon mist hugging Mt. Fuji's base
        put(0, fujiBaseY - 5, W, 6, isNight ? 'rgba(58,74,122,0.38)' : isDusk ? 'rgba(245,169,130,0.28)' : 'rgba(225,240,252,0.42)');

        // 4. TWO LAYERED ATMOSPHERIC FOOTHILL RIDGES (Organic pixel curves!)
        const farHillCol = isNight ? '#1d2b45' : isDusk ? '#52446e' : season === 'winter' ? '#8ea6bd' : '#587d8a';
        const nearHillCol = isNight ? '#17292e' : isDusk ? '#363b52' : season === 'autumn' ? '#7a5838' : season === 'winter' ? '#768ca1' : '#3d6e52';
        const nearHillHi = isNight ? '#213a3d' : isDusk ? '#4c4d66' : season === 'autumn' ? '#9e6b3e' : season === 'winter' ? '#9ab0c4' : '#528c62';

        for (let x = 0; x < W; x++) {
          const fy = Math.round(64 + Math.sin(x * 0.032 + 0.6) * 7 + Math.cos(x * 0.07) * 3);
          put(x, fy, 1, 86 - fy, farHillCol);
        }
        for (let x = 0; x < W; x++) {
          const ny = Math.round(72 + Math.sin(x * 0.044 + 2.4) * 6 + Math.sin(x * 0.09) * 2.5);
          put(x, ny, 1, 2, nearHillHi);
          put(x, ny + 2, 1, 90 - ny, nearHillCol);
        }

        // Iconic Miniature 5-Story Pagoda Silhouette & Vermilion Torii perched on the left ridge!
        const pagX = 36;
        const pagBaseY = 74;
        const pagCol = isNight ? '#1a1829' : isDusk ? '#3b2436' : '#8c2d27';
        for (let tier = 0; tier < 4; tier++) {
          const tw = 14 - tier * 2;
          const ty = pagBaseY - 4 - tier * 5;
          put(pagX - tw / 2, ty, tw, 2, '#242733');
          put(pagX - tw / 2 + 2, ty + 2, tw - 4, 3, pagCol);
        }
        put(pagX, pagBaseY - 26, 1, 7, '#242733'); // spire

        // 5. SHIMMERING SAKURAGAWA RIVER + ARCHED CRIMSON DRUM BRIDGE + ELEVATED CHUO VIADUCT TRAIN!
        const riverY = 82;
        const riverCol = isNight ? '#183052' : isDusk ? '#4a5a8a' : '#3f8fb8';
        const riverHi = isNight ? '#6e8ec4' : isDusk ? '#ffb58a' : '#9ee0f7';
        put(0, riverY, W, 12, riverCol);
        // Sparkling animated river ripples
        for (let r = 0; r < 18; r++) {
          const rx = Math.floor(((r * 19 + t * 9) % (W + 10)) - 5);
          const ry = riverY + 2 + (r % 4) * 2;
          put(rx, ry, 4 + (r % 3) * 2, 1, riverHi);
        }
        // Miniature Arched Vermilion Drum Bridge crossing Sakuragawa River
        put(96, riverY - 2, 22, 3, '#c9382b');
        put(99, riverY - 4, 16, 2, '#e04f3f');
        put(98, riverY + 1, 2, 5, '#7a221a');
        put(114, riverY + 1, 2, 5, '#7a221a');

        // Full-Width Elevated Railway Viaduct across the Entire Valley (0..W) + Chuo Line Train!
        const viaY = 78;
        put(0, viaY, W, 3, '#464d5c');
        put(0, viaY, W, 1, '#7a8499');
        for (let px0 = 8; px0 < W; px0 += 18) {
          // Leave clean view right around the crimson drum bridge arch (x = 94..120)
          if (px0 >= 94 && px0 <= 118) continue;
          put(px0, viaY + 3, 3, 11, '#303642');
          put(px0, viaY + 3, 1, 11, '#4f586b');
        }
        const trX = Math.floor(((t * 24) % (W + 96)) - 60);
        for (let car = 0; car < 3; car++) {
          const cx = trX + car * 18;
          if (cx + 16 < 0 || cx > W) continue;
          put(cx, viaY - 5, 16, 5, '#e8eef5');
          put(cx, viaY - 2, 16, 1, '#e35424');
          for (let w0 = 2; w0 < 14; w0 += 4) put(cx + w0, viaY - 4, 2, 2, isLit ? '#ffe699' : '#2d445c');
        }

        // 6. DETAILED LIVED-IN SAKURAMACHI VALLEY TOWN (Pitched Gables, Glowing Windows, Trees & Utility Poles!)
        const valleyGround = isNight ? '#141f24' : isDusk ? '#292c3d' : season === 'winter' ? '#b8c9d9' : '#355c3c';
        put(0, 94, W, H - 94, valleyGround);

        const roofCols = ['#2e3a4d', '#404c61', '#6e3a32', '#2f5246', '#4a3d52'];
        for (let row = 0; row < 2; row++) {
          const baseY = 95 + row * 16;
          for (let i = 0; i < 11; i++) {
            const hx = 4 + i * 22 + (row * 9);
            const hw = 14 + ((i * 5 + row) % 4) * 2;
            const hh = 9 + (i % 3) * 2;
            const rCol = roofCols[(i + row * 2) % roofCols.length];
            // Pitched stepped pixel kawara roof!
            put(hx + 2, baseY - 3, hw - 4, 2, rCol);
            put(hx, baseY - 1, hw, 3, rCol);
            put(hx + 1, baseY - 1, hw - 2, 1, '#7a879e');
            // Cream/wood plaster facade
            put(hx + 1, baseY + 2, hw - 2, hh, isNight ? '#3d4054' : isDusk ? '#8a7a8a' : '#e8decb');
            // Warm glowing town windows at Dusk & Night!
            for (let wx = hx + 3; wx < hx + hw - 4; wx += 4) {
              put(wx, baseY + 4, 2, 3, isLit ? '#ffdf85' : '#4a647a');
            }
            // Clustered Sakura / Maple / Pine treetops nestled right between houses!
            if ((i + row) % 2 === 0) {
              const tx = hx + hw - 1;
              const ty = baseY + 3;
              const treeC =
                season === 'autumn' ? '#d96b38' : season === 'winter' ? '#dce8f2' : (i % 3 === 0 ? '#f09cb5' : '#437a4c');
              const treeHi =
                season === 'autumn' ? '#f0a04b' : season === 'winter' ? '#ffffff' : (i % 3 === 0 ? '#ffd6e3' : '#65a365');
              put(tx - 3, ty - 2, 7, 6, isNight ? '#1f2e38' : treeC);
              put(tx - 2, ty - 3, 5, 3, isNight ? '#2e4152' : treeHi);
            }
          }
        }

        // Distant Silhouette Utility Poles & Delicate Power Line
        for (const px0 of [58, 178]) {
          put(px0, 96, 1, 36, '#1c1824');
          put(px0 - 3, 100, 7, 1, '#1c1824');
        }

        // 7. FOREGROUND SILHOUETTED SAKURA BRANCHES FRAMING TOP CORNERS (Rich Depth & Anime Framing!)
        const branchCol = isNight ? '#0e0b14' : '#241824';
        const fgPetal = isNight ? '#7a4d66' : isDusk ? '#d47996' : season === 'autumn' ? '#d96636' : '#ffb7c5';
        const fgPetalHi = isNight ? '#a8708e' : isDusk ? '#ffb5c8' : season === 'autumn' ? '#f2a449' : '#ffe3ec';
        const sway = Math.round(Math.sin(t * 2.1));
        // Top-left overhanging sakura bough
        put(0, 6, 26, 3, branchCol);
        put(22, 8, 14, 2, branchCol);
        for (const [bx, by, r] of [[6, 10, 6], [16, 12, 5], [28, 11, 5], [36, 9, 4]]) {
          put(bx + sway - r, by - 3, r * 2, 6, fgPetal);
          put(bx + sway - r + 2, by - 4, r * 2 - 4, 3, fgPetalHi);
        }
        // Top-right overhanging sakura bough
        put(W - 24, 5, 24, 3, branchCol);
        for (const [bx, by, r] of [[W - 8, 9, 6], [W - 20, 11, 5], [W - 30, 8, 4]]) {
          put(bx - sway - r, by - 3, r * 2, 6, fgPetal);
          put(bx - sway - r + 2, by - 4, r * 2 - 4, 3, fgPetalHi);
        }

        // 8. FLOATING PETALS / RAIN / SNOW
        for (let p = 0; p < 16; p++) {
          const px0 = Math.floor((p * 23 + t * (weather === 'rain' ? 10 : 14)) % W);
          const py0 = Math.floor((p * 17 + t * (weather === 'rain' ? 75 : 12)) % H);
          if (weather === 'rain') {
            put(px0, py0, 1, 6, 'rgba(200, 228, 255, 0.55)');
          } else {
            put(px0, py0, 2, 1, season === 'autumn' ? '#f09448' : season === 'winter' ? '#ffffff' : '#ffd4e2');
          }
        }
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [timeOfDay, season, weather]);

  return (
    <div className="relative rounded-2xl overflow-hidden border-4 border-[#1c202c] shadow-2xl bg-[#0e0b16]">
      <canvas ref={ref} width={240} height={132} className="pixel-canvas w-full h-[220px] sm:h-[264px]" />
      {/* Authentic Subtle Dual-Lens Binocular Frame Vignette + Optical Zoom Readout */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 31% 50%, transparent 40%, rgba(10, 8, 18, 0.65) 68%), radial-gradient(circle at 69% 50%, transparent 40%, rgba(10, 8, 18, 0.65) 68%)',
        }}
      />
      <div className="pointer-events-none absolute top-2.5 left-3 px-2 py-0.5 rounded bg-black/55 border border-white/15 font-mono text-[10px] text-[#A2E4F5] tracking-wider">
        12× OPTIC · N 35°
      </div>
      <div className="pointer-events-none absolute bottom-2.5 right-3 px-2 py-0.5 rounded bg-black/55 border border-white/15 font-jp text-[10px] text-[#FFE8A3]">
        富士山 · 桜町展望
      </div>
    </div>
  );
}

function KakiRenshuPad() {
  const level = useGameStore((s) => s.level);
  const band = levelToBand(level);
  const addRewards = useGameStore((s) => s.addRewards);
  const advanceQuestStep = useGameStore((s) => s.advanceQuestStep);
  const showToast = useGameStore((s) => s.showToast);
  const chars = KAKI_PRACTICE_CHARS[band];
  const [idx, setIdx] = useState(0);
  const [showGhost, setShowGhost] = useState(true);
  const [strokeCount, setStrokeCount] = useState(0);
  const [checkedMsg, setCheckedMsg] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const target = chars[idx % chars.length];

  const clearCanvas = () => {
    const c = canvasRef.current;
    if (!c) return;
    c.getContext('2d')?.clearRect(0, 0, c.width, c.height);
    setStrokeCount(0);
    setCheckedMsg(null);
  };

  const verifyDrawing = () => {
    const c = canvasRef.current;
    if (!c) return;
    const img = c.getContext('2d')?.getImageData(0, 0, c.width, c.height).data;
    if (!img) return;
    let painted = 0;
    for (let i = 3; i < img.length; i += 4) if (img[i] > 40) painted++;
    if (painted < 180 || strokeCount === 0) {
      setCheckedMsg('Belum ada goresan yang cukup! Coba ikuti bentuk hurufnya terlebih dahulu.');
      soundEngine.playChime(300, 0.2);
    } else {
      addRewards(0, 10);
      advanceQuestStep(0);
      soundEngine.playChime(700, 0.25);
      setCheckedMsg(`Mantap! Goresan untuk "${target.char}" (${target.reading}) tercatat (+10 XP).`);
      showToast(`Latihan tulis "${target.char}" selesai (+10 XP)`);
    }
  };

  const getPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-sm font-semibold text-[#F8F6FA]">
            Huruf: <span className="font-jp text-[#FFB7C5] text-2xl">{target.char}</span> ({target.reading})
          </div>
          <div className="text-xs text-white/75">{target.meaning}</div>
          <div className="text-xs text-[#A2E4F5] mt-0.5">Urutan: {target.strokeHint}</div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Tooltip label="Dengar pelafalan">
            <button
              onClick={() => soundEngine.speakJapanese(target.char)}
              aria-label="Dengar huruf"
              className="btn-micro p-2 rounded-lg bg-white/10 hover:bg-white/15 text-[#A2E4F5]"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </Tooltip>
          <button
            onClick={() => setShowGhost((v) => !v)}
            className="btn-micro flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 text-xs text-[#E2D1F9]"
          >
            {showGhost ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            {showGhost ? 'Bayangan ON' : 'Uji Ingatan'}
          </button>
          <button
            onClick={clearCanvas}
            className="btn-micro flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs"
          >
            <Eraser className="w-3.5 h-3.5" /> Hapus
          </button>
        </div>
      </div>

      <div className="relative mx-auto w-56 h-56 rounded-2xl bg-[#110d17] border border-white/15 overflow-hidden flex items-center justify-center">
        <div className="pointer-events-none absolute inset-x-0 top-1/2 border-t border-dashed border-white/10" />
        <div className="pointer-events-none absolute inset-y-0 left-1/2 border-l border-dashed border-white/10" />
        {showGhost && (
          <span className="pointer-events-none select-none font-jp text-[154px] text-white/15 leading-none">
            {target.char}
          </span>
        )}
        <canvas
          ref={canvasRef}
          width={224}
          height={224}
          onPointerDown={(e) => {
            drawingRef.current = true;
            setStrokeCount((s) => s + 1);
            e.currentTarget.setPointerCapture(e.pointerId);
            const ctx = e.currentTarget.getContext('2d');
            const p = getPt(e);
            if (ctx) {
              ctx.strokeStyle = '#FFB7C5';
              ctx.lineWidth = 8;
              ctx.lineCap = 'round';
              ctx.lineJoin = 'round';
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
            }
          }}
          onPointerMove={(e) => {
            if (!drawingRef.current) return;
            const ctx = e.currentTarget.getContext('2d');
            const p = getPt(e);
            if (ctx) {
              ctx.lineTo(p.x, p.y);
              ctx.stroke();
            }
          }}
          onPointerUp={() => {
            drawingRef.current = false;
          }}
          className="absolute inset-0 w-full h-full touch-none cursor-crosshair"
        />
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          onClick={verifyDrawing}
          className="btn-micro flex-1 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/45 text-emerald-200 text-xs font-bold"
        >
          Periksa Tulisan ({strokeCount} goresan)
        </button>
        <button
          onClick={() => {
            clearCanvas();
            setIdx((v) => (v + 1) % chars.length);
          }}
          className="btn-micro px-3.5 py-2 rounded-xl bg-[#FFB7C5]/20 border border-[#FFB7C5]/40 text-[#FFB7C5] text-xs font-bold"
        >
          Huruf Berikutnya ({idx + 1}/{chars.length})
        </button>
      </div>
      {checkedMsg && <p className="text-xs text-[#A2E4F5] text-center">{checkedMsg}</p>}
    </div>
  );
}

// Upgraded 2-Way Checked SRS Deck (Supports Multiple Choice AND Typed Kana/Romaji Check for N4+!)
function CheckedSrsDeck() {
  const srsCards = useGameStore((s) => s.srsCards);
  const reviewSrsCard = useGameStore((s) => s.reviewSrsCard);
  const advanceQuestStep = useGameStore((s) => s.advanceQuestStep);
  const level = useGameStore((s) => s.level);
  const band = levelToBand(level);
  const showToast = useGameStore((s) => s.showToast);

  const [answered, setAnswered] = useState<{ correct: boolean; pickedId: string; xp: number } | null>(null);
  const [typedInput, setTypedInput] = useState('');
  const [cardTick, setCardTick] = useState(0);
  const [lockedVocabId, setLockedVocabId] = useState<string | null>(null);

  const [sessionSeed] = useState(() => Math.floor(Math.random() * 99999) + 1);
  const dueCards = useMemo(() => {
    const now = Date.now();
    const list = Object.values(srsCards).filter((c) => c.nextReviewTimestamp <= now && VOCAB_MAP[c.vocabId]);
    return deterministicShuffle(list, sessionSeed + cardTick * 17);
  }, [srsCards, cardTick, sessionSeed]);

  // Lock active card ID so answering NEVER swaps the card underneath the user until clicking "Kartu Berikutnya"!
  useEffect(() => {
    if (!answered && dueCards.length > 0 && (!lockedVocabId || !srsCards[lockedVocabId] || srsCards[lockedVocabId].nextReviewTimestamp > Date.now())) {
      setLockedVocabId(dueCards[0].vocabId);
    } else if (!answered && dueCards.length === 0) {
      setLockedVocabId(null);
    }
  }, [answered, dueCards, lockedVocabId, srsCards]);

  const activeId = answered ? lockedVocabId : lockedVocabId ?? dueCards[0]?.vocabId ?? null;
  const current = activeId ? srsCards[activeId] : null;
  const vocab = activeId ? VOCAB_MAP[activeId] : null;
  // 3 Varied Recall Modes: 0 = JP -> Arti, 1 = Arti -> JP (or Typed for N4+), 2 = Audio Listening -> Arti!
  const srsMode = (cardTick + sessionSeed) % 3;
  const reverseDir = srsMode === 1;
  const audioQuizMode = srsMode === 2;
  const useTypedMode = (level === 'N4' || level === 'N3' || level === 'N2' || level === 'N1') && reverseDir;

  useEffect(() => {
    if (audioQuizMode && activeId && VOCAB_MAP[activeId] && !answered) {
      soundEngine.speakJapanese(VOCAB_MAP[activeId].kana);
    }
  }, [audioQuizMode, activeId, answered]);

  const choices = useMemo(() => {
    if (!vocab) return [];
    const distractors = deterministicShuffle(
      VOCAB_LIST.filter((v) => v.id !== vocab.id),
      vocab.id.length * 37 + cardTick
    ).slice(0, 2);
    return deterministicShuffle([vocab, ...distractors], vocab.romaji.length * 53 + cardTick);
  }, [vocab, cardTick]);

  if (!vocab || !current) {
    return (
      <div className="p-5 rounded-2xl bg-white/5 border border-white/15 text-center space-y-2">
        <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
        <div className="text-sm font-bold text-[#F8F6FA]">Semua Kartu SRS Hari Ini Selesai!</div>
        <p className="text-xs text-white/75">
          Total kartu di dekmu: {Object.keys(srsCards).length}. Tidur di Futon untuk memajukan hari & review jadwal berikutnya, atau simpan kosakata baru dari Kamus!
        </p>
      </div>
    );
  }

  const submitResult = (isCorrect: boolean, pickedId: string) => {
    const { awardedXp } = reviewSrsCard(vocab.id, isCorrect, vocab.kanji);
    advanceQuestStep(0);
    setAnswered({ correct: isCorrect, pickedId, xp: awardedXp });
    soundEngine.playChime(isCorrect ? 700 : 320, 0.24);
    if (awardedXp > 0) showToast(isCorrect ? `Benar! +${awardedXp} XP` : `Ayo ingat lagi! +${awardedXp} XP`);
  };

  return (
    <div className="p-4 rounded-2xl bg-white/5 border border-white/15">
      <div className="flex items-center justify-between text-[11px] text-white/65 mb-2">
        <span>Jatuh tempo: {dueCards.length} kartu · {audioQuizMode ? 'Listening Audio -> Arti' : reverseDir ? 'Arti -> Jepang' : 'Jepang -> Arti'}</span>
        <span className="uppercase text-[#A2E4F5] font-semibold">{current.mastery}</span>
      </div>

      <div className="text-center py-2">
        <div className="text-2xl sm:text-3xl font-bold font-jp text-[#FFB7C5]">
          {audioQuizMode && !answered ? 'Dengarkan Audio!' : reverseDir ? vocab.meaningId : band === 'KANA' ? vocab.kana : vocab.kanji}
        </div>
        {answered && (
          <div className="text-sm font-jp text-[#E2D1F9] mt-1">
            {band === 'KANA' ? vocab.kana : `${vocab.kanji} (${vocab.kana})`} · {vocab.romaji} — {vocab.meaningId}
          </div>
        )}
        <div className="mt-2.5 flex items-center justify-center gap-2">
          <button
            onClick={() => soundEngine.speakJapanese(vocab.kana)}
            className="btn-micro inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs text-[#A2E4F5]"
          >
            <Volume2 className="w-3.5 h-3.5" /> Dengar
          </button>
          <button
            onClick={() => soundEngine.speakSlow(vocab.kana)}
            className="btn-micro inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs text-[#E2D1F9]"
          >
            <Snail className="w-3.5 h-3.5" /> Pelan
          </button>
        </div>
      </div>

      {useTypedMode ? (
        <div className="mt-3 space-y-2">
          <input
            type="text"
            disabled={!!answered}
            value={typedInput}
            onChange={(e) => setTypedInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !answered && typedInput.trim()) {
                const norm = typedInput.trim().toLowerCase();
                const ok = norm === vocab.kana || norm === vocab.kanji || norm === vocab.romaji.toLowerCase();
                submitResult(ok, 'typed');
              }
            }}
            placeholder="Ketik bacaan Kana atau Romaji lalu tekan Enter..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#140F1C] border border-white/20 text-sm text-[#F8F6FA] focus:outline-none focus:border-[#FFB7C5]"
          />
          {!answered && (
            <button
              onClick={() => {
                const norm = typedInput.trim().toLowerCase();
                const ok = norm === vocab.kana || norm === vocab.kanji || norm === vocab.romaji.toLowerCase();
                submitResult(ok, 'typed');
              }}
              className="btn-micro w-full py-2 rounded-xl bg-[#A2E4F5] text-[#16111E] text-xs font-bold"
            >
              Periksa Jawaban
            </button>
          )}
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          {choices.map((ch) => {
            const isCorrect = ch.id === vocab.id;
            const isPicked = answered?.pickedId === ch.id;
            let cls = 'bg-white/5 hover:bg-[#FFB7C5]/15 border-white/15';
            if (answered) {
              if (isCorrect) cls = 'bg-emerald-500/20 border-emerald-400/55 text-emerald-100';
              else if (isPicked) cls = 'bg-rose-500/20 border-rose-400/55 text-rose-100';
              else cls = 'bg-white/5 border-white/10 opacity-55';
            }
            return (
              <button
                key={ch.id}
                disabled={!!answered}
                onClick={() => submitResult(isCorrect, ch.id)}
                className={`btn-micro w-full text-left px-3.5 py-2.5 rounded-xl border text-sm font-medium ${cls}`}
              >
                {reverseDir ? (
                  <span className="font-jp">{band === 'KANA' ? ch.kana : `${ch.kanji} (${ch.kana})`}</span>
                ) : (
                  ch.meaningId
                )}
              </button>
            );
          })}
        </div>
      )}

      {answered && (
        <div className="mt-3 pt-3 border-t border-white/10 space-y-2">
          <div className="p-3 rounded-xl bg-black/25">
            <JapaneseText
              tokens={vocab.exampleByBand[band].tokens}
              romaji={vocab.exampleByBand[band].romaji}
              compact
            />
            <p className="text-xs text-white/75 mt-1">{vocab.exampleByBand[band].translationId}</p>
          </div>
          <button
            onClick={() => {
              setAnswered(null);
              setLockedVocabId(null);
              setTypedInput('');
              setCardTick((t) => t + 1);
            }}
            className="btn-micro w-full py-2.5 rounded-xl bg-[#FFB7C5] text-[#16111E] text-xs font-bold"
          >
            Kartu Berikutnya
          </button>
        </div>
      )}
    </div>
  );
}

export function Modals() {
  const modal = useGameStore((s) => s.modal);
  const closeModal = useGameStore((s) => s.closeModal);
  const playerName = useGameStore((s) => s.playerName);
  const day = useGameStore((s) => s.day);
  const level = useGameStore((s) => s.level);
  const band = levelToBand(level);
  const energy = useGameStore((s) => s.energy);
  const setLevel = useGameStore((s) => s.setLevel);
  const promoteNextLevel = useGameStore((s) => s.promoteNextLevel);
  const advanceQuestStep = useGameStore((s) => s.advanceQuestStep);
  const advanceTimeNatural = useGameStore((s) => s.advanceTimeNatural);
  const gender = useGameStore((s) => s.gender);
  const hairStyle = useGameStore((s) => s.hairStyle);
  const setHairStyle = useGameStore((s) => s.setHairStyle);
  const outfit = useGameStore((s) => s.outfit);
  const unlockedOutfits = useGameStore((s) => s.unlockedOutfits);
  const unlockOutfit = useGameStore((s) => s.unlockOutfit);
  const addRewards = useGameStore((s) => s.addRewards);
  const recordQuizAnswer = useGameStore((s) => s.recordQuizAnswer);
  const spendYen = useGameStore((s) => s.spendYen);
  const adjustEnergy = useGameStore((s) => s.adjustEnergy);
  const addSrsCard = useGameStore((s) => s.addSrsCard);
  const showToast = useGameStore((s) => s.showToast);
  const startDelivery = useGameStore((s) => s.startDelivery);
  const sleepAdvanceDay = useGameStore((s) => s.sleepAdvanceDay);
  const showFurigana = useGameStore((s) => s.showFurigana);
  const toggleFurigana = useGameStore((s) => s.toggleFurigana);
  const showRomaji = useGameStore((s) => s.showRomaji);
  const toggleRomaji = useGameStore((s) => s.toggleRomaji);
  const textScale = useGameStore((s) => s.textScale);
  const setTextScale = useGameStore((s) => s.setTextScale);
  const bgmEnabled = useGameStore((s) => s.bgmEnabled);
  const toggleBgm = useGameStore((s) => s.toggleBgm);
  const preferredVoice = useGameStore((s) => s.preferredVoice);
  const setPreferredVoice = useGameStore((s) => s.setPreferredVoice);
  const labelMode = useGameStore((s) => s.labelMode);
  const setLabelMode = useGameStore((s) => s.setLabelMode);
  const triggerShake = useGameStore((s) => s.triggerShake);
  const tryDrawOmikuji = useGameStore((s) => s.tryDrawOmikuji);
  const tryEatKitchenMeal = useGameStore((s) => s.tryEatKitchenMeal);
  const markNoticeQuizDone = useGameStore((s) => s.markNoticeQuizDone);
  const kitchenMealsToday = useGameStore((s) => s.kitchenMealsToday);
  const resetAllProgress = useGameStore((s) => s.resetAllProgress);
  const dailyNewWords = useGameStore((s) => s.dailyNewWords);
  const dailyEarnedYen = useGameStore((s) => s.dailyEarnedYen);
  const dailyCorrectAnswers = useGameStore((s) => s.dailyCorrectAnswers);
  const dailyTotalAnswers = useGameStore((s) => s.dailyTotalAnswers);

  const [dialoguePick, setDialoguePick] = useState<{
    choiceId: string;
    feedback: string;
    ok: boolean;
    followUpTokens: { surface: string; reading?: string; meaningId?: string; vocabId?: string }[];
    followUpRomaji: string;
    followUpId: string;
  } | null>(null);

  const [baitoIdx, setBaitoIdx] = useState(0);
  const [baitoCorrectCount, setBaitoCorrectCount] = useState(0);
  const [baitoAnswer, setBaitoAnswer] = useState<{ pickedId: string; ok: boolean; fb: string } | null>(null);
  const [baitoFinished, setBaitoFinished] = useState(false);

  // Exam state
  const [examIdx, setExamIdx] = useState(0);
  const [examScore, setExamScore] = useState(0);
  const [examDone, setExamDone] = useState(false);
  const [examPromotedTo, setExamPromotedTo] = useState<JapaneseLevel | null>(null);

  // Notice Board Quiz & Vending Immersion Challenge
  const [noticeAnswer, setNoticeAnswer] = useState<boolean | null>(null);
  const [hideShopHints, setHideShopHints] = useState(false);

  const [studyTab, setStudyTab] = useState<'srs' | 'kaki'>('srs');
  const [dictTab, setDictTab] = useState<'vocab' | 'kana' | 'grammar'>('vocab');
  const [dictFilter, setDictFilter] = useState<'all' | JapaneseLevel>('all');
  const [dictQuery, setDictQuery] = useState('');
  const [modalSeed, setModalSeed] = useState(() => Math.floor(Math.random() * 99999) + 1);
  const [omikujiIdx, setOmikujiIdx] = useState(() => Math.floor(Math.random() * OMIKUJI_LIST.length));
  const [stationPickIdx, setStationPickIdx] = useState(0);
  const [guidePage, setGuidePage] = useState(0);
  const [wardrobeTab, setWardrobeTab] = useState<'outfit' | 'hair'>('outfit');
  const [previewOutfit, setPreviewOutfit] = useState<OutfitId>(outfit);
  const [confirmBuyOutfit, setConfirmBuyOutfit] = useState<OutfitId | null>(null);
  const [wardrobeDirIdx, setWardrobeDirIdx] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  const [voiceMenuOpen, setVoiceMenuOpen] = useState(false);
  const [vendedItem, setVendedItem] = useState<{ label: string; color: string } | null>(null);
  const [customEmaInput, setCustomEmaInput] = useState('');
  const [playerEmaWishes, setPlayerEmaWishes] = useState<Array<{ author: string; text: string }>>([]);

  useEffect(() => {
    setModalSeed(Math.floor(Math.random() * 999999) + 1);
    setOmikujiIdx(Math.floor(Math.random() * OMIKUJI_LIST.length));
    setStationPickIdx(Math.floor(Math.random() * 12));
    setGuidePage(0);
    setPreviewOutfit(outfit);
    setConfirmBuyOutfit(null);
    setDialoguePick(null);
    setBaitoIdx(0);
    setBaitoCorrectCount(0);
    setBaitoAnswer(null);
    setBaitoFinished(false);
    setExamIdx(0);
    setExamScore(0);
    setExamDone(false);
    setExamPromotedTo(null);
    setNoticeAnswer(null);
    setConfirmReset(false);
  }, [modal.type, modal.payload]);

  if (modal.type === 'none') return null;

  // 1. JAPANESE GARAKEI FLIP-PHONE
  if (modal.type === 'sumaho') {
    const initApp = (modal.payload?.app as 'home' | 'map' | 'weather' | 'chat' | 'zukan' | 'settings') ?? 'home';
    return <SumahoPhone initialApp={initApp} onClose={closeModal} />;
  }

  // 2. LEVEL-UP PROMOTION EXAM MODAL (Must score >= 80% / 4 of 5 to advance!)
  if (modal.type === 'exam') {
    const fullPool = LEVEL_UP_EXAM_BANK[level];
    const qs = deterministicShuffle(fullPool, modalSeed).slice(0, 5);
    const currentQ = qs[examIdx % qs.length];
    const isMaxLevel = level === 'N1';

    return (
      <ModalShell
        title={band === 'KANA' ? `しけん · Ujian Naik Level (${level})` : `昇級試験 · Ujian Naik Level (${level})`}
        subtitle="Jawab minimal 4 dari 5 soal dengan benar (80%) untuk naik ke tingkat JLPT berikutnya!"
        onClose={closeModal}
      >
        {examDone ? (
          <div className="p-5 rounded-2xl bg-white/5 border border-[#FFB7C5]/40 text-center space-y-3">
            <GraduationCap className="w-10 h-10 text-[#FFE28A] mx-auto" />
            <div className="text-2xl font-bold text-[#F8F6FA]">
              Skor: {examScore} / {qs.length} ({Math.round((examScore / qs.length) * 100)}%)
            </div>
            {examScore >= 4 ? (
              <p className="text-sm text-emerald-300 font-semibold">
                {examPromotedTo
                  ? `Selamat! Kamu LULUS dan resmi naik ke level ${examPromotedTo} (+80 XP)!`
                  : isMaxLevel
                    ? 'Luar biasa! Kamu menguasai level tertinggi JLPT N1!'
                    : 'Selamat! Kamu LULUS ujian!'}
              </p>
            ) : (
              <p className="text-xs text-rose-200">
                Belum lulus (butuh minimal 4/5). Yuk ulang materi di Kamus, Kursus Kana, dan Kuis SRS lalu coba lagi!
              </p>
            )}
            <button onClick={closeModal} className="btn-micro px-5 py-2.5 rounded-xl bg-[#FFB7C5] text-[#16111E] text-xs font-bold">
              Kembali ke Sakuramachi
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs text-[#A2E4F5]">
              <span>Soal {examIdx + 1} dari {qs.length}</span>
              <span>Skor saat ini: {examScore}</span>
            </div>
            <div className="p-4 rounded-xl bg-black/25 border border-white/15 flex items-start justify-between gap-2">
              <p className="font-jp text-base sm:text-lg text-[#F8F6FA] leading-relaxed">{currentQ.q}</p>
              {currentQ.audio && (
                <button
                  onClick={() => soundEngine.speakJapanese(currentQ.audio!)}
                  aria-label="Dengar soal ujian"
                  className="btn-micro p-2 rounded-lg bg-[#A2E4F5]/20 text-[#A2E4F5] shrink-0"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="space-y-2">
              {deterministicShuffle(currentQ.options, modalSeed + examIdx * 31).map((op, i) => (
                <button
                  key={i}
                  onClick={() => {
                    const nextScore = examScore + (op.correct ? 1 : 0);
                    recordQuizAnswer(op.correct);
                    soundEngine.playChime(op.correct ? 720 : 320, 0.22);
                    setExamScore(nextScore);
                    if (examIdx + 1 < qs.length) {
                      setExamIdx(examIdx + 1);
                    } else {
                      setExamDone(true);
                      if (nextScore >= 4) {
                        const nextLv = promoteNextLevel();
                        setExamPromotedTo(nextLv);
                        triggerShake(3.5);
                      }
                    }
                  }}
                  className="btn-micro w-full text-left p-3.5 rounded-xl bg-white/5 hover:bg-[#FFB7C5]/20 border border-white/15 text-sm font-jp text-[#F8F6FA]"
                >
                  {op.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </ModalShell>
    );
  }

  // 3. AUDITED RPG PORTRAIT DIALOGUE
  if (modal.type === 'dialogue') {
    const npcId = ((modal.payload?.npcId as string) || 'tanaka') as CharacterRole;
    const node = DIALOGUES[npcId] ?? DIALOGUES.tanaka;
    const rawLine = node.speakerTextByBand[band];
    const line = {
      ...rawLine,
      tokens: rawLine.tokens.map((tk) => ({
        ...tk,
        surface: tk.surface.replace(/\{\{NAME\}\}/g, playerName),
      })),
      romaji: rawLine.romaji.replace(/\{\{NAME\}\}/g, playerName),
    };
    const speakerGender = npcId === 'tanaka' ? 'male' : 'female';
    const shuffledChoices = deterministicShuffle(node.choices, modalSeed + npcId.length * 17);

    return (
      <div className="fixed inset-0 z-40 flex items-end justify-center p-3 sm:p-6 bg-[#0d0914]/40">
        <div className="rpg-panel animate-panel-pop w-full max-w-2xl rounded-2xl p-4 sm:p-5 text-[#F8F6FA] max-h-[85vh] overflow-y-auto">
          <div className="flex items-start gap-3.5">
            <NpcPortraitCanvas
              role={npcId}
              mood={!dialoguePick ? 'neutral' : dialoguePick.ok ? 'happy' : 'surprised'}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-jp text-lg font-bold text-[#FFB7C5]">
                    {band === 'KANA' ? node.npcNameKana : node.npcNameJp}
                  </span>
                  <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/10 text-[#E2D1F9] border border-white/10">
                    {node.npcRoleId}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Tooltip label="Dengar suara normal">
                    <button
                      onClick={() =>
                        soundEngine.speakJapanese(line.tokens.map((t) => t.reading ?? t.surface).join(''), {
                          speaker: speakerGender,
                        })
                      }
                      aria-label="Dengar dialog"
                      className="btn-micro p-2 rounded-xl bg-[#A2E4F5]/20 border border-[#A2E4F5]/35 text-[#A2E4F5]"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </Tooltip>
                  <Tooltip label="Dengar versi pelan (0.65x)">
                    <button
                      onClick={() =>
                        soundEngine.speakSlow(line.tokens.map((t) => t.reading ?? t.surface).join(''), speakerGender)
                      }
                      aria-label="Dengar pelan"
                      className="btn-micro p-2 rounded-xl bg-white/10 border border-white/15 text-[#E2D1F9]"
                    >
                      <Snail className="w-4 h-4" />
                    </button>
                  </Tooltip>
                  <button
                    onClick={closeModal}
                    aria-label="Tutup dialog"
                    className="btn-micro p-2 rounded-xl bg-white/10 text-white/75"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-2.5 p-3.5 rounded-xl bg-[#130e1c]/90 border border-[#FFB7C5]/25 space-y-2">
                <JapaneseText tokens={line.tokens} romaji={line.romaji} />
                <div className="pt-2 border-t border-white/10 text-xs sm:text-sm text-[#E8E2F0]/90">
                  {line.translationId}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-3.5 space-y-2">
            <div className="text-[11px] uppercase tracking-wider text-[#E2D1F9]/80 font-semibold">
              {dialoguePick
                ? 'Hasil Percakapan & Catatan Kesopanan:'
                : 'Pilih Responsmu (terjemahan & tingkat kesopanan terbuka setelah menjawab)'}
            </div>
            {shuffledChoices.map((ch) => {
              const ct = ch.textByBand[band];
              const isPicked = dialoguePick?.choiceId === ch.id;
              let cardStyle = 'bg-white/5 hover:bg-[#FFB7C5]/20 border-white/15';
              if (dialoguePick) {
                if (isPicked) {
                  cardStyle = ch.isOptimal
                    ? 'bg-emerald-500/20 border-emerald-400/55'
                    : 'bg-rose-500/20 border-rose-400/55';
                } else {
                  cardStyle = 'bg-white/5 border-white/10 opacity-55';
                }
              }

              return (
                <button
                  key={ch.id}
                  disabled={!!dialoguePick}
                  onClick={() => {
                    ch.srsVocabIds.forEach(addSrsCard);
                    addRewards(0, ch.rewardXp);
                    recordQuizAnswer(ch.isOptimal);
                    if (npcId === 'tanaka') advanceQuestStep(1);
                    const fu = ch.followUpByBand[band];
                    setDialoguePick({
                      choiceId: ch.id,
                      feedback: ch.feedbackId,
                      ok: ch.isOptimal,
                      followUpTokens: fu.tokens,
                      followUpRomaji: fu.romaji,
                      followUpId: fu.translationId,
                    });
                    if (ch.isOptimal) triggerShake(2.0);
                    soundEngine.playChime(ch.isOptimal ? 660 : 380, 0.24);
                  }}
                  className={`btn-micro w-full text-left p-3.5 rounded-xl border-2 ${cardStyle}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <JapaneseText tokens={ct.tokens} romaji={ct.romaji} compact interactive={false} />
                    {dialoguePick && (
                      <span className="text-[10.5px] px-2.5 py-0.5 rounded-full bg-white/10 text-[#A2E4F5] shrink-0">
                        {ch.politeness === 'casual' ? 'Santai' : ch.politeness === 'polite' ? 'Sopan' : 'Keigo Bisnis'}
                      </span>
                    )}
                  </div>
                  {dialoguePick && <div className="text-xs sm:text-sm text-white/80 mt-1">{ct.meaningId}</div>}
                </button>
              );
            })}
          </div>

          {dialoguePick && (
            <div className="mt-3 space-y-2.5 animate-panel-pop">
              <div className="p-3 rounded-xl bg-white/5 border border-white/15">
                <div className="text-[10.5px] font-bold text-[#FFB7C5] uppercase mb-1">
                  Balasan {band === 'KANA' ? node.npcNameKana : node.npcNameJp}:
                </div>
                <JapaneseText tokens={dialoguePick.followUpTokens} romaji={dialoguePick.followUpRomaji} compact />
                <div className="text-xs text-white/75 mt-1">{dialoguePick.followUpId}</div>
              </div>
              <div
                className={`p-3 rounded-xl border text-xs sm:text-sm text-[#F8F6FA] flex items-center justify-between gap-2 ${
                  dialoguePick.ok ? 'bg-emerald-500/20 border-emerald-400/45' : 'bg-rose-500/20 border-rose-400/45'
                }`}
              >
                <span>{dialoguePick.feedback}</span>
                <button
                  onClick={closeModal}
                  className="btn-micro px-4 py-1.5 rounded-lg bg-[#FFB7C5] text-[#16111E] font-bold shrink-0"
                >
                  Selesai
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 4. KAMUS, KURSUS KANA (INCLUDING DAKUTEN/YOON/SOKUON) & TATA BAHASA
  if (modal.type === 'dictionary') {
    const q = dictQuery.trim().toLowerCase();
    const filtered = VOCAB_LIST.filter((v) => {
      if (dictFilter !== 'all' && v.level !== dictFilter) return false;
      if (!q) return true;
      return (
        v.kanji.includes(q) ||
        v.kana.includes(q) ||
        v.romaji.toLowerCase().includes(q) ||
        v.meaningId.toLowerCase().includes(q)
      );
    });

    return (
      <ModalShell
        title={band === 'KANA' ? 'じしょ・べんきょう · Kamus, Kursus Kana & Tata Bahasa' : '辞書・学習 · Kamus, Kursus Kana & Tata Bahasa'}
        subtitle="Pelajari Hiragana/Katakana lengkap + Dakuten/っ/Yoon, pahami tata bahasa, dan simpan kosakata ke SRS"
        onClose={closeModal}
      >
        <div className="grid grid-cols-3 gap-1.5 mb-4">
          {(
            [
              ['vocab', 'Kamus (6 Level)'],
              ['kana', 'Kursus Kana'],
              ['grammar', 'Tata Bahasa'],
            ] as const
          ).map(([id, lbl]) => (
            <button
              key={id}
              onClick={() => {
                soundEngine.playUiClick();
                setDictTab(id);
              }}
              className={`btn-micro py-2 rounded-xl text-xs font-bold border ${
                dictTab === id ? 'bg-[#FFB7C5]/20 border-[#FFB7C5] text-[#FFB7C5]' : 'bg-white/5 border-white/10 text-white/75'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>

        {dictTab === 'vocab' && (
          <>
            <div className="relative mb-2.5">
              <Search className="w-3.5 h-3.5 text-white/45 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={dictQuery}
                onChange={(e) => setDictQuery(e.target.value)}
                placeholder="Cari kata (kanji, kana, romaji, arti)..."
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#140F1C] border border-white/15 text-xs text-[#F8F6FA] focus:outline-none focus:border-[#FFB7C5]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {(['all', ...LEVEL_ORDER] as const).map((lv) => (
                <button
                  key={lv}
                  onClick={() => setDictFilter(lv)}
                  className={`btn-micro px-2.5 py-1 rounded-lg text-[11px] border ${
                    dictFilter === lv ? 'bg-[#A2E4F5]/20 border-[#A2E4F5] text-[#A2E4F5] font-semibold' : 'bg-white/5 border-white/10 text-white/70'
                  }`}
                >
                  {lv === 'all' ? `Semua (${VOCAB_LIST.length})` : lv}
                </button>
              ))}
            </div>
            <div className="space-y-2 max-h-[50vh] overflow-y-auto pr-1">
              {filtered.map((v) => (
                <div key={v.id} className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-[#FFE28A] font-bold">{v.level}</span>
                      <span className="font-jp text-lg font-bold text-[#FFB7C5]">
                        {band === 'KANA' ? v.kana : v.kanji}
                      </span>
                      {band !== 'KANA' && <span className="font-jp text-sm text-[#E2D1F9]">{v.kana}</span>}
                      <span className="text-xs text-[#A2E4F5]">({v.romaji})</span>
                    </div>
                    <div className="text-xs sm:text-sm text-white/90 mt-0.5">{v.meaningId}</div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Tooltip label="Dengar pelafalan">
                      <button
                        onClick={() => soundEngine.speakJapanese(v.kana)}
                        aria-label="Dengar"
                        className="btn-micro p-2 rounded-lg bg-[#A2E4F5]/15 text-[#A2E4F5]"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </Tooltip>
                    <Tooltip label="Simpan ke dek SRS">
                      <button
                        onClick={() => {
                          const ok = addSrsCard(v.id);
                          showToast(ok ? `"${v.kana}" disimpan ke dek SRS!` : 'Sudah ada di dek SRS.');
                        }}
                        aria-label="Simpan SRS"
                        className="btn-micro p-2 rounded-lg bg-[#FFB7C5]/15 text-[#FFB7C5]"
                      >
                        <BookMarked className="w-4 h-4" />
                      </button>
                    </Tooltip>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {dictTab === 'kana' && (
          <div className="space-y-4 max-h-[56vh] overflow-y-auto pr-1">
            <p className="text-xs text-white/80">
              Ketuk huruf mana saja untuk mendengar pelafalannya (termasuk Dakuten ゛, Handakuten ゜, Tsu kecil っ & Bunyi Gabungan):
            </p>
            <div>
              <div className="text-xs font-bold text-[#FFB7C5] mb-2">ひらがな · Hiragana Lengkap</div>
              {HIRAGANA_ROWS.map((r) => (
                <div key={r.row} className="mb-2.5">
                  <div className="text-[11px] text-white/65 mb-1">{r.row}</div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {r.chars.map((c) => (
                      <button
                        key={c.char}
                        onClick={() => soundEngine.speakJapanese(c.char)}
                        className="btn-micro p-2 rounded-xl bg-white/5 hover:bg-[#FFB7C5]/20 border border-white/15 text-center"
                      >
                        <div className="font-jp text-xl font-bold text-[#F8F6FA]">{c.char}</div>
                        <div className="text-[10.5px] text-[#A2E4F5]">{c.romaji}</div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div>
              <div className="text-xs font-bold text-[#A2E4F5] mb-2">カタカナ · Katakana Lengkap</div>
              {KATAKANA_ROWS.map((r) => (
                <div key={r.row} className="mb-2.5">
                  <div className="text-[11px] text-white/65 mb-1">{r.row}</div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {r.chars.map((c) => (
                      <button
                        key={c.char}
                        onClick={() => soundEngine.speakJapanese(c.char)}
                        className="btn-micro p-2 rounded-xl bg-white/5 hover:bg-[#A2E4F5]/20 border border-white/15 text-center"
                      >
                        <div className="font-jp text-xl font-bold text-[#F8F6FA]">{c.char}</div>
                        <div className="text-[10.5px] text-[#FFB7C5]">{c.romaji}</div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {dictTab === 'grammar' && (
          <div className="space-y-3 max-h-[56vh] overflow-y-auto pr-1">
            {GRAMMAR_LESSONS.map((g) => (
              <div key={g.id} className="p-3.5 rounded-xl bg-white/5 border border-white/15 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-jp text-base font-bold text-[#FFB7C5]">{g.pattern}</span>
                  <span className="text-[10.5px] px-2 py-0.5 rounded-full bg-[#A2E4F5]/15 text-[#A2E4F5] font-bold">
                    {g.level}
                  </span>
                </div>
                <div className="text-xs sm:text-sm font-semibold text-[#F8F6FA]">{g.titleId}</div>
                <p className="text-xs text-white/80 leading-relaxed">{g.explanationId}</p>
                <div className="p-2.5 rounded-lg bg-black/25 flex items-center justify-between gap-2">
                  <div>
                    <JapaneseText
                      tokens={band === 'KANA' ? [{ surface: g.exampleKana }] : g.exampleTokens}
                      romaji={g.exampleRomaji}
                      compact
                    />
                    <div className="text-xs text-white/75 mt-1">{g.exampleId}</div>
                  </div>
                  <button
                    onClick={() => soundEngine.speakJapanese(g.exampleKana)}
                    aria-label="Dengar contoh tata bahasa"
                    className="btn-micro p-2 rounded-lg bg-white/10 text-[#A2E4F5] shrink-0"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </ModalShell>
    );
  }

  // 5. EXPANDED WARDROBE (PREVIEW FIRST -> CONFIRM PURCHASE -> EQUIP + 4-WAY ROTATE + HAIRSTYLE SALON!)
  if (modal.type === 'wardrobe') {
    const items: Array<{ id: OutfitId; jp: string; kana: string; nameId: string; tag: string; cost: number }> = [
      { id: 'summer_uniform', jp: '夏制服', kana: 'なつ せいふく', nameId: 'Seragam Musim Panas', tag: 'Klasik', cost: 0 },
      { id: 'casual_jacket', jp: 'ジャケット', kana: 'じゃけっと', nameId: 'Jaket Kasual Harian', tag: 'Santai', cost: 0 },
      { id: 'winter_blazer', jp: '冬ブレザー', kana: 'ふゆ ぶれざー', nameId: 'Blazer Sekolah Musim Dingin', tag: 'Rapi', cost: 450 },
      { id: 'hoodie_street', jp: '渋谷パーカー', kana: 'しぶや ぱーかー', nameId: 'Hoodie Oversize Shibuya', tag: 'Street', cost: 850 },
      { id: 'cafe_apron', jp: '喫茶エプロン', kana: 'きっさ えぷろん', nameId: 'Apron Barista Kissaten', tag: 'Baito', cost: 1100 },
      { id: 'track_jersey', jp: '部活ジャージ', kana: 'ぶかつ じゃーじ', nameId: 'Jaket Olahraga Klub', tag: 'Sporty', cost: 1350 },
      { id: 'festival_yukata', jp: '浴衣', kana: 'ゆかた', nameId: 'Yukata Festival Sakura', tag: 'Tradisi', cost: 1600 },
      { id: 'shrine_hakama', jp: '巫女・袴', kana: 'はかま', nameId: 'Hakama Tradisional Kuil', tag: 'Elegan', cost: 2200 },
      { id: 'trench_autumn', jp: 'トレンチコート', kana: 'とれんち こーと', nameId: 'Mantel Trench Musim Gugur', tag: 'Premium', cost: 2800 },
      { id: 'cyber_kimono', jp: '現代羽織', kana: 'げんだい はおり', nameId: 'Haori Modern Sakuramachi', tag: 'Eksklusif', cost: 3600 },
    ];
    const hairList: Array<{ id: HairStyleId; label: string; group: string }> =
      gender === 'female'
        ? [
            { id: 'long_straight', label: 'Panjang Lurus', group: 'Cewek' },
            { id: 'twin_tails', label: 'Kuncir Dua', group: 'Cewek' },
            { id: 'bob_cut', label: 'Bob Pendek', group: 'Cewek' },
            { id: 'ponytail', label: 'Kuncir Kuda', group: 'Cewek' },
          ]
        : [
            { id: 'short_spiky', label: 'Spiky Rapi', group: 'Cowok' },
            { id: 'side_part', label: 'Belah Samping', group: 'Cowok' },
            { id: 'messy_fluffy', label: 'Fluffy Anime', group: 'Cowok' },
            { id: 'slick_back', label: 'Belah Belakang', group: 'Cowok' },
          ];

    const dirs: FacingDir[] = ['down', 'right', 'up', 'left'];
    const selectedItem = items.find((i) => i.id === previewOutfit) ?? items[0];
    const selOwned = unlockedOutfits.includes(selectedItem.id);
    const selEquipped = outfit === selectedItem.id;
    const currentYen = useGameStore.getState().yen;
    const canAfford = currentYen >= selectedItem.cost;

    return (
      <ModalShell
        title="クローゼット · Lemari Pakaian & Gaya Rambut"
        subtitle="Klik pakaian mana saja untuk coba preview dulu di karaktermu sebelum membeli!"
        onClose={closeModal}
      >
        <div className="flex gap-2 mb-3">
          <button
            onClick={() => setWardrobeTab('outfit')}
            className={`btn-micro flex-1 py-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${
              wardrobeTab === 'outfit' ? 'bg-[#FFB7C5]/20 border-[#FFB7C5] text-[#FFB7C5]' : 'bg-white/5 border-white/10 text-white/70'
            }`}
          >
            <Shirt className="w-3.5 h-3.5" /> Koleksi Pakaian ({unlockedOutfits.length}/10)
          </button>
          <button
            onClick={() => setWardrobeTab('hair')}
            className={`btn-micro flex-1 py-2 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 ${
              wardrobeTab === 'hair' ? 'bg-[#A2E4F5]/20 border-[#A2E4F5] text-[#A2E4F5]' : 'bg-white/5 border-white/10 text-white/70'
            }`}
          >
            <Scissors className="w-3.5 h-3.5" /> Gaya Rambut
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start">
          {/* Left Column: Live 4x Character Preview + Explicit Equip / Confirm-Buy Controls! */}
          <div className="flex flex-col items-center gap-2.5 w-full sm:w-44 shrink-0">
            <WardrobePreviewCanvas
              outfit={previewOutfit}
              hairStyle={hairStyle}
              dir={dirs[wardrobeDirIdx % dirs.length]}
              onRotate={() => {
                soundEngine.playUiClick();
                setWardrobeDirIdx((d) => (d + 1) % dirs.length);
              }}
            />

            {wardrobeTab === 'outfit' && (
              <div className="w-full p-2.5 rounded-xl bg-white/5 border border-white/15 text-center space-y-2">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#A2E4F5] font-semibold">
                    Sedang Di-Preview
                  </div>
                  <div className="font-jp text-xs font-bold text-[#FFB7C5] mt-0.5">
                    {band === 'KANA' ? selectedItem.kana : selectedItem.jp}
                  </div>
                  <div className="text-[11px] text-white/85 leading-tight">{selectedItem.nameId}</div>
                </div>

                {selEquipped ? (
                  <div className="py-1.5 px-2 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[11px] font-bold">
                    Sedang Dipakai ✓
                  </div>
                ) : selOwned ? (
                  <button
                    onClick={() => {
                      unlockOutfit(selectedItem.id, 0);
                      soundEngine.speakJapanese(selectedItem.kana);
                      soundEngine.playChime(720, 0.22);
                      showToast(`Memakai ${selectedItem.kana} (${selectedItem.nameId})`);
                    }}
                    className="btn-micro w-full py-2 px-3 rounded-lg bg-[#FFB7C5] hover:bg-[#ffc7d2] text-[#16111E] text-xs font-bold shadow"
                  >
                    Pakai Pakaian Ini
                  </button>
                ) : confirmBuyOutfit === selectedItem.id ? (
                  <div className="space-y-1.5 pt-1 border-t border-white/10">
                    <div className="text-[10.5px] text-[#FFE28A] font-semibold">
                      Beli seharga ¥{selectedItem.cost.toLocaleString()}?
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => {
                          const ok = unlockOutfit(selectedItem.id, selectedItem.cost);
                          setConfirmBuyOutfit(null);
                          if (ok) {
                            soundEngine.speakJapanese(selectedItem.kana);
                            soundEngine.playChime(760, 0.28);
                            showToast(`Berhasil membeli & memakai ${selectedItem.nameId}!`);
                          } else {
                            showToast(`Yen tidak cukup! Butuh ¥${selectedItem.cost.toLocaleString()}`);
                          }
                        }}
                        className="btn-micro flex-1 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0f1712] text-[11px] font-bold"
                      >
                        Ya, Beli
                      </button>
                      <button
                        onClick={() => setConfirmBuyOutfit(null)}
                        className="btn-micro flex-1 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[11px]"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    disabled={!canAfford}
                    onClick={() => {
                      soundEngine.playUiClick();
                      setConfirmBuyOutfit(selectedItem.id);
                    }}
                    className={`btn-micro w-full py-2 px-3 rounded-lg text-xs font-bold ${
                      canAfford
                        ? 'bg-[#FFE28A] hover:bg-[#ffeba8] text-[#16111E] shadow'
                        : 'bg-white/10 text-white/45 cursor-not-allowed'
                    }`}
                  >
                    {canAfford
                      ? `Beli ¥${selectedItem.cost.toLocaleString()}`
                      : `Kurang ¥${(selectedItem.cost - currentYen).toLocaleString()}`}
                  </button>
                )}
                <div className="text-[10px] text-white/60">Saldo: ¥{currentYen.toLocaleString()}</div>
              </div>
            )}
          </div>

          {wardrobeTab === 'outfit' ? (
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-h-[52vh] overflow-y-auto pr-1">
              {items.map((it) => {
                const owned = unlockedOutfits.includes(it.id);
                const equipped = outfit === it.id;
                const isPreviewing = previewOutfit === it.id;
                return (
                  <button
                    key={it.id}
                    onClick={() => {
                      soundEngine.playUiClick();
                      setPreviewOutfit(it.id);
                      setConfirmBuyOutfit(null);
                    }}
                    className={`btn-micro p-2.5 rounded-xl border text-left transition-colors ${
                      isPreviewing
                        ? 'bg-[#FFB7C5]/20 border-[#FFB7C5] ring-1 ring-[#FFB7C5]/60'
                        : equipped
                          ? 'bg-emerald-500/10 border-emerald-400/40'
                          : 'bg-white/5 border-white/15 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-jp font-bold text-sm text-[#FFB7C5]">
                        {band === 'KANA' ? it.kana : it.jp}
                      </span>
                      <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-white/10 text-[#A2E4F5] font-medium">
                        {it.tag}
                      </span>
                    </div>
                    <div className="text-xs text-white/90 mt-0.5">{it.nameId}</div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] font-bold">
                      <span className={equipped ? 'text-emerald-300' : owned ? 'text-[#A2E4F5]' : 'text-[#FFE28A]'}>
                        {equipped ? 'Dipakai' : owned ? 'Dimiliki' : `¥${it.cost.toLocaleString()}`}
                      </span>
                      {isPreviewing && <span className="text-[9.5px] text-[#FFB7C5]">Preview</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex-1 grid grid-cols-2 gap-2 w-full">
              {hairList.map((hs) => {
                const active = hairStyle === hs.id;
                return (
                  <button
                    key={hs.id}
                    onClick={() => {
                      soundEngine.playUiClick();
                      setHairStyle(hs.id);
                      showToast(`Gaya rambut diganti ke ${hs.label}!`);
                    }}
                    className={`btn-micro p-3 rounded-xl border text-left ${
                      active ? 'bg-[#A2E4F5]/20 border-[#A2E4F5] text-white' : 'bg-white/5 border-white/15 hover:bg-white/10 text-white/80'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#A2E4F5]">{hs.label}</div>
                    <div className="text-[10.5px] text-white/65 mt-0.5">Model {hs.group} · Gratis</div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </ModalShell>
    );
  }

  // 6. STUDY DESK (SRS + KAKI-RENSHU + QUICK JUMP TO LEVEL EXAM!)
  if (modal.type === 'study_desk') {
    return (
      <ModalShell
        title={band === 'KANA' ? 'べんきょう づくえ · Meja Belajar & SRS' : '勉強机（べんきょうづくえ）· Meja Belajar & SRS'}
        subtitle="Latih ingatan kosakata SRS, latih menulis Kana/Kanji, atau ambil Ujian Kenaikan Level"
        onClose={closeModal}
      >
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setStudyTab('srs')}
            className={`btn-micro flex-1 py-2 rounded-xl text-xs font-bold border ${
              studyTab === 'srs' ? 'bg-[#FFB7C5]/20 border-[#FFB7C5] text-[#FFB7C5]' : 'bg-white/5 border-white/10 text-white/70'
            }`}
          >
            Kuis SRS Jatuh Tempo
          </button>
          <button
            onClick={() => setStudyTab('kaki')}
            className={`btn-micro flex-1 py-2 rounded-xl text-xs font-bold border ${
              studyTab === 'kaki' ? 'bg-[#A2E4F5]/20 border-[#A2E4F5] text-[#A2E4F5]' : 'bg-white/5 border-white/10 text-white/70'
            }`}
          >
            Latihan Tulis (かき れんしゅう)
          </button>
        </div>

        {studyTab === 'kaki' ? <KakiRenshuPad /> : <CheckedSrsDeck />}
      </ModalShell>
    );
  }

  // 7A. AUTHENTIC JAPANESE STREET VENDING MACHINE (自動販売機 — Illuminated Glass Shelf, 6 Drinks, Coin Slot & Pickup Flap!)
  if (modal.type === 'vending') {
    const drinks = [
      { id: 'ryokucha', jp: '緑茶', kana: 'りょくちゃ', romaji: 'ryokucha', nameId: 'Teh Hijau', yen: 130, energy: 20, temp: 'cold' as const, body: '#2c8c58', cap: '#1a5e39', stripe: '#b8f2cf', shape: 'bottle' as const },
      { id: 'ramune', jp: 'ラムネ', kana: 'ラムネ', romaji: 'ramune', nameId: 'Soda Ramune', yen: 160, energy: 28, temp: 'cold' as const, body: '#2e8bc0', cap: '#1b5a82', stripe: '#c7efff', shape: 'bottle' as const },
      { id: 'coffee', jp: '缶コーヒー', kana: 'かん コーヒー', romaji: 'kan koohii', nameId: 'Kopi Kaleng', yen: 140, energy: 24, temp: 'hot' as const, body: '#6b4226', cap: '#d9d9d9', stripe: '#f5d29c', shape: 'can' as const },
      { id: 'sakura_soda', jp: '桜サイダー', kana: 'さくら サイダー', romaji: 'sakura saidaa', nameId: 'Soda Sakura', yen: 150, energy: 26, temp: 'cold' as const, body: '#e87fa0', cap: '#f5c2d1', stripe: '#fff0f5', shape: 'bottle' as const },
      { id: 'corn', jp: 'コーンスープ', kana: 'こーん スープ', romaji: 'koon suupu', nameId: 'Sup Jagung', yen: 150, energy: 26, temp: 'hot' as const, body: '#e0a938', cap: '#d9d9d9', stripe: '#fff4c2', shape: 'can' as const },
      { id: 'matcha', jp: '抹茶ラテ', kana: 'まっちゃ ラテ', romaji: 'maccha rate', nameId: 'Matcha Hangat', yen: 170, energy: 32, temp: 'hot' as const, body: '#5a8f47', cap: '#3b612e', stripe: '#e0f5c4', shape: 'can' as const },
    ];
    const currentYen = useGameStore.getState().yen;

    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center p-3 bg-[#0d0914]/50"
        onClick={closeModal}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="animate-panel-pop w-full max-w-[440px] rounded-2xl overflow-hidden border-2 border-[#7a2028] bg-[#e8e3dc] shadow-[0_24px_64px_rgba(0,0,0,0.78)] text-[#1f1c24]"
        >
          {/* Authentic Crimson-White Japanese Beverage Machine Top Marquee */}
          <div className="px-4 py-2.5 bg-gradient-to-r from-[#b82832] via-[#cc333f] to-[#a6212b] text-white flex items-center justify-between border-b-4 border-[#f5efe6]">
            <div>
              <div className="font-jp text-sm font-bold tracking-wider flex items-center gap-2">
                <span>{band === 'KANA' ? 'さくら ドリンク じはんき' : '桜ドリンク 自動販売機'}</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/20 font-mono">24H</span>
              </div>
              <button
                onClick={() => setHideShopHints((v) => !v)}
                className="text-[10.5px] underline text-[#ffe6eb] font-medium"
              >
                {hideShopHints ? 'Mode Tantangan Tanpa Arti (+10 XP)' : 'Sembunyikan Arti (+10 XP/beli)'}
              </button>
            </div>
            <button
              onClick={closeModal}
              aria-label="Tutup Vending"
              className="p-1.5 rounded-lg bg-black/25 hover:bg-black/40 text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Illuminated Bright Glass Showcase Window (2 Physical Shelves x 3 Drinks!) */}
          <div className="p-3 bg-gradient-to-b from-[#d9eaf5] via-[#eef6fc] to-[#cfe0ec] border-y-4 border-[#545f6e] shadow-inner">
            <div className="grid grid-cols-3 gap-2">
              {drinks.map((d) => (
                <div
                  key={d.id}
                  className="rounded-xl p-2 bg-white/85 border border-[#a5b9c9] shadow-sm flex flex-col items-center text-center"
                >
                  {/* Detailed Pixel PET Bottle vs Pull-Tab Can Silhouette */}
                  <div className="h-14 flex flex-col items-center justify-end">
                    {d.shape === 'bottle' ? (
                      <div className="flex flex-col items-center">
                        <div className="w-3.5 h-2 rounded-t-sm" style={{ backgroundColor: d.cap }} />
                        <div
                          className="w-8 h-11 rounded-t-md rounded-b-sm border border-black/25 shadow flex flex-col items-center justify-center relative overflow-hidden"
                          style={{ backgroundColor: d.body }}
                        >
                          <div className="w-full h-4 flex items-center justify-center" style={{ backgroundColor: d.stripe }}>
                            <span className="font-jp text-[8px] font-bold text-[#1f242b] leading-none">
                              {band === 'KANA' ? d.kana.slice(0, 3) : d.jp.slice(0, 2)}
                            </span>
                          </div>
                          <div className="absolute top-1 left-1 w-1 h-8 rounded-full bg-white/40" />
                        </div>
                      </div>
                    ) : (
                      <div
                        className="w-8 h-10 rounded-sm border border-black/25 shadow flex flex-col items-center justify-between py-0.5 relative overflow-hidden"
                        style={{ backgroundColor: d.body }}
                      >
                        <div className="w-full h-1 bg-[#d4dce6]" />
                        <div className="w-full py-0.5 flex items-center justify-center" style={{ backgroundColor: d.stripe }}>
                          <span className="font-jp text-[8px] font-bold text-[#1f242b] leading-none">
                            {band === 'KANA' ? d.kana.slice(0, 3) : d.jp.slice(0, 2)}
                          </span>
                        </div>
                        <div className="w-full h-1 bg-[#c2ccd9]" />
                        <div className="absolute top-1 left-1 w-1 h-7 rounded-full bg-white/35" />
                      </div>
                    )}
                  </div>

                  {/* Silver Metallic Shelf Rail */}
                  <div className="w-full h-1 rounded-full bg-gradient-to-r from-[#8f9baa] via-[#dce3eb] to-[#8f9baa] mt-1 mb-1" />

                  <div className="font-jp text-[11px] font-bold text-[#1a202c] leading-tight">
                    {band === 'KANA' ? d.kana : d.jp}
                  </div>
                  {showRomaji && <div className="text-[9.5px] text-[#2b6cb0] font-medium">{d.romaji}</div>}
                  {!hideShopHints && <div className="text-[9.5px] text-[#4a5568]">{d.nameId}</div>}

                  {/* Authentic Oval Glowing Red (あたたかい) / Blue (つめたい) Push Button */}
                  <button
                    onClick={() => {
                      if (!spendYen(d.yen)) {
                        showToast('Uang Yen tidak cukup! Kerja Baito dulu di Shotengai.');
                        return;
                      }
                      adjustEnergy(d.energy);
                      if (hideShopHints) addRewards(0, 10);
                      soundEngine.playCanDispense();
                      window.setTimeout(() => soundEngine.speakJapanese(d.kana), 260);
                      setVendedItem({ label: `${band === 'KANA' ? d.kana : d.jp} (+${d.energy}% EN)`, color: d.body });
                      showToast(`Membeli ${d.kana} (+${d.energy}% Energi${hideShopHints ? ', +10 XP' : ''})`);
                    }}
                    className={`btn-micro mt-1.5 w-full py-1 px-1.5 rounded-full font-jp text-[9.5px] font-bold text-white shadow border ${
                      d.temp === 'hot'
                        ? 'bg-gradient-to-b from-rose-500 to-red-700 border-rose-300'
                        : 'bg-gradient-to-b from-sky-500 to-blue-700 border-sky-300'
                    }`}
                  >
                    {d.temp === 'hot' ? 'あたたかい' : 'つめたい'} ¥{d.yen}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Lower Control Deck: Digital LED Balance + Coin Slot + Recessed Pickup Chute */}
          <div className="p-3 bg-gradient-to-b from-[#d4cdc4] to-[#bfb6aa] space-y-2.5">
            <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl bg-[#242a36] text-white border border-[#525e70]">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-[#3d4657] border-2 border-[#7b8799] flex items-center justify-center">
                  <div className="w-0.5 h-3.5 bg-[#12161f]" />
                </div>
                <div className="text-[10px] leading-tight">
                  <div className="font-jp font-bold text-[#e2e8f0]">100円 · 10円</div>
                  <div className="text-white/60">Slot Koin</div>
                </div>
              </div>
              <div className="px-3 py-1 rounded bg-[#0d1217] border border-[#3d4c5c] font-mono text-sm font-bold text-[#4ce880] shadow-inner">
                ¥{currentYen.toLocaleString()}
              </div>
            </div>

            <div className="rounded-xl px-3 py-2.5 bg-[#171b24] border-2 border-[#475263] flex items-center justify-between gap-2 shadow-inner">
              <span className="font-jp text-[10.5px] text-white/65">とりだし口 (Ambil Minuman)</span>
              {vendedItem ? (
                <div className="flex items-center gap-2 animate-panel-pop">
                  <span className="w-4 h-6 rounded-sm border border-white/50 inline-block" style={{ backgroundColor: vendedItem.color }} />
                  <span className="font-jp text-xs font-bold text-[#FFE28A]">{vendedItem.label}</span>
                </div>
              ) : (
                <span className="text-[11px] text-white/45">— Tekan tombol minuman —</span>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 7B. COZY JAPANESE HOME KITCHEN COUNTER (台所)
  if (modal.type === 'kitchen') {
    const remaining = Math.max(0, 2 - kitchenMealsToday);
    const menu = [
      { jp: '卵かけご飯', kana: 'たまご かけ ごはん', romaji: 'tamago kake gohan', nameId: 'Nasi Telur Hangat', energy: 30, bowl: '#e05a47', fill: '#ffe57f' },
      { jp: '味噌汁', kana: 'みそしる', romaji: 'misoshiru', nameId: 'Sup Miso Rumahan', energy: 25, bowl: '#3b241c', fill: '#c98842' },
      { jp: '焼きおにぎり', kana: 'やき おにぎり', romaji: 'yaki onigiri', nameId: 'Onigiri Panggang Shoyu', energy: 28, bowl: '#4c6d8c', fill: '#a66b38' },
    ];
    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center p-3 bg-[#0d0914]/50"
        onClick={closeModal}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="animate-panel-pop w-full max-w-lg rounded-2xl overflow-hidden border-2 border-[#b57c4c] bg-[#241b2e] shadow-[0_24px_60px_rgba(0,0,0,0.75)] text-[#F8F6FA]"
        >
          {/* Warm Home Kitchen Tiled Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-[#593a28] to-[#784f36] border-b-2 border-[#d49d6a]/50 flex items-center justify-between">
            <div>
              <div className="font-jp text-base font-bold text-[#ffebc2]">
                {band === 'KANA' ? 'だいどころ · Dapur Apato Sakurasou' : '台所（だいどころ）· Dapur Apato'}
              </div>
              <div className="text-[11px] text-[#f5dec4]/85">
                Sisa bahan masak gratis hari ini: <strong>{remaining}×</strong>
              </div>
            </div>
            <button onClick={closeModal} aria-label="Tutup Dapur" className="p-1.5 rounded-lg bg-black/25 hover:bg-black/40 text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-3">
            <div className="flex justify-end">
              <button
                onClick={() => setHideShopHints((v) => !v)}
                className={`btn-micro px-2.5 py-1 rounded-lg text-xs border ${
                  hideShopHints ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 font-semibold' : 'bg-white/10 border-white/15 text-white/80'
                }`}
              >
                Mode Tanpa Terjemahan: {hideShopHints ? 'ON (+10 XP)' : 'OFF'}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {menu.map((m) => (
                <button
                  key={m.jp}
                  onClick={() => {
                    if (!tryEatKitchenMeal()) {
                      showToast('Bahan dapur habis hari ini (maks 2x)! Beli minuman di Vending Machine atau tidur.');
                      return;
                    }
                    adjustEnergy(m.energy);
                    if (hideShopHints) addRewards(0, 10);
                    soundEngine.speakJapanese(m.kana);
                    soundEngine.playChime(700, 0.22);
                    showToast(`Menikmati ${m.kana} (+${m.energy}% Energi${hideShopHints ? ', +10 XP!' : ''})`);
                  }}
                  className="btn-micro p-3 rounded-xl bg-white/5 hover:bg-[#FFB7C5]/15 border border-white/15 flex flex-col items-center text-center gap-1.5"
                >
                  {/* Pixel-styled Warm Japanese Bowl Illustration */}
                  <div className="w-12 h-10 flex flex-col items-center justify-end">
                    <div className="w-9 h-3 rounded-t-full" style={{ backgroundColor: m.fill }} />
                    <div className="w-11 h-5 rounded-b-xl border-t-2 border-white/30" style={{ backgroundColor: m.bowl }} />
                  </div>
                  <div className="font-jp font-bold text-sm text-[#FFB7C5]">{band === 'KANA' ? m.kana : m.jp}</div>
                  {showRomaji && <div className="text-[10.5px] text-[#A2E4F5]">{m.romaji}</div>}
                  {!hideShopHints && <div className="text-[11px] text-white/80">{m.nameId}</div>}
                  <div className="mt-1 px-2 py-0.5 rounded-full bg-[#A2E4F5]/15 text-[#A2E4F5] text-[10.5px] font-bold">
                    +{m.energy}% EN · Gratis
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 8. MULTI-CUSTOMER BAITO & MULTI-ROUTE KURIR
  if (modal.type === 'baito') {
    const baito = (modal.payload?.baito as BaitoType) || 'konbini';

    if (energy < 15 && baito !== 'delivery' && !baitoFinished && baitoIdx === 0 && !baitoAnswer) {
      return (
        <ModalShell title="アルバイト · Energi Terlalu Rendah" subtitle="Kamu terlalu lelah untuk memulai shift baru" onClose={closeModal}>
          <p className="text-xs sm:text-sm text-white/85">
            Energi saat ini <strong>{energy}%</strong> (butuh minimal 15%). Pulihkan energi di Dapur Apato, Vending Machine, atau tidur di Futon!
          </p>
        </ModalShell>
      );
    }

    if (baito === 'delivery') {
      return (
        <ModalShell
          title={band === 'KANA' ? 'さくらまち たくはいびん · Pos Kurir' : '桜町宅配便 · Pos Kurir Baito'}
          subtitle="Pilih rute paket, baca petunjuk Jepang, lalu JALAN KAKI & serahkan langsung ke penerima!"
          onClose={closeModal}
        >
          <div className="space-y-2.5">
            {DELIVERY_ROUTES.map((rt) => (
              <div key={rt.id} className="p-3.5 rounded-xl bg-white/5 border border-white/15 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#A2E4F5]">Penerima: {rt.recipientName}</span>
                  <span className="text-xs font-bold text-[#FFE28A]">+¥{rt.rewardYen}</span>
                </div>
                <div className="font-jp text-sm sm:text-base text-[#FFB7C5]">{rt.clueByBand[band]}</div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => soundEngine.speakJapanese(rt.clueKana)}
                    className="btn-micro p-2 rounded-lg bg-white/10 text-[#A2E4F5]"
                    aria-label="Dengar petunjuk alamat"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      startDelivery({
                        active: true,
                        targetZone: rt.targetZone,
                        targetNpcId: rt.targetNpcId,
                        recipientName: rt.recipientName,
                        clueByBand: rt.clueByBand,
                        clueKana: rt.clueKana,
                        clueId: rt.clueId,
                        rewardYen: rt.rewardYen,
                      });
                      soundEngine.speakJapanese(rt.clueKana);
                      closeModal();
                    }}
                    className="btn-micro flex-1 py-2 rounded-xl bg-[#A2E4F5] text-[#16111E] font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Compass className="w-4 h-4" /> Ambil Paket Ini
                  </button>
                </div>
              </div>
            ))}
          </div>
        </ModalShell>
      );
    }

    const shiftQuestions = deterministicShuffle(BAITO_QUESTIONS.filter((q) => q.baito === baito), modalSeed);
    const q = shiftQuestions[baitoIdx % shiftQuestions.length] ?? BAITO_QUESTIONS[0];
    const prompt = q.promptByBand[band];
    const shuffledOptions = deterministicShuffle(q.optionsByBand[band], modalSeed + baitoIdx * 41 + q.id.length);

    if (baitoFinished) {
      const acc = Math.round((baitoCorrectCount / shiftQuestions.length) * 100);
      return (
        <ModalShell title="おつかれさま でした！ · Shift Baito Selesai" subtitle="Waktu maju satu fase secara alami setelah menyelesaikan shift" onClose={closeModal}>
          <div className="p-5 rounded-2xl bg-white/5 border border-[#FFB7C5]/35 text-center space-y-2.5">
            <div className="text-2xl font-bold text-[#A2E4F5]">Akurasi Shift: {acc}%</div>
            <p className="text-xs sm:text-sm text-white/85">
              Kamu melayani {baitoCorrectCount} dari {shiftQuestions.length} pelanggan dengan tepat!
            </p>
            <button onClick={closeModal} className="btn-micro mt-2 px-5 py-2.5 rounded-xl bg-[#FFB7C5] text-[#16111E] text-xs font-bold">
              Tutup & Lanjut
            </button>
          </div>
        </ModalShell>
      );
    }

    return (
      <ModalShell
        title={`アルバイト · Shift ${baito.toUpperCase()} (${baitoIdx + 1}/${shiftQuestions.length})`}
        subtitle="Dengar audio & pilih respons paling tepat (terjemahan muncul setelah menjawab)"
        onClose={closeModal}
      >
        <div className="p-3.5 rounded-xl bg-white/5 border border-white/15">
          <div className="flex items-start justify-between gap-2">
            <JapaneseText tokens={prompt.tokens} romaji={prompt.romaji} />
            <div className="flex flex-col gap-1.5 shrink-0">
              <Tooltip label="Dengar pesanan">
                <button
                  onClick={() => soundEngine.speakJapanese(prompt.audioText)}
                  aria-label="Dengar pesanan"
                  className="btn-micro p-2 rounded-lg bg-[#A2E4F5]/15 text-[#A2E4F5]"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </Tooltip>
              <Tooltip label="Dengar versi pelan">
                <button
                  onClick={() => soundEngine.speakSlow(prompt.audioText)}
                  aria-label="Dengar pelan"
                  className="btn-micro p-2 rounded-lg bg-white/10 text-[#E2D1F9]"
                >
                  <Snail className="w-4 h-4" />
                </button>
              </Tooltip>
            </div>
          </div>
          {baitoAnswer && <p className="mt-2 text-xs sm:text-sm text-white/80">{prompt.translationId}</p>}
        </div>

        <div className="mt-3 space-y-2">
          {shuffledOptions.map((op) => {
            const isPicked = baitoAnswer?.pickedId === op.id;
            let cls = 'bg-white/5 hover:bg-[#FFB7C5]/15 border-white/15';
            if (baitoAnswer) {
              if (op.correct) cls = 'bg-emerald-500/20 border-emerald-400/55';
              else if (isPicked) cls = 'bg-rose-500/20 border-rose-400/55';
              else cls = 'bg-white/5 border-white/10 opacity-55';
            }
            return (
              <button
                key={op.id}
                disabled={!!baitoAnswer}
                onClick={() => {
                  recordQuizAnswer(op.correct);
                  if (op.correct) {
                    addRewards(q.rewardYen, q.rewardXp);
                    setBaitoCorrectCount((c) => c + 1);
                    triggerShake(2.6);
                    soundEngine.playChime(740, 0.28);
                  } else {
                    q.vocabIds.forEach(addSrsCard);
                    triggerShake(1.8);
                    soundEngine.playChime(280, 0.24);
                  }
                  adjustEnergy(-10);
                  setBaitoAnswer({
                    pickedId: op.id,
                    ok: op.correct,
                    fb: op.feedbackId + (op.correct ? ` (+¥${q.rewardYen}, +${q.rewardXp} XP)` : ' (Kata masuk dek SRS!)'),
                  });
                }}
                className={`btn-micro w-full text-left p-3.5 rounded-xl border-2 ${cls}`}
              >
                <JapaneseText tokens={op.tokens} romaji={op.labelRomaji} compact interactive={false} />
                {baitoAnswer && <div className="text-xs text-white/80 mt-1">{op.labelId}</div>}
              </button>
            );
          })}
        </div>

        {baitoAnswer && (
          <div
            className={`mt-3 p-3 rounded-xl border text-xs sm:text-sm flex items-center justify-between gap-2 ${
              baitoAnswer.ok ? 'bg-emerald-500/20 border-emerald-400/45' : 'bg-rose-500/20 border-rose-400/45'
            }`}
          >
            <span>{baitoAnswer.fb}</span>
            <button
              onClick={() => {
                setBaitoAnswer(null);
                if (baitoIdx + 1 < shiftQuestions.length) {
                  setBaitoIdx((i) => i + 1);
                } else {
                  setBaitoFinished(true);
                  advanceQuestStep(2);
                  advanceTimeNatural();
                }
              }}
              className="btn-micro px-3.5 py-1.5 rounded-lg bg-[#FFB7C5] text-[#16111E] font-bold shrink-0"
            >
              {baitoIdx + 1 < shiftQuestions.length ? 'Pelanggan Berikutnya' : 'Selesai Shift'}
            </button>
          </div>
        )}
      </ModalShell>
    );
  }

  // 9. DIEGETIC SHRINE OMIKUJI PAPER FORTUNE SLIP + WOODEN SHAKER UI!
  if (modal.type === 'omikuji') {
    const f = OMIKUJI_LIST[omikujiIdx % OMIKUJI_LIST.length];
    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#0d0914]/50"
        onClick={closeModal}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="animate-panel-pop relative w-full max-w-sm rounded-2xl p-4 bg-[#3d251a] border-2 border-[#b87b4b] shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
        >
          <div className="flex items-center justify-between pb-2.5 text-[#f7e9d4]">
            <span className="font-jp text-sm font-bold tracking-wider">桜山神社 · おみくじ箱</span>
            <button onClick={closeModal} aria-label="Tutup Omikuji" className="p-1 rounded-lg bg-black/25 hover:bg-black/40 text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Authentic Cream Japanese Washi Paper Fortune Slip with Vermilion Shrine Frame! */}
          <div className="rounded-lg p-4 bg-[#faf3e3] text-[#2a1d1a] border-4 border-double border-[#b83228] shadow-inner text-center">
            <div className="inline-block px-3 py-0.5 border border-[#b83228] text-[10px] font-jp font-bold text-[#b83228] tracking-widest">
              桜山神社 奉納
            </div>
            <div className="mt-2.5 text-3xl sm:text-4xl font-bold font-jp text-[#b83228]">
              {f.rankByBand[band]}
            </div>
            <div className="text-xs font-semibold text-[#7a3f38] mt-1">{f.rankId}</div>

            <div className="my-3 h-px bg-[#b83228]/30" />

            <p className="font-jp text-base sm:text-lg font-bold text-[#2b1f1c] leading-relaxed">
              {f.adviceByBand[band]}
            </p>
            <p className="mt-1.5 text-xs text-[#5c4842] leading-relaxed">{f.adviceId}</p>

            {/* Traditional Japanese Omikuji Sub-Categories */}
            <div className="mt-3 pt-2.5 border-t border-[#b83228]/25 grid grid-cols-3 gap-1.5 text-[10.5px]">
              <div className="p-1.5 rounded bg-[#f2e7cf] border border-[#d6c29f]">
                <div className="font-jp font-bold text-[#b83228]">{band === 'KANA' ? 'べんきょう' : '学業'}</div>
                <div className="text-[#4a3933]">{f.study}</div>
              </div>
              <div className="p-1.5 rounded bg-[#f2e7cf] border border-[#d6c29f]">
                <div className="font-jp font-bold text-[#b83228]">{band === 'KANA' ? 'おかね' : '金運'}</div>
                <div className="text-[#4a3933]">{f.money}</div>
              </div>
              <div className="p-1.5 rounded bg-[#f2e7cf] border border-[#d6c29f]">
                <div className="font-jp font-bold text-[#b83228]">{band === 'KANA' ? 'ともだち' : '対人'}</div>
                <div className="text-[#4a3933]">{f.social}</div>
              </div>
            </div>
          </div>

          <div className="mt-3.5 flex items-center justify-center gap-2">
            <button
              onClick={() => soundEngine.speakJapanese(f.adviceKana)}
              className="btn-micro inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black/30 border border-white/15 text-[#ffe8ba] text-xs font-semibold"
            >
              <Volume2 className="w-3.5 h-3.5" /> Dengar
            </button>
            <button
              onClick={() => {
                let nextIdx = Math.floor(Math.random() * OMIKUJI_LIST.length);
                if (nextIdx === omikujiIdx) nextIdx = (nextIdx + 1) % OMIKUJI_LIST.length;
                const nextFortune = OMIKUJI_LIST[nextIdx];
                const rewarded = tryDrawOmikuji();
                setOmikujiIdx(nextIdx);
                triggerShake(2.2);
                soundEngine.playShrineBell();
                window.setTimeout(() => soundEngine.speakJapanese(nextFortune.adviceKana), 320);
                showToast(rewarded ? 'Omikuji harian diambil! (+15 XP)' : 'Kertas ramalan baru ditarik (Bonus XP 1x/hari).');
              }}
              className="btn-micro inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#c43a29] hover:bg-[#d94836] text-white text-xs font-bold shadow"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Kocok Kotak Kayu
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 10. EMA BOARD & DIEGETIC JR LED STATION DEPARTURE BOARD (JAPANESE WORD TIME QUIZ!)
  if (modal.type === 'ema_board' || modal.type === 'notice_board') {
    const isEma = modal.type === 'ema_board';
    const stList = STATION_TIMETABLE_QUIZ[level];
    const stQuiz = stList[stationPickIdx % stList.length];

    if (isEma) {
      const allPlaques = [
        ...EMA_WISHES.map((w) => ({ author: w.authorByBand[band], text: w.textByBand[band], sub: w.id })),
        ...playerEmaWishes.map((w) => ({ author: `${w.author} (Kamu)`, text: w.text, sub: 'Harapan yang kamu gantung hari ini' })),
      ];
      return (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-5 bg-[#0d0914]/50"
          onClick={closeModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-panel-pop w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border-2 border-[#8c4f2b] bg-[#2e1c14] shadow-[0_24px_64px_rgba(0,0,0,0.8)]"
          >
            {/* Traditional Vermilion Shrine Roof Eave + Braided Shimenawa Rope + White Shide Streamers! */}
            <div className="px-4 py-3 bg-gradient-to-b from-[#9e2b22] to-[#7a1e18] border-b-4 border-[#d9b25f] flex items-center justify-between text-[#fff7eb]">
              <div>
                <div className="font-jp text-base sm:text-lg font-bold tracking-wider">
                  {band === 'KANA' ? 'さくらやま じんじゃ · えま かけ' : '桜山神社 · 絵馬掛け（えまかけ）'}
                </div>
                <div className="text-[11px] text-[#ffe0cc]">
                  Baca harapan warga & gantung papan kayu Emamu sendiri di rak kuil!
                </div>
              </div>
              <button onClick={closeModal} aria-label="Tutup Rak Ema" className="p-1.5 rounded-lg bg-black/25 hover:bg-black/40 text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Shimenawa Golden Rope & Zig-Zag White Shide Streamers */}
            <div className="h-3 bg-gradient-to-r from-[#c99e48] via-[#edd07c] to-[#c99e48] border-b border-[#6e4d18] flex items-center justify-around">
              {[0, 1, 2, 3, 4].map((s) => (
                <div key={s} className="w-2.5 h-4 bg-[#faf6ee] border border-black/15 rotate-12 translate-y-1.5 shadow-sm" />
              ))}
            </div>

            {/* Horizontal Wooden Hanging Rack with Pentagonal Wooden Ema Plaques! */}
            <div className="p-4 pt-5 bg-[linear-gradient(180deg,#3b2419_0%,#291811_100%)]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {allPlaques.map((p, i) => (
                  <div key={i} className="flex flex-col items-center">
                    {/* Red Silk Hanging Cord Tied to Wooden Peg */}
                    <div className="w-3 h-3 rounded-full bg-[#b83228] border border-[#f5d08a] shadow -mb-1 z-10" />
                    <div className="w-0.5 h-3 bg-[#d9483b]" />
                    {/* Authentic House-Shaped Pentagonal Wooden Ema Board! */}
                    <div
                      className="w-full pt-7 pb-4 px-4 text-center shadow-xl border-2 border-[#a87544] relative"
                      style={{
                        clipPath: 'polygon(50% 0%, 100% 18%, 100% 100%, 0% 100%, 0% 18%)',
                        background: 'linear-gradient(160deg, #f5dfb8 0%, #e6c48c 55%, #d6ad72 100%)',
                      }}
                    >
                      <div className="w-2.5 h-2.5 rounded-full bg-[#4a2b1a] mx-auto -mt-3 mb-2 border border-[#8a5d36]" />
                      <div className="inline-block px-2 py-0.5 rounded-sm bg-[#b83228]/15 border border-[#b83228]/50 text-[10px] font-jp font-bold text-[#9e261d]">
                        {p.author}
                      </div>
                      <p className="mt-2 font-jp text-sm sm:text-base font-bold text-[#2b1a12] leading-snug">
                        {p.text}
                      </p>
                      <p className="mt-1.5 text-[11px] text-[#5e422e]">{p.sub}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Write & Hang Your Own Ema Plaque (+15 XP)! */}
              <div className="mt-5 p-3.5 rounded-xl bg-black/30 border border-[#b57c4c]/50 space-y-2">
                <div className="text-xs font-bold text-[#ffd98a]">
                  Tulis & Gantung Papan Ema Milikmu Sendiri (Jepang atau Indonesia):
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={48}
                    value={customEmaInput}
                    onChange={(e) => setCustomEmaInput(e.target.value)}
                    placeholder="Contoh: にほんご が じょうず に なります ように！"
                    className="flex-1 px-3 py-2 rounded-xl bg-[#1a110e] border border-[#b57c4c]/50 text-xs text-[#fff6e6] focus:outline-none focus:border-[#ffd98a]"
                  />
                  <button
                    onClick={() => {
                      const val = customEmaInput.trim();
                      if (!val) return;
                      setPlayerEmaWishes((prev) => [...prev, { author: playerName, text: val }]);
                      setCustomEmaInput('');
                      addRewards(0, 15);
                      soundEngine.playChime(680, 0.25);
                      showToast('Papan Ema milikmu berhasil digantung di kuil! (+15 XP)');
                    }}
                    className="btn-micro px-3.5 py-2 rounded-xl bg-[#c93b2b] hover:bg-[#de4938] text-white text-xs font-bold shrink-0"
                  >
                    Gantung (+15 XP)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-[#0d0914]/50"
        onClick={closeModal}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="animate-panel-pop w-full max-w-2xl rounded-2xl p-4 sm:p-5 bg-[#1a2029] border-2 border-[#475569] shadow-[0_24px_60px_rgba(0,0,0,0.78)] text-[#F8F6FA]"
        >
          {/* Authentic JR Chuo Line Orange Top Bar */}
          <div className="flex items-center justify-between pb-2.5 border-b-4 border-[#e0531f]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded bg-[#e0531f] text-white font-bold flex items-center justify-center text-sm">
                JR
              </div>
              <div>
                <div className="font-jp text-base font-bold text-white">{stQuiz.lineTitle}</div>
                <div className="text-[11px] text-white/65">Papan LED Stasiun Sakuramachi · Level {level}</div>
              </div>
            </div>
            <button onClick={closeModal} aria-label="Tutup Papan Stasiun" className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Dark Matrix LED Departure Screen (NO Arabic Digits — True Japanese Time Reading!) */}
          <div className="mt-3.5 p-4 rounded-xl bg-[#0d1117] border-2 border-[#2d3748] shadow-inner space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#4ce880]">
                ● LIVE DEPARTURE LED
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => soundEngine.speakJapanese(stQuiz.boardAudio)}
                  className="btn-micro inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 text-[#A2E4F5] text-xs"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Pengumuman
                </button>
                <button
                  onClick={() => soundEngine.speakSlow(stQuiz.boardAudio)}
                  className="btn-micro inline-flex items-center gap-1 px-2 py-1 rounded bg-white/10 text-[#E2D1F9] text-xs"
                >
                  <Snail className="w-3.5 h-3.5" /> Pelan
                </button>
              </div>
            </div>
            <JapaneseText tokens={stQuiz.boardTokens} romaji={stQuiz.boardRomaji} className="text-[#ffbe4d]" />
          </div>

          <div className="mt-3.5 p-3.5 rounded-xl bg-white/5 border border-white/15 space-y-2.5">
            <div className="text-xs sm:text-sm font-bold text-[#FFE28A]">{stQuiz.question}</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {deterministicShuffle(stQuiz.options, modalSeed + stationPickIdx * 19).map((op, i) => (
                <button
                  key={i}
                  disabled={noticeAnswer !== null}
                  onClick={() => {
                    setNoticeAnswer(op.ok);
                    recordQuizAnswer(op.ok);
                    if (op.ok) {
                      const bonus = markNoticeQuizDone();
                      advanceQuestStep(3);
                      soundEngine.playChime(720, 0.25);
                      if (bonus) showToast('Bacaan papan stasiun benar! +25 XP');
                    } else {
                      soundEngine.playChime(320, 0.2);
                    }
                  }}
                  className={`btn-micro py-2.5 px-3 rounded-xl border text-xs font-bold ${
                    noticeAnswer === null
                      ? 'bg-white/5 hover:bg-[#FFB7C5]/20 border-white/15'
                      : op.ok
                        ? 'bg-emerald-500/20 border-emerald-400/55 text-emerald-100'
                        : 'bg-white/5 border-white/10 opacity-55'
                  }`}
                >
                  {op.label}
                </button>
              ))}
            </div>
            {noticeAnswer !== null && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <p className={`text-xs font-semibold ${noticeAnswer ? 'text-emerald-300' : 'text-rose-200'}`}>
                  {noticeAnswer ? `Benar! ${stQuiz.explanation}` : `Belum tepat. ${stQuiz.explanation}`}
                </p>
                <button
                  onClick={() => {
                    setNoticeAnswer(null);
                    setStationPickIdx((i) => i + 1);
                    setModalSeed(Math.floor(Math.random() * 99999) + 1);
                  }}
                  className="btn-micro px-3 py-1 rounded-lg bg-[#e0531f] hover:bg-[#f06632] text-white text-xs font-bold shrink-0"
                >
                  Cek Jadwal Lain
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 11A. SCENIC PANORAMA TELESCOPE VIEW (Opened from Miharashidai Binoculars!)
  if (modal.type === 'panorama') {
    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-5 bg-[#0d0914]/55"
        onClick={closeModal}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="animate-panel-pop w-full max-w-2xl rounded-2xl p-4 sm:p-5 bg-[#1b1526] border-2 border-[#FFB7C5]/45 shadow-2xl text-[#F8F6FA] space-y-3"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="font-jp text-base sm:text-lg font-bold text-[#FFB7C5]">
                {band === 'KANA' ? 'みはらしだい · パノラマ けしき' : '見晴らし台 · 桜町パノラマ景色'}
              </div>
              <div className="text-xs text-[#E2D1F9]/80">
                Pemandangan Lembah Kota Sakuramachi & Gunung Fuji dari teropong bukit (berubah sesuai cuaca, waktu & musim!)
              </div>
            </div>
            <button onClick={closeModal} aria-label="Tutup Panorama" className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20">
              <X className="w-4 h-4" />
            </button>
          </div>
          <ScenicPanoramaCanvas />
          <div className="flex items-center justify-between text-xs text-white/75 pt-1">
            <span>Tip: Coba ubah waktu (Blue Hour / Malam) atau musim lewat aplikasi Cuaca di Keitai!</span>
            <button
              onClick={() => soundEngine.speakJapanese('さくらまち の けしき は とても きれい です ね')}
              className="btn-micro inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#A2E4F5]/20 text-[#A2E4F5] font-semibold shrink-0"
            >
              <Volume2 className="w-3.5 h-3.5" /> 景色 (けしき)
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 11B. ILLUSTRATED JAPANESE OPEN-BOOK FIELD GUIDE (桜町ガイドブック — 4 Chapters with Two-Page Spread!)
  if (modal.type === 'help') {
    const chapters = [
      {
        tab: 'Bab 1: Alur Belajar',
        leftTitle: '桜町ガイド · Alur Belajar Terpadu',
        leftJp: 'まいにち の べんきょう ステップ',
        leftBody: [
          '1. Mulai dari Meja Belajar di kamar Apato: latih kosakata di SRS (Jepang -> Arti, Arti -> Jepang, & Audio Listening) serta latihan tulis Kana/Kanji.',
          '2. Keluar kamar & sapa Tanaka-san atau Misaki untuk berlatih tingkat kesopanan (Santai, Sopan, hingga Keigo Bisnis).',
          '3. Kerja Baito di Konbini, Ramen, Kafe, Toko Buku, atau Pos Kurir! Kamu berdiri di belakang kasir melayani pelanggan sambil mengumpulkan Yen.',
          '4. Ambil Ujian Naik Level (lulus ≥ 80%) untuk naik bertahap: KANA -> N5 -> N4 -> N3 -> N2 -> N1!',
        ],
        rightTitle: 'Tips Cepat Paham Huruf',
        rightNote: 'Di level KANA, semua teks 100% bebas Kanji agar tidak bikin kewalahan. Begitu masuk N5–N3, Kanji dilengkapi Furigana otomatis di atasnya, dan bisa diklik kapan saja untuk dengar suara + simpan ke dek SRS!',
        vocabBox: { jp: '勉強（べんきょう）', romaji: 'benkyou', id: 'Belajar' },
      },
      {
        tab: 'Bab 2: 8 Zona Kota',
        leftTitle: '桜町マップ · Jelajahi 8 Distrik',
        leftJp: 'まち の ８つ の エリア',
        leftBody: [
          '• Apato Sakurasou: Kamar pribadimu (Lemari 10 Outfit, Meja SRS, Dapur gratis, Futon untuk tidur & ganti hari).',
          '• Jalan Shotengai: Pusat Baito (Sakura Mart, Ramen Hanabi, Kafe Komorebi, Toko Buku Aozora).',
          '• Stasiun Ekimae: Papan LED jadwal kereta acak & Misaki di peron Jalur Chuo.',
          '• Kuil Sakurayama & Bukit Miharashidai: Lonceng kuil, Omikuji 7 tingkat, Rak Papan Ema, serta Teropong Panorama!',
        ],
        rightTitle: 'Pemandian Sento & Taman Koi',
        rightNote: 'Mampir ke Pos Kurir di sebelah Pemandian Sento (さくら湯) untuk misi antar paket keliling kota, lalu duduk santai di bangku Taman Koi atau tepi sungai untuk kuis Listening Radio FM Sakuramachi!',
        vocabBox: { jp: '景色（けしき）', romaji: 'keshiki', id: 'Pemandangan' },
      },
      {
        tab: 'Bab 3: Cuaca & Keitai',
        leftTitle: 'ケータイ · Ponsel Lipat Garakei',
        leftJp: 'べんり な きのう',
        leftBody: [
          '• Peta Wisata (地図): Klik distrik mana pun yang sudah dikunjungi untuk Fast Travel instan.',
          '• Pesan Masuk (メール): Balas chat dari Misaki, Tanaka-san, Bos Kurir, dan Miko untuk melatih nuansa sopan vs santai.',
          '• Zukan Landmark (図鑑): Kumpulkan ensiklopedia budaya Jepang tiap kali menemukan tempat ikonik baru.',
          '• Cuaca & Waktu (天気): Rotasi cuaca dan musim berganti acak setiap tidur, atau atur manual untuk foto/suasana favorit!',
        ],
        rightTitle: 'Mode Tantangan Imersif',
        rightNote: 'Sudah mulai lancar? Matikan Romaji (tombol R) atau nyalakan "Sembunyikan Arti" di Vending Machine & Dapur untuk bonus +10 XP setiap pembelian!',
        vocabBox: { jp: '天気（てんき）', romaji: 'tenki', id: 'Cuaca' },
      },
      {
        tab: 'Bab 4: Kontrol',
        leftTitle: 'そうさ ほうほう · Kontrol Permainan',
        leftJp: 'キーボード ＆ スマホ',
        leftBody: [
          '• WASD / Panah: Berjalan bebas 4 arah.',
          '• Shift (tahan): Berlari lebih cepat keliling kota.',
          '• Tombol E / Klik "Buka": Berinteraksi dengan NPC, pintu toko, kasir Baito, teropong, & perabot.',
          '• F = Toggle Furigana · R = Toggle Romaji · Tab = Kamus & Kursus Kana · M = Ponsel Garakei · Esc = Tutup panel.',
        ],
        rightTitle: 'Kontrol Mobile / Layar Sentuh',
        rightNote: 'Di HP/Tablet, gunakan Joystick kiri bawah + tombol Lari, atau cukup ketuk langsung di tanah (Tap-to-Walk) untuk berjalan otomatis ke titik yang diinginkan!',
        vocabBox: { jp: '散歩（さんぽ）', romaji: 'sanpo', id: 'Jalan-jalan Santai' },
      },
    ];
    const ch = chapters[guidePage % chapters.length];

    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-5 bg-[#0d0914]/55"
        onClick={closeModal}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="animate-panel-pop w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#5c3624] p-2.5 sm:p-3 border-2 border-[#a8754c] shadow-[0_24px_64px_rgba(0,0,0,0.82)]"
        >
          {/* Leather-Bound Book Header & Chapter Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-2 pb-2 text-[#ffefd6]">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#ffd98a]" />
              <span className="font-jp text-sm font-bold tracking-wider">桜町ガイドブック · Buku Panduan Pelajar</span>
            </div>
            <div className="flex items-center gap-1 flex-wrap">
              {chapters.map((c, idx) => (
                <button
                  key={c.tab}
                  onClick={() => {
                    soundEngine.playUiClick();
                    setGuidePage(idx);
                  }}
                  className={`px-2.5 py-1 rounded-t-lg text-[10.5px] font-bold transition-colors ${
                    guidePage === idx ? 'bg-[#faf3e0] text-[#4a2618]' : 'bg-[#3d2216] text-[#f0d8b8]/80 hover:bg-[#4d2c1d]'
                  }`}
                >
                  {c.tab}
                </button>
              ))}
              <button onClick={closeModal} aria-label="Tutup Buku" className="ml-1 p-1 rounded-lg bg-black/25 hover:bg-black/40 text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Open Two-Page Cream Paper Spread with Center Stitched Spine! */}
          <div className="grid grid-cols-1 md:grid-cols-2 rounded-xl overflow-hidden border border-[#bfa37a] bg-[#faf3e0] text-[#2b1d17] shadow-inner">
            {/* Left Page */}
            <div className="p-4 sm:p-5 border-b md:border-b-0 md:border-r-2 border-dashed border-[#c7ae87] flex flex-col justify-between bg-[linear-gradient(90deg,#f5ebd1_0%,#faf3e0_12%,#faf3e0_90%,#ebdfc1_100%)]">
              <div>
                <div className="text-[10.5px] font-jp font-bold text-[#a63d33] tracking-wider">{ch.leftJp}</div>
                <h3 className="font-jp text-base sm:text-lg font-bold text-[#331d14] pb-2 border-b border-[#d4be98]">
                  {ch.leftTitle}
                </h3>
                <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[#3d2b22]">
                  {ch.leftBody.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 pt-2 border-t border-[#e0cda8] flex items-center justify-between text-[10.5px] text-[#7a5d48] font-mono">
                <span>SAKURAMACHI HANDBOOK</span>
                <span>Hal. {guidePage * 2 + 1}</span>
              </div>
            </div>

            {/* Right Page */}
            <div className="p-4 sm:p-5 flex flex-col justify-between bg-[linear-gradient(90deg,#ebdfc1_0%,#faf3e0_10%,#faf3e0_90%,#f5ebd1_100%)]">
              <div className="space-y-3">
                <div className="inline-block px-2 py-0.5 rounded bg-[#a63d33]/15 text-[#a63d33] text-[10px] font-bold">
                  CATATAN PENTING
                </div>
                <h4 className="font-jp text-base font-bold text-[#331d14]">{ch.rightTitle}</h4>
                <p className="text-xs leading-relaxed text-[#3d2b22]">{ch.rightNote}</p>

                {/* Cute Stamp-Box Mini Vocab Card on Right Page */}
                <div className="p-3 rounded-xl bg-[#f2e6c9] border-2 border-[#c7a978] flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-bold uppercase text-[#8c5a32]">Kosakata Halaman Ini</div>
                    <div className="font-jp text-base font-bold text-[#9e2b22] mt-0.5">{ch.vocabBox.jp}</div>
                    <div className="text-[11px] text-[#4a3529]">
                      {ch.vocabBox.romaji} — <strong>{ch.vocabBox.id}</strong>
                    </div>
                  </div>
                  <button
                    onClick={() => soundEngine.speakJapanese(ch.vocabBox.jp)}
                    aria-label="Dengar kosakata buku"
                    className="btn-micro p-2 rounded-full bg-[#a63d33] text-white shadow"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 pt-2 border-t border-[#e0cda8] flex items-center justify-between">
                <button
                  onClick={() => {
                    soundEngine.playUiClick();
                    setGuidePage((p) => (p - 1 + chapters.length) % chapters.length);
                  }}
                  className="btn-micro inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#e6d5b3] hover:bg-[#d9c398] text-[#3d2216] text-xs font-bold"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Sebelumnya
                </button>
                <span className="text-[10.5px] text-[#7a5d48] font-mono">Hal. {guidePage * 2 + 2}</span>
                <button
                  onClick={() => {
                    soundEngine.playUiClick();
                    setGuidePage((p) => (p + 1) % chapters.length);
                  }}
                  className="btn-micro inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#a63d33] hover:bg-[#bd483e] text-white text-xs font-bold"
                >
                  Berikutnya <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 12. SLEEP SUMMARY (Shows Daily Accuracy, New Words & Earned Yen!)
  if (modal.type === 'sleep_summary') {
    const acc = dailyTotalAnswers > 0 ? Math.round((dailyCorrectAnswers / dailyTotalAnswers) * 100) : 100;
    return (
      <ModalShell title="おやすみなさい · Rekap Belajar Hari Ini" subtitle="Tidur memulihkan energi 100%, memajukan cuaca/musim & membuka jadwal ulasan SRS besok" onClose={closeModal}>
        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <div className="text-[11px] text-white/65">Kosakata Baru</div>
            <div className="text-xl font-bold text-[#FFB7C5] mt-1">{dailyNewWords}</div>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <div className="text-[11px] text-white/65">Akurasi Kuis</div>
            <div className="text-xl font-bold text-[#A2E4F5] mt-1">{acc}%</div>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <div className="text-[11px] text-white/65">Gaji Baito</div>
            <div className="text-xl font-bold text-[#FFE28A] mt-1">¥{dailyEarnedYen}</div>
          </div>
        </div>
        <button
          onClick={() => {
            sleepAdvanceDay();
            soundEngine.playChime(620, 0.35);
            showToast('Selamat pagi! Hari baru & jadwal review SRS dimulai.');
          }}
          className="btn-micro mt-4 w-full py-2.5 rounded-xl bg-[#FFB7C5] text-[#16111E] font-bold text-sm"
        >
          Tidur & Lanjut ke Hari Berikutnya
        </button>
      </ModalShell>
    );
  }

  // 13. SETTINGS MODAL (Japanese Voice Selector, BGM Toggle, Font Scale, Level Exam & Reset)
  const jpVoices = soundEngine.getJapaneseVoices();
  return (
    <ModalShell title="設定 · Pengaturan Audio, Teks & Belajar" subtitle="Pilih suara Jepang terbaik, atur ukuran Furigana, dan kontrol BGM" onClose={closeModal}>
      <div className="space-y-4">
        {/* Voice Picker so user can pick Natural/Neural Japanese voice! */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-[#E2D1F9]">Suara Pelafalan Jepang (TTS)</span>
            <button
              onClick={() => soundEngine.speakJapanese('こんにちは！さくらまち で たのしく にほんご を べんきょう しましょう！')}
              className="btn-micro inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#A2E4F5]/20 text-[#A2E4F5] text-xs font-semibold"
            >
              <Volume2 className="w-3.5 h-3.5" /> Tes Suara
            </button>
          </div>
          {jpVoices.length > 0 ? (
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setVoiceMenuOpen((v) => !v);
                }}
                className="w-full px-3 py-2 rounded-xl bg-[#140F1C] border border-white/20 hover:border-[#FFB7C5] text-xs text-[#F8F6FA] flex items-center justify-between"
              >
                <span className="truncate">
                  {preferredVoice || 'Otomatis (Prioritas Neural / Natural Terbaik)'}
                </span>
                <ChevronDown className={`w-4 h-4 text-[#FFB7C5] transition-transform ${voiceMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              {voiceMenuOpen && (
                <div className="max-h-36 overflow-y-auto rounded-xl bg-[#140F1C] border border-[#FFB7C5]/35 p-1.5 space-y-1 shadow-xl">
                  <button
                    onClick={() => {
                      setPreferredVoice('');
                      setVoiceMenuOpen(false);
                      soundEngine.speakJapanese('おはよう ございます！');
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs ${
                      !preferredVoice ? 'bg-[#FFB7C5]/20 text-[#FFB7C5] font-bold' : 'hover:bg-white/10 text-white/85'
                    }`}
                  >
                    Otomatis (Prioritas Neural / Natural Terbaik)
                  </button>
                  {jpVoices.map((v) => (
                    <button
                      key={v.name}
                      onClick={() => {
                        setPreferredVoice(v.name);
                        setVoiceMenuOpen(false);
                        soundEngine.speakJapanese('おはよう ございます！');
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs truncate ${
                        preferredVoice === v.name ? 'bg-[#FFB7C5]/20 text-[#FFB7C5] font-bold' : 'hover:bg-white/10 text-white/85'
                      }`}
                    >
                      {v.name} ({v.lang})
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-amber-200 bg-amber-500/15 border border-amber-400/35 p-2.5 rounded-xl">
              Perangkatmu belum menginstal paket suara Jepang (ja-JP). Untuk suara paling natural di Windows, pakai Microsoft Edge (suara Nanami Natural) atau Chrome (Google 日本語).
            </p>
          )}
        </div>

        {/* Font Scale + BGM + Furigana/Romaji */}
        <div>
          <div className="text-xs font-semibold text-[#E2D1F9] mb-1.5">Ukuran Teks Jepang & Furigana</div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['normal', 'Normal'],
                ['large', 'Besar (Rekomendasi)'],
                ['xl', 'Ekstra Besar'],
              ] as const
            ).map(([id, lbl]) => (
              <button
                key={id}
                onClick={() => setTextScale(id)}
                className={`btn-micro py-2 rounded-xl text-xs border font-semibold ${
                  textScale === id ? 'bg-[#FFB7C5]/25 border-[#FFB7C5] text-[#FFB7C5]' : 'bg-white/5 border-white/10'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={toggleBgm}
            className={`btn-micro py-2.5 rounded-xl text-xs border font-semibold flex items-center justify-center gap-1 ${
              bgmEnabled ? 'bg-[#FFE28A]/20 border-[#FFE28A] text-[#FFE28A]' : 'bg-white/5 border-white/15'
            }`}
          >
            <Music className="w-3.5 h-3.5" /> BGM {bgmEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={toggleFurigana}
            className={`btn-micro py-2.5 rounded-xl text-xs border font-semibold ${
              showFurigana ? 'bg-[#FFB7C5]/20 border-[#FFB7C5] text-[#FFB7C5]' : 'bg-white/5 border-white/15'
            }`}
          >
            Furigana {showFurigana ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={toggleRomaji}
            className={`btn-micro py-2.5 rounded-xl text-xs border font-semibold ${
              showRomaji ? 'bg-[#A2E4F5]/20 border-[#A2E4F5] text-[#A2E4F5]' : 'bg-white/5 border-white/15'
            }`}
          >
            Romaji {showRomaji ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* Sandbox Level Switcher (for testing) alongside Recommended Exam */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-[#E2D1F9]">Level Aktif: {level}</span>
            <span className="text-[10.5px] text-white/55">Naik level disarankan via Ujian</span>
          </div>
          <div className="grid grid-cols-6 gap-1.5">
            {LEVEL_ORDER.map((lv) => (
              <button
                key={lv}
                onClick={() => setLevel(lv)}
                className={`btn-micro py-1.5 rounded-lg text-xs border font-bold ${
                  level === lv ? 'bg-[#FFB7C5]/25 border-[#FFB7C5] text-[#FFB7C5]' : 'bg-white/5 border-white/10 text-white/70'
                }`}
              >
                {lv}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold text-[#E2D1F9] mb-1.5">Sorotan Objek Dunia</div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ['always', 'Selalu'],
                ['proximity', 'Saat Dekat'],
                ['off', 'Off'],
              ] as const
            ).map(([id, lbl]) => (
              <button
                key={id}
                onClick={() => setLabelMode(id)}
                className={`btn-micro py-2 rounded-xl text-xs border ${
                  labelMode === id ? 'bg-[#E2D1F9]/25 border-[#E2D1F9] text-[#E2D1F9]' : 'bg-white/5 border-white/10'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-2 border-t border-white/10">
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="btn-micro w-full py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/20 border border-rose-400/35 text-xs text-rose-200 font-semibold"
            >
              Reset Progres & Kembali ke Layar Awal
            </button>
          ) : (
            <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-400/45 space-y-2">
              <p className="text-xs text-rose-100">Yakin hapus seluruh progres tersimpan?</p>
              <div className="flex gap-2">
                <button
                  onClick={() => resetAllProgress()}
                  className="btn-micro flex-1 py-1.5 rounded-lg bg-rose-500 text-white text-xs font-bold"
                >
                  Ya, Reset
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="btn-micro flex-1 py-1.5 rounded-lg bg-white/10 text-xs"
                >
                  Batal
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </ModalShell>
  );
}
