/**
 * LifeOS Planner — Scheduler Module
 *
 * Implements the deterministic daily scheduling algorithm from SRS §5:
 *
 * 1. Collect pending tasks (due today, overdue, under active goals)
 * 2. Place fixed commitments first as immovable blocks
 * 3. Score remaining tasks with the priority formula
 * 4. Fill free blocks in score order, respecting duration and per-goal daily caps
 * 5. Reserve configurable buffer (15-20% of available time)
 * 6. If work > capacity → overload warning + suggest deferrals
 * 7. Never mark tasks complete automatically
 * 8. Pinned tasks stay in place during regeneration
 */

import type {
  PlannerTask,
  PlannerGoal,
  PlannerConfig,
  ScoredTask,
  PlannedItem,
  DailyPlanResult,
  GoalCapStatus,
  TimeSlot,
} from './types';
import { scoreAndSortTasks, scoreTask } from './scoring';

/**
 * Parse "HH:mm" string to minutes since midnight.
 */
export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

/**
 * Convert minutes since midnight to "HH:mm" string.
 */
export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

/**
 * Calculate buffer minutes from config.
 */
export function calculateBuffer(config: PlannerConfig): number {
  return Math.round(
    config.dailyCapacityMinutes * (config.bufferPercent / 100)
  );
}

/**
 * Calculate effective available minutes (capacity minus buffer).
 */
export function calculateAvailableMinutes(config: PlannerConfig): number {
  const buffer = calculateBuffer(config);
  return config.dailyCapacityMinutes - buffer;
}

/**
 * Check if a time slot overlaps with any existing slots.
 */
export function hasOverlap(
  slot: TimeSlot,
  existingSlots: TimeSlot[]
): boolean {
  const slotStart = timeToMinutes(slot.start);
  const slotEnd = timeToMinutes(slot.end);

  return existingSlots.some((existing) => {
    const existStart = timeToMinutes(existing.start);
    const existEnd = timeToMinutes(existing.end);
    return slotStart < existEnd && slotEnd > existStart;
  });
}

/**
 * Find the next available time slot that can fit a task of given duration.
 * Respects waking hours and avoids existing occupied slots.
 */
export function findNextFreeSlot(
  durationMinutes: number,
  occupiedSlots: TimeSlot[],
  config: PlannerConfig,
  afterTime?: string
): TimeSlot | null {
  const wakeStart = timeToMinutes(config.wakeStart);
  const wakeEnd = timeToMinutes(config.wakeEnd);
  const startFrom = afterTime
    ? Math.max(timeToMinutes(afterTime), wakeStart)
    : wakeStart;

  // Sort occupied slots by start time
  const sorted = [...occupiedSlots].sort(
    (a, b) => timeToMinutes(a.start) - timeToMinutes(b.start)
  );

  // Try to fit in gaps between occupied slots
  let cursor = startFrom;

  for (const slot of sorted) {
    const slotStart = timeToMinutes(slot.start);
    const slotEnd = timeToMinutes(slot.end);

    // Skip slots that end before our cursor
    if (slotEnd <= cursor) continue;

    // Check if there's a gap before this slot
    if (slotStart > cursor) {
      const gapSize = slotStart - cursor;
      if (gapSize >= durationMinutes) {
        const candidateEnd = cursor + durationMinutes;
        if (candidateEnd <= wakeEnd) {
          return {
            start: minutesToTime(cursor),
            end: minutesToTime(candidateEnd),
          };
        }
      }
    }

    // Move cursor past this slot
    cursor = Math.max(cursor, slotEnd);
  }

  // Try after all occupied slots
  if (cursor + durationMinutes <= wakeEnd) {
    return {
      start: minutesToTime(cursor),
      end: minutesToTime(cursor + durationMinutes),
    };
  }

  return null; // No available slot found
}

/**
 * Check if adding minutes for a goal would exceed its daily cap.
 */
function wouldExceedGoalCap(
  goalId: string | null,
  additionalMinutes: number,
  goalMinutesUsed: Record<string, number>,
  goals: PlannerGoal[]
): boolean {
  if (!goalId) return false;

  const goal = goals.find((g) => g.id === goalId);
  if (!goal || goal.dailyCapMinutes === null) return false;

  const currentUsed = goalMinutesUsed[goalId] ?? 0;
  return currentUsed + additionalMinutes > goal.dailyCapMinutes;
}

/**
 * Generate the daily plan.
 *
 * This is the main entry point for the deterministic planner.
 * It follows the algorithm specified in SRS §5.
 */
export function generateDailyPlan(
  tasks: PlannerTask[],
  goals: PlannerGoal[],
  config: PlannerConfig,
  pinnedItems?: Map<string, TimeSlot>
): DailyPlanResult {
  const bufferMinutes = calculateBuffer(config);
  const availableMinutes = calculateAvailableMinutes(config);

  // Step 1: Score and sort tasks
  const { fixed, flexible } = scoreAndSortTasks(tasks, goals, config.planDate);

  const occupiedSlots: TimeSlot[] = [];
  const scheduledItems: PlannedItem[] = [];
  const deferredItems: PlannedItem[] = [];
  const goalMinutesUsed: Record<string, number> = {};
  let plannedMinutes = 0;
  let orderIndex = 0;

  // Helper: track goal minutes
  const trackGoalMinutes = (goalId: string | null, minutes: number) => {
    if (goalId) {
      goalMinutesUsed[goalId] = (goalMinutesUsed[goalId] ?? 0) + minutes;
    }
  };

  // Step 2: Place pinned items first (user-locked positions)
  if (pinnedItems) {
    for (const [taskId, slot] of pinnedItems) {
      const task = [...fixed, ...flexible].find((t) => t.id === taskId);
      if (!task) continue;

      occupiedSlots.push(slot);
      trackGoalMinutes(task.goalId, task.durationMinutes);
      plannedMinutes += task.durationMinutes;

      scheduledItems.push({
        taskId: task.id,
        task,
        timeSlot: slot,
        orderIndex: orderIndex++,
        pinned: true,
        score: task.score,
        scoreBreakdown: task.scoreBreakdown,
      });
    }
  }

  // Step 3: Place fixed-time commitments
  for (const task of fixed) {
    // Skip if already pinned
    if (pinnedItems?.has(task.id)) continue;

    if (!task.fixedStart) continue;

    const slot: TimeSlot = {
      start: task.fixedStart,
      end: minutesToTime(
        timeToMinutes(task.fixedStart) + task.durationMinutes
      ),
    };

    // Fixed tasks always get placed even if they overlap
    // (they are immovable commitments)
    occupiedSlots.push(slot);
    trackGoalMinutes(task.goalId, task.durationMinutes);
    plannedMinutes += task.durationMinutes;

    scheduledItems.push({
      taskId: task.id,
      task,
      timeSlot: slot,
      orderIndex: orderIndex++,
      pinned: false,
      score: task.score,
      scoreBreakdown: task.scoreBreakdown,
    });
  }

  // Step 4: Fill free blocks with flexible tasks in score order
  for (const task of flexible) {
    // Skip if already pinned
    if (pinnedItems?.has(task.id)) continue;

    // Check per-goal daily cap (SRS §5.2)
    // A pinned task can exceed its cap; the planner never overrides a pin
    if (
      wouldExceedGoalCap(
        task.goalId,
        task.durationMinutes,
        goalMinutesUsed,
        goals
      )
    ) {
      // Defer: goal cap reached
      deferredItems.push({
        taskId: task.id,
        task,
        timeSlot: null,
        orderIndex: -1,
        pinned: false,
        score: task.score,
        scoreBreakdown: task.scoreBreakdown,
      });
      continue;
    }

    // Check if adding this task would exceed available time
    if (plannedMinutes + task.durationMinutes > availableMinutes) {
      // Defer: would exceed capacity
      deferredItems.push({
        taskId: task.id,
        task,
        timeSlot: null,
        orderIndex: -1,
        pinned: false,
        score: task.score,
        scoreBreakdown: task.scoreBreakdown,
      });
      continue;
    }

    // Find a free time slot
    const slot = findNextFreeSlot(
      task.durationMinutes,
      occupiedSlots,
      config
    );

    if (slot) {
      occupiedSlots.push(slot);
      trackGoalMinutes(task.goalId, task.durationMinutes);
      plannedMinutes += task.durationMinutes;

      scheduledItems.push({
        taskId: task.id,
        task,
        timeSlot: slot,
        orderIndex: orderIndex++,
        pinned: false,
        score: task.score,
        scoreBreakdown: task.scoreBreakdown,
      });
    } else {
      // No slot available
      deferredItems.push({
        taskId: task.id,
        task,
        timeSlot: null,
        orderIndex: -1,
        pinned: false,
        score: task.score,
        scoreBreakdown: task.scoreBreakdown,
      });
    }
  }

  // Sort scheduled items by time
  scheduledItems.sort((a, b) => {
    if (!a.timeSlot || !b.timeSlot) return 0;
    return timeToMinutes(a.timeSlot.start) - timeToMinutes(b.timeSlot.start);
  });

  // Re-assign order indexes after sorting
  scheduledItems.forEach((item, idx) => {
    item.orderIndex = idx;
  });

  // Build goal cap status
  const goalCapStatus: GoalCapStatus[] = goals
    .filter((g) => g.dailyCapMinutes !== null)
    .map((g) => ({
      goalId: g.id,
      goalTitle: g.title,
      capMinutes: g.dailyCapMinutes!,
      usedMinutes: goalMinutesUsed[g.id] ?? 0,
      capReached:
        (goalMinutesUsed[g.id] ?? 0) >= (g.dailyCapMinutes ?? Infinity),
    }));

  // Calculate overload
  const totalDemand = tasks
    .filter((t) => t.status === 'pending')
    .reduce((sum, t) => sum + t.durationMinutes, 0);
  const isOverloaded = totalDemand > availableMinutes;
  const overloadMinutes = Math.max(0, totalDemand - availableMinutes);

  return {
    planDate: config.planDate,
    availableMinutes,
    bufferMinutes,
    plannedMinutes,
    isOverloaded,
    overloadMinutes,
    scheduledItems,
    deferredItems,
    goalMinutesUsed,
    goalCapStatus,
  };
}

/**
 * Regenerate a plan while preserving pinned and completed items.
 *
 * Per SRS: "Let you pin tasks, reorder, edit durations, and regenerate
 * the rest of the day without losing completed work."
 */
export function regeneratePlan(
  tasks: PlannerTask[],
  goals: PlannerGoal[],
  config: PlannerConfig,
  currentPlan: DailyPlanResult
): DailyPlanResult {
  // Collect pinned items from current plan
  const pinnedItems = new Map<string, TimeSlot>();
  for (const item of currentPlan.scheduledItems) {
    if (item.pinned && item.timeSlot) {
      pinnedItems.set(item.taskId, item.timeSlot);
    }
  }

  // Filter out completed/skipped tasks
  const pendingTasks = tasks.filter((t) => t.status === 'pending');

  return generateDailyPlan(pendingTasks, goals, config, pinnedItems);
}

/**
 * Get deferral suggestions for an overloaded plan.
 *
 * Per SRS: "suggest deferring the lowest-scoring tasks"
 * Returns tasks from the end of the scheduled list (lowest priority)
 * that could be removed to bring the plan within capacity.
 */
export function getDeferralSuggestions(
  plan: DailyPlanResult,
  targetMinutes?: number
): PlannedItem[] {
  if (!plan.isOverloaded && !targetMinutes) return [];

  const minutesToFree = targetMinutes ?? plan.overloadMinutes;
  let freed = 0;

  // Sort unpinned scheduled items by score (lowest first = best to defer)
  const candidates = plan.scheduledItems
    .filter((item) => !item.pinned)
    .sort((a, b) => a.score - b.score);

  const suggestions: PlannedItem[] = [];

  for (const item of candidates) {
    if (freed >= minutesToFree) break;
    suggestions.push(item);
    freed += item.task.durationMinutes;
  }

  return suggestions;
}
