import { LangCode, Note, PixelPetId } from './types';
import { MOODS, THEME_NAMES } from './constants';
import { flipThemeVariant } from './mh3njThemes';
import { isValidIsoDate, today, yesterday } from './utils';
import { getLevelName } from './playerLogic';

export type CommandModalTarget =
  | 'themes'
  | 'pets'
  | 'pixels'
  | 'hotsync'
  | 'calendar'
  | 'stats'
  | 'grep'
  | 'focus'
  | 'about'
  | 'settings'
  | 'templates'
  | 'ascii';

export interface CommandExecutionResult {
  output: string;
  ok: boolean;
  shouldClearInput: boolean;
  closeBar?: boolean;
  openModal?: CommandModalTarget;
  newNoteDate?: string;
  loadNote?: Note;
  saveRequested?: boolean;
  setTheme?: string;
  setMood?: string;
  setLang?: LangCode;
  setPetEnabled?: boolean;
  setPetType?: PixelPetId;
  setPetSize?: number;
  setPetSpeed?: number;
  setCrt?: boolean;
  setBeeps?: boolean;
  setPahlavi?: boolean;
  insertPrompt?: boolean;
  backupRequested?: boolean;
}

const VALID_LANGS: LangCode[] = ['en', 'fa', 'de', 'ko', 'zh', 'ja', 'ar'];
const VALID_PETS: PixelPetId[] = ['cat', 'dog', 'bunny', 'simorgh', 'bot', 'slime'];

export const COMMAND_HELP =
  'NEW | SAVE | FLIP | THEME <name|dark|light|next|random> | THEMES | PET <on|off|cat|dog|bunny|simorgh|bot|slime> | PETSIZE 1-5 | PETSPEED 0-5 | LANG <en|fa|de|ko|zh|ja|ar> | MOOD <:)|:D|:||:(|;(> | GOTO <today|yesterday|YYYY-MM-DD> | FIND <text> | LS | FOCUS | PROMPT | PIXELS | CAL | STATS | SYNC | BACKUP | EXIT';

export interface CommandContext {
  notes: Note[];
  currentTheme: string;
  currentXp: number;
  currentStreak: number;
  petEnabled: boolean;
  canSave?: () => boolean;
}

export function executeCommand(raw: string, ctx: CommandContext): CommandExecutionResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { output: '', ok: true, shouldClearInput: false };
  }

  const [verbRaw, ...rest] = trimmed.split(/\s+/);
  const verb = verbRaw.toUpperCase();
  const arg = rest.join(' ').trim();
  const lowArg = arg.toLowerCase();
  const upArg = arg.toUpperCase();

  switch (verb) {
    case 'HELP':
    case '?':
      return { output: COMMAND_HELP, ok: true, shouldClearInput: true };

    case 'NEW':
      return {
        output: 'OK: NEW ENTRY READY',
        ok: true,
        shouldClearInput: true,
        newNoteDate: today(),
      };

    case 'SAVE': {
      const saved = ctx.canSave ? ctx.canSave() : true;
      return {
        output: saved ? 'OK: SAVED TO DISK' : 'ERR: EMPTY NOTE NOT SAVED',
        ok: saved,
        shouldClearInput: true,
        saveRequested: true,
      };
    }

    case 'THEMES':
      return {
        output: `OPENED ${THEME_NAMES.length} THEMES`,
        ok: true,
        shouldClearInput: true,
        openModal: 'themes',
      };

    case 'FLIP': {
      const flipped = flipThemeVariant(ctx.currentTheme);
      if (flipped === ctx.currentTheme) {
        return {
          output: `NO DARK/LIGHT PAIR FOR "${ctx.currentTheme}"`,
          ok: false,
          shouldClearInput: true,
        };
      }
      return {
        output: `THEME FLIPPED -> ${flipped}`,
        ok: true,
        shouldClearInput: true,
        setTheme: flipped,
      };
    }

    case 'THEME': {
      if (!arg) {
        return {
          output: `CURRENT THEME: ${ctx.currentTheme} (${THEME_NAMES.length} AVAILABLE)`,
          ok: true,
          shouldClearInput: true,
        };
      }
      if (lowArg === 'next' || lowArg === 'prev') {
        const idx = Math.max(0, THEME_NAMES.indexOf(ctx.currentTheme));
        const nextIdx =
          lowArg === 'next'
            ? (idx + 1) % THEME_NAMES.length
            : (idx - 1 + THEME_NAMES.length) % THEME_NAMES.length;
        const pick = THEME_NAMES[nextIdx];
        return {
          output: `THEME SET: ${pick}`,
          ok: true,
          shouldClearInput: true,
          setTheme: pick,
        };
      }
      if (lowArg === 'random' || lowArg === 'rand') {
        const pick = THEME_NAMES[Math.floor(Math.random() * THEME_NAMES.length)];
        return {
          output: `THEME RANDOMIZED: ${pick}`,
          ok: true,
          shouldClearInput: true,
          setTheme: pick,
        };
      }
      const exact = THEME_NAMES.find((n) => n.toLowerCase() === lowArg);
      const match = exact || THEME_NAMES.find((n) => n.toLowerCase().includes(lowArg));
      if (match) {
        return {
          output: `THEME SET: ${match}`,
          ok: true,
          shouldClearInput: true,
          setTheme: match,
        };
      }
      return {
        output: `THEME NOT FOUND: "${arg}" — TRY "THEMES"`,
        ok: false,
        shouldClearInput: true,
      };
    }

    case 'PET': {
      if (!lowArg) {
        return {
          output: 'OPENED PIXEL PET STUDIO',
          ok: true,
          shouldClearInput: true,
          openModal: 'pets',
        };
      }
      if (lowArg === 'on' || lowArg === 'off') {
        const on = lowArg === 'on';
        return {
          output: `PIXEL PET ${on ? 'ON' : 'OFF'}`,
          ok: true,
          shouldClearInput: true,
          setPetEnabled: on,
        };
      }
      if (lowArg === 'toggle') {
        const next = !ctx.petEnabled;
        return {
          output: `PIXEL PET ${next ? 'ON' : 'OFF'}`,
          ok: true,
          shouldClearInput: true,
          setPetEnabled: next,
        };
      }
      if (VALID_PETS.includes(lowArg as PixelPetId)) {
        return {
          output: `PET = ${lowArg.toUpperCase()}`,
          ok: true,
          shouldClearInput: true,
          setPetEnabled: true,
          setPetType: lowArg as PixelPetId,
        };
      }
      return {
        output: `PETS: ${VALID_PETS.join(' | ')} | ON | OFF | TOGGLE`,
        ok: false,
        shouldClearInput: true,
      };
    }

    case 'PETSIZE': {
      const n = Number(arg);
      if (Number.isInteger(n) && n >= 1 && n <= 5) {
        return {
          output: `PET SIZE = ${n}/5`,
          ok: true,
          shouldClearInput: true,
          setPetSize: n,
        };
      }
      return { output: 'ERR: PETSIZE MUST BE INTEGER 1..5', ok: false, shouldClearInput: true };
    }

    case 'PETSPEED': {
      const n = Number(arg);
      if (Number.isInteger(n) && n >= 0 && n <= 5) {
        return {
          output: `PET SPEED = ${n}/5`,
          ok: true,
          shouldClearInput: true,
          setPetSpeed: n,
        };
      }
      return { output: 'ERR: PETSPEED MUST BE INTEGER 0..5', ok: false, shouldClearInput: true };
    }

    case 'LANG': {
      if (VALID_LANGS.includes(lowArg as LangCode)) {
        return {
          output: `LANG = ${lowArg.toUpperCase()}`,
          ok: true,
          shouldClearInput: true,
          setLang: lowArg as LangCode,
        };
      }
      return { output: 'LANGS: en | fa | de | ko | zh | ja | ar', ok: false, shouldClearInput: true };
    }

    case 'MOOD': {
      if (MOODS.some((m) => m.symbol === arg)) {
        return { output: `MOOD = ${arg}`, ok: true, shouldClearInput: true, setMood: arg };
      }
      return { output: 'MOODS: :)  :D  :|  :(  ;(', ok: false, shouldClearInput: true };
    }

    case 'GOTO': {
      const resolvedDate =
        lowArg === 'today' ? today() : lowArg === 'yesterday' ? yesterday() : arg;
      if (!isValidIsoDate(resolvedDate)) {
        return {
          output: 'ERR: GOTO REQUIRES VALID YYYY-MM-DD | TODAY | YESTERDAY',
          ok: false,
          shouldClearInput: true,
        };
      }
      const target = ctx.notes.find((n) => n.date === resolvedDate && n.note_type === 'normal');
      if (target) {
        return {
          output: `LOADED ${resolvedDate}`,
          ok: true,
          shouldClearInput: true,
          loadNote: target,
        };
      }
      return {
        output: `NEW DRAFT FOR ${resolvedDate}`,
        ok: true,
        shouldClearInput: true,
        newNoteDate: resolvedDate,
      };
    }

    case 'FIND': {
      if (!lowArg) {
        return { output: 'OPENED SEARCH', ok: true, shouldClearInput: true, openModal: 'grep' };
      }
      const matches = ctx.notes.filter(
        (n) =>
          n.note_type === 'normal' &&
          (n.content.toLowerCase().includes(lowArg) || n.tags.toLowerCase().includes(lowArg)),
      );
      if (matches.length === 0) {
        return { output: `NO MATCHES FOR "${arg}"`, ok: false, shouldClearInput: true };
      }
      const latest = [...matches].sort((a, b) => b.date.localeCompare(a.date))[0];
      return {
        output: `FOUND ${matches.length} MATCH(ES) — LOADED ${latest.date}`,
        ok: true,
        shouldClearInput: true,
        loadNote: latest,
      };
    }

    case 'LS':
    case 'DIR': {
      const normals = ctx.notes.filter((n) => n.note_type === 'normal');
      const totalWords = normals.reduce((s, n) => s + (n.word_count || 0), 0);
      return {
        output: `C:\\NOBARO\\DATA: ${normals.length} NOTE(S), ${totalWords} WORDS | LVL: ${getLevelName(ctx.currentXp)} (${ctx.currentXp} XP, ${ctx.currentStreak}d)`,
        ok: true,
        shouldClearInput: true,
      };
    }

    case 'CRT': {
      if (upArg !== 'ON' && upArg !== 'OFF' && arg !== '') {
        return { output: 'ERR: CRT ON | OFF', ok: false, shouldClearInput: true };
      }
      const on = upArg !== 'OFF';
      return { output: `CRT SCANLINES ${on ? 'ON' : 'OFF'}`, ok: true, shouldClearInput: true, setCrt: on };
    }

    case 'BEEPS': {
      if (upArg !== 'ON' && upArg !== 'OFF' && arg !== '') {
        return { output: 'ERR: BEEPS ON | OFF', ok: false, shouldClearInput: true };
      }
      const on = upArg !== 'OFF';
      return { output: `KEYSTROKE BEEPS ${on ? 'ON' : 'OFF'}`, ok: true, shouldClearInput: true, setBeeps: on };
    }

    case 'PAHLAVI': {
      if (upArg !== 'ON' && upArg !== 'OFF' && arg !== '') {
        return { output: 'ERR: PAHLAVI ON | OFF', ok: false, shouldClearInput: true };
      }
      const on = upArg !== 'OFF';
      return { output: `PAHLAVI CALENDAR ${on ? 'ON' : 'OFF'}`, ok: true, shouldClearInput: true, setPahlavi: on };
    }

    case 'PIXELS':
      return { output: 'OPENED YEAR IN PIXELS', ok: true, shouldClearInput: true, openModal: 'pixels' };

    case 'SYNC':
      return { output: 'OPENED HOTSYNC', ok: true, shouldClearInput: true, openModal: 'hotsync' };

    case 'CAL':
      return { output: 'OPENED CALENDAR', ok: true, shouldClearInput: true, openModal: 'calendar' };

    case 'STATS':
      return { output: 'OPENED STATS', ok: true, shouldClearInput: true, openModal: 'stats' };

    case 'GREP':
      return { output: 'OPENED SEARCH', ok: true, shouldClearInput: true, openModal: 'grep' };

    case 'FOCUS':
    case 'TIMER':
      return { output: 'OPENED FOCUS SPRINT TIMER', ok: true, shouldClearInput: true, openModal: 'focus' };

    case 'PROMPT':
      return { output: 'INSERTED DAILY WRITING PROMPT', ok: true, shouldClearInput: true, insertPrompt: true };

    case 'ABOUT':
      return { output: 'OPENED ABOUT', ok: true, shouldClearInput: true, openModal: 'about' };

    case 'SETTINGS':
      return { output: 'OPENED SETTINGS', ok: true, shouldClearInput: true, openModal: 'settings' };

    case 'BACKUP':
      return { output: 'EXPORTED JSON BACKUP', ok: true, shouldClearInput: true, backupRequested: true };

    case 'EXIT':
    case 'QUIT':
    case 'CLEAR':
      return { output: '', ok: true, shouldClearInput: true, closeBar: true };

    default:
      return {
        output: `SYNTAX ERROR: "${trimmed}" — TYPE HELP`,
        ok: false,
        shouldClearInput: true,
      };
  }
}
