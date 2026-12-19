import React, { useEffect, useRef } from 'react';
import { DAILY_QUOTES } from '../core/constants';
import { dailyQuote } from '../core/utils';
import { playGorilla } from '../assets/sounds';

const LOGO_LINES = [
  '  ██████▒▒▒█████         ▒█████                                ',
  ' ▒██████ ▒▒███           ▒███                                  ',
  ' ▒███▒███ ▒███   ██████  ▒███████   ██████   ████████   ██████ ',
  ' ▒███▒▒███▒███  ███▒▒███ ▒███▒▒███ ▒▒▒▒▒███  ▒███▒▒███ ███▒▒███',
  ' ▒███ ▒▒██████ ▒███ ▒███ ▒███ ▒███  ███████  ▒███     ▒███ ▒███',
  ' ▒███  ▒▒█████ ▒███ ▒███ ▒███ ▒███ ███▒▒███  ▒███     ▒███ ▒███',
  ' ▒████  ▒▒████  ▒██████   ███████  ▒███████  ▒███      ▒██████ ',
  ' ▒▒▒▒▒▒  ▒▒▒▒▒   ▒▒▒▒▒▒  ▒▒▒▒▒▒▒▒  ▒▒▒▒▒▒▒   ▒▒▒       ▒▒▒▒▒▒  ',
];

const GORILLA = [
  '  \\ //',
  '  (o o)',
  '  ( V )',
  ' /|   |\\',
  '  |   |',
  ' GORILLAS.BAS 1991',
  " 'press any key or click to return'",
];

interface ScreensaverModalProps {
  onClose: () => void;
}

export const ScreensaverModal: React.FC<ScreensaverModalProps> = ({ onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    playGorilla();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const starChars = ['.', '·', '✦', '+', '°'];
    const stars = Array.from({ length: 42 }, () => ({
      x: Math.floor(Math.random() * 1400),
      y: Math.floor(Math.random() * 900),
      c: starChars[Math.floor(Math.random() * starChars.length)],
    }));

    let tick = 0;
    let quoteX = window.innerWidth;
    const quote = dailyQuote(DAILY_QUOTES);
    let animId = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      const cw = canvas.width;
      const ch = canvas.height;
      ctx.fillStyle = '#0000AA';
      ctx.fillRect(0, 0, cw, ch);

      ctx.font = '11px "Courier New", monospace';
      for (const s of stars) {
        ctx.fillStyle = (tick + s.x) % 24 < 12 ? '#FFFFFF' : '#5555FF';
        ctx.fillText(s.c, s.x % cw, s.y % ch);
      }

      const brightness = 160 + Math.floor(40 * Math.abs(((tick % 60) / 30) - 1));
      const hex = brightness.toString(16).padStart(2, '0');
      ctx.fillStyle = `#00${hex}${hex}`;
      ctx.font = 'bold 13px "Courier New", monospace';
      ctx.textAlign = 'center';
      const logoY = Math.floor(ch / 2) - 80;
      LOGO_LINES.forEach((line, i) => {
        ctx.fillText(line, cw / 2, logoY + i * 17);
      });

      ctx.fillStyle = '#0088AA';
      ctx.font = '12px "Courier New", monospace';
      ctx.fillText(
        'Your Digital Soul  •  No internet required.',
        cw / 2,
        logoY + LOGO_LINES.length * 17 + 16,
      );

      ctx.textAlign = 'left';
      ctx.fillStyle = '#0055AA';
      ctx.font = '12px "Courier New", monospace';
      GORILLA.forEach((line, i) => {
        ctx.fillText(line, Math.max(20, cw - 280), Math.max(120, ch - 160) + i * 15);
      });

      quoteX -= 2;
      if (quoteX < -700) quoteX = cw + 40;
      ctx.fillStyle = '#55FFFF';
      ctx.font = '14px "Courier New", monospace';
      ctx.fillText(`"${quote}"`, quoteX, ch - 30);

      const now = new Date();
      const stamp = `${now.toISOString().slice(0, 10)}  ${now.toTimeString().slice(0, 8)}`;
      ctx.textAlign = 'right';
      ctx.fillStyle = '#55FFFF';
      ctx.font = '12px "Courier New", monospace';
      ctx.fillText(stamp, cw - 16, 24);
      ctx.textAlign = 'left';

      if (tick % 24 < 12) {
        ctx.fillStyle = '#FFFF55';
        ctx.font = 'bold 16px "Courier New", monospace';
        ctx.fillText('_', 36, ch - 30);
      }

      tick++;
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    const handleExit = () => onClose();
    const timer = window.setTimeout(() => {
      window.addEventListener('keydown', handleExit);
      window.addEventListener('mousedown', handleExit);
    }, 150);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', handleExit);
      window.removeEventListener('mousedown', handleExit);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] bg-[#0000AA] cursor-pointer">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
