import { LEVELS, XP_LONG_NOTE, XP_NORMAL_NOTE, XP_STREAK_BONUS } from './constants';
import { Achievement, Note, Player } from './types';
import { calculateStreak, today } from './utils';

export function getLevelName(xp: number): string {
  let name = LEVELS[0][1];
  for (const [threshold, lname] of LEVELS) {
    if (xp >= threshold) name = lname;
  }
  return name;
}

export function getLevelIndex(xp: number): number {
  let idx = 0;
  LEVELS.forEach(([threshold], i) => {
    if (xp >= threshold) idx = i;
  });
  return idx;
}

export function xpForNextLevel(xp: number): number {
  for (const [threshold] of LEVELS) {
    if (threshold > xp) return threshold;
  }
  return 99999;
}

export function calcNoteXp(
  content: string,
  hasMedia = false,
  usedFormatting = false,
): number {
  let xp = XP_NORMAL_NOTE;
  if (content.length >= 500) xp += XP_LONG_NOTE;
  if (hasMedia) xp += 10;
  if (usedFormatting) xp += 5;
  return xp;
}

export function checkAchievements(
  notes: Note[],
  achievements: Achievement[],
  player: Player,
): { newly: string[]; updatedAchievements: Achievement[]; updatedPlayer: Player } {
  const newly: string[] = [];
  const nextAchievs = achievements.map((a) => ({ ...a }));
  const nextPlayer = { ...player };
  const normals = notes.filter((n) => n.note_type === 'normal');

  const unlock = (aid: string) => {
    const found = nextAchievs.find((a) => a.id === aid);
    if (found && !found.unlocked) {
      found.unlocked = true;
      found.unlocked_date = today();
      newly.push(aid);
    }
  };

  if (normals.length >= 1) unlock('FIRST_NOTE');
  if (normals.length >= 10) unlock('NOTES_10');
  if (normals.length >= 100) unlock('NOTES_100');

  if (normals.some((n) => n.content.length >= 500)) unlock('WROTE_LONG');
  if (normals.some((n) => n.media && n.media.length > 0)) unlock('MEDIA_STAR');

  const usedMoods = new Set(normals.map((n) => n.mood));
  if ([':)', ':D', ':|', ':(', ';('].every((m) => usedMoods.has(m))) {
    unlock('ALL_MOODS');
  }

  const streak = calculateStreak(normals);
  nextPlayer.current_streak = streak;
  nextPlayer.longest_streak = Math.max(nextPlayer.longest_streak, streak);
  nextPlayer.total_words = normals.reduce((sum, n) => sum + (n.word_count || 0), 0);
  nextPlayer.level = getLevelIndex(nextPlayer.xp);
  if (streak >= 7) unlock('STREAK_7');
  if (streak >= 30) unlock('STREAK_30');

  const hour = new Date().getHours();
  if (hour >= 23 || hour < 5) unlock('NIGHT_OWL');

  const last7 = normals.slice(-7);
  if (last7.length === 7) {
    if (last7.every((n) => n.mood === ':)' || n.mood === ':D')) unlock('HAPPY_WEEK');
    if (last7.every((n) => n.mood === ':(' || n.mood === ';(')) unlock('CRYING_WEEK');
  }

  return { newly, updatedAchievements: nextAchievs, updatedPlayer: nextPlayer };
}

export function calcStreakBonus(streak: number): number {
  if (streak < 3) return 0;
  return XP_STREAK_BONUS * (Math.floor(streak / 7) + 1);
}
