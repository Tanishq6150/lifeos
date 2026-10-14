/**
 * LifeOS Planner — Main Entry Point
 *
 * Re-exports everything from the planner module.
 * Import from '@/lib/planner' for all planner functionality.
 */

export type {
  PlannerTask,
  PlannerGoal,
  PlannerConfig,
  ScoredTask,
  ScoreBreakdown,
  PlannedItem,
  DailyPlanResult,
  GoalCapStatus,
  TimeSlot,
  DeferralSuggestion,
} from './types';

export {
  clamp,
  normalizeUserPriority,
  calculateDeadlineUrgency,
  calculateDeferralFactor,
  computeScoreBreakdown,
  calculateScore,
  scoreTask,
  scoreAndSortTasks,
} from './scoring';

export {
  timeToMinutes,
  minutesToTime,
  calculateBuffer,
  calculateAvailableMinutes,
  hasOverlap,
  findNextFreeSlot,
  generateDailyPlan,
  regeneratePlan,
  getDeferralSuggestions,
} from './scheduler';
