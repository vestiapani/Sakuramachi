import { useEffect, useRef, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Compass,
  Eye,
  EyeOff,
  Footprints,
  GraduationCap,
  Hand,
  HelpCircle,
  MapPin,
  Music,
  Radio,
  Settings,
  Smartphone,
  Snail,
  Target,
  Type,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { computePlayerLevel, GUIDED_QUEST_STEPS, useGameStore } from '../store/useGameStore';
import { ZONE_MAP } from '../data/pixelWorldData';
import { RADIO_BROADCASTS } from '../data/curriculum';
import { levelToBand } from '../types/game';
import { JapaneseText } from './JapaneseText';
import { Tooltip } from './Tooltip';
import { soundEngine } from '../utils/audio';
import type { SceneLocation, WorldInteractable } from '../types/game';

const SEASON_LABELS = { spring: 'Semi', summer: 'Panas', autumn: 'Gugur', winter: 'Dingin' };
const WEATHER_LABELS = { clear: 'Cerah', cloudy: 'Berawan', rain: 'Hujan', snow: 'Salju' };
const TIME_LABELS = { morning: 'Pagi', day: 'Siang', blue_hour: 'Blue Hour', night: 'Malam' };

function useViewportProfile() {
  const [profile, setProfile] = useState(() => {
    if (typeof window === 'undefined') return { isTouch: false, isShortLandscape: false, isSmallMobile: false };
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    return {
      isTouch: coarse || window.innerWidth < 900,
      isShortLandscape: window.innerHeight < 520 && window.innerWidth > window.innerHeight,
      isSmallMobile: window.innerWidth < 640,
    };
  });

  useEffect(() => {
    const update = () => {
      const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
      setProfile({
        isTouch: coarse || window.innerWidth < 900,
        isShortLandscape: window.innerHeight < 520 && window.innerWidth > window.innerHeight,
        isSmallMobile: window.innerWidth < 640,
      });
    };
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  return profile;
}

function MobileJoystickCluster({ opacity, compact }: { opacity: number; compact: boolean }) {
  const setJoystickInput = useGameStore((s) => s.setJoystickInput);
  const isSprintingTouch = useGameStore((s) => s.isSprintingTouch);
  const setSprintingTouch = useGameStore((s) => s.setSprintingTouch);
  const baseRef = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const activeRef = useRef(false);

  const updateFromClient = (cx: number, cy: number) => {
    if (!baseRef.current) return;
    const rect = baseRef.current.getBoundingClientRect();
    const dx = cx - (rect.left + rect.width / 2);
    const dy = cy - (rect.top + rect.height / 2);
    const maxR = rect.width * 0.35;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxR);
    const ang = Math.atan2(dy, dx);
    const kx = Math.cos(ang) * clamped;
    const ky = Math.sin(ang) * clamped;
    setKnob({ x: kx, y: ky });
    setJoystickInput(kx / maxR, ky / maxR);
  };

  return (
    <div
      style={{ opacity }}
      className={`fixed z-20 flex items-end gap-2.5 ${compact ? 'bottom-3 left-3' : 'bottom-5 left-4'}`}
    >
      <div
        ref={baseRef}
        onPointerDown={(e) => {
          e.stopPropagation();
          activeRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClient(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (!activeRef.current) return;
          e.stopPropagation();
          updateFromClient(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          activeRef.current = false;
          e.currentTarget.releasePointerCapture(e.pointerId);
          setKnob({ x: 0, y: 0 });
          setJoystickInput(0, 0);
        }}
        className={`${compact ? 'w-16 h-16' : 'w-20 h-20'} rounded-full rpg-pill flex items-center justify-center touch-none cursor-pointer`}
        aria-label="Joystick Gerak"
      >
        <div
          className={`${compact ? 'w-7 h-7' : 'w-8 h-8'} rounded-full bg-[#FFB7C5]/90 border-2 border-white/45 shadow-md pointer-events-none`}
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      {/* Dedicated Touch Sprint / Lari Button (Tap to toggle or Hold!) */}
      <button
        onPointerDown={(e) => {
          e.stopPropagation();
          soundEngine.playUiClick();
          setSprintingTouch(!isSprintingTouch);
        }}
        aria-label="Mode Lari Cepat"
        className={`btn-micro rpg-pill px-2.5 py-2 rounded-2xl flex items-center gap-1 text-[10.5px] font-bold touch-none ${
          isSprintingTouch
            ? 'bg-[#A2E4F5]/30 border-[#A2E4F5] text-[#A2E4F5]'
            : 'text-white/75'
        }`}
      >
        <Footprints className="w-3.5 h-3.5" />
        <span>{isSprintingTouch ? 'Lari ON' : 'Lari'}</span>
      </button>
    </div>
  );
}

function getLocationLabel(scene: SceneLocation, band: 'KANA' | 'N5_N3' | 'N2_N1', zoneJp: string, zoneKana: string): string {
  if (scene === 'apato_interior') return band === 'KANA' ? 'さくらそう アパート（へや）' : '桜荘アパート・室内';
  if (scene === 'konbini_interior') return band === 'KANA' ? 'さくら マート（てんない）' : 'さくらマート・店内';
  if (scene === 'ramen_interior') return band === 'KANA' ? 'めんや はなび（てんない）' : '麺屋はなび・店内';
  if (scene === 'cafe_interior') return band === 'KANA' ? 'きっさ こもれび（てんない）' : '喫茶こもれび・店内';
  if (scene === 'bookstore_interior') return band === 'KANA' ? 'ほんや あおぞら（てんない）' : '本屋青空・店内';
  return band === 'KANA' ? zoneKana : zoneJp;
}

export function HUD({ onInteract }: { onInteract: (item: WorldInteractable) => void }) {
  const playerName = useGameStore((s) => s.playerName);
  const currentZone = useGameStore((s) => s.currentZone);
  const sceneLocation = useGameStore((s) => s.sceneLocation);
  const day = useGameStore((s) => s.day);
  const season = useGameStore((s) => s.season);
  const weather = useGameStore((s) => s.weather);
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const level = useGameStore((s) => s.level);
  const questStep = useGameStore((s) => s.questStep);
  const yen = useGameStore((s) => s.yen);
  const energy = useGameStore((s) => s.energy);
  const xp = useGameStore((s) => s.xp);
  const showFurigana = useGameStore((s) => s.showFurigana);
  const showRomaji = useGameStore((s) => s.showRomaji);
  const textScale = useGameStore((s) => s.textScale);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const bgmEnabled = useGameStore((s) => s.bgmEnabled);
  const hudOpacity = useGameStore((s) => s.hudCompactOpacity);
  const hudHidden = useGameStore((s) => s.hudHidden);
  const nearby = useGameStore((s) => s.nearbyInteractable);
  const isSitting = useGameStore((s) => s.isSitting);
  const toast = useGameStore((s) => s.toast);
  const delivery = useGameStore((s) => s.delivery);
  const modal = useGameStore((s) => s.modal);

  const toggleFurigana = useGameStore((s) => s.toggleFurigana);
  const toggleRomaji = useGameStore((s) => s.toggleRomaji);
  const setTextScale = useGameStore((s) => s.setTextScale);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const toggleBgm = useGameStore((s) => s.toggleBgm);
  const toggleHudHidden = useGameStore((s) => s.toggleHudHidden);
  const setModal = useGameStore((s) => s.setModal);
  const setSitting = useGameStore((s) => s.setSitting);
  const markRadioQuizDone = useGameStore((s) => s.markRadioQuizDone);
  const showToast = useGameStore((s) => s.showToast);

  const { isTouch, isShortLandscape, isSmallMobile } = useViewportProfile();

  const [radioIdx, setRadioIdx] = useState(() => Math.floor(Math.random() * RADIO_BROADCASTS.length));
  const [radioSeed, setRadioSeed] = useState(1);
  const [radioRevealed, setRadioRevealed] = useState(false);
  const [radioAnsweredOk, setRadioAnsweredOk] = useState<boolean | null>(null);
  const [showKeyHints, setShowKeyHints] = useState(true);
  const [questExpanded, setQuestExpanded] = useState(true);

  useEffect(() => {
    const t = window.setTimeout(() => setShowKeyHints(false), 5500);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (isSitting) {
      const next = Math.floor(Math.random() * RADIO_BROADCASTS.length);
      setRadioIdx(next);
      setRadioSeed((s) => s + 1);
      setRadioRevealed(false);
      setRadioAnsweredOk(null);
      soundEngine.speakJapanese(RADIO_BROADCASTS[next].audioText, { speaker: 'female' });
    }
  }, [isSitting]);

  const band = levelToBand(level);
  const zoneMeta = ZONE_MAP[currentZone];
  const { level: playerRank } = computePlayerLevel(xp);
  const activeQuest = questStep < GUIDED_QUEST_STEPS.length ? GUIDED_QUEST_STEPS[questStep] : null;

  if (hudHidden) {
    return (
      <div className="fixed top-3 right-3 z-30">
        <Tooltip label="Tampilkan kembali HUD" position="left">
          <button
            onClick={() => {
              soundEngine.playUiClick();
              toggleHudHidden();
            }}
            className="btn-micro rpg-pill p-2.5 rounded-full text-[#FFB7C5]"
            aria-label="Tampilkan HUD"
          >
            <Eye className="w-4 h-4" />
          </button>
        </Tooltip>
      </div>
    );
  }

  const zoneTitle = getLocationLabel(sceneLocation, band, zoneMeta.nameJp, zoneMeta.kana);
  const nearbyTokens = nearby && band === 'KANA' ? [{ surface: nearby.labelKana }] : nearby?.labelTokens ?? [];

  const cycleTextScale = () => {
    soundEngine.playUiClick();
    const next = textScale === 'normal' ? 'large' : textScale === 'large' ? 'xl' : 'normal';
    setTextScale(next);
    showToast(`Ukuran Teks Jepang: ${next === 'xl' ? 'Ekstra Besar' : next === 'large' ? 'Besar' : 'Normal'}`);
  };

  const currentBroadcast = RADIO_BROADCASTS[radioIdx];
  const compactMode = isShortLandscape || isSmallMobile;

  return (
    <>
      {/* TOP BAR — Strictly capped widths & overflow-hidden so text NEVER spills outside boxes! */}
      <div
        style={{ opacity: hudOpacity }}
        className={`fixed z-20 flex items-start justify-between gap-2 pointer-events-none ${
          isShortLandscape ? 'top-2 left-2.5 right-2.5' : 'top-2.5 left-2.5 right-2.5 sm:top-3 sm:left-3 sm:right-3'
        }`}
      >
        {/* Left: Location Crest + Clean Non-Overflowing Guided Quest Card */}
        <div className="flex flex-col gap-1.5 pointer-events-auto min-w-0 max-w-[49vw] sm:max-w-[330px]">
          <div className={`rpg-pill rounded-2xl min-w-0 overflow-hidden ${compactMode ? 'px-2.5 py-1.5' : 'px-3.5 py-2'}`}>
            <div className="flex items-center gap-1.5 min-w-0">
              <MapPin className="w-3.5 h-3.5 text-[#FFB7C5] shrink-0" />
              <span className="font-jp text-[11px] sm:text-sm font-bold text-[#F8F6FA] truncate">
                {zoneTitle}
              </span>
            </div>
            <div className="mt-0.5 text-[10px] sm:text-[11px] text-[#E2D1F9]/85 truncate">
              H{day} · {SEASON_LABELS[season]} · {WEATHER_LABELS[weather]} · {TIME_LABELS[timeOfDay]}
            </div>
          </div>

          {activeQuest ? (
            <button
              onClick={() => {
                soundEngine.playUiClick();
                setQuestExpanded((v) => !v);
              }}
              className="rpg-panel w-full text-left rounded-xl px-2.5 py-1.5 sm:px-3 sm:py-2 border-[#FFD966]/45 hover:border-[#FFD966]/75 transition-colors overflow-hidden"
            >
              <div className="flex items-center justify-between gap-1.5 min-w-0">
                <div className="flex items-center gap-1.5 min-w-0 flex-1 text-[10.5px] sm:text-[11px] font-bold text-[#FFE28A]">
                  <Target className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  <span className="truncate block">{activeQuest.title}</span>
                </div>
                <span className="text-[9.5px] text-white/60 shrink-0">{questStep + 1}/6</span>
              </div>
              {questExpanded && !isShortLandscape && !isSmallMobile && (
                <p className="mt-1 text-[11px] text-[#F0EAF8]/85 leading-snug line-clamp-2">
                  {activeQuest.desc}
                </p>
              )}
            </button>
          ) : (
            !isShortLandscape && (
              <button
                onClick={() => {
                  soundEngine.playUiClick();
                  setModal({ type: 'exam' });
                }}
                className="hidden sm:inline-flex items-center gap-1.5 rpg-pill rounded-full px-3 py-1.5 text-[11px] font-semibold text-[#FFB7C5] border-[#FFB7C5]/40 w-fit"
              >
                <GraduationCap className="w-3.5 h-3.5" /> Ambil Ujian Naik Level ({level})
              </button>
            )
          )}
        </div>

        {/* Right: Player Name + Stats + Compact Utility Buttons */}
        <div className="flex flex-col items-end gap-1.5 pointer-events-auto shrink-0">
          <div className="rpg-pill rounded-full px-2.5 py-1 sm:px-3.5 sm:py-1.5 flex items-center gap-1.5 sm:gap-2.5 text-[10px] sm:text-xs font-semibold">
            <span className="hidden sm:inline text-[#E2D1F9] font-bold max-w-[74px] truncate">{playerName}</span>
            <span className="px-1.5 py-0.5 rounded bg-[#FFB7C5]/20 text-[#FFB7C5] text-[9.5px] font-bold">
              {level}
            </span>
            <span className="text-[#FFE28A]">¥{yen.toLocaleString()}</span>
            <span className="flex items-center gap-0.5 text-[#A2E4F5]">
              <Zap className="w-3 h-3" /> {energy}%
            </span>
            {!compactMode && (
              <span className="text-white/80 text-[11px]">
                Lv.{playerRank} ({xp} XP)
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            {band !== 'KANA' && (
              <Tooltip label="Toggle Furigana (F)" position="bottom">
                <button
                  onClick={() => {
                    soundEngine.playUiClick();
                    toggleFurigana();
                  }}
                  className={`btn-micro rpg-pill px-2 py-1 rounded-full text-[10px] font-jp font-semibold ${
                    showFurigana ? 'text-[#FFB7C5] border-[#FFB7C5]/50' : 'text-white/55'
                  }`}
                >
                  ふりがな
                </button>
              </Tooltip>
            )}

            <Tooltip label="Toggle Romaji (R)" position="bottom">
              <button
                onClick={() => {
                  soundEngine.playUiClick();
                  toggleRomaji();
                }}
                className={`btn-micro rpg-pill px-2 py-1 rounded-full text-[10px] font-semibold ${
                  showRomaji ? 'text-[#A2E4F5] border-[#A2E4F5]/50' : 'text-white/55'
                }`}
              >
                Romaji
              </button>
            </Tooltip>

            <Tooltip label={`Ukuran Font (${textScale.toUpperCase()})`} position="bottom">
              <button
                onClick={cycleTextScale}
                className="btn-micro rpg-pill p-1.5 rounded-full text-[#E2D1F9] hover:text-white"
                aria-label="Ubah ukuran font"
              >
                <Type className="w-3.5 h-3.5" />
              </button>
            </Tooltip>

            <Tooltip label={bgmEnabled ? 'Matikan BGM' : 'Nyalakan BGM'} position="bottom">
              <button
                onClick={toggleBgm}
                className={`btn-micro rpg-pill p-1.5 rounded-full ${
                  bgmEnabled && soundEnabled ? 'text-[#FFE28A]' : 'text-white/45'
                }`}
                aria-label="Toggle BGM"
              >
                <Music className="w-3.5 h-3.5" />
              </button>
            </Tooltip>

            <Tooltip label={soundEnabled ? 'Bisukan semua suara' : 'Nyalakan suara'} position="bottom">
              <button
                onClick={toggleSound}
                className="btn-micro rpg-pill p-1.5 rounded-full text-white/85 hover:text-[#A2E4F5]"
                aria-label="Toggle Audio"
              >
                {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5 text-rose-300" />}
              </button>
            </Tooltip>

            {!compactMode && (
              <Tooltip label="Panduan & Kontrol" position="bottom">
                <button
                  onClick={() => {
                    soundEngine.playUiClick();
                    setModal({ type: 'help' });
                  }}
                  className="btn-micro rpg-pill p-1.5 rounded-full text-white/85 hover:text-[#E2D1F9]"
                  aria-label="Bantuan"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                </button>
              </Tooltip>
            )}

            <Tooltip label="Sembunyikan HUD" position="bottom">
              <button
                onClick={() => {
                  soundEngine.playUiClick();
                  toggleHudHidden();
                }}
                className="btn-micro rpg-pill p-1.5 rounded-full text-white/80 hover:text-[#FFB7C5]"
                aria-label="Sembunyikan HUD"
              >
                <EyeOff className="w-3.5 h-3.5" />
              </button>
            </Tooltip>

            <Tooltip label="Pengaturan" position="bottom">
              <button
                onClick={() => {
                  soundEngine.playUiClick();
                  setModal({ type: 'settings' });
                }}
                className="btn-micro rpg-pill p-1.5 rounded-full text-white/85 hover:text-[#FFB7C5]"
                aria-label="Pengaturan"
              >
                <Settings className="w-3.5 h-3.5" />
              </button>
            </Tooltip>
          </div>
        </div>
      </div>

      {/* ACTIVE KURIR DELIVERY BANNER */}
      {delivery?.active && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-20 rpg-panel px-3.5 py-2 rounded-xl border-[#A2E4F5]/50 text-center max-w-[86vw] sm:max-w-sm">
          <div className="flex items-center justify-center gap-1.5 text-[10px] uppercase tracking-wider text-[#A2E4F5] font-bold">
            <Compass className="w-3.5 h-3.5" /> Antar ke {delivery.recipientName} (+¥{delivery.rewardYen})
          </div>
          <div className="font-jp text-xs text-[#F8F6FA] mt-0.5">{delivery.clueByBand[band]}</div>
        </div>
      )}

      {/* AUTO-CLEARING TOAST */}
      {toast && (
        <div className="fixed top-24 right-3 sm:right-4 z-30 rpg-panel px-3.5 py-2 rounded-xl text-xs text-[#F8F6FA] max-w-[82vw] sm:max-w-xs animate-panel-pop">
          {toast}
        </div>
      )}

      {/* WORLD-AS-TEXTBOOK VOCABULARY SPOTLIGHT */}
      {nearby && modal.type === 'none' && !isSitting && (
        <div
          style={{ opacity: hudOpacity }}
          className={`fixed left-1/2 -translate-x-1/2 z-20 rpg-panel rounded-2xl flex items-center gap-2.5 sm:gap-3 animate-panel-pop ${
            isShortLandscape
              ? 'bottom-3 px-3 py-1.5 max-w-[56vw]'
              : isTouch
                ? 'bottom-28 px-3 py-2 max-w-[92vw]'
                : 'bottom-8 px-4 py-3 max-w-lg'
          }`}
        >
          <Tooltip label="Dengar pelafalan Jepang">
            <button
              onClick={() => soundEngine.speakJapanese(nearby.labelKana)}
              aria-label="Dengar pelafalan"
              className="btn-micro p-2 rounded-xl bg-[#A2E4F5]/20 border border-[#A2E4F5]/35 text-[#A2E4F5] shrink-0"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </Tooltip>
          <div className="min-w-0">
            <JapaneseText tokens={nearbyTokens} romaji={nearby.labelRomaji} compact interactive={false} />
            <div className="text-[10.5px] sm:text-xs text-[#E2D1F9]/85 truncate">{nearby.labelId}</div>
          </div>
          <button
            onClick={() => onInteract(nearby)}
            className="btn-micro shrink-0 px-3 py-2 rounded-xl bg-[#FFB7C5] hover:bg-[#ffc6d2] text-[#16111E] text-xs font-bold flex items-center gap-1 shadow-md"
          >
            <Hand className="w-3.5 h-3.5" />
            <span>Buka</span>
            {!isTouch && <span className="text-[10px] opacity-75">(E)</span>}
          </button>
        </div>
      )}

      {/* INTERACTIVE SIT & CHILL LISTENING RADIO QUIZ BAR */}
      {isSitting && (
        <div
          className={`fixed left-1/2 -translate-x-1/2 z-20 rpg-panel w-[92vw] max-w-xl rounded-2xl p-3.5 sm:p-4 animate-panel-pop ${
            isShortLandscape ? 'bottom-3 max-h-[62vh] overflow-y-auto' : 'bottom-20'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#A2E4F5]">
              <Radio className="w-4 h-4" />
              <span className="font-jp">{currentBroadcast.titleByBand[band]}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => soundEngine.speakJapanese(currentBroadcast.audioText)}
                className="btn-micro inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#A2E4F5]/20 text-[#A2E4F5] text-xs font-semibold"
              >
                <Volume2 className="w-3.5 h-3.5" /> Putar
              </button>
              <button
                onClick={() => soundEngine.speakSlow(currentBroadcast.audioText)}
                className="btn-micro inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-[#E2D1F9] text-xs"
              >
                <Snail className="w-3.5 h-3.5" /> Pelan
              </button>
              <button
                onClick={() => {
                  let next = Math.floor(Math.random() * RADIO_BROADCASTS.length);
                  if (next === radioIdx && RADIO_BROADCASTS.length > 1) next = (next + 1) % RADIO_BROADCASTS.length;
                  setRadioIdx(next);
                  setRadioSeed((s) => s + 1);
                  setRadioRevealed(false);
                  setRadioAnsweredOk(null);
                  soundEngine.speakJapanese(RADIO_BROADCASTS[next].audioText, { speaker: 'female' });
                }}
                className="btn-micro px-2.5 py-1 rounded-lg bg-white/10 text-white text-xs"
              >
                Ganti
              </button>
              <button
                onClick={() => setSitting(false)}
                className="btn-micro px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/35 text-rose-200 text-xs font-semibold"
              >
                Berdiri
              </button>
            </div>
          </div>

          {!radioRevealed ? (
            <div className="space-y-2">
              <p className="text-xs text-[#FFE28A] font-medium">
                Latihan Listening: Dengarkan siaran radio, lalu jawab untuk membuka transkripnya!
              </p>
              <p className="text-xs sm:text-sm text-white/95 font-semibold">{currentBroadcast.quizQuestion}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 pt-1">
                {[...currentBroadcast.quizOptions].sort((a, b) => ((a.label.length * 13 + radioSeed * 7) % 11) - ((b.label.length * 13 + radioSeed * 7) % 11)).map((op, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setRadioRevealed(true);
                      setRadioAnsweredOk(op.correct);
                      if (op.correct) {
                        const bonus = markRadioQuizDone();
                        soundEngine.playChime(720, 0.25);
                        if (bonus) showToast('Listening Radio Benar! +25 XP');
                      } else {
                        soundEngine.playChime(320, 0.22);
                      }
                    }}
                    className="btn-micro p-2 rounded-xl bg-white/10 hover:bg-[#FFB7C5]/20 border border-white/15 text-xs font-medium"
                  >
                    {op.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              {radioAnsweredOk !== null && (
                <div
                  className={`text-xs font-semibold px-2.5 py-1 rounded-lg w-fit ${
                    radioAnsweredOk ? 'bg-emerald-500/20 text-emerald-200' : 'bg-rose-500/20 text-rose-200'
                  }`}
                >
                  {radioAnsweredOk ? 'Benar! Transkrip lengkap:' : 'Belum tepat—coba baca & dengar lagi:'}
                </div>
              )}
              <JapaneseText tokens={currentBroadcast.tokensByBand[band]} romaji={currentBroadcast.romaji} />
              <p className="text-xs text-white/80">{currentBroadcast.translationId}</p>
            </div>
          )}
        </div>
      )}

      {/* TOUCH JOYSTICK + SPRINT BUTTON (Active on Mobile Portrait, Mobile Landscape AND Tablets!) */}
      {isTouch && <MobileJoystickCluster opacity={hudOpacity} compact={isShortLandscape} />}

      {/* BOTTOM-RIGHT ACTION DOCK */}
      <div
        style={{ opacity: hudOpacity }}
        className={`fixed z-20 flex items-center gap-1.5 sm:gap-2 ${
          isShortLandscape ? 'bottom-3 right-3' : 'bottom-5 right-4 sm:bottom-6 sm:right-5'
        }`}
      >
        <Tooltip label="Ujian Kenaikan Level JLPT">
          <button
            onClick={() => {
              soundEngine.playUiClick();
              setModal({ type: 'exam' });
            }}
            aria-label="Ujian Naik Level"
            className="btn-micro rpg-pill p-2.5 sm:p-3 rounded-2xl text-[#FFE28A] hover:text-white flex items-center gap-1.5"
          >
            <GraduationCap className="w-4 h-4 sm:w-5 sm:h-5" />
            {!compactMode && <span className="text-xs font-semibold">Ujian</span>}
          </button>
        </Tooltip>

        <Tooltip label="Kamus, Kursus Kana & Tata Bahasa (Tab)">
          <button
            onClick={() => {
              soundEngine.playUiClick();
              setModal({ type: 'dictionary' });
            }}
            aria-label="Kamus dan Kursus"
            className="btn-micro rpg-pill p-2.5 sm:p-3 rounded-2xl text-[#A2E4F5] hover:text-white flex items-center gap-1.5"
          >
            <BookMarked className="w-4 h-4 sm:w-5 sm:h-5" />
            {!compactMode && <span className="text-xs font-semibold">Kamus</span>}
          </button>
        </Tooltip>

        <Tooltip label="Kuis SRS & Latihan Tulis">
          <button
            onClick={() => {
              soundEngine.playUiClick();
              setModal({ type: 'study_desk' });
            }}
            aria-label="Kartu SRS"
            className="btn-micro rpg-pill p-2.5 sm:p-3 rounded-2xl text-[#E2D1F9] hover:text-[#FFB7C5] flex items-center gap-1.5"
          >
            <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
            {!compactMode && <span className="text-xs font-semibold">SRS</span>}
          </button>
        </Tooltip>

        <Tooltip label="Buka Ponsel Lipat Garakei (M)">
          <button
            data-testid="open-sumaho-btn"
            onClick={() => {
              soundEngine.playUiClick();
              setModal({ type: 'sumaho', payload: { app: 'home' } });
            }}
            aria-label="Ponsel Garakei"
            className="btn-micro rpg-pill p-2.5 sm:p-3 rounded-2xl bg-[#FFB7C5]/20 border-[#FFB7C5]/55 text-[#FFB7C5] flex items-center gap-1.5 shadow-lg"
          >
            <Smartphone className="w-4 h-4 sm:w-5 sm:h-5" />
            {!compactMode && <span className="text-xs font-bold">Keitai</span>}
          </button>
        </Tooltip>
      </div>

      {/* DESKTOP-ONLY AUTO-FADING KEYBOARD SHORTCUT BAR */}
      {!isTouch && (
        <div
          className={`fixed bottom-3 left-4 z-10 rpg-pill px-3.5 py-1.5 rounded-full text-[11px] text-white/75 gap-3 flex pointer-events-none transition-opacity duration-700 ${
            showKeyHints ? 'opacity-90' : 'opacity-0'
          }`}
        >
          <span>WASD Jalan</span>
          <span>Shift Lari</span>
          <span>E Interaksi</span>
          <span>F Furigana</span>
          <span>R Romaji</span>
          <span>M Keitai</span>
        </div>
      )}
    </>
  );
}
