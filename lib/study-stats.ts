import type { UserStats } from './types';

// 学习统计保存在 localStorage，与学习中心、课程页、测验页共用
const STATS_KEY = 'user_stats';
const ACTIVITY_KEY = 'recent_activities';

export const defaultStats: UserStats = {
  studyDays: 16,
  totalHours: 7.2,
  completedCourses: 8,
  points: 1250,
};

export function loadStats(): UserStats {
  if (typeof window === 'undefined') return defaultStats;
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return { ...defaultStats };
    return { ...defaultStats, ...(JSON.parse(raw) as Partial<UserStats>) };
  } catch {
    return { ...defaultStats };
  }
}

export function saveStats(stats: UserStats) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    /* 忽略隐私模式下的写入失败 */
  }
}

/** 完成一次学习：打卡天数 +1、积分 +10、学时 +minutes/60 */
export function recordStudy(minutes: number, extraPoints = 10): UserStats {
  const prev = loadStats();
  const next: UserStats = {
    ...prev,
    studyDays: prev.studyDays + 1,
    points: prev.points + extraPoints,
    totalHours: Number((prev.totalHours + minutes / 60).toFixed(1)),
  };
  saveStats(next);
  return next;
}

export function loadActivities(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(ACTIVITY_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function pushActivity(record: string): string[] {
  const list = [record, ...loadActivities()].slice(0, 12);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(ACTIVITY_KEY, JSON.stringify(list));
    } catch {
      /* ignore */
    }
  }
  return list;
}

export function timeStamp(date = new Date()): string {
  return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
}

export function formatDate(ts: number): string {
  const d = new Date(ts);
  return `${d.getMonth() + 1}月${d.getDate()}日 ${timeStamp(d)}`;
}
