import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ClipboardCheck,
  Play,
  RotateCw,
  Scissors,
  Shirt,
  Sparkles,
  User,
} from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { drawPixelCharacter } from '../pixel/pixelSprites';
import { PLACEMENT_QUESTIONS } from '../data/curriculum';
import { Tooltip } from './Tooltip';
import { soundEngine } from '../utils/audio';
import type { FacingDir, Gender, HairStyleId, JapaneseLevel, OutfitId } from '../types/game';

const FEMALE_HAIRSTYLES: Array<{ id: HairStyleId; label: string }> = [
  { id: 'long_straight', label: 'Panjang' },
  { id: 'twin_tails', label: 'Kuncir Dua' },
  { id: 'bob_cut', label: 'Bob Pendek' },
  { id: 'ponytail', label: 'Kuncir Kuda' },
];

const MALE_HAIRSTYLES: Array<{ id: HairStyleId; label: string }> = [
  { id: 'short_spiky', label: 'Spiky Rapi' },
  { id: 'side_part', label: 'Belah Samping' },
  { id: 'messy_fluffy', label: 'Fluffy Anime' },
  { id: 'slick_back', label: 'Belah Belakang' },
];

const HAIR_SWATCHES = [
  { label: 'Espresso', hex: '#281E1E' },
  { label: 'Chestnut', hex: '#4A2C2A' },
  { label: 'Auburn', hex: '#8A4832' },
  { label: 'Honey Gold', hex: '#C79B52' },
  { label: 'Indigo', hex: '#2E3B66' },
  { label: 'Sakura Rose', hex: '#B55B75' },
  { label: 'Lavender', hex: '#7B68A8' },
  { label: 'Silver Ash', hex: '#8D95A8' },
];

const EYE_SWATCHES = [
  { label: 'Violet', hex: '#5B408C' },
  { label: 'Ocean', hex: '#2F6690' },
  { label: 'Amber', hex: '#A66A2C' },
  { label: 'Emerald', hex: '#2F7A5E' },
  { label: 'Crimson', hex: '#9E3348' },
  { label: 'Onyx', hex: '#262430' },
];

const OUTFIT_STARTERS: Array<{ id: OutfitId; label: string }> = [
  { id: 'summer_uniform', label: 'Seragam' },
  { id: 'casual_jacket', label: 'Kasual' },
];

const LEVELS: Array<{ id: JapaneseLevel; label: string; desc: string }> = [
  { id: 'KANA', label: 'Kana', desc: 'Nol Kanji · Hiragana & Katakana' },
  { id: 'N5', label: 'JLPT N5', desc: 'Dasar + Furigana' },
  { id: 'N4', label: 'JLPT N4', desc: 'Harian + Furigana' },
  { id: 'N3', label: 'JLPT N3', desc: 'Menengah + Furigana' },
  { id: 'N2', label: 'JLPT N2', desc: 'Lanjut + Keigo' },
  { id: 'N1', label: 'JLPT N1', desc: 'Mahir · Tanpa Furigana' },
];

const DIRS: FacingDir[] = ['down', 'right', 'up', 'left'];

function PixelCharacterStage({
  gender,
  hairStyle,
  hairColor,
  eyeColor,
  outfit,
  dir,
  onRotate,
}: {
  gender: Gender;
  hairStyle: HairStyleId;
  hairColor: string;
  eyeColor: string;
  outfit: OutfitId;
  dir: FacingDir;
  onRotate: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const render = (now: number) => {
      const c = ref.current;
      if (c) {
        const ctx = c.getContext('2d')!;
        ctx.imageSmoothingEnabled = false;
        ctx.clearRect(0, 0, c.width, c.height);
        const t = (now - start) / 1000;
        const frame = Math.floor(t * 4.5) % 4;

        const bg = ctx.createLinearGradient(0, 0, 0, c.height);
        bg.addColorStop(0, '#2c2040');
        bg.addColorStop(1, '#1a1326');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, c.width, c.height);

        ctx.fillStyle = '#3b2d52';
        ctx.fillRect(16, 102, 96, 18);
        ctx.fillStyle = '#5c467d';
        ctx.fillRect(22, 99, 84, 6);

        ctx.save();
        ctx.scale(3.8, 3.8);
        drawPixelCharacter(ctx, 16.8, 29.8, dir, frame, t, {
          role: 'player',
          gender,
          hairStyle,
          hairColor,
          eyeColor,
          outfit,
        });
        ctx.restore();
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, [gender, hairStyle, hairColor, eyeColor, outfit, dir]);

  return (
    <div className="relative w-32 h-32 rounded-xl overflow-hidden border-2 border-[#FFB7C5]/50 shadow-inner shrink-0">
      <canvas ref={ref} width={128} height={128} className="pixel-canvas w-32 h-32" />
      <Tooltip label="Putar arah karakter" position="left">
        <button
          type="button"
          onClick={onRotate}
          aria-label="Putar karakter"
          className="btn-micro absolute bottom-1.5 right-1.5 p-1.5 rounded-lg bg-[#16111E]/90 border border-white/25 text-[#FFB7C5]"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>
      </Tooltip>
    </div>
  );
}

export function StartScreen() {
  const hasSave = useGameStore((s) => s.hasSave);
  const savedName = useGameStore((s) => s.playerName);
  const savedDay = useGameStore((s) => s.day);
  const savedLevel = useGameStore((s) => s.level);
  const savedYen = useGameStore((s) => s.yen);
  const savedXp = useGameStore((s) => s.xp);
  const continueSavedGame = useGameStore((s) => s.continueSavedGame);
  const startNewGame = useGameStore((s) => s.startNewGame);

  const [mode, setMode] = useState<'menu' | 'creator' | 'placement'>(hasSave ? 'menu' : 'creator');
  const [confirmOverwrite, setConfirmOverwrite] = useState(false);

  const [playerName, setPlayerName] = useState('Yuki');
  const [gender, setGender] = useState<Gender>('female');
  const [hairStyle, setHairStyle] = useState<HairStyleId>('long_straight');
  const [hairColor, setHairColor] = useState('#4A2C2A');
  const [eyeColor, setEyeColor] = useState('#5B408C');
  const [outfit, setOutfit] = useState<OutfitId>('summer_uniform');
  const [level, setLevel] = useState<JapaneseLevel>('KANA');
  const [showRomaji, setShowRomaji] = useState(true);
  const [dirIdx, setDirIdx] = useState(0);

  const [quizStep, setQuizStep] = useState(0);
  const [recommendedLevel, setRecommendedLevel] = useState<JapaneseLevel>('KANA');

  const hairOptions = gender === 'female' ? FEMALE_HAIRSTYLES : MALE_HAIRSTYLES;

  const switchGender = (nextGender: Gender) => {
    soundEngine.playUiClick();
    setGender(nextGender);
    setHairStyle(nextGender === 'female' ? 'long_straight' : 'short_spiky');
  };

  const handleConfirmStartNew = () => {
    soundEngine.playChime(660, 0.25);
    startNewGame({ playerName, gender, hairStyle, hairColor, eyeColor, outfit, level, showRomaji });
  };

  return (
    <div className="fixed inset-0 z-30 flex flex-col lg:flex-row items-center justify-between p-4 sm:p-8 gap-6 pointer-events-none">
      <div
        className="fixed inset-0 -z-10 pointer-events-none"
        style={{
          background:
            'linear-gradient(98deg, rgba(14, 10, 22, 0.92) 0%, rgba(14, 10, 22, 0.68) 44%, rgba(14, 10, 22, 0.16) 72%, rgba(14, 10, 22, 0.48) 100%)',
        }}
      />

      <div className="pointer-events-none flex flex-col items-start max-w-md lg:pl-6 mt-2 lg:mt-0">
        <div className="rpg-pill inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-jp tracking-wider text-[#FFB7C5]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>さくらまち デイズ</span>
        </div>
        <h1
          className="mt-3 text-4xl sm:text-5xl font-bold font-jp tracking-tight text-[#FFF8FA]"
          style={{ textShadow: '0 4px 0 #16111E, 0 10px 28px rgba(8,4,16,0.92)' }}
        >
          Sakuramachi Days
        </h1>
        <div className="mt-2 h-1 w-24 rounded-full bg-gradient-to-r from-[#FFB7C5] to-[#A2E4F5]" />
        <p className="mt-3 text-xs sm:text-sm text-[#F0EAF8] max-w-sm leading-relaxed hidden sm:block">
          Belajar bahasa Jepang terpandu dari nol (Hiragana/Katakana) hingga JLPT N1 sambil menjalani kehidupan pelajar, kerja sambilan (baito), dan menjelajahi 8 zona kota Jepang.
        </p>
      </div>

      <div className="rpg-panel pointer-events-auto w-full max-w-md rounded-2xl p-4 sm:p-5 text-[#F8F6FA] max-h-[88vh] overflow-y-auto animate-panel-pop">
        {mode === 'menu' && hasSave ? (
          <div className="space-y-4">
            <div>
              <div className="font-jp text-sm font-bold text-[#FFB7C5]">セーブデータ · Progres Tersimpan</div>
              <p className="text-xs text-white/75 mt-0.5">Lanjutkan petualanganmu atau buat karakter pelajar baru.</p>
            </div>

            <div className="p-3.5 rounded-xl bg-white/5 border border-[#FFB7C5]/35 flex items-center justify-between">
              <div>
                <div className="text-sm font-bold text-[#F8F6FA]">{savedName}</div>
                <div className="text-xs text-[#E2D1F9]/85 mt-0.5">
                  Hari {savedDay} · Level {savedLevel} · ¥{savedYen.toLocaleString()} · {savedXp} XP
                </div>
              </div>
              <span className="text-[10px] font-jp px-2 py-0.5 rounded bg-[#A2E4F5]/15 text-[#A2E4F5]">
                Tersimpan
              </span>
            </div>

            <button
              data-testid="continue-game-btn"
              onClick={() => {
                soundEngine.playChime(660, 0.25);
                continueSavedGame();
              }}
              className="btn-micro w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#FFB7C5] hover:bg-[#ffc7d2] text-[#16111E] font-bold text-sm shadow-lg"
            >
              <Play className="w-4 h-4" /> Lanjutkan Petualangan
            </button>

            <button
              onClick={() => {
                soundEngine.playUiClick();
                setConfirmOverwrite(true);
              }}
              className="btn-micro w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white/85"
            >
              Mulai Game Baru
            </button>

            {confirmOverwrite && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/45 space-y-2.5 animate-panel-pop">
                <p className="text-xs text-rose-100">
                  Mulai Game Baru akan menimpa progres milik <strong>{savedName}</strong> (Hari {savedDay}). Yakin lanjut?
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setConfirmOverwrite(false);
                      setMode('creator');
                    }}
                    className="btn-micro flex-1 py-1.5 rounded-lg bg-rose-500 text-white text-xs font-bold"
                  >
                    Ya, Buat Baru
                  </button>
                  <button
                    onClick={() => setConfirmOverwrite(false)}
                    className="btn-micro flex-1 py-1.5 rounded-lg bg-white/10 text-xs"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : mode === 'placement' ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div className="font-jp text-sm font-bold text-[#A2E4F5]">実力テスト · Tes Penempatan Level</div>
              <span className="text-xs text-white/60">
                {quizStep + 1} / {PLACEMENT_QUESTIONS.length}
              </span>
            </div>
            <p className="text-sm font-medium text-[#F8F6FA] leading-relaxed">
              {PLACEMENT_QUESTIONS[quizStep].q}
            </p>
            <div className="space-y-2">
              {PLACEMENT_QUESTIONS[quizStep].options.map((op, i) => (
                <button
                  key={i}
                  onClick={() => {
                    soundEngine.playUiClick();
                    const picked = op.level;
                    if (op.score === 0 || quizStep + 1 >= PLACEMENT_QUESTIONS.length) {
                      const finalLv = op.score === 0 ? picked : op.level;
                      setLevel(finalLv);
                      setShowRomaji(finalLv === 'KANA');
                      setRecommendedLevel(finalLv);
                      setQuizStep(0);
                      setMode('creator');
                    } else {
                      setRecommendedLevel(picked);
                      setQuizStep(quizStep + 1);
                    }
                  }}
                  className="btn-micro w-full text-left p-3 rounded-xl bg-white/5 hover:bg-[#A2E4F5]/20 border border-white/15 text-xs font-medium"
                >
                  {op.label}
                </button>
              ))}
            </div>
            <button onClick={() => setMode('creator')} className="text-xs text-white/60 hover:text-white underline">
              Kembali pilih manual
            </button>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between pb-2.5 border-b border-white/10">
              <div>
                <div className="font-jp text-sm font-bold text-[#FFB7C5]">Registrasi Pelajar Baru</div>
                <div className="text-[11px] text-[#E2D1F9]/75">Rekomendasi aktif: Level {recommendedLevel}</div>
              </div>
              {hasSave && (
                <button onClick={() => setMode('menu')} className="text-[11px] px-2 py-0.5 rounded bg-white/10 text-white/80">
                  Kembali
                </button>
              )}
            </div>

            <div className="mt-2.5">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-[#E2D1F9]/80">
                Nama Panggilan
              </label>
              <input
                type="text"
                maxLength={16}
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Masukkan namamu..."
                className="mt-1 w-full px-3 py-1.5 rounded-xl bg-[#140F1C] border border-white/15 focus:border-[#FFB7C5] focus:outline-none text-sm text-[#F8F6FA] font-medium"
              />
            </div>

            <div className="mt-3 flex items-center gap-3">
              <PixelCharacterStage
                gender={gender}
                hairStyle={hairStyle}
                hairColor={hairColor}
                eyeColor={eyeColor}
                outfit={outfit}
                dir={DIRS[dirIdx]}
                onRotate={() => {
                  soundEngine.playUiClick();
                  setDirIdx((d) => (d + 1) % DIRS.length);
                }}
              />
              <div className="flex-1 space-y-2 min-w-0">
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      { id: 'female', label: 'Cewek' },
                      { id: 'male', label: 'Cowok' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => switchGender(opt.id)}
                      className={`btn-micro flex items-center justify-center gap-1 py-1.5 rounded-lg border text-xs font-semibold ${
                        gender === opt.id
                          ? 'bg-[#FFB7C5]/20 border-[#FFB7C5] text-[#F8F6FA]'
                          : 'bg-white/5 border-white/10 text-white/70'
                      }`}
                    >
                      <User className="w-3.5 h-3.5" /> {opt.label}
                    </button>
                  ))}
                </div>

                {/* Gender-Specific Hair Style Selector! */}
                <div>
                  <div className="flex items-center gap-1 text-[10px] text-[#E2D1F9]/80 mb-1">
                    <Scissors className="w-3 h-3 text-[#FFB7C5]" /> Model Rambut ({gender === 'female' ? 'Cewek' : 'Cowok'})
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {hairOptions.map((hs) => (
                      <button
                        key={hs.id}
                        onClick={() => {
                          soundEngine.playUiClick();
                          setHairStyle(hs.id);
                        }}
                        className={`btn-micro py-1 px-1.5 rounded-lg border text-[10.5px] font-medium truncate ${
                          hairStyle === hs.id
                            ? 'bg-[#E2D1F9]/25 border-[#E2D1F9] text-white'
                            : 'bg-white/5 border-white/10 text-white/70'
                        }`}
                      >
                        {hs.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  {OUTFIT_STARTERS.map((o) => (
                    <button
                      key={o.id}
                      onClick={() => {
                        soundEngine.playUiClick();
                        setOutfit(o.id);
                      }}
                      className={`btn-micro flex items-center justify-center gap-1 py-1 rounded-lg border text-[10.5px] font-medium ${
                        outfit === o.id
                          ? 'bg-[#A2E4F5]/20 border-[#A2E4F5] text-[#A2E4F5]'
                          : 'bg-white/5 border-white/10 text-white/70'
                      }`}
                    >
                      <Shirt className="w-3 h-3" /> {o.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Expanded 8 Hair Colors + 6 Eye Colors */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-1.5">
                {HAIR_SWATCHES.map((sw) => (
                  <Tooltip key={sw.hex} label={`Rambut: ${sw.label}`}>
                    <button
                      onClick={() => {
                        soundEngine.playUiClick();
                        setHairColor(sw.hex);
                      }}
                      aria-label={`Rambut ${sw.label}`}
                      className={`w-4 h-4 rounded-full transition-transform ${
                        hairColor === sw.hex ? 'ring-2 ring-[#FFB7C5] scale-110' : 'border border-white/25'
                      }`}
                      style={{ backgroundColor: sw.hex }}
                    />
                  </Tooltip>
                ))}
              </div>
              <div className="flex items-center gap-1 pl-2 border-l border-white/15">
                {EYE_SWATCHES.map((sw) => (
                  <Tooltip key={sw.hex} label={`Mata: ${sw.label}`}>
                    <button
                      onClick={() => {
                        soundEngine.playUiClick();
                        setEyeColor(sw.hex);
                      }}
                      aria-label={`Mata ${sw.label}`}
                      className={`w-3.5 h-3.5 rounded-sm transition-transform ${
                        eyeColor === sw.hex ? 'ring-2 ring-[#A2E4F5] scale-110' : 'border border-white/25'
                      }`}
                      style={{ backgroundColor: sw.hex }}
                    />
                  </Tooltip>
                ))}
              </div>
            </div>

            {/* 6 Explicit Levels (KANA -> N1) + Placement Test */}
            <div className="mt-3">
              <div className="flex items-center justify-between gap-2">
                <label className="text-[11px] font-semibold uppercase tracking-wider text-[#E2D1F9]/80">
                  Level Awal (6 Tingkat)
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setQuizStep(0);
                      setMode('placement');
                    }}
                    className="btn-micro inline-flex items-center gap-1 text-[10.5px] px-2 py-0.5 rounded-full bg-[#E2D1F9]/15 border border-[#E2D1F9]/40 text-[#E2D1F9]"
                  >
                    <ClipboardCheck className="w-3 h-3" /> Tes Level
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playUiClick();
                      setShowRomaji((v) => !v);
                    }}
                    className={`text-[10.5px] px-2 py-0.5 rounded-full border ${
                      showRomaji
                        ? 'bg-[#A2E4F5]/20 border-[#A2E4F5]/60 text-[#A2E4F5]'
                        : 'bg-white/5 border-white/15 text-white/60'
                    }`}
                  >
                    Romaji: {showRomaji ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                {LEVELS.map((lv) => {
                  const active = level === lv.id;
                  return (
                    <button
                      key={lv.id}
                      onClick={() => {
                        soundEngine.playUiClick();
                        setLevel(lv.id);
                        setShowRomaji(lv.id === 'KANA');
                      }}
                      className={`btn-micro p-2 rounded-xl border text-left ${
                        active
                          ? 'bg-[#FFB7C5]/20 border-[#FFB7C5] text-[#F8F6FA]'
                          : 'bg-white/5 border-white/10 text-white/80 hover:bg-white/10'
                      }`}
                    >
                      <div className="text-xs font-bold text-[#FFB7C5]">{lv.label}</div>
                      <div className="text-[9.5px] text-white/70 leading-tight mt-0.5">{lv.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              data-testid="start-game-btn"
              onClick={handleConfirmStartNew}
              className="btn-micro mt-3.5 w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#FFB7C5] hover:bg-[#ffc7d2] text-[#16111E] font-bold text-sm shadow-lg"
            >
              <span>Mulai Belajar di Sakuramachi</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
