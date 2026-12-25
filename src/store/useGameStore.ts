import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  LEVEL_ORDER,
  type ActiveModal,
  type BaitoType,
  type ContentBand,
  type FacingDir,
  type Gender,
  type HairStyleId,
  type JapaneseLevel,
  type LabelMode,
  type OutfitId,
  type QualityPreset,
  type SceneLocation,
  type Season,
  type SRSCardState,
  type TextScale,
  type TimeOfDay,
  type Weather,
  type WorldInteractable,
  type ZoneId,
} from '../types/game';
import { soundEngine } from '../utils/audio';

export interface DeliveryMission {
  active: boolean;
  targetZone: ZoneId;
  targetNpcId?: string;
  recipientName: string;
  clueByBand: Record<ContentBand, string>;
  clueKana: string;
  clueId: string;
  rewardYen: number;
}

export interface GuidedQuestStep {
  step: number;
  title: string;
  desc: string;
  targetScene: SceneLocation;
  targetX: number;
  targetY: number;
  zone: ZoneId;
}

export const GUIDED_QUEST_STEPS: GuidedQuestStep[] = [
  {
    step: 0,
    title: 'Langkah 1: Masuk Apato & Belajar di Meja',
    desc: 'Masuk pintu Sakurasou lalu buka Meja Belajar untuk review SRS / Kana pertamamu.',
    targetScene: 'apato_interior',
    targetX: 10.5,
    targetY: 5.8,
    zone: 'apato',
  },
  {
    step: 1,
    title: 'Langkah 2: Sapa Tetanggamu (Tanaka-san)',
    desc: 'Keluar ke jalan depan Apato dan ajak bicara Tanaka-san untuk melatih salam bahasa Jepang.',
    targetScene: 'town',
    targetX: 18.6,
    targetY: 39.6,
    zone: 'apato',
  },
  {
    step: 2,
    title: 'Langkah 3: Shift Baito Pertama di Konbini',
    desc: 'Berjalan ke timur, masuk ke dalam Sakura Mart (Konbini), lalu layani pelanggan di kasir!',
    targetScene: 'town',
    targetX: 30.5,
    targetY: 38.8,
    zone: 'shotengai',
  },
  {
    step: 3,
    title: 'Langkah 4: Baca Jadwal Kereta di Stasiun',
    desc: 'Naik ke utara menuju Peron Stasiun Ekimae dan jawab kuis papan jadwal kereta.',
    targetScene: 'town',
    targetX: 58.0,
    targetY: 13.8,
    zone: 'ekimae',
  },
  {
    step: 4,
    title: 'Langkah 5: Istirahat di Futon & Lihat Rekap',
    desc: 'Pulang ke kamar Apato lalu tidur di Futon untuk memajukan hari & jadwal SRS.',
    targetScene: 'apato_interior',
    targetX: 6.5,
    targetY: 10.5,
    zone: 'apato',
  },
  {
    step: 5,
    title: 'Langkah 6: Ambil Ujian Kenaikan Level!',
    desc: 'Buka Meja Belajar atau Kamus -> Ujian Naik Level (lulus ≥ 80%) untuk naik tingkat JLPT!',
    targetScene: 'apato_interior',
    targetX: 10.5,
    targetY: 5.8,
    zone: 'apato',
  },
];

interface GameState {
  hasSave: boolean;
  started: boolean;
  playerName: string;
  gender: Gender;
  hairStyle: HairStyleId;
  hairColor: string;
  eyeColor: string;
  outfit: OutfitId;
  unlockedOutfits: OutfitId[];

  level: JapaneseLevel;
  showFurigana: boolean;
  showRomaji: boolean;
  textScale: TextScale;
  labelMode: LabelMode;
  quality: QualityPreset;
  soundEnabled: boolean;
  bgmEnabled: boolean;
  preferredVoice: string;
  hudCompactOpacity: number;
  hudHidden: boolean;

  day: number;
  daysInSeason: number;
  seasonLength: number;
  timeOfDay: TimeOfDay;
  weather: Weather;
  season: Season;

  yen: number;
  energy: number;
  xp: number;
  questStep: number; // 0..5 guided tutorial -> 6 free play
  sceneLocation: SceneLocation;
  currentZone: ZoneId;
  discoveredZones: ZoneId[];
  zukanUnlocked: string[];
  srsCards: Record<string, SRSCardState>;
  masteredKanji: string[];
  repliedChats: string[];
  dailyNewWords: number;
  dailyEarnedYen: number;
  dailyCorrectAnswers: number;
  dailyTotalAnswers: number;
  bellRungDay: number;
  omikujiDrawnDay: number;
  kitchenMealsToday: number;
  noticeQuizDoneDay: number;
  radioQuizDoneDay: number;
  delivery: DeliveryMission | null;

  // Ephemeral runtime state
  playerX: number;
  playerY: number;
  playerDir: FacingDir;
  teleportTarget: { x: number; y: number; scene?: SceneLocation; zone?: ZoneId } | null;
  cameraOverride: { x: number; y: number; zoom?: number } | null;
  transitionFade: boolean;
  shakePower: number;
  isSitting: boolean;
  sitBenchPos: { x: number; y: number } | null;
  radioPlaying: boolean;
  nearbyInteractable: WorldInteractable | null;
  modal: ActiveModal;
  toast: string | null;
  fps: number;
  joystickInput: { x: number; y: number };
  isSprintingTouch: boolean;
  setSprintingTouch: (v: boolean) => void;

  continueSavedGame: () => void;
  startNewGame: (cfg: {
    playerName: string;
    gender: Gender;
    hairStyle: HairStyleId;
    hairColor: string;
    eyeColor: string;
    outfit: OutfitId;
    level: JapaneseLevel;
    showRomaji: boolean;
  }) => void;
  resetAllProgress: () => void;
  exportSaveJson: () => string;
  importSaveJson: (raw: string) => boolean;

  setLevel: (level: JapaneseLevel) => void;
  promoteNextLevel: () => JapaneseLevel | null;
  advanceQuestStep: (completedStep: number) => void;
  advanceTimeNatural: () => void;

  toggleFurigana: () => void;
  toggleRomaji: () => void;
  setTextScale: (sc: TextScale) => void;
  setLabelMode: (mode: LabelMode) => void;
  setQuality: (q: QualityPreset) => void;
  toggleSound: () => void;
  toggleBgm: () => void;
  setPreferredVoice: (name: string) => void;
  setHudOpacity: (v: number) => void;
  toggleHudHidden: () => void;
  setHairStyle: (hs: HairStyleId) => void;
  setOutfit: (outfit: OutfitId) => void;
  unlockOutfit: (outfit: OutfitId, cost: number) => boolean;
  setTimeOfDay: (t: TimeOfDay) => void;
  setWeather: (w: Weather) => void;
  setSeason: (s: Season) => void;
  setPlayerPos: (x: number, y: number, dir: FacingDir) => void;
  teleportTo: (x: number, y: number, zone?: ZoneId, scene?: SceneLocation, withFade?: boolean, viaFastTravel?: boolean) => void;
  clearTeleport: () => void;
  triggerShake: (power: number) => void;
  decayShake: () => void;
  setCameraOverride: (cam: { x: number; y: number; zoom?: number } | null) => void;
  setCurrentZone: (z: ZoneId) => void;
  setNearbyInteractable: (item: WorldInteractable | null) => void;
  setModal: (modal: ActiveModal) => void;
  closeModal: () => void;
  setSitting: (sitting: boolean, benchPos?: { x: number; y: number }) => void;
  toggleRadio: () => void;
  setJoystickInput: (x: number, y: number) => void;
  setFps: (fps: number) => void;
  showToast: (msg: string) => void;
  clearToast: () => void;
  addRewards: (yen: number, xp: number) => void;
  recordQuizAnswer: (correct: boolean) => void;
  spendYen: (amount: number) => boolean;
  adjustEnergy: (delta: number) => void;
  tryRingBell: () => boolean;
  tryDrawOmikuji: () => boolean;
  tryEatKitchenMeal: () => boolean;
  markNoticeQuizDone: () => boolean;
  markRadioQuizDone: () => boolean;
  addSrsCard: (vocabId: string) => boolean;
  reviewSrsCard: (vocabId: string, correct: boolean, kanjiStr?: string) => { awardedXp: number };
  unlockZukan: (id: string) => boolean;
  markChatReplied: (chatId: string) => void;
  startDelivery: (mission: DeliveryMission) => void;
  completeDelivery: () => void;
  sleepAdvanceDay: () => void;
  openBaito: (baito: BaitoType) => void;
}

const SEASONS: Season[] = ['spring', 'summer', 'autumn', 'winter'];
const TIMES: TimeOfDay[] = ['morning', 'day', 'blue_hour', 'night'];

function pickRandomWeatherForSeason(season: Season, prev: Weather): Weather {
  const table: Record<Season, Weather[]> = {
    spring: ['clear', 'clear', 'cloudy', 'cloudy', 'rain'],
    summer: ['clear', 'clear', 'clear', 'cloudy', 'rain'],
    autumn: ['clear', 'cloudy', 'cloudy', 'rain', 'clear'],
    winter: ['cloudy', 'snow', 'snow', 'clear', 'cloudy'],
  };
  const pool = table[season];
  // Bias slightly away from repeating the exact same weather every single day
  const varied = pool.filter((w) => w !== prev);
  const pickFrom = Math.random() < 0.72 && varied.length > 0 ? varied : pool;
  return pickFrom[Math.floor(Math.random() * pickFrom.length)];
}
let toastTimerId: number | null = null;

function scheduleToastClear(setter: (fn: () => Partial<GameState>) => void) {
  if (toastTimerId !== null && typeof window !== 'undefined') {
    window.clearTimeout(toastTimerId);
  }
  if (typeof window !== 'undefined') {
    toastTimerId = window.setTimeout(() => {
      setter(() => ({ toast: null }));
      toastTimerId = null;
    }, 2800);
  }
}

export function computePlayerLevel(xp: number): { level: number; currentXp: number; nextLevelXp: number } {
  const level = Math.floor(xp / 120) + 1;
  return { level, currentXp: xp % 120, nextLevelXp: 120 };
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      hasSave: false,
      started: false,
      playerName: 'Yuki',
      gender: 'female',
      hairStyle: 'long_straight',
      hairColor: '#4A2C2A',
      eyeColor: '#5B408C',
      outfit: 'summer_uniform',
      unlockedOutfits: ['summer_uniform', 'casual_jacket'],

      level: 'KANA',
      showFurigana: true,
      showRomaji: true,
      textScale: 'large',
      labelMode: 'proximity',
      quality: 'high',
      soundEnabled: true,
      bgmEnabled: true,
      preferredVoice: '',
      hudCompactOpacity: 0.92,
      hudHidden: false,

      day: 1,
      daysInSeason: 1,
      seasonLength: 3,
      timeOfDay: 'morning',
      weather: 'clear',
      season: 'spring',

      yen: 1200,
      energy: 100,
      xp: 0,
      questStep: 0,
      sceneLocation: 'town',
      currentZone: 'apato',
      discoveredZones: ['apato'],
      zukanUnlocked: ['zukan_apato'],
      srsCards: {
        ohayou: {
          vocabId: 'ohayou',
          intervalDays: 1,
          easeFactor: 2.5,
          repetitions: 0,
          nextReviewTimestamp: Date.now() - 1000,
          lastReviewDay: 0,
          mastery: 'new',
        },
        sakura: {
          vocabId: 'sakura',
          intervalDays: 1,
          easeFactor: 2.5,
          repetitions: 0,
          nextReviewTimestamp: Date.now() - 1000,
          lastReviewDay: 0,
          mastery: 'new',
        },
        ocha: {
          vocabId: 'ocha',
          intervalDays: 1,
          easeFactor: 2.5,
          repetitions: 0,
          nextReviewTimestamp: Date.now() - 1000,
          lastReviewDay: 0,
          mastery: 'new',
        },
      },
      masteredKanji: [],
      repliedChats: [],
      dailyNewWords: 0,
      dailyEarnedYen: 0,
      dailyCorrectAnswers: 0,
      dailyTotalAnswers: 0,
      bellRungDay: 0,
      omikujiDrawnDay: 0,
      kitchenMealsToday: 0,
      noticeQuizDoneDay: 0,
      radioQuizDoneDay: 0,
      delivery: null,

      playerX: 15.5,
      playerY: 40.2,
      playerDir: 'down',
      teleportTarget: null,
      cameraOverride: null,
      transitionFade: false,
      shakePower: 0,
      isSitting: false,
      sitBenchPos: null,
      radioPlaying: false,
      nearbyInteractable: null,
      modal: { type: 'none' },
      toast: null,
      fps: 60,
      joystickInput: { x: 0, y: 0 },
      isSprintingTouch: false,
      setSprintingTouch: (isSprintingTouch) => set({ isSprintingTouch }),

      continueSavedGame: () => {
        const st = get();
        soundEngine.setMuted(!st.soundEnabled);
        soundEngine.setBgmEnabled(st.bgmEnabled);
        if (st.preferredVoice) soundEngine.setPreferredVoice(st.preferredVoice);
        soundEngine.startBgm();
        let nextX = st.playerX;
        let nextY = st.playerY;
        if (st.sceneLocation !== 'town') {
          const outOfRoom = nextX < 4.3 || nextX > 15.7 || nextY < 5.1 || nextY > 13.5;
          if (outOfRoom) {
            nextX = 10;
            nextY = st.sceneLocation === 'apato_interior' ? 12.2 : 5.5;
          }
        }
        set({
          started: true,
          hasSave: true,
          playerX: nextX,
          playerY: nextY,
          teleportTarget: { x: nextX, y: nextY, zone: st.currentZone, scene: st.sceneLocation },
          modal: { type: 'none' },
          isSitting: false,
          sitBenchPos: null,
        });
      },

      startNewGame: ({ playerName, gender, hairStyle, hairColor, eyeColor, outfit, level, showRomaji }) => {
        const st = get();
        soundEngine.setMuted(!st.soundEnabled);
        soundEngine.setBgmEnabled(st.bgmEnabled);
        soundEngine.startBgm();
        set({
          hasSave: true,
          started: true,
          playerName: playerName.trim() || 'Yuki',
          gender,
          hairStyle,
          hairColor,
          eyeColor,
          outfit,
          unlockedOutfits: Array.from(new Set(['summer_uniform', 'casual_jacket', outfit])),
          level,
          showFurigana: level !== 'N2' && level !== 'N1',
          showRomaji,
          day: 1,
          daysInSeason: 1,
          seasonLength: 3 + Math.floor(Math.random() * 3),
          timeOfDay: 'morning',
          weather: 'clear',
          season: 'spring',
          yen: 1200,
          energy: 100,
          xp: 0,
          questStep: 0,
          sceneLocation: 'town',
          currentZone: 'apato',
          playerX: 15.5,
          playerY: 40.2,
          discoveredZones: ['apato'],
          zukanUnlocked: ['zukan_apato'],
          masteredKanji: [],
          repliedChats: [],
          dailyNewWords: 0,
          dailyEarnedYen: 0,
          dailyCorrectAnswers: 0,
          dailyTotalAnswers: 0,
          bellRungDay: 0,
          omikujiDrawnDay: 0,
          kitchenMealsToday: 0,
          noticeQuizDoneDay: 0,
          radioQuizDoneDay: 0,
          delivery: null,
          teleportTarget: { x: 15.5, y: 40.2, zone: 'apato', scene: 'town' },
          srsCards: {
            ohayou: {
              vocabId: 'ohayou',
              intervalDays: 1,
              easeFactor: 2.5,
              repetitions: 0,
              nextReviewTimestamp: Date.now() - 1000,
              lastReviewDay: 0,
              mastery: 'new',
            },
            sakura: {
              vocabId: 'sakura',
              intervalDays: 1,
              easeFactor: 2.5,
              repetitions: 0,
              nextReviewTimestamp: Date.now() - 1000,
              lastReviewDay: 0,
              mastery: 'new',
            },
            ocha: {
              vocabId: 'ocha',
              intervalDays: 1,
              easeFactor: 2.5,
              repetitions: 0,
              nextReviewTimestamp: Date.now() - 1000,
              lastReviewDay: 0,
              mastery: 'new',
            },
          },
        });
      },

      resetAllProgress: () => {
        set({
          hasSave: false,
          started: false,
          day: 1,
          yen: 1200,
          energy: 100,
          xp: 0,
          questStep: 0,
          modal: { type: 'none' },
          delivery: null,
        });
      },

      exportSaveJson: () => {
        const s = get();
        return JSON.stringify(
          {
            version: 6,
            playerName: s.playerName,
            gender: s.gender,
            hairColor: s.hairColor,
            eyeColor: s.eyeColor,
            outfit: s.outfit,
            unlockedOutfits: s.unlockedOutfits,
            level: s.level,
            day: s.day,
            questStep: s.questStep,
            season: s.season,
            weather: s.weather,
            timeOfDay: s.timeOfDay,
            yen: s.yen,
            energy: s.energy,
            xp: s.xp,
            discoveredZones: s.discoveredZones,
            zukanUnlocked: s.zukanUnlocked,
            srsCards: s.srsCards,
            masteredKanji: s.masteredKanji,
            repliedChats: s.repliedChats,
          },
          null,
          2
        );
      },

      importSaveJson: (raw) => {
        try {
          const d = JSON.parse(raw);
          if (!d || typeof d.playerName !== 'string') return false;
          set((s) => ({
            ...s,
            hasSave: true,
            playerName: d.playerName,
            gender: d.gender ?? s.gender,
            hairStyle: d.hairStyle ?? s.hairStyle,
            hairColor: d.hairColor ?? s.hairColor,
            eyeColor: d.eyeColor ?? s.eyeColor,
            outfit: d.outfit ?? s.outfit,
            unlockedOutfits: Array.isArray(d.unlockedOutfits) ? d.unlockedOutfits : s.unlockedOutfits,
            level: LEVEL_ORDER.includes(d.level) ? d.level : s.level,
            day: typeof d.day === 'number' ? d.day : s.day,
            questStep: typeof d.questStep === 'number' ? d.questStep : s.questStep,
            season: d.season ?? s.season,
            weather: d.weather ?? s.weather,
            timeOfDay: d.timeOfDay ?? s.timeOfDay,
            yen: typeof d.yen === 'number' ? d.yen : s.yen,
            energy: typeof d.energy === 'number' ? d.energy : s.energy,
            xp: typeof d.xp === 'number' ? d.xp : s.xp,
            discoveredZones: Array.isArray(d.discoveredZones) ? d.discoveredZones : s.discoveredZones,
            zukanUnlocked: Array.isArray(d.zukanUnlocked) ? d.zukanUnlocked : s.zukanUnlocked,
            srsCards: d.srsCards ?? s.srsCards,
            masteredKanji: Array.isArray(d.masteredKanji) ? d.masteredKanji : s.masteredKanji,
            repliedChats: Array.isArray(d.repliedChats) ? d.repliedChats : s.repliedChats,
          }));
          return true;
        } catch {
          return false;
        }
      },

      setLevel: (level) =>
        set({
          level,
          showFurigana: level !== 'N2' && level !== 'N1',
          showRomaji: level === 'KANA',
        }),

      promoteNextLevel: () => {
        const s = get();
        const idx = LEVEL_ORDER.indexOf(s.level);
        if (idx < 0 || idx >= LEVEL_ORDER.length - 1) return null;
        const nextLevel = LEVEL_ORDER[idx + 1];
        set({
          level: nextLevel,
          showFurigana: nextLevel !== 'N2' && nextLevel !== 'N1',
          showRomaji: false,
          xp: s.xp + 80,
          questStep: Math.max(s.questStep, 6),
        });
        return nextLevel;
      },

      advanceQuestStep: (completedStep) =>
        set((s) => {
          if (s.questStep !== completedStep) return s;
          const next = completedStep + 1;
          return {
            questStep: next,
            xp: s.xp + 20,
            toast:
              next < GUIDED_QUEST_STEPS.length
                ? `Misi selesai (+20 XP)! Berikutnya: ${GUIDED_QUEST_STEPS[next].title}`
                : 'Semua misi panduan selesai! Terus jelajahi Sakuramachi & naikkan level JLPT-mu!',
          };
        }),

      advanceTimeNatural: () =>
        set((s) => {
          const idx = TIMES.indexOf(s.timeOfDay);
          if (idx < TIMES.length - 1) {
            return { timeOfDay: TIMES[idx + 1] };
          }
          return s;
        }),

      toggleFurigana: () => set((s) => ({ showFurigana: !s.showFurigana })),
      toggleRomaji: () => set((s) => ({ showRomaji: !s.showRomaji })),
      setTextScale: (textScale) => set({ textScale }),
      setLabelMode: (labelMode) => set({ labelMode }),
      setQuality: (quality) => set({ quality }),
      toggleSound: () =>
        set((s) => {
          const next = !s.soundEnabled;
          soundEngine.setMuted(!next);
          if (next && s.bgmEnabled) soundEngine.startBgm();
          return { soundEnabled: next };
        }),
      toggleBgm: () =>
        set((s) => {
          const next = !s.bgmEnabled;
          soundEngine.setBgmEnabled(next);
          if (next && s.soundEnabled) soundEngine.startBgm();
          return { bgmEnabled: next };
        }),
      setPreferredVoice: (name) => {
        soundEngine.setPreferredVoice(name);
        set({ preferredVoice: name });
      },
      setHudOpacity: (hudCompactOpacity) => set({ hudCompactOpacity }),
      toggleHudHidden: () => set((s) => ({ hudHidden: !s.hudHidden })),
      setHairStyle: (hairStyle) => set({ hairStyle }),
      setOutfit: (outfit) => set({ outfit }),

      unlockOutfit: (outfit, cost) => {
        const { yen, unlockedOutfits } = get();
        if (unlockedOutfits.includes(outfit)) {
          set({ outfit });
          return true;
        }
        if (yen < cost) return false;
        set({ yen: yen - cost, unlockedOutfits: [...unlockedOutfits, outfit], outfit });
        return true;
      },

      setTimeOfDay: (timeOfDay) => set({ timeOfDay }),
      setWeather: (weather) => set({ weather }),
      setSeason: (season) => set({ season }),
      setPlayerPos: (playerX, playerY, playerDir) => set({ playerX, playerY, playerDir }),

      teleportTo: (x, y, zone, scene, withFade = false, viaFastTravel = false) => {
        const apply = () =>
          set((s) => {
            const cancelledDelivery = viaFastTravel && s.delivery?.active;
            return {
              teleportTarget: { x, y, zone, scene },
              playerX: x,
              playerY: y,
              sceneLocation: scene ?? 'town',
              isSitting: false,
              sitBenchPos: null,
              delivery: cancelledDelivery ? null : s.delivery,
              toast: cancelledDelivery
                ? 'Misi kurir dibatalkan karena Fast Travel! Jalan kaki untuk mengantar paket.'
                : null,
              currentZone: zone ?? s.currentZone,
              discoveredZones:
                zone && !s.discoveredZones.includes(zone)
                  ? [...s.discoveredZones, zone]
                  : s.discoveredZones,
            };
          });

        if (withFade && typeof window !== 'undefined') {
          set({ transitionFade: true });
          window.setTimeout(() => {
            apply();
            if (get().toast) scheduleToastClear(set);
            window.setTimeout(() => set({ transitionFade: false }), 160);
          }, 180);
        } else {
          apply();
          if (get().toast) scheduleToastClear(set);
        }
      },

      clearTeleport: () => set({ teleportTarget: null }),
      triggerShake: (power) => set({ shakePower: Math.min(8, power) }),
      decayShake: () => set((s) => ({ shakePower: s.shakePower > 0.1 ? s.shakePower * 0.82 : 0 })),
      setCameraOverride: (cameraOverride) => set({ cameraOverride }),

      setCurrentZone: (z) =>
        set((s) => {
          if (s.currentZone === z) return s;
          const isNew = !s.discoveredZones.includes(z);
          return {
            currentZone: z,
            discoveredZones: isNew ? [...s.discoveredZones, z] : s.discoveredZones,
          };
        }),

      setNearbyInteractable: (nearbyInteractable) => set({ nearbyInteractable }),
      setModal: (modal) => set({ modal }),
      closeModal: () => set({ modal: { type: 'none' } }),
      setSitting: (isSitting, benchPos) =>
        set((s) => ({
          isSitting,
          sitBenchPos: isSitting ? benchPos ?? s.sitBenchPos : null,
          radioPlaying: isSitting ? s.radioPlaying : false,
        })),
      toggleRadio: () => set((s) => ({ radioPlaying: !s.radioPlaying })),
      setJoystickInput: (x, y) => set({ joystickInput: { x, y } }),
      setFps: (fps) => set({ fps }),

      clearToast: () => {
        if (toastTimerId !== null && typeof window !== 'undefined') {
          window.clearTimeout(toastTimerId);
          toastTimerId = null;
        }
        set({ toast: null });
      },

      showToast: (msg) => {
        set({ toast: msg });
        scheduleToastClear(set);
      },

      addRewards: (yenDelta, xpDelta) =>
        set((s) => ({
          yen: s.yen + yenDelta,
          xp: s.xp + xpDelta,
          dailyEarnedYen: s.dailyEarnedYen + Math.max(0, yenDelta),
        })),

      recordQuizAnswer: (correct) =>
        set((s) => ({
          dailyTotalAnswers: s.dailyTotalAnswers + 1,
          dailyCorrectAnswers: s.dailyCorrectAnswers + (correct ? 1 : 0),
        })),

      spendYen: (amount) => {
        const s = get();
        if (s.yen < amount) return false;
        set({ yen: s.yen - amount });
        return true;
      },

      adjustEnergy: (delta) => set((s) => ({ energy: Math.max(0, Math.min(100, s.energy + delta)) })),

      tryRingBell: () => {
        const s = get();
        if (s.bellRungDay === s.day) return false;
        set({ bellRungDay: s.day, xp: s.xp + 20 });
        return true;
      },

      tryDrawOmikuji: () => {
        const s = get();
        if (s.omikujiDrawnDay === s.day) return false;
        set({ omikujiDrawnDay: s.day, xp: s.xp + 15 });
        return true;
      },

      tryEatKitchenMeal: () => {
        const s = get();
        if (s.kitchenMealsToday >= 2) return false;
        set({ kitchenMealsToday: s.kitchenMealsToday + 1 });
        return true;
      },

      markNoticeQuizDone: () => {
        const s = get();
        if (s.noticeQuizDoneDay === s.day) return false;
        set({ noticeQuizDoneDay: s.day, xp: s.xp + 25 });
        return true;
      },

      markRadioQuizDone: () => {
        const s = get();
        if (s.radioQuizDoneDay === s.day) return false;
        set({ radioQuizDoneDay: s.day, xp: s.xp + 25 });
        return true;
      },

      addSrsCard: (vocabId) => {
        const s = get();
        if (s.srsCards[vocabId]) return false;
        if (s.dailyNewWords >= 10) return false;
        set({
          dailyNewWords: s.dailyNewWords + 1,
          srsCards: {
            ...s.srsCards,
            [vocabId]: {
              vocabId,
              intervalDays: 1,
              easeFactor: 2.5,
              repetitions: 0,
              nextReviewTimestamp: Date.now() - 1000,
              lastReviewDay: 0,
              mastery: 'new',
            },
          },
        });
        return true;
      },

      reviewSrsCard: (vocabId, correct, kanjiStr) => {
        const s = get();
        const prev = s.srsCards[vocabId] ?? {
          vocabId,
          intervalDays: 1,
          easeFactor: 2.5,
          repetitions: 0,
          nextReviewTimestamp: Date.now(),
          lastReviewDay: 0,
          mastery: 'new' as const,
        };
        const isDue = prev.nextReviewTimestamp <= Date.now();
        const qualityScore = correct ? 4 : 1;
        const ease = Math.max(1.3, prev.easeFactor + (0.1 - (5 - qualityScore) * 0.08));
        const reps = correct ? prev.repetitions + 1 : 0;
        const interval = !correct ? 0.01 : reps <= 1 ? 1 : Math.round(prev.intervalDays * ease);
        const distinctDayBonus = prev.lastReviewDay !== s.day && correct;
        const nextMastery =
          reps >= 3 && distinctDayBonus ? 'mastered' : reps >= 1 ? 'learning' : 'new';
        const awardedXp = isDue ? (correct ? 15 : 5) : 0;

        // Adaptive Furigana: once mastered across days, record kanji as mastered!
        const nextMastered =
          nextMastery === 'mastered' && kanjiStr && !s.masteredKanji.includes(kanjiStr)
            ? [...s.masteredKanji, kanjiStr]
            : s.masteredKanji;

        set({
          xp: s.xp + awardedXp,
          dailyTotalAnswers: s.dailyTotalAnswers + 1,
          dailyCorrectAnswers: s.dailyCorrectAnswers + (correct ? 1 : 0),
          masteredKanji: nextMastered,
          srsCards: {
            ...s.srsCards,
            [vocabId]: {
              vocabId,
              intervalDays: interval,
              easeFactor: ease,
              repetitions: reps,
              nextReviewTimestamp: Date.now() + interval * 86400_000,
              lastReviewDay: s.day,
              mastery: nextMastery,
            },
          },
        });
        return { awardedXp };
      },

      unlockZukan: (id) => {
        const s = get();
        if (s.zukanUnlocked.includes(id)) return false;
        set({ zukanUnlocked: [...s.zukanUnlocked, id], xp: s.xp + 25 });
        return true;
      },

      markChatReplied: (chatId) =>
        set((s) => ({
          repliedChats: s.repliedChats.includes(chatId)
            ? s.repliedChats
            : [...s.repliedChats, chatId],
        })),

      startDelivery: (delivery) => set({ delivery }),

      completeDelivery: () => {
        const s = get();
        if (!s.delivery) return;
        const reward = s.delivery.rewardYen;
        set({
          yen: s.yen + reward,
          xp: s.xp + 45,
          dailyEarnedYen: s.dailyEarnedYen + reward,
          delivery: null,
          shakePower: 3.5,
          toast: `Paket diserahkan ke ${s.delivery.recipientName}! +¥${reward} & +45 XP`,
        });
        scheduleToastClear(set);
      },

      sleepAdvanceDay: () =>
        set((s) => {
          const nextDay = s.day + 1;
          const prevDays = (s.daysInSeason ?? 1) + 1;
          const curLen = s.seasonLength ?? 3;
          let nextSeason = s.season;
          let nextDaysInSeason = prevDays;
          let nextSeasonLen = curLen;
          if (prevDays > curLen) {
            const curIdx = SEASONS.indexOf(s.season);
            nextSeason = SEASONS[(curIdx + 1) % SEASONS.length];
            nextDaysInSeason = 1;
            nextSeasonLen = 3 + Math.floor(Math.random() * 3); // 3 to 5 days per season!
          }
          const nextWeather = pickRandomWeatherForSeason(nextSeason, s.weather);
          const updatedCards: Record<string, SRSCardState> = {};
          for (const [k, card] of Object.entries(s.srsCards)) {
            updatedCards[k] = {
              ...card,
              nextReviewTimestamp: card.nextReviewTimestamp - 86400_000,
            };
          }
          return {
            day: nextDay,
            daysInSeason: nextDaysInSeason,
            seasonLength: nextSeasonLen,
            timeOfDay: 'morning',
            season: nextSeason,
            weather: nextWeather,
            energy: 100,
            dailyNewWords: 0,
            dailyEarnedYen: 0,
            dailyCorrectAnswers: 0,
            dailyTotalAnswers: 0,
            kitchenMealsToday: 0,
            srsCards: updatedCards,
            questStep: s.questStep === 4 ? 5 : s.questStep,
            modal: { type: 'none' },
          };
        }),

      openBaito: (baito) => set({ modal: { type: 'baito', payload: { baito } } }),
    }),
    {
      name: 'sakuramachi-pixel-v6',
      partialize: (s) => ({
        hasSave: s.hasSave,
        playerName: s.playerName,
        gender: s.gender,
        hairStyle: s.hairStyle,
        hairColor: s.hairColor,
        eyeColor: s.eyeColor,
        outfit: s.outfit,
        unlockedOutfits: s.unlockedOutfits,
        level: s.level,
        showFurigana: s.showFurigana,
        showRomaji: s.showRomaji,
        textScale: s.textScale,
        labelMode: s.labelMode,
        quality: s.quality,
        soundEnabled: s.soundEnabled,
        bgmEnabled: s.bgmEnabled,
        preferredVoice: s.preferredVoice,
        hudCompactOpacity: s.hudCompactOpacity,
        day: s.day,
        daysInSeason: s.daysInSeason,
        seasonLength: s.seasonLength,
        timeOfDay: s.timeOfDay,
        weather: s.weather,
        season: s.season,
        yen: s.yen,
        energy: s.energy,
        xp: s.xp,
        questStep: s.questStep,
        sceneLocation: s.sceneLocation,
        playerX: s.playerX,
        playerY: s.playerY,
        playerDir: s.playerDir,
        currentZone: s.currentZone,
        discoveredZones: s.discoveredZones,
        zukanUnlocked: s.zukanUnlocked,
        srsCards: s.srsCards,
        masteredKanji: s.masteredKanji,
        repliedChats: s.repliedChats,
        dailyNewWords: s.dailyNewWords,
        dailyEarnedYen: s.dailyEarnedYen,
        dailyCorrectAnswers: s.dailyCorrectAnswers,
        dailyTotalAnswers: s.dailyTotalAnswers,
        bellRungDay: s.bellRungDay,
        omikujiDrawnDay: s.omikujiDrawnDay,
        kitchenMealsToday: s.kitchenMealsToday,
        noticeQuizDoneDay: s.noticeQuizDoneDay,
        radioQuizDoneDay: s.radioQuizDoneDay,
        delivery: s.delivery,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        if (state.sceneLocation !== 'town') {
          const outOfRoom = state.playerX < 4.3 || state.playerX > 15.7 || state.playerY < 5.1 || state.playerY > 13.5;
          if (outOfRoom) {
            state.playerX = 10;
            state.playerY = state.sceneLocation === 'apato_interior' ? 12.2 : 5.5;
          }
        }
      },
    }
  )
);
