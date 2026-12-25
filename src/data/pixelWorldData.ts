import type { FacingDir, WorldInteractable, ZoneId, ZukanEntry } from '../types/game';

export const TILE = 16;
export const MAP_W = 84;
export const MAP_H = 60;

export interface ZoneMeta {
  id: ZoneId;
  nameJp: string;
  kana: string;
  nameId: string;
  centerX: number;
  centerY: number;
  spawnX: number;
  spawnY: number;
}

export const ZONES: ZoneMeta[] = [
  { id: 'apato', nameJp: '桜荘アパート・路地裏', kana: 'さくらそうあぱーと', nameId: 'Apato Sakurasou & Gang Rojiura', centerX: 15, centerY: 41, spawnX: 15.5, spawnY: 40.2 },
  { id: 'shotengai', nameJp: '桜町商店街', kana: 'さくらまちしょうてんがい', nameId: 'Jalan Pertokoan Shotengai', centerX: 46, centerY: 42, spawnX: 43, spawnY: 43 },
  { id: 'ekimae', nameJp: '桜町駅・中央線ホーム', kana: 'さくらまちえき', nameId: 'Stasiun Ekimae & Peron Chuo Line', centerX: 68, centerY: 14, spawnX: 63.5, spawnY: 14.2 },
  { id: 'sento', nameJp: 'さくら湯・宅配便', kana: 'さくらゆ・たくはいびん', nameId: 'Pemandian Sento & Pos Kurir', centerX: 13, centerY: 28, spawnX: 14.0, spawnY: 29.2 },
  { id: 'riverbank', nameJp: '桜川河川敷・太鼓橋', kana: 'さくらがわ・たいこばし', nameId: 'Tanggul Sungai & Jembatan Lengkung', centerX: 30, centerY: 25, spawnX: 30, spawnY: 28.5 },
  { id: 'park', nameJp: '錦鯉公園・蓮池', kana: 'にしきごいこうえん', nameId: 'Taman Kota & Kolam Koi', centerX: 55, centerY: 26, spawnX: 47.2, spawnY: 27.5 },
  { id: 'shrine', nameJp: '桜山神社・鳥居と滝', kana: 'さくらやまじんじゃ', nameId: 'Kuil Bukit Sakurayama & Air Terjun', centerX: 30, centerY: 9, spawnX: 30, spawnY: 12.6 },
  { id: 'viewpoint', nameJp: '見晴らし台', kana: 'みはらしだい', nameId: 'Bukit Pandang Miharashidai', centerX: 11, centerY: 9, spawnX: 11, spawnY: 10.5 },
];

export const ZONE_MAP: Record<ZoneId, ZoneMeta> = Object.fromEntries(ZONES.map((z) => [z.id, z])) as Record<ZoneId, ZoneMeta>;

export function detectZone(x: number, y: number): ZoneId {
  let closest: ZoneId = 'apato';
  let minD = Infinity;
  for (const z of ZONES) {
    const d = Math.hypot(x - z.centerX, y - z.centerY);
    if (d < minD) {
      minD = d;
      closest = z.id;
    }
  }
  return closest;
}

export interface BuildingPlacement {
  id: string;
  kind: 'apato' | 'konbini' | 'ramen' | 'cafe' | 'bookstore' | 'sento' | 'kurir_booth' | 'pagoda' | 'pavilion' | 'house_a' | 'house_b';
  tx: number;
  ty: number;
  fw: number;
  fh: number;
  visualH: number;
  facing?: 'south' | 'north';
}

export const BUILDINGS: BuildingPlacement[] = [
  // Hilltop Shrine Pagoda & Tea Pavilion
  { id: 'pagoda', kind: 'pagoda', tx: 25, ty: 3, fw: 10, fh: 6, visualH: 9 },
  { id: 'pavilion', kind: 'pavilion', tx: 38, ty: 10, fw: 5, fh: 4, visualH: 6 },

  // Sento Public Bathhouse + Dedicated Kurir Delivery Post next door!
  { id: 'sento', kind: 'sento', tx: 4, ty: 26, fw: 10, fh: 5, visualH: 7 },
  { id: 'kurir', kind: 'kurir_booth', tx: 16, ty: 26, fw: 5, fh: 4, visualH: 6 },

  // Apato Sakurasou (West Residential Terrace)
  { id: 'apato', kind: 'apato', tx: 9, ty: 32, fw: 11, fh: 6, visualH: 9 },
  { id: 'house_west', facing: 'north', kind: 'house_a', tx: 2, ty: 49, fw: 8, fh: 6, visualH: 8 },
  { id: 'house_west2', facing: 'north', kind: 'house_b', tx: 13, ty: 49, fw: 8, fh: 6, visualH: 8 },

  // Shotengai North Row (Konbini, Ramen, Kissaten)
  { id: 'konbini', kind: 'konbini', tx: 26, ty: 33, fw: 9, fh: 5, visualH: 8 },
  { id: 'ramen', kind: 'ramen', tx: 38, ty: 33, fw: 9, fh: 5, visualH: 8 },
  { id: 'cafe', kind: 'cafe', tx: 50, ty: 33, fw: 9, fh: 5, visualH: 8 },
  { id: 'house_east', kind: 'house_a', tx: 63, ty: 33, fw: 8, fh: 5, visualH: 8 },

  // Shotengai South Row (Bookstore + Cozy Machiya Houses)
  { id: 'bookstore', facing: 'north', kind: 'bookstore', tx: 38, ty: 48, fw: 10, fh: 6, visualH: 8 },
  { id: 'house_south1', facing: 'north', kind: 'house_b', tx: 25, ty: 48, fw: 8, fh: 6, visualH: 8 },
  { id: 'house_south2', facing: 'north', kind: 'house_a', tx: 52, ty: 48, fw: 8, fh: 6, visualH: 8 },
  { id: 'house_south3', facing: 'north', kind: 'house_b', tx: 64, ty: 48, fw: 8, fh: 6, visualH: 8 },
];

export interface TreePlacement {
  x: number;
  y: number;
  kind: 'sakura' | 'maple' | 'pine';
  scale?: number;
}

// Carefully validated coordinates — ZERO trees inside river or koi pond, 3 natural size tiers!
export const TREES: TreePlacement[] = [
  // Hilltop Shrine & Viewpoint ancient grove
  { x: 4.5, y: 7, kind: 'sakura', scale: 1.2 },
  { x: 15.5, y: 7.5, kind: 'sakura', scale: 1.05 },
  { x: 22.8, y: 8, kind: 'sakura', scale: 1.25 },
  { x: 37.2, y: 7.5, kind: 'sakura', scale: 1.22 },
  { x: 43.5, y: 8.5, kind: 'maple', scale: 1.1 },
  { x: 24.0, y: 14.0, kind: 'sakura', scale: 0.92 },
  { x: 36.2, y: 14.2, kind: 'sakura', scale: 0.96 },

  // Riverbank Sakura Promenade (strictly on solid banks y <= 19.3 or y >= 27.5!)
  { x: 3.5, y: 18.8, kind: 'maple', scale: 1.08 },
  { x: 24.5, y: 19.2, kind: 'sakura', scale: 1.12 },
  { x: 35.5, y: 19.2, kind: 'sakura', scale: 1.18 },
  { x: 41.5, y: 19.0, kind: 'sakura', scale: 0.94 },
  { x: 24.2, y: 29.2, kind: 'sakura', scale: 1.08 },
  { x: 35.8, y: 29.2, kind: 'sakura', scale: 1.12 },

  // Nishikigoi Park & Koi Pond Grove (all outside pond basin!)
  { x: 47.0, y: 19.2, kind: 'maple', scale: 1.05 },
  { x: 65.5, y: 21.0, kind: 'sakura', scale: 1.18 },
  { x: 69.5, y: 27.5, kind: 'maple', scale: 1.12 },
  { x: 44.5, y: 30.8, kind: 'sakura', scale: 0.9 },
  { x: 74.5, y: 23.0, kind: 'pine', scale: 1.15 },
  { x: 76.5, y: 30.2, kind: 'sakura', scale: 1.02 },

  // Apato & Shotengai Street Trees
  { x: 5.5, y: 35.5, kind: 'sakura', scale: 1.14 },
  { x: 23.2, y: 37.8, kind: 'sakura', scale: 0.92 },
  { x: 48.5, y: 37.8, kind: 'sakura', scale: 0.95 },
  { x: 61.2, y: 37.8, kind: 'maple', scale: 1.06 },
  { x: 74.5, y: 37.8, kind: 'sakura', scale: 1.12 },
  { x: 11.2, y: 55.2, kind: 'sakura', scale: 1.08 },
  { x: 35.5, y: 55.2, kind: 'sakura', scale: 1.1 },
  { x: 50.2, y: 55.2, kind: 'maple', scale: 1.04 },
  { x: 75.0, y: 54.5, kind: 'sakura', scale: 1.15 },
];

export interface NpcPlacement {
  id: 'tanaka' | 'misaki' | 'miko';
  x: number;
  y: number;
  dir: FacingDir;
  patrolAxis?: 'x' | 'y';
  patrolRange?: number;
}

export const NPCS: NpcPlacement[] = [
  { id: 'tanaka', x: 18.6, y: 39.6, dir: 'down', patrolAxis: 'x', patrolRange: 1.1 },
  // Repositioned lower on platform so label never collides with Track 3 JR sign!
  { id: 'misaki', x: 64.5, y: 14.3, dir: 'left', patrolAxis: 'x', patrolRange: 0.8 },
  { id: 'miko', x: 27.2, y: 10.6, dir: 'down' },
];

export const STREETLAMPS: Array<{ x: number; y: number }> = [
  { x: 8, y: 39.6 },
  { x: 22.5, y: 39.6 },
  { x: 36.2, y: 39.6 },
  { x: 48.2, y: 39.6 },
  { x: 60.5, y: 39.6 },
  { x: 72.5, y: 39.6 },
  { x: 26.2, y: 28.0 },
  { x: 33.8, y: 28.0 },
  { x: 48.0, y: 28.0 },
  { x: 14.0, y: 28.8 },
  { x: 25.8, y: 13.0 },
  { x: 34.2, y: 13.0 },
];

export const BENCHES: Array<{ x: number; y: number }> = [
  { x: 24.5, y: 27.6 },
  { x: 46.8, y: 26.4 },
  { x: 10.8, y: 9.2 },
  { x: 69.5, y: 13.8 },
];

// Decorative roadside props (parked Japanese mama-chari bicycles, flower planters, utility poles)
export const UTILITY_POLES: Array<{ x: number; y: number }> = [
  { x: 6.5, y: 39.2 },
  { x: 24.8, y: 39.2 },
  { x: 47.4, y: 39.2 },
  { x: 62.2, y: 39.2 },
  { x: 77.5, y: 39.2 },
];

export const BICYCLES: Array<{ x: number; y: number; color: string }> = [
  { x: 9.8, y: 38.6, color: '#5882b0' },
  { x: 21.8, y: 30.2, color: '#d9534f' }, // Kurir delivery bike!
  { x: 27.0, y: 38.6, color: '#e8b954' },
  { x: 51.0, y: 38.6, color: '#5da678' },
];

export const FLOWER_POTS: Array<{ x: number; y: number; color: string }> = [
  { x: 12.2, y: 38.5, color: '#ffb7c5' },
  { x: 16.8, y: 38.5, color: '#ffd97d' },
  { x: 39.0, y: 38.5, color: '#ff8a8a' },
  { x: 49.5, y: 38.5, color: '#c8b6ff' },
  { x: 38.8, y: 47.6, color: '#a2e4f5' },
  { x: 5.5, y: 31.4, color: '#ffb7c5' },
];

export const WORLD_INTERACTABLES: WorldInteractable[] = [
  {
    id: 'apato_door_enter',
    scene: 'town',
    zone: 'apato',
    x: 14.5,
    y: 38.6,
    radius: 2.0,
    labelJp: '桜荘へ入る',
    labelKana: 'さくらそうへはいる',
    labelRomaji: 'Sakurasou e hairu',
    labelTokens: [{ surface: '桜荘', reading: 'さくらそう' }, { surface: 'へ' }, { surface: '入', reading: 'はい' }, { surface: 'る' }],
    labelId: 'Masuk ke Kamar Apato Sakurasou',
    vocabId: 'futon',
    zukanId: 'zukan_apato',
    actionType: 'enter_apato',
  },
  {
    id: 'apato_door_exit',
    scene: 'apato_interior',
    zone: 'apato',
    x: 10,
    y: 13.4,
    radius: 2.0,
    labelJp: '外へ出る',
    labelKana: 'そとへでる',
    labelRomaji: 'Soto e deru',
    labelTokens: [{ surface: '外', reading: 'そと' }, { surface: 'へ' }, { surface: '出', reading: 'で' }, { surface: 'る' }],
    labelId: 'Keluar ke Jalan Sakuramachi',
    vocabId: 'ohayou',
    actionType: 'exit_apato',
  },
  {
    id: 'apato_wardrobe',
    scene: 'apato_interior',
    zone: 'apato',
    x: 5.5,
    y: 5.5,
    radius: 2.3,
    labelJp: 'クローゼット',
    labelKana: 'くろーぜっと',
    labelRomaji: 'Kuroozetto',
    labelTokens: [{ surface: 'クローゼット', vocabId: 'fuku' }],
    labelId: 'Lemari Pakaian (Ganti Baju Live)',
    vocabId: 'fuku',
    actionType: 'wardrobe',
  },
  {
    id: 'apato_desk',
    scene: 'apato_interior',
    zone: 'apato',
    x: 10.5,
    y: 5.5,
    radius: 2.3,
    labelJp: '勉強机',
    labelKana: 'べんきょうづくえ',
    labelRomaji: 'Benkyou-zukue',
    labelTokens: [{ surface: '勉強机', reading: 'べんきょうづくえ', vocabId: 'benkyou' }],
    labelId: 'Meja Belajar (SRS & Latihan Tulis)',
    vocabId: 'benkyou',
    actionType: 'study_desk',
  },
  {
    id: 'apato_kitchen',
    scene: 'apato_interior',
    zone: 'apato',
    x: 15.2,
    y: 6.2,
    radius: 2.3,
    labelJp: '台所・冷蔵庫',
    labelKana: 'だいどころ・れいぞうこ',
    labelRomaji: 'Daidokoro / Reizouko',
    labelTokens: [{ surface: '台所', reading: 'だいどころ', vocabId: 'gohan' }, { surface: '・' }, { surface: '冷蔵庫', reading: 'れいぞうこ' }],
    labelId: 'Dapur & Kulkas (Masak / Makan)',
    vocabId: 'gohan',
    actionType: 'kitchen',
  },
  {
    id: 'apato_futon',
    scene: 'apato_interior',
    zone: 'apato',
    x: 6.5,
    y: 10.5,
    radius: 2.3,
    labelJp: '布団',
    labelKana: 'ふとん',
    labelRomaji: 'Futon',
    labelTokens: [{ surface: '布団', reading: 'ふとん', vocabId: 'futon' }],
    labelId: 'Futon (Tidur & Ganti Hari/Musim)',
    vocabId: 'futon',
    actionType: 'bed_sleep',
  },
  {
    id: 'npc_tanaka',
    scene: 'town',
    zone: 'apato',
    x: 18.6,
    y: 39.6,
    radius: 2.5,
    labelJp: '田中さん（隣人）',
    labelKana: 'たなかさん',
    labelRomaji: 'Tanaka-san (Rinjin)',
    labelTokens: [{ surface: '田中', reading: 'たなか' }, { surface: 'さん（' }, { surface: '隣人', reading: 'りんじん' }, { surface: '）' }],
    labelId: 'Bicara dengan Tetangga (Tanaka-san)',
    vocabId: 'ohayou',
    actionType: 'npc_talk',
    npcId: 'tanaka',
  },
  {
    id: 'vending_apato',
    scene: 'town',
    zone: 'apato',
    x: 21.6,
    y: 38.5,
    radius: 2.1,
    labelJp: '自動販売機',
    labelKana: 'じどうはんばいき',
    labelRomaji: 'Jidouhanbaiki',
    labelTokens: [{ surface: '自動販売機', reading: 'じどうはんばいき', vocabId: 'ocha' }],
    labelId: 'Mesin Minuman Otomatis',
    vocabId: 'ocha',
    actionType: 'vending',
  },
  {
    id: 'baito_konbini',
    scene: 'town',
    zone: 'shotengai',
    x: 30.5,
    y: 38.8,
    radius: 2.5,
    labelJp: 'さくらマート（バイト）',
    labelKana: 'さくらまーと',
    labelRomaji: 'Sakura Maato (Baito)',
    labelTokens: [{ surface: 'さくらマート', vocabId: 'konbini' }, { surface: '（バイト）' }],
    labelId: 'Masuk ke Sakura Mart (Baito Konbini)',
    vocabId: 'konbini',
    actionType: 'enter_konbini',
  },
  {
    id: 'baito_ramen',
    scene: 'town',
    zone: 'shotengai',
    x: 42.5,
    y: 38.8,
    radius: 2.5,
    labelJp: '麺屋はなび（バイト）',
    labelKana: 'めんやはなび',
    labelRomaji: 'Menya Hanabi (Baito)',
    labelTokens: [{ surface: '麺屋', reading: 'めんや', vocabId: 'ramen' }, { surface: 'はなび（バイト）' }],
    labelId: 'Masuk ke Kedai Ramen Hanabi (Baito)',
    vocabId: 'ramen',
    zukanId: 'zukan_ramen',
    actionType: 'enter_ramen',
  },
  {
    id: 'baito_cafe',
    scene: 'town',
    zone: 'shotengai',
    x: 54.5,
    y: 38.8,
    radius: 2.5,
    labelJp: '喫茶こもれび（バイト）',
    labelKana: 'きっさこもれび',
    labelRomaji: 'Kissa Komorebi (Baito)',
    labelTokens: [{ surface: '喫茶', reading: 'きっさ', vocabId: 'kohi' }, { surface: 'こもれび（バイト）' }],
    labelId: 'Masuk ke Kafe Kissaten Komorebi (Baito)',
    vocabId: 'kohi',
    actionType: 'enter_cafe',
  },
  {
    id: 'baito_bookstore',
    scene: 'town',
    zone: 'shotengai',
    x: 43.0,
    y: 47.4,
    radius: 2.5,
    labelJp: '本屋・青空（バイト）',
    labelKana: 'ほんや・あおぞら',
    labelRomaji: 'Honya Aozora (Baito)',
    labelTokens: [{ surface: '本屋', reading: 'ほんや', vocabId: 'hon' }, { surface: '・' }, { surface: '青空', reading: 'あおぞら' }],
    labelId: 'Masuk ke Toko Buku Aozora (Baito)',
    vocabId: 'hon',
    actionType: 'enter_bookstore',
  },
  {
    id: 'baito_delivery',
    scene: 'town',
    zone: 'sento',
    x: 20.5,
    y: 30.2,
    radius: 2.6,
    labelJp: '桜町宅配便（配達バイト）',
    labelKana: 'さくらまちたくはいびん',
    labelRomaji: 'Sakuramachi Takuhaibin',
    labelTokens: [{ surface: '桜町', reading: 'さくらまち' }, { surface: '宅配便', reading: 'たくはいびん', vocabId: 'nimotsu' }],
    labelId: 'Pos Kurir Pengantar Paket (Baito)',
    vocabId: 'nimotsu',
    zukanId: 'zukan_sento',
    actionType: 'baito_delivery',
  },
  {
    id: 'ekimae_notice',
    scene: 'town',
    zone: 'ekimae',
    x: 58.0,
    y: 13.8,
    radius: 2.5,
    labelJp: '駅・時刻表掲示板',
    labelKana: 'えき・じこくひょう',
    labelRomaji: 'Eki / Jikokuhyou',
    labelTokens: [{ surface: '駅', reading: 'えき', vocabId: 'densha' }, { surface: '・' }, { surface: '時刻表', reading: 'じこくひょう' }],
    labelId: 'Papan Jadwal Kereta & Pengumuman',
    vocabId: 'densha',
    zukanId: 'zukan_train',
    actionType: 'notice_board',
  },
  {
    id: 'npc_misaki',
    scene: 'town',
    zone: 'ekimae',
    x: 64.5,
    y: 14.3,
    radius: 2.5,
    labelJp: '美咲（クラスメイト）',
    labelKana: 'みさき',
    labelRomaji: 'Misaki (Kurasumeito)',
    labelTokens: [{ surface: '美咲', reading: 'みさき', vocabId: 'gakkou' }, { surface: '（クラスメイト）' }],
    labelId: 'Ngobrol dengan Misaki di Peron',
    vocabId: 'gakkou',
    zukanId: 'zukan_train',
    actionType: 'npc_talk',
    npcId: 'misaki',
  },
  {
    id: 'sit_riverbank',
    scene: 'town',
    zone: 'riverbank',
    x: 24.5,
    y: 27.6,
    radius: 2.3,
    labelJp: '川沿いのベンチ（座る）',
    labelKana: 'かわぞいのべんち',
    labelRomaji: 'Kawazoi no benchi (Suwaru)',
    labelTokens: [{ surface: '川沿', reading: 'かわぞ' }, { surface: 'いのベンチ（' }, { surface: '座', reading: 'すわ' }, { surface: 'る）' }],
    labelId: 'Duduk Santai & Dengar Radio Sungai',
    vocabId: 'kawa',
    zukanId: 'zukan_bridge',
    actionType: 'sit_chill',
  },
  {
    id: 'sit_park',
    scene: 'town',
    zone: 'park',
    x: 46.8,
    y: 26.4,
    radius: 2.4,
    labelJp: '錦鯉公園のベンチ（座る）',
    labelKana: 'にしきごいこうえんのべんち',
    labelRomaji: 'Nishikigoi-kouen no benchi',
    labelTokens: [{ surface: '錦鯉', reading: 'にしきごい', vocabId: 'koi' }, { surface: '公園', reading: 'こうえん' }, { surface: 'のベンチ' }],
    labelId: 'Duduk Santai di Tepi Kolam Koi',
    vocabId: 'koi',
    zukanId: 'zukan_koi',
    actionType: 'sit_chill',
  },
  {
    id: 'viewpoint_binoculars',
    scene: 'town',
    zone: 'viewpoint',
    x: 7.6,
    y: 6.6,
    radius: 2.2,
    labelJp: '双眼鏡（町の景色を見る）',
    labelKana: 'そうがんきょう（まち の けしき を みる）',
    labelRomaji: 'Sougankyou (Machi no keshiki o miru)',
    labelTokens: [{ surface: '双眼鏡', reading: 'そうがんきょう' }, { surface: '（' }, { surface: '町', reading: 'まち' }, { surface: 'の' }, { surface: '景色', reading: 'けしき', vocabId: 'keshiki' }, { surface: 'を' }, { surface: '見', reading: 'み' }, { surface: 'る）' }],
    labelId: 'Intip Panorama Kota Sakuramachi lewat Teropong',
    vocabId: 'keshiki',
    actionType: 'sit_chill',
  },
  {
    id: 'sit_viewpoint',
    scene: 'town',
    zone: 'viewpoint',
    x: 10.8,
    y: 9.2,
    radius: 2.5,
    labelJp: '見晴らし台（景色を眺める）',
    labelKana: 'みはらしだい',
    labelRomaji: 'Miharashidai (Keshiki)',
    labelTokens: [{ surface: '見晴', reading: 'みは' }, { surface: 'らし' }, { surface: '台', reading: 'だい' }, { surface: '（' }, { surface: '景色', reading: 'けしき', vocabId: 'keshiki' }, { surface: '）' }],
    labelId: 'Duduk Menikmati Panorama Kota',
    vocabId: 'keshiki',
    actionType: 'sit_chill',
  },
  {
    id: 'shrine_bell',
    scene: 'town',
    zone: 'shrine',
    x: 30.0,
    y: 9.8,
    radius: 2.5,
    labelJp: '鈴を鳴らす',
    labelKana: 'すずをならす',
    labelRomaji: 'Suzu o narasu',
    labelTokens: [{ surface: '鈴', reading: 'すず', vocabId: 'jinja' }, { surface: 'を' }, { surface: '鳴', reading: 'な' }, { surface: 'らす' }],
    labelId: 'Bunyikan Lonceng Kuil Sakurayama',
    vocabId: 'jinja',
    zukanId: 'zukan_torii',
    actionType: 'shrine_bell',
  },
  {
    id: 'shrine_omikuji',
    scene: 'town',
    zone: 'shrine',
    x: 24.5,
    y: 11.0,
    radius: 2.3,
    labelJp: 'おみくじ',
    labelKana: 'おみくじ',
    labelRomaji: 'Omikuji',
    labelTokens: [{ surface: 'おみくじ', vocabId: 'omikuji' }],
    labelId: 'Ambil Ramalan Omikuji Harian',
    vocabId: 'omikuji',
    actionType: 'omikuji',
  },
  {
    id: 'shrine_ema',
    scene: 'town',
    zone: 'shrine',
    x: 35.5,
    y: 11.0,
    radius: 2.3,
    labelJp: '絵馬掛け',
    labelKana: 'えまかけ',
    labelRomaji: 'Ema-kake',
    labelTokens: [{ surface: '絵馬掛', reading: 'えまか', vocabId: 'ema' }, { surface: 'け' }],
    labelId: 'Baca Papan Harapan Ema NPC',
    vocabId: 'ema',
    actionType: 'ema_board',
  },
  {
    id: 'npc_miko',
    scene: 'town',
    zone: 'shrine',
    x: 27.2,
    y: 10.6,
    radius: 2.5,
    labelJp: '神社の巫女さん',
    labelKana: 'じんじゃのみこさん',
    labelRomaji: 'Jinja no Miko-san',
    labelTokens: [{ surface: '神社', reading: 'じんじゃ', vocabId: 'jinja' }, { surface: 'の' }, { surface: '巫女', reading: 'みこ' }, { surface: 'さん' }],
    labelId: 'Bicara dengan Penjaga Kuil (Miko)',
    vocabId: 'jinja',
    zukanId: 'zukan_torii',
    actionType: 'npc_talk',
    npcId: 'miko',
  },
  // === KONBINI INTERIOR ===
  {
    id: 'konbini_counter',
    scene: 'konbini_interior',
    zone: 'shotengai',
    x: 10.0,
    y: 5.5,
    radius: 2.0,
    labelJp: 'レジ（バイト開始）',
    labelKana: 'れじ（ばいと かいし）',
    labelRomaji: 'Reji (Baito Kaishi)',
    labelTokens: [{ surface: 'レジ（バイト' }, { surface: '開始', reading: 'かいし' }, { surface: '）' }],
    labelId: 'Layani Pelanggan di Kasir Konbini',
    vocabId: 'konbini',
    actionType: 'baito_konbini',
  },
  {
    id: 'konbini_exit',
    scene: 'konbini_interior',
    zone: 'shotengai',
    x: 10.0,
    y: 13.4,
    radius: 2.2,
    labelJp: '商店街へ出る',
    labelKana: 'しょうてんがい へ でる',
    labelRomaji: 'Shoutengai e deru',
    labelTokens: [{ surface: '商店街', reading: 'しょうてんがい' }, { surface: 'へ' }, { surface: '出', reading: 'で' }, { surface: 'る' }],
    labelId: 'Keluar ke Jalan Shotengai',
    vocabId: 'konbini',
    actionType: 'exit_shop',
  },
  // === RAMEN INTERIOR ===
  {
    id: 'ramen_counter',
    scene: 'ramen_interior',
    zone: 'shotengai',
    x: 10.0,
    y: 5.5,
    radius: 2.0,
    labelJp: 'カウンター（注文を受ける）',
    labelKana: 'かうんたー（ちゅうもん を うける）',
    labelRomaji: 'Kauntaa (Chuumon o ukeru)',
    labelTokens: [{ surface: 'カウンター（' }, { surface: '注文', reading: 'ちゅうもん' }, { surface: 'を' }, { surface: '受', reading: 'う' }, { surface: 'ける）' }],
    labelId: 'Terima Pesanan di Konter Ramen',
    vocabId: 'ramen',
    actionType: 'baito_ramen',
  },
  {
    id: 'ramen_exit',
    scene: 'ramen_interior',
    zone: 'shotengai',
    x: 10.0,
    y: 13.4,
    radius: 2.2,
    labelJp: '商店街へ出る',
    labelKana: 'しょうてんがい へ でる',
    labelRomaji: 'Shoutengai e deru',
    labelTokens: [{ surface: '商店街', reading: 'しょうてんがい' }, { surface: 'へ' }, { surface: '出', reading: 'で' }, { surface: 'る' }],
    labelId: 'Keluar ke Jalan Shotengai',
    vocabId: 'ramen',
    actionType: 'exit_shop',
  },
  // === CAFE INTERIOR ===
  {
    id: 'cafe_counter',
    scene: 'cafe_interior',
    zone: 'shotengai',
    x: 10.0,
    y: 5.5,
    radius: 2.0,
    labelJp: 'コーヒーバー（接客）',
    labelKana: 'こーひー ばー（せっきゃく）',
    labelRomaji: 'Koohii Baa (Sekkyaku)',
    labelTokens: [{ surface: 'コーヒーバー（' }, { surface: '接客', reading: 'せっきゃく' }, { surface: '）' }],
    labelId: 'Layani Pelanggan di Bar Kafe Kissaten',
    vocabId: 'kohi',
    actionType: 'baito_cafe',
  },
  {
    id: 'cafe_exit',
    scene: 'cafe_interior',
    zone: 'shotengai',
    x: 10.0,
    y: 13.4,
    radius: 2.2,
    labelJp: '商店街へ出る',
    labelKana: 'しょうてんがい へ でる',
    labelRomaji: 'Shoutengai e deru',
    labelTokens: [{ surface: '商店街', reading: 'しょうてんがい' }, { surface: 'へ' }, { surface: '出', reading: 'で' }, { surface: 'る' }],
    labelId: 'Keluar ke Jalan Shotengai',
    vocabId: 'kohi',
    actionType: 'exit_shop',
  },
  // === BOOKSTORE INTERIOR ===
  {
    id: 'bookstore_counter',
    scene: 'bookstore_interior',
    zone: 'shotengai',
    x: 10.0,
    y: 5.5,
    radius: 2.0,
    labelJp: '案内カウンター（本を探す）',
    labelKana: 'あんない かうんたー（ほん を さがす）',
    labelRomaji: 'Annai Kauntaa (Hon o sagasu)',
    labelTokens: [{ surface: '案内', reading: 'あんない' }, { surface: 'カウンター（' }, { surface: '本', reading: 'ほん' }, { surface: 'を' }, { surface: '探', reading: 'さが' }, { surface: 'す）' }],
    labelId: 'Bantu Pelanggan Cari Rak Buku',
    vocabId: 'hon',
    actionType: 'baito_bookstore',
  },
  {
    id: 'bookstore_exit',
    scene: 'bookstore_interior',
    zone: 'shotengai',
    x: 10.0,
    y: 13.4,
    radius: 2.2,
    labelJp: '商店街へ出る',
    labelKana: 'しょうてんがい へ でる',
    labelRomaji: 'Shoutengai e deru',
    labelTokens: [{ surface: '商店街', reading: 'しょうてんがい' }, { surface: 'へ' }, { surface: '出', reading: 'で' }, { surface: 'る' }],
    labelId: 'Keluar ke Jalan Shotengai',
    vocabId: 'hon',
    actionType: 'exit_shop',
  },
];


export const ZUKAN_ENTRIES: ZukanEntry[] = [
  { id: 'zukan_apato', titleJp: '桜荘アパート', kana: 'さくらそうあぱーと', romaji: 'sakurasou apaato', meaningId: 'Apartemen Sakurasou', zone: 'apato', vocabId: 'futon', x: 14.5, y: 36, factId: 'Apartemen dua lantai khas pelajar Jepang dengan balkon jemuran dan ruang tatami.' },
  { id: 'zukan_ramen', titleJp: '提灯と暖簾', kana: 'ちょうちんとのれん', romaji: 'chouchin to noren', meaningId: 'Lentera Chochin & Noren', zone: 'shotengai', vocabId: 'ramen', x: 42.5, y: 36, factId: 'Tirai kain noren dan lentera merah menandakan kedai ramen sedang buka.' },
  { id: 'zukan_bridge', titleJp: '太鼓橋', kana: 'たいこばし', romaji: 'taikobashi', meaningId: 'Jembatan Lengkung Sungai', zone: 'riverbank', vocabId: 'hashi', x: 30, y: 23, factId: 'Jembatan kayu melengkung penghubung jalan pertokoan dengan tangga batu kuil.' },
  { id: 'zukan_koi', titleJp: '錦鯉と蓮池', kana: 'にしきごいとはすいけ', romaji: 'nishikigoi to hasuike', meaningId: 'Ikan Koi & Kolam Teratai', zone: 'park', vocabId: 'koi', x: 56, y: 25, factId: 'Ikan koi berenang di kolam taman jernih yang dipenuhi daun teratai.' },
  { id: 'zukan_torii', titleJp: '鳥居と滝', kana: 'とりいとたき', romaji: 'torii to taki', meaningId: 'Gerbang Torii & Air Terjun', zone: 'shrine', vocabId: 'jinja', x: 26, y: 12, factId: 'Gerbang merah vermilion menyambut pengunjung kuil di samping air terjun pegunungan.' },
  { id: 'zukan_train', titleJp: '中央線電車', kana: 'ちゅうおうせんでんしゃ', romaji: 'chuuousen densha', meaningId: 'Kereta Komuter Chuo Line', zone: 'ekimae', vocabId: 'densha', x: 68, y: 9, factId: 'Kereta cepat bergaris oranye yang melintas di Stasiun Sakuramachi.' },
  { id: 'zukan_sento', titleJp: '銭湯・さくら湯', kana: 'せんとう・さくらゆ', romaji: 'sentou sakurayu', meaningId: 'Pemandian Umum Sento', zone: 'sento', vocabId: 'sento', x: 11, y: 24, factId: 'Cerobong pemandian tradisional yang mengepulkan uap hangat saat senja.' },
];

export function isBlockedTile(tx: number, ty: number): boolean {
  if (tx < 1.5 || tx > MAP_W - 1.5 || ty < 3.5 || ty > MAP_H - 1.5) return true;

  // 1. MIHARASHIDAI HILLTOP CLIFF & NORTH GUARD RAILING (Cannot walk over railing or onto cliff!)
  if (tx <= 23.6 && ty < 6.45) return true;
  // Upper Mountain Spring Pool feeding the waterfall (x = 17.5..22.4, y = 9.7..12.8)
  if (tx >= 17.5 && tx <= 22.4 && ty >= 9.7 && ty <= 12.8) return true;

  // 2. EKIMAE STATION BOUNDARIES: Yellow-Black East & West Safety Fences + Train Tracks + West Tunnel Approach!
  if (tx >= 51 && ty <= 10.35) return true; // North platform safety gates & railway tracks
  if (tx >= 80.25 && ty <= 15.8) return true; // East yellow-black safety railing (cannot walk past!)
  if (tx >= 48.5 && tx <= 54.45 && ty <= 15.4) return true; // West yellow-black railing & tunnel cliff

  // 3. North Cliff Rock Wall (y = 15..18) EXCEPT Shrine Stairs, West Path, East Station Ramp
  if (ty >= 15.2 && ty <= 18.2) {
    const onShrineStairs = tx >= 28 && tx <= 32;
    const onStationPath = tx >= 54.5 && tx <= 60;
    const onViewpointPath = tx >= 9 && tx <= 13;
    if (!onShrineStairs && !onStationPath && !onViewpointPath) return true;
  }

  // 4. Sakuragawa River Channel flowing smoothly from West all the way to the Koi Pond Weir (x <= 49)
  if (ty >= 20.4 && ty <= 25.6 && tx <= 49.0) {
    const onBridge = tx >= 27.8 && tx <= 32.2;
    const onParkWeir = tx >= 46.2 && tx <= 49.0; // stone stepping weir across stream mouth!
    if (!onBridge && !onParkWeir) return true;
  }

  // 5. Koi Pond Basin
  const pdx = (tx - 56.5) / 6.8;
  const pdy = (ty - 25.0) / 3.6;
  if (pdx * pdx + pdy * pdy < 0.92) return true;

  // 6. Solid Building Footprints
  for (const b of BUILDINGS) {
    if (tx >= b.tx + 0.3 && tx <= b.tx + b.fw - 0.3 && ty >= b.ty + 0.4 && ty <= b.ty + b.fh - 0.1) {
      return true;
    }
  }

  return false;
}
