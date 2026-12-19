import React, { useEffect, useRef, useState } from 'react';
import { QbModal } from './QbModal';
import { NobaroLogo } from './NobaroLogo';
import { PixelPetRoamer } from './PixelPet';
import { MOODS, MOOD_COLORS, THEMES, THEME_NAMES, ThemeConfig } from '../core/constants';
import { flipThemeVariant } from '../core/mh3njThemes';
import { Achievement, LangCode, Letter, MediaRef, Note, Player, Template } from '../core/types';
import {
  downloadTextFile,
  formatDateISO,
  friendlyDate,
  generateNoteId,
} from '../core/utils';
import { isoToPahlaviString } from '../core/pahlaviCalendar';
import { playAttach, playNotify, playSave } from '../assets/sounds';
import { LANG_OPTIONS, isRtlLang, t } from '../assets/lang';

const MOOD_NAME_KEYS: Record<string, string> = {
  ':)': 'mood_happy',
  ':D': 'mood_laugh',
  ':|': 'mood_neutral',
  ':(': 'mood_sad',
  ';(': 'mood_crying',
};

/* ---- 1. Year-in-Pixels ANSI Quilt Modal ---- */
export const YearInPixelsModal: React.FC<{
  theme: ThemeConfig;
  usePahlavi: boolean;
  lang: LangCode;
  notes: Note[];
  onSelectNote: (n: Note) => void;
  onClose: () => void;
}> = ({ theme, usePahlavi, lang, notes, onSelectNote, onClose }) => {
  const [hovered, setHovered] = useState<{ ds: string; note?: Note } | null>(null);
  const dateMap = new Map<string, Note>();
  for (const n of notes) {
    if (n.note_type === 'normal') dateMap.set(n.date, n);
  }

  const todayDate = new Date();
  const days = Array.from({ length: 365 }, (_, i) => {
    const d = new Date(todayDate);
    d.setDate(d.getDate() - (364 - i));
    const ds = formatDateISO(d);
    return { ds, note: dateMap.get(ds) };
  });

  return (
    <QbModal
      title={t(lang, 'pixels_title')}
      theme={theme}
      onClose={onClose}
      widthClass="w-[780px] max-w-[96vw]"
    >
      <div className="p-4 space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span style={{ color: theme.accent }} className="font-bold">
            [ {t(lang, 'pixels_header')} ]
          </span>
          <div className="flex flex-wrap gap-3">
            {MOODS.map((m) => (
              <span key={m.symbol} style={{ color: m.color }}>
                █ {m.symbol} {t(lang, MOOD_NAME_KEYS[m.symbol] || m.name)}
              </span>
            ))}
            <span style={{ color: theme.fg_dim }}>░ {t(lang, 'pixels_empty')}</span>
          </div>
        </div>

        <div
          className="p-3 border grid gap-[3px]"
          style={{
            backgroundColor: theme.bg_edit,
            borderColor: theme.border,
            gridTemplateColumns: 'repeat(auto-fill, minmax(14px, 1fr))',
          }}
        >
          {days.map((d) => {
            const color = d.note ? MOOD_COLORS[d.note.mood] || theme.fg : theme.bg_btn;
            return (
              <button
                key={d.ds}
                type="button"
                onMouseEnter={() => setHovered(d)}
                onClick={() => {
                  if (d.note) {
                    onSelectNote(d.note);
                    onClose();
                  }
                }}
                className={`h-4 w-full flex items-center justify-center font-mono text-[12px] leading-none ${
                  d.note ? 'cursor-pointer hover:scale-125 transition-transform' : 'cursor-default'
                }`}
                style={{ color }}
                title={`${d.ds}${d.note ? ` ${d.note.mood}` : ''}`}
              >
                {d.note ? '█' : '░'}
              </button>
            );
          })}
        </div>

        <div
          className="px-3 py-2 border min-h-[42px] flex items-center justify-between gap-2"
          style={{ backgroundColor: theme.bg_header, borderColor: theme.border }}
        >
          {hovered ? (
            <>
              <span style={{ color: theme.accent }} className="font-bold shrink-0">
                {usePahlavi ? isoToPahlaviString(hovered.ds, lang) : friendlyDate(hovered.ds, false, lang)}{' '}
                ({hovered.ds})
              </span>
              <span className="truncate max-w-md" style={{ color: hovered.note ? MOOD_COLORS[hovered.note.mood] : theme.fg_dim }}>
                {hovered.note
                  ? `${hovered.note.mood}  ${hovered.note.content.slice(0, 70).replace(/\n/g, ' ')}`
                  : t(lang, 'pixels_no_entry')}
              </span>
            </>
          ) : (
            <span style={{ color: theme.fg_dim }}>{t(lang, 'pixels_hint')}</span>
          )}
        </div>
      </div>
    </QbModal>
  );
};

/* ---- 2. Cassette Voice Memo Recorder ---- */
export const CassetteRecorderModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  onAttachAudio: (media: MediaRef) => void;
  onClose: () => void;
}> = ({ theme, lang, onAttachAudio, onClose }) => {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState('');
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const blobRef = useRef<Blob | null>(null);

  useEffect(() => {
    if (!recording) return;
    const tId = window.setInterval(() => {
      setSeconds((s) => s + 1);
      setTick((tk) => tk + 1);
    }, 500);
    return () => clearInterval(tId);
  }, [recording]);

  const startRec = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || 'audio/webm' });
        blobRef.current = blob;
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((tr) => tr.stop());
      };
      mr.start();
      recorderRef.current = mr;
      setSeconds(0);
      setAudioUrl('');
      setRecording(true);
    } catch {
      setError('Microphone permission unavailable in this browser context.');
    }
  };

  const stopRec = () => {
    recorderRef.current?.stop();
    setRecording(false);
  };

  const attachToNote = () => {
    if (!blobRef.current) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const stamp = new Date().toTimeString().slice(0, 5).replace(':', '');
      const media: MediaRef = {
        id: generateNoteId(),
        name: `cassette_${stamp}.webm`,
        media_type: 'audio',
        dataUrl,
        mimeType: blobRef.current?.type || 'audio/webm',
        caption: `Voice Tape (${Math.floor(seconds / 2)}s)`,
      };
      playAttach();
      onAttachAudio(media);
      onClose();
    };
    reader.readAsDataURL(blobRef.current);
  };

  const reel = recording ? ['◐', '◓', '◑', '◒'][tick % 4] : '◉';
  const elapsedSec = Math.floor(seconds / 2);
  const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const ss = String(elapsedSec % 60).padStart(2, '0');

  return (
    <QbModal title={t(lang, 'cassette_title')} theme={theme} onClose={onClose} widthClass="w-[460px] max-w-[94vw]">
      <div className="p-4 space-y-3 text-xs">
        <pre
          dir="ltr"
          className="p-3 border text-center font-mono leading-tight"
          style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.accent }}
        >
{` ____________________________________
/|..................................|\\
||  NOBARO TDK-90   ${recording ? '[ ● REC ]' : '[  IDLE ]'}  ||
||  ${reel}═══════════════${reel}   ${mm}:${ss}        ||
||__________/:::::::::::::\\_________|`}
        </pre>

        {error && <div className="text-[#FF5555]">{error}</div>}

        {audioUrl && <audio controls src={audioUrl} className="w-full" />}

        <div className="flex justify-between items-center pt-1">
          {!recording ? (
            <button
              type="button"
              onClick={startRec}
              className="px-4 py-1.5 font-bold cursor-pointer"
              style={{ backgroundColor: theme.bg_btn_sel, color: '#FF5555', border: '1px solid #FF5555' }}
            >
              {t(lang, 'cassette_rec')}
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRec}
              className="px-4 py-1.5 font-bold cursor-pointer"
              style={{ backgroundColor: theme.bg_btn_sel, color: theme.accent, border: `1px solid ${theme.accent}` }}
            >
              {t(lang, 'cassette_stop')}
            </button>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 cursor-pointer"
              style={{ backgroundColor: theme.bg_btn, border: `1px solid ${theme.border}` }}
            >
              {t(lang, 'cancel')}
            </button>
            <button
              type="button"
              disabled={!audioUrl}
              onClick={attachToNote}
              className="px-3 py-1.5 font-bold cursor-pointer disabled:opacity-40"
              style={{ backgroundColor: theme.bg_btn_sel, color: theme.accent, border: `1px solid ${theme.accent}` }}
            >
              {t(lang, 'cassette_attach')}
            </button>
          </div>
        </div>
      </div>
    </QbModal>
  );
};

/* ---- 3. Memory Thread Linker (GOTO Thread) ---- */
export const LinkThreadModal: React.FC<{
  theme: ThemeConfig;
  usePahlavi: boolean;
  lang: LangCode;
  notes: Note[];
  currentNoteId?: string;
  currentLinkedId?: string;
  onLink: (targetId: string | undefined) => void;
  onClose: () => void;
}> = ({ theme, usePahlavi, lang, notes, currentNoteId, currentLinkedId, onLink, onClose }) => {
  const [filter, setFilter] = useState('');
  const normals = [...notes]
    .filter((n) => n.note_type === 'normal' && n.id !== currentNoteId)
    .filter(
      (n) =>
        !filter.trim() ||
        n.content.toLowerCase().includes(filter.toLowerCase()) ||
        n.date.includes(filter.trim()),
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <QbModal title={t(lang, 'link_modal_title')} theme={theme} onClose={onClose} widthClass="w-[560px] max-w-[94vw]" heightClass="h-[68vh]">
      <div className="p-3 flex flex-col gap-2.5 flex-1 min-h-0 text-xs">
        <div className="flex gap-2">
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={t(lang, 'link_filter_placeholder')}
            className="flex-1 px-2 py-1 border outline-none"
            style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.fg }}
          />
          {currentLinkedId && (
            <button
              type="button"
              onClick={() => {
                onLink(undefined);
                onClose();
              }}
              className="px-2.5 py-1 cursor-pointer"
              style={{ backgroundColor: theme.bg_btn, color: '#FF5555', border: `1px solid ${theme.border}` }}
            >
              {t(lang, 'unlink_btn')}
            </button>
          )}
        </div>

        <div className="flex-1 overflow-auto nobaro-scroll space-y-1">
          {normals.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                onLink(n.id);
                onClose();
              }}
              className="w-full text-left px-3 py-2 border cursor-pointer flex gap-2 items-center"
              style={{
                backgroundColor: n.id === currentLinkedId ? theme.select_bg : theme.bg_edit,
                color: n.id === currentLinkedId ? theme.select_fg : MOOD_COLORS[n.mood] || theme.fg,
                borderColor: theme.border,
              }}
            >
              <span className="font-bold shrink-0">{friendlyDate(n.date, usePahlavi, lang)}</span>
              <span className="shrink-0">{n.mood}</span>
              <span className="truncate opacity-85">{n.content.replace(/\n/g, ' ')}</span>
            </button>
          ))}
        </div>
      </div>
    </QbModal>
  );
};

/* ---- 4. Theme Browser (All 39 Themes: 5 Retro + 34 mh3nj-themes) ---- */
export const ThemeGalleryModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  currentThemeName: string;
  onSelectTheme: (name: string) => void;
  onClose: () => void;
}> = ({ theme, lang, currentThemeName, onSelectTheme, onClose }) => {
  const [filter, setFilter] = useState<'all' | 'retro' | 'dark' | 'light'>('all');
  const [search, setSearch] = useState('');

  const filtered = THEME_NAMES.filter((name) => {
    const isRetro = ['QBasic Classic', 'Green Phosphor', 'Amber Phosphor', 'Midnight', 'Paper'].includes(name);
    if (filter === 'retro' && !isRetro) return false;
    if (filter === 'dark' && !(name.toLowerCase().includes('dark') || (isRetro && name !== 'Paper'))) return false;
    if (filter === 'light' && !(name.toLowerCase().includes('light') || name === 'Paper')) return false;
    if (search.trim() && !name.toLowerCase().includes(search.trim().toLowerCase())) return false;
    return true;
  });

  const filterLabel = (f: 'all' | 'retro' | 'dark' | 'light') =>
    t(lang, `theme_filter_${f}`);

  const flipped = flipThemeVariant(currentThemeName);

  return (
    <QbModal title={`${t(lang, 'theme_gallery')} (${THEME_NAMES.length})`} theme={theme} onClose={onClose} widthClass="w-[820px] max-w-[96vw]" heightClass="h-[80vh]">
      <div className="p-3 border-b flex flex-wrap gap-2 items-center justify-between text-xs" style={{ borderColor: theme.border, backgroundColor: theme.bg_header }}>
        <div className="flex flex-wrap gap-1.5 items-center">
          {(['all', 'retro', 'dark', 'light'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className="px-2.5 py-1 uppercase cursor-pointer"
              style={{
                backgroundColor: filter === f ? theme.bg_btn_sel : theme.bg_btn,
                color: filter === f ? theme.accent : theme.fg,
                border: `1px solid ${theme.border}`,
              }}
            >
              {filterLabel(f)}
            </button>
          ))}
          {flipped !== currentThemeName && (
            <button
              type="button"
              onClick={() => onSelectTheme(flipped)}
              className="px-2.5 py-1 font-bold cursor-pointer"
              style={{
                backgroundColor: theme.bg_btn_sel,
                color: theme.accent,
                border: `1px solid ${theme.accent}`,
              }}
            >
              ⇄ {t(lang, 'flip_theme')}
            </button>
          )}
        </div>
        <div className="flex items-center gap-2 flex-1 sm:flex-initial justify-end">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t(lang, 'theme_search_ph')}
            className="px-2 py-1 border outline-none text-xs w-40"
            style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.fg }}
          />
          <span className="hidden lg:inline" style={{ color: theme.fg_dim }}>{t(lang, 'theme_subtitle')}</span>
        </div>
      </div>

      <div className="p-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 overflow-auto nobaro-scroll">
        {filtered.map((name) => {
          const tCfg = THEMES[name];
          const active = name === currentThemeName;
          const isRetro = ['QBasic Classic', 'Green Phosphor', 'Amber Phosphor', 'Midnight', 'Paper'].includes(name);
          return (
            <button
              key={name}
              type="button"
              onClick={() => onSelectTheme(name)}
              className="p-2.5 border text-left cursor-pointer transition-transform hover:scale-[1.01]"
              style={{
                backgroundColor: tCfg.bg,
                color: tCfg.fg,
                borderColor: active ? tCfg.accent : tCfg.border,
                borderWidth: active ? '2px' : '1px',
              }}
            >
              <div className="flex items-center justify-between mb-1.5 gap-1">
                <span className="text-xs font-bold truncate" style={{ color: tCfg.accent }}>
                  {active ? '► ' : ''}
                  {name}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <span className="text-[9px] px-1 border" style={{ borderColor: tCfg.border, color: tCfg.fg_dim }}>
                    {isRetro ? 'QB' : 'mh3nj'}
                  </span>
                  <NobaroLogo color={tCfg.accent} size={13} />
                </div>
              </div>
              <div className="p-1.5 text-[10px] mb-2 border truncate" style={{ backgroundColor: tCfg.bg_edit, borderColor: tCfg.border }}>
                10 PRINT &quot;you matter&quot;
              </div>
              <div className="flex gap-1">
                {[tCfg.bg, tCfg.bg_edit, tCfg.fg, tCfg.accent, tCfg.border].map((col, idx) => (
                  <span key={idx} className="h-2.5 flex-1 border border-black/20" style={{ backgroundColor: col }} />
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </QbModal>
  );
};

/* ---- 5. Focus Sprint Timer (Pomodoro for Desktop & Mobile) ---- */
export const FocusTimerModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  completedSessions: number;
  onCompleteSession: () => void;
  onClose: () => void;
}> = ({ theme, lang, completedSessions, onCompleteSession, onClose }) => {
  const [durationMins, setDurationMins] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [doneMsg, setDoneMsg] = useState('');

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playSave();
          setDoneMsg(t(lang, 'focus_done'));
          onCompleteSession();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, lang, onCompleteSession]);

  const selectDuration = (mins: number) => {
    setRunning(false);
    setDurationMins(mins);
    setSecondsLeft(mins * 60);
    setDoneMsg('');
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const pct = Math.round(((durationMins * 60 - secondsLeft) * 100) / Math.max(1, durationMins * 60));

  return (
    <QbModal title={t(lang, 'focus_title')} theme={theme} onClose={onClose} widthClass="w-[460px] max-w-[94vw]">
      <div className="p-5 space-y-4 text-xs">
        <div className="flex justify-center gap-2">
          {[5, 15, 25, 45].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => selectDuration(m)}
              className="px-3 py-1 cursor-pointer"
              style={{
                backgroundColor: durationMins === m ? theme.bg_btn_sel : theme.bg_btn,
                color: durationMins === m ? theme.accent : theme.fg,
                border: `1px solid ${durationMins === m ? theme.accent : theme.border}`,
              }}
            >
              {m}m
            </button>
          ))}
        </div>

        <div
          dir="ltr"
          className="p-6 border text-center font-mono"
          style={{ backgroundColor: theme.bg_edit, borderColor: theme.border }}
        >
          <div className="text-4xl font-bold tracking-widest" style={{ color: theme.accent }}>
            {mm}:{ss}
          </div>
          <div className="mt-3 h-2.5 w-full border" style={{ backgroundColor: theme.bg, borderColor: theme.border }}>
            <div className="h-full transition-all" style={{ width: `${pct}%`, backgroundColor: theme.accent }} />
          </div>
        </div>

        {doneMsg && (
          <div className="text-center font-bold text-sm" style={{ color: '#55FF55' }}>
            {doneMsg}
          </div>
        )}

        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              setDoneMsg('');
              setRunning((r) => !r);
            }}
            className="px-4 py-1.5 font-bold cursor-pointer"
            style={{ backgroundColor: theme.bg_btn_sel, color: theme.accent, border: `1px solid ${theme.accent}` }}
          >
            {running ? t(lang, 'focus_pause') : t(lang, 'focus_start')}
          </button>
          <button
            type="button"
            onClick={() => selectDuration(durationMins)}
            className="px-3 py-1.5 cursor-pointer"
            style={{ backgroundColor: theme.bg_btn, border: `1px solid ${theme.border}` }}
          >
            {t(lang, 'focus_reset')}
          </button>
        </div>

        <div className="text-center pt-1" style={{ color: theme.fg_dim }}>
          {t(lang, 'focus_sessions')} <strong style={{ color: theme.accent }}>{completedSessions}</strong>
        </div>
      </div>
    </QbModal>
  );
};

/* ---- 6. Desktop <-> Mobile HotSync & Companion Preview Modal ---- */
export const HotSyncModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  notes: Note[];
  player: Player;
  achievements: Achievement[];
  letters: Letter[];
  templates: Template[];
  onMergeSyncPack: (incomingNotes: Note[], incomingLetters: Letter[], incomingTemplates?: Template[]) => number;
  onUpdatePlayer: (patch: Partial<Player>) => void;
  onOpenPetStudio: () => void;
  onQuickNote: () => void;
  onClose: () => void;
}> = ({
  theme,
  lang,
  notes,
  player,
  achievements,
  letters,
  templates,
  onMergeSyncPack,
  onUpdatePlayer,
  onOpenPetStudio,
  onQuickNote,
  onClose,
}) => {
  const [syncLog, setSyncLog] = useState<string[]>([
    'NOBARO HOTSYNC v1.1 READY',
    'PROTOCOL: CONFLICT-FREE ID MERGE (DESKTOP <-> FLUTTER MOBILE)',
  ]);

  const exportSyncPack = () => {
    const pack = {
      format: 'NOBARO_HOTSYNC_V1',
      exported_at: new Date().toISOString(),
      player,
      notes,
      achievements,
      letters,
      templates,
    };
    downloadTextFile(`nobaro_hotsync_${formatDateISO(new Date())}.nobaro-pack.json`, JSON.stringify(pack, null, 2), 'application/json');
    playNotify();
    setSyncLog((l) => [...l, `> EXPORTED ${notes.length} NOTES + ${letters.length} LETTERS TO .nobaro-pack.json`]);
  };

  const exportThemesBundle = () => {
    downloadTextFile('nobaro_39_themes.json', JSON.stringify(THEMES, null, 2), 'application/json');
    playNotify();
    setSyncLog((l) => [...l, `> EXPORTED ALL ${THEME_NAMES.length} THEMES (FOR DESKTOP + FLUTTER MOBILE)`]);
  };

  const handleImportPack = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const incNotes: Note[] = Array.isArray(parsed.notes) ? parsed.notes : [];
      const incLetters: Letter[] = Array.isArray(parsed.letters) ? parsed.letters : [];
      const incTemplates: Template[] = Array.isArray(parsed.templates) ? parsed.templates : [];
      const added = onMergeSyncPack(incNotes, incLetters, incTemplates);
      playNotify();
      setSyncLog((l) => [
        ...l,
        `> MERGED ${file.name}: +${added} NEW ITEMS IMPORTED (RECONCILED XP & STREAKS)`,
      ]);
    } catch {
      setSyncLog((l) => [...l, '> ERROR: INVALID .nobaro-pack.json FILE']);
    }
  };

  return (
    <QbModal title={t(lang, 'hotsync_title')} theme={theme} onClose={onClose} widthClass="w-[780px] max-w-[96vw]">
      <div className="p-4 grid grid-cols-1 md:grid-cols-[1fr_275px] gap-4 text-xs">
        <div className="flex flex-col gap-3">
          <div className="font-bold" style={{ color: theme.accent }}>
            [ {t(lang, 'hotsync_heading')} ]
          </div>
          <p style={{ color: theme.fg_dim }}>{t(lang, 'hotsync_desc')}</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={exportSyncPack}
              className="px-3 py-1.5 font-bold cursor-pointer"
              style={{ backgroundColor: theme.bg_btn_sel, color: theme.accent, border: `1px solid ${theme.accent}` }}
            >
              {t(lang, 'hotsync_export')}
            </button>
            <label
              className="px-3 py-1.5 cursor-pointer"
              style={{ backgroundColor: theme.bg_btn, border: `1px solid ${theme.border}` }}
            >
              {t(lang, 'hotsync_merge')}
              <input type="file" accept=".json,.nobaro-pack.json" onChange={handleImportPack} className="hidden" />
            </label>
            <button
              type="button"
              onClick={exportThemesBundle}
              className="px-3 py-1.5 cursor-pointer"
              style={{ backgroundColor: theme.bg_btn, border: `1px solid ${theme.border}` }}
            >
              {t(lang, 'hotsync_themes')}
            </button>
          </div>
          <pre
            dir="ltr"
            className="flex-1 p-2.5 border font-mono text-[11px] min-h-[140px] overflow-auto nobaro-scroll"
            style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.fg }}
          >
            {syncLog.join('\n')}
          </pre>
        </div>

        {/* Live Mobile Companion Preview (7 Languages + Pixel Pet + Active Theme) */}
        <div
          dir={isRtlLang(lang) ? 'rtl' : 'ltr'}
          className="border-2 p-2.5 flex flex-col gap-2"
          style={{ backgroundColor: theme.bg_edit, borderColor: theme.border }}
        >
          <div className="flex items-center justify-between pb-1 border-b" style={{ borderColor: theme.border }}>
            <div className="flex items-center gap-1.5">
              <NobaroLogo color={theme.accent} size={14} />
              <span className="font-bold text-[11px]" style={{ color: theme.accent }}>
                {t(lang, 'mobile_title')}
              </span>
            </div>
            <span className="text-[10px]" style={{ color: theme.fg_dim }}>
              {player.current_streak}d🔥
            </span>
          </div>

          <div className="flex flex-wrap gap-1">
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onUpdatePlayer({ ui_language: opt.code, default_rtl: Boolean(opt.rtl) })}
                className="px-1.5 py-0.5 text-[9px] border cursor-pointer"
                style={{
                  backgroundColor: lang === opt.code ? theme.bg_btn_sel : theme.bg,
                  color: lang === opt.code ? theme.accent : theme.fg_dim,
                  borderColor: lang === opt.code ? theme.accent : theme.border,
                }}
              >
                {opt.short}
              </button>
            ))}
          </div>

          <div className="text-[10px] px-1.5 py-1 border flex items-center justify-between gap-1" style={{ backgroundColor: theme.bg, borderColor: theme.border }}>
            <span className="truncate">
              {t(lang, 'mobile_theme_label')} <strong style={{ color: theme.accent }}>{player.theme}</strong>
            </span>
            <button
              type="button"
              onClick={onOpenPetStudio}
              className="px-1.5 py-0.5 text-[9px] border cursor-pointer shrink-0"
              style={{
                backgroundColor: player.pet_enabled ? theme.bg_btn_sel : theme.bg_btn,
                color: player.pet_enabled ? theme.accent : theme.fg_dim,
                borderColor: theme.border,
              }}
            >
              {player.pet_enabled ? t(lang, 'pet_on') : t(lang, 'pet_off')}
            </button>
          </div>

          <div className="flex-1 space-y-1 overflow-hidden min-h-[100px]">
            {notes.slice(-4).reverse().map((n) => (
              <div
                key={n.id}
                className="px-1.5 py-1 text-[10px] border truncate"
                style={{ backgroundColor: theme.bg_btn, borderColor: theme.border, color: MOOD_COLORS[n.mood] || theme.fg }}
              >
                {friendlyDate(n.date, player.use_pahlavi, lang)} {n.mood} {n.content.slice(0, 18)}
              </div>
            ))}
            {notes.length === 0 && (
              <div className="text-[10px] py-5 text-center" style={{ color: theme.fg_dim }}>
                {t(lang, 'mobile_empty')}
              </div>
            )}
          </div>

          {player.pet_enabled && (
            <PixelPetRoamer
              petType={player.pet_type}
              petSize={Math.min(3, player.pet_size)}
              petSpeed={player.pet_speed}
              theme={theme}
              lang={lang}
              compact
              onOpenStudio={onOpenPetStudio}
            />
          )}

          <button
            type="button"
            onClick={() => {
              onQuickNote();
              onClose();
            }}
            className="text-center py-1.5 text-[10px] font-bold cursor-pointer border"
            style={{ backgroundColor: theme.bg_btn_sel, color: theme.accent, borderColor: theme.accent }}
          >
            {t(lang, 'mobile_quick_note')}
          </button>
        </div>
      </div>
    </QbModal>
  );
};
