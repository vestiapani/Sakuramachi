import { useEffect, useRef, useState } from 'react';
import {
  Battery,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CloudRain,
  Download,
  Mail,
  MapPin,
  Menu,
  Phone,
  PhoneOff,
  Settings,
  Signal,
  Sparkles,
  Sun,
  Upload,
  Volume2,
} from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { BUILDINGS, MAP_H, MAP_W, ZONES, ZUKAN_ENTRIES, type ZoneMeta } from '../data/pixelWorldData';
import { CHAT_MESSAGES } from '../data/curriculum';
import { Tooltip } from './Tooltip';
import { soundEngine } from '../utils/audio';
import { levelToBand, type Season, type TimeOfDay, type Weather } from '../types/game';

type PhoneScreen = 'standby' | 'menu' | 'map' | 'weather' | 'chat' | 'zukan' | 'settings';

const TIME_CLOCK: Record<TimeOfDay, string> = {
  morning: '07:45',
  day: '13:20',
  blue_hour: '17:52',
  night: '21:15',
};

const SEASON_DATE: Record<Season, string> = {
  spring: '4月10日(金)',
  summer: '7月22日(水)',
  autumn: '10月18日(日)',
  winter: '12月25日(金)',
};

const MENU_ITEMS: Array<{
  id: PhoneScreen | 'srs';
  keyNum: string;
  jp: string;
  label: string;
  icon: typeof MapPin;
  tint: string;
}> = [
  { id: 'map', keyNum: '1', jp: '地図', label: 'Peta', icon: MapPin, tint: 'text-emerald-300 bg-emerald-500/20 border-emerald-300/35' },
  { id: 'weather', keyNum: '2', jp: '天気', label: 'Cuaca', icon: Sun, tint: 'text-sky-300 bg-sky-500/20 border-sky-300/35' },
  { id: 'chat', keyNum: '3', jp: '会話', label: 'Pesan', icon: Mail, tint: 'text-pink-300 bg-pink-500/20 border-pink-300/35' },
  { id: 'zukan', keyNum: '4', jp: '図鑑', label: 'Zukan', icon: Sparkles, tint: 'text-amber-300 bg-amber-500/20 border-amber-300/35' },
  { id: 'srs', keyNum: '5', jp: '単語', label: 'SRS', icon: BookOpen, tint: 'text-violet-300 bg-violet-500/20 border-violet-300/35' },
  { id: 'settings', keyNum: '6', jp: '設定', label: 'Atur', icon: Settings, tint: 'text-slate-200 bg-slate-500/20 border-slate-300/35' },
];

const KEYPAD_3X4: Array<{ num: string; kana: string; abc: string; action?: PhoneScreen | 'srs' }> = [
  { num: '1', kana: 'あ', abc: './@', action: 'map' },
  { num: '2', kana: 'か', abc: 'ABC', action: 'weather' },
  { num: '3', kana: 'さ', abc: 'DEF', action: 'chat' },
  { num: '4', kana: 'た', abc: 'GHI', action: 'zukan' },
  { num: '5', kana: 'な', abc: 'JKL', action: 'srs' },
  { num: '6', kana: 'は', abc: 'MNO', action: 'settings' },
  { num: '7', kana: 'ま', abc: 'PQRS' },
  { num: '8', kana: 'や', abc: 'TUV' },
  { num: '9', kana: 'ら', abc: 'WXYZ' },
  { num: '*', kana: '記', abc: 'A/a' },
  { num: '0', kana: 'わ', abc: 'ー', action: 'standby' },
  { num: '#', kana: 'マナ', abc: '閉' },
];

// ILLUSTRATED JAPANESE TOWN TOURIST MAP (桜町案内図) INSIDE GARAKEI LCD!
function VisualPixelMap({
  selectedZone,
  onSelectZone,
  discoveredZones,
  playerX,
  playerY,
}: {
  selectedZone: ZoneMeta;
  onSelectZone: (z: ZoneMeta) => void;
  discoveredZones: string[];
  playerX: number;
  playerY: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    const W = c.width;
    const H = c.height;
    const sx = W / MAP_W;
    const sy = H / MAP_H;

    // 1. Warm Pastel Illustrated Japanese Tourist Map Base (Mint-Sage Valley + Soft Parchment Hill)
    ctx.fillStyle = '#c5deb2';
    ctx.fillRect(0, 0, W, H);
    // North Scenic Hillside Terrace (subtle soft moss gradient)
    const hillGrad = ctx.createLinearGradient(0, 0, 0, 17 * sy);
    hillGrad.addColorStop(0, '#9fc493');
    hillGrad.addColorStop(1, '#b6d4a3');
    ctx.fillStyle = hillGrad;
    ctx.fillRect(0, 0, W, 16 * sy);
    // Contour hill cliff line
    ctx.fillStyle = '#7e9977';
    ctx.fillRect(0, 15.6 * sy, W, 2.2);

    // 2. Smooth Illustrated Sakuragawa River & Organic Bi-Lobed Koi Pond
    ctx.fillStyle = '#4ea3c7';
    ctx.fillRect(0, 20.5 * sy, 48 * sx, 5.2 * sy);
    ctx.fillStyle = '#7ecae6';
    ctx.fillRect(0, 21.6 * sy, 47 * sx, 2.0 * sy);
    // Organic bi-lobed Koi Pond
    ctx.fillStyle = '#4ea3c7';
    ctx.beginPath();
    ctx.ellipse(54.5 * sx, 24.5 * sy, 7.6 * sx, 4.6 * sy, 0, 0, Math.PI * 2);
    ctx.ellipse(60.0 * sx, 23.8 * sy, 5.2 * sx, 3.6 * sy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#337a99';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Waterfall blue ribbon pouring from north cliff into river
    ctx.fillStyle = '#9ce6f5';
    ctx.fillRect(19 * sx, 11.5 * sy, 2.4 * sx, 9.5 * sy);

    // 3. Illustrated Town Roads, Paths & JR Railway Line!
    // North-South Footpaths (warm sandy cream)
    ctx.fillStyle = '#ede3cc';
    ctx.fillRect(28.5 * sx, 13 * sy, 3.2 * sx, 27 * sy);
    ctx.fillRect(55.5 * sx, 13 * sy, 3.2 * sx, 27 * sy);
    ctx.fillRect(12 * sx, 27 * sy, 18 * sx, 2.4 * sy);
    // Main Town Avenue (clean slate road + crisp dashed white centerline)
    ctx.fillStyle = '#535d70';
    ctx.fillRect(0, 40 * sy, W, 5.8 * sy);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(0, 42.9 * sy);
    ctx.lineTo(W, 42.9 * sy);
    ctx.stroke();
    ctx.setLineDash([]);

    // JR Chuo Railway Track & Orange Train Icon at Ekimae!
    ctx.fillStyle = '#3d4452';
    ctx.fillRect(52 * sx, 5.2 * sy, 32 * sx, 3.6 * sy);
    ctx.fillStyle = '#e86830';
    ctx.fillRect(58 * sx, 5.8 * sy, 16 * sx, 2.4 * sy);
    ctx.fillStyle = '#f5d259';
    ctx.fillRect(54 * sx, 9.4 * sy, 28 * sx, 1.4 * sy);

    // Vermilion Drum Bridge Icon across River
    ctx.fillStyle = '#d94836';
    ctx.fillRect(27.8 * sx, 19.6 * sy, 4.4 * sx, 7.0 * sy);
    ctx.fillStyle = '#f0c080';
    ctx.fillRect(28.8 * sx, 20.4 * sy, 2.4 * sx, 5.4 * sy);

    // 4. Stylized Miniature Illustrated Buildings (Soft Roofs + Shadows)
    for (const b of BUILDINGS) {
      const bx = b.tx * sx;
      const by = b.ty * sy;
      const bw = b.fw * sx;
      const bh = b.fh * sy;
      ctx.fillStyle = 'rgba(28, 36, 42, 0.22)';
      ctx.fillRect(bx + 1.5, by + 1.5, bw, bh);
      ctx.fillStyle =
        b.kind === 'pagoda'
          ? '#c94132'
          : b.kind === 'apato'
            ? '#4d6c96'
            : b.kind === 'konbini'
              ? '#24946e'
              : b.kind === 'ramen'
                ? '#bd4b3a'
                : '#8f6b56';
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = '#2d2633';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(bx, by, bw, bh);
    }

    // Iconic Red Torii Gate Mini-Icon at Shrine
    const tx0 = 30 * sx;
    const ty0 = 14.5 * sy;
    ctx.fillStyle = '#d93829';
    ctx.fillRect(tx0 - 6, ty0 - 5, 12, 2);
    ctx.fillRect(tx0 - 4, ty0 - 3, 2, 6);
    ctx.fillRect(tx0 + 2, ty0 - 3, 2, 6);

    // Sakura Blossom Clusters scattered artistically
    for (const [px0, py0] of [[10, 8], [24, 10], [36, 10], [18, 35], [48, 30], [66, 20]]) {
      ctx.fillStyle = '#ffadc2';
      ctx.beginPath();
      ctx.arc(px0 * sx, py0 * sy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Crisp Japanese Mini District Labels (Readable Tourist Guide Style!)
    const miniLabels: Array<[number, number, string]> = [
      [10.5, 9.2, '展望台'],
      [30.0, 7.2, '神社'],
      [68.0, 12.8, '桜町駅'],
      [56.5, 25.0, '錦鯉池'],
      [14.5, 37.0, 'アパート'],
      [42.5, 37.0, '商店街'],
      [11.0, 26.8, '銭湯'],
    ];
    ctx.font = 'bold 8px "Noto Sans JP", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const [lx, ly, text] of miniLabels) {
      const rx0 = lx * sx;
      const ry0 = ly * sy;
      const tw = ctx.measureText(text).width + 6;
      ctx.fillStyle = 'rgba(24, 18, 34, 0.78)';
      ctx.fillRect(rx0 - tw / 2, ry0 - 5.5, tw, 11);
      ctx.fillStyle = '#fff8fa';
      ctx.fillText(text, rx0, ry0 + 0.5);
    }

    // 6. Interactive Zone Pins + Selected Golden Ring
    for (const z of ZONES) {
      const found = discoveredZones.includes(z.id);
      const isSel = selectedZone.id === z.id;
      const zx = z.centerX * sx;
      const zy = z.centerY * sy;
      if (isSel) {
        ctx.beginPath();
        ctx.arc(zx, zy, 8, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 226, 138, 0.38)';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(zx, zy, isSel ? 4.8 : 3.4, 0, Math.PI * 2);
      ctx.fillStyle = isSel ? '#FFE28A' : found ? '#FF6B94' : '#64748b';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // 7. Live Player Location Dot (Electric Cyan Beacon!)
    const px = playerX * sx;
    const py = playerY * sy;
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px, py, 3.8, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // 8. Minimal Compass Rose "N" in Top-Right Corner
    ctx.fillStyle = 'rgba(24, 18, 34, 0.75)';
    ctx.beginPath();
    ctx.arc(W - 13, 13, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFB7C5';
    ctx.font = 'bold 8px Inter, sans-serif';
    ctx.fillText('N', W - 13, 13.5);
  }, [selectedZone, discoveredZones, playerX, playerY]);

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const tx = ((e.clientX - rect.left) / rect.width) * MAP_W;
    const ty = ((e.clientY - rect.top) / rect.height) * MAP_H;
    let best = ZONES[0];
    let minD = Infinity;
    for (const z of ZONES) {
      const d = Math.hypot(tx - z.centerX, ty - z.centerY);
      if (d < minD) {
        minD = d;
        best = z;
      }
    }
    soundEngine.playUiClick();
    onSelectZone(best);
  };

  return (
    <canvas
      ref={ref}
      width={220}
      height={144}
      onClick={handleClick}
      className="w-full h-[134px] rounded-lg border-2 border-[#FFB7C5]/40 cursor-pointer shadow-md"
    />
  );
}

export function SumahoPhone({
  initialApp = 'home',
  onClose,
}: {
  initialApp?: 'home' | 'map' | 'weather' | 'chat' | 'zukan' | 'settings';
  onClose: () => void;
}) {
  const [screen, setScreen] = useState<PhoneScreen>(initialApp === 'home' ? 'standby' : initialApp);
  const [isFolded, setIsFolded] = useState(false);
  const [hasCharm, setHasCharm] = useState(true);
  const [menuCursor, setMenuCursor] = useState(0);
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [openThreadId, setOpenThreadId] = useState<string | null>(null);
  const [sentReplies, setSentReplies] = useState<Record<string, { myText: string; theirFollowUp: string; fb: string; ok: boolean }>>({});
  const [showChatHint, setShowChatHint] = useState(false);
  const [importText, setImportText] = useState('');
  const [showSaveTools, setShowSaveTools] = useState(false);
  const [showVoiceList, setShowVoiceList] = useState(false);
  const [selectedMapZone, setSelectedMapZone] = useState<ZoneMeta>(ZONES[0]);

  const gender = useGameStore((s) => s.gender);
  const playerName = useGameStore((s) => s.playerName);
  const day = useGameStore((s) => s.day);
  const energy = useGameStore((s) => s.energy);
  const yen = useGameStore((s) => s.yen);
  const xp = useGameStore((s) => s.xp);
  const playerX = useGameStore((s) => s.playerX);
  const playerY = useGameStore((s) => s.playerY);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const weather = useGameStore((s) => s.weather);
  const season = useGameStore((s) => s.season);
  const level = useGameStore((s) => s.level);
  const band = levelToBand(level);
  const showFurigana = useGameStore((s) => s.showFurigana);
  const showRomaji = useGameStore((s) => s.showRomaji);
  const preferredVoice = useGameStore((s) => s.preferredVoice);
  const hudOpacity = useGameStore((s) => s.hudCompactOpacity);
  const discoveredZones = useGameStore((s) => s.discoveredZones);
  const zukanUnlocked = useGameStore((s) => s.zukanUnlocked);
  const repliedChats = useGameStore((s) => s.repliedChats);
  const delivery = useGameStore((s) => s.delivery);

  const setTimeOfDay = useGameStore((s) => s.setTimeOfDay);
  const setWeather = useGameStore((s) => s.setWeather);
  const setSeason = useGameStore((s) => s.setSeason);
  const toggleFurigana = useGameStore((s) => s.toggleFurigana);
  const toggleRomaji = useGameStore((s) => s.toggleRomaji);
  const setPreferredVoice = useGameStore((s) => s.setPreferredVoice);
  const setHudOpacity = useGameStore((s) => s.setHudOpacity);
  const exportSaveJson = useGameStore((s) => s.exportSaveJson);
  const importSaveJson = useGameStore((s) => s.importSaveJson);
  const teleportTo = useGameStore((s) => s.teleportTo);
  const markChatReplied = useGameStore((s) => s.markChatReplied);
  const addRewards = useGameStore((s) => s.addRewards);
  const showToast = useGameStore((s) => s.showToast);
  const setModal = useGameStore((s) => s.setModal);

  const isMale = gender === 'male';
  const unreadChats = CHAT_MESSAGES.filter((c) => !repliedChats.includes(c.id)).length;
  const jpVoices = soundEngine.getJapaneseVoices();

  const flashKey = (id: string, toneIdx = 2) => {
    soundEngine.playKeypadBeep(toneIdx);
    setPressedKey(id);
    window.setTimeout(() => setPressedKey((cur) => (cur === id ? null : cur)), 140);
  };

  const navigateTo = (target: PhoneScreen | 'srs') => {
    if (target === 'srs') {
      setModal({ type: 'study_desk' });
      return;
    }
    setScreen(target);
  };

  const handleDpad = (dir: 'up' | 'down' | 'left' | 'right' | 'ok') => {
    flashKey(`dpad_${dir}`, dir === 'ok' ? 5 : 2);
    if (screen === 'standby') {
      if (dir === 'ok') setScreen('menu');
      else if (dir === 'up') setScreen('weather');
      else if (dir === 'right') setScreen('map');
      else if (dir === 'left') setScreen('chat');
      else if (dir === 'down') setScreen('zukan');
      return;
    }
    if (screen === 'menu') {
      if (dir === 'right') setMenuCursor((c) => (c + 1) % MENU_ITEMS.length);
      else if (dir === 'left') setMenuCursor((c) => (c + MENU_ITEMS.length - 1) % MENU_ITEMS.length);
      else if (dir === 'down') setMenuCursor((c) => (c + 3) % MENU_ITEMS.length);
      else if (dir === 'up') setMenuCursor((c) => (c + 3) % MENU_ITEMS.length);
      else if (dir === 'ok') navigateTo(MENU_ITEMS[menuCursor].id);
      return;
    }
    if (dir === 'ok') setScreen('menu');
  };

  // Gender-Matched Glossy Garakei Shell Themes (Dusty Rose-Pink for Female vs Metallic Cobalt-Blue for Male!)
  const shellBg = isMale
    ? 'linear-gradient(108deg, #7aa4d6 0%, #4d78ab 28%, #6c96c7 50%, #3d6291 78%, #638cbf 100%)'
    : 'linear-gradient(108deg, #f0c5cf 0%, #dfa6b5 26%, #ecbeca 48%, #d294a5 76%, #e7b5c3 100%)';
  const shellBorder = isMale ? 'border-[#2f4d73]' : 'border-[#a86a7b]';
  const hingeOuterBg = isMale
    ? 'from-[#93b9e6] via-[#547db0] to-[#325078]'
    : 'from-[#f6d2dc] via-[#d999a9] to-[#9e5f70]';
  const hingeMidBg = isMale
    ? 'from-[#a6c8f0] via-[#6691c4] to-[#3b5d8a]'
    : 'from-[#fae0e7] via-[#e2a3b3] to-[#ab6b7c]';
  const keyBg = isMale
    ? 'from-[#eef5fc] to-[#cfe0f2] hover:from-white hover:to-[#e0edf7] border-[#4b6e99]'
    : 'from-[#faf0f3] to-[#ebd2da] hover:from-white hover:to-[#f5dfe6] border-[#b57a8a]';
  const keyText = isMale ? 'text-[#1c304a]' : 'text-[#381d28]';
  const keySub = isMale ? 'text-[#3a5980]' : 'text-[#6e3a4a]';
  const dpadBg = isMale
    ? 'from-[#e6f0fa] via-[#9abce3] to-[#638ab8] border-[#3d5e8a]'
    : 'from-[#f8e6ec] via-[#e6bac6] to-[#c78a9b] border-[#a86a7b]';

  const shellShadow =
    '0 22px 54px rgba(8, 4, 14, 0.72), inset 0 1.5px 1px rgba(255, 255, 255, 0.65), inset 0 -2px 3px rgba(20, 28, 48, 0.42)';

  const selZoneFound = discoveredZones.includes(selectedMapZone.id);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-4 bg-[#0b0712]/50"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-garakei-open relative w-[252px] sm:w-[272px] flex flex-col items-center select-none max-h-[96vh]"
      >
        {/* Top Utility Bar */}
        <div className="mb-1.5 flex items-center gap-1.5">
          <button
            onClick={() => {
              soundEngine.playUiClick();
              setIsFolded((v) => !v);
            }}
            className="btn-micro rpg-pill px-2.5 py-1 rounded-full text-[10.5px] font-semibold text-[#FFB7C5]"
          >
            {isFolded ? 'Buka Lipatan' : 'Tutup Lipatan'}
          </button>
          <button
            onClick={() => {
              soundEngine.playUiClick();
              setHasCharm((v) => !v);
            }}
            className="btn-micro rpg-pill px-2.5 py-1 rounded-full text-[10.5px] font-medium text-[#A2E4F5]"
          >
            {hasCharm ? 'Lepas Charm' : 'Pasang Charm'}
          </button>
        </div>

        {/* MOBILE-VISIBLE DETACHABLE CHARM STRAP (Distinct per Gender: Silver Star/Wave for Male, Sakura/Clover for Female!) */}
        {hasCharm && (
          <div className="flex flex-col items-center absolute -left-6 sm:-left-8 top-[258px] pointer-events-none z-20">
            <div className="w-5 h-1.5 rounded-full bg-[#24202b] border border-white/35 ml-4" />
            <div className="flex flex-col items-center -mt-0.5">
              {[0, 1, 2, 3].map((link) => (
                <div
                  key={link}
                  className="w-1.5 h-2 rounded-full border border-[#d6dee8] bg-white/20 -mt-0.5 shadow-sm"
                />
              ))}
              {isMale ? (
                /* Cool Metallic Cobalt Star & Silver Compass Bead Charm for Male! */
                <div className="mt-0.5 w-7 h-7 rounded-lg rotate-45 bg-gradient-to-br from-[#a2e4f5] via-[#4a80bd] to-[#1e3a5f] border-2 border-white/75 shadow-lg flex items-center justify-center">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#e6f7ff] border border-[#2c5282]" />
                </div>
              ) : (
                /* Cute Pastel Sakura / Clover Bead Charm for Female! */
                <div className="mt-0.5 relative w-7 h-7 flex items-center justify-center">
                  <div className="absolute top-0 left-2 w-3 h-3 rounded-full bg-gradient-to-br from-[#c4f2e8] to-[#74bda8] border border-white/65 shadow" />
                  <div className="absolute bottom-0 left-2 w-3 h-3 rounded-full bg-gradient-to-br from-[#ffd6e3] to-[#e08aa3] border border-white/65 shadow" />
                  <div className="absolute left-0 top-2 w-3 h-3 rounded-full bg-gradient-to-br from-[#ffd6e3] to-[#e08aa3] border border-white/65 shadow" />
                  <div className="absolute right-0 top-2 w-3 h-3 rounded-full bg-gradient-to-br from-[#c4f2e8] to-[#74bda8] border border-white/65 shadow" />
                  <div className="relative z-10 w-2 h-2 rounded-full bg-[#fff3b8] border border-white" />
                </div>
              )}
            </div>
          </div>
        )}

        {/* CLOSED CLAMSHELL BACK SHELL VIEW */}
        {isFolded ? (
          <div
            onClick={() => {
              soundEngine.playChime(640, 0.18);
              setIsFolded(false);
            }}
            className={`w-full h-[350px] rounded-[22px] p-3 cursor-pointer flex flex-col justify-between relative overflow-hidden border ${shellBorder}`}
            style={{ background: shellBg, boxShadow: shellShadow }}
          >
            <div className="w-full flex items-center gap-[3px] -mt-3 -mx-3 px-0 mb-2">
              <div className={`w-9 h-6 rounded-tl-[20px] bg-gradient-to-b ${hingeOuterBg} border-b border-r ${shellBorder}`} />
              <div className={`flex-1 h-6 bg-gradient-to-b ${hingeMidBg} border-b ${shellBorder}`} />
              <div className={`w-9 h-6 rounded-tr-[20px] bg-gradient-to-b ${hingeOuterBg} border-b border-l ${shellBorder}`} />
            </div>

            <div className="relative flex-1 flex items-center justify-center">
              {/* Gender-Distinct Japanese Back-Shell Stickers! */}
              {isMale ? (
                <>
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#162336] border border-[#a2e4f5]/70 text-[9px] font-jp text-[#A2E4F5] shadow">
                    蒼 · BLUE-07
                  </div>
                  <div className="absolute top-12 right-5 px-1.5 py-0.5 rounded bg-[#162336]/90 border border-[#a2e4f5]/60 text-[9px] font-jp font-bold text-[#e6f4ff] rotate-3 shadow-sm">
                    疾風迅雷
                  </div>
                  <div className="absolute bottom-14 left-5 px-1.5 py-0.5 rounded bg-[#e8f2fc]/90 border border-[#3a5c85] text-[8.5px] font-jp font-bold text-[#1e3554] -rotate-6 shadow-sm">
                    桜町高校
                  </div>
                </>
              ) : (
                <>
                  <div className="absolute top-3 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#241926] border border-white/60 text-[9px] font-jp text-[#FFB7C5] shadow">
                    桜町 · 07
                  </div>
                  <div className="absolute top-12 right-5 px-1.5 py-0.5 rounded bg-[#f7eef2]/90 border border-[#734a58] text-[9px] font-jp font-bold text-[#2b1e29] rotate-3 shadow-sm">
                    青春日和
                  </div>
                  <div className="absolute bottom-14 left-5 px-1.5 py-0.5 rounded bg-[#f7eef2]/90 border border-[#734a58] text-[8.5px] font-jp text-[#2b1e29] -rotate-6 shadow-sm">
                    さくら
                  </div>
                </>
              )}
              <Sparkles className="absolute top-14 left-7 w-4 h-4 text-[#fff5f8] drop-shadow" />
              <Sparkles className="absolute bottom-20 right-7 w-3.5 h-3.5 text-[#fff5f8] drop-shadow" />

              {/* Vertical External Sub-LCD Strip */}
              <div className="w-9 h-36 rounded-md bg-[#1c222e] border border-white/35 shadow-inner flex flex-col items-center justify-between py-3 text-[#f0f5fa]">
                <Signal className={`w-3 h-3 ${isMale ? 'text-[#A2E4F5]' : 'text-[#FFB7C5]'}`} />
                <div className="font-mono text-sm font-bold tracking-widest [writing-mode:vertical-rl]">
                  {TIME_CLOCK[timeOfDay]}
                </div>
                <Battery className="w-3 h-3 text-[#A2E4F5]" />
              </div>
            </div>

            <div className={`text-center text-[10px] font-semibold tracking-wider pb-1 ${isMale ? 'text-[#eef6ff]' : 'text-[#5c3040]'}`}>
              Ketuk untuk membuka lipatan
            </div>
          </div>
        ) : (
          /* OPEN GARAKEI CLAMSHELL — ONE UNIFIED WIDTH & VERTICAL CENTERLINE */
          <div className="w-full flex flex-col items-center">
            {/* 1. UPPER SHELL */}
            <div
              className={`w-full rounded-t-[22px] rounded-b-[10px] px-[11px] pt-2 pb-2 border ${shellBorder}`}
              style={{ background: shellBg, boxShadow: shellShadow }}
            >
              <div className="relative flex items-center justify-center pb-1.5">
                <div className="w-10 h-[4px] rounded-full bg-[#242029] shadow-inner border border-white/25" />
                <div className="absolute right-3 w-2 h-2 rounded-full bg-[#201f29] border border-white/40 flex items-center justify-center">
                  <div className="w-1 h-1 rounded-full bg-[#6680b8]" />
                </div>
              </div>

              <div className="w-full rounded-[8px] p-[5px] bg-[#1e1a24] border border-black/35 shadow-inner">
                <div
                  key={screen}
                  className="animate-lcd-wipe w-full h-[228px] sm:h-[248px] rounded-[4px] overflow-hidden flex flex-col bg-[#1b1526] text-[#F8F6FA]"
                >
                  {/* Top LCD Status Bar */}
                  <div className="flex items-center justify-between px-2 py-0.5 bg-[#2a2038]/95 border-b border-white/10 text-[9.5px] font-jp shrink-0">
                    <div className="flex items-center gap-1 text-[#A2E4F5]">
                      <Signal className="w-2.5 h-2.5" />
                      <span>桜ネット</span>
                    </div>
                    <span className="font-bold text-[#FFE8A3]">{TIME_CLOCK[timeOfDay]}</span>
                    <div className="flex items-center gap-0.5 text-[#FFB7C5]">
                      <Battery className="w-3 h-3" />
                      <span>{energy}%</span>
                    </div>
                  </div>

                  {/* STANDBY SCREEN */}
                  {screen === 'standby' && (
                    <div
                      className="flex-1 flex flex-col justify-between p-2.5 relative overflow-hidden"
                      style={{
                        background: isMale
                          ? timeOfDay === 'blue_hour' || timeOfDay === 'night'
                            ? 'linear-gradient(175deg, #162447 0%, #243e6b 55%, #4a78a8 100%)'
                            : 'linear-gradient(175deg, #eaf5ff 0%, #c4e1fa 48%, #88bce8 100%)'
                          : timeOfDay === 'blue_hour' || timeOfDay === 'night'
                            ? 'linear-gradient(175deg, #2b2c5e 0%, #5e4473 52%, #e69aa8 100%)'
                            : 'linear-gradient(175deg, #fff4f7 0%, #ffdbe6 46%, #f5b3c6 100%)',
                      }}
                    >
                      <div className="relative z-10 text-center mt-1.5">
                        <div
                          className={`text-[10.5px] font-jp font-bold tracking-wider ${
                            timeOfDay === 'blue_hour' || timeOfDay === 'night'
                              ? 'text-white/90'
                              : isMale
                                ? 'text-[#25446b]'
                                : 'text-[#8c4a60]'
                          }`}
                        >
                          {SEASON_DATE[season]} · Hari {day}
                        </div>
                        <div
                          className={`text-4xl font-bold font-mono tracking-tight mt-0.5 ${
                            timeOfDay === 'blue_hour' || timeOfDay === 'night'
                              ? 'text-white'
                              : isMale
                                ? 'text-[#18304d]'
                                : 'text-[#522b3a]'
                          }`}
                        >
                          {TIME_CLOCK[timeOfDay]}
                        </div>
                        <div
                          className={`mt-1 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${
                            timeOfDay === 'blue_hour' || timeOfDay === 'night'
                              ? 'bg-black/35 text-[#FFE8A3]'
                              : 'bg-white/70 text-[#2b2030]'
                          }`}
                        >
                          <span>{playerName}</span>
                          <span>·</span>
                          <span>¥{yen.toLocaleString()}</span>
                          <span>·</span>
                          <span>{level}</span>
                        </div>
                      </div>

                      {unreadChats > 0 && (
                        <button
                          onClick={() => navigateTo('chat')}
                          className="relative z-10 mx-auto px-3 py-1.5 rounded-full bg-[#241a30] hover:bg-[#342645] border border-[#FFB7C5] text-[10.5px] font-jp font-bold text-white flex items-center gap-1.5 shadow-lg"
                        >
                          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                          <Mail className="w-3 h-3 text-[#FFB7C5]" />
                          <span>{unreadChats} Pesan Baru</span>
                        </button>
                      )}

                      <div className="relative z-10 grid grid-cols-3 gap-1 pt-1 border-t border-black/15 text-[9.5px] font-jp text-center">
                        <button onClick={() => navigateTo('menu')} className="py-0.5 rounded bg-[#261c2e]/85 text-[#FFB7C5] font-bold">
                          メニュー
                        </button>
                        <button onClick={() => navigateTo('map')} className="py-0.5 rounded bg-[#261c2e]/85 text-white font-bold">
                          地図
                        </button>
                        <button onClick={() => setModal({ type: 'dictionary' })} className="py-0.5 rounded bg-[#261c2e]/85 text-[#A2E4F5] font-bold">
                          辞書
                        </button>
                      </div>
                    </div>
                  )}

                  {/* MENU GRID */}
                  {screen === 'menu' && (
                    <div className="flex-1 flex flex-col justify-between p-2">
                      <div className="flex items-center justify-between text-[10px] font-jp text-[#FFB7C5] pb-1 border-b border-white/10">
                        <span>メインメニュー</span>
                        <span className="text-white/60">{discoveredZones.length}/8 Zona</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 my-1">
                        {MENU_ITEMS.map((item, idx) => {
                          const Icon = item.icon;
                          const selected = idx === menuCursor;
                          return (
                            <button
                              key={item.id}
                              onClick={() => {
                                setMenuCursor(idx);
                                flashKey(`m_${item.id}`, idx);
                                navigateTo(item.id);
                              }}
                              className={`relative p-1.5 rounded-lg border flex flex-col items-center gap-0.5 transition-all ${item.tint} ${
                                selected ? 'ring-2 ring-white scale-[1.03]' : ''
                              }`}
                            >
                              <span className="absolute top-0.5 left-1 text-[8px] opacity-65 font-mono">{item.keyNum}</span>
                              {item.id === 'chat' && unreadChats > 0 && (
                                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-500 text-white text-[8px] font-bold flex items-center justify-center">
                                  {unreadChats}
                                </span>
                              )}
                              <Icon className="w-4 h-4 mt-1" />
                              <span className="font-jp text-[10px] font-bold leading-none">{item.jp}</span>
                              <span className="text-[8.5px] text-white/80 leading-none">{item.label}</span>
                            </button>
                          );
                        })}
                      </div>
                      <div className="flex items-center justify-between text-[9px] font-jp text-white/65 pt-1 border-t border-white/10">
                        <span>▲▼◀▶ Pilih</span>
                        <span className="text-[#FFB7C5]">OK Buka</span>
                        <span>クリア Kembali</span>
                      </div>
                    </div>
                  )}

                  {/* SUB-APPS */}
                  {screen !== 'standby' && screen !== 'menu' && (
                    <div className="flex-1 flex flex-col min-h-0">
                      <div className="flex items-center justify-between px-2 py-1 bg-[#251c36] border-b border-white/10 text-[10px] font-jp shrink-0">
                        <button onClick={() => setScreen('menu')} className="flex items-center text-[#FFB7C5]">
                          <ChevronLeft className="w-3 h-3" /> 戻る
                        </button>
                        <span className="font-bold">
                          {screen === 'map' && '桜町マップ'}
                          {screen === 'weather' && '天気・四季'}
                          {screen === 'chat' && 'メール'}
                          {screen === 'zukan' && '桜町図鑑'}
                          {screen === 'settings' && '端末設定'}
                        </span>
                        <span className="text-white/45">H{day}</span>
                      </div>

                      <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
                        {/* LITERAL VISUAL PIXEL TOWN MAP APP! */}
                        {screen === 'map' && (
                          <div className="space-y-1.5">
                            <VisualPixelMap
                              selectedZone={selectedMapZone}
                              onSelectZone={setSelectedMapZone}
                              discoveredZones={discoveredZones}
                              playerX={playerX}
                              playerY={playerY}
                            />
                            <div className="p-2 rounded-lg bg-white/10 border border-white/15 flex items-center justify-between gap-2">
                              <div className="min-w-0">
                                <div className="font-jp text-[10.5px] font-bold text-[#FFE28A] truncate">
                                  {band === 'KANA' ? selectedMapZone.kana : selectedMapZone.nameJp}
                                </div>
                                <div className="text-[9px] text-white/70 truncate">{selectedMapZone.nameId}</div>
                              </div>
                              <button
                                disabled={!selZoneFound}
                                onClick={() => {
                                  if (!selZoneFound) return;
                                  soundEngine.playChime(620, 0.22);
                                  teleportTo(selectedMapZone.spawnX, selectedMapZone.spawnY, selectedMapZone.id, 'town', true, true);
                                  onClose();
                                }}
                                className={`shrink-0 px-2.5 py-1.5 rounded-lg text-[9.5px] font-bold ${
                                  selZoneFound
                                    ? 'bg-[#FFB7C5] text-[#16111E]'
                                    : 'bg-white/10 text-white/40 cursor-not-allowed'
                                }`}
                              >
                                {selZoneFound ? 'Ke Sini' : 'Terkunci'}
                              </button>
                            </div>
                            {delivery?.active && (
                              <div className="text-[9px] text-amber-200 text-center">
                                Catatan: Fast Travel membatalkan misi kurir aktif!
                              </div>
                            )}
                          </div>
                        )}

                        {screen === 'weather' && (
                          <div className="space-y-2">
                            <div className="grid grid-cols-2 gap-1">
                              {(
                                [
                                  ['morning', '朝 Pagi'],
                                  ['day', '昼 Siang'],
                                  ['blue_hour', '夕方 Dusk'],
                                  ['night', '夜 Malam'],
                                ] as [TimeOfDay, string][]
                              ).map(([id, lbl]) => (
                                <button
                                  key={id}
                                  onClick={() => {
                                    soundEngine.playUiClick();
                                    setTimeOfDay(id);
                                  }}
                                  className={`py-1 rounded text-[10px] font-jp border ${
                                    timeOfDay === id ? 'bg-[#FFB7C5]/25 border-[#FFB7C5] text-[#FFB7C5]' : 'bg-white/5 border-white/10'
                                  }`}
                                >
                                  {lbl}
                                </button>
                              ))}
                            </div>
                            <div className="grid grid-cols-2 gap-1">
                              {(
                                [
                                  ['clear', '晴 Cerah'],
                                  ['cloudy', '曇 Berawan'],
                                  ['rain', '雨 Hujan'],
                                  ['snow', '雪 Salju'],
                                ] as [Weather, string][]
                              ).map(([id, lbl]) => (
                                <button
                                  key={id}
                                  onClick={() => {
                                    soundEngine.playUiClick();
                                    setWeather(id);
                                  }}
                                  className={`py-1 rounded text-[10px] font-jp border ${
                                    weather === id ? 'bg-[#A2E4F5]/25 border-[#A2E4F5] text-[#A2E4F5]' : 'bg-white/5 border-white/10'
                                  }`}
                                >
                                  {lbl}
                                </button>
                              ))}
                            </div>
                            <div className="grid grid-cols-2 gap-1">
                              {(
                                [
                                  ['spring', '春 Semi'],
                                  ['summer', '夏 Panas'],
                                  ['autumn', '秋 Gugur'],
                                  ['winter', '冬 Dingin'],
                                ] as [Season, string][]
                              ).map(([id, lbl]) => (
                                <button
                                  key={id}
                                  onClick={() => {
                                    soundEngine.playUiClick();
                                    setSeason(id);
                                  }}
                                  className={`py-1 rounded text-[10px] font-jp border ${
                                    season === id ? 'bg-[#E2D1F9]/25 border-[#E2D1F9] text-[#E2D1F9]' : 'bg-white/5 border-white/10'
                                  }`}
                                >
                                  {lbl}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {screen === 'chat' && (
                          openThreadId ? (() => {
                            const th = CHAT_MESSAGES.find((c) => c.id === openThreadId) ?? CHAT_MESSAGES[0];
                            const sent = sentReplies[th.id];
                            const alreadyReplied = repliedChats.includes(th.id);
                            return (
                              <div className="flex flex-col h-full space-y-1.5">
                                <div className="flex items-center justify-between pb-1 border-b border-white/10">
                                  <button
                                    onClick={() => {
                                      setOpenThreadId(null);
                                      setShowChatHint(false);
                                    }}
                                    className="text-[9.5px] font-jp text-[#FFB7C5] flex items-center"
                                  >
                                    <ChevronLeft className="w-3 h-3" /> 受信箱
                                  </button>
                                  <span className="font-jp text-[10px] font-bold text-white truncate max-w-[110px]">
                                    {th.senderName}
                                  </span>
                                  <button
                                    onClick={() => soundEngine.speakJapanese(th.latestByBand[band])}
                                    aria-label="Dengar pesan"
                                    className="p-1 rounded bg-white/10 text-[#A2E4F5]"
                                  >
                                    <Volume2 className="w-3 h-3" />
                                  </button>
                                </div>

                                {/* Authentic Japanese Mobile Bubble Conversation */}
                                <div className="space-y-1.5 flex-1">
                                  {th.history.map((h, i) => (
                                    <div key={i} className="flex items-end gap-1">
                                      <div
                                        className="w-4 h-4 rounded-full text-[8px] font-jp font-bold text-white flex items-center justify-center shrink-0"
                                        style={{ backgroundColor: th.avatarBg }}
                                      >
                                        {th.senderShort}
                                      </div>
                                      <div className="px-2 py-1 rounded-xl rounded-bl-sm bg-[#2c253d] text-[10px] font-jp text-white/90 max-w-[82%] leading-snug">
                                        {h.textByBand[band]}
                                      </div>
                                    </div>
                                  ))}

                                  <div className="flex items-end gap-1">
                                    <div
                                      className="w-4 h-4 rounded-full text-[8px] font-jp font-bold text-white flex items-center justify-center shrink-0"
                                      style={{ backgroundColor: th.avatarBg }}
                                    >
                                      {th.senderShort}
                                    </div>
                                    <div className="px-2 py-1.5 rounded-xl rounded-bl-sm bg-[#352b4a] border border-white/15 text-[10.5px] font-jp text-white max-w-[84%] leading-snug">
                                      {th.latestByBand[band]}
                                    </div>
                                  </div>

                                  {sent && (
                                    <>
                                      <div className="flex justify-end">
                                        <div className="px-2 py-1.5 rounded-xl rounded-br-sm bg-[#FFB7C5] text-[#1c1426] font-jp text-[10px] font-bold max-w-[84%] leading-snug">
                                          {sent.myText}
                                        </div>
                                      </div>
                                      <div className="flex items-end gap-1">
                                        <div
                                          className="w-4 h-4 rounded-full text-[8px] font-jp font-bold text-white flex items-center justify-center shrink-0"
                                          style={{ backgroundColor: th.avatarBg }}
                                        >
                                          {th.senderShort}
                                        </div>
                                        <div className="px-2 py-1.5 rounded-xl rounded-bl-sm bg-[#352b4a] text-[10px] font-jp text-[#FFE8A3] max-w-[84%] leading-snug">
                                          {sent.theirFollowUp}
                                        </div>
                                      </div>
                                      <div className={`px-2 py-1 rounded text-[9px] ${sent.ok ? 'bg-emerald-500/20 text-emerald-200' : 'bg-rose-500/20 text-rose-200'}`}>
                                        {sent.fb}
                                      </div>
                                    </>
                                  )}
                                </div>

                                {!alreadyReplied && !sent ? (
                                  <div className="pt-1 border-t border-white/10 space-y-1">
                                    <div className="flex items-center justify-between text-[9px]">
                                      <span className="text-white/60">Pilih Balasan:</span>
                                      <button
                                        onClick={() => setShowChatHint((v) => !v)}
                                        className="text-[#A2E4F5] underline"
                                      >
                                        {showChatHint ? 'Tutup Hint' : 'Hint Arti'}
                                      </button>
                                    </div>
                                    {showChatHint && (
                                      <div className="text-[9px] text-[#FFE28A] bg-black/30 px-2 py-1 rounded">
                                        {th.hintId}
                                      </div>
                                    )}
                                    {th.replies.map((r, i) => (
                                      <button
                                        key={i}
                                        onClick={() => {
                                          markChatReplied(th.id);
                                          addRewards(0, r.xp);
                                          setSentReplies((prev) => ({
                                            ...prev,
                                            [th.id]: {
                                              myText: r.labelByBand[band],
                                              theirFollowUp: r.theirFollowUpByBand[band],
                                              fb: `${r.fb} (+${r.xp} XP)`,
                                              ok: r.optimal,
                                            },
                                          }));
                                          soundEngine.playChime(r.optimal ? 720 : 380, 0.22);
                                        }}
                                        className="w-full text-left px-2 py-1.5 rounded-lg bg-[#FFB7C5]/15 hover:bg-[#FFB7C5]/25 border border-[#FFB7C5]/35 font-jp text-[10px] text-white"
                                      >
                                        {r.labelByBand[band]}
                                      </button>
                                    ))}
                                  </div>
                                ) : (
                                  !sent && (
                                    <div className="text-[9.5px] text-[#A2E4F5] text-center pt-1 border-t border-white/10">
                                      Pesan sudah dibalas ✓
                                    </div>
                                  )
                                )}
                              </div>
                            );
                          })() : (
                            /* Clean Garakei Mail Inbox List (受信メール) */
                            <div className="space-y-1">
                              {CHAT_MESSAGES.map((m) => {
                                const unread = !repliedChats.includes(m.id);
                                return (
                                  <button
                                    key={m.id}
                                    onClick={() => {
                                      soundEngine.playUiClick();
                                      setOpenThreadId(m.id);
                                      setShowChatHint(false);
                                    }}
                                    className="w-full p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center gap-2 text-left"
                                  >
                                    <div
                                      className="w-7 h-7 rounded-full font-jp text-xs font-bold text-white flex items-center justify-center shrink-0 relative"
                                      style={{ backgroundColor: m.avatarBg }}
                                    >
                                      {m.senderShort}
                                      {unread && (
                                        <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-rose-500 border border-[#1b1526]" />
                                      )}
                                    </div>
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center justify-between gap-1">
                                        <span className="font-jp text-[10.5px] font-bold text-white truncate">
                                          {m.senderName}
                                        </span>
                                        <span className="text-[8.5px] font-mono text-white/50 shrink-0">{m.time}</span>
                                      </div>
                                      <div className="font-jp text-[9.5px] text-white/70 truncate mt-0.5">
                                        {m.latestByBand[band]}
                                      </div>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          )
                        )}

                        {screen === 'zukan' && (
                          <div className="space-y-1.5">
                            <div className="text-[9.5px] text-[#A2E4F5]">
                              Terkumpul: {zukanUnlocked.length}/{ZUKAN_ENTRIES.length}
                            </div>
                            {ZUKAN_ENTRIES.map((z) => {
                              const unlocked = zukanUnlocked.includes(z.id);
                              return (
                                <div
                                  key={z.id}
                                  onClick={() => unlocked && soundEngine.speakJapanese(z.kana)}
                                  className={`p-1.5 rounded border cursor-pointer ${
                                    unlocked ? 'bg-[#FFB7C5]/15 border-[#FFB7C5]/35' : 'bg-white/5 border-white/10 opacity-55'
                                  }`}
                                >
                                  <div className="flex justify-between gap-1 text-[10px]">
                                    <span className="font-jp font-bold text-[#FFB7C5]">
                                      {unlocked ? (band === 'KANA' ? z.kana : z.titleJp) : '???'}
                                    </span>
                                    <span className="text-[#A2E4F5] truncate">{z.meaningId}</span>
                                  </div>
                                  {unlocked && <p className="text-[9px] text-white/75 mt-0.5">{z.factId}</p>}
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {screen === 'settings' && (
                          <div className="space-y-2">
                            <button
                              onClick={() => {
                                soundEngine.playUiClick();
                                setModal({ type: 'exam' });
                              }}
                              className="w-full py-1.5 rounded bg-[#FFB7C5]/20 border border-[#FFB7C5]/50 text-[#FFB7C5] text-[10px] font-bold"
                            >
                              Level: {level} · Ambil Ujian Naik Level
                            </button>

                            <div className="grid grid-cols-2 gap-1">
                              <button
                                onClick={toggleFurigana}
                                className={`py-1.5 rounded text-[9.5px] border ${
                                  showFurigana ? 'bg-[#FFB7C5]/20 border-[#FFB7C5] text-[#FFB7C5]' : 'bg-white/5 border-white/10'
                                }`}
                              >
                                Furigana: {showFurigana ? 'ON' : 'OFF'}
                              </button>
                              <button
                                onClick={toggleRomaji}
                                className={`py-1.5 rounded text-[9.5px] border ${
                                  showRomaji ? 'bg-[#A2E4F5]/20 border-[#A2E4F5] text-[#A2E4F5]' : 'bg-white/5 border-white/10'
                                }`}
                              >
                                Romaji: {showRomaji ? 'ON' : 'OFF'}
                              </button>
                            </div>

                            {/* Custom In-Game Japanese Voice Picker (Zero native browser dropdown!) */}
                            <div className="space-y-1">
                              <button
                                onClick={() => setShowVoiceList((v) => !v)}
                                className="w-full py-1.5 px-2 rounded bg-white/10 border border-white/15 text-[9.5px] text-[#A2E4F5] flex items-center justify-between"
                              >
                                <span className="truncate flex items-center gap-1">
                                  <Volume2 className="w-3 h-3 shrink-0" />
                                  {preferredVoice ? preferredVoice.slice(0, 18) : 'Suara: Otomatis (Neural)'}
                                </span>
                                <ChevronDown className="w-3 h-3 shrink-0" />
                              </button>
                              {showVoiceList && (
                                <div className="max-h-24 overflow-y-auto rounded bg-[#140f1c] border border-white/15 p-1 space-y-1">
                                  <button
                                    onClick={() => {
                                      setPreferredVoice('');
                                      setShowVoiceList(false);
                                      soundEngine.speakJapanese('こんにちは！');
                                    }}
                                    className={`w-full text-left px-2 py-1 rounded text-[9.5px] ${
                                      !preferredVoice ? 'bg-[#A2E4F5]/25 text-[#A2E4F5]' : 'hover:bg-white/10'
                                    }`}
                                  >
                                    Otomatis (Terbaik)
                                  </button>
                                  {jpVoices.map((v) => (
                                    <button
                                      key={v.name}
                                      onClick={() => {
                                        setPreferredVoice(v.name);
                                        setShowVoiceList(false);
                                        soundEngine.speakJapanese('おはようございます！');
                                      }}
                                      className={`w-full text-left px-2 py-1 rounded text-[9.5px] truncate ${
                                        preferredVoice === v.name ? 'bg-[#FFB7C5]/25 text-[#FFB7C5]' : 'hover:bg-white/10'
                                      }`}
                                    >
                                      {v.name}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div>
                              <div className="flex justify-between text-[9.5px] text-[#E2D1F9]">
                                <span>Opasitas HUD</span>
                                <span>{Math.round(hudOpacity * 100)}%</span>
                              </div>
                              <input
                                type="range"
                                min={0.55}
                                max={1}
                                step={0.05}
                                value={hudOpacity}
                                onChange={(e) => setHudOpacity(parseFloat(e.target.value))}
                                className="w-full accent-[#FFB7C5]"
                              />
                            </div>

                            <button
                              onClick={() => setShowSaveTools((v) => !v)}
                              className="w-full py-1 rounded bg-white/10 text-[9.5px] text-[#A2E4F5]"
                            >
                              {showSaveTools ? 'Tutup Save JSON' : 'Ekspor / Impor Save JSON'}
                            </button>
                            {showSaveTools && (
                              <div className="space-y-1 p-1.5 rounded bg-black/30">
                                <button
                                  onClick={() => {
                                    const data = exportSaveJson();
                                    navigator.clipboard?.writeText(data).catch(() => {});
                                    setImportText(data);
                                    showToast('JSON save disalin!');
                                  }}
                                  className="w-full flex items-center justify-center gap-1 py-1 rounded bg-[#A2E4F5]/20 text-[#A2E4F5] text-[9.5px]"
                                >
                                  <Download className="w-3 h-3" /> Salin Save
                                </button>
                                <textarea
                                  rows={2}
                                  value={importText}
                                  onChange={(e) => setImportText(e.target.value)}
                                  className="w-full p-1 rounded bg-[#140f1c] border border-white/15 text-[9px] font-mono"
                                />
                                <button
                                  onClick={() => showToast(importSaveJson(importText) ? 'Save dimuat!' : 'JSON tidak valid.')}
                                  className="w-full flex items-center justify-center gap-1 py-1 rounded bg-[#FFB7C5]/20 text-[#FFB7C5] text-[9.5px]"
                                >
                                  <Upload className="w-3 h-3" /> Muat Save
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 2. THREE-SEGMENT METALLIC BARREL HINGE */}
            <div className="w-full flex items-center gap-[3px] px-[2px] -my-[2px] z-10">
              <div className={`w-9 h-5 rounded-l-[8px] bg-gradient-to-b ${hingeOuterBg} border ${shellBorder} shadow-sm`} />
              <div className={`flex-1 h-5 rounded-[4px] bg-gradient-to-b ${hingeMidBg} border ${shellBorder} shadow-inner flex items-center justify-center`}>
                <div className="w-24 h-[2px] rounded-full bg-white/55" />
              </div>
              <div className={`w-9 h-5 rounded-r-[8px] bg-gradient-to-b ${hingeOuterBg} border ${shellBorder} shadow-sm`} />
            </div>

            {/* 3. LOWER SHELL */}
            <div
              className={`w-full rounded-t-[10px] rounded-b-[22px] px-[14px] pt-1.5 pb-2.5 border ${shellBorder}`}
              style={{ background: shellBg, boxShadow: shellShadow }}
            >
              <div className={`text-center text-[9px] font-bold tracking-[0.22em] mb-1.5 ${isMale ? 'text-[#e3f0ff]/85' : 'text-[#6e3a4a]/80'}`}>
                sakura·mo
              </div>

              {/* CIRCULAR NAVIGATION PAD + 4 FUNCTION KEYS */}
              <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 mb-1.5">
                <div className="flex flex-col items-center gap-1.5">
                  <Tooltip label="Menu Aplikasi">
                    <button
                      onClick={() => {
                        flashKey('fn_menu', 0);
                        setScreen('menu');
                      }}
                      className={`w-12 h-6 rounded-full bg-gradient-to-b ${keyBg} text-[8.5px] font-jp font-bold ${keyText} shadow-sm flex items-center justify-center gap-0.5 border ${
                        pressedKey === 'fn_menu' ? 'scale-90' : ''
                      }`}
                    >
                      <Menu className="w-2.5 h-2.5" /> メニュー
                    </button>
                  </Tooltip>
                  <Tooltip label="Pesan (Chat)">
                    <button
                      onClick={() => {
                        flashKey('fn_mail', 1);
                        setScreen('chat');
                      }}
                      className={`relative w-12 h-6 rounded-full bg-gradient-to-b ${keyBg} text-[8.5px] font-jp font-bold ${keyText} shadow-sm flex items-center justify-center gap-0.5 border ${
                        pressedKey === 'fn_mail' ? 'scale-90' : ''
                      }`}
                    >
                      <Mail className="w-2.5 h-2.5" /> メール
                      {unreadChats > 0 && (
                        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-rose-500 text-white text-[8px] font-bold flex items-center justify-center">
                          {unreadChats}
                        </span>
                      )}
                    </button>
                  </Tooltip>
                </div>

                <div
                  className={`relative w-[70px] h-[70px] rounded-full bg-gradient-to-b ${dpadBg} border-2 shadow-[inset_0_1px_2px_rgba(255,255,255,0.8),0_2px_6px_rgba(20,25,45,0.3)] flex items-center justify-center`}
                >
                  <button onClick={() => handleDpad('up')} aria-label="Atas" className={`absolute top-0.5 left-1/2 -translate-x-1/2 p-0.5 ${keyText} active:scale-90`}>
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDpad('down')} aria-label="Bawah" className={`absolute bottom-0.5 left-1/2 -translate-x-1/2 p-0.5 ${keyText} active:scale-90`}>
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDpad('left')} aria-label="Kiri" className={`absolute left-0.5 top-1/2 -translate-y-1/2 p-0.5 ${keyText} active:scale-90`}>
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDpad('right')} aria-label="Kanan" className={`absolute right-0.5 top-1/2 -translate-y-1/2 p-0.5 ${keyText} active:scale-90`}>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDpad('ok')}
                    aria-label="OK"
                    className={`w-7 h-7 rounded-full bg-gradient-to-b ${keyBg} border text-[8.5px] font-bold ${keyText} shadow-sm flex items-center justify-center ${
                      pressedKey === 'dpad_ok' ? 'scale-90' : ''
                    }`}
                  >
                    OK
                  </button>
                </div>

                <div className="flex flex-col items-center gap-1.5">
                  <Tooltip label="Zukan Landmark">
                    <button
                      onClick={() => {
                        flashKey('fn_zukan', 3);
                        setScreen('zukan');
                      }}
                      className={`w-12 h-6 rounded-full bg-gradient-to-b ${keyBg} text-[8.5px] font-jp font-bold ${keyText} shadow-sm flex items-center justify-center gap-0.5 border ${
                        pressedKey === 'fn_zukan' ? 'scale-90' : ''
                      }`}
                    >
                      <Sparkles className="w-2.5 h-2.5" /> 図鑑
                    </button>
                  </Tooltip>
                  <Tooltip label="Kamus & Kursus Kana">
                    <button
                      onClick={() => {
                        flashKey('fn_dict', 4);
                        setModal({ type: 'dictionary' });
                      }}
                      className={`w-12 h-6 rounded-full bg-gradient-to-b ${keyBg} text-[8.5px] font-jp font-bold ${keyText} shadow-sm flex items-center justify-center gap-0.5 border ${
                        pressedKey === 'fn_dict' ? 'scale-90' : ''
                      }`}
                    >
                      <BookOpen className="w-2.5 h-2.5" /> 辞書
                    </button>
                  </Tooltip>
                </div>
              </div>

              {/* CALL · CLEAR · END-CALL */}
              <div className="grid grid-cols-3 gap-1.5 mb-1.5">
                <Tooltip label="Peta Kota Visual">
                  <button
                    onClick={() => {
                      flashKey('call', 2);
                      setScreen('map');
                    }}
                    aria-label="Peta"
                    className={`w-full h-6 rounded-md bg-gradient-to-b ${keyBg} border flex items-center justify-center text-emerald-700 shadow-sm`}
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </button>
                </Tooltip>
                <Tooltip label="Kembali / Standby">
                  <button
                    onClick={() => {
                      flashKey('clear', 3);
                      setScreen((cur) => (cur === 'menu' || cur === 'standby' ? 'standby' : 'menu'));
                    }}
                    className={`w-full h-6 rounded-md bg-gradient-to-b ${keyBg} border text-[9px] font-jp font-bold ${keyText} shadow-sm`}
                  >
                    クリア
                  </button>
                </Tooltip>
                <Tooltip label="Tutup Ponsel">
                  <button
                    onClick={() => {
                      flashKey('end', 7);
                      onClose();
                    }}
                    aria-label="Tutup Ponsel"
                    className={`w-full h-6 rounded-md bg-gradient-to-b ${keyBg} border flex items-center justify-center text-rose-700 shadow-sm`}
                  >
                    <PhoneOff className="w-3.5 h-3.5" />
                  </button>
                </Tooltip>
              </div>

              {/* SYMMETRIC 3x4 NUMERIC + KANA KEYPAD */}
              <div className="grid grid-cols-3 gap-1.5">
                {KEYPAD_3X4.map((k, idx) => (
                  <button
                    key={k.num}
                    onClick={() => {
                      flashKey(`num_${k.num}`, idx);
                      if (k.num === '#') onClose();
                      else if (k.action) navigateTo(k.action);
                    }}
                    className={`h-6 sm:h-7 px-1.5 rounded-md bg-gradient-to-b ${keyBg} border flex items-center justify-between shadow-sm transition-transform ${
                      pressedKey === `num_${k.num}` ? 'scale-90 brightness-95' : ''
                    }`}
                  >
                    <span className={`text-[11.5px] font-bold ${keyText} leading-none`}>{k.num}</span>
                    <div className="text-right leading-none">
                      <div className={`text-[8px] font-jp font-bold ${keySub}`}>{k.kana}</div>
                      <div className="text-[6px] font-mono opacity-65 text-[#4a3a45]">{k.abc}</div>
                    </div>
                  </button>
                ))}
              </div>

              {/* BOTTOM I · II · III QUICK KEYS */}
              <div className="grid grid-cols-3 gap-1.5 mt-1.5">
                {[
                  { label: 'I', tip: 'Cepat: Peta', target: 'map' as const },
                  { label: 'II', tip: 'Cepat: Cuaca', target: 'weather' as const },
                  { label: 'III', tip: 'Cepat: Pengaturan', target: 'settings' as const },
                ].map((m, idx) => (
                  <Tooltip key={m.label} label={m.tip}>
                    <button
                      onClick={() => {
                        flashKey(`mem_${m.label}`, idx + 4);
                        setScreen(m.target);
                      }}
                      className={`w-full h-5 rounded-md bg-gradient-to-b ${keyBg} border text-[9px] font-serif font-bold ${keyText} shadow-sm`}
                    >
                      {m.label}
                    </button>
                  </Tooltip>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
