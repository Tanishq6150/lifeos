/**
 * LifeOS Planner — Type Definitions
 *
 * Pure types for the deterministic daily planner.
 * No React, no Supabase — just data shapes.
 */

/** A task that the planner can schedule */
export interface PlannerTask {
  id: string;
  title: string;
  goalId: string | null;
  durationMinutes: number;
  /** User-set priority 1 (lowest) to 5 (highest) */
  priority: number;
  /** ISO date string or null */
  dueDate: string | null;
  /** Whether this is a fixed-time commitment */
  isFixed: boolean;
  /** HH:mm format for fixed-start tasks */
  fixedStart: string | null;
  /** Number of times this task has been deferred */
  deferCount: number;
  /** Current status */
  status: 'pending' | 'completed' | 'skipped';
  /** Optional notes */
  notes: string;
}

/** Goal context needed for scoring */
export interface PlannerGoal {
  id: string;
  title: string;
  category: string;
  /** 0–1 importance weight */
  importance: number;
  /** ISO date string or null (exam date for exam goals) */
  targetDate: string | null;
  /** Optional max minutes per day for this goal */
  dailyCapMinutes: number | null;
  status: 'active' | 'completed' | 'archived';
}

/** User preferences for planning */
export interface PlannerConfig {
  /** HH:mm format */
  wakeStart: string;
  /** HH:mm format */
  wakeEnd: string;
  /** Total available minutes for the day */
  dailyCapacityMinutes: number;
  /** Buffer percentage (0–100) */
  bufferPercent: number;
  /** The date being planned (ISO date string YYYY-MM-DD) */
  planDate: string;
}

/** A scheduled time slot in the plan */
export interface TimeSlot {
  /** HH:mm start */
  start: string;
  /** HH:mm end */
  end: string;
}

/** A task with its computed priority score */
export interface ScoredTask extends PlannerTask {
  /** Computed priority score 0–1 */
  score: number;
  /** Breakdown of score components for transparency */
  scoreBreakdown: ScoreBreakdown;
}

/** Transparent breakdown of how a task was scored */
export interface ScoreBreakdown {
  /** Normalized user priority component (0–1) */
  userPriority: number;
  /** Normalized deadline urgency component (0–1) */
  deadlineUrgency: number;
  /** Normalized goal importance component (0–1) */
  goalImportance: number;
  /** Normalized deferral factor component (0–1) */
  deferralFactor: number;
}

/** A task placed into the daily plan */
export interface PlannedItem {
  taskId: string;
  task: PlannerTask;
  /** Assigned time slot (null if in unscheduled pool) */
  timeSlot: TimeSlot | null;
  /** Order in the plan */
  orderIndex: number;
  /** Whether user has pinned this item */
  pinned: boolean;
  /** The computed score */
  score: number;
  scoreBreakdown: ScoreBreakdown;
}

/** The complete output of the planner */
export interface DailyPlanResult {
  /** The date this plan is for */
  planDate: string;
  /** Total available minutes (after buffer) */
  availableMinutes: number;
  /** Buffer minutes reserved */
  bufferMinutes: number;
  /** Total planned minutes (sum of scheduled task durations) */
  plannedMinutes: number;
  /** Whether the plan is overloaded */
  isOverloaded: boolean;
  /** Minutes over capacity (0 if not overloaded) */
  overloadMinutes: number;
  /** Items scheduled with time slots */
  scheduledItems: PlannedItem[];
  /** Items that couldn't fit — suggested for deferral */
  deferredItems: PlannedItem[];
  /** Per-goal minutes allocated (for cap tracking) */
  goalMinutesUsed: Record<string, number>;
  /** Per-goal cap status */
  goalCapStatus: GoalCapStatus[];
}

/** Status of a goal's daily time cap */
export interface GoalCapStatus {
  goalId: string;
  goalTitle: string;
  capMinutes: number;
  usedMinutes: number;
  /** Whether the cap was hit during scheduling */
  capReached: boolean;
}

/** Overload resolution suggestion */
export interface DeferralSuggestion {
  taskId: string;
  taskTitle: string;
  durationMinutes: number;
  score: number;
  reason: string;
}
