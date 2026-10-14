/**
 * LifeOS Planner — Priority Scoring Module
 *
 * Implements the transparent, deterministic priority scoring formula
 * from SRS §5.1:
 *
 *   score = 0.35 × user_priority
 *         + 0.30 × deadline_urgency
 *         + 0.25 × goal_importance
 *         + 0.10 × deferral_factor
 *
 * All inputs normalized to 0–1.
 *   deadline_urgency = clamp(1 − days_left / 30, 0, 1)
 *   deferral_factor  = min(times_deferred / 5, 1)
 *
 * For exam goals, days_left uses the exam date, so linked tasks
 * rise in urgency as the exam approaches.
 */

import type {
  PlannerTask,
  PlannerGoal,
  ScoredTask,
  ScoreBreakdown,
} from './types';

// Scoring weights from SRS §5.1
const WEIGHT_USER_PRIORITY = 0.35;
const WEIGHT_DEADLINE_URGENCY = 0.30;
const WEIGHT_GOAL_IMPORTANCE = 0.25;
const WEIGHT_DEFERRAL_FACTOR = 0.10;

// Tuneable constants
const URGENCY_HORIZON_DAYS = 30;
const MAX_DEFERRALS_FOR_FULL_SCORE = 5;

/**
 * Clamp a value between min and max.
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Normalize user priority (1–5) to 0–1.
 * Priority 1 → 0.0, Priority 5 → 1.0
 */
export function normalizeUserPriority(priority: number): number {
  return clamp((priority - 1) / 4, 0, 1);
}

/**
 * Calculate deadline urgency (0–1).
 *
 * - Task due date takes precedence if set.
 * - Falls back to linked goal's target date (exam date).
 * - If no deadline, urgency is 0.
 *
 * Formula: clamp(1 − days_left / URGENCY_HORIZON_DAYS, 0, 1)
 * - 0 days left → urgency 1.0
 * - 30+ days left → urgency 0.0
 * - Overdue (negative days_left) → urgency 1.0
 */
export function calculateDeadlineUrgency(
  planDate: string,
  taskDueDate: string | null,
  goalTargetDate: string | null
): number {
  const deadline = taskDueDate || goalTargetDate;
  if (!deadline) return 0;

  const planMs = new Date(planDate).getTime();
  const deadlineMs = new Date(deadline).getTime();
  const daysLeft = (deadlineMs - planMs) / (1000 * 60 * 60 * 24);

  return clamp(1 - daysLeft / URGENCY_HORIZON_DAYS, 0, 1);
}

/**
 * Calculate deferral factor (0–1).
 * Tasks deferred 5+ times get full score.
 */
export function calculateDeferralFactor(deferCount: number): number {
  return clamp(deferCount / MAX_DEFERRALS_FOR_FULL_SCORE, 0, 1);
}

/**
 * Compute the full score breakdown for a task.
 */
export function computeScoreBreakdown(
  task: PlannerTask,
  goal: PlannerGoal | null,
  planDate: string
): ScoreBreakdown {
  const userPriority = normalizeUserPriority(task.priority);
  const deadlineUrgency = calculateDeadlineUrgency(
    planDate,
    task.dueDate,
    goal?.targetDate ?? null
  );
  const goalImportance = goal?.importance ?? 0;
  const deferralFactor = calculateDeferralFactor(task.deferCount);

  return {
    userPriority,
    deadlineUrgency,
    goalImportance,
    deferralFactor,
  };
}

/**
 * Calculate the final priority score from a breakdown.
 */
export function calculateScore(breakdown: ScoreBreakdown): number {
  return (
    WEIGHT_USER_PRIORITY * breakdown.userPriority +
    WEIGHT_DEADLINE_URGENCY * breakdown.deadlineUrgency +
    WEIGHT_GOAL_IMPORTANCE * breakdown.goalImportance +
    WEIGHT_DEFERRAL_FACTOR * breakdown.deferralFactor
  );
}

/**
 * Score a single task, returning a ScoredTask with score and breakdown.
 */
export function scoreTask(
  task: PlannerTask,
  goal: PlannerGoal | null,
  planDate: string
): ScoredTask {
  const scoreBreakdown = computeScoreBreakdown(task, goal, planDate);
  const score = calculateScore(scoreBreakdown);

  return {
    ...task,
    score,
    scoreBreakdown,
  };
}

/**
 * Score and sort an array of tasks by priority (highest first).
 * Fixed-time tasks are separated out (they are placed first by the scheduler).
 */
export function scoreAndSortTasks(
  tasks: PlannerTask[],
  goals: PlannerGoal[],
  planDate: string
): { fixed: ScoredTask[]; flexible: ScoredTask[] } {
  const goalMap = new Map(goals.map((g) => [g.id, g]));

  const scored = tasks
    .filter((t) => t.status === 'pending')
    .map((task) => {
      const goal = task.goalId ? goalMap.get(task.goalId) ?? null : null;
      return scoreTask(task, goal, planDate);
    });

  const fixed = scored
    .filter((t) => t.isFixed && t.fixedStart)
    .sort((a, b) => {
      // Sort fixed tasks by their start time
      if (a.fixedStart && b.fixedStart) {
        return a.fixedStart.localeCompare(b.fixedStart);
      }
      return 0;
    });

  const flexible = scored
    .filter((t) => !t.isFixed || !t.fixedStart)
    .sort((a, b) => b.score - a.score); // Highest score first

  return { fixed, flexible };
}
