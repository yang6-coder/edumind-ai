import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Course {
  id: string;
  title: string;
  progress: number;
  duration: number;
}

interface LearningState {
  courses: Course[];
  totalStudyTime: number;
  updateProgress: (id: string, progress: number) => void;
  addStudyTime: (minutes: number) => void;
}

export const useLearningStore = create<LearningState>()(
  persist(
    (set) => ({
      courses: [
        { id: '1', title: '导数的应用', progress: 35, duration: 120 },
        { id: '2', title: '不定积分入门', progress: 12, duration: 90 },
        { id: '3', title: '机器学习基础', progress: 0, duration: 180 },
      ],
      totalStudyTime: 0,
      // 直接设置为目标进度（0-100），由调用方决定进度值
      updateProgress: (id, progress) =>
        set((state) => ({
          courses: state.courses.map((c) =>
            c.id === id
              ? { ...c, progress: Math.max(0, Math.min(100, Math.round(progress))) }
              : c
          ),
        })),
      addStudyTime: (minutes) =>
        set((state) => ({ totalStudyTime: state.totalStudyTime + minutes })),
    }),
    { name: 'edumind-storage-v2' }
  )
);
