import React, { useMemo, useState } from 'react';
import { QbModal } from './QbModal';
import { ThemeConfig } from '../core/constants';
import { AsciiArtItem } from '../assets/builtinAscii';
import { t } from '../assets/lang';
import { LangCode } from '../core/types';

interface AsciiGalleryModalProps {
  theme: ThemeConfig;
  lang: LangCode;
  items: AsciiArtItem[];
  onInject: (art: string) => void;
  onSaveCustom: (item: AsciiArtItem, oldName?: string) => void;
  onDeleteCustom: (name: string) => void;
  onClose: () => void;
}

export const AsciiGalleryModal: React.FC<AsciiGalleryModalProps> = ({
  theme,
  lang,
  items,
  onInject,
  onSaveCustom,
  onDeleteCustom,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [selectedName, setSelectedName] = useState(items[0]?.name || '');
  const [editingMode, setEditingMode] = useState<'none' | 'create' | 'edit'>('none');
  const [draftName, setDraftName] = useState('');
  const [draftArt, setDraftArt] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? items.filter((i) => i.name.toLowerCase().includes(q)) : items;
  }, [items, query]);

  const current = filtered.find((i) => i.name === selectedName) || filtered[0] || null;

  const startCreate = () => {
    setDraftName('');
    setDraftArt('');
    setEditingMode('create');
  };

  const startEdit = () => {
    if (!current || current.builtin) return;
    setDraftName(current.name);
    setDraftArt(current.art);
    setEditingMode('edit');
  };

  const saveDraft = () => {
    if (!draftName.trim() || !draftArt.trim()) return;
    onSaveCustom(
      { name: draftName.trim(), art: draftArt, builtin: false },
      editingMode === 'edit' ? current?.name : undefined,
    );
    setSelectedName(draftName.trim());
    setEditingMode('none');
  };

  return (
    <QbModal
      title={t(lang, 'ascii_art')}
      theme={theme}
      onClose={onClose}
      widthClass="w-[840px] max-w-[96vw]"
      heightClass="h-[78vh]"
    >
      <div className="flex flex-col sm:flex-row flex-1 min-h-0">
        {/* Left list */}
        <div className="sm:w-60 border-b sm:border-b-0 sm:border-r flex flex-col p-2 gap-2 max-h-48 sm:max-h-none" style={{ borderColor: theme.border }}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, 'ascii_search_ph')}
            className="w-full px-2 py-1 text-xs border outline-none"
            style={{
              backgroundColor: theme.bg_edit,
              color: theme.fg,
              borderColor: theme.border,
            }}
          />
          <div className="flex-1 overflow-auto nobaro-scroll space-y-0.5">
            {filtered.map((item) => {
              const active = current?.name === item.name;
              return (
                <button
                  key={`${item.name}-${item.builtin ? 'b' : 'c'}`}
                  type="button"
                  onClick={() => {
                    setSelectedName(item.name);
                    setEditingMode('none');
                  }}
                  onDoubleClick={() => {
                    onInject(item.art);
                    onClose();
                  }}
                  className="w-full text-left px-2 py-1 text-xs truncate cursor-pointer"
                  style={{
                    backgroundColor: active ? theme.select_bg : 'transparent',
                    color: active ? theme.select_fg : item.builtin ? theme.fg : theme.accent,
                  }}
                >
                  {item.builtin ? '' : '★ '}
                  {item.name}
                </button>
              );
            })}
          </div>
          <div className="text-[11px]" style={{ color: theme.fg_dim }}>
            {filtered.length} {t(lang, 'ascii_pieces')}
          </div>
        </div>

        {/* Right preview / editor */}
        <div className="flex-1 flex flex-col p-3 gap-2 min-w-0 min-h-0">
          {editingMode !== 'none' ? (
            <>
              <div className="text-xs font-bold" style={{ color: theme.accent }}>
                {editingMode === 'create' ? t(lang, 'ascii_create_title') : `${t(lang, 'edit')}: ${current?.name}`}
              </div>
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder={t(lang, 'ascii_name_ph')}
                className="px-2 py-1 text-xs border outline-none"
                style={{
                  backgroundColor: theme.bg_edit,
                  color: theme.fg,
                  borderColor: theme.border,
                }}
              />
              <textarea
                dir="ltr"
                value={draftArt}
                onChange={(e) => setDraftArt(e.target.value)}
                placeholder={t(lang, 'ascii_body_ph')}
                className="flex-1 p-2 text-xs font-mono border outline-none resize-none nobaro-scroll"
                style={{
                  backgroundColor: theme.bg_edit,
                  color: theme.fg,
                  borderColor: theme.border,
                }}
              />
              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => setEditingMode('none')}
                  className="px-3 py-1 text-xs cursor-pointer"
                  style={{ backgroundColor: theme.bg_btn, border: `1px solid ${theme.border}` }}
                >
                  {t(lang, 'cancel')}
                </button>
                <button
                  type="button"
                  onClick={saveDraft}
                  className="px-3 py-1 text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: theme.bg_btn_sel,
                    color: theme.accent,
                    border: `1px solid ${theme.border}`,
                  }}
                >
                  {t(lang, 'save')}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold" style={{ color: theme.accent }}>
                  {current ? current.name : '—'}
                </span>
                <span className="text-[11px]" style={{ color: theme.fg_dim }}>
                  {current?.builtin ? t(lang, 'ascii_builtin') : t(lang, 'ascii_custom')}
                </span>
              </div>
              <pre
                dir="ltr"
                className="flex-1 p-3 overflow-auto nobaro-scroll border text-[11px] leading-[1.15] font-mono"
                style={{
                  backgroundColor: theme.bg_edit,
                  color: theme.fg,
                  borderColor: theme.border,
                }}
              >
                {current?.art || ''}
              </pre>
              <div className="flex flex-wrap gap-2 justify-between items-center pt-1">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={startCreate}
                    className="px-3 py-1 text-xs cursor-pointer"
                    style={{ backgroundColor: theme.bg_btn, border: `1px solid ${theme.border}` }}
                  >
                    + {t(lang, 'create_new')}
                  </button>
                  {current && !current.builtin && (
                    <>
                      <button
                        type="button"
                        onClick={startEdit}
                        className="px-3 py-1 text-xs cursor-pointer"
                        style={{ backgroundColor: theme.bg_btn, border: `1px solid ${theme.border}` }}
                      >
                        {t(lang, 'edit')}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCustom(current.name)}
                        className="px-3 py-1 text-xs cursor-pointer"
                        style={{
                          backgroundColor: theme.bg_btn,
                          color: '#FF5555',
                          border: `1px solid ${theme.border}`,
                        }}
                      >
                        {t(lang, 'delete')}
                      </button>
                    </>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={!current}
                    onClick={() => {
                      if (current) {
                        onInject(current.art);
                        onClose();
                      }
                    }}
                    className="px-4 py-1 text-xs font-bold cursor-pointer disabled:opacity-40"
                    style={{
                      backgroundColor: theme.bg_btn_sel,
                      color: theme.accent,
                      border: `1px solid ${theme.accent}`,
                    }}
                  >
                    [ {t(lang, 'inject')} ]
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </QbModal>
  );
};
