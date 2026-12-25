import { useState } from 'react';
import { Volume2, BookmarkPlus, X, Snail } from 'lucide-react';
import type { FuriganaToken } from '../types/game';
import { VOCAB_MAP } from '../data/curriculum';
import { useGameStore } from '../store/useGameStore';
import { soundEngine } from '../utils/audio';

function detectScriptBadge(str: string): { label: string; cls: string } {
  if (/[一-龯]/.test(str)) return { label: 'Kanji', cls: 'bg-[#FFB7C5]/20 text-[#FFB7C5]' };
  if (/[゠-ヿ]/.test(str)) return { label: 'Katakana', cls: 'bg-[#A2E4F5]/20 text-[#A2E4F5]' };
  return { label: 'Hiragana', cls: 'bg-[#E2D1F9]/20 text-[#E2D1F9]' };
}

export function JapaneseText({
  tokens,
  romaji,
  className = '',
  interactive = true,
  hideRomaji = false,
  compact = false,
}: {
  tokens: FuriganaToken[];
  romaji?: string;
  className?: string;
  interactive?: boolean;
  hideRomaji?: boolean;
  compact?: boolean;
}) {
  const showFurigana = useGameStore((s) => s.showFurigana);
  const showRomaji = useGameStore((s) => s.showRomaji);
  const textScale = useGameStore((s) => s.textScale);
  const masteredKanji = useGameStore((s) => s.masteredKanji);
  const addSrsCard = useGameStore((s) => s.addSrsCard);
  const showToast = useGameStore((s) => s.showToast);

  const [selected, setSelected] = useState<FuriganaToken | null>(null);
  const vocab = selected?.vocabId ? VOCAB_MAP[selected.vocabId] : null;
  const badge = selected ? detectScriptBadge(selected.surface) : null;
  const resolvedMeaning = vocab?.meaningId ?? selected?.meaningId;

  const scaleCls = compact
    ? 'text-base sm:text-lg leading-loose'
    : textScale === 'xl'
      ? 'jp-scale-xl'
      : textScale === 'large'
        ? 'jp-scale-large'
        : 'jp-scale-normal';

  return (
    <div className="relative">
      <div className={`font-jp text-[#F8F6FA] ${scaleCls} ${className}`}>
        {(tokens ?? []).map((tk, i) => {
          const clickable = interactive && !!(tk.vocabId || tk.reading || tk.meaningId);
          // Adaptive Furigana: hide ruby ONLY on Kanji already proven mastered across days (unless user hovers/taps!)
          const isMastered = masteredKanji.includes(tk.surface);
          const renderRuby = Boolean(tk.reading && showFurigana && !isMastered);

          return (
            <span
              key={i}
              onClick={() => {
                if (clickable) {
                  soundEngine.playUiClick();
                  setSelected(tk);
                }
              }}
              className={
                clickable
                  ? 'cursor-pointer rounded px-0.5 transition-colors hover:bg-[#FFB7C5]/20 border-b border-dotted border-[#FFB7C5]/55'
                  : undefined
              }
            >
              {renderRuby ? (
                <ruby>
                  {tk.surface}
                  <rt>{tk.reading}</rt>
                </ruby>
              ) : (
                tk.surface
              )}
            </span>
          );
        })}
      </div>

      {showRomaji && !hideRomaji && romaji && (
        <p className="mt-1 text-xs sm:text-sm text-[#A2E4F5] tracking-wide font-sans font-medium">{romaji}</p>
      )}

      {selected && (
        <div className="mt-2.5 p-3.5 rounded-xl bg-[#211A2C] border border-[#FFB7C5]/45 shadow-xl animate-panel-pop">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xl font-bold font-jp text-[#FFB7C5]">{selected.surface.trim()}</span>
                {badge && (
                  <span className={`text-[10.5px] px-2 py-0.5 rounded font-semibold ${badge.cls}`}>
                    {badge.label}
                  </span>
                )}
                {(selected.reading || vocab?.kana) && (
                  <span className="text-sm font-jp text-[#E2D1F9]">{selected.reading ?? vocab?.kana}</span>
                )}
                {(selected.romaji || vocab?.romaji) && (
                  <span className="text-xs text-[#A2E4F5]">({selected.romaji ?? vocab?.romaji})</span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-[#F8F6FA]/95 mt-1">
                {resolvedMeaning ?? 'Kata frasa / partikel kalimat bahasa Jepang.'}
              </p>
            </div>
            <button
              onClick={() => setSelected(null)}
              className="p-1 rounded-lg hover:bg-white/10 text-white/70"
              aria-label="Tutup kamus mini"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2 mt-2.5">
            <button
              onClick={() => soundEngine.speakJapanese(selected.reading ?? selected.surface)}
              className="btn-micro flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-[#A2E4F5] font-semibold"
            >
              <Volume2 className="w-3.5 h-3.5" /> Dengar
            </button>
            <button
              onClick={() => soundEngine.speakSlow(selected.reading ?? selected.surface)}
              className="btn-micro flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs text-[#E2D1F9] font-semibold"
            >
              <Snail className="w-3.5 h-3.5" /> Pelan
            </button>
            {vocab && (
              <button
                onClick={() => {
                  const added = addSrsCard(vocab.id);
                  soundEngine.playChime(660, 0.22);
                  showToast(
                    added
                      ? `"${vocab.kanji}" disimpan ke dek SRS!`
                      : `"${vocab.kanji}" sudah ada di dek SRS.`
                  );
                }}
                className="btn-micro flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFB7C5]/20 hover:bg-[#FFB7C5]/30 text-xs text-[#FFB7C5] font-semibold"
              >
                <BookmarkPlus className="w-3.5 h-3.5" /> Simpan ke SRS
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
