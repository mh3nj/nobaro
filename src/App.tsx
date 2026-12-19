import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ACHIEVEMENT_NAMES,
  APP_NAME,
  APP_VERSION,
  DAILY_QUOTES,
  MOODS,
  MOOD_COLORS,
  THEMES,
  THEME_NAMES,
  XP_ASCII_CREATE,
  XP_FUTURE_LETTER,
  XP_MEDIA_ATTACH,
  XP_TEMPLATE_USE,
} from './core/constants';
import { Achievement, LangCode, Letter, MediaRef, Note, Player, Template } from './core/types';
import {
  countWords,
  dailyQuote,
  detectMediaType,
  downloadTextFile,
  friendlyDate,
  generateNoteId,
  getGapDates,
  lastYearDate,
  nowTime,
  today,
} from './core/utils';
import { calcNoteXp, calcStreakBonus, checkAchievements, getLevelIndex, getLevelName, xpForNextLevel } from './core/playerLogic';
import { executeCommand } from './core/commandLayer';
import { flipThemeVariant } from './core/mh3njThemes';
import {
  loadAchievements,
  loadAsciiArt,
  loadLetters,
  loadNotes,
  loadPlayer,
  loadTemplates,
  saveAchievements,
  saveCustomAsciiArt,
  saveLetters,
  saveNotes,
  savePlayer,
  saveTemplates,
} from './core/storage';
import { AsciiArtItem } from './assets/builtinAscii';
import { LANG_OPTIONS, getRandomWritingPrompt, isRtlLang, t } from './assets/lang';
import {
  playAchievement,
  playAttach,
  playBurn,
  playFloppyWrite,
  playKeyClick,
  playLetterOpen,
  playLevelUp,
  playNotify,
  playPetChirp,
  playSad,
  playSave,
  playSeal,
  playStartup,
  playStreak,
  setSoundEnabled,
} from './assets/sounds';
import { NobaroLogo } from './components/NobaroLogo';
import { PixelPetRoamer, PixelPetStudioModal, getPetDef } from './components/PixelPet';
import { MoodBarCanvas, QbModal } from './components/QbModal';
import { ScreensaverModal } from './components/ScreensaverModal';
import {
  CalendarModal,
  MonthViewModal,
  MoodGraphModal,
  StatsModal,
  WordFreqModal,
} from './components/StatsModals';
import { AsciiGalleryModal } from './components/AsciiGalleryModal';
import { TemplatesModal } from './components/TemplatesModal';
import {
  AboutModal,
  BurnNoteModal,
  CozyReaderModal,
  DueLettersModal,
  ExportModal,
  HistoryModal,
  MediaPreviewModal,
  PasswordGate,
  SealLetterModal,
  SearchModal,
  SettingsModal,
} from './components/ToolModals';
import {
  CassetteRecorderModal,
  FocusTimerModal,
  HotSyncModal,
  LinkThreadModal,
  ThemeGalleryModal,
  YearInPixelsModal,
} from './components/NostalgiaModals';

type ModalType =
  | null
  | 'history'
  | 'cozy'
  | 'stats'
  | 'calendar'
  | 'mood_graph'
  | 'word_freq'
  | 'month_view'
  | 'pixels'
  | 'grep'
  | 'ascii'
  | 'templates'
  | 'screensaver'
  | 'settings'
  | 'about'
  | 'seal'
  | 'due_letters'
  | 'burn'
  | 'export_plain'
  | 'export_md'
  | 'export_encrypted'
  | 'export_annual'
  | 'unsent_prompt'
  | 'cassette'
  | 'focus'
  | 'link_thread'
  | 'themes'
  | 'hotsync'
  | 'pets';

interface NoticeDialog {
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}

const FONT_FAMILIES = [
  'Courier New',
  'Consolas',
  'Georgia',
  'Arial',
  'Times New Roman',
  'Segoe UI',
  'Verdana',
  'Calibri',
  'Comic Sans MS',
];

const FONT_SIZES = ['8', '9', '10', '11', '12', '14', '16', '18', '22', '26', '30'];
const HIGHLIGHT_COLORS = ['#FFFF00', '#00FFFF', '#00FF00', '#FF00FF'];

export function App() {
  const [notes, setNotes] = useState<Note[]>(() => loadNotes());
  const [player, setPlayer] = useState<Player>(() => loadPlayer());
  const [achievements, setAchievements] = useState<Achievement[]>(() => loadAchievements());
  const [letters, setLetters] = useState<Letter[]>(() => loadLetters());
  const [templates, setTemplates] = useState<Template[]>(() => loadTemplates());
  const [asciiItems, setAsciiItems] = useState<AsciiArtItem[]>(() => loadAsciiArt());

  const [locked, setLocked] = useState<boolean>(() => loadPlayer().has_password);
  const [currentNote, setCurrentNote] = useState<Note | null>(null);
  const [draftDate, setDraftDate] = useState<string>(today());
  const [headerLabel, setHeaderLabel] = useState<string>('');
  const [mood, setMood] = useState<string>(':)');
  const [tags, setTags] = useState<string>('');
  const [draftMedia, setDraftMedia] = useState<MediaRef[]>([]);
  const [linkedNoteId, setLinkedNoteId] = useState<string | undefined>(undefined);
  const [isModified, setIsModified] = useState<boolean>(false);
  const [editorDir, setEditorDir] = useState<'ltr' | 'rtl'>(() =>
    loadPlayer().default_rtl ? 'rtl' : 'ltr',
  );
  const [fontFamily, setFontFamily] = useState<string>(() => loadPlayer().default_font);
  const [fontSize, setFontSize] = useState<string>('11');
  const [highlightIdx, setHighlightIdx] = useState<number>(0);

  const [openMenu, setOpenMenu] = useState<'file' | 'view' | 'tools' | null>(null);
  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [previewMedia, setPreviewMedia] = useState<MediaRef | null>(null);
  const [noticeQueue, setNoticeQueue] = useState<NoticeDialog[]>([]);
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [floppyMsg, setFloppyMsg] = useState<string>('');
  const [wordCount, setWordCount] = useState<number>(0);
  const [unsentTo, setUnsentTo] = useState<string>('');
  const [cmdOpen, setCmdOpen] = useState<boolean>(false);
  const [cmdInput, setCmdInput] = useState<string>('');
  const [cmdOut, setCmdOut] = useState<string>('READY. TYPE HELP FOR COMMANDS.');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [cmdHistoryIdx, setCmdHistoryIdx] = useState<number>(-1);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);
  const [sidebarSearch, setSidebarSearch] = useState<string>('');
  const [sidebarMoodFilter, setSidebarMoodFilter] = useState<string>('ALL');
  const [petReaction, setPetReaction] = useState<number>(0);

  const editorRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingAttachType = useRef<'image' | 'audio' | 'video' | 'file'>('file');
  const colorInputRef = useRef<HTMLInputElement | null>(null);
  const cmdInputRef = useRef<HTMLInputElement | null>(null);
  const startupDoneRef = useRef(false);

  const theme = THEMES[player.theme] || THEMES['QBasic Classic'];
  const lang = player.ui_language;

  useEffect(() => {
    setSoundEnabled(player.sound_enabled);
  }, [player.sound_enabled]);

  // Apply CSS custom properties for active theme
  const themeVars = useMemo(
    () =>
      ({
        '--nb-bg': theme.bg,
        '--nb-bg-edit': theme.bg_edit,
        '--nb-bg-header': theme.bg_header,
        '--nb-bg-btn': theme.bg_btn,
        '--nb-bg-btn-sel': theme.bg_btn_sel,
        '--nb-fg': theme.fg,
        '--nb-fg-dim': theme.fg_dim,
        '--nb-accent': theme.accent,
        '--nb-border': theme.border,
      }) as React.CSSProperties,
    [theme],
  );

  const pushNotice = useCallback((n: NoticeDialog) => {
    setNoticeQueue((prev) => [...prev, n]);
  }, []);

  const showTempStatus = useCallback((msg: string, ms = 2200) => {
    setStatusMsg(msg);
    window.setTimeout(() => {
      setStatusMsg('');
    }, ms);
  }, []);

  const showFloppyActivity = useCallback((label: string) => {
    setFloppyMsg(label);
    playFloppyWrite();
    window.setTimeout(() => {
      setFloppyMsg('');
    }, 1100);
  }, []);

  // Update document title
  useEffect(() => {
    const label = headerLabel || friendlyDate(draftDate, player.use_pahlavi, lang);
    document.title = `${APP_NAME} v${APP_VERSION} — ${label}${isModified ? ' *' : ''}`;
  }, [draftDate, headerLabel, isModified, player.use_pahlavi, lang]);

  // Startup sequence
  useEffect(() => {
    if (locked || startupDoneRef.current) return;
    startupDoneRef.current = true;
    playStartup();

    const loadedPlayer = loadPlayer();
    const loadedNotes = loadNotes();
    const loadedLetters = loadLetters();

    if (!loadedPlayer.last_open) {
      pushNotice({
        title: `${t(loadedPlayer.ui_language, 'app_name')} v${APP_VERSION}`,
        body: t(loadedPlayer.ui_language, 'welcome_body'),
      });
    }

    const due = loadedLetters.filter(
      (l) => !l.is_read && l.letter_type === 'future' && l.unlock_date <= today(),
    );
    if (due.length > 0) {
      playLetterOpen();
      pushNotice({
        title: t(loadedPlayer.ui_language, 'letter_opened'),
        body: `${due.length} — ${t(loadedPlayer.ui_language, 'future_letter')}`,
        actionLabel: t(loadedPlayer.ui_language, 'open_selected'),
        onAction: () => setActiveModal('due_letters'),
      });
    }

    if (loadedPlayer.show_last_year) {
      const ly = lastYearDate();
      const found = loadedNotes.find((n) => n.date === ly && n.note_type === 'normal');
      if (found) {
        playNotify();
        pushNotice({
          title: t(loadedPlayer.ui_language, 'last_year'),
          body: `(${ly}) ${found.mood}\n\n${found.content.slice(0, 300)}${found.content.length > 300 ? '...' : ''}`,
          actionLabel: t(loadedPlayer.ui_language, 'open_selected'),
          onAction: () => loadNoteIntoEditor(found),
        });
      }
    }

    const gaps = getGapDates(loadedNotes);
    if (gaps.length > 0) {
      pushNotice({
        title: t(loadedPlayer.ui_language, 'app_name'),
        body: `${t(loadedPlayer.ui_language, 'fill_gaps')}\n\n${gaps[0]}`,
        actionLabel: `${t(loadedPlayer.ui_language, 'new_note')} (${gaps[0]})`,
        onAction: () => {
          setupNewNote(gaps[0]);
        },
      });
    }

    const nextP = { ...loadedPlayer, last_open: today() };
    setPlayer(nextP);
    savePlayer(nextP);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locked]);

  const getEditorPlainAndHtml = () => {
    const el = editorRef.current;
    if (!el) return { content: '', html: '' };
    return {
      content: el.innerText.replace(/\u00a0/g, ' '),
      html: el.innerHTML,
    };
  };

  const setupNewNote = useCallback(
    (customDate?: string, customHeader?: string, initialHtml?: string, initialTags?: string) => {
      setCurrentNote(null);
      setDraftDate(customDate || today());
      setHeaderLabel(customHeader || '');
      setMood(':)');
      setTags(initialTags ?? '');
      setDraftMedia([]);
      setLinkedNoteId(undefined);
      setIsModified(false);
      setMobileSidebarOpen(false);
      setEditorDir(player.default_rtl ? 'rtl' : 'ltr');
      if (editorRef.current) {
        editorRef.current.innerHTML = initialHtml ?? '';
        setWordCount(countWords(editorRef.current.innerText));
        editorRef.current.focus();
      } else {
        setWordCount(0);
      }
    },
    [player.default_rtl],
  );

  const loadNoteIntoEditor = useCallback((note: Note) => {
    setCurrentNote(note);
    setDraftDate(note.date);
    setHeaderLabel('');
    setMood(note.mood || ':|');
    setTags(note.tags || '');
    setDraftMedia(note.media || []);
    setLinkedNoteId(note.linked_note_id);
    setIsModified(false);
    setMobileSidebarOpen(false);
    if (editorRef.current) {
      if (note.html) {
        editorRef.current.innerHTML = note.html;
      } else {
        editorRef.current.innerText = note.content;
      }
      setWordCount(countWords(editorRef.current.innerText));
      editorRef.current.focus();
    }
  }, []);

  const handleSaveNote = useCallback(
    (silent = false): boolean => {
      const { content, html } = getEditorPlainAndHtml();
      const cleanTags = tags.trim();
      const isNew = currentNote === null;

      if (!content.trim() && isNew && draftMedia.length === 0) {
        if (!silent) showTempStatus(t(lang, 'empty_note_skipped'));
        return false;
      }

      const usedFormatting = html !== content && /<[^>]+>/.test(html);
      const wc = countWords(content);
      const oldLevelIdx = getLevelIndex(player.xp);
      let savedNote: Note;
      let nextNotes: Note[];
      let nextPlayer = { ...player };

      if (isNew) {
        const xp = calcNoteXp(content, draftMedia.length > 0, usedFormatting);
        savedNote = {
          id: generateNoteId(),
          date: draftDate || today(),
          time_written: nowTime(),
          mood,
          content,
          html,
          tags: cleanTags,
          note_type: 'normal',
          sealed_until: '',
          xp_earned: xp,
          word_count: wc,
          media: draftMedia,
          linked_note_id: linkedNoteId,
        };
        nextNotes = [...notes, savedNote].sort((a, b) => a.date.localeCompare(b.date));
        nextPlayer.xp += xp;
      } else {
        savedNote = {
          ...currentNote,
          mood,
          content,
          html,
          tags: cleanTags,
          time_written: nowTime(),
          word_count: wc,
          media: draftMedia,
          linked_note_id: linkedNoteId,
        };
        nextNotes = notes.map((n) => (n.id === savedNote.id ? savedNote : n));
      }

      const { newly, updatedAchievements, updatedPlayer } = checkAchievements(
        nextNotes,
        achievements,
        nextPlayer,
      );
      nextPlayer = updatedPlayer;

      if (isNew && nextPlayer.current_streak >= 3) {
        const bonus = calcStreakBonus(nextPlayer.current_streak);
        if (bonus > 0) {
          nextPlayer.xp += bonus;
          playStreak(nextPlayer.current_streak);
        }
      }

      nextPlayer.level = getLevelIndex(nextPlayer.xp);
      if (isNew && nextPlayer.level > oldLevelIdx) {
        const newLvl = getLevelName(nextPlayer.xp);
        playLevelUp();
        pushNotice({
          title: t(lang, 'level_up_title'),
          body: `${newLvl}\n\n${t(lang, 'xp')}: ${nextPlayer.xp}`,
        });
      }

      setNotes(nextNotes);
      saveNotes(nextNotes);
      setAchievements(updatedAchievements);
      saveAchievements(updatedAchievements);
      setPlayer(nextPlayer);
      savePlayer(nextPlayer);
      setCurrentNote(savedNote);
      setIsModified(false);
      setHeaderLabel('');

      if (newly.length > 0) {
        playAchievement();
        pushNotice({
          title: t(lang, 'achiev_unlocked_title'),
          body: newly.map((id) => ACHIEVEMENT_NAMES[id] || id).join('\n'),
        });
      }

      if (!silent) {
        playSave();
        setPetReaction((r) => r + 1);
        showFloppyActivity(`WRITING A:\\DATA\\${savedNote.date}.NBO`);
        showTempStatus(`✓ ${t(lang, 'save_ok')} — ${friendlyDate(savedNote.date, player.use_pahlavi, lang)}`);
      }
      return true;
    },
    [
      achievements,
      currentNote,
      draftDate,
      draftMedia,
      lang,
      linkedNoteId,
      mood,
      notes,
      player,
      pushNotice,
      showFloppyActivity,
      showTempStatus,
      tags,
    ],
  );

  // Auto-save timer
  useEffect(() => {
    if (player.auto_save_secs <= 0 || !isModified) return;
    const id = window.setInterval(() => {
      handleSaveNote(true);
    }, player.auto_save_secs * 1000);
    return () => clearInterval(id);
  }, [player.auto_save_secs, isModified, handleSaveNote]);

  // Formatting commands
  const execFmt = useCallback((cmd: string, value?: string) => {
    editorRef.current?.focus();
    document.execCommand(cmd, false, value);
    setIsModified(true);
    setAchievements((prev) => {
      const target = prev.find((a) => a.id === 'RICH_TEXT');
      if (target && !target.unlocked) {
        const next = prev.map((a) =>
          a.id === 'RICH_TEXT' ? { ...a, unlocked: true, unlocked_date: today() } : a,
        );
        saveAchievements(next);
        return next;
      }
      return prev;
    });
  }, []);

  const cycleHighlight = () => {
    const color = HIGHLIGHT_COLORS[highlightIdx % HIGHLIGHT_COLORS.length];
    setHighlightIdx((i) => i + 1);
    execFmt('hiliteColor', color);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (locked || activeModal === 'screensaver') return;
      if (e.ctrlKey || e.metaKey) {
        const k = e.key.toLowerCase();
        if (k === 's') {
          e.preventDefault();
          handleSaveNote();
        } else if (k === 'n') {
          e.preventDefault();
          if (isModified) handleSaveNote(true);
          setupNewNote();
        } else if (k === 'f') {
          e.preventDefault();
          setActiveModal('grep');
        } else if (k === 'b' && document.activeElement === editorRef.current) {
          e.preventDefault();
          execFmt('bold');
        } else if (k === 'i' && document.activeElement === editorRef.current) {
          e.preventDefault();
          execFmt('italic');
        } else if (k === 'u' && document.activeElement === editorRef.current) {
          e.preventDefault();
          execFmt('underline');
        }
      } else {
        if (e.key === 'F2') {
          e.preventDefault();
          setCmdOpen((o) => {
            const next = !o;
            if (next) window.setTimeout(() => cmdInputRef.current?.focus(), 20);
            return next;
          });
        } else if (e.key === 'Escape' && cmdOpen) {
          setCmdOpen(false);
        } else if (e.key === 'F4') {
          e.preventDefault();
          setActiveModal('focus');
        } else if (e.key === 'F5') {
          e.preventDefault();
          setActiveModal('cozy');
        } else if (e.key === 'F6') {
          e.preventDefault();
          setActiveModal('stats');
        } else if (e.key === 'F7') {
          e.preventDefault();
          setActiveModal('calendar');
        } else if (e.key === 'F8') {
          e.preventDefault();
          setActiveModal('ascii');
        } else if (e.key === 'F9') {
          e.preventDefault();
          setActiveModal('templates');
        } else if (e.key === 'F10') {
          e.preventDefault();
          setActiveModal('screensaver');
        } else if (e.key === 'F12') {
          e.preventDefault();
          setActiveModal('settings');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeModal, cmdOpen, execFmt, handleSaveNote, isModified, locked, setupNewNote]);

  // Close menus on outside click
  useEffect(() => {
    if (!openMenu) return;
    const close = () => setOpenMenu(null);
    window.addEventListener('mousedown', close);
    return () => window.removeEventListener('mousedown', close);
  }, [openMenu]);

  // Attach file handler
  const triggerAttach = (type: 'image' | 'audio' | 'video' | 'file') => {
    pendingAttachType.current = type;
    if (fileInputRef.current) {
      fileInputRef.current.accept =
        type === 'image'
          ? 'image/*'
          : type === 'audio'
          ? 'audio/*'
          : type === 'video'
          ? 'video/*'
          : '*/*';
      fileInputRef.current.value = '';
      fileInputRef.current.click();
    }
  };

  const handleFileChosen = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const mtype =
        pendingAttachType.current === 'file' ? detectMediaType(file.name) : pendingAttachType.current;
      const ref: MediaRef = {
        id: generateNoteId(),
        name: file.name,
        media_type: mtype,
        dataUrl,
        mimeType: file.type,
        caption: file.name,
      };
      setDraftMedia((prev) => [...prev, ref]);
      const icon = { image: '[IMG]', audio: '[SND]', video: '[VID]', file: '[FILE]' }[mtype];
      if (editorRef.current) {
        editorRef.current.focus();
        document.execCommand(
          'insertHTML',
          false,
          `&nbsp;<span style="text-decoration:underline;color:${theme.border}"> ${icon} ${file.name} </span>&nbsp;`,
        );
      }
      const nextP = { ...player, xp: player.xp + XP_MEDIA_ATTACH };
      setPlayer(nextP);
      savePlayer(nextP);
      setAchievements((prev) => {
        const next = prev.map((a) =>
          a.id === 'MEDIA_STAR' && !a.unlocked ? { ...a, unlocked: true, unlocked_date: today() } : a,
        );
        saveAchievements(next);
        return next;
      });
      playAttach();
      setIsModified(true);
    };
    reader.readAsDataURL(file);
  };

  const injectAsciiArt = (art: string) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    const pre = document.createElement('pre');
    pre.className = 'nobaro-ascii';
    pre.textContent = art;
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current.contains(sel.anchorNode)) {
      const range = sel.getRangeAt(0);
      range.deleteContents();
      range.insertNode(document.createElement('br'));
      range.insertNode(pre);
    } else {
      editorRef.current.appendChild(pre);
      editorRef.current.appendChild(document.createElement('br'));
    }
    setIsModified(true);
    setWordCount(countWords(editorRef.current.innerText));
    const nextP = { ...player, xp: player.xp + XP_ASCII_CREATE };
    setPlayer(nextP);
    savePlayer(nextP);
    setAchievements((prev) => {
      const next = prev.map((a) =>
        a.id === 'ASCII_ARTIST' && !a.unlocked ? { ...a, unlocked: true, unlocked_date: today() } : a,
      );
      saveAchievements(next);
      return next;
    });
  };

  const allNormalNotes = useMemo(() => {
    const normals = notes.filter((n) => n.note_type === 'normal');
    return [...normals].sort((a, b) =>
      `${b.date} ${b.time_written}`.localeCompare(`${a.date} ${a.time_written}`),
    );
  }, [notes]);

  const sidebarNotes = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    return allNormalNotes.filter((n) => {
      if (sidebarMoodFilter !== 'ALL' && n.mood !== sidebarMoodFilter) return false;
      if (!q) return true;
      return (
        n.content.toLowerCase().includes(q) ||
        n.tags.toLowerCase().includes(q) ||
        n.date.includes(q)
      );
    });
  }, [allNormalNotes, sidebarMoodFilter, sidebarSearch]);

  const dateCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const n of allNormalNotes) counts[n.date] = (counts[n.date] || 0) + 1;
    return counts;
  }, [allNormalNotes]);

  const dueLetters = useMemo(
    () => letters.filter((l) => !l.is_read && l.letter_type === 'future' && l.unlock_date <= today()),
    [letters],
  );

  const levelName = getLevelName(player.xp);
  const nextXp = xpForNextLevel(player.xp);
  const quote = dailyQuote(DAILY_QUOTES);

  const brightMemories = useMemo(
    () =>
      notes.filter(
        (n) => n.note_type === 'normal' && (n.mood === ':D' || n.mood === ':)') && n.id !== currentNote?.id,
      ),
    [notes, currentNote?.id],
  );

  const linkedTargetNote = useMemo(
    () => (linkedNoteId ? notes.find((n) => n.id === linkedNoteId) : undefined),
    [linkedNoteId, notes],
  );

  const insertPlainStamp = useCallback((stamp: string) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand('insertText', false, stamp);
    setIsModified(true);
    setWordCount(countWords(editorRef.current.innerText));
  }, []);

  const insertWritingPrompt = useCallback(() => {
    const prompt = getRandomWritingPrompt(lang);
    insertPlainStamp(`\n[ ? ] ${prompt}\n\n`);
    showTempStatus(t(lang, 'writing_prompt'));
  }, [insertPlainStamp, lang, showTempStatus]);

  const attachCassetteAudio = useCallback(
    (media: MediaRef) => {
      setDraftMedia((prev) => [...prev, media]);
      if (editorRef.current) {
        editorRef.current.focus();
        document.execCommand(
          'insertHTML',
          false,
          `&nbsp;<span style="text-decoration:underline;color:${theme.border}"> [TAPE] ${media.caption} </span>&nbsp;`,
        );
      }
      const nextP = { ...player, xp: player.xp + XP_MEDIA_ATTACH };
      nextP.level = getLevelIndex(nextP.xp);
      setPlayer(nextP);
      savePlayer(nextP);
      setIsModified(true);
    },
    [player, theme.border],
  );

  const applyPlayerPatch = useCallback(
    (patch: Partial<Player>) => {
      setPlayer((prev) => {
        const nextP = { ...prev, ...patch };
        savePlayer(nextP);
        return nextP;
      });
      if (patch.default_rtl !== undefined) {
        setEditorDir(patch.default_rtl ? 'rtl' : 'ltr');
      }
    },
    [],
  );

  const MOOD_NAME_KEYS: Record<string, string> = {
    ':)': 'mood_happy',
    ':D': 'mood_laugh',
    ':|': 'mood_neutral',
    ':(': 'mood_sad',
    ';(': 'mood_crying',
  };

  const handleBackupJson = () => {
    const payload = {
      exported_at: new Date().toISOString(),
      player,
      notes,
      achievements,
      letters,
      templates,
    };
    showFloppyActivity(`WRITING A:\\NOBARO_BACKUP_${today()}.JSON`);
    downloadTextFile(`nobaro_backup_${today()}.json`, JSON.stringify(payload, null, 2), 'application/json');
    showTempStatus(t(lang, 'backup_ok'));
  };

  const runDosCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setCmdHistory((prev) => [trimmed, ...prev.filter((h) => h !== trimmed)].slice(0, 40));
    setCmdHistoryIdx(-1);

    const segments = trimmed
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean);

    let shadowTheme = player.theme;
    let shadowPetEnabled = player.pet_enabled;
    const patchAccum: Partial<Player> = {};
    const outputs: string[] = [];
    let shouldClear = false;

    for (const seg of segments) {
      const res = executeCommand(seg, {
        notes,
        currentTheme: shadowTheme,
        currentXp: player.xp,
        currentStreak: player.current_streak,
        petEnabled: shadowPetEnabled,
        canSave: () => {
          const { content } = getEditorPlainAndHtml();
          return Boolean(content.trim() || currentNote !== null || draftMedia.length > 0);
        },
      });
      if (res.output) outputs.push(res.output);
      if (res.shouldClearInput) shouldClear = true;
      if (res.closeBar) setCmdOpen(false);
      if (res.openModal) setActiveModal(res.openModal);
      if (res.setTheme) {
        shadowTheme = res.setTheme;
        patchAccum.theme = res.setTheme;
      }
      if (res.setLang) {
        patchAccum.ui_language = res.setLang;
        patchAccum.default_rtl = isRtlLang(res.setLang);
      }
      if (res.setPetEnabled !== undefined) {
        shadowPetEnabled = res.setPetEnabled;
        patchAccum.pet_enabled = res.setPetEnabled;
      }
      if (res.setPetType) {
        patchAccum.pet_type = res.setPetType;
        playPetChirp(res.setPetType);
      }
      if (res.setPetSize !== undefined) patchAccum.pet_size = res.setPetSize;
      if (res.setPetSpeed !== undefined) patchAccum.pet_speed = res.setPetSpeed;
      if (res.setCrt !== undefined) patchAccum.crt_scanlines = res.setCrt;
      if (res.setBeeps !== undefined) patchAccum.keystroke_beeps = res.setBeeps;
      if (res.setPahlavi !== undefined) patchAccum.use_pahlavi = res.setPahlavi;
      if (res.setMood) {
        setMood(res.setMood);
        setIsModified(true);
      }
      if (res.loadNote) {
        if (isModified) handleSaveNote(true);
        loadNoteIntoEditor(res.loadNote);
      } else if (res.newNoteDate) {
        if (isModified) handleSaveNote(true);
        setupNewNote(res.newNoteDate === today() ? undefined : res.newNoteDate);
      }
      if (res.saveRequested) {
        handleSaveNote(false);
      }
      if (res.insertPrompt) {
        insertWritingPrompt();
      }
      if (res.backupRequested) {
        handleBackupJson();
      }
    }

    if (Object.keys(patchAccum).length > 0) {
      applyPlayerPatch(patchAccum);
    }
    if (outputs.length > 0) setCmdOut(outputs.join(' | '));
    if (shouldClear) setCmdInput('');
  };

  const dailyGoal = Math.max(20, player.daily_word_goal || 200);
  const goalPct = Math.min(100, Math.round((wordCount * 100) / dailyGoal));

  const tbBtnStyle: React.CSSProperties = {
    backgroundColor: theme.bg_btn,
    color: theme.fg,
    border: `1px solid ${theme.border}66`,
  };

  const activePetDef = getPetDef(player.pet_type);

  return (
    <div
      dir={isRtlLang(lang) ? 'rtl' : 'ltr'}
      style={{
        ...themeVars,
        backgroundColor: theme.bg,
        color: theme.fg,
        fontFamily: theme.font,
      }}
      className="h-screen w-screen flex flex-col select-none overflow-hidden relative"
    >
      {player.crt_scanlines && <div className="nobaro-crt-overlay" />}

      {locked && (
        <PasswordGate
          theme={theme}
          lang={lang}
          expectedHash={player.password_hash}
          onUnlock={() => setLocked(false)}
        />
      )}

      {/* Hidden inputs for file attach & color picker */}
      <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileChosen} />
      <input
        ref={colorInputRef}
        type="color"
        className="hidden"
        onChange={(e) => execFmt('foreColor', e.target.value)}
      />

      {/* Native-style Desktop Title + Menu Bar */}
      <div
        className="flex items-center justify-between px-2 py-1 border-b text-xs"
        style={{ backgroundColor: theme.bg_header, borderColor: theme.border }}
      >
        <div className="flex items-center gap-1 relative" onMouseDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen((v) => !v)}
            className="md:hidden px-1.5 py-0.5 mr-1 border cursor-pointer"
            style={tbBtnStyle}
            title="Entries Sidebar"
          >
            [≡]
          </button>
          <NobaroLogo color={theme.accent} size={18} className="mr-1 shrink-0" />
          <span className="font-bold mr-2 sm:mr-3 truncate" style={{ color: theme.accent }}>
            {t(lang, 'app_name')} v{APP_VERSION}
          </span>

          {/* File menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'file' ? null : 'file'))}
              className="px-2 py-0.5 cursor-pointer"
              style={{ backgroundColor: openMenu === 'file' ? theme.select_bg : 'transparent' }}
            >
              {t(lang, 'menu_file')}
            </button>
            {openMenu === 'file' && (
              <div
                className="absolute left-0 top-full mt-0.5 w-52 border z-40 py-1 shadow-xl"
                style={{ backgroundColor: theme.bg_edit, borderColor: theme.border }}
              >
                <MenuItem theme={theme} label={`${t(lang, 'new_note')}  Ctrl+N`} onClick={() => { setOpenMenu(null); if (isModified) handleSaveNote(true); setupNewNote(); }} />
                <MenuItem theme={theme} label={`${t(lang, 'save_note')}  Ctrl+S`} onClick={() => { setOpenMenu(null); handleSaveNote(); }} />
                <MenuSep theme={theme} />
                <MenuItem
                  theme={theme}
                  label={t(lang, 'burn_note')}
                  onClick={() => {
                    setOpenMenu(null);
                    if (!currentNote) {
                      showTempStatus(t(lang, 'no_notes'));
                    } else {
                      setActiveModal('burn');
                    }
                  }}
                />
                <MenuSep theme={theme} />
                <MenuItem theme={theme} label={`${t(lang, 'export')}: ${t(lang, 'export_plain')}`} onClick={() => { setOpenMenu(null); setActiveModal('export_plain'); }} />
                <MenuItem theme={theme} label={`${t(lang, 'export')}: ${t(lang, 'export_md')}`} onClick={() => { setOpenMenu(null); setActiveModal('export_md'); }} />
                <MenuItem theme={theme} label={`${t(lang, 'export')}: ${t(lang, 'export_encrypted')}`} onClick={() => { setOpenMenu(null); setActiveModal('export_encrypted'); }} />
                <MenuItem theme={theme} label={t(lang, 'annual_review')} onClick={() => { setOpenMenu(null); setActiveModal('export_annual'); }} />
                <MenuSep theme={theme} />
                <MenuItem theme={theme} label={t(lang, 'quit')} onClick={() => { setOpenMenu(null); handleBackupJson(); }} />
              </div>
            )}
          </div>

          {/* View menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'view' ? null : 'view'))}
              className="px-2 py-0.5 cursor-pointer"
              style={{ backgroundColor: openMenu === 'view' ? theme.select_bg : 'transparent' }}
            >
              {t(lang, 'menu_view')}
            </button>
            {openMenu === 'view' && (
              <div
                className="absolute left-0 top-full mt-0.5 w-56 border z-40 py-1 shadow-xl"
                style={{ backgroundColor: theme.bg_edit, borderColor: theme.border }}
              >
                <MenuItem theme={theme} label={t(lang, 'history')} onClick={() => { setOpenMenu(null); setActiveModal('history'); }} />
                <MenuItem theme={theme} label={`${t(lang, 'cozy_mode')}  F5`} onClick={() => { setOpenMenu(null); setActiveModal('cozy'); }} />
                <MenuSep theme={theme} />
                <MenuItem theme={theme} label={`${t(lang, 'stats')}  F6`} onClick={() => { setOpenMenu(null); setActiveModal('stats'); }} />
                <MenuItem theme={theme} label={`${t(lang, 'calendar')}  F7`} onClick={() => { setOpenMenu(null); setActiveModal('calendar'); }} />
                <MenuItem theme={theme} label={t(lang, 'year_pixels')} onClick={() => { setOpenMenu(null); setActiveModal('pixels'); }} />
                <MenuItem theme={theme} label={t(lang, 'mood_graph')} onClick={() => { setOpenMenu(null); setActiveModal('mood_graph'); }} />
                <MenuItem theme={theme} label={t(lang, 'word_freq')} onClick={() => { setOpenMenu(null); setActiveModal('word_freq'); }} />
                <MenuItem theme={theme} label={t(lang, 'month_view')} onClick={() => { setOpenMenu(null); setActiveModal('month_view'); }} />
              </div>
            )}
          </div>

          {/* Tools menu */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((m) => (m === 'tools' ? null : 'tools'))}
              className="px-2 py-0.5 cursor-pointer"
              style={{ backgroundColor: openMenu === 'tools' ? theme.select_bg : 'transparent' }}
            >
              {t(lang, 'menu_tools')}
            </button>
            {openMenu === 'tools' && (
              <div
                className="absolute left-0 top-full mt-0.5 w-60 border z-40 py-1 shadow-xl"
                style={{ backgroundColor: theme.bg_edit, borderColor: theme.border }}
              >
                <MenuItem theme={theme} label={`${t(lang, 'grep')}  Ctrl+F`} onClick={() => { setOpenMenu(null); setActiveModal('grep'); }} />
                <MenuItem
                  theme={theme}
                  label={`${t(lang, 'immediate_dos')}  F2`}
                  onClick={() => {
                    setOpenMenu(null);
                    setCmdOpen(true);
                    window.setTimeout(() => cmdInputRef.current?.focus(), 20);
                  }}
                />
                <MenuItem theme={theme} label={`${t(lang, 'focus_timer')}  F4`} onClick={() => { setOpenMenu(null); setActiveModal('focus'); }} />
                <MenuItem
                  theme={theme}
                  label={t(lang, 'writing_prompt')}
                  onClick={() => {
                    setOpenMenu(null);
                    insertWritingPrompt();
                  }}
                />
                <MenuSep theme={theme} />
                <MenuItem
                  theme={theme}
                  label={t(lang, 'future_letter')}
                  onClick={() => {
                    setOpenMenu(null);
                    setupNewNote(today(), `${t(lang, 'future_letter')} — ${today()}`);
                    pushNotice({
                      title: t(lang, 'future_letter'),
                      body: t(lang, 'seal_btn'),
                    });
                  }}
                />
                <MenuItem
                  theme={theme}
                  label={t(lang, 'unsent_letter')}
                  onClick={() => {
                    setOpenMenu(null);
                    setUnsentTo('');
                    setActiveModal('unsent_prompt');
                  }}
                />
                <MenuSep theme={theme} />
                <MenuItem theme={theme} label={`${t(lang, 'ascii_art')}  F8`} onClick={() => { setOpenMenu(null); setActiveModal('ascii'); }} />
                <MenuItem theme={theme} label={`${t(lang, 'templates')}  F9`} onClick={() => { setOpenMenu(null); setActiveModal('templates'); }} />
                <MenuItem theme={theme} label={t(lang, 'cassette_tape')} onClick={() => { setOpenMenu(null); setActiveModal('cassette'); }} />
                <MenuItem theme={theme} label={`${t(lang, 'screensaver')}  F10`} onClick={() => { setOpenMenu(null); setActiveModal('screensaver'); }} />
                <MenuSep theme={theme} />
                <MenuItem theme={theme} label={`${t(lang, 'pixel_pets')} (${t(lang, activePetDef.nameKey)})`} onClick={() => { setOpenMenu(null); setActiveModal('pets'); }} />
                <MenuItem theme={theme} label={`${t(lang, 'theme_gallery')} (${THEME_NAMES.length})`} onClick={() => { setOpenMenu(null); setActiveModal('themes'); }} />
                <MenuItem theme={theme} label={t(lang, 'flip_theme')} onClick={() => { setOpenMenu(null); applyPlayerPatch({ theme: flipThemeVariant(player.theme) }); }} />
                <MenuItem theme={theme} label={t(lang, 'mobile_hotsync')} onClick={() => { setOpenMenu(null); setActiveModal('hotsync'); }} />
                <MenuItem theme={theme} label={`${t(lang, 'settings')}  F12`} onClick={() => { setOpenMenu(null); setActiveModal('settings'); }} />
                <MenuItem theme={theme} label={t(lang, 'about')} onClick={() => { setOpenMenu(null); setActiveModal('about'); }} />
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={lang}
            onChange={(e) => {
              const next = e.target.value as LangCode;
              applyPlayerPatch({ ui_language: next, default_rtl: isRtlLang(next) });
            }}
            aria-label={t(lang, 'ui_language_label')}
            className="px-1.5 py-0.5 border outline-none text-[11px] cursor-pointer"
            style={{ backgroundColor: theme.bg_btn, color: theme.accent, borderColor: theme.border }}
          >
            {LANG_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.short} · {opt.native}
              </option>
            ))}
          </select>
          <div className="hidden sm:block text-[11px]" style={{ color: theme.fg_dim }}>
            {headerLabel || friendlyDate(draftDate, player.use_pahlavi, lang)}
            {isModified ? ' *' : ''}
          </div>
        </div>
      </div>

      {/* Two-row Toolbar */}
      <div className="px-2 py-1 border-b space-y-1 text-xs" style={{ backgroundColor: theme.bg, borderColor: theme.border }}>
        {/* Row 1: Character & Heading formatting */}
        <div className="flex flex-wrap items-center gap-1">
          <button type="button" onClick={() => execFmt('bold')} title={t(lang, 'bold')} style={tbBtnStyle} className="px-2 py-0.5 font-bold cursor-pointer">
            B
          </button>
          <button type="button" onClick={() => execFmt('italic')} title={t(lang, 'italic')} style={tbBtnStyle} className="px-2 py-0.5 italic cursor-pointer">
            I
          </button>
          <button type="button" onClick={() => execFmt('underline')} title={t(lang, 'underline')} style={tbBtnStyle} className="px-2 py-0.5 underline cursor-pointer">
            U
          </button>
          <button type="button" onClick={() => execFmt('strikeThrough')} title={t(lang, 'strikethrough')} style={tbBtnStyle} className="px-2 py-0.5 line-through cursor-pointer">
            S~
          </button>
          <span className="mx-1 h-4 w-[1px]" style={{ backgroundColor: theme.border }} />
          <button type="button" onClick={cycleHighlight} title={t(lang, 'highlight')} style={tbBtnStyle} className="px-2 py-0.5 cursor-pointer">
            HL
          </button>
          <button type="button" onClick={() => colorInputRef.current?.click()} title={t(lang, 'font_color')} style={tbBtnStyle} className="px-2 py-0.5 cursor-pointer">
            A/
          </button>
          <span className="mx-1 h-4 w-[1px]" style={{ backgroundColor: theme.border }} />
          <span style={{ color: theme.fg_dim }}>{t(lang, 'font_label')}</span>
          <select
            value={fontFamily}
            onChange={(e) => {
              setFontFamily(e.target.value);
              execFmt('fontName', e.target.value);
            }}
            className="px-1.5 py-0.5 border outline-none text-xs"
            style={{ backgroundColor: theme.bg_btn, color: theme.fg, borderColor: theme.border }}
          >
            {FONT_FAMILIES.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
          <span style={{ color: theme.fg_dim }}>{t(lang, 'size_label')}</span>
          <select
            value={fontSize}
            onChange={(e) => {
              setFontSize(e.target.value);
              const n = Number(e.target.value);
              const cmdSize = n <= 9 ? '2' : n <= 12 ? '3' : n <= 16 ? '4' : n <= 22 ? '5' : '6';
              execFmt('fontSize', cmdSize);
            }}
            className="px-1.5 py-0.5 border outline-none text-xs"
            style={{ backgroundColor: theme.bg_btn, color: theme.fg, borderColor: theme.border }}
          >
            {FONT_SIZES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <span className="mx-1 h-4 w-[1px]" style={{ backgroundColor: theme.border }} />
          <button type="button" onClick={() => execFmt('formatBlock', 'H1')} style={tbBtnStyle} className="px-2 py-0.5 cursor-pointer">
            H1
          </button>
          <button type="button" onClick={() => execFmt('formatBlock', 'H2')} style={tbBtnStyle} className="px-2 py-0.5 cursor-pointer">
            H2
          </button>
          <button type="button" onClick={() => execFmt('formatBlock', 'H3')} style={tbBtnStyle} className="px-2 py-0.5 cursor-pointer">
            H3
          </button>
        </div>

        {/* Row 2: Align, Direction, Media, ASCII Art, Save/New */}
        <div className="flex flex-wrap items-center gap-1">
          <button type="button" onClick={() => execFmt('justifyLeft')} title={t(lang, 'align_left')} style={tbBtnStyle} className="px-2 py-0.5 cursor-pointer">
            ◀=
          </button>
          <button type="button" onClick={() => execFmt('justifyCenter')} title={t(lang, 'align_center')} style={tbBtnStyle} className="px-2 py-0.5 cursor-pointer">
            &nbsp;=&nbsp;
          </button>
          <button type="button" onClick={() => execFmt('justifyRight')} title={t(lang, 'align_right')} style={tbBtnStyle} className="px-2 py-0.5 cursor-pointer">
            =▶
          </button>
          <span className="mx-1 h-4 w-[1px]" style={{ backgroundColor: theme.border }} />
          <button
            type="button"
            onClick={() => setEditorDir('ltr')}
            style={{
              ...tbBtnStyle,
              backgroundColor: editorDir === 'ltr' ? theme.bg_btn_sel : theme.bg_btn,
              color: editorDir === 'ltr' ? theme.accent : theme.fg,
            }}
            className="px-2 py-0.5 cursor-pointer"
          >
            LTR
          </button>
          <button
            type="button"
            onClick={() => setEditorDir('rtl')}
            style={{
              ...tbBtnStyle,
              backgroundColor: editorDir === 'rtl' ? theme.bg_btn_sel : theme.bg_btn,
              color: editorDir === 'rtl' ? theme.accent : theme.fg,
            }}
            className="px-2 py-0.5 cursor-pointer"
          >
            RTL
          </button>
          <span className="mx-1 h-4 w-[1px]" style={{ backgroundColor: theme.border }} />
          <button type="button" onClick={() => triggerAttach('image')} title={t(lang, 'insert_image')} style={tbBtnStyle} className="px-2 py-0.5 cursor-pointer">
            [IMG]
          </button>
          <button type="button" onClick={() => triggerAttach('audio')} title={t(lang, 'insert_audio')} style={tbBtnStyle} className="px-2 py-0.5 cursor-pointer">
            [SND]
          </button>
          <button type="button" onClick={() => triggerAttach('video')} title={t(lang, 'insert_video')} style={tbBtnStyle} className="px-2 py-0.5 cursor-pointer">
            [VID]
          </button>
          <button type="button" onClick={() => triggerAttach('file')} title={t(lang, 'insert_file')} style={tbBtnStyle} className="px-2 py-0.5 cursor-pointer">
            [FILE]
          </button>
          <button type="button" onClick={() => setActiveModal('cassette')} title={t(lang, 'record_voice')} style={tbBtnStyle} className="px-2 py-0.5 cursor-pointer">
            [MIC]
          </button>
          <button type="button" onClick={() => setActiveModal('ascii')} title={t(lang, 'ascii_art')} style={tbBtnStyle} className="px-2 py-0.5 cursor-pointer">
            [ART]
          </button>
          <span className="mx-1 h-4 w-[1px]" style={{ backgroundColor: theme.border }} />
          <button
            type="button"
            onClick={() => insertPlainStamp(`\n── ${nowTime()} ──\n`)}
            title={t(lang, 'time_stamp')}
            style={tbBtnStyle}
            className="px-2 py-0.5 cursor-pointer"
          >
            [TIME]
          </button>
          <button
            type="button"
            onClick={() => insertPlainStamp('[ ] ')}
            title={t(lang, 'checklist_item')}
            style={tbBtnStyle}
            className="px-2 py-0.5 cursor-pointer"
          >
            [CHK]
          </button>
          <button
            type="button"
            onClick={() => insertPlainStamp('\n┌──────────────────────────┐\n│                          │\n└──────────────────────────┘\n')}
            title={t(lang, 'ascii_box')}
            style={tbBtnStyle}
            className="px-2 py-0.5 cursor-pointer"
          >
            [BOX]
          </button>
          <button
            type="button"
            onClick={() => {
              setCmdOpen((v) => !v);
              window.setTimeout(() => cmdInputRef.current?.focus(), 20);
            }}
            title={`${t(lang, 'immediate_dos')} (F2)`}
            style={{
              ...tbBtnStyle,
              backgroundColor: cmdOpen ? theme.bg_btn_sel : theme.bg_btn,
              color: cmdOpen ? theme.accent : theme.fg,
            }}
            className="px-2 py-0.5 cursor-pointer"
          >
            [&gt;_ F2]
          </button>
          <button
            type="button"
            onClick={insertWritingPrompt}
            title={t(lang, 'writing_prompt')}
            style={tbBtnStyle}
            className="px-2 py-0.5 cursor-pointer"
          >
            [PROMPT]
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('focus')}
            title={`${t(lang, 'focus_timer')} (F4)`}
            style={{
              ...tbBtnStyle,
              backgroundColor: activeModal === 'focus' ? theme.bg_btn_sel : theme.bg_btn,
            }}
            className="px-2 py-0.5 cursor-pointer"
          >
            [FOCUS]
          </button>
          <button
            type="button"
            onClick={() => applyPlayerPatch({ theme: flipThemeVariant(player.theme) })}
            title={t(lang, 'flip_theme')}
            style={tbBtnStyle}
            className="px-2 py-0.5 cursor-pointer"
          >
            [D/L]
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('pets')}
            title={t(lang, 'pixel_pets')}
            style={{
              ...tbBtnStyle,
              backgroundColor: player.pet_enabled ? theme.bg_btn_sel : theme.bg_btn,
              color: player.pet_enabled ? theme.accent : theme.fg_dim,
            }}
            className="px-2 py-0.5 cursor-pointer"
          >
            [PET]
          </button>
          <span className="mx-1 h-4 w-[1px]" style={{ backgroundColor: theme.border }} />
          <button
            type="button"
            onClick={() => handleSaveNote(false)}
            style={{ ...tbBtnStyle, color: theme.accent, fontWeight: 700 }}
            className="px-2.5 py-0.5 cursor-pointer"
          >
            [ {t(lang, 'save').toUpperCase()} ]
          </button>
          <button
            type="button"
            onClick={() => {
              if (isModified) handleSaveNote(true);
              setupNewNote();
            }}
            style={tbBtnStyle}
            className="px-2.5 py-0.5 cursor-pointer"
          >
            [ {t(lang, 'new_note').toUpperCase()} ]
          </button>
        </div>
      </div>

      {/* Main Content Area: Sidebar + Editor */}
      <div className="flex-1 flex min-h-0 relative">
        {mobileSidebarOpen && (
          <div
            onClick={() => setMobileSidebarOpen(false)}
            className="md:hidden fixed inset-0 bg-black/55 z-30"
          />
        )}
        {/* Left Sidebar */}
        <aside
          className={`${
            mobileSidebarOpen ? 'fixed inset-y-0 left-0 z-40 flex w-68 shadow-2xl' : 'hidden'
          } md:static md:flex w-56 md:w-64 border-r flex-col shrink-0 min-h-0`}
          style={{ backgroundColor: theme.bg, borderColor: theme.border }}
        >
          <div className="p-2 pb-1">
            <button
              type="button"
              onClick={() => {
                if (isModified) handleSaveNote(true);
                setupNewNote();
              }}
              className="w-full py-1.5 text-xs font-bold cursor-pointer border"
              style={{
                backgroundColor: theme.bg_btn,
                color: theme.accent,
                borderColor: theme.border,
              }}
            >
              + {t(lang, 'new_note')}
            </button>
          </div>

          <div className="px-2.5 py-1.5 text-xs space-y-0.5">
            <div className="font-bold" style={{ color: theme.accent }}>
              {t(lang, 'level')}: {levelName}
            </div>
            <div className="text-[11px]" style={{ color: theme.fg_dim }}>
              {t(lang, 'xp')}: {player.xp} / {nextXp}
            </div>
            <div className="font-bold" style={{ color: theme.accent }}>
              {player.current_streak >= 3 ? '🔥 ' : ''}
              {t(lang, 'streak')}: {player.current_streak}d
            </div>
          </div>

          <div className="px-2 py-1.5 border-y" style={{ borderColor: theme.border }}>
            <MoodBarCanvas notes={notes} theme={theme} days={60} height={24} />
          </div>

          {/* Live Sidebar Search & Mood Filter */}
          <div className="px-2 py-1.5 border-b space-y-1.5" style={{ borderColor: theme.border }}>
            <input
              type="text"
              value={sidebarSearch}
              onChange={(e) => setSidebarSearch(e.target.value)}
              placeholder={t(lang, 'filter_sidebar_placeholder')}
              className="w-full px-2 py-1 text-[11px] border outline-none"
              style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.fg }}
            />
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => setSidebarMoodFilter('ALL')}
                className="px-1.5 py-0.5 text-[10px] border cursor-pointer"
                style={{
                  backgroundColor: sidebarMoodFilter === 'ALL' ? theme.bg_btn_sel : theme.bg_btn,
                  color: sidebarMoodFilter === 'ALL' ? theme.accent : theme.fg_dim,
                  borderColor: theme.border,
                }}
              >
                {t(lang, 'all_moods')}
              </button>
              {MOODS.map((m) => (
                <button
                  key={m.symbol}
                  type="button"
                  onClick={() => setSidebarMoodFilter((cur) => (cur === m.symbol ? 'ALL' : m.symbol))}
                  className="px-1.5 py-0.5 text-[10px] border cursor-pointer"
                  style={{
                    backgroundColor: sidebarMoodFilter === m.symbol ? theme.bg_btn_sel : theme.bg_btn,
                    color: sidebarMoodFilter === m.symbol ? MOOD_COLORS[m.symbol] : theme.fg_dim,
                    borderColor: sidebarMoodFilter === m.symbol ? MOOD_COLORS[m.symbol] : theme.border,
                  }}
                >
                  {m.symbol}
                </button>
              ))}
            </div>
          </div>

          {/* Entry List */}
          <div className="flex-1 overflow-auto nobaro-scroll p-1.5 space-y-0.5">
            {sidebarNotes.length === 0 ? (
              <div className="p-3 text-center text-[11px]" style={{ color: theme.fg_dim }}>
                {t(lang, 'no_notes_sidebar')}
              </div>
            ) : (
              sidebarNotes.map((n) => {
                const isSel = currentNote?.id === n.id;
                const dLabel = friendlyDate(n.date, player.use_pahlavi, lang);
                const label =
                  dateCounts[n.date] > 1
                    ? `${dLabel}  ${n.time_written}  ${n.mood}`
                    : `${dLabel}  ${n.mood}`;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      if (isModified) handleSaveNote(true);
                      loadNoteIntoEditor(n);
                    }}
                    className="w-full text-left px-2 py-1 text-xs truncate cursor-pointer"
                    style={{
                      backgroundColor: isSel ? theme.select_bg : 'transparent',
                      color: isSel ? theme.select_fg : MOOD_COLORS[n.mood] || theme.fg,
                    }}
                  >
                    {label}
                  </button>
                );
              })
            )}
          </div>

          {player.show_daily_quote && (
            <div
              className="p-2 border-t text-center text-[11px] leading-snug"
              style={{ borderColor: theme.border, color: theme.fg_dim }}
            >
              &ldquo;{quote}&rdquo;
            </div>
          )}
        </aside>

        {/* Right Editor Pane */}
        <main className="flex-1 flex flex-col min-w-0 min-h-0">
          {/* Entry Header Bar */}
          <div
            className="flex flex-wrap items-center gap-2 px-3 py-1.5 border-b text-xs"
            style={{ backgroundColor: theme.bg_header, borderColor: theme.border }}
          >
            <span className="font-bold text-sm" style={{ color: theme.accent }}>
              {headerLabel || friendlyDate(draftDate, player.use_pahlavi, lang)}
            </span>

            <select
              value={mood}
              onChange={(e) => {
                setMood(e.target.value);
                setIsModified(true);
              }}
              className="px-2 py-0.5 border outline-none text-xs"
              style={{
                backgroundColor: theme.bg_btn,
                color: MOOD_COLORS[mood] || theme.fg,
                borderColor: theme.border,
              }}
            >
              {MOODS.map((m) => (
                <option key={m.symbol} value={m.symbol}>
                  {m.symbol} {t(lang, MOOD_NAME_KEYS[m.symbol] || m.name)}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={tags}
              onChange={(e) => {
                setTags(e.target.value);
                setIsModified(true);
              }}
              placeholder={t(lang, 'tags_hint')}
              className="flex-1 min-w-[140px] max-w-xs px-2 py-0.5 border outline-none text-xs"
              style={{
                backgroundColor: theme.bg_edit,
                color: theme.fg,
                borderColor: theme.border,
              }}
            />

            <div className="ml-auto flex items-center gap-1.5 flex-wrap">
              {linkedTargetNote && (
                <button
                  type="button"
                  onClick={() => {
                    if (isModified) handleSaveNote(true);
                    loadNoteIntoEditor(linkedTargetNote);
                  }}
                  className="px-2 py-0.5 cursor-pointer"
                  style={{ ...tbBtnStyle, color: theme.accent }}
                >
                  ↳ GOTO: {friendlyDate(linkedTargetNote.date, player.use_pahlavi, lang)} {linkedTargetNote.mood}
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveModal('link_thread')}
                className="px-2 py-0.5 cursor-pointer"
                style={tbBtnStyle}
              >
                {t(lang, 'link_btn')}
              </button>
              <button
                type="button"
                onClick={() => {
                  const { content } = getEditorPlainAndHtml();
                  if (!content.trim()) {
                    showTempStatus(t(lang, 'no_notes'));
                    return;
                  }
                  setActiveModal('seal');
                }}
                className="px-2.5 py-0.5 cursor-pointer font-bold"
                style={tbBtnStyle}
              >
                {t(lang, 'seal_btn')}
              </button>
            </div>
          </div>

          {/* Open a Brighter Day Rescue Banner */}
          {(mood === ':(' || mood === ';(') && brightMemories.length > 0 && (
            <div
              className="flex flex-wrap items-center justify-between gap-2 px-3 py-1 border-b text-xs"
              style={{ backgroundColor: theme.bg, borderColor: theme.border, color: theme.fg }}
            >
              <span>{t(lang, 'bright_banner')}</span>
              <button
                type="button"
                onClick={() => {
                  const pick = brightMemories[Math.floor(Math.random() * brightMemories.length)];
                  if (pick) {
                    if (isModified) handleSaveNote(true);
                    loadNoteIntoEditor(pick);
                  }
                }}
                className="px-2.5 py-0.5 font-bold cursor-pointer"
                style={{ backgroundColor: theme.bg_btn_sel, color: theme.accent, border: `1px solid ${theme.accent}` }}
              >
                {t(lang, 'bright_btn')}
              </button>
            </div>
          )}

          {/* Media Attachment Bar */}
          {draftMedia.length > 0 && (
            <div
              className="flex flex-wrap items-center gap-1.5 px-3 py-1 border-b text-xs"
              style={{ backgroundColor: theme.bg_header, borderColor: theme.border }}
            >
              {draftMedia.map((m) => {
                const icon = { image: '[IMG]', audio: '[SND]', video: '[VID]', file: '[FILE]' }[
                  m.media_type
                ];
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPreviewMedia(m)}
                    className="px-2 py-0.5 cursor-pointer"
                    style={tbBtnStyle}
                  >
                    {icon} {m.caption.slice(0, 22)}
                  </button>
                );
              })}
            </div>
          )}

          {/* Rich Text Editor */}
          <div
            className="flex-1 overflow-auto nobaro-scroll p-4 select-text"
            style={{ backgroundColor: theme.bg_edit }}
            onClick={() => editorRef.current?.focus()}
          >
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              dir={editorDir}
              onKeyDown={(e) => {
                if (player.keystroke_beeps && !e.ctrlKey && !e.metaKey && e.key.length === 1) {
                  playKeyClick();
                }
              }}
              onInput={() => {
                setIsModified(true);
                if (editorRef.current) {
                  setWordCount(countWords(editorRef.current.innerText));
                }
              }}
              className="nobaro-editor min-h-full text-sm"
              style={{
                color: theme.fg,
                caretColor: theme.accent,
                fontFamily: fontFamily || theme.font,
              }}
            />
          </div>

          {/* Immediate-Mode DOS Command Bar (F2) */}
          {cmdOpen && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runDosCommand(cmdInput);
              }}
              className="border-t px-3 py-1.5 text-xs flex flex-wrap items-center gap-2"
              style={{ backgroundColor: theme.bg, borderColor: theme.accent }}
            >
              <span className="font-bold" style={{ color: theme.accent }}>
                C:\NOBARO&gt;
              </span>
              <input
                ref={cmdInputRef}
                type="text"
                value={cmdInput}
                onChange={(e) => setCmdInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
                    e.preventDefault();
                    const nextIdx = Math.min(cmdHistory.length - 1, cmdHistoryIdx + 1);
                    setCmdHistoryIdx(nextIdx);
                    setCmdInput(cmdHistory[nextIdx]);
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    if (cmdHistoryIdx <= 0) {
                      setCmdHistoryIdx(-1);
                      setCmdInput('');
                    } else {
                      const nextIdx = cmdHistoryIdx - 1;
                      setCmdHistoryIdx(nextIdx);
                      setCmdInput(cmdHistory[nextIdx]);
                    }
                  }
                }}
                placeholder="NEW | SAVE | FLIP | THEME <name> | GOTO today | FOCUS | PROMPT | HELP"
                className="flex-1 min-w-[200px] bg-transparent outline-none font-mono"
                style={{ color: theme.fg }}
              />
              <span className="text-[11px]" style={{ color: theme.fg_dim }}>
                {cmdOut}
              </span>
            </form>
          )}
        </main>
      </div>

      {/* Desktop & Mobile Roaming Pixel Pet Bar */}
      {player.pet_enabled && (
        <PixelPetRoamer
          petType={player.pet_type}
          petSize={player.pet_size}
          petSpeed={player.pet_speed}
          theme={theme}
          lang={lang}
          reactionSignal={petReaction}
          onOpenStudio={() => setActiveModal('pets')}
        />
      )}

      {/* Responsive Mobile Bottom Navigation Bar (Material touch-target height >= 44px) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden grid grid-cols-5 border-t text-[10px]"
        style={{ backgroundColor: theme.bg_header, borderColor: theme.border }}
      >
        <button
          type="button"
          onClick={() => setMobileSidebarOpen((v) => !v)}
          className="min-h-[44px] flex flex-col items-center justify-center border-r cursor-pointer"
          style={{ borderColor: theme.border, color: mobileSidebarOpen ? theme.accent : theme.fg }}
        >
          <span>[≡]</span>
          <span>{t(lang, 'nav_notes')}</span>
        </button>
        <button
          type="button"
          onClick={() => {
            if (isModified) handleSaveNote(true);
            setupNewNote();
          }}
          className="min-h-[44px] flex flex-col items-center justify-center border-r cursor-pointer"
          style={{ borderColor: theme.border, color: theme.accent }}
        >
          <span>[+]</span>
          <span>{t(lang, 'nav_write')}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveModal('stats')}
          className="min-h-[44px] flex flex-col items-center justify-center border-r cursor-pointer"
          style={{ borderColor: theme.border, color: theme.fg }}
        >
          <span>[%]</span>
          <span>{t(lang, 'nav_stats')}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveModal('pets')}
          className="min-h-[44px] flex flex-col items-center justify-center border-r cursor-pointer"
          style={{ borderColor: theme.border, color: player.pet_enabled ? theme.accent : theme.fg_dim }}
        >
          <span>[♥]</span>
          <span>{t(lang, 'nav_pets')}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveModal('themes')}
          className="min-h-[44px] flex flex-col items-center justify-center cursor-pointer"
          style={{ color: theme.fg }}
        >
          <span>[★]</span>
          <span>{t(lang, 'nav_tools')}</span>
        </button>
      </nav>

      {/* Bottom Status Bar */}
      <footer
        className="px-3 py-1 border-t text-[11px] flex items-center justify-between gap-2"
        style={{ backgroundColor: theme.bg_header, borderColor: theme.border, color: theme.fg_dim }}
      >
        <div className="flex items-center gap-2 truncate">
          <span style={{ color: floppyMsg ? theme.accent : undefined }}>
            {floppyMsg ||
              statusMsg ||
              `${levelName}  |  ${t(lang, 'xp')}: ${player.xp}  |  ${t(lang, 'streak')}: ${player.current_streak}d`}
          </span>
          <button
            type="button"
            onClick={() => setActiveModal('themes')}
            className="underline cursor-pointer truncate"
            style={{ color: theme.accent }}
          >
            [{player.theme}]
          </button>
          <button
            type="button"
            onClick={() => setActiveModal('pets')}
            className="underline cursor-pointer shrink-0"
            style={{ color: player.pet_enabled ? theme.accent : theme.fg_dim }}
          >
            [{player.pet_enabled ? t(lang, activePetDef.nameKey) : t(lang, 'pet_off')}]
          </button>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1.5" title={t(lang, 'word_goal_label')}>
            <span className="inline-block w-14 h-2 border overflow-hidden" style={{ borderColor: theme.border, backgroundColor: theme.bg }}>
              <span className="block h-full" style={{ width: `${goalPct}%`, backgroundColor: theme.accent }} />
            </span>
            <span>
              {wordCount}/{dailyGoal}
            </span>
          </span>
          <span>
            {wordCount} {t(lang, 'words')}
          </span>
        </div>
      </footer>

      {/* Modals */}
      {activeModal === 'history' && (
        <HistoryModal
          theme={theme}
          lang={lang}
          notes={notes}
          onSelectNote={(n) => {
            if (isModified) handleSaveNote(true);
            loadNoteIntoEditor(n);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'cozy' && (
        <CozyReaderModal theme={theme} lang={lang} notes={notes} onClose={() => setActiveModal(null)} />
      )}

      {activeModal === 'stats' && (
        <StatsModal
          theme={theme}
          lang={lang}
          notes={notes}
          player={player}
          achievements={achievements}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'calendar' && (
        <CalendarModal
          theme={theme}
          lang={lang}
          defaultPahlavi={player.use_pahlavi}
          notes={notes}
          onSelectNote={(n) => {
            if (isModified) handleSaveNote(true);
            loadNoteIntoEditor(n);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'pixels' && (
        <YearInPixelsModal
          theme={theme}
          usePahlavi={player.use_pahlavi}
          lang={lang}
          notes={notes}
          onSelectNote={(n) => {
            if (isModified) handleSaveNote(true);
            loadNoteIntoEditor(n);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'mood_graph' && (
        <MoodGraphModal theme={theme} lang={lang} notes={notes} onClose={() => setActiveModal(null)} />
      )}

      {activeModal === 'word_freq' && (
        <WordFreqModal theme={theme} lang={lang} notes={notes} onClose={() => setActiveModal(null)} />
      )}

      {activeModal === 'month_view' && (
        <MonthViewModal
          theme={theme}
          lang={lang}
          notes={notes}
          onSelectNote={(n) => {
            if (isModified) handleSaveNote(true);
            loadNoteIntoEditor(n);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'grep' && (
        <SearchModal
          theme={theme}
          lang={lang}
          notes={notes}
          onSearchUsed={() => {
            setAchievements((prev) => {
              const found = prev.find((a) => a.id === 'GREP_USED');
              if (found && !found.unlocked) {
                const next = prev.map((a) =>
                  a.id === 'GREP_USED' ? { ...a, unlocked: true, unlocked_date: today() } : a,
                );
                saveAchievements(next);
                return next;
              }
              return prev;
            });
          }}
          onSelectNote={(n) => {
            if (isModified) handleSaveNote(true);
            loadNoteIntoEditor(n);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'ascii' && (
        <AsciiGalleryModal
          theme={theme}
          lang={lang}
          items={asciiItems}
          onInject={injectAsciiArt}
          onSaveCustom={(item, oldName) => {
            const next = oldName
              ? asciiItems.map((x) => (!x.builtin && x.name === oldName ? item : x))
              : [...asciiItems, item];
            setAsciiItems(next);
            saveCustomAsciiArt(next);
          }}
          onDeleteCustom={(name) => {
            const next = asciiItems.filter((x) => x.builtin || x.name !== name);
            setAsciiItems(next);
            saveCustomAsciiArt(next);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'templates' && (
        <TemplatesModal
          theme={theme}
          lang={lang}
          templates={templates}
          onApply={(tmpl, expanded) => {
            if (editorRef.current) {
              editorRef.current.innerText = expanded;
              setWordCount(countWords(expanded));
            }
            if (tmpl.tags) setTags(tmpl.tags);
            setIsModified(true);

            const nextTmpls = templates.map((x) =>
              x.id === tmpl.id ? { ...x, use_count: x.use_count + 1 } : x,
            );
            setTemplates(nextTmpls);
            saveTemplates(nextTmpls);

            const nextP = { ...player, xp: player.xp + XP_TEMPLATE_USE };
            setPlayer(nextP);
            savePlayer(nextP);
            setAchievements((prev) => {
              const next = prev.map((a) =>
                a.id === 'TEMPLATE_USER' && !a.unlocked
                  ? { ...a, unlocked: true, unlocked_date: today() }
                  : a,
              );
              saveAchievements(next);
              return next;
            });
          }}
          onCreate={(tmpl) => {
            const next = [...templates, tmpl];
            setTemplates(next);
            saveTemplates(next);
          }}
          onDelete={(id) => {
            const next = templates.filter((x) => x.id !== id);
            setTemplates(next);
            saveTemplates(next);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'screensaver' && <ScreensaverModal onClose={() => setActiveModal(null)} />}

      {activeModal === 'settings' && (
        <SettingsModal
          theme={theme}
          lang={lang}
          player={player}
          existingNotes={notes}
          onApply={(updated) => {
            const nextP = { ...player, ...updated };
            setPlayer(nextP);
            savePlayer(nextP);
            if (updated.default_rtl !== undefined) {
              setEditorDir(updated.default_rtl ? 'rtl' : 'ltr');
            }
          }}
          onImportV2={(imported) => {
            if (imported.length === 0) return;
            const next = [...notes, ...imported].sort((a, b) => a.date.localeCompare(b.date));
            setNotes(next);
            saveNotes(next);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'about' && (
        <AboutModal theme={theme} lang={lang} onClose={() => setActiveModal(null)} />
      )}

      {activeModal === 'seal' && (
        <SealLetterModal
          theme={theme}
          lang={lang}
          onSeal={(unlockDate, toName) => {
            const { content } = getEditorPlainAndHtml();
            const letter: Letter = {
              id: generateNoteId(),
              written_date: today(),
              unlock_date: unlockDate,
              to_name: toName,
              content,
              is_read: false,
              letter_type: 'future',
            };
            const nextLetters = [...letters, letter];
            setLetters(nextLetters);
            saveLetters(nextLetters);

            const nextP = { ...player, xp: player.xp + XP_FUTURE_LETTER };
            setPlayer(nextP);
            savePlayer(nextP);

            setAchievements((prev) => {
              const next = prev.map((a) =>
                a.id === 'FUTURE_LETTER' && !a.unlocked
                  ? { ...a, unlocked: true, unlocked_date: today() }
                  : a,
              );
              saveAchievements(next);
              return next;
            });

            playSeal();
            setupNewNote();
            pushNotice({
              title: APP_NAME,
              body: `${t(lang, 'future_sealed')} ${unlockDate}\n\nPast-you will be waiting there.`,
            });
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'due_letters' && dueLetters.length > 0 && (
        <DueLettersModal
          theme={theme}
          lang={lang}
          letters={dueLetters}
          onMarkRead={(ids) => {
            const next = letters.map((l) => (ids.includes(l.id) ? { ...l, is_read: true } : l));
            setLetters(next);
            saveLetters(next);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'burn' && currentNote && (
        <BurnNoteModal
          theme={theme}
          lang={lang}
          noteDate={currentNote.date}
          notePreview={currentNote.content}
          onConfirm={() => {
            const nextNotes = notes.filter((n) => n.id !== currentNote.id);
            setNotes(nextNotes);
            saveNotes(nextNotes);
            setAchievements((prev) => {
              const next = prev.map((a) =>
                a.id === 'BURNED_NOTE' && !a.unlocked
                  ? { ...a, unlocked: true, unlocked_date: today() }
                  : a,
              );
              saveAchievements(next);
              return next;
            });
            playBurn();
            setupNewNote();
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'cassette' && (
        <CassetteRecorderModal
          theme={theme}
          lang={lang}
          onAttachAudio={attachCassetteAudio}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'link_thread' && (
        <LinkThreadModal
          theme={theme}
          usePahlavi={player.use_pahlavi}
          lang={lang}
          notes={notes}
          currentNoteId={currentNote?.id}
          currentLinkedId={linkedNoteId}
          onLink={(targetId) => {
            setLinkedNoteId(targetId);
            setIsModified(true);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'themes' && (
        <ThemeGalleryModal
          theme={theme}
          lang={lang}
          currentThemeName={player.theme}
          onSelectTheme={(name) => applyPlayerPatch({ theme: name })}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'pets' && (
        <PixelPetStudioModal
          theme={theme}
          lang={lang}
          petEnabled={player.pet_enabled}
          petType={player.pet_type}
          petSize={player.pet_size}
          petSpeed={player.pet_speed}
          onChange={(patch) => applyPlayerPatch(patch)}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'hotsync' && (
        <HotSyncModal
          theme={theme}
          lang={lang}
          notes={notes}
          player={player}
          achievements={achievements}
          letters={letters}
          templates={templates}
          onUpdatePlayer={applyPlayerPatch}
          onOpenPetStudio={() => setActiveModal('pets')}
          onQuickNote={() => {
            if (isModified) handleSaveNote(true);
            setupNewNote();
          }}
          onMergeSyncPack={(incNotes, incLetters, incTemplates = []) => {
            const existingNoteIds = new Set(notes.map((n) => n.id));
            const newNotes = incNotes.filter((n) => n && n.id && !existingNoteIds.has(n.id));
            const existingLetterIds = new Set(letters.map((l) => l.id));
            const newLetters = incLetters.filter((l) => l && l.id && !existingLetterIds.has(l.id));
            const existingTmplIds = new Set(templates.map((tm) => tm.id));
            const newTmpls = incTemplates.filter((tm) => tm && tm.id && !existingTmplIds.has(tm.id));

            if (newNotes.length > 0) {
              const merged = [...notes, ...newNotes].sort((a, b) => a.date.localeCompare(b.date));
              setNotes(merged);
              saveNotes(merged);
              const { updatedAchievements, updatedPlayer } = checkAchievements(merged, achievements, player);
              setAchievements(updatedAchievements);
              saveAchievements(updatedAchievements);
              setPlayer(updatedPlayer);
              savePlayer(updatedPlayer);
            }
            if (newLetters.length > 0) {
              const mergedL = [...letters, ...newLetters];
              setLetters(mergedL);
              saveLetters(mergedL);
            }
            if (newTmpls.length > 0) {
              const mergedT = [...templates, ...newTmpls];
              setTemplates(mergedT);
              saveTemplates(mergedT);
            }
            return newNotes.length + newLetters.length + newTmpls.length;
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'focus' && (
        <FocusTimerModal
          theme={theme}
          lang={lang}
          completedSessions={player.pomodoro_count || 0}
          onCompleteSession={() => {
            const oldIdx = getLevelIndex(player.xp);
            const nextXpTotal = player.xp + 15;
            const nextIdx = getLevelIndex(nextXpTotal);
            applyPlayerPatch({
              xp: nextXpTotal,
              level: nextIdx,
              pomodoro_count: (player.pomodoro_count || 0) + 1,
            });
            setPetReaction((r) => r + 1);
            if (nextIdx > oldIdx) {
              playLevelUp();
              pushNotice({
                title: t(lang, 'level_up_title'),
                body: `${getLevelName(nextXpTotal)}\n\n${t(lang, 'xp')}: ${nextXpTotal}`,
              });
            }
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {(activeModal === 'export_plain' ||
        activeModal === 'export_md' ||
        activeModal === 'export_encrypted' ||
        activeModal === 'export_annual') && (
        <ExportModal
          theme={theme}
          lang={lang}
          initialMode={
            activeModal === 'export_plain'
              ? 'plain'
              : activeModal === 'export_md'
              ? 'markdown'
              : activeModal === 'export_encrypted'
              ? 'encrypted'
              : 'annual'
          }
          notes={notes}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'unsent_prompt' && (
        <QbModal title={t(lang, 'unsent_letter')} theme={theme} onClose={() => setActiveModal(null)} widthClass="w-[400px] max-w-[94vw]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const header = unsentTo.trim()
                ? `<b>${unsentTo.trim()},</b><br><br>`
                : '';
              setupNewNote(today(), `${t(lang, 'unsent_letter')} — ${today()}`, header, '#unsent #letter');
              playSad();
              setActiveModal(null);
            }}
            className="p-4 space-y-3 text-xs"
          >
            <label className="block" style={{ color: theme.fg_dim }}>
              {t(lang, 'unsent_prompt_label')}
            </label>
            <input
              type="text"
              autoFocus
              value={unsentTo}
              onChange={(e) => setUnsentTo(e.target.value)}
              placeholder={t(lang, 'unsent_name_placeholder')}
              className="w-full px-2.5 py-1.5 border outline-none"
              style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.fg }}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-3 py-1 cursor-pointer"
                style={{ backgroundColor: theme.bg_btn, border: `1px solid ${theme.border}` }}
              >
                {t(lang, 'cancel')}
              </button>
              <button
                type="submit"
                className="px-4 py-1 font-bold cursor-pointer"
                style={{ backgroundColor: theme.bg_btn_sel, color: theme.accent, border: `1px solid ${theme.accent}` }}
              >
                {t(lang, 'start_btn')}
              </button>
            </div>
          </form>
        </QbModal>
      )}

      {previewMedia && (
        <MediaPreviewModal
          theme={theme}
          lang={lang}
          media={previewMedia}
          onRemove={(id) => {
            setDraftMedia((prev) => prev.filter((m) => m.id !== id));
            setIsModified(true);
          }}
          onClose={() => setPreviewMedia(null)}
        />
      )}

      {/* Startup / Level-Up / Achievement Notice Queue */}
      {noticeQueue.length > 0 && (
        <QbModal
          title={noticeQueue[0].title}
          theme={theme}
          onClose={() => setNoticeQueue((q) => q.slice(1))}
          widthClass="w-[460px] max-w-[94vw]"
        >
          <div className="p-4 space-y-4 text-xs">
            <pre className="whitespace-pre-wrap leading-relaxed" style={{ fontFamily: theme.font }}>
              {noticeQueue[0].body}
            </pre>
            <div className="flex justify-end gap-2">
              {noticeQueue[0].actionLabel && noticeQueue[0].onAction && (
                <button
                  type="button"
                  onClick={() => {
                    const act = noticeQueue[0].onAction;
                    setNoticeQueue((q) => q.slice(1));
                    act?.();
                  }}
                  className="px-3 py-1 font-bold cursor-pointer"
                  style={{
                    backgroundColor: theme.bg_btn_sel,
                    color: theme.accent,
                    border: `1px solid ${theme.accent}`,
                  }}
                >
                  {noticeQueue[0].actionLabel}
                </button>
              )}
              <button
                type="button"
                onClick={() => setNoticeQueue((q) => q.slice(1))}
                className="px-3 py-1 cursor-pointer"
                style={{ backgroundColor: theme.bg_btn, border: `1px solid ${theme.border}` }}
              >
                {t(lang, 'close')}
              </button>
            </div>
          </div>
        </QbModal>
      )}
    </div>
  );
}

const MenuItem: React.FC<{ theme: typeof THEMES[string]; label: string; onClick: () => void }> = ({
  theme,
  label,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="w-full text-left px-3 py-1 text-xs cursor-pointer hover:opacity-90 block"
    style={{ color: theme.fg }}
    onMouseEnter={(e) => {
      e.currentTarget.style.backgroundColor = theme.select_bg;
      e.currentTarget.style.color = theme.select_fg;
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.backgroundColor = 'transparent';
      e.currentTarget.style.color = theme.fg;
    }}
  >
    {label}
  </button>
);

const MenuSep: React.FC<{ theme: typeof THEMES[string] }> = ({ theme }) => (
  <div className="my-1 border-t" style={{ borderColor: theme.border }} />
);

export default App;
