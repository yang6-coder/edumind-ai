// 全局共享类型定义
export type CourseLevel = '简单' | '中等' | '困难';

export interface KnowledgePoint {
  id: string;
  title: string;
  summary: string;
  formula?: string;
  tips?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explain: string;
}

export interface CourseMeta {
  id: string;
  title: string;
  slogan: string;
  desc: string;
  level: CourseLevel;
  duration: number; // 分钟
  tags: string[];
  intro: string;
  objectives: string[];
  points: KnowledgePoint[];
  quiz: QuizQuestion[];
}

export interface NoteItem {
  id: string;
  courseId: string;
  courseTitle: string;
  content: string;
  createdAt: number;
}

export interface Achievement {
  id: string;
  name: string;
  desc: string;
  icon: 'rocket' | 'fire' | 'trophy' | 'book' | 'star' | 'bolt' | 'crown';
  requirement: string;
}

export interface UserStats {
  studyDays: number;
  totalHours: number;
  completedCourses: number;
  points: number;
}

export interface QuizScore {
  correct: number;
  total: number;
  at: number;
}
