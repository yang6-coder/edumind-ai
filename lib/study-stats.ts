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

export interface DayPoint {
  label: string;
  date: string;
  minutes: number;
  hours: number;
}

const WEEK_LABELS = ['日', '一', '二', '三', '四', '五', '六'];

export function dayKeyOf(date = new Date()): string {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** 取最近 n 天的真实学习记录（没有记录的天为 0），用于趋势图 */
export function recentDays(log: Record<string, { minutes: number }>, n = 7): DayPoint[] {
  const out: DayPoint[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = dayKeyOf(d);
    const minutes = log?.[key]?.minutes ?? 0;
    out.push({
      label: WEEK_LABELS[d.getDay()],
      date: key,
      minutes,
      hours: Math.round((minutes / 60) * 10) / 10,
    });
  }
  return out;
}

export function sumMinutes(log: Record<string, { minutes: number }>): number {
  return Object.values(log ?? {}).reduce((sum, d) => sum + (d?.minutes ?? 0), 0);
}

/** 分钟数友好显示：不足 1 小时显示分钟，避免出现“0.0 小时” */
export function formatDuration(minutes: number): string {
  const m = Math.max(0, Math.round(minutes));
  if (m < 60) return `${m} 分钟`;
  return `${(m / 60).toFixed(1)} 小时`;
}
