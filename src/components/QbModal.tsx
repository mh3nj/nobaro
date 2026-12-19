import React, { useEffect, useRef } from 'react';
import { MOOD_COLORS, ThemeConfig } from '../core/constants';
import { Note } from '../core/types';
import { formatDateISO } from '../core/utils';

interface QbModalProps {
  title: string;
  theme: ThemeConfig;
  onClose: () => void;
  widthClass?: string;
  heightClass?: string;
  children: React.ReactNode;
}

export const QbModal: React.FC<QbModalProps> = ({
  title,
  theme,
  onClose,
  widthClass = 'w-[700px] max-w-[94vw]',
  heightClass = 'max-h-[86vh]',
  children,
}) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`flex flex-col border ${widthClass} ${heightClass} shadow-2xl`}
        style={{
          backgroundColor: theme.bg,
          color: theme.fg,
          borderColor: theme.border,
          fontFamily: theme.font,
        }}
      >
        <div
          className="flex items-center justify-between px-3 py-1.5 border-b select-none"
          style={{
            backgroundColor: theme.bg_header,
            borderColor: theme.border,
          }}
        >
          <span className="text-xs font-bold tracking-wide" style={{ color: theme.accent }}>
            {title}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-2 py-0.5 text-xs cursor-pointer"
            style={{
              backgroundColor: theme.bg_btn,
              color: theme.fg,
              border: `1px solid ${theme.border}`,
            }}
          >
            [X]
          </button>
        </div>
        <div className="flex-1 overflow-auto nobaro-scroll flex flex-col min-h-0">{children}</div>
      </div>
    </div>
  );
};

interface MoodBarCanvasProps {
  notes: Note[];
  theme: ThemeConfig;
  days?: number;
  height?: number;
}

export const MoodBarCanvas: React.FC<MoodBarCanvasProps> = ({
  notes,
  theme,
  days = 60,
  height = 24,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = canvas.clientWidth || 200;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = theme.bg_edit;
    ctx.fillRect(0, 0, width, height);

    const slotW = Math.max(2, Math.floor((width - 4) / days));
    const dateMood = new Map<string, string>();
    for (const n of notes) {
      if (n.note_type === 'normal') {
        dateMood.set(n.date, n.mood);
      }
    }

    const vals: Record<string, number> = {
      ':D': 1.0,
      ':)': 0.8,
      ':|': 0.5,
      ':(': 0.3,
      ';(': 0.15,
    };

    const todayDate = new Date();
    for (let i = 0; i < days; i++) {
      const d = new Date(todayDate);
      d.setDate(d.getDate() - (days - 1 - i));
      const ds = formatDateISO(d);
      const mood = dateMood.get(ds);
      const x = 2 + i * slotW;
      if (mood) {
        const bh = Math.max(2, Math.floor(height * (vals[mood] ?? 0.5)));
        ctx.fillStyle = MOOD_COLORS[mood] || theme.fg_dim;
        ctx.fillRect(x, height - bh, Math.max(1, slotW - 1), bh);
      } else {
        ctx.fillStyle = theme.bg_btn;
        ctx.fillRect(x, height - 2, Math.max(1, slotW - 1), 2);
      }
    }

    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    const tx = width - slotW - 1;
    ctx.moveTo(tx, 0);
    ctx.lineTo(tx, height);
    ctx.stroke();
  }, [notes, theme, days, height]);

  return <canvas ref={canvasRef} className="w-full block" style={{ height: `${height}px` }} />;
};
