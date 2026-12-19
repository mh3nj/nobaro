export interface MediaRef {
  id: string;
  name: string;
  media_type: 'image' | 'audio' | 'video' | 'file';
  dataUrl: string;
  mimeType: string;
  caption: string;
}

export interface Note {
  id: string;
  date: string;
  time_written: string;
  mood: string;
  content: string; // plain text
  html?: string; // rich HTML formatted content
  tags: string;
  note_type: 'normal' | 'future' | 'unsent';
  sealed_until: string;
  xp_earned: number;
  word_count: number;
  media: MediaRef[];
  linked_note_id?: string;
}

export type LangCode = 'en' | 'fa' | 'de' | 'ko' | 'zh' | 'ja' | 'ar';

export type PixelPetId = 'cat' | 'dog' | 'bunny' | 'simorgh' | 'bot' | 'slime';

export interface Player {
  xp: number;
  level: number;
  has_password: boolean;
  password_hash: number;
  theme: string;
  default_font: string;
  default_font_size: number;
  last_open: string;
  total_words: number;
  longest_streak: number;
  current_streak: number;
  auto_save_secs: number;
  show_daily_quote: boolean;
  show_last_year: boolean;
  ui_language: LangCode;
  default_rtl: boolean;
  sound_enabled: boolean;
  crt_scanlines: boolean;
  keystroke_beeps: boolean;
  use_pahlavi: boolean;
  pet_enabled: boolean;
  pet_type: PixelPetId;
  pet_size: number;
  pet_speed: number;
  daily_word_goal: number;
  pomodoro_count: number;
}

export interface Achievement {
  id: string;
  unlocked: boolean;
  unlocked_date: string;
}

export interface Letter {
  id: string;
  written_date: string;
  unlock_date: string;
  to_name: string;
  content: string;
  is_read: boolean;
  letter_type: 'future' | 'unsent';
}

export interface Template {
  id: string;
  name: string;
  description: string;
  content: string;
  tags: string;
  use_count: number;
}
