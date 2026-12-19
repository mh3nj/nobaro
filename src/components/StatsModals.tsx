import React, { useState } from 'react';
import { QbModal } from './QbModal';
import { ACHIEVEMENT_NAMES, MOODS, MOOD_COLORS, ThemeConfig } from '../core/constants';
import { Achievement, LangCode, Note, Player } from '../core/types';
import { getLevelName, xpForNextLevel } from '../core/playerLogic';
import { dayOfWeekIso, daysInMonth, friendlyDate, monthName, today, formatDateISO } from '../core/utils';
import {
  getPahlaviMonthName,
  gregorianToPahlavi,
  pahlaviDaysInMonth,
  pahlaviToGregorian,
} from '../core/pahlaviCalendar';
import { t } from '../assets/lang';

const MOOD_NAME_KEYS: Record<string, string> = {
  ':)': 'mood_happy',
  ':D': 'mood_laugh',
  ':|': 'mood_neutral',
  ':(': 'mood_sad',
  ';(': 'mood_crying',
};

export const StatsModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  notes: Note[];
  player: Player;
  achievements: Achievement[];
  onClose: () => void;
}> = ({ theme, lang, notes, player, achievements, onClose }) => {
  const [tab, setTab] = useState<'overview' | 'achievements'>('overview');
  const normals = notes.filter((n) => n.note_type === 'normal');
  const totalNotes = normals.length;
  const totalWords = normals.reduce((sum, n) => sum + n.word_count, 0);
  const avgWords = totalNotes ? Math.floor(totalWords / totalNotes) : 0;
  const level = getLevelName(player.xp);
  const xpNext = xpForNextLevel(player.xp);

  const moodCounts: Record<string, number> = {};
  for (const m of MOODS) moodCounts[m.symbol] = 0;
  for (const n of normals) {
    if (n.mood in moodCounts) moodCounts[n.mood]++;
  }
  const maxMood = Math.max(1, ...Object.values(moodCounts));

  let longestNote: Note | null = null;
  for (const n of normals) {
    if (!longestNote || n.word_count > longestNote.word_count) longestNote = n;
  }

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <QbModal title={t(lang, 'stats')} theme={theme} onClose={onClose} widthClass="w-[760px] max-w-[95vw]">
      <div
        className="flex items-center gap-2 px-3 py-2 border-b"
        style={{ backgroundColor: theme.bg_header, borderColor: theme.border }}
      >
        <button
          type="button"
          onClick={() => setTab('overview')}
          className="px-3 py-1 text-xs cursor-pointer"
          style={{
            backgroundColor: tab === 'overview' ? theme.bg_btn_sel : theme.bg_btn,
            color: tab === 'overview' ? theme.accent : theme.fg,
            border: `1px solid ${theme.border}`,
          }}
        >
          {t(lang, 'overview_tab')}
        </button>
        <button
          type="button"
          onClick={() => setTab('achievements')}
          className="px-3 py-1 text-xs cursor-pointer"
          style={{
            backgroundColor: tab === 'achievements' ? theme.bg_btn_sel : theme.bg_btn,
            color: tab === 'achievements' ? theme.accent : theme.fg,
            border: `1px solid ${theme.border}`,
          }}
        >
          {t(lang, 'achievements')} ({unlockedCount}/{achievements.length})
        </button>
      </div>

      {tab === 'overview' ? (
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div>
            <div className="font-bold mb-3" style={{ color: theme.accent }}>
              [ {t(lang, 'overview_tab').toUpperCase()} ]
            </div>
            <div className="space-y-2">
              {[
                [t(lang, 'total_notes'), totalNotes],
                [t(lang, 'total_words'), totalWords.toLocaleString()],
                [t(lang, 'avg_words'), avgWords],
                [t(lang, 'current_streak'), `${player.current_streak}`],
                [t(lang, 'longest_streak'), `${player.longest_streak}`],
                [`${t(lang, 'level')}:`, level],
                [`${t(lang, 'xp')}:`, `${player.xp} / ${xpNext}`],
              ].map(([k, v]) => (
                <div key={String(k)} className="flex justify-between border-b pb-1" style={{ borderColor: `${theme.border}55` }}>
                  <span style={{ color: theme.fg_dim }}>{k}</span>
                  <span className="font-bold" style={{ color: k === `${t(lang, 'level')}:` ? theme.accent : theme.fg }}>
                    {v}
                  </span>
                </div>
              ))}
              {longestNote && (
                <div className="flex justify-between border-b pb-1" style={{ borderColor: `${theme.border}55` }}>
                  <span style={{ color: theme.fg_dim }}>{t(lang, 'longest_note')}</span>
                  <span className="font-bold">
                    {longestNote.word_count} ({friendlyDate(longestNote.date, player.use_pahlavi, lang)})
                  </span>
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="font-bold mb-3" style={{ color: theme.accent }}>
              [ {t(lang, 'mood_breakdown')} ]
            </div>
            <div className="space-y-2.5">
              {MOODS.map((m) => {
                const cnt = moodCounts[m.symbol] || 0;
                const pct = totalNotes ? Math.round((cnt * 100) / totalNotes) : 0;
                const wPct = Math.round((cnt * 100) / maxMood);
                return (
                  <div key={m.symbol} className="text-xs">
                    <div className="flex justify-between mb-1" style={{ color: m.color }}>
                      <span>
                        {m.symbol} {t(lang, MOOD_NAME_KEYS[m.symbol] || m.name)}
                      </span>
                      <span>
                        {cnt} ({pct}%)
                      </span>
                    </div>
                    <div className="h-3 w-full" style={{ backgroundColor: theme.bg_edit }}>
                      <div className="h-full" style={{ width: `${wPct}%`, backgroundColor: m.color }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6">
              <div className="text-xs mb-1" style={{ color: theme.fg_dim }}>
                {t(lang, 'xp_progress')} ({player.xp} / {xpNext} → {level})
              </div>
              <div className="h-3.5 w-full border" style={{ backgroundColor: theme.bg_btn, borderColor: theme.border }}>
                <div
                  className="h-full"
                  style={{
                    width: `${Math.min(100, Math.round((player.xp * 100) / Math.max(1, xpNext)))}%`,
                    backgroundColor: theme.accent,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 space-y-1.5 text-xs">
          <div className="font-bold mb-2" style={{ color: theme.accent }}>
            [ ACHIEVEMENTS — {unlockedCount} / {achievements.length} ]
          </div>
          {achievements.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between px-2.5 py-1.5 border"
              style={{
                backgroundColor: theme.bg_edit,
                borderColor: a.unlocked ? theme.border : `${theme.border}44`,
                color: a.unlocked ? theme.accent : theme.fg_dim,
              }}
            >
              <span>{a.unlocked ? ACHIEVEMENT_NAMES[a.id] || a.id : `[ ] ??? (${a.id})`}</span>
              {a.unlocked && <span style={{ color: theme.fg_dim }}>{a.unlocked_date}</span>}
            </div>
          ))}
        </div>
      )}
    </QbModal>
  );
};

export const CalendarModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  defaultPahlavi?: boolean;
  notes: Note[];
  onSelectNote: (note: Note) => void;
  onClose: () => void;
}> = ({ theme, lang, defaultPahlavi = false, notes, onSelectNote, onClose }) => {
  const now = new Date();
  const [isPahlavi, setIsPahlavi] = useState(defaultPahlavi);
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [pYear, setPYear] = useState(() => gregorianToPahlavi(now.getFullYear(), now.getMonth() + 1, now.getDate())[0]);
  const [pMonth, setPMonth] = useState(() => gregorianToPahlavi(now.getFullYear(), now.getMonth() + 1, now.getDate())[1]);

  const prev = () => {
    if (isPahlavi) {
      if (pMonth === 1) {
        setPMonth(12);
        setPYear((y) => y - 1);
      } else {
        setPMonth((m) => m - 1);
      }
    } else if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };
  const next = () => {
    if (isPahlavi) {
      if (pMonth === 12) {
        setPMonth(1);
        setPYear((y) => y + 1);
      } else {
        setPMonth((m) => m + 1);
      }
    } else if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  let startOffset = 0;
  let totalDays = 30;
  let heading = '';

  if (isPahlavi) {
    const [gy, gm, gd] = pahlaviToGregorian(pYear, pMonth, 1);
    startOffset = dayOfWeekIso(gy, gm, gd);
    totalDays = pahlaviDaysInMonth(pYear, pMonth);
    const mName = getPahlaviMonthName(pMonth, lang);
    heading = `${mName} ${pYear}`;
  } else {
    startOffset = dayOfWeekIso(year, month, 1);
    totalDays = daysInMonth(year, month);
    heading = `${monthName(month, lang)} ${year}`;
  }

  const todayStr = today();
  const dateNotes = new Map<string, Note[]>();
  for (const n of notes) {
    if (n.note_type === 'normal') {
      const list = dateNotes.get(n.date) || [];
      list.push(n);
      dateNotes.set(n.date, list);
    }
  }

  const cells: (number | null)[] = [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1),
  ];

  return (
    <QbModal title={t(lang, 'calendar')} theme={theme} onClose={onClose} widthClass="w-[600px] max-w-[95vw]">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 border-b" style={{ borderColor: theme.border }}>
        <button
          type="button"
          onClick={prev}
          className="px-3 py-1 text-xs cursor-pointer"
          style={{ backgroundColor: theme.bg_btn, border: `1px solid ${theme.border}` }}
        >
          {t(lang, 'prev')}
        </button>
        <div className="flex items-center gap-3">
          <span className="font-bold text-sm" style={{ color: theme.accent }}>
            {heading}
          </span>
          <button
            type="button"
            onClick={() => setIsPahlavi((v) => !v)}
            className="px-2 py-0.5 text-[11px] cursor-pointer"
            style={{
              backgroundColor: isPahlavi ? theme.bg_btn_sel : theme.bg_btn,
              color: isPahlavi ? theme.accent : theme.fg_dim,
              border: `1px solid ${theme.border}`,
            }}
          >
            {isPahlavi ? t(lang, 'pahlavi_label') : t(lang, 'gregorian_label')}
          </button>
        </div>
        <button
          type="button"
          onClick={next}
          className="px-3 py-1 text-xs cursor-pointer"
          style={{ backgroundColor: theme.bg_btn, border: `1px solid ${theme.border}` }}
        >
          {t(lang, 'next')}
        </button>
      </div>
      <div className="p-4">
        <div className="grid grid-cols-7 gap-1.5 text-center text-xs mb-1.5" style={{ color: theme.fg_dim }}>
          {['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {cells.map((day, idx) => {
            if (!day) return <div key={`empty-${idx}`} className="h-14" />;
            let ds = '';
            if (isPahlavi) {
              const [gy, gm, gd] = pahlaviToGregorian(pYear, pMonth, day);
              ds = `${gy}-${String(gm).padStart(2, '0')}-${String(gd).padStart(2, '0')}`;
            } else {
              ds = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            }
            const dayNotes = dateNotes.get(ds) || [];
            const firstNote = dayNotes[0];
            const mood = firstNote?.mood || '';
            const moodColor = mood ? MOOD_COLORS[mood] || theme.fg : theme.fg_dim;
            const isToday = ds === todayStr;

            return (
              <button
                key={ds}
                type="button"
                onClick={() => {
                  if (firstNote) {
                    onSelectNote(firstNote);
                    onClose();
                  }
                }}
                className={`h-14 p-1.5 flex flex-col justify-between text-left border ${
                  firstNote ? 'cursor-pointer hover:opacity-90' : 'cursor-default'
                }`}
                style={{
                  backgroundColor: firstNote ? theme.bg_btn : theme.bg_edit,
                  borderColor: isToday ? theme.accent : `${theme.border}66`,
                  borderWidth: isToday ? '2px' : '1px',
                }}
                title={firstNote ? `${dayNotes.length} note(s) on ${ds}` : ds}
              >
                <span className="text-xs font-bold" style={{ color: moodColor }}>
                  {day}
                </span>
                {mood && (
                  <div className="flex items-center justify-between">
                    <span className="text-[11px]" style={{ color: moodColor }}>
                      {mood}
                    </span>
                    {dayNotes.length > 1 && (
                      <span className="text-[10px]" style={{ color: theme.fg_dim }}>
                        ×{dayNotes.length}
                      </span>
                    )}
                  </div>
                )}
                {mood && <div className="h-1 w-full" style={{ backgroundColor: moodColor }} />}
              </button>
            );
          })}
        </div>
      </div>
    </QbModal>
  );
};

export const MoodGraphModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  notes: Note[];
  onClose: () => void;
}> = ({ theme, lang, notes, onClose }) => {
  const days = 60;
  const dateMood = new Map<string, string>();
  for (const n of notes) {
    if (n.note_type === 'normal') dateMood.set(n.date, n.mood);
  }
  const vals: Record<string, number> = { ':D': 100, ':)': 80, ':|': 50, ':(': 25, ';(': 10 };
  const todayDate = new Date();
  const bars = Array.from({ length: days }, (_, i) => {
    const d = new Date(todayDate);
    d.setDate(d.getDate() - (days - 1 - i));
    const ds = formatDateISO(d);
    const mood = dateMood.get(ds) || '';
    return { ds, mood, pct: mood ? vals[mood] ?? 50 : 2 };
  });

  return (
    <QbModal title={t(lang, 'mood_graph')} theme={theme} onClose={onClose} widthClass="w-[760px] max-w-[95vw]">
      <div className="p-5 flex flex-col gap-3">
        <div className="text-center text-sm font-bold" style={{ color: theme.accent }}>
          {t(lang, 'mood_graph')} — 60d
        </div>
        <div
          className="h-64 p-3 border flex items-end gap-[2px]"
          style={{ backgroundColor: theme.bg_edit, borderColor: theme.border }}
        >
          {bars.map((b) => (
            <div
              key={b.ds}
              title={b.mood ? `${b.ds}: ${b.mood}` : `${b.ds}`}
              className="flex-1 transition-all"
              style={{
                height: `${b.pct}%`,
                backgroundColor: b.mood ? MOOD_COLORS[b.mood] || theme.fg_dim : theme.bg_btn,
              }}
            />
          ))}
        </div>
        <div className="flex flex-wrap justify-between gap-2 text-xs" style={{ color: theme.fg_dim }}>
          <span>{bars[0]?.ds}</span>
          <div className="flex flex-wrap gap-3">
            {MOODS.map((m) => (
              <span key={m.symbol} style={{ color: m.color }}>
                {m.symbol} {t(lang, MOOD_NAME_KEYS[m.symbol] || m.name)}
              </span>
            ))}
          </div>
          <span>{bars[bars.length - 1]?.ds}</span>
        </div>
      </div>
    </QbModal>
  );
};

const STOP_WORDS = new Set([
  'i', 'a', 'the', 'and', 'to', 'of', 'in', 'is', 'it', 'was', 'that', 'my', 'me',
  'he', 'she', 'we', 'you', 'they', 'this', 'on', 'at', 'for', 'with', 'are', 'be',
  'as', 'had', 'so', 'but', 'not', 'or', 'an', 'his', 'her', 'have', 'has', 'do',
  'did', 'from', 'by', 'up', 'if', 'just', 'like', 'one', 'all', 'can', 'get', 'out',
  'no', 'its', 'about', 'into', 'then',
]);

export const WordFreqModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  notes: Note[];
  onClose: () => void;
}> = ({ theme, lang, notes, onClose }) => {
  const counts: Record<string, number> = {};
  for (const n of notes) {
    if (n.note_type !== 'normal') continue;
    const words = n.content.toLowerCase().match(/[\p{L}]{2,}/gu) || [];
    for (const w of words) {
      if (!STOP_WORDS.has(w)) counts[w] = (counts[w] || 0) + 1;
    }
  }
  const top = Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20);
  const maxCnt = top[0]?.[1] || 1;

  return (
    <QbModal title={t(lang, 'word_freq')} theme={theme} onClose={onClose} widthClass="w-[640px] max-w-[95vw]">
      <div className="p-4">
        <div className="text-sm font-bold mb-3" style={{ color: theme.accent }}>
          {t(lang, 'word_freq')}
        </div>
        {top.length === 0 ? (
          <div className="py-12 text-center text-xs" style={{ color: theme.fg_dim }}>
            {t(lang, 'no_notes')}
          </div>
        ) : (
          <div className="space-y-1.5 text-xs">
            {top.map(([word, cnt], i) => (
              <div key={word} className="flex items-center gap-2">
                <span className="w-28 truncate">
                  {String(i + 1).padStart(2, ' ')}. {word}
                </span>
                <div className="flex-1 h-4" style={{ backgroundColor: theme.bg_edit }}>
                  <div
                    className="h-full"
                    style={{
                      width: `${Math.round((cnt * 100) / maxCnt)}%`,
                      backgroundColor: theme.border,
                    }}
                  />
                </div>
                <span className="w-8 text-right" style={{ color: theme.fg_dim }}>
                  {cnt}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </QbModal>
  );
};

export const MonthViewModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  notes: Note[];
  onSelectNote: (note: Note) => void;
  onClose: () => void;
}> = ({ theme, lang, notes, onSelectNote, onClose }) => {
  const curMonth = new Date().getMonth() + 1;
  const matched = notes
    .filter((n) => n.note_type === 'normal' && Number(n.date.slice(5, 7)) === curMonth)
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <QbModal
      title={`${t(lang, 'on_this_month')} (${monthName(curMonth, lang)})`}
      theme={theme}
      onClose={onClose}
      widthClass="w-[640px] max-w-[95vw]"
    >
      <div className="p-4 space-y-2">
        {matched.length === 0 ? (
          <div className="py-10 text-center text-xs" style={{ color: theme.fg_dim }}>
            {t(lang, 'no_notes')}
          </div>
        ) : (
          matched.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                onSelectNote(n);
                onClose();
              }}
              className="w-full text-left px-3 py-2 border text-xs cursor-pointer hover:opacity-90"
              style={{
                backgroundColor: theme.bg_edit,
                borderColor: theme.border,
                color: MOOD_COLORS[n.mood] || theme.fg,
              }}
            >
              <span className="font-bold">
                {friendlyDate(n.date, false, lang)} {n.mood}
              </span>{' '}
              — {n.content.slice(0, 75).replace(/\n/g, ' ')}
            </button>
          ))
        )}
      </div>
    </QbModal>
  );
};
