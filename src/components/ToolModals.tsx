import React, { useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { QbModal } from './QbModal';
import { NobaroLogo, NobaroWordmark } from './NobaroLogo';
import {
  APP_NAME,
  APP_TAGLINE,
  APP_VERSION,
  MOODS,
  MOOD_COLORS,
  THEMES,
  THEME_NAMES,
  ThemeConfig,
} from '../core/constants';
import { LangCode, Letter, MediaRef, Note, PixelPetId, Player } from '../core/types';
import {
  countWords,
  downloadTextFile,
  friendlyDate,
  generateNoteId,
  hashPassword,
  isValidIsoDate,
  monthName,
  nowTime,
  today,
  xorCipher,
  xorDecipher,
} from '../core/utils';
import { LANG_OPTIONS, isRtlLang, t } from '../assets/lang';
import { playPasswordFail, playPasswordOk } from '../assets/sounds';
import { PIXEL_PETS } from './PixelPet';

/* ---- Past Notes / History Modal ---- */
export const HistoryModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  notes: Note[];
  onSelectNote: (n: Note) => void;
  onClose: () => void;
}> = ({ theme, lang, notes, onSelectNote, onClose }) => {
  const normals = [...notes]
    .filter((n) => n.note_type === 'normal')
    .sort((a, b) => `${b.date} ${b.time_written}`.localeCompare(`${a.date} ${a.time_written}`));

  return (
    <QbModal title={t(lang, 'history')} theme={theme} onClose={onClose} widthClass="w-[700px] max-w-[95vw]" heightClass="h-[70vh]">
      <div className="p-3 space-y-1.5">
        {normals.length === 0 ? (
          <div className="py-12 text-center text-xs" style={{ color: theme.fg_dim }}>
            {t(lang, 'no_notes')}
          </div>
        ) : (
          normals.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                onSelectNote(n);
                onClose();
              }}
              className="w-full text-left px-3 py-2 border text-xs cursor-pointer hover:opacity-90 flex gap-2 items-center"
              style={{
                backgroundColor: theme.bg_edit,
                borderColor: theme.border,
                color: MOOD_COLORS[n.mood] || theme.fg,
              }}
            >
              <span className="font-bold shrink-0">{friendlyDate(n.date, false, lang)}</span>
              <span className="shrink-0">{n.mood}</span>
              <span className="truncate opacity-85">{n.content.replace(/\n/g, ' ')}</span>
            </button>
          ))
        )}
      </div>
    </QbModal>
  );
};

/* ---- Search Memories Modal ---- */
export const SearchModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  notes: Note[];
  onSearchUsed: () => void;
  onSelectNote: (n: Note) => void;
  onClose: () => void;
}> = ({ theme, lang, notes, onSearchUsed, onSelectNote, onClose }) => {
  const [term, setTerm] = useState('');
  const clean = term.trim().toLowerCase();
  const matched = clean
    ? notes
        .filter(
          (n) =>
            n.note_type === 'normal' &&
            (n.content.toLowerCase().includes(clean) || n.tags.toLowerCase().includes(clean)),
        )
        .sort((a, b) => b.date.localeCompare(a.date))
    : [];

  useEffect(() => {
    if (clean) onSearchUsed();
  }, [clean, onSearchUsed]);

  return (
    <QbModal title={t(lang, 'grep')} theme={theme} onClose={onClose} widthClass="w-[680px] max-w-[95vw]" heightClass="h-[72vh]">
      <div className="p-3 flex flex-col gap-2.5 flex-1 min-h-0">
        <div className="text-xs" style={{ color: theme.fg_dim }}>
          {t(lang, 'grep_prompt')}
        </div>
        <input
          type="text"
          autoFocus
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder={t(lang, 'grep_placeholder')}
          className="px-2.5 py-1.5 text-xs border outline-none"
          style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.fg }}
        />
        <div className="flex-1 overflow-auto nobaro-scroll space-y-1">
          {matched.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => {
                onSelectNote(n);
                onClose();
              }}
              className="w-full text-left px-3 py-2 border text-xs cursor-pointer hover:opacity-90 flex gap-2"
              style={{
                backgroundColor: theme.bg_edit,
                borderColor: theme.border,
                color: MOOD_COLORS[n.mood] || theme.fg,
              }}
            >
              <span className="font-bold shrink-0">{friendlyDate(n.date, false, lang)}</span>
              <span className="shrink-0">{n.mood}</span>
              <span className="truncate opacity-85">{n.content.replace(/\n/g, ' ')}</span>
            </button>
          ))}
        </div>
        <div className="text-xs" style={{ color: theme.fg_dim }}>
          {clean
            ? matched.length > 0
              ? `${matched.length} ${t(lang, 'grep_results')}: "${clean}"`
              : `${t(lang, 'grep_none')} "${clean}"`
            : t(lang, 'grep_hint')}
        </div>
      </div>
    </QbModal>
  );
};

/* ---- Cozy Reading Mode ---- */
export const CozyReaderModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  notes: Note[];
  onClose: () => void;
}> = ({ theme, lang, notes, onClose }) => {
  const normals = [...notes]
    .filter((n) => n.note_type === 'normal')
    .sort((a, b) => `${b.date} ${b.time_written}`.localeCompare(`${a.date} ${a.time_written}`));
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') setIdx((i) => Math.min(normals.length - 1, i + 1));
      if (e.key === 'ArrowRight') setIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [normals.length]);

  const note = normals[idx];

  return (
    <QbModal title={t(lang, 'cozy_mode')} theme={theme} onClose={onClose} widthClass="w-[860px] max-w-[96vw]" heightClass="h-[84vh]">
      {!note ? (
        <div className="p-10 text-center text-xs" style={{ color: theme.fg_dim }}>
          {t(lang, 'no_notes')}
        </div>
      ) : (
        <div className="flex flex-col flex-1 min-h-0 p-4 gap-3">
          <div className="flex items-center justify-between border-b pb-2 text-xs font-bold" style={{ borderColor: theme.border, color: theme.accent }}>
            <span>
              {friendlyDate(note.date, false, lang)} {note.time_written ? `(${note.time_written})` : ''} &nbsp; {note.mood}
            </span>
            <span style={{ color: theme.fg_dim }}>{note.tags}</span>
          </div>
          <div
            className="flex-1 overflow-auto nobaro-scroll p-4 border text-sm leading-relaxed whitespace-pre-wrap"
            style={{ backgroundColor: theme.bg_edit, borderColor: theme.border }}
            dangerouslySetInnerHTML={note.html ? { __html: note.html } : undefined}
          >
            {!note.html ? note.content : null}
          </div>
          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              disabled={idx >= normals.length - 1}
              onClick={() => setIdx((i) => Math.min(normals.length - 1, i + 1))}
              className="px-3 py-1 cursor-pointer disabled:opacity-40"
              style={{ backgroundColor: theme.bg_btn, border: `1px solid ${theme.border}` }}
            >
              {t(lang, 'prev')}
            </button>
            <span style={{ color: theme.fg_dim }}>
              {idx + 1} / {normals.length}
            </span>
            <button
              type="button"
              disabled={idx <= 0}
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              className="px-3 py-1 cursor-pointer disabled:opacity-40"
              style={{ backgroundColor: theme.bg_btn, border: `1px solid ${theme.border}` }}
            >
              {t(lang, 'next')}
            </button>
          </div>
        </div>
      )}
    </QbModal>
  );
};

/* ---- Seal Future Letter Modal ---- */
export const SealLetterModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  onSeal: (unlockDate: string, toName: string) => void;
  onClose: () => void;
}> = ({ theme, lang, onSeal, onClose }) => {
  const tomorrow = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  })();
  const [unlockDate, setUnlockDate] = useState(tomorrow);
  const [toName, setToName] = useState('Future Me');
  const [err, setErr] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidIsoDate(unlockDate) || unlockDate <= today()) {
      setErr(t(lang, 'seal_future_err'));
      return;
    }
    onSeal(unlockDate, toName.trim() || 'Future Me');
    onClose();
  };

  return (
    <QbModal title={t(lang, 'seal_title')} theme={theme} onClose={onClose} widthClass="w-[440px] max-w-[94vw]">
      <form onSubmit={submit} className="p-4 space-y-3 text-xs">
        <div>
          <label className="block mb-1" style={{ color: theme.fg_dim }}>
            {t(lang, 'seal_until_date')}
          </label>
          <input
            type="date"
            value={unlockDate}
            onChange={(e) => {
              setUnlockDate(e.target.value);
              setErr('');
            }}
            className="w-full px-2.5 py-1.5 border outline-none"
            style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.fg }}
          />
        </div>
        <div>
          <label className="block mb-1" style={{ color: theme.fg_dim }}>
            {t(lang, 'seal_to_label')}
          </label>
          <input
            type="text"
            value={toName}
            onChange={(e) => setToName(e.target.value)}
            className="w-full px-2.5 py-1.5 border outline-none"
            style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.fg }}
          />
        </div>
        {err && <div className="text-[#FF5555]">{err}</div>}
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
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
            {t(lang, 'seal_btn')}
          </button>
        </div>
      </form>
    </QbModal>
  );
};

/* ---- Due Sealed Letters Modal ---- */
export const DueLettersModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  letters: Letter[];
  onMarkRead: (ids: string[]) => void;
  onClose: () => void;
}> = ({ theme, lang, letters, onMarkRead, onClose }) => {
  const [idx, setIdx] = useState(0);
  const current = letters[idx];
  if (!current) return null;

  const handleClose = () => {
    onMarkRead(letters.map((l) => l.id));
    onClose();
  };

  return (
    <QbModal
      title={`${t(lang, 'letter_opened')} — ${current.to_name}`}
      theme={theme}
      onClose={handleClose}
      widthClass="w-[640px] max-w-[94vw]"
    >
      <div className="p-4 flex flex-col gap-3">
        <div className="text-center text-xs font-bold" style={{ color: theme.accent }}>
          [ {current.written_date} → {current.unlock_date} ] — {current.to_name}
        </div>
        <pre
          className="p-4 border text-xs whitespace-pre-wrap max-h-80 overflow-auto nobaro-scroll"
          style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, fontFamily: theme.font }}
        >
          {current.content}
        </pre>
        <div className="flex justify-between items-center text-xs">
          <span style={{ color: theme.fg_dim }}>
            {idx + 1} / {letters.length}
          </span>
          <div className="flex gap-2">
            {idx < letters.length - 1 && (
              <button
                type="button"
                onClick={() => setIdx((i) => i + 1)}
                className="px-3 py-1 cursor-pointer"
                style={{ backgroundColor: theme.bg_btn, border: `1px solid ${theme.border}` }}
              >
                {t(lang, 'next')}
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-1 font-bold cursor-pointer"
              style={{ backgroundColor: theme.bg_btn_sel, color: theme.accent, border: `1px solid ${theme.accent}` }}
            >
              {t(lang, 'due_carry_forward')}
            </button>
          </div>
        </div>
      </div>
    </QbModal>
  );
};

/* ---- Export Modal (Plain Text, Markdown, Encrypted .lne, Decrypt .lne, Annual Review) ---- */
export const ExportModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  initialMode: 'plain' | 'markdown' | 'encrypted' | 'annual';
  notes: Note[];
  onClose: () => void;
}> = ({ theme, lang, initialMode, notes, onClose }) => {
  const [mode, setMode] = useState<'plain' | 'markdown' | 'encrypted' | 'decrypt' | 'annual'>(initialMode);
  const [pw1, setPw1] = useState('');
  const [pw2, setPw2] = useState('');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [decryptPw, setDecryptPw] = useState('');
  const [decryptedText, setDecryptedText] = useState('');
  const [msg, setMsg] = useState('');

  const normals = [...notes].filter((n) => n.note_type === 'normal').sort((a, b) => a.date.localeCompare(b.date));

  const doPlainExport = () => {
    const lines = [
      '='.repeat(64),
      `  ${APP_NAME} v${APP_VERSION} — ${APP_TAGLINE}`,
      `  Exported: ${today()} at ${nowTime()}`,
      `  Total notes: ${normals.length}`,
      '='.repeat(64),
      '',
    ];
    for (const n of normals) {
      lines.push(`---[ ${n.date} | ${n.mood} ]---`);
      if (n.tags) lines.push(`Tags: ${n.tags}`);
      lines.push('', n.content, '', '-'.repeat(60), '');
    }
    lines.push(`[ END — ${normals.length} notes exported ]`);
    downloadTextFile(`nobaro_notes_${today()}.txt`, lines.join('\n'));
    setMsg(`Exported ${normals.length} notes to .txt`);
  };

  const doEncryptedExport = () => {
    if (!pw1) {
      setMsg('Enter a password.');
      return;
    }
    if (pw1 !== pw2) {
      setMsg('Passwords do not match.');
      return;
    }
    const lines = [`NOBARO_EXPORT_V1|${today()}`];
    for (const n of normals) {
      lines.push('---NOTE---', n.date, n.mood, n.content.replace(/\n/g, '\\n'), n.tags, '---END---');
    }
    const pwHash = hashPassword(pw1);
    const ciphered = xorCipher(lines.join('\n'), pw1);
    const bundle = `NOBARO_ENCRYPTED_V1\n${pwHash}\n${ciphered}`;
    downloadTextFile(`nobaro_backup_${today()}.lne`, bundle);
    setMsg(`Encrypted ${normals.length} notes (.lne). Keep your password safe!`);
  };

  const handleDecryptFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parts = text.split('\n');
    if (parts[0]?.trim() !== 'NOBARO_ENCRYPTED_V1') {
      setMsg('Invalid .lne file format.');
      return;
    }
    const storedHash = Number(parts[1]?.trim());
    if (storedHash !== hashPassword(decryptPw)) {
      setMsg('Wrong decryption password.');
      return;
    }
    const cipherHex = parts.slice(2).join('\n');
    const plain = xorDecipher(cipherHex, decryptPw);
    setDecryptedText(plain.replace(/\\n/g, '\n'));
    setMsg('Decrypted successfully!');
  };

  const doAnnualReview = () => {
    const yr = year.trim();
    const yearNotes = normals.filter((n) => n.date.startsWith(yr));
    if (yearNotes.length === 0) {
      setMsg(`No notes found for ${yr}.`);
      return;
    }
    const wordCount = yearNotes.reduce((s, n) => s + n.word_count, 0);
    const avgWords = Math.floor(wordCount / yearNotes.length);
    const moodCounts: Record<string, number> = {};
    for (const m of MOODS) moodCounts[m.symbol] = 0;
    const monthly: Record<number, number> = {};
    for (const n of yearNotes) {
      if (n.mood in moodCounts) moodCounts[n.mood]++;
      const m = Number(n.date.slice(5, 7));
      monthly[m] = (monthly[m] || 0) + 1;
    }
    const longest = yearNotes.reduce((best, n) => (n.word_count > best.word_count ? n : best), yearNotes[0]);

    const lines = [
      '='.repeat(64),
      `  NOBARO — Annual Review for ${yr}`,
      '='.repeat(64),
      '',
      'STATS',
      '-'.repeat(30),
      `Total notes:     ${yearNotes.length}`,
      `Total words:     ${wordCount.toLocaleString()}`,
      `Avg words/note:  ${avgWords}`,
      '',
      'MOOD BREAKDOWN',
      '-'.repeat(30),
    ];
    for (const m of MOODS) {
      const cnt = moodCounts[m.symbol] || 0;
      const pct = Math.floor((cnt * 100) / yearNotes.length);
      lines.push(`${m.name.padEnd(12)} ${m.symbol}: ${String(cnt).padStart(3)} (${String(pct).padStart(2)}%)  ${'*'.repeat(Math.min(cnt, 30))}`);
    }
    lines.push('', 'ENTRIES BY MONTH', '-'.repeat(30));
    for (let m = 1; m <= 12; m++) {
      const cnt = monthly[m] || 0;
      lines.push(`${monthName(m).padEnd(12)} ${String(cnt).padStart(3)}  ${'*'.repeat(Math.min(cnt, 40))}`);
    }
    lines.push(
      '',
      'RECORDS',
      '-'.repeat(30),
      `Longest note: ${longest.word_count} words on ${friendlyDate(longest.date)}`,
      '',
      '='.repeat(64),
      'FULL ENTRIES',
      '='.repeat(64),
      '',
    );
    for (const n of yearNotes) {
      lines.push(`[ ${n.date} | ${n.mood} ]`);
      if (n.tags) lines.push(`  ${n.tags}`);
      lines.push(n.content, '-'.repeat(40), '');
    }
    downloadTextFile(`nobaro_review_${yr}.txt`, lines.join('\n'));
    setMsg(`Annual review for ${yr} downloaded!`);
  };

  const doMarkdownExport = () => {
    const lines = [
      `# ${APP_NAME} — ${APP_TAGLINE}`,
      '',
      `> Exported ${today()} at ${nowTime()} · ${normals.length} notes`,
      '',
    ];
    for (const n of normals) {
      lines.push(`## ${n.date} ${n.time_written ? `(${n.time_written})` : ''} — \`${n.mood}\``, '');
      if (n.tags) lines.push(`**Tags:** ${n.tags}`, '');
      lines.push(n.content, '', '---', '');
    }
    downloadTextFile(`nobaro_notes_${today()}.md`, lines.join('\n'), 'text/markdown;charset=utf-8');
    setMsg(`✓ ${normals.length} (.md)`);
  };

  return (
    <QbModal title={t(lang, 'export')} theme={theme} onClose={onClose} widthClass="w-[580px] max-w-[95vw]">
      <div className="flex border-b px-3 py-2 gap-1.5 flex-wrap" style={{ borderColor: theme.border, backgroundColor: theme.bg_header }}>
        {(
          [
            ['plain', t(lang, 'export_plain')],
            ['markdown', t(lang, 'export_md')],
            ['encrypted', t(lang, 'export_encrypted')],
            ['decrypt', t(lang, 'export_decrypt')],
            ['annual', t(lang, 'annual_review')],
          ] as const
        ).map(([k, lbl]) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              setMode(k);
              setMsg('');
            }}
            className="px-2.5 py-1 text-xs cursor-pointer"
            style={{
              backgroundColor: mode === k ? theme.bg_btn_sel : theme.bg_btn,
              color: mode === k ? theme.accent : theme.fg,
              border: `1px solid ${theme.border}`,
            }}
          >
            {lbl}
          </button>
        ))}
      </div>

      <div className="p-4 space-y-3 text-xs">
        {mode === 'plain' && (
          <>
            <p style={{ color: theme.fg_dim }}>{t(lang, 'export_plain_desc')}</p>
            <button
              type="button"
              onClick={doPlainExport}
              className="px-4 py-1.5 font-bold cursor-pointer"
              style={{ backgroundColor: theme.bg_btn_sel, color: theme.accent, border: `1px solid ${theme.accent}` }}
            >
              {t(lang, 'dl_plain_btn')}
            </button>
          </>
        )}

        {mode === 'markdown' && (
          <>
            <p style={{ color: theme.fg_dim }}>{t(lang, 'export_md_desc')}</p>
            <button
              type="button"
              onClick={doMarkdownExport}
              className="px-4 py-1.5 font-bold cursor-pointer"
              style={{ backgroundColor: theme.bg_btn_sel, color: theme.accent, border: `1px solid ${theme.accent}` }}
            >
              {t(lang, 'dl_md_btn')}
            </button>
          </>
        )}

        {mode === 'encrypted' && (
          <>
            <p style={{ color: theme.fg_dim }}>{t(lang, 'export_enc_desc')}</p>
            <input
              type="password"
              placeholder={t(lang, 'password_new')}
              value={pw1}
              onChange={(e) => setPw1(e.target.value)}
              className="w-full px-2.5 py-1.5 border outline-none"
              style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.fg }}
            />
            <input
              type="password"
              placeholder={t(lang, 'password_confirm')}
              value={pw2}
              onChange={(e) => setPw2(e.target.value)}
              className="w-full px-2.5 py-1.5 border outline-none"
              style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.fg }}
            />
            <button
              type="button"
              onClick={doEncryptedExport}
              className="px-4 py-1.5 font-bold cursor-pointer"
              style={{ backgroundColor: theme.bg_btn_sel, color: theme.accent, border: `1px solid ${theme.accent}` }}
            >
              {t(lang, 'dl_enc_btn')}
            </button>
          </>
        )}

        {mode === 'decrypt' && (
          <>
            <p style={{ color: theme.fg_dim }}>{t(lang, 'export_dec_desc')}</p>
            <input
              type="password"
              placeholder={t(lang, 'password_prompt')}
              value={decryptPw}
              onChange={(e) => setDecryptPw(e.target.value)}
              className="w-full px-2.5 py-1.5 border outline-none"
              style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.fg }}
            />
            <input type="file" accept=".lne" onChange={handleDecryptFile} className="text-xs" />
            {decryptedText && (
              <pre
                className="p-2.5 border max-h-48 overflow-auto nobaro-scroll whitespace-pre-wrap"
                style={{ backgroundColor: theme.bg_edit, borderColor: theme.border }}
              >
                {decryptedText}
              </pre>
            )}
          </>
        )}

        {mode === 'annual' && (
          <>
            <label className="block" style={{ color: theme.fg_dim }}>
              {t(lang, 'export_ann_label')}
            </label>
            <input
              type="text"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-32 px-2.5 py-1.5 border outline-none"
              style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.fg }}
            />
            <div>
              <button
                type="button"
                onClick={doAnnualReview}
                className="px-4 py-1.5 font-bold cursor-pointer"
                style={{ backgroundColor: theme.bg_btn_sel, color: theme.accent, border: `1px solid ${theme.accent}` }}
              >
                {t(lang, 'dl_ann_btn')}
              </button>
            </div>
          </>
        )}

        {msg && <div style={{ color: theme.accent }}>{msg}</div>}
      </div>
    </QbModal>
  );
};

/* ---- Settings Modal ---- */
export const SettingsModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  player: Player;
  onApply: (updated: Partial<Player>) => void;
  onImportV2: (importedNotes: Note[]) => void;
  existingNotes: Note[];
  onClose: () => void;
}> = ({ theme, lang, player, onApply, onImportV2, existingNotes, onClose }) => {
  const [selectedTheme, setSelectedTheme] = useState(player.theme);
  const [uiLang, setUiLang] = useState<LangCode>(player.ui_language || lang);
  const [defaultRtl, setDefaultRtl] = useState(player.default_rtl);
  const [autoSave, setAutoSave] = useState(String(player.auto_save_secs));
  const [wordGoal, setWordGoal] = useState(String(player.daily_word_goal ?? 200));
  const [showQuote, setShowQuote] = useState(player.show_daily_quote);
  const [showLastYear, setShowLastYear] = useState(player.show_last_year);
  const [soundEnabled, setSoundEnabled] = useState(player.sound_enabled);
  const [crtScanlines, setCrtScanlines] = useState(player.crt_scanlines);
  const [keystrokeBeeps, setKeystrokeBeeps] = useState(player.keystroke_beeps);
  const [usePahlavi, setUsePahlavi] = useState(player.use_pahlavi);
  const [petEnabled, setPetEnabled] = useState(player.pet_enabled);
  const [petType, setPetType] = useState<PixelPetId>(player.pet_type);
  const [petSize, setPetSize] = useState(player.pet_size);
  const [petSpeed, setPetSpeed] = useState(player.pet_speed);
  const [pwInput, setPwInput] = useState('');
  const [pwConfirm, setPwConfirm] = useState('');
  const [pwStatus, setPwStatus] = useState('');

  const isDesktop = typeof window !== 'undefined' && (!! (window as any).__TAURI_INTERNALS__ || !! (window as any).__TAURI__);
  const [runAtStartup, setRunAtStartup] = useState(false);
  const [runAtStartupInTray, setRunAtStartupInTray] = useState(false);
  const [closeToTray, setCloseToTray] = useState(false);

  useEffect(() => {
    if (!isDesktop) return;
    (async () => {
      try {
        const s: any = await invoke('get_settings');
        if (s) {
          let ras = !!s.run_at_startup;
          const rast = !!s.run_at_startup_in_tray;
          if (ras && rast) ras = false;
          setRunAtStartup(ras);
          setRunAtStartupInTray(rast);
          setCloseToTray(!!s.close_to_tray);
        }
      } catch {
        /* ignore */
      }
    })();
  }, [isDesktop]);

  const previewTheme = THEMES[selectedTheme] || theme;
  const activeLang = uiLang;

  const handleSetPassword = () => {
    if (pwInput === '') {
      onApply({ has_password: false, password_hash: 0 });
      setPwStatus(t(activeLang, 'password_off'));
      return;
    }
    if (pwInput !== pwConfirm) {
      playPasswordFail();
      setPwStatus(t(activeLang, 'password_wrong'));
      return;
    }
    onApply({ has_password: true, password_hash: hashPassword(pwInput) });
    playPasswordOk();
    setPwStatus(t(activeLang, 'password_set'));
    setPwInput('');
    setPwConfirm('');
  };

  const handleV2Upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const raw = await file.text();
    const lines = raw.split(/\r?\n/);
    const existingDates = new Set(existingNotes.filter((n) => n.note_type === 'normal').map((n) => n.date));
    const imported: Note[] = [];
    for (let i = 0; i <= lines.length - 7; i += 7) {
      const date = lines[i].trim();
      const mood = lines[i + 1].trim() || ':|';
      const content = lines[i + 2].trim();
      const tags = lines[i + 3].trim();
      const noteType = (lines[i + 4].trim() || 'normal') as 'normal' | 'future' | 'unsent';
      const sealed = lines[i + 5].trim();
      const xp = Number(lines[i + 6].trim()) || 0;
      if (!date || existingDates.has(date)) continue;
      existingDates.add(date);
      imported.push({
        id: generateNoteId(),
        date,
        time_written: '00:00',
        mood,
        content,
        tags,
        note_type: noteType,
        sealed_until: sealed,
        xp_earned: xp,
        word_count: countWords(content),
        media: [],
      });
    }
    onImportV2(imported);
    setPwStatus(imported.length ? `${imported.length}` : t(activeLang, 'no_notes'));
  };

  const saveAndClose = () => {
    const secs = Math.max(0, Number.parseInt(autoSave, 10) || 0);
    const goal = Math.max(20, Number.parseInt(wordGoal, 10) || 200);
    onApply({
      theme: selectedTheme,
      ui_language: uiLang,
      default_rtl: defaultRtl,
      auto_save_secs: secs,
      daily_word_goal: goal,
      show_daily_quote: showQuote,
      show_last_year: showLastYear,
      sound_enabled: soundEnabled,
      crt_scanlines: crtScanlines,
      keystroke_beeps: keystrokeBeeps,
      use_pahlavi: usePahlavi,
      pet_enabled: petEnabled,
      pet_type: petType,
      pet_size: petSize,
      pet_speed: petSpeed,
    });
    if (isDesktop) {
      try {
        invoke('set_settings', {
          settings: {
            run_at_startup: runAtStartup,
            run_at_startup_in_tray: runAtStartupInTray,
            close_to_tray: closeToTray,
          },
        });
      } catch {
        /* ignore */
      }
    }
    onClose();
  };

  return (
    <QbModal title={t(activeLang, 'settings')} theme={previewTheme} onClose={onClose} widthClass="w-[560px] max-w-[95vw]">
      <div className="p-4 space-y-3 text-xs">
        <div className="grid grid-cols-[175px_1fr] items-center gap-y-2.5 gap-x-3">
          <span style={{ color: previewTheme.fg_dim }}>{t(activeLang, 'change_theme')}:</span>
          <select
            value={selectedTheme}
            onChange={(e) => setSelectedTheme(e.target.value)}
            className="px-2 py-1 border outline-none"
            style={{ backgroundColor: previewTheme.bg_edit, borderColor: previewTheme.border, color: previewTheme.fg }}
          >
            {THEME_NAMES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <span style={{ color: previewTheme.fg_dim }}>{t(activeLang, 'ui_language_label')}:</span>
          <select
            value={uiLang}
            onChange={(e) => {
              const next = e.target.value as LangCode;
              setUiLang(next);
              setDefaultRtl(isRtlLang(next));
            }}
            className="px-2 py-1 border outline-none"
            style={{ backgroundColor: previewTheme.bg_edit, borderColor: previewTheme.border, color: previewTheme.fg }}
          >
            {LANG_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.native} ({opt.label})
              </option>
            ))}
          </select>

          <span style={{ color: previewTheme.fg_dim }}>{t(activeLang, 'default_dir_label')}:</span>
          <div className="flex gap-4">
            <label className="flex items-center gap-1 cursor-pointer">
              <input type="radio" checked={!defaultRtl} onChange={() => setDefaultRtl(false)} /> LTR
            </label>
            <label className="flex items-center gap-1 cursor-pointer">
              <input type="radio" checked={defaultRtl} onChange={() => setDefaultRtl(true)} /> RTL
            </label>
          </div>

          <span style={{ color: previewTheme.fg_dim }}>{t(activeLang, 'auto_save')}</span>
          <input
            type="number"
            min={0}
            value={autoSave}
            onChange={(e) => setAutoSave(e.target.value)}
            className="w-24 px-2 py-1 border outline-none"
            style={{ backgroundColor: previewTheme.bg_edit, borderColor: previewTheme.border, color: previewTheme.fg }}
          />

          <span style={{ color: previewTheme.fg_dim }}>{t(activeLang, 'word_goal_label')}</span>
          <input
            type="number"
            min={20}
            step={25}
            value={wordGoal}
            onChange={(e) => setWordGoal(e.target.value)}
            className="w-24 px-2 py-1 border outline-none"
            style={{ backgroundColor: previewTheme.bg_edit, borderColor: previewTheme.border, color: previewTheme.fg }}
          />

          <span style={{ color: previewTheme.fg_dim }}>{t(activeLang, 'daily_quote')}:</span>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={showQuote} onChange={(e) => setShowQuote(e.target.checked)} />
            {t(activeLang, 'show_in_sidebar')}
          </label>

          <span style={{ color: previewTheme.fg_dim }}>{t(activeLang, 'last_year')}:</span>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={showLastYear} onChange={(e) => setShowLastYear(e.target.checked)} />
            {t(activeLang, 'show_at_startup')}
          </label>

          <span style={{ color: previewTheme.fg_dim }}>{t(activeLang, 'retro_beeps')}:</span>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={soundEnabled} onChange={(e) => setSoundEnabled(e.target.checked)} />
            {t(activeLang, 'enable_sounds')}
          </label>

          <span style={{ color: previewTheme.fg_dim }}>{t(activeLang, 'crt_monitor')}:</span>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={crtScanlines} onChange={(e) => setCrtScanlines(e.target.checked)} />
            {t(activeLang, 'crt_desc')}
          </label>

          <span style={{ color: previewTheme.fg_dim }}>{t(activeLang, 'key_clicks')}:</span>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={keystrokeBeeps} onChange={(e) => setKeystrokeBeeps(e.target.checked)} />
            {t(activeLang, 'key_clicks_desc')}
          </label>

          <span style={{ color: previewTheme.fg_dim }}>{t(activeLang, 'calendar_mode')}:</span>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={usePahlavi} onChange={(e) => setUsePahlavi(e.target.checked)} />
            {t(activeLang, 'pahlavi_label')}
          </label>
        </div>

        {/* Pixel Pet Inline Settings */}
        <div className="border-t pt-3 space-y-2" style={{ borderColor: previewTheme.border }}>
          <div className="flex items-center justify-between">
            <span className="font-bold" style={{ color: previewTheme.accent }}>
              {t(activeLang, 'pixel_pets')}
            </span>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={petEnabled} onChange={(e) => setPetEnabled(e.target.checked)} />
              {t(activeLang, 'pet_enabled_label')}
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <select
              value={petType}
              onChange={(e) => setPetType(e.target.value as PixelPetId)}
              className="px-2 py-1 border outline-none"
              style={{ backgroundColor: previewTheme.bg_edit, borderColor: previewTheme.border, color: previewTheme.fg }}
            >
              {PIXEL_PETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {t(activeLang, p.nameKey)}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2">
              <span style={{ color: previewTheme.fg_dim }}>{t(activeLang, 'pet_size_label')}:</span>
              <input
                type="range"
                min={1}
                max={5}
                value={petSize}
                onChange={(e) => setPetSize(Number(e.target.value))}
                className="w-20"
              />
            </label>
            <label className="flex items-center gap-2">
              <span style={{ color: previewTheme.fg_dim }}>{t(activeLang, 'pet_speed_label')}:</span>
              <input
                type="range"
                min={0}
                max={5}
                value={petSpeed}
                onChange={(e) => setPetSpeed(Number(e.target.value))}
                className="w-20"
              />
            </label>
          </div>
        </div>

        {isDesktop && (
          <div className="border-t pt-3 space-y-2" style={{ borderColor: previewTheme.border }}>
            <div className="font-bold" style={{ color: previewTheme.accent }}>
              {t(activeLang, 'desktop_settings')}
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={runAtStartup}
                onChange={(e) => {
                  const v = e.target.checked;
                  setRunAtStartup(v);
                  if (v) setRunAtStartupInTray(false);
                }}
              />
              {t(activeLang, 'run_at_startup')}
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={runAtStartupInTray}
                onChange={(e) => {
                  const v = e.target.checked;
                  setRunAtStartupInTray(v);
                  if (v) setRunAtStartup(false);
                }}
              />
              {t(activeLang, 'run_at_startup_in_tray')}
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={closeToTray}
                onChange={(e) => setCloseToTray(e.target.checked)}
              />
              {t(activeLang, 'close_to_tray')}
            </label>
          </div>
        )}

        <div className="border-t pt-3 space-y-2" style={{ borderColor: previewTheme.border }}>
          <div className="font-bold" style={{ color: previewTheme.accent }}>
            {t(activeLang, 'app_password')} {player.has_password ? t(activeLang, 'password_active') : t(activeLang, 'password_off')}
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              type="password"
              placeholder={t(activeLang, 'password_new')}
              value={pwInput}
              onChange={(e) => setPwInput(e.target.value)}
              className="flex-1 min-w-[130px] px-2 py-1 border outline-none"
              style={{ backgroundColor: previewTheme.bg_edit, borderColor: previewTheme.border, color: previewTheme.fg }}
            />
            <input
              type="password"
              placeholder={t(activeLang, 'password_confirm')}
              value={pwConfirm}
              onChange={(e) => setPwConfirm(e.target.value)}
              className="flex-1 min-w-[110px] px-2 py-1 border outline-none"
              style={{ backgroundColor: previewTheme.bg_edit, borderColor: previewTheme.border, color: previewTheme.fg }}
            />
            <button
              type="button"
              onClick={handleSetPassword}
              className="px-3 py-1 cursor-pointer"
              style={{ backgroundColor: previewTheme.bg_btn, border: `1px solid ${previewTheme.border}` }}
            >
              {t(activeLang, 'set_btn')}
            </button>
          </div>
        </div>

        <div className="border-t pt-3 flex items-center justify-between gap-2" style={{ borderColor: previewTheme.border }}>
          <span style={{ color: previewTheme.fg_dim }}>{t(activeLang, 'import_v2')}:</span>
          <label
            className="px-3 py-1 cursor-pointer"
            style={{ backgroundColor: previewTheme.bg_btn, border: `1px solid ${previewTheme.border}` }}
          >
            {t(activeLang, 'choose_v2_file')}
            <input type="file" accept=".txt" onChange={handleV2Upload} className="hidden" />
          </label>
        </div>

        {pwStatus && <div style={{ color: previewTheme.accent }}>{pwStatus}</div>}

        <div className="border-t pt-3 flex justify-end gap-2" style={{ borderColor: previewTheme.border }}>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 cursor-pointer"
            style={{ backgroundColor: previewTheme.bg_btn, border: `1px solid ${previewTheme.border}` }}
          >
            {t(activeLang, 'cancel')}
          </button>
          <button
            type="button"
            onClick={saveAndClose}
            className="px-4 py-1 font-bold cursor-pointer"
            style={{ backgroundColor: previewTheme.bg_btn_sel, color: previewTheme.accent, border: `1px solid ${previewTheme.accent}` }}
          >
            {t(activeLang, 'save_close')}
          </button>
        </div>
      </div>
    </QbModal>
  );
};

/* ---- About Modal ---- */
export const AboutModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  onClose: () => void;
}> = ({ theme, lang, onClose }) => (
  <QbModal title={`${t(lang, 'about')} - ${t(lang, 'app_name')} v${APP_VERSION}`} theme={theme} onClose={onClose} widthClass="w-[540px] max-w-[94vw]">
    <div className="p-6 flex flex-col items-center text-center gap-3.5 text-xs">
      <NobaroWordmark textColor={theme.fg} accentColor={theme.accent} height={32} />
      <div className="text-sm font-bold" style={{ color: theme.accent }}>
        {t(lang, 'app_name')} v{APP_VERSION} - {t(lang, 'app_tagline')}
      </div>
      <p className="whitespace-pre-line leading-relaxed" style={{ color: theme.fg }}>
        {t(lang, 'about_desc')}
      </p>
      <div
        className="w-full border p-3 text-xs leading-relaxed"
        style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.fg }}
      >
        {t(lang, 'about_credit')}
      </div>
      <div className="w-full border-t pt-3 space-y-1.5 text-left max-w-sm" style={{ borderColor: theme.border }}>
        <div className="flex justify-between gap-2">
          <span style={{ color: theme.fg_dim }}>{t(lang, 'dev_by')}</span>
          <span>
            Mohsen Jafari ·{' '}
            <a href="https://mh3n.com" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: theme.accent }}>
              mh3n.com
            </a>
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span style={{ color: theme.fg_dim }}>{t(lang, 'sponsor_by')}</span>
          <a href="https://dahgan.com" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: theme.accent }}>
            Dahgan (dahgan.com)
          </a>
        </div>
        <div className="flex justify-between gap-2">
          <span style={{ color: theme.fg_dim }}>{t(lang, 'logo_by')}</span>
          <a href="https://parsegan.com" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: theme.accent }}>
            Parsegan (parsegan.com)
          </a>
        </div>
      </div>
      <div className="w-full border-t pt-3 space-y-1.5 text-left max-w-sm" style={{ borderColor: theme.border }}>
        <div className="font-bold" style={{ color: theme.accent }}>{t(lang, 'about_latest')}</div>
        <div className="flex justify-between gap-2">
          <span style={{ color: theme.fg_dim }}>{t(lang, 'about_desktop')}</span>
          <a href="https://github.com/mh3nj/nobaro" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: theme.accent }}>
            github.com/mh3nj/nobaro
          </a>
        </div>
        <div className="flex justify-between gap-2">
          <span style={{ color: theme.fg_dim }}>{t(lang, 'about_mobile')}</span>
          <a href="https://github.com/mh3nj/nobaro-mobile" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: theme.accent }}>
            github.com/mh3nj/nobaro-mobile
          </a>
        </div>
      </div>
      <div className="w-full border-t pt-3 space-y-1.5 text-left max-w-sm" style={{ borderColor: theme.border }}>
        <div className="font-bold" style={{ color: theme.accent }}>{t(lang, 'about_report')}</div>
        <div className="flex justify-between gap-2">
          <span style={{ color: theme.fg_dim }}>{t(lang, 'about_email')}</span>
          <a href="mailto:report@mh3n.com" className="underline" style={{ color: theme.accent }}>
            report@mh3n.com
          </a>
        </div>
        <div className="flex justify-between gap-2">
          <span style={{ color: theme.fg_dim }}>GitHub</span>
          <a href="https://github.com/mh3nj/nobaro/issues" target="_blank" rel="noopener noreferrer" className="underline" style={{ color: theme.accent }}>
            github.com/mh3nj/nobaro/issues
          </a>
        </div>
      </div>
      <div className="font-mono pt-1" style={{ color: theme.accent }}>
        10 PRINT &quot;you matter&quot;
        <br />
        20 GOTO 10
      </div>
      <button
        type="button"
        onClick={onClose}
        className="mt-1 px-5 py-1.5 cursor-pointer"
        style={{ backgroundColor: theme.bg_btn, border: `1px solid ${theme.border}` }}
      >
        {t(lang, 'close')}
      </button>
    </div>
  </QbModal>
);

/* ---- Burn Note Confirmation Modal with Ash Dissolve Animation ---- */
export const BurnNoteModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  noteDate: string;
  notePreview: string;
  onConfirm: () => void;
  onClose: () => void;
}> = ({ theme, lang, noteDate, notePreview, onConfirm, onClose }) => {
  const [txt, setTxt] = useState('');
  const [burning, setBurning] = useState(false);
  const [ashFrame, setAshFrame] = useState(0);

  useEffect(() => {
    if (!burning) return;
    const id = window.setInterval(() => {
      setAshFrame((f) => f + 1);
    }, 110);
    const done = window.setTimeout(() => {
      onConfirm();
      onClose();
    }, 1650);
    return () => {
      clearInterval(id);
      clearTimeout(done);
    };
  }, [burning, onConfirm, onClose]);

  const chars = ['█', '▓', '▒', '░', '·', ' '];
  const sample = (notePreview || 'MEMORY').slice(0, 160);
  const dissolved = sample
    .split('')
    .map((ch, idx) => {
      if (ch === '\n') return '\n';
      const step = ashFrame - ((idx * 7) % 6);
      if (step <= 0) return ch;
      return chars[Math.min(chars.length - 1, step)];
    })
    .join('');

  return (
    <QbModal title={t(lang, 'burn_note')} theme={theme} onClose={() => !burning && onClose()} widthClass="w-[440px] max-w-[94vw]">
      {burning ? (
        <div className="p-5 space-y-3 text-xs">
          <div className="font-bold text-[#FF5555]">{t(lang, 'burning_ash')}</div>
          <pre
            className="p-3 border min-h-[120px] whitespace-pre-wrap font-mono"
            style={{ backgroundColor: theme.bg_edit, borderColor: '#FF5555', color: ashFrame > 8 ? theme.fg_dim : '#FF5555' }}
          >
            {dissolved}
          </pre>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (txt.trim().toUpperCase() === 'YES') {
              setBurning(true);
            }
          }}
          className="p-4 space-y-3 text-xs"
        >
          <p className="text-[#FF5555] font-bold">
            {t(lang, 'confirm_burn')} ({friendlyDate(noteDate, false, lang)})
          </p>
          <input
            type="text"
            autoFocus
            value={txt}
            onChange={(e) => setTxt(e.target.value)}
            className="w-full px-2.5 py-1.5 border outline-none"
            style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.fg }}
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1 cursor-pointer"
              style={{ backgroundColor: theme.bg_btn, border: `1px solid ${theme.border}` }}
            >
              {t(lang, 'cancel')}
            </button>
            <button
              type="submit"
              disabled={txt.trim().toUpperCase() !== 'YES'}
              className="px-4 py-1 font-bold cursor-pointer disabled:opacity-40"
              style={{ backgroundColor: theme.bg_btn_sel, color: '#FF5555', border: '1px solid #FF5555' }}
            >
              {t(lang, 'burn_btn')}
            </button>
          </div>
        </form>
      )}
    </QbModal>
  );
};

/* ---- Media Attachment Viewer Modal ---- */
export const MediaPreviewModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  media: MediaRef;
  onRemove: (id: string) => void;
  onClose: () => void;
}> = ({ theme, lang, media, onRemove, onClose }) => (
  <QbModal title={`${t(lang, 'attach_title')}: ${media.caption}`} theme={theme} onClose={onClose} widthClass="w-[620px] max-w-[95vw]">
    <div className="p-4 flex flex-col gap-3 items-center text-xs">
      {media.media_type === 'image' && (
        <img src={media.dataUrl} alt={media.caption} className="max-h-[58vh] object-contain border" style={{ borderColor: theme.border }} />
      )}
      {media.media_type === 'audio' && <audio controls src={media.dataUrl} className="w-full" />}
      {media.media_type === 'video' && (
        <video controls src={media.dataUrl} className="max-h-[58vh] w-full border" style={{ borderColor: theme.border }} />
      )}
      {media.media_type === 'file' && (
        <div className="p-6 border w-full text-center" style={{ backgroundColor: theme.bg_edit, borderColor: theme.border }}>
          <strong>{media.caption}</strong> ({media.mimeType || 'binary'})
        </div>
      )}
      <div className="flex w-full justify-between pt-2">
        <button
          type="button"
          onClick={() => {
            onRemove(media.id);
            onClose();
          }}
          className="px-3 py-1 cursor-pointer"
          style={{ backgroundColor: theme.bg_btn, color: '#FF5555', border: `1px solid ${theme.border}` }}
        >
          {t(lang, 'attach_remove')}
        </button>
        <div className="flex gap-2">
          <a
            href={media.dataUrl}
            download={media.caption}
            className="px-3 py-1"
            style={{ backgroundColor: theme.bg_btn, color: theme.accent, border: `1px solid ${theme.border}` }}
          >
            {t(lang, 'attach_download')}
          </a>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 cursor-pointer"
            style={{ backgroundColor: theme.bg_btn, border: `1px solid ${theme.border}` }}
          >
            {t(lang, 'close')}
          </button>
        </div>
      </div>
    </div>
  </QbModal>
);

/* ---- Password Lock Screen ---- */
export const PasswordGate: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  expectedHash: number;
  onUnlock: () => void;
}> = ({ theme, lang, expectedHash, onUnlock }) => {
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (hashPassword(pw) === expectedHash) {
      playPasswordOk();
      onUnlock();
    } else {
      playPasswordFail();
      setErr(t(lang, 'password_wrong'));
      setPw('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      style={{ backgroundColor: theme.bg, color: theme.fg, fontFamily: theme.font }}
    >
      <form
        onSubmit={submit}
        className="w-80 border p-6 space-y-4 text-xs"
        style={{ backgroundColor: theme.bg_header, borderColor: theme.border }}
      >
        <div className="flex items-center gap-3">
          <NobaroLogo color={theme.accent} size={38} />
          <div>
            <div className="font-bold text-sm" style={{ color: theme.accent }}>
              {t(lang, 'app_name')} v{APP_VERSION}
            </div>
            <div style={{ color: theme.fg_dim }}>{t(lang, 'app_tagline')}</div>
          </div>
        </div>
        <div>
          <label className="block mb-1">{t(lang, 'password_prompt')}</label>
          <input
            type="password"
            autoFocus
            value={pw}
            onChange={(e) => {
              setPw(e.target.value);
              setErr('');
            }}
            className="w-full px-2.5 py-1.5 border outline-none"
            style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.fg }}
          />
        </div>
        {err && <div className="text-[#FF5555]">{err}</div>}
        <button
          type="submit"
          className="w-full py-1.5 font-bold cursor-pointer"
          style={{ backgroundColor: theme.bg_btn_sel, color: theme.accent, border: `1px solid ${theme.accent}` }}
        >
          {t(lang, 'unlock_btn')}
        </button>
      </form>
    </div>
  );
};
