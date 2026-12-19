import React, { useEffect, useRef, useState } from 'react';
import { ThemeConfig } from '../core/constants';
import { LangCode, PixelPetId } from '../core/types';
import { t } from '../assets/lang';
import { playPetChirp } from '../assets/sounds';
import { QbModal } from './QbModal';

export interface PixelPetDef {
  id: PixelPetId;
  nameKey: string;
  quotes: string[];
  frames: string[][];
}

// 12x12 crisp bitmap sprites
// Palette tokens: A=theme.accent, F=theme.fg, B=theme.border, W=#FFFFFF, D=#181818, P=#FF77AA, R=#FF5555, G=#55FF55, O=#FFAA33
export const PIXEL_PETS: PixelPetDef[] = [
  {
    id: 'cat',
    nameKey: 'pet_cat',
    quotes: ['MEOW.BAS', '♥', 'PURR...', '10 PRINT "CAT"', 'Zzz...'],
    frames: [
      [
        '..A......A..',
        '.AAA....AAA.',
        '.AAAAAAAAAA.',
        '.AADAAAADAA.',
        '.AAAAAPAAAA.',
        '..AAAAAAAA..',
        '...AAAAAA...',
        '..AAAAAAAAA.',
        '..AAAAAAAA.A',
        '..AA.AA.AA.A',
        '..AA.AA.AA..',
        '..WW.WW.WW..',
      ],
      [
        '..A......A..',
        '.AAA....AAA.',
        '.AAAAAAAAAA.',
        '.AADAAAADAA.',
        '.AAAAAPAAAA.',
        '..AAAAAAAA..',
        '..AAAAAAAA..',
        '..AAAAAAAA.A',
        '..AAAAAAAAA.',
        '.AA..AA..AA.',
        '.AA..AA..AA.',
        '.WW..WW..WW.',
      ],
    ],
  },
  {
    id: 'dog',
    nameKey: 'pet_dog',
    quotes: ['WOOF!', 'BARK.EXE', '♥', 'GOOD DAY!', '*WAG*'],
    frames: [
      [
        '............',
        '.OO......OO.',
        '.OAO....OAO.',
        '.OAAAAAAAAO.',
        '.AADAAAADAO.',
        '.AAAADDAAAA.',
        '..AAAAAAAA..',
        '..AAAAAAAAO.',
        '..AAAAAAAA.O',
        '..AA....AA..',
        '..AA....AA..',
        '..WW....WW..',
      ],
      [
        '............',
        '.OO......OO.',
        '.OAO....OAO.',
        '.OAAAAAAAAO.',
        '.AADAAAADAO.',
        '.AAAADDAAAA.',
        '..AAAAAAAA..',
        '.OAAAAAAAA..',
        'O.AAAAAAAA..',
        '.AA......AA.',
        '.AA......AA.',
        '.WW......WW.',
      ],
    ],
  },
  {
    id: 'bunny',
    nameKey: 'pet_bunny',
    quotes: ['*HOP*', '♥', 'CARROT?', 'BUNNY.BAS', ':D'],
    frames: [
      [
        '..WW....WW..',
        '..WP....PW..',
        '..WP....PW..',
        '..WW....WW..',
        '..WWWWWWWW..',
        '.WWDWWWWDWW.',
        '.WWWWPWWWWW.',
        '..WWWWWWWW..',
        '.WWWWWWWWWW.',
        'WWWWWWWWWW..',
        '..WW....WW..',
        '..PP....PP..',
      ],
      [
        '..WW....WW..',
        '..WP....PW..',
        '..WP....PW..',
        '.WWWWWWWWWW.',
        '.WWDWWWWDWW.',
        '.WWWWPWWWWW.',
        '..WWWWWWWW..',
        '.WWWWWWWWWW.',
        'WWWWWWWWWW..',
        '..WW....WW..',
        '..PP....PP..',
        '............',
      ],
    ],
  },
  {
    id: 'simorgh',
    nameKey: 'pet_simorgh',
    quotes: ['SIMORGH!', 'RISE UP ♥', 'FLY.BAS', '✦ SHINE ✦', 'HOPE!'],
    frames: [
      [
        '....A..A....',
        '.....AA.....',
        '...AAAAAA...',
        '..AADAAAOO..',
        'RRAAAAAAAA..',
        'RROAAAAAAA..',
        '.OOAAAAAA...',
        '..AAAAAAA...',
        '...AAAAA....',
        '..OO..OO....',
        '.O.O..O.O...',
        '............',
      ],
      [
        'RR..A..A..RR',
        '.RO..AA..OR.',
        '..OAAAAAAO..',
        '..AADAAAOO..',
        '...AAAAAA...',
        '...AAAAAA...',
        '...AAAAAA...',
        '....AAAA....',
        '....AAAA....',
        '...OO..OO...',
        '............',
        '............',
      ],
    ],
  },
  {
    id: 'bot',
    nameKey: 'pet_bot',
    quotes: ['BEEP BOOP', '10 GOTO ♥', 'SYS OK', 'DOS PAL', '01101000'],
    frames: [
      [
        '.....RR.....',
        '.....AA.....',
        '..BBBBBBBB..',
        '..BDDDDDDB..',
        '..BDGDDGDB..',
        '..BDDDDDDB..',
        '..BBBBBBBB..',
        '...AAAAAA...',
        '.AABBBBBAAA.',
        '..BBBBBBBB..',
        '..AA....AA..',
        '..DD....DD..',
      ],
      [
        '.....AA.....',
        '.....AA.....',
        '..BBBBBBBB..',
        '..BDDDDDDB..',
        '..BDADDADB..',
        '..BDDDDDDB..',
        '..BBBBBBBB..',
        '..AAAAAAAA..',
        '.AABBBBBAAA.',
        '..BBBBBBBB..',
        '.AA......AA.',
        '.DD......DD.',
      ],
    ],
  },
  {
    id: 'slime',
    nameKey: 'pet_slime',
    quotes: ['BOING!', 'BLOOP ♥', 'SLIME86', '~SQUISH~', ':)'],
    frames: [
      [
        '............',
        '............',
        '....GGGG....',
        '..GGGGGGGG..',
        '.GGGGGGGGGG.',
        '.GGGDGGGDGG.',
        '.GGGGGGGGGG.',
        'GGGWGGGGGGGG',
        'GGGGGGGGGGGG',
        'GGGGGGGGGGGG',
        '.GGGGGGGGGG.',
        '............',
      ],
      [
        '............',
        '............',
        '............',
        '...GGGGGG...',
        '.GGGGGGGGGG.',
        'GGGGDGGGDGGG',
        'GGGGGGGGGGGG',
        'GGWGGGGGGGGG',
        'GGGGGGGGGGGG',
        'GGGGGGGGGGGG',
        'GGGGGGGGGGGG',
        '............',
      ],
    ],
  },
];

export const PET_IDS: PixelPetId[] = PIXEL_PETS.map((p) => p.id);

export function getPetDef(id: PixelPetId): PixelPetDef {
  return PIXEL_PETS.find((p) => p.id === id) || PIXEL_PETS[0];
}

function resolveColor(token: string, theme: ThemeConfig): string | null {
  switch (token) {
    case '.':
      return null;
    case 'A':
      return theme.accent;
    case 'F':
      return theme.fg;
    case 'B':
      return theme.border;
    case 'W':
      return '#FFFFFF';
    case 'D':
      return '#161616';
    case 'P':
      return '#FF77AA';
    case 'R':
      return '#FF5555';
    case 'G':
      return '#55FF55';
    case 'O':
      return '#FFAA33';
    default:
      return theme.accent;
  }
}

export const PixelPetSprite: React.FC<{
  petType: PixelPetId;
  theme: ThemeConfig;
  pixelScale?: number;
  flipX?: boolean;
  frameIdx?: number;
  jumpOffset?: number;
}> = ({ petType, theme, pixelScale = 2, flipX = false, frameIdx = 0, jumpOffset = 0 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const def = getPetDef(petType);
  const frame = def.frames[frameIdx % def.frames.length];
  const dim = 12 * pixelScale;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = dim;
    canvas.height = dim;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, dim, dim);

    for (let y = 0; y < 12; y++) {
      const row = frame[y] || '';
      for (let x = 0; x < 12; x++) {
        const col = resolveColor(row[x] || '.', theme);
        if (!col) continue;
        const drawX = flipX ? 11 - x : x;
        ctx.fillStyle = col;
        ctx.fillRect(drawX * pixelScale, y * pixelScale, pixelScale, pixelScale);
      }
    }
  }, [dim, flipX, frame, pixelScale, theme]);

  return (
    <canvas
      ref={canvasRef}
      width={dim}
      height={dim}
      style={{
        width: `${dim}px`,
        height: `${dim}px`,
        imageRendering: 'pixelated',
        transform: jumpOffset ? `translateY(-${jumpOffset}px)` : undefined,
        transition: 'transform 120ms ease-out',
      }}
      className="block shrink-0"
    />
  );
};

export const PixelPetRoamer: React.FC<{
  petType: PixelPetId;
  petSize: number; // 1..5
  petSpeed: number; // 0..5
  theme: ThemeConfig;
  lang: LangCode;
  reactionSignal?: number;
  compact?: boolean;
  onOpenStudio?: () => void;
}> = ({
  petType,
  petSize,
  petSpeed,
  theme,
  lang,
  reactionSignal = 0,
  compact = false,
  onOpenStudio,
}) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [xPx, setXPx] = useState(16);
  const [dir, setDir] = useState<1 | -1>(1);
  const [frame, setFrame] = useState(0);
  const [jumping, setJumping] = useState(false);
  const [bubble, setBubble] = useState('');

  const clampedSize = Math.max(1, Math.min(5, Math.round(petSize || 2)));
  const clampedSpeed = Math.max(0, Math.min(5, Math.round(petSpeed ?? 2)));
  const scale = compact ? Math.max(1, clampedSize) : clampedSize + 1; // compact 1..5 -> 12..60px; desktop 2..6 -> 24..72px
  const spritePx = 12 * scale;

  const triggerReaction = (customMsg?: string) => {
    const def = getPetDef(petType);
    const quote = customMsg || def.quotes[Math.floor(Math.random() * def.quotes.length)];
    setBubble(quote);
    setJumping(true);
    playPetChirp(petType);
    window.setTimeout(() => setJumping(false), 260);
    window.setTimeout(() => {
      setBubble((prev) => (prev === quote ? '' : prev));
    }, 1800);
  };

  useEffect(() => {
    if (reactionSignal > 0) {
      triggerReaction('SAVED! ♥');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reactionSignal]);

  // Animation frame tick
  useEffect(() => {
    const ms = clampedSpeed === 0 ? 520 : Math.max(120, 380 - clampedSpeed * 50);
    const id = window.setInterval(() => {
      setFrame((f) => (f + 1) % 2);
    }, ms);
    return () => clearInterval(id);
  }, [clampedSpeed]);

  // Smooth horizontal roaming loop
  useEffect(() => {
    if (clampedSpeed === 0) return;
    let rafId = 0;
    let last = performance.now();
    const pxPerSec = [0, 18, 38, 65, 98, 145][clampedSpeed] || 38;

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const trackW = trackRef.current?.clientWidth || 300;
      const maxX = Math.max(4, trackW - spritePx - 8);
      setXPx((prev) => {
        let next = prev + dir * pxPerSec * dt;
        if (next >= maxX) {
          next = maxX;
          setDir(-1);
        } else if (next <= 4) {
          next = 4;
          setDir(1);
        }
        return next;
      });
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [clampedSpeed, dir, spritePx]);

  const def = getPetDef(petType);
  const trackHeight = Math.max(compact ? 26 : 30, spritePx + (compact ? 6 : 10));

  return (
    <div
      ref={trackRef}
      dir="ltr"
      className="relative w-full overflow-hidden border-t select-none flex items-end"
      style={{
        height: `${trackHeight}px`,
        backgroundColor: theme.bg,
        borderColor: theme.border,
      }}
    >
      <div
        className="absolute bottom-0.5 flex items-center gap-1.5 cursor-pointer"
        style={{ left: `${Math.round(xPx)}px` }}
        onClick={() => triggerReaction()}
        onDoubleClick={() => onOpenStudio?.()}
        title={`${t(lang, def.nameKey)} — Click to pet!`}
      >
        <PixelPetSprite
          petType={petType}
          theme={theme}
          pixelScale={scale}
          flipX={dir === -1}
          frameIdx={frame}
          jumpOffset={jumping ? 6 : 0}
        />
        {bubble && (
          <span
            className="px-1.5 py-0.5 text-[10px] font-bold border whitespace-nowrap"
            style={{
              backgroundColor: theme.bg_edit,
              color: theme.accent,
              borderColor: theme.accent,
            }}
          >
            {bubble}
          </span>
        )}
      </div>

      {onOpenStudio && (
        <button
          type="button"
          onClick={onOpenStudio}
          className="absolute right-1.5 top-1 px-1.5 py-0.5 text-[10px] cursor-pointer opacity-80 hover:opacity-100"
          style={{
            backgroundColor: theme.bg_btn,
            color: theme.fg_dim,
            border: `1px solid ${theme.border}66`,
          }}
        >
          [{t(lang, def.nameKey)}]
        </button>
      )}
    </div>
  );
};

export const PixelPetStudioModal: React.FC<{
  theme: ThemeConfig;
  lang: LangCode;
  petEnabled: boolean;
  petType: PixelPetId;
  petSize: number;
  petSpeed: number;
  onChange: (patch: {
    pet_enabled?: boolean;
    pet_type?: PixelPetId;
    pet_size?: number;
    pet_speed?: number;
  }) => void;
  onClose: () => void;
}> = ({ theme, lang, petEnabled, petType, petSize, petSpeed, onChange, onClose }) => {
  const [tick, setTick] = useState(0);
  const [reactTick, setReactTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((v) => v + 1), 320);
    return () => clearInterval(id);
  }, []);

  const speedNames = t(lang, 'pet_speed_names').split(',');
  const speedLabel = speedNames[Math.max(0, Math.min(5, petSpeed))] || String(petSpeed);

  return (
    <QbModal
      title={t(lang, 'pet_studio_title')}
      theme={theme}
      onClose={onClose}
      widthClass="w-[640px] max-w-[95vw]"
    >
      <div className="p-4 space-y-4 text-xs">
        {/* Enable Toggle + Live Pen */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex items-center gap-2 cursor-pointer font-bold" style={{ color: theme.accent }}>
            <input
              type="checkbox"
              checked={petEnabled}
              onChange={(e) => onChange({ pet_enabled: e.target.checked })}
            />
            {t(lang, 'pet_enabled_label')}
          </label>
          <button
            type="button"
            onClick={() => {
              playPetChirp(petType);
              setReactTick((r) => r + 1);
            }}
            className="px-3 py-1 font-bold cursor-pointer"
            style={{
              backgroundColor: theme.bg_btn_sel,
              color: theme.accent,
              border: `1px solid ${theme.accent}`,
            }}
          >
            {t(lang, 'pet_cheer_btn')}
          </button>
        </div>

        {/* Live Playground Preview */}
        <div className="border" style={{ borderColor: theme.border, backgroundColor: theme.bg_edit }}>
          {petEnabled ? (
            <PixelPetRoamer
              petType={petType}
              petSize={petSize}
              petSpeed={petSpeed}
              theme={theme}
              lang={lang}
              reactionSignal={reactTick}
            />
          ) : (
            <div className="py-5 text-center" style={{ color: theme.fg_dim }}>
              [{t(lang, 'pet_off')}]
            </div>
          )}
        </div>

        {/* Pet Selector Grid */}
        <div>
          <div className="mb-2 font-bold" style={{ color: theme.accent }}>
            [ {t(lang, 'pet_type_label')} ]
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {PIXEL_PETS.map((p) => {
              const active = petType === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onChange({ pet_type: p.id, pet_enabled: true });
                    playPetChirp(p.id);
                  }}
                  className="p-2.5 border flex items-center gap-3 cursor-pointer"
                  style={{
                    backgroundColor: active ? theme.bg_btn_sel : theme.bg_edit,
                    borderColor: active ? theme.accent : theme.border,
                    color: active ? theme.accent : theme.fg,
                  }}
                >
                  <PixelPetSprite petType={p.id} theme={theme} pixelScale={3} frameIdx={tick} />
                  <span className="font-bold">{t(lang, p.nameKey)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Size & Speed Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t pt-3" style={{ borderColor: theme.border }}>
          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span style={{ color: theme.fg_dim }}>{t(lang, 'pet_size_label')}:</span>
              <span className="font-bold" style={{ color: theme.accent }}>
                {['XS', 'S', 'M', 'L', 'XL'][Math.max(0, Math.min(4, petSize - 1))]} ({petSize}/5)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChange({ pet_size: Math.max(1, petSize - 1) })}
                className="px-2 py-0.5 border cursor-pointer"
                style={{ backgroundColor: theme.bg_btn, borderColor: theme.border }}
              >
                -
              </button>
              <input
                type="range"
                min={1}
                max={5}
                value={petSize}
                onChange={(e) => onChange({ pet_size: Number(e.target.value) })}
                className="flex-1 accent-current"
                style={{ color: theme.accent }}
              />
              <button
                type="button"
                onClick={() => onChange({ pet_size: Math.min(5, petSize + 1) })}
                className="px-2 py-0.5 border cursor-pointer"
                style={{ backgroundColor: theme.bg_btn, borderColor: theme.border }}
              >
                +
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between">
              <span style={{ color: theme.fg_dim }}>{t(lang, 'pet_speed_label')}:</span>
              <span className="font-bold" style={{ color: theme.accent }}>
                {speedLabel} ({petSpeed}/5)
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChange({ pet_speed: Math.max(0, petSpeed - 1) })}
                className="px-2 py-0.5 border cursor-pointer"
                style={{ backgroundColor: theme.bg_btn, borderColor: theme.border }}
              >
                -
              </button>
              <input
                type="range"
                min={0}
                max={5}
                value={petSpeed}
                onChange={(e) => onChange({ pet_speed: Number(e.target.value) })}
                className="flex-1 accent-current"
                style={{ color: theme.accent }}
              />
              <button
                type="button"
                onClick={() => onChange({ pet_speed: Math.min(5, petSpeed + 1) })}
                className="px-2 py-0.5 border cursor-pointer"
                style={{ backgroundColor: theme.bg_btn, borderColor: theme.border }}
              >
                +
              </button>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 font-bold cursor-pointer"
            style={{
              backgroundColor: theme.bg_btn_sel,
              color: theme.accent,
              border: `1px solid ${theme.accent}`,
            }}
          >
            {t(lang, 'close')}
          </button>
        </div>
      </div>
    </QbModal>
  );
};
