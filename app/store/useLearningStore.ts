import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { NoteItem, QuizScore } from '@/lib/types';

export interface Course {
  id: string;
  title: string;
  progress: number;
  duration: number;
}

/** 每天的学习量：累计值，不随刷新清零 */
export interface DayLog {
  minutes: number;
  points: number;
  sessions: number;
}

interface LearningState {
  courses: Course[];
  /** 累计学习分钟数（只增不减） */
  totalStudyTime: number;
  /** 'YYYY-MM-DD' -> 当日学习量 */
  dailyLog: Record<string, DayLog>;
  /** courseId -> 已掌握的知识点 id 列表 */
  mastered: Record<string, string[]>;
  notes: NoteItem[];
  quizScores: Record<string, QuizScore>;
  achievements: string[];
  /** 进入过的课程 id */
  visited: string[];

  updateProgress: (id: string, progress: number) => void;
  /** 记录一次学习：累计学时 + 当日记录 + 推进进度（只增不减） */
  recordSession: (courseId: string, minutes: number, points?: number, progressDelta?: number) => void;
  addStudyTime: (minutes: number) => void;
  toggleMastered: (courseId: string, pointId: string, total: number) => void;
  addNote: (courseId: string, courseTitle: string, content: string) => void;
  removeNote: (id: string) => void;
  saveQuizScore: (courseId: string, correct: number, total: number) => void;
  unlockAchievement: (id: string) => void;
  visitCourse: (id: string) => void;
}

const initialCourses: Course[] = [
  { id: '1', title: '导数的应用', progress: 0, duration: 120 },
  { id: '2', title: '不定积分入门', progress: 0, duration: 90 },
  { id: '3', title: '机器学习基础', progress: 0, duration: 180 },
  { id: '4', title: '线性代数：矩阵与特征值', progress: 0, duration: 150 },
  { id: '5', title: '概率统计入门', progress: 0, duration: 120 },
];

export function dayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const d = date.getDate().toString().padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const useLearningStore = create<LearningState>()(
  persist(
    (set) => ({
      courses: initialCourses,
      totalStudyTime: 0,
      dailyLog: {},
      mastered: {},
      notes: [],
      quizScores: {},
      achievements: [],
      visited: [],

      // 进度只增不减，保证累计过程不会被清零
      updateProgress: (id, progress) =>
        set((state) => ({
          courses: state.courses.map((c) =>
            c.id === id ? { ...c, progress: Math.max(c.progress, Math.min(100, Math.round(progress))) } : c
          ),
        })),

      recordSession: (courseId, minutes, points = 10, progressDelta = 10) =>
        set((state) => {
          const key = dayKey();
          const prevDay = state.dailyLog[key] ?? { minutes: 0, points: 0, sessions: 0 };
          return {
            totalStudyTime: state.totalStudyTime + minutes,
            dailyLog: {
              ...state.dailyLog,
              [key]: {
                minutes: prevDay.minutes + minutes,
                points: prevDay.points + points,
                sessions: prevDay.sessions + 1,
              },
            },
            courses: state.courses.map((c) =>
              c.id === courseId ? { ...c, progress: Math.min(100, c.progress + progressDelta) } : c
            ),
          };
        }),

      addStudyTime: (minutes) => set((state) => ({ totalStudyTime: state.totalStudyTime + minutes })),

      // 标记 / 取消某个知识点；进度取「已掌握比例」与「已有进度」的较大值
      toggleMastered: (courseId, pointId, total) =>
        set((state) => {
          const list = state.mastered[courseId] ?? [];
          const next = list.includes(pointId) ? list.filter((p) => p !== pointId) : [...list, pointId];
          const percent = total > 0 ? Math.round((next.length / total) * 100) : 0;
          return {
            mastered: { ...state.mastered, [courseId]: next },
            courses: state.courses.map((c) =>
              c.id === courseId ? { ...c, progress: Math.max(c.progress, percent) } : c
            ),
          };
        }),

      addNote: (courseId, courseTitle, content) =>
        set((state) => ({
          notes: [
            {
              id: `note-${Date.now()}`,
              courseId,
              courseTitle,
              content,
              createdAt: Date.now(),
            },
            ...state.notes,
          ],
        })),

      removeNote: (id) => set((state) => ({ notes: state.notes.filter((n) => n.id !== id) })),

      saveQuizScore: (courseId, correct, total) =>
        set((state) => ({
          quizScores: { ...state.quizScores, [courseId]: { correct, total, at: Date.now() } },
        })),

      unlockAchievement: (id) =>
        set((state) =>
          state.achievements.includes(id) ? state : { achievements: [...state.achievements, id] }
        ),

      visitCourse: (id) =>
        set((state) => (state.visited.includes(id) ? state : { visited: [...state.visited, id] })),
    }),
    { name: 'edumind-storage-v2' }
  )
);
