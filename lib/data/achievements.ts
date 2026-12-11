import type { Achievement } from '../types';

// 成就体系：解锁条件在对应页面触发
export const achievements: Achievement[] = [
  { id: 'first-step', name: '初次启程', desc: '掌握第一个知识点', icon: 'rocket', requirement: '掌握 1 个知识点' },
  { id: 'note-keeper', name: '笔记达人', desc: '写下 3 条学习笔记', icon: 'book', requirement: '记录 3 条笔记' },
  { id: 'quiz-master', name: '测验满分', desc: '随堂测验全部答对', icon: 'trophy', requirement: '测验满分 1 次' },
  { id: 'course-finisher', name: '课程通关', desc: '把一门课学到 100%', icon: 'crown', requirement: '完成 1 门课程' },
  { id: 'streak-20', name: '坚持打卡', desc: '连续学习 20 天', icon: 'fire', requirement: '打卡 20 天' },
  { id: 'points-hunter', name: '积分猎人', desc: '累计获得 1500 积分', icon: 'bolt', requirement: '积分达到 1500' },
  { id: 'explorer', name: '全科探索', desc: '进入过 3 门不同课程', icon: 'star', requirement: '学习 3 门课程' },
  { id: 'night-owl', name: '深夜自习', desc: '在 22 点后学习', icon: 'star', requirement: '22:00 后完成一次学习' },
];

export const achievementMap: Record<string, Achievement> = achievements.reduce(
  (acc, a) => ({ ...acc, [a.id]: a }),
  {} as Record<string, Achievement>
);
