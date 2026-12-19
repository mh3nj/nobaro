import { MH3NJ_THEMES } from './mh3njThemes';

export interface ThemeConfig {
  bg: string;
  bg_edit: string;
  bg_header: string;
  bg_btn: string;
  bg_btn_sel: string;
  fg: string;
  fg_dim: string;
  accent: string;
  border: string;
  select_bg: string;
  select_fg: string;
  font: string;
}

export const APP_NAME = 'NOBARO';
export const APP_VERSION = '2.0.0';
export const APP_TAGLINE = 'Your Digital Soul';

const RETRO_THEMES: Record<string, ThemeConfig> = {
  'QBasic Classic': {
    bg: '#0000AA',
    bg_edit: '#000088',
    bg_header: '#0000CC',
    bg_btn: '#000099',
    bg_btn_sel: '#000066',
    fg: '#55FFFF',
    fg_dim: '#0088AA',
    accent: '#FFFF55',
    border: '#5555FF',
    select_bg: '#5555FF',
    select_fg: '#FFFFFF',
    font: "'Courier New', Consolas, Vazirmatn, monospace",
  },
  'Green Phosphor': {
    bg: '#001400',
    bg_edit: '#000A00',
    bg_header: '#001E00',
    bg_btn: '#001900',
    bg_btn_sel: '#000800',
    fg: '#00FF00',
    fg_dim: '#008C00',
    accent: '#96FF96',
    border: '#006400',
    select_bg: '#006400',
    select_fg: '#00FF00',
    font: "'Courier New', Consolas, Vazirmatn, monospace",
  },
  'Amber Phosphor': {
    bg: '#140800',
    bg_edit: '#0C0400',
    bg_header: '#1C0C00',
    bg_btn: '#180A00',
    bg_btn_sel: '#0A0400',
    fg: '#FFB000',
    fg_dim: '#AA6400',
    accent: '#FFDC50',
    border: '#783C00',
    select_bg: '#783C00',
    select_fg: '#FFB000',
    font: "'Courier New', Consolas, Vazirmatn, monospace",
  },
  Midnight: {
    bg: '#0F0520',
    bg_edit: '#080212',
    bg_header: '#16082D',
    bg_btn: '#140828',
    bg_btn_sel: '#08020F',
    fg: '#C8B4FF',
    fg_dim: '#7864B4',
    accent: '#FF78FF',
    border: '#502878',
    select_bg: '#502878',
    select_fg: '#C8B4FF',
    font: "'Courier New', Consolas, Vazirmatn, monospace",
  },
  Paper: {
    bg: '#F5EBD2',
    bg_edit: '#FFF8E6',
    bg_header: '#EBDCBE',
    bg_btn: '#DCCDB0',
    bg_btn_sel: '#B4A078',
    fg: '#3C2814',
    fg_dim: '#78583C',
    accent: '#A03C00',
    border: '#B4966E',
    select_bg: '#A03C00',
    select_fg: '#FFF8E6',
    font: "Georgia, Vazirmatn, serif",
  },
};

export const THEMES: Record<string, ThemeConfig> = {
  ...RETRO_THEMES,
  ...MH3NJ_THEMES,
};

export const THEME_NAMES = Object.keys(THEMES);

export interface MoodDef {
  symbol: string;
  name: string;
  color: string;
}

export const MOODS: MoodDef[] = [
  { symbol: ':)', name: 'Happy', color: '#55FF55' },
  { symbol: ':D', name: 'Laughing', color: '#FFFF55' },
  { symbol: ':|', name: 'Neutral', color: '#AAAAAA' },
  { symbol: ':(', name: 'Sad', color: '#FF5555' },
  { symbol: ';(', name: 'Crying', color: '#5555FF' },
];

export const MOOD_COLORS: Record<string, string> = Object.fromEntries(
  MOODS.map((m) => [m.symbol, m.color]),
);

export const LEVELS: [number, string][] = [
  [0, 'BEGINNER'],
  [50, 'APPRENTICE'],
  [150, 'EXPLORER'],
  [350, 'CHRONICLER'],
  [700, 'HISTORIAN'],
  [1200, 'ARCHIVIST'],
  [2000, 'SAGE'],
  [3000, 'ORACLE'],
  [4500, 'LEGEND'],
  [6500, 'MYTHIC'],
  [99999, 'TRANSCENDENT'],
];

export const XP_NORMAL_NOTE = 25;
export const XP_LONG_NOTE = 50;
export const XP_FUTURE_LETTER = 50;
export const XP_STREAK_BONUS = 10;
export const XP_TEMPLATE_USE = 5;
export const XP_MEDIA_ATTACH = 10;
export const XP_ASCII_CREATE = 15;

export const ACHIEVEMENT_IDS = [
  'FIRST_NOTE',
  'STREAK_7',
  'STREAK_30',
  'NOTES_10',
  'NOTES_100',
  'CRYING_WEEK',
  'HAPPY_WEEK',
  'ALL_MOODS',
  'BURNED_NOTE',
  'FUTURE_LETTER',
  'WROTE_LONG',
  'GREP_USED',
  'NIGHT_OWL',
  'RICH_TEXT',
  'MEDIA_STAR',
  'ASCII_ARTIST',
  'TEMPLATE_USER',
] as const;

export const ACHIEVEMENT_NAMES: Record<string, string> = {
  FIRST_NOTE: '[*] First Note — you wrote your first entry!',
  STREAK_7: '[FIRE] 7-Day Streak — a whole week of memories!',
  STREAK_30: '[FLAME] 30-Day Streak — a month of dedication!',
  NOTES_10: '[10] Ten Notes — getting into the habit!',
  NOTES_100: '[100] One Hundred Notes — true chronicler!',
  CRYING_WEEK: '[RAIN] Crying Week — seven sad days. You survived.',
  HAPPY_WEEK: '[SUN] Happy Week — seven days of smiling!',
  ALL_MOODS: '[RAINBOW] All Moods — you felt everything.',
  BURNED_NOTE: '[ASH] Burned Note — some memories are ash.',
  FUTURE_LETTER: '[CLOCK] Future Letter — wrote to future-you!',
  WROTE_LONG: '[SCROLL] Long Note — 500+ chars in one entry!',
  GREP_USED: '[LENS] Grep Master — searched your memories.',
  NIGHT_OWL: '[OWL] Night Owl — writing after midnight!',
  RICH_TEXT: '[PEN] Rich Text Master — used formatting!',
  MEDIA_STAR: '[STAR] Media Star — attached a file to a note!',
  ASCII_ARTIST: '[ART] ASCII Artist — created ASCII art!',
  TEMPLATE_USER: '[TMPL] Template User — applied a template!',
};

export const DAILY_QUOTES: string[] = [
  'Code is poetry that runs.',
  'One note = one memory saved.',
  'Future you will thank present you for this line.',
  'Blue screen = safe place.',
  "Beep beep! You're doing great.",
  "PRINT 'Hello World' to yourself today.",
  'Every day deserves a line of text.',
  'No internet needed for this feeling.',
  'QBasic taught us: we can create anything.',
  'This note is a gift to future you.',
  'The screen glows because you do.',
  'Your story compiles without errors.',
  'Even GOTO was a step forward.',
  "10 PRINT 'you matter' : 20 GOTO 10",
  'The best diary is the one you actually write.',
  'Yesterday is a note you already saved.',
  'Feelings are just data with feelings.',
  'Write it. Even badly. Especially badly.',
  'Gorillas.bas never judged anyone.',
  'In a world of streams, be a note file.',
];

export const LOGO_SMALL =
  ' ███╗   ██╗ ██████╗ ██████╗  █████╗ ██████╗  ██████╗ \n' +
  ' ████╗  ██║██╔═══██╗██╔══██╗██╔══██╗██╔══██╗██╔═══██╗\n' +
  ' ██╔██╗ ██║██║   ██║██████╔╝███████║██████╔╝██║   ██║\n' +
  ' ██║ ╚████║╚██████╔╝██████╔╝██║  ██║██║  ██║╚██████╔╝\n' +
  ' ╚═╝  ╚═══╝ ╚═════╝ ╚═════╝ ╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝ ';
