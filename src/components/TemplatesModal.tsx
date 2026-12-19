import React, { useState } from 'react';
import { QbModal } from './QbModal';
import { ThemeConfig } from '../core/constants';
import { LangCode, Template } from '../core/types';
import { expandTemplateContent } from '../core/storage';
import { generateNoteId } from '../core/utils';
import { t } from '../assets/lang';

interface TemplatesModalProps {
  theme: ThemeConfig;
  lang: LangCode;
  templates: Template[];
  onApply: (template: Template, expandedContent: string) => void;
  onCreate: (tmpl: Template) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export const TemplatesModal: React.FC<TemplatesModalProps> = ({
  theme,
  lang,
  templates,
  onApply,
  onCreate,
  onDelete,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState(templates[0]?.id || '');
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [tags, setTags] = useState('');
  const [body, setBody] = useState('');

  const selected = templates.find((tm) => tm.id === selectedId) || templates[0] || null;
  const previewText = selected ? expandTemplateContent(selected, lang) : '';

  const handleSaveNew = () => {
    if (!name.trim()) return;
    const tmpl: Template = {
      id: `user_${generateNoteId()}`,
      name: name.trim(),
      description: desc.trim(),
      tags: tags.trim(),
      content: body || desc.trim(),
      use_count: 0,
    };
    onCreate(tmpl);
    setSelectedId(tmpl.id);
    setCreating(false);
    setName('');
    setDesc('');
    setTags('');
    setBody('');
  };

  return (
    <QbModal
      title={t(lang, 'templates')}
      theme={theme}
      onClose={onClose}
      widthClass="w-[700px] max-w-[95vw]"
      heightClass="h-[72vh]"
    >
      <div className="flex flex-col sm:flex-row flex-1 min-h-0">
        <div className="sm:w-56 border-b sm:border-b-0 sm:border-r p-2 overflow-auto nobaro-scroll space-y-1 max-h-40 sm:max-h-none" style={{ borderColor: theme.border }}>
          {templates.map((tm) => {
            const active = selected?.id === tm.id && !creating;
            return (
              <button
                key={tm.id}
                type="button"
                onClick={() => {
                  setSelectedId(tm.id);
                  setCreating(false);
                }}
                className="w-full text-left px-2 py-1.5 text-xs flex justify-between cursor-pointer"
                style={{
                  backgroundColor: active ? theme.select_bg : 'transparent',
                  color: active ? theme.select_fg : theme.fg,
                }}
              >
                <span className="truncate">{tm.name}</span>
                <span className="opacity-70">[{tm.use_count}]</span>
              </button>
            );
          })}
        </div>

        <div className="flex-1 flex flex-col p-3 gap-2 min-w-0 min-h-0">
          {creating ? (
            <>
              <div className="text-xs font-bold" style={{ color: theme.accent }}>
                {t(lang, 'tmpl_new')}
              </div>
              <input
                type="text"
                placeholder={t(lang, 'tmpl_name_ph')}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="px-2 py-1 text-xs border outline-none"
                style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.fg }}
              />
              <input
                type="text"
                placeholder={t(lang, 'tmpl_desc_ph')}
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                className="px-2 py-1 text-xs border outline-none"
                style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.fg }}
              />
              <input
                type="text"
                placeholder={t(lang, 'tmpl_tags_ph')}
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="px-2 py-1 text-xs border outline-none"
                style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.fg }}
              />
              <textarea
                placeholder={t(lang, 'tmpl_body_ph')}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="flex-1 p-2 text-xs border outline-none resize-none nobaro-scroll"
                style={{ backgroundColor: theme.bg_edit, borderColor: theme.border, color: theme.fg }}
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="px-3 py-1 text-xs cursor-pointer"
                  style={{ backgroundColor: theme.bg_btn, border: `1px solid ${theme.border}` }}
                >
                  {t(lang, 'cancel')}
                </button>
                <button
                  type="button"
                  onClick={handleSaveNew}
                  className="px-3 py-1 text-xs font-bold cursor-pointer"
                  style={{ backgroundColor: theme.bg_btn_sel, color: theme.accent, border: `1px solid ${theme.border}` }}
                >
                  {t(lang, 'save')}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="text-xs" style={{ color: theme.fg_dim }}>
                {t(lang, 'tmpl_desc_lbl')}
              </div>
              <div className="text-xs">{selected?.description}</div>
              <div className="text-xs" style={{ color: theme.accent }}>
                {selected?.tags}
              </div>
              <div className="text-xs mt-1" style={{ color: theme.fg_dim }}>
                {t(lang, 'tmpl_preview_lbl')}
              </div>
              <pre
                className="flex-1 p-2.5 text-xs overflow-auto nobaro-scroll border whitespace-pre-wrap"
                style={{
                  backgroundColor: theme.bg_edit,
                  color: theme.fg,
                  borderColor: theme.border,
                  fontFamily: theme.font,
                }}
              >
                {previewText}
              </pre>
              <div className="flex justify-between pt-1">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setCreating(true)}
                    className="px-3 py-1 text-xs cursor-pointer"
                    style={{ backgroundColor: theme.bg_btn, border: `1px solid ${theme.border}` }}
                  >
                    + {t(lang, 'create_new')}
                  </button>
                  {selected && !selected.id.startsWith('builtin_') && (
                    <button
                      type="button"
                      onClick={() => onDelete(selected.id)}
                      className="px-3 py-1 text-xs cursor-pointer"
                      style={{ backgroundColor: theme.bg_btn, color: '#FF5555', border: `1px solid ${theme.border}` }}
                    >
                      {t(lang, 'delete')}
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  disabled={!selected}
                  onClick={() => {
                    if (selected) {
                      onApply(selected, previewText);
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
                  {t(lang, 'template_apply')}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </QbModal>
  );
};
