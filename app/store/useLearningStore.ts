import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { NoteItem, QuizScore } from '@/lib/types';

export interface Course {
  id: string;
  title: string;
  progress: number;
  duration: number;
}

interface LearningState {
  courses: Course[];
  totalStudyTime: number;
  /** courseId -> 已掌握的知识点 id 列表 */
  mastered: Record<string, string[]>;
  notes: NoteItem[];
  quizScores: Record<string, QuizScore>;
  achievements: string[];
  /** 进入过的课程 id */
  visited: string[];

  updateProgress: (id: string, progress: number) => void;
  addStudyTime: (minutes: number) => void;
  toggleMastered: (courseId: string, pointId: string, total: number) => void;
  addNote: (courseId: string, courseTitle: string, content: string) => void;
  removeNote: (id: string) => void;
  saveQuizScore: (courseId: string, correct: number, total: number) => void;
  unlockAchievement: (id: string) => void;
  visitCourse: (id: string) => void;
}

const initialCourses: Course[] = [
  { id: '1', title: '导数的应用', progress: 35, duration: 120 },
  { id: '2', title: '不定积分入门', progress: 12, duration: 90 },
  { id: '3', title: '机器学习基础', progress: 0, duration: 180 },
  { id: '4', title: '线性代数：矩阵与特征值', progress: 0, duration: 150 },
  { id: '5', title: '概率统计入门', progress: 0, duration: 120 },
];

export const useLearningStore = create<LearningState>()(
  persist(
    (set) => ({
      courses: initialCourses,
      totalStudyTime: 0,
      mastered: {},
      notes: [],
      quizScores: {},
      achievements: [],
      visited: [],

      updateProgress: (id, progress) =>
        set((state) => ({
          courses: state.courses.map((c) =>
            c.id === id ? { ...c, progress: Math.max(0, Math.min(100, Math.round(progress))) } : c
          ),
        })),

      addStudyTime: (minutes) =>
        set((state) => ({ totalStudyTime: state.totalStudyTime + minutes })),

      // 标记 / 取消某个知识点，并把进度同步为“已掌握比例”
      toggleMastered: (courseId, pointId, total) =>
        set((state) => {
          const list = state.mastered[courseId] ?? [];
          const next = list.includes(pointId) ? list.filter((p) => p !== pointId) : [...list, pointId];
          const percent = total > 0 ? Math.round((next.length / total) * 100) : 0;
          return {
            mastered: { ...state.mastered, [courseId]: next },
            courses: state.courses.map((c) =>
              // 进度只增不减：取「已掌握比例」与「学习会话累计进度」的较大值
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
