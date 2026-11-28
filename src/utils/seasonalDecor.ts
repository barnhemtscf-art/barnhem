import {
  ChristmasTopperStyle,
  ChristmasTreePalette,
  FestivalId,
  SeasonalDecorConfig,
  TreeOrnamentId,
} from '../types/barnhem';

const STORAGE_KEY_SEASONAL = 'barnhem_seasonal_decor_v1';

export interface FestivalPresetOption {
  id: FestivalId;
  emoji: string;
  labelTh: string;
  labelEn: string;
  defaultBannerTh: string;
  defaultBannerEn: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
}

export const FESTIVAL_PRESETS: FestivalPresetOption[] = [
  {
    id: 'christmas',
    emoji: '🎄',
    labelTh: 'คริสต์มาส',
    labelEn: 'Christmas',
    defaultBannerTh: 'Merry Christmas · บ้านแสนสุข',
    defaultBannerEn: 'Merry Christmas · Barnhem Home',
    accentBg: '#E6F5EC',
    accentBorder: '#5FB88A',
    accentText: '#145334',
  },
  {
    id: 'newyear',
    emoji: '✨',
    labelTh: 'ปีใหม่',
    labelEn: 'New Year',
    defaultBannerTh: 'Happy New Year 2027 · บ้านแสนสุข',
    defaultBannerEn: 'Happy New Year 2027',
    accentBg: '#FFF5CC',
    accentBorder: '#E2BA4A',
    accentText: '#61450B',
  },
  {
    id: 'valentine',
    emoji: '💖',
    labelTh: 'วาเลนไทน์',
    labelEn: 'Valentine',
    defaultBannerTh: 'Happy Valentine · ส่งความรักให้กัน',
    defaultBannerEn: 'Happy Valentine’s Day',
    accentBg: '#FFDCE7',
    accentBorder: '#EC82A5',
    accentText: '#7D193D',
  },
  {
    id: 'songkran',
    emoji: '💦',
    labelTh: 'สงกรานต์',
    labelEn: 'Songkran',
    defaultBannerTh: 'สุขสันต์วันสงกรานต์ · บ้านแสนสุข',
    defaultBannerEn: 'Happy Songkran Festival',
    accentBg: '#E2F3FD',
    accentBorder: '#76B8EB',
    accentText: '#174166',
  },
  {
    id: 'loykrathong',
    emoji: '🏮',
    labelTh: 'ลอยกระทง',
    labelEn: 'Loy Krathong',
    defaultBannerTh: 'สุขสันต์วันลอยกระทง · คืนเพ็ญเดือนสิบสอง',
    defaultBannerEn: 'Happy Loy Krathong',
    accentBg: '#F3EEFD',
    accentBorder: '#BFA7EE',
    accentText: '#3E2470',
  },
  {
    id: 'none',
    emoji: '🌸',
    labelTh: 'โหมดปกติ',
    labelEn: 'Classic Pink',
    defaultBannerTh: 'Barnhem Care & Kids',
    defaultBannerEn: 'Barnhem Care & Kids',
    accentBg: '#FFF2F6',
    accentBorder: '#F7BBD0',
    accentText: '#7D193D',
  },
];

export interface TreePaletteOption {
  id: ChristmasTreePalette;
  emoji: string;
  labelTh: string;
  labelEn: string;
  leafDark: string;
  leafMid: string;
  leafLight: string;
  snowCap: string;
  garlandColor: string;
  potColor: string;
}

export const CHRISTMAS_TREE_PALETTES: TreePaletteOption[] = [
  {
    id: 'classic_pine',
    emoji: '🌲',
    labelTh: 'สนเขียวคลาสสิก',
    labelEn: 'Classic Pine',
    leafDark: '#1F6E4A',
    leafMid: '#2E8B5F',
    leafLight: '#4AA97B',
    snowCap: '#FFF7FA',
    garlandColor: '#FDE68A',
    potColor: '#C2745E',
  },
  {
    id: 'pink_sakura',
    emoji: '🌸',
    labelTh: 'สนชมพูซากุระ',
    labelEn: 'Sakura Pink Tree',
    leafDark: '#C95A83',
    leafMid: '#E67DA3',
    leafLight: '#F7A9C4',
    snowCap: '#FFFDFD',
    garlandColor: '#FFF3B0',
    potColor: '#9D4E6C',
  },
  {
    id: 'snow_mint',
    emoji: '❄️',
    labelTh: 'สนมิ้นท์หิมะ',
    labelEn: 'Snowy Mint Pine',
    leafDark: '#2F8F83',
    leafMid: '#4FB5A8',
    leafLight: '#8ADBD0',
    snowCap: '#FFFFFF',
    garlandColor: '#FBCFE8',
    potColor: '#B87A6D',
  },
];

export const CHRISTMAS_TOPPERS: Array<{
  id: ChristmasTopperStyle;
  emoji: string;
  labelTh: string;
  labelEn: string;
}> = [
  { id: 'star', emoji: '⭐', labelTh: 'ดาวทอง', labelEn: 'Gold Star' },
  { id: 'ribbon', emoji: '🎀', labelTh: 'โบว์ชมพู', labelEn: 'Pink Bow' },
  { id: 'heart', emoji: '💖', labelTh: 'หัวใจคริสตัล', labelEn: 'Crystal Heart' },
  { id: 'crown', emoji: '👑', labelTh: 'มงกุฎวิบวับ', labelEn: 'Festive Crown' },
];

export const TREE_ORNAMENT_OPTIONS: Array<{
  id: TreeOrnamentId;
  emoji: string;
  labelTh: string;
  labelEn: string;
}> = [
  { id: 'red_ball', emoji: '🔴', labelTh: 'ลูกบอลแดง', labelEn: 'Red Bauble' },
  { id: 'pink_bow', emoji: '🎀', labelTh: 'โบว์ชมพู', labelEn: 'Pink Ribbon' },
  { id: 'gold_bell', emoji: '🔔', labelTh: 'กระดิ่งทอง', labelEn: 'Gold Bell' },
  { id: 'candy_cane', emoji: '🍬', labelTh: 'แคนดี้เคน', labelEn: 'Candy Cane' },
  { id: 'gingerbread', emoji: '🍪', labelTh: 'คุกกี้ขิง', labelEn: 'Gingerbread' },
  { id: 'snowman', emoji: '⛄', labelTh: 'ตุ๊กตาหิมะ', labelEn: 'Snowman' },
  { id: 'snowflake', emoji: '❄️', labelTh: 'เกล็ดหิมะ', labelEn: 'Snowflake' },
  { id: 'gift_box', emoji: '🎁', labelTh: 'ของขวัญใต้ต้น', labelEn: 'Gift Boxes' },
];

export const SEASONAL_BANNER_PRESETS: Record<FestivalId, string[]> = {
  christmas: [
    'Merry Christmas · บ้านแสนสุข',
    'สุขสันต์วันคริสต์มาส 🎄✨',
    'Ho Ho Ho · ขอให้น้องๆ มีความสุขทุกคน',
  ],
  newyear: [
    'Happy New Year 2027 · บ้านแสนสุข',
    'สวัสดีปีใหม่ 2570 🎉',
    'เริ่มต้นปีใหม่ด้วยรอยยิ้มและดาวความดี ⭐',
  ],
  valentine: [
    'Happy Valentine · ส่งความรักให้กัน',
    'สุขสันต์วันแห่งความรัก 💖',
    'บ้านแสนสุข · อบอุ่นใจทุกวัน 🌸',
  ],
  songkran: [
    'สุขสันต์วันสงกรานต์ · บ้านแสนสุข',
    'สวัสดีปีใหม่ไทย เย็นชุ่มฉ่ำใจ 💦',
    'รดน้ำดำหัวผู้ใหญ่ สุขใจถ้วนหน้า 🌼',
  ],
  loykrathong: [
    'สุขสันต์วันลอยกระทง · คืนเพ็ญเดือนสิบสอง',
    'ลอยกระทงร่วมใจ บ้านแสนสุข 🏮',
    'อธิษฐานสิ่งดีๆ ให้ทุกคนมีความสุข ✨',
  ],
  none: ['Barnhem Care & Kids'],
};

const VALID_FESTIVALS = new Set<FestivalId>([
  'christmas',
  'newyear',
  'valentine',
  'songkran',
  'loykrathong',
  'none',
]);
const VALID_TREE_STYLES = new Set<ChristmasTreePalette>([
  'classic_pine',
  'pink_sakura',
  'snow_mint',
]);
const VALID_TOPPERS = new Set<ChristmasTopperStyle>(['star', 'ribbon', 'heart', 'crown']);
const VALID_ORNAMENTS = new Set<TreeOrnamentId>([
  'red_ball',
  'pink_bow',
  'gold_bell',
  'candy_cane',
  'gingerbread',
  'snowman',
  'snowflake',
  'gift_box',
]);

export const DEFAULT_SEASONAL_DECOR: SeasonalDecorConfig = {
  festival: 'christmas',
  treeStyle: 'classic_pine',
  topper: 'star',
  lightsOn: true,
  snowfall: true,
  ornaments: ['red_ball', 'pink_bow', 'gold_bell', 'candy_cane', 'snowflake', 'gift_box'],
  bannerText: 'Merry Christmas · บ้านแสนสุข',
  updatedByLabel: '',
};

export function createDefaultSeasonalDecor(): SeasonalDecorConfig {
  return {
    ...DEFAULT_SEASONAL_DECOR,
    ornaments: [...DEFAULT_SEASONAL_DECOR.ornaments],
  };
}

export function resolveSeasonalDecor(
  raw?: Partial<SeasonalDecorConfig> | null
): SeasonalDecorConfig {
  if (!raw || typeof raw !== 'object') {
    return createDefaultSeasonalDecor();
  }
  const festival: FestivalId =
    raw.festival && VALID_FESTIVALS.has(raw.festival) ? raw.festival : 'christmas';
  const treeStyle: ChristmasTreePalette =
    raw.treeStyle && VALID_TREE_STYLES.has(raw.treeStyle) ? raw.treeStyle : 'classic_pine';
  const topper: ChristmasTopperStyle =
    raw.topper && VALID_TOPPERS.has(raw.topper) ? raw.topper : 'star';
  const lightsOn = typeof raw.lightsOn === 'boolean' ? raw.lightsOn : true;
  const snowfall = typeof raw.snowfall === 'boolean' ? raw.snowfall : true;
  const ornaments = Array.isArray(raw.ornaments)
    ? Array.from(
        new Set(raw.ornaments.filter((o): o is TreeOrnamentId => VALID_ORNAMENTS.has(o)))
      ).slice(0, 8)
    : [...DEFAULT_SEASONAL_DECOR.ornaments];
  const preset = FESTIVAL_PRESETS.find((p) => p.id === festival) || FESTIVAL_PRESETS[0];
  const bannerText =
    typeof raw.bannerText === 'string' && raw.bannerText.trim()
      ? raw.bannerText.trim().slice(0, 80)
      : preset.defaultBannerTh;
  const updatedByLabel =
    typeof raw.updatedByLabel === 'string' ? raw.updatedByLabel.trim().slice(0, 40) : '';

  return {
    festival,
    treeStyle,
    topper,
    lightsOn,
    snowfall,
    ornaments,
    bannerText,
    updatedByLabel,
  };
}

export function loadSavedSeasonalDecor(): SeasonalDecorConfig {
  if (typeof window === 'undefined') return createDefaultSeasonalDecor();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_SEASONAL);
    if (!raw) return createDefaultSeasonalDecor();
    return resolveSeasonalDecor(JSON.parse(raw) as Partial<SeasonalDecorConfig>);
  } catch {
    return createDefaultSeasonalDecor();
  }
}

export function saveSeasonalDecor(config: SeasonalDecorConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_SEASONAL, JSON.stringify(resolveSeasonalDecor(config)));
  } catch {
    // ignore storage quota errors
  }
}

export function getFestivalPreset(id: FestivalId): FestivalPresetOption {
  return FESTIVAL_PRESETS.find((f) => f.id === id) || FESTIVAL_PRESETS[0];
}

export function getTreePalette(id: ChristmasTreePalette): TreePaletteOption {
  return CHRISTMAS_TREE_PALETTES.find((p) => p.id === id) || CHRISTMAS_TREE_PALETTES[0];
}
