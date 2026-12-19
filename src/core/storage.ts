import { ACHIEVEMENT_IDS, THEME_NAMES } from './constants';
import { normalizeThemeName } from './mh3njThemes';
import { Achievement, LangCode, Letter, Note, Player, Template } from './types';
import { AsciiArtItem, BUILTIN_ASCII_ART } from '../assets/builtinAscii';
import { today } from './utils';

const KEYS = {
  NOTES: 'nobaro_notes_v1',
  PLAYER: 'nobaro_player_v1',
  ACHIEVS: 'nobaro_achievs_v1',
  LETTERS: 'nobaro_letters_v1',
  TEMPLATES: 'nobaro_templates_v1',
  ASCII: 'nobaro_ascii_v1',
};

export const DEFAULT_PLAYER: Player = {
  xp: 0,
  level: 0,
  has_password: false,
  password_hash: 0,
  theme: 'QBasic Classic',
  default_font: 'Courier New',
  default_font_size: 11,
  last_open: '',
  total_words: 0,
  longest_streak: 0,
  current_streak: 0,
  auto_save_secs: 120,
  show_daily_quote: true,
  show_last_year: true,
  ui_language: 'en',
  default_rtl: false,
  sound_enabled: true,
  crt_scanlines: false,
  keystroke_beeps: false,
  use_pahlavi: false,
  pet_enabled: true,
  pet_type: 'cat',
  pet_size: 2,
  pet_speed: 2,
  daily_word_goal: 200,
  pomodoro_count: 0,
};

export const BUILTIN_TEMPLATES: Template[] = [
  {
    id: 'builtin_daily',
    name: 'Daily Check-In',
    description: '3 questions to ground you in the day',
    content: '',
    tags: '#daily #checkin',
    use_count: 0,
  },
  {
    id: 'builtin_gratitude',
    name: 'Gratitude Log',
    description: 'Three things you are grateful for today',
    content: '',
    tags: '#gratitude #positivity',
    use_count: 0,
  },
  {
    id: 'builtin_weekly',
    name: 'Weekly Reflection',
    description: 'Review your week — wins, struggles, lessons',
    content: '',
    tags: '#weekly #reflection',
    use_count: 0,
  },
  {
    id: 'builtin_letter',
    name: 'Letter to Self',
    description: "Start with 'Dear me...'",
    content: '',
    tags: '#letter #self',
    use_count: 0,
  },
];

const LANG_LOCALES: Record<LangCode, string> = {
  en: 'en-US',
  fa: 'fa-IR',
  de: 'de-DE',
  ko: 'ko-KR',
  zh: 'zh-CN',
  ja: 'ja-JP',
  ar: 'ar-EG',
};

export function expandTemplateContent(t: Template, lang: LangCode = 'en'): string {
  const curDate = today();
  const dow = new Date().toLocaleDateString(LANG_LOCALES[lang] || 'en-US', {
    calendar: 'gregory',
    weekday: 'long',
  });
  if (t.id === 'builtin_daily') {
    const blocks: Record<LangCode, string> = {
      en: `Daily Check-In — ${curDate} (${dow})\n\nHow am I feeling right now?\n\n\nWhat happened today that matters?\n\n\nWhat do I want to remember from this day?\n\n`,
      fa: `مرور روزانه — ${curDate} (${dow})\n\nالان چه احساسی دارم؟\n\n\nمهم‌ترین اتفاق امروز چه بود؟\n\n\nچه چیزی از امروز را می‌خواهم به یاد بسپارم؟\n\n`,
      de: `Tages-Check-In — ${curDate} (${dow})\n\nWie fühle ich mich gerade?\n\n\nWas war heute wirklich wichtig?\n\n\nWas möchte ich von diesem Tag behalten?\n\n`,
      ko: `오늘의 체크인 — ${curDate} (${dow})\n\n지금 기분은 어떤가요?\n\n\n오늘 있었던 중요한 일은?\n\n\n오늘에서 기억하고 싶은 순간은?\n\n`,
      zh: `每日打卡 — ${curDate} (${dow})\n\n我现在感觉如何？\n\n\n今天发生了什么重要的事？\n\n\n今天我想记住什么？\n\n`,
      ja: `デイリーチェックイン — ${curDate} (${dow})\n\n今の気分はどうですか？\n\n\n今日あった大切なことは？\n\n\n今日から覚えておきたいことは？\n\n`,
      ar: `مراجعة يومية — ${curDate} (${dow})\n\nكيف أشعر الآن؟\n\n\nما الذي حدث اليوم وكان مهماً؟\n\n\nما الذي أريد تذكره من هذا اليوم؟\n\n`,
    };
    return blocks[lang] || blocks.en;
  }
  if (t.id === 'builtin_gratitude') {
    const blocks: Record<LangCode, string> = {
      en: `Gratitude Log — ${curDate}\n\n1. I am grateful for...\n\n\n2. Something small that made me smile...\n\n\n3. A person I appreciate today...\n\n`,
      fa: `دفتر قدردانی — ${curDate}\n\n۱. قدردان این هستم که...\n\n\n۲. اتفاق کوچکی که لبخند آورد...\n\n\n۳. کسی که امروز قدردانش هستم...\n\n`,
      de: `Dankbarkeit — ${curDate}\n\n1. Ich bin dankbar für...\n\n\n2. Etwas Kleines, das mich lächeln ließ...\n\n\n3. Ein Mensch, den ich heute schätze...\n\n`,
      ko: `감사 일기 — ${curDate}\n\n1. 오늘 감사한 점...\n\n\n2. 나를 웃게 한 작은 일...\n\n\n3. 오늘 고마운 사람...\n\n`,
      zh: `感恩记录 — ${curDate}\n\n1. 今天我感谢...\n\n\n2. 让我微笑的小事...\n\n\n3. 今天我想感谢的人...\n\n`,
      ja: `感謝ログ — ${curDate}\n\n1. 今日感謝したいこと...\n\n\n2. 思わず笑顔になった小さなこと...\n\n\n3. 今日ありがとうを伝えたい人...\n\n`,
      ar: `سجل الامتنان — ${curDate}\n\n١. أنا ممتن لـ...\n\n\n٢. شيء صغير أسعدني اليوم...\n\n\n٣. شخص أقدّره اليوم...\n\n`,
    };
    return blocks[lang] || blocks.en;
  }
  if (t.id === 'builtin_weekly') {
    const blocks: Record<LangCode, string> = {
      en: `Weekly Reflection — Week of ${curDate}\n\nWINS this week:\n\n\nSTRUGGLES this week:\n\n\nWhat I learned:\n\n\nWhat I carry into next week:\n\n`,
      fa: `بازنگری هفتگی — هفته ${curDate}\n\nدستاوردهای این هفته:\n\n\nچالش‌های این هفته:\n\n\nچه آموختم:\n\n\nچه چیزی را به هفته بعد می‌برم:\n\n`,
      de: `Wochenrückblick — Woche ab ${curDate}\n\nERFOLGE diese Woche:\n\n\nHERAUSFORDERUNGEN:\n\n\nWas ich gelernt habe:\n\n\nWas ich mitnehme:\n\n`,
      ko: `주간 회고 — ${curDate}\n\n이번 주의 성취:\n\n\n어려웠던 점:\n\n\n배운 점:\n\n\n다음 주로 가져갈 다짐:\n\n`,
      zh: `每周回顾 — ${curDate}\n\n本周收获：\n\n\n本周挑战：\n\n\n我学到了什么：\n\n\n带入下周的事：\n\n`,
      ja: `週間の振り返り — ${curDate}\n\n今週のよかったこと:\n\n\n今週の課題:\n\n\n学んだこと:\n\n\n来週へ持ち越すこと:\n\n`,
      ar: `تأمل أسبوعي — أسبوع ${curDate}\n\nإنجازات هذا الأسبوع:\n\n\nتحديات هذا الأسبوع:\n\n\nماذا تعلمت:\n\n\nما سأحمله للأسبوع القادم:\n\n`,
    };
    return blocks[lang] || blocks.en;
  }
  if (t.id === 'builtin_letter') {
    const blocks: Record<LangCode, string> = {
      en: `Dear me,\n\nToday is ${curDate} and I want you to know...\n\n\nWhat scares me right now:\n\n\nWhat excites me right now:\n\n\nLove,\nPast you (${curDate})`,
      fa: `خودم عزیز،\n\nامروز ${curDate} است و می‌خواهم بدانی...\n\n\nآنچه الان نگرانم می‌کند:\n\n\nآنچه الان شوق‌زده‌ام می‌کند:\n\n\nبا مهر،\nگذشته تو (${curDate})`,
      de: `Liebes Ich,\n\nHeute ist der ${curDate} und ich möchte, dass du weißt...\n\n\nWas mir gerade Sorge macht:\n\n\nWorauf ich mich freue:\n\n\nAlles Liebe,\nDein früheres Ich (${curDate})`,
      ko: `미래의 나에게,\n\n오늘은 ${curDate}이고, 네가 꼭 알았으면 하는 것이 있어...\n\n\n지금 두려운 점:\n\n\n지금 설레는 점:\n\n\n사랑을 담아,\n과거의 너 (${curDate})`,
      zh: `亲爱的自己：\n\n今天是 ${curDate}，我想告诉你……\n\n\n我现在担心的事：\n\n\n我现在期待的事：\n\n\n爱你的，\n过去的自己 (${curDate})`,
      ja: `未来の自分へ、\n\n今日は ${curDate}。今の気持ちを伝えたくて書いています...\n\n\n今不安なこと:\n\n\n今わくわくしていること:\n\n\n過去の自分より (${curDate})`,
      ar: `نفسي العزيزة،\n\nاليوم هو ${curDate} وأريدك أن تعلمي...\n\n\nما يقلقني الآن:\n\n\nما يحمسني الآن:\n\n\nبمحبة،\nنسختك السابقة (${curDate})`,
    };
    return blocks[lang] || blocks.en;
  }
  return t.content.replace(/\{DATE\}/g, curDate).replace(/\{DAY_OF_WEEK\}/g, dow);
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function loadNotes(): Note[] {
  const notes = safeRead<Note[]>(KEYS.NOTES, []);
  return notes.sort((a, b) => a.date.localeCompare(b.date));
}

export function saveNotes(notes: Note[]) {
  safeWrite(KEYS.NOTES, notes);
}

export function loadPlayer(): Player {
  const saved = safeRead<Partial<Player>>(KEYS.PLAYER, {});
  const merged: Player = { ...DEFAULT_PLAYER, ...saved };
  merged.theme = normalizeThemeName(merged.theme);
  if (!THEME_NAMES.includes(merged.theme)) {
    merged.theme = THEME_NAMES[0];
  }
  return merged;
}

export function savePlayer(player: Player) {
  safeWrite(KEYS.PLAYER, player);
}

export function loadAchievements(): Achievement[] {
  const saved = safeRead<Achievement[]>(KEYS.ACHIEVS, []);
  const map = new Map(saved.map((a) => [a.id, a]));
  return ACHIEVEMENT_IDS.map((id) => ({
    id,
    unlocked: map.get(id)?.unlocked ?? false,
    unlocked_date: map.get(id)?.unlocked_date ?? '',
  }));
}

export function saveAchievements(achievs: Achievement[]) {
  safeWrite(KEYS.ACHIEVS, achievs);
}

export function loadLetters(): Letter[] {
  return safeRead<Letter[]>(KEYS.LETTERS, []);
}

export function saveLetters(letters: Letter[]) {
  safeWrite(KEYS.LETTERS, letters);
}

export function loadTemplates(): Template[] {
  const saved = safeRead<Template[]>(KEYS.TEMPLATES, []);
  const custom = saved.filter((t) => !t.id.startsWith('builtin_'));
  const builtinCounts = new Map(
    saved.filter((t) => t.id.startsWith('builtin_')).map((t) => [t.id, t.use_count]),
  );
  const builtins = BUILTIN_TEMPLATES.map((t) => ({
    ...t,
    use_count: builtinCounts.get(t.id) ?? 0,
  }));
  return [...builtins, ...custom];
}

export function saveTemplates(templates: Template[]) {
  safeWrite(KEYS.TEMPLATES, templates);
}

export function loadAsciiArt(): AsciiArtItem[] {
  const custom = safeRead<AsciiArtItem[]>(KEYS.ASCII, []);
  return [...BUILTIN_ASCII_ART, ...custom.map((c) => ({ ...c, builtin: false }))];
}

export function saveCustomAsciiArt(items: AsciiArtItem[]) {
  const custom = items.filter((i) => !i.builtin);
  safeWrite(KEYS.ASCII, custom);
}
