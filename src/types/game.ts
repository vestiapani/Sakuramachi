export type JapaneseLevel = 'KANA' | 'N5' | 'N4' | 'N3' | 'N2' | 'N1';
export type ContentBand = 'KANA' | 'N5_N3' | 'N2_N1';
export type TextScale = 'normal' | 'large' | 'xl';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Weather = 'clear' | 'cloudy' | 'rain' | 'snow';
export type TimeOfDay = 'morning' | 'day' | 'blue_hour' | 'night';
export type QualityPreset = 'low' | 'medium' | 'high';
export type Gender = 'female' | 'male';
export type HairStyleId =
  | 'long_straight'
  | 'twin_tails'
  | 'bob_cut'
  | 'ponytail'
  | 'short_spiky'
  | 'side_part'
  | 'messy_fluffy'
  | 'slick_back';

export type OutfitId =
  | 'summer_uniform'
  | 'casual_jacket'
  | 'winter_blazer'
  | 'hoodie_street'
  | 'cafe_apron'
  | 'track_jersey'
  | 'festival_yukata'
  | 'shrine_hakama'
  | 'trench_autumn'
  | 'cyber_kimono';
export type LabelMode = 'always' | 'proximity' | 'off';
export type FacingDir = 'down' | 'up' | 'left' | 'right';
export type SceneLocation = 'town' | 'apato_interior' | 'konbini_interior' | 'ramen_interior' | 'cafe_interior' | 'bookstore_interior';

export type ZoneId =
  | 'apato'
  | 'shotengai'
  | 'ekimae'
  | 'sento'
  | 'riverbank'
  | 'shrine'
  | 'park'
  | 'viewpoint';

export function levelToBand(level: JapaneseLevel): ContentBand {
  if (level === 'KANA') return 'KANA';
  if (level === 'N2' || level === 'N1') return 'N2_N1';
  return 'N5_N3';
}

export const LEVEL_ORDER: JapaneseLevel[] = ['KANA', 'N5', 'N4', 'N3', 'N2', 'N1'];

export interface FuriganaToken {
  surface: string;
  reading?: string;
  romaji?: string;
  meaningId?: string;
  vocabId?: string;
}

export interface VocabEntry {
  id: string;
  level: JapaneseLevel;
  kanji: string;
  kana: string;
  romaji: string;
  meaningId: string;
  category:
    | 'apato'
    | 'food'
    | 'clothing'
    | 'town'
    | 'nature'
    | 'shrine'
    | 'weather'
    | 'baito'
    | 'greeting'
    | 'numbers'
    | 'directions'
    | 'grammar';
  exampleByBand: Record<
    ContentBand,
    {
      tokens: FuriganaToken[];
      romaji: string;
      translationId: string;
    }
  >;
}

export type InteractionActionType =
  | 'enter_apato'
  | 'exit_apato'
  | 'enter_konbini'
  | 'enter_ramen'
  | 'enter_cafe'
  | 'enter_bookstore'
  | 'exit_shop'
  | 'wardrobe'
  | 'study_desk'
  | 'kitchen'
  | 'bed_sleep'
  | 'vending'
  | 'notice_board'
  | 'sit_chill'
  | 'omikuji'
  | 'ema_board'
  | 'shrine_bell'
  | 'npc_talk'
  | 'baito_konbini'
  | 'baito_ramen'
  | 'baito_cafe'
  | 'baito_bookstore'
  | 'baito_delivery';

export interface WorldInteractable {
  id: string;
  scene: SceneLocation;
  zone: ZoneId;
  x: number;
  y: number;
  radius: number;
  labelJp: string;
  labelKana: string;
  labelRomaji: string;
  labelTokens: FuriganaToken[];
  labelId: string;
  vocabId: string;
  zukanId?: string;
  actionType: InteractionActionType;
  npcId?: string;
}

export interface DialogueChoice {
  id: string;
  textByBand: Record<
    ContentBand,
    {
      tokens: FuriganaToken[];
      romaji: string;
      meaningId: string;
    }
  >;
  politeness: 'casual' | 'polite' | 'keigo';
  isOptimal: boolean;
  feedbackId: string;
  followUpByBand: Record<ContentBand, { tokens: FuriganaToken[]; romaji: string; translationId: string }>;
  rewardXp: number;
  srsVocabIds: string[];
}

export interface DialogueNode {
  id: string;
  npcId: string;
  npcNameJp: string;
  npcNameKana: string;
  npcRoleId: string;
  speakerTextByBand: Record<
    ContentBand,
    {
      tokens: FuriganaToken[];
      romaji: string;
      translationId: string;
    }
  >;
  choices: DialogueChoice[];
}

export interface SRSCardState {
  vocabId: string;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  nextReviewTimestamp: number;
  lastReviewDay: number;
  mastery: 'new' | 'learning' | 'mastered';
}

export type BaitoType = 'konbini' | 'ramen' | 'cafe' | 'bookstore' | 'delivery';

export interface BaitoQuestion {
  id: string;
  baito: BaitoType;
  promptByBand: Record<
    ContentBand,
    {
      tokens: FuriganaToken[];
      romaji: string;
      translationId: string;
      audioText: string;
    }
  >;
  optionsByBand: Record<
    ContentBand,
    Array<{
      id: string;
      tokens: FuriganaToken[];
      labelKana: string;
      labelRomaji: string;
      labelId: string;
      correct: boolean;
      feedbackId: string;
    }>
  >;
  vocabIds: string[];
  rewardYen: number;
  rewardXp: number;
}

export interface ZukanEntry {
  id: string;
  titleJp: string;
  kana: string;
  romaji: string;
  meaningId: string;
  zone: ZoneId;
  vocabId: string;
  x: number;
  y: number;
  factId: string;
}

export interface GrammarPoint {
  id: string;
  level: JapaneseLevel;
  pattern: string;
  reading: string;
  titleId: string;
  explanationId: string;
  exampleTokens: FuriganaToken[];
  exampleKana: string;
  exampleRomaji: string;
  exampleId: string;
}

export interface ActiveModal {
  type:
    | 'none'
    | 'dialogue'
    | 'wardrobe'
    | 'study_desk'
    | 'kitchen'
    | 'vending'
    | 'notice_board'
    | 'omikuji'
    | 'ema_board'
    | 'baito'
    | 'sumaho'
    | 'dictionary'
    | 'exam'
    | 'help'
    | 'panorama'
    | 'settings'
    | 'sleep_summary';
  payload?: Record<string, unknown>;
}
