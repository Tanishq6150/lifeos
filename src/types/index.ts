export type GoalCategory = 'daily' | 'exam' | 'placement' | 'project' | 'life';
export type GoalStatus = 'active' | 'completed' | 'archived';
export type TaskStatus = 'pending' | 'completed' | 'skipped';

export interface Profile {
  id: string;
  displayName: string;
  timezone: string;
  wakeStart: string; // HH:mm
  wakeEnd: string;
  dailyCapacityMinutes: number;
  bufferPercent: number;
}

export interface Goal {
  id: string;
  userId: string;
  parentGoalId: string | null;
  title: string;
  category: GoalCategory;
  description: string;
  priority: number; // 1-5
  importance: number; // 0-1
  targetDate: string | null; // ISO date
  status: GoalStatus;
  dailyCapMinutes: number | null;
  targetValue: number | null;
  currentValue: number;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  userId: string;
  goalId: string | null;
  title: string;
  dueDate: string | null; // ISO date
  durationMinutes: number;
  priority: number; // 1-5
  status: TaskStatus;
  isFixed: boolean;
  fixedStart: string | null; // HH:mm
  deferCount: number;
  orderIndex: number;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Habit {
  id: string;
  userId: string;
  title: string;
  scheduleDays: number[]; // 0=Sun..6=Sat
  targetPerWeek: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HabitLog {
  id: string;
  habitId: string;
  localDate: string;
  completedAt: string;
  note: string;
}

export interface DailyPlan {
  id: string;
  userId: string;
  localDate: string;
  availableMinutes: number;
  bufferMinutes: number;
  generatedAt: string;
}

export interface PlanItem {
  id: string;
  planId: string;
  taskId: string;
  startAt: string | null;
  endAt: string | null;
  orderIndex: number;
  pinned: boolean;
}

export interface DailyReview {
  id: string;
  userId: string;
  localDate: string;
  wins: string;
  blockers: string;
  energy: number | null; // 1-5
  tomorrowAdjustment: string;
  createdAt: string;
}

export interface MockTest {
  id: string;
  userId: string;
  goalId: string;
  takenOn: string;
  name: string;
  section: string;
  score: number;
  maxScore: number;
  minutesTaken: number | null;
  weakTopics: string;
  createdAt: string;
}
