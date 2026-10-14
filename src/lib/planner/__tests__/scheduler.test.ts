/**
 * Unit tests for the planner scheduler module.
 *
 * Tests cover SRS §5 algorithm:
 * - Fixed commitments placed first
 * - Buffer time reservation
 * - Per-goal daily caps (§5.2)
 * - Overload detection and deferral suggestions
 * - Pinned item preservation during regeneration
 * - Time slot allocation and gap-filling
 */

import { describe, it, expect } from 'vitest';
import {
  timeToMinutes,
  minutesToTime,
  calculateBuffer,
  calculateAvailableMinutes,
  hasOverlap,
  findNextFreeSlot,
  generateDailyPlan,
  regeneratePlan,
  getDeferralSuggestions,
} from '../scheduler';
import type { PlannerTask, PlannerGoal, PlannerConfig, TimeSlot } from '../types';

// ── Helper factories ───────────────────────────────────────────

function makeConfig(overrides?: Partial<PlannerConfig>): PlannerConfig {
  return {
    wakeStart: '07:00',
    wakeEnd: '23:00',
    dailyCapacityMinutes: 480, // 8 hours
    bufferPercent: 20,
    planDate: '2026-10-14',
    ...overrides,
  };
}

function makeTask(overrides?: Partial<PlannerTask>): PlannerTask {
  return {
    id: 'task-1',
    title: 'Test Task',
    goalId: null,
    durationMinutes: 60,
    priority: 3,
    dueDate: '2026-10-14',
    isFixed: false,
    fixedStart: null,
    deferCount: 0,
    status: 'pending',
    notes: '',
    ...overrides,
  };
}

function makeGoal(overrides?: Partial<PlannerGoal>): PlannerGoal {
  return {
    id: 'goal-1',
    title: 'Test Goal',
    category: 'exam',
    importance: 0.8,
    targetDate: '2027-02-15',
    dailyCapMinutes: null,
    status: 'active',
    ...overrides,
  };
}

// ── Time utilities ─────────────────────────────────────────────

describe('timeToMinutes', () => {
  it('converts 00:00 to 0', () => {
    expect(timeToMinutes('00:00')).toBe(0);
  });

  it('converts 07:00 to 420', () => {
    expect(timeToMinutes('07:00')).toBe(420);
  });

  it('converts 23:00 to 1380', () => {
    expect(timeToMinutes('23:00')).toBe(1380);
  });

  it('converts 09:30 to 570', () => {
    expect(timeToMinutes('09:30')).toBe(570);
  });
});

describe('minutesToTime', () => {
  it('converts 0 to 00:00', () => {
    expect(minutesToTime(0)).toBe('00:00');
  });

  it('converts 420 to 07:00', () => {
    expect(minutesToTime(420)).toBe('07:00');
  });

  it('converts 570 to 09:30', () => {
    expect(minutesToTime(570)).toBe('09:30');
  });

  it('roundtrips correctly', () => {
    expect(minutesToTime(timeToMinutes('14:45'))).toBe('14:45');
  });
});

// ── Buffer calculations ───────────────────────────────────────

describe('calculateBuffer', () => {
  it('calculates 20% of 480 minutes = 96', () => {
    expect(calculateBuffer(makeConfig())).toBe(96);
  });

  it('calculates 0% buffer = 0', () => {
    expect(calculateBuffer(makeConfig({ bufferPercent: 0 }))).toBe(0);
  });

  it('calculates 50% buffer', () => {
    expect(calculateBuffer(makeConfig({ bufferPercent: 50 }))).toBe(240);
  });
});

describe('calculateAvailableMinutes', () => {
  it('returns capacity minus buffer', () => {
    // 480 - 96 = 384
    expect(calculateAvailableMinutes(makeConfig())).toBe(384);
  });

  it('returns full capacity with 0% buffer', () => {
    expect(
      calculateAvailableMinutes(makeConfig({ bufferPercent: 0 }))
    ).toBe(480);
  });
});

// ── Overlap detection ─────────────────────────────────────────

describe('hasOverlap', () => {
  it('detects overlapping slots', () => {
    const slot: TimeSlot = { start: '09:00', end: '10:00' };
    const existing: TimeSlot[] = [{ start: '09:30', end: '10:30' }];
    expect(hasOverlap(slot, existing)).toBe(true);
  });

  it('allows adjacent non-overlapping slots', () => {
    const slot: TimeSlot = { start: '10:00', end: '11:00' };
    const existing: TimeSlot[] = [{ start: '09:00', end: '10:00' }];
    expect(hasOverlap(slot, existing)).toBe(false);
  });

  it('detects contained slots', () => {
    const slot: TimeSlot = { start: '09:15', end: '09:45' };
    const existing: TimeSlot[] = [{ start: '09:00', end: '10:00' }];
    expect(hasOverlap(slot, existing)).toBe(true);
  });

  it('returns false for empty existing slots', () => {
    const slot: TimeSlot = { start: '09:00', end: '10:00' };
    expect(hasOverlap(slot, [])).toBe(false);
  });
});

// ── Free slot finding ─────────────────────────────────────────

describe('findNextFreeSlot', () => {
  const config = makeConfig();

  it('returns first slot at wake start when no occupied slots', () => {
    const slot = findNextFreeSlot(60, [], config);
    expect(slot).toEqual({ start: '07:00', end: '08:00' });
  });

  it('finds gap between occupied slots', () => {
    const occupied: TimeSlot[] = [
      { start: '07:00', end: '08:00' },
      { start: '09:00', end: '10:00' },
    ];
    const slot = findNextFreeSlot(60, occupied, config);
    expect(slot).toEqual({ start: '08:00', end: '09:00' });
  });

  it('places after last occupied slot when gap is too small', () => {
    const occupied: TimeSlot[] = [
      { start: '07:00', end: '08:00' },
      { start: '08:30', end: '10:00' }, // Only 30min gap
    ];
    const slot = findNextFreeSlot(60, occupied, config);
    expect(slot).toEqual({ start: '10:00', end: '11:00' });
  });

  it('returns null when no slot fits before wake end', () => {
    const occupied: TimeSlot[] = [{ start: '07:00', end: '22:30' }];
    const slot = findNextFreeSlot(60, occupied, config);
    expect(slot).toBeNull();
  });

  it('respects afterTime parameter', () => {
    const slot = findNextFreeSlot(60, [], config, '10:00');
    expect(slot).toEqual({ start: '10:00', end: '11:00' });
  });

  it('handles multiple gaps and picks the first available', () => {
    const occupied: TimeSlot[] = [
      { start: '07:00', end: '07:30' },  // 30min gap (too small for 45min)
      { start: '08:00', end: '09:00' },  // 60min gap at 09:00
    ];
    const slot = findNextFreeSlot(45, occupied, config);
    // First gap 07:30-08:00 is 30min, too small. After 09:00 there's space.
    expect(slot).toEqual({ start: '09:00', end: '09:45' });
  });
});

// ── generateDailyPlan ─────────────────────────────────────────

describe('generateDailyPlan', () => {
  const config = makeConfig();

  it('places fixed commitments first', () => {
    const tasks = [
      makeTask({
        id: 'gym',
        title: 'Gym',
        isFixed: true,
        fixedStart: '08:00',
        durationMinutes: 60,
        priority: 3,
        dueDate: null,
      }),
      makeTask({
        id: 'study',
        title: 'Study',
        priority: 5,
        durationMinutes: 90,
      }),
    ];

    const plan = generateDailyPlan(tasks, [], config);

    // Gym should be at 08:00
    const gymItem = plan.scheduledItems.find((i) => i.taskId === 'gym');
    expect(gymItem).toBeDefined();
    expect(gymItem!.timeSlot?.start).toBe('08:00');
    expect(gymItem!.timeSlot?.end).toBe('09:00');

    // Study should be scheduled around the gym
    const studyItem = plan.scheduledItems.find((i) => i.taskId === 'study');
    expect(studyItem).toBeDefined();
  });

  it('schedules flexible tasks in score order', () => {
    const tasks = [
      makeTask({ id: 'low', priority: 1, dueDate: null, durationMinutes: 30 }),
      makeTask({ id: 'high', priority: 5, dueDate: '2026-10-14', durationMinutes: 30 }),
    ];

    const plan = generateDailyPlan(tasks, [], config);

    // High priority should come first (earlier time slot)
    const highItem = plan.scheduledItems.find((i) => i.taskId === 'high');
    const lowItem = plan.scheduledItems.find((i) => i.taskId === 'low');

    expect(highItem).toBeDefined();
    expect(lowItem).toBeDefined();
    expect(highItem!.orderIndex).toBeLessThan(lowItem!.orderIndex);
  });

  it('reserves buffer time and limits scheduling', () => {
    const plan = generateDailyPlan([], [], config);
    expect(plan.bufferMinutes).toBe(96);
    expect(plan.availableMinutes).toBe(384);
  });

  it('detects overload when total demand exceeds available time', () => {
    // Create tasks totaling 500 minutes (available is 384)
    const tasks = [
      makeTask({ id: 't1', durationMinutes: 200, priority: 5, dueDate: '2026-10-14' }),
      makeTask({ id: 't2', durationMinutes: 200, priority: 4 }),
      makeTask({ id: 't3', durationMinutes: 100, priority: 3 }),
    ];

    const plan = generateDailyPlan(tasks, [], config);
    expect(plan.isOverloaded).toBe(true);
    expect(plan.overloadMinutes).toBe(116); // 500 - 384
  });

  it('defers lowest-priority tasks when overloaded', () => {
    const tasks = [
      makeTask({ id: 'high', durationMinutes: 300, priority: 5, dueDate: '2026-10-14' }),
      makeTask({ id: 'low', durationMinutes: 200, priority: 1, dueDate: null }),
    ];

    const plan = generateDailyPlan(tasks, [], config);

    // High priority should be scheduled, low deferred
    expect(plan.scheduledItems.find((i) => i.taskId === 'high')).toBeDefined();
    expect(plan.deferredItems.find((i) => i.taskId === 'low')).toBeDefined();
  });

  it('never auto-completes tasks', () => {
    const tasks = [
      makeTask({ id: 't1', status: 'pending' }),
    ];

    const plan = generateDailyPlan(tasks, [], config);
    const item = plan.scheduledItems.find((i) => i.taskId === 't1');
    expect(item?.task.status).toBe('pending');
  });

  it('excludes completed and skipped tasks', () => {
    const tasks = [
      makeTask({ id: 'pending', status: 'pending' }),
      makeTask({ id: 'completed', status: 'completed' }),
      makeTask({ id: 'skipped', status: 'skipped' }),
    ];

    const plan = generateDailyPlan(tasks, [], config);
    const allIds = [
      ...plan.scheduledItems.map((i) => i.taskId),
      ...plan.deferredItems.map((i) => i.taskId),
    ];
    expect(allIds).toContain('pending');
    expect(allIds).not.toContain('completed');
    expect(allIds).not.toContain('skipped');
  });

  it('handles empty task list', () => {
    const plan = generateDailyPlan([], [], config);
    expect(plan.scheduledItems).toHaveLength(0);
    expect(plan.deferredItems).toHaveLength(0);
    expect(plan.plannedMinutes).toBe(0);
    expect(plan.isOverloaded).toBe(false);
  });
});

// ── Per-goal daily caps (SRS §5.2) ────────────────────────────

describe('per-goal daily caps', () => {
  const config = makeConfig();

  it('respects per-goal daily cap', () => {
    const goal = makeGoal({
      id: 'dsa-goal',
      dailyCapMinutes: 90,
    });

    const tasks = [
      makeTask({ id: 't1', goalId: 'dsa-goal', durationMinutes: 60, priority: 5, dueDate: '2026-10-14' }),
      makeTask({ id: 't2', goalId: 'dsa-goal', durationMinutes: 60, priority: 4 }),
    ];

    const plan = generateDailyPlan(tasks, [goal], config);

    // First task (60min) fits under 90min cap
    // Second task (60min) would make it 120min > 90min cap → deferred
    expect(plan.scheduledItems.find((i) => i.taskId === 't1')).toBeDefined();
    expect(plan.deferredItems.find((i) => i.taskId === 't2')).toBeDefined();
  });

  it('allows tasks from different goals independently', () => {
    const goal1 = makeGoal({ id: 'g1', dailyCapMinutes: 60 });
    const goal2 = makeGoal({ id: 'g2', dailyCapMinutes: 60 });

    const tasks = [
      makeTask({ id: 't1', goalId: 'g1', durationMinutes: 60, priority: 5, dueDate: '2026-10-14' }),
      makeTask({ id: 't2', goalId: 'g2', durationMinutes: 60, priority: 4 }),
    ];

    const plan = generateDailyPlan(tasks, [goal1, goal2], config);

    // Both should be scheduled (separate cap pools)
    expect(plan.scheduledItems).toHaveLength(2);
  });

  it('tracks goal cap status correctly', () => {
    const goal = makeGoal({
      id: 'capped',
      title: 'Capped Goal',
      dailyCapMinutes: 60,
    });

    const tasks = [
      makeTask({ id: 't1', goalId: 'capped', durationMinutes: 60, priority: 5, dueDate: '2026-10-14' }),
    ];

    const plan = generateDailyPlan(tasks, [goal], config);

    const capStatus = plan.goalCapStatus.find((s) => s.goalId === 'capped');
    expect(capStatus).toBeDefined();
    expect(capStatus!.capMinutes).toBe(60);
    expect(capStatus!.usedMinutes).toBe(60);
    expect(capStatus!.capReached).toBe(true);
  });

  it('ignores cap for goals without one set', () => {
    const goal = makeGoal({ id: 'uncapped', dailyCapMinutes: null });

    const tasks = [
      makeTask({ id: 't1', goalId: 'uncapped', durationMinutes: 200, priority: 5, dueDate: '2026-10-14' }),
      makeTask({ id: 't2', goalId: 'uncapped', durationMinutes: 150, priority: 4 }),
    ];

    const plan = generateDailyPlan(tasks, [goal], config);

    // Both should be scheduled (no cap)
    expect(plan.scheduledItems).toHaveLength(2);
  });
});

// ── Pinned items ──────────────────────────────────────────────

describe('pinned items', () => {
  const config = makeConfig();

  it('preserves pinned items in their time slots', () => {
    const tasks = [
      makeTask({ id: 'pinned', durationMinutes: 60 }),
      makeTask({ id: 'other', durationMinutes: 30, priority: 5, dueDate: '2026-10-14' }),
    ];

    const pinnedMap = new Map<string, TimeSlot>();
    pinnedMap.set('pinned', { start: '14:00', end: '15:00' });

    const plan = generateDailyPlan(tasks, [], config, pinnedMap);

    const pinnedItem = plan.scheduledItems.find(
      (i) => i.taskId === 'pinned'
    );
    expect(pinnedItem).toBeDefined();
    expect(pinnedItem!.pinned).toBe(true);
    expect(pinnedItem!.timeSlot?.start).toBe('14:00');
    expect(pinnedItem!.timeSlot?.end).toBe('15:00');
  });

  it('does not double-schedule pinned tasks', () => {
    const tasks = [
      makeTask({ id: 'pinned', durationMinutes: 60, isFixed: true, fixedStart: '14:00' }),
    ];

    const pinnedMap = new Map<string, TimeSlot>();
    pinnedMap.set('pinned', { start: '14:00', end: '15:00' });

    const plan = generateDailyPlan(tasks, [], config, pinnedMap);

    const pinnedItems = plan.scheduledItems.filter(
      (i) => i.taskId === 'pinned'
    );
    expect(pinnedItems).toHaveLength(1);
  });
});

// ── regeneratePlan ────────────────────────────────────────────

describe('regeneratePlan', () => {
  const config = makeConfig();

  it('preserves pinned items from original plan', () => {
    const tasks = [
      makeTask({ id: 't1', durationMinutes: 60, priority: 5, dueDate: '2026-10-14' }),
      makeTask({ id: 't2', durationMinutes: 60, priority: 3 }),
    ];

    // Generate initial plan
    const initialPlan = generateDailyPlan(tasks, [], config);

    // Pin the first item
    initialPlan.scheduledItems[0].pinned = true;

    // Regenerate
    const newPlan = regeneratePlan(tasks, [], config, initialPlan);

    const pinnedItem = newPlan.scheduledItems.find((i) => i.pinned);
    expect(pinnedItem).toBeDefined();
    expect(pinnedItem!.taskId).toBe(initialPlan.scheduledItems[0].taskId);
  });

  it('filters out completed tasks during regeneration', () => {
    const tasks = [
      makeTask({ id: 't1', status: 'completed' }),
      makeTask({ id: 't2', status: 'pending', priority: 5, dueDate: '2026-10-14' }),
    ];

    const initialPlan = generateDailyPlan(
      tasks.map((t) => ({ ...t, status: 'pending' as const })),
      [],
      config
    );
    const newPlan = regeneratePlan(tasks, [], config, initialPlan);

    const allIds = newPlan.scheduledItems.map((i) => i.taskId);
    expect(allIds).not.toContain('t1');
    expect(allIds).toContain('t2');
  });
});

// ── getDeferralSuggestions ────────────────────────────────────

describe('getDeferralSuggestions', () => {
  const config = makeConfig();

  it('suggests lowest-scored tasks first', () => {
    const tasks = [
      makeTask({ id: 'high', priority: 5, durationMinutes: 200, dueDate: '2026-10-14' }),
      makeTask({ id: 'medium', priority: 3, durationMinutes: 100 }),
      makeTask({ id: 'low', priority: 1, durationMinutes: 200, dueDate: null }),
    ];

    const plan = generateDailyPlan(tasks, [], config);

    if (plan.isOverloaded) {
      const suggestions = getDeferralSuggestions(plan);
      // Lowest scored should be suggested first
      if (suggestions.length > 0) {
        expect(suggestions[0].score).toBeLessThanOrEqual(
          suggestions[suggestions.length - 1]?.score ?? Infinity
        );
      }
    }
  });

  it('returns empty array when not overloaded', () => {
    const tasks = [makeTask({ durationMinutes: 30 })];
    const plan = generateDailyPlan(tasks, [], config);
    expect(getDeferralSuggestions(plan)).toHaveLength(0);
  });

  it('never suggests pinned tasks for deferral', () => {
    const tasks = [
      makeTask({ id: 'pinned', priority: 1, durationMinutes: 200, dueDate: null }),
      makeTask({ id: 'not-pinned', priority: 5, durationMinutes: 200, dueDate: '2026-10-14' }),
    ];

    const pinnedMap = new Map<string, TimeSlot>();
    pinnedMap.set('pinned', { start: '07:00', end: '10:20' });

    const plan = generateDailyPlan(tasks, [], config, pinnedMap);
    const suggestions = getDeferralSuggestions(plan);
    const suggestedIds = suggestions.map((s) => s.taskId);
    expect(suggestedIds).not.toContain('pinned');
  });
});

// ── Edge cases ────────────────────────────────────────────────

describe('edge cases', () => {
  it('handles a single very long task', () => {
    const config = makeConfig();
    const tasks = [makeTask({ durationMinutes: 1000, priority: 5, dueDate: '2026-10-14' })];
    const plan = generateDailyPlan(tasks, [], config);

    // Should be deferred — exceeds available time
    expect(plan.deferredItems).toHaveLength(1);
    expect(plan.isOverloaded).toBe(true);
  });

  it('handles many small tasks', () => {
    const config = makeConfig();
    const tasks = Array.from({ length: 50 }, (_, i) =>
      makeTask({
        id: `task-${i}`,
        durationMinutes: 15,
        priority: Math.ceil(Math.random() * 5),
        dueDate: i < 10 ? '2026-10-14' : null,
      })
    );

    const plan = generateDailyPlan(tasks, [], config);

    // Total demand = 50 × 15 = 750min, available = 384min
    // Should schedule some and defer the rest
    expect(plan.scheduledItems.length).toBeGreaterThan(0);
    expect(plan.scheduledItems.length + plan.deferredItems.length).toBe(50);
    expect(plan.isOverloaded).toBe(true);
  });

  it('handles zero-duration tasks', () => {
    const config = makeConfig();
    const tasks = [makeTask({ durationMinutes: 0, priority: 5, dueDate: '2026-10-14' })];
    const plan = generateDailyPlan(tasks, [], config);

    // Zero-duration task should still be scheduled
    expect(plan.scheduledItems).toHaveLength(1);
    expect(plan.plannedMinutes).toBe(0);
  });
});
