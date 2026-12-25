import { useCallback, useEffect } from 'react';
import { useGameStore } from './store/useGameStore';
import { PixelCanvas } from './pixel/PixelCanvas';
import { StartScreen } from './components/StartScreen';
import { HUD } from './components/HUD';
import { Modals } from './components/Modals';
import { soundEngine } from './utils/audio';
import type {
  JapaneseLevel,
  OutfitId,
  SceneLocation,
  Season,
  TimeOfDay,
  Weather,
  WorldInteractable,
  ZoneId,
} from './types/game';

declare global {
  interface Window {
    __SAKURAMACHI_DEBUG__?: {
      start: (level?: JapaneseLevel) => void;
      setLevel: (level: JapaneseLevel) => void;
      setAtmosphere: (cfg: { time?: TimeOfDay; weather?: Weather; season?: Season }) => void;
      teleport: (x: number, y: number, zone?: ZoneId, scene?: SceneLocation) => void;
      setCamera: (x: number, y: number, zoom?: number) => void;
      clearCamera: () => void;
      setOutfit: (o: OutfitId) => void;
      sitAt: (x: number, y: number) => void;
      standUp: () => void;
      openDialogue: (npcId: string) => void;
      openWardrobe: () => void;
      openExam: () => void;
      openSumaho: (app?: 'home' | 'map' | 'weather' | 'chat' | 'zukan' | 'settings') => void;
      closeModal: () => void;
    };
  }
}

export default function App() {
  const started = useGameStore((s) => s.started);
  const weather = useGameStore((s) => s.weather);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const bgmEnabled = useGameStore((s) => s.bgmEnabled);
  const preferredVoice = useGameStore((s) => s.preferredVoice);
  const transitionFade = useGameStore((s) => s.transitionFade);

  useEffect(() => {
    soundEngine.setMuted(!soundEnabled);
    soundEngine.setBgmEnabled(bgmEnabled);
    if (preferredVoice) soundEngine.setPreferredVoice(preferredVoice);
    soundEngine.setRainAmbience(started && soundEnabled && weather === 'rain');
    if (started && soundEnabled && bgmEnabled) {
      soundEngine.startBgm();
    }
  }, [started, soundEnabled, bgmEnabled, preferredVoice, weather]);

  useEffect(() => {
    window.__SAKURAMACHI_DEBUG__ = {
      start: (level = 'N5') =>
        useGameStore.getState().startNewGame({
          playerName: 'Yuki',
          gender: 'female',
          hairStyle: 'long_straight',
          hairColor: '#4A2C2A',
          eyeColor: '#5B408C',
          outfit: 'summer_uniform',
          level,
          showRomaji: true,
        }),
      setLevel: (level) => useGameStore.getState().setLevel(level),
      setAtmosphere: ({ time, weather: w, season }) => {
        const st = useGameStore.getState();
        if (time) st.setTimeOfDay(time);
        if (w) st.setWeather(w);
        if (season) st.setSeason(season);
      },
      teleport: (x, y, zone, scene) => useGameStore.getState().teleportTo(x, y, zone, scene, false, false),
      setCamera: (x, y, zoom) => useGameStore.getState().setCameraOverride({ x, y, zoom }),
      clearCamera: () => useGameStore.getState().setCameraOverride(null),
      setOutfit: (o) => useGameStore.getState().setOutfit(o),
      sitAt: (x, y) => useGameStore.getState().setSitting(true, { x, y }),
      standUp: () => useGameStore.getState().setSitting(false),
      openDialogue: (npcId) => useGameStore.getState().setModal({ type: 'dialogue', payload: { npcId } }),
      openWardrobe: () => useGameStore.getState().setModal({ type: 'wardrobe' }),
      openExam: () => useGameStore.getState().setModal({ type: 'exam' }),
      openSumaho: (app = 'home') => useGameStore.getState().setModal({ type: 'sumaho', payload: { app } }),
      closeModal: () => useGameStore.getState().closeModal(),
    };
    return () => {
      delete window.__SAKURAMACHI_DEBUG__;
    };
  }, []);

  const handleInteract = useCallback((item: WorldInteractable) => {
    const st = useGameStore.getState();

    switch (item.actionType) {
      case 'enter_apato':
        soundEngine.playChime(523, 0.22);
        st.teleportTo(10, 12.2, 'apato', 'apato_interior', true);
        st.showToast('Masuk ke Kamar Apato Sakurasou (ただいま！)');
        break;
      case 'exit_apato':
        soundEngine.playChime(440, 0.22);
        st.teleportTo(14.5, 39.8, 'apato', 'town', true);
        st.showToast('Keluar ke Jalan Sakuramachi (いってきます！)');
        break;
      case 'wardrobe':
        st.setModal({ type: 'wardrobe' });
        break;
      case 'study_desk':
        st.setModal({ type: 'study_desk' });
        break;
      case 'kitchen':
        st.setModal({ type: 'kitchen' });
        break;
      case 'bed_sleep':
        st.setModal({ type: 'sleep_summary' });
        break;
      case 'vending':
        st.setModal({ type: 'vending' });
        break;
      case 'notice_board':
        st.setModal({ type: 'notice_board' });
        break;
      case 'omikuji':
        st.setModal({ type: 'omikuji' });
        break;
      case 'ema_board':
        st.setModal({ type: 'ema_board' });
        break;
      case 'shrine_bell': {
        soundEngine.playShrineBell();
        st.triggerShake(4.0);
        const rewarded = st.tryRingBell();
        st.showToast(
          rewarded
            ? 'Lonceng Kuil Sakurayama bergema... (+20 XP)'
            : 'Lonceng kuil bergema tenang. (Bonus XP lonceng 1x per hari)'
        );
        break;
      }
      case 'sit_chill':
        if (item.id === 'viewpoint_binoculars') {
          soundEngine.playChime(660, 0.25);
          st.setModal({ type: 'panorama' });
        } else {
          st.setSitting(true, { x: item.x, y: item.y });
          st.showToast('Duduk santai · Dengarkan siaran Radio Sakuramachi!');
        }
        break;
      case 'npc_talk':
        st.setModal({ type: 'dialogue', payload: { npcId: item.npcId ?? 'tanaka' } });
        break;
      case 'enter_konbini':
        soundEngine.playChime(587, 0.22);
        st.teleportTo(10, 5.5, 'shotengai', 'konbini_interior', true);
        st.showToast('Shift Konbini dimulai! Kamu berdiri di belakang kasir (いらっしゃいませ！)');
        break;
      case 'enter_ramen':
        soundEngine.playChime(523, 0.22);
        st.teleportTo(10, 5.5, 'shotengai', 'ramen_interior', true);
        st.showToast('Masuk ke Kedai Ramen Hanabi!');
        break;
      case 'enter_cafe':
        soundEngine.playChime(659, 0.22);
        st.teleportTo(10, 5.5, 'shotengai', 'cafe_interior', true);
        st.showToast('Masuk ke Kafe Kissaten Komorebi!');
        break;
      case 'enter_bookstore':
        soundEngine.playChime(554, 0.22);
        st.teleportTo(10, 5.5, 'shotengai', 'bookstore_interior', true);
        st.showToast('Masuk ke Toko Buku Aozora!');
        break;
      case 'exit_shop': {
        soundEngine.playChime(440, 0.2);
        const exitMap: Record<string, [number, number]> = {
          konbini_interior: [30.5, 39.8],
          ramen_interior: [42.5, 39.8],
          cafe_interior: [54.5, 39.8],
          bookstore_interior: [43.0, 46.6],
        };
        const [ex, ey] = exitMap[st.sceneLocation] ?? [42.5, 39.8];
        st.teleportTo(ex, ey, 'shotengai', 'town', true);
        break;
      }
      case 'baito_konbini':
        st.openBaito('konbini');
        break;
      case 'baito_ramen':
        st.openBaito('ramen');
        break;
      case 'baito_cafe':
        st.openBaito('cafe');
        break;
      case 'baito_bookstore':
        st.openBaito('bookstore');
        break;
      case 'baito_delivery':
        st.openBaito('delivery');
        break;
    }
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#16111E]">
      <PixelCanvas onInteract={handleInteract} />
      {!started ? <StartScreen /> : <HUD onInteract={handleInteract} />}
      <Modals />

      <div
        className={`fixed inset-0 z-50 bg-[#120d1a] pointer-events-none transition-opacity duration-200 ${
          transitionFade ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
