/**
 * Unit tests for the planner scoring module.
 *
 * Tests cover SRS §5.1 formula:
 *   score = 0.35 × user_priority + 0.30 × deadline_urgency
 *         + 0.25 × goal_importance + 0.10 × deferral_factor
 */

import { describe, it, expect } from 'vitest';
import {
  clamp,
  normalizeUserPriority,
  calculateDeadlineUrgency,
  calculateDeferralFactor,
  computeScoreBreakdown,
  calculateScore,
  scoreTask,
  scoreAndSortTasks,
} from '../scoring';
import type { PlannerTask, PlannerGoal } from '../types';

// ── clamp ──────────────────────────────────────────────────────

describe('clamp', () => {
  it('returns value when within range', () => {
    expect(clamp(0.5, 0, 1)).toBe(0.5);
  });

  it('clamps to min when below', () => {
    expect(clamp(-0.5, 0, 1)).toBe(0);
  });

  it('clamps to max when above', () => {
    expect(clamp(1.5, 0, 1)).toBe(1);
  });

  it('handles exact boundary values', () => {
    expect(clamp(0, 0, 1)).toBe(0);
    expect(clamp(1, 0, 1)).toBe(1);
  });
});

// ── normalizeUserPriority ──────────────────────────────────────

describe('normalizeUserPriority', () => {
  it('maps priority 1 to 0.0', () => {
    expect(normalizeUserPriority(1)).toBe(0);
  });

  it('maps priority 5 to 1.0', () => {
    expect(normalizeUserPriority(5)).toBe(1);
  });

  it('maps priority 3 to 0.5', () => {
    expect(normalizeUserPriority(3)).toBe(0.5);
  });

  it('maps priority 2 to 0.25', () => {
    expect(normalizeUserPriority(2)).toBe(0.25);
  });

  it('maps priority 4 to 0.75', () => {
    expect(normalizeUserPriority(4)).toBe(0.75);
  });

  it('clamps out-of-range priorities', () => {
    expect(normalizeUserPriority(0)).toBe(0);
    expect(normalizeUserPriority(10)).toBe(1);
  });
});

// ── calculateDeadlineUrgency ───────────────────────────────────

describe('calculateDeadlineUrgency', () => {
  const planDate = '2026-10-14';

  it('returns 1.0 when task is due today', () => {
    expect(calculateDeadlineUrgency(planDate, '2026-10-14', null)).toBe(1);
  });

  it('returns 1.0 when task is overdue', () => {
    expect(calculateDeadlineUrgency(planDate, '2026-10-10', null)).toBe(1);
  });

  it('returns 0.0 when deadline is 30+ days away', () => {
    expect(calculateDeadlineUrgency(planDate, '2026-11-14', null)).toBeCloseTo(0, 5);
  });

  it('returns 0.5 when deadline is 15 days away', () => {
    expect(calculateDeadlineUrgency(planDate, '2026-10-29', null)).toBeCloseTo(0.5, 1);
  });

  it('returns 0 when no deadline is set', () => {
    expect(calculateDeadlineUrgency(planDate, null, null)).toBe(0);
  });

  it('uses goal target date when task has no due date', () => {
    const urgency = calculateDeadlineUrgency(planDate, null, '2026-10-14');
    expect(urgency).toBe(1);
  });

  it('prefers task due date over goal target date', () => {
    // Task due in 15 days, goal target in 5 days
    const urgency = calculateDeadlineUrgency(planDate, '2026-10-29', '2026-10-19');
    expect(urgency).toBeCloseTo(0.5, 1); // Uses task date
  });

  it('handles exam approaching (GATE in ~120 days)', () => {
    const urgency = calculateDeadlineUrgency(planDate, null, '2027-02-15');
    expect(urgency).toBe(0); // >30 days = no urgency
  });

  it('handles exam very close (5 days)', () => {
    const urgency = calculateDeadlineUrgency(planDate, null, '2026-10-19');
    // days_left = 5, urgency = 1 - 5/30 ≈ 0.833
    expect(urgency).toBeCloseTo(0.833, 2);
  });
});

// ── calculateDeferralFactor ────────────────────────────────────

describe('calculateDeferralFactor', () => {
  it('returns 0 for never-deferred tasks', () => {
    expect(calculateDeferralFactor(0)).toBe(0);
  });

  it('returns 1.0 for tasks deferred 5+ times', () => {
    expect(calculateDeferralFactor(5)).toBe(1);
    expect(calculateDeferralFactor(10)).toBe(1);
  });

  it('returns 0.6 for 3 deferrals', () => {
    expect(calculateDeferralFactor(3)).toBeCloseTo(0.6, 5);
  });

  it('scales linearly from 0 to 5', () => {
    expect(calculateDeferralFactor(1)).toBeCloseTo(0.2, 5);
    expect(calculateDeferralFactor(2)).toBeCloseTo(0.4, 5);
    expect(calculateDeferralFactor(4)).toBeCloseTo(0.8, 5);
  });
});

// ── calculateScore (full formula) ──────────────────────────────

describe('calculateScore', () => {
  it('returns 0 when all inputs are 0', () => {
    expect(
      calculateScore({
        userPriority: 0,
        deadlineUrgency: 0,
        goalImportance: 0,
        deferralFactor: 0,
      })
    ).toBe(0);
  });

  it('returns 1.0 when all inputs are 1.0', () => {
    expect(
      calculateScore({
        userPriority: 1,
        deadlineUrgency: 1,
        goalImportance: 1,
        deferralFactor: 1,
      })
    ).toBeCloseTo(1.0, 5);
  });

  it('correctly weights user priority at 0.35', () => {
    const score = calculateScore({
      userPriority: 1,
      deadlineUrgency: 0,
      goalImportance: 0,
      deferralFactor: 0,
    });
    expect(score).toBeCloseTo(0.35, 5);
  });

  it('correctly weights deadline urgency at 0.30', () => {
    const score = calculateScore({
      userPriority: 0,
      deadlineUrgency: 1,
      goalImportance: 0,
      deferralFactor: 0,
    });
    expect(score).toBeCloseTo(0.30, 5);
  });

  it('correctly weights goal importance at 0.25', () => {
    const score = calculateScore({
      userPriority: 0,
      deadlineUrgency: 0,
      goalImportance: 1,
      deferralFactor: 0,
    });
    expect(score).toBeCloseTo(0.25, 5);
  });

  it('correctly weights deferral factor at 0.10', () => {
    const score = calculateScore({
      userPriority: 0,
      deadlineUrgency: 0,
      goalImportance: 0,
      deferralFactor: 1,
    });
    expect(score).toBeCloseTo(0.10, 5);
  });

  it('weights sum to 1.0', () => {
    // 0.35 + 0.30 + 0.25 + 0.10 = 1.0
    expect(0.35 + 0.30 + 0.25 + 0.10).toBeCloseTo(1.0, 10);
  });
});

// ── scoreTask (end-to-end) ─────────────────────────────────────

describe('scoreTask', () => {
  const planDate = '2026-10-14';

  const baseTask: PlannerTask = {
    id: 'task-1',
    title: 'DSA Practice',
    goalId: 'goal-1',
    durationMinutes: 60,
    priority: 5,
    dueDate: '2026-10-14',
    isFixed: false,
    fixedStart: null,
    deferCount: 3,
    status: 'pending',
    notes: '',
  };

  const baseGoal: PlannerGoal = {
    id: 'goal-1',
    title: 'GATE DA 2027',
    category: 'exam',
    importance: 0.9,
    targetDate: '2027-02-15',
    dailyCapMinutes: 180,
    status: 'active',
  };

  it('scores a high-priority, urgent, important, deferred task highly', () => {
    const scored = scoreTask(baseTask, baseGoal, planDate);
    // priority 5 → 1.0, due today → 1.0, importance 0.9, deferred 3 → 0.6
    // score = 0.35*1.0 + 0.30*1.0 + 0.25*0.9 + 0.10*0.6 = 0.35 + 0.30 + 0.225 + 0.06 = 0.935
    expect(scored.score).toBeCloseTo(0.935, 2);
  });

  it('scores a low-priority task with no deadline low', () => {
    const lowTask: PlannerTask = {
      ...baseTask,
      id: 'task-low',
      priority: 1,
      dueDate: null,
      deferCount: 0,
    };
    const scored = scoreTask(lowTask, null, planDate);
    // priority 1 → 0.0, no deadline → 0.0, no goal → 0.0, no deferrals → 0.0
    expect(scored.score).toBe(0);
  });

  it('includes score breakdown for transparency', () => {
    const scored = scoreTask(baseTask, baseGoal, planDate);
    expect(scored.scoreBreakdown).toEqual({
      userPriority: 1.0,
      deadlineUrgency: 1.0,
      goalImportance: 0.9,
      deferralFactor: 0.6,
    });
  });
});

// ── scoreAndSortTasks ──────────────────────────────────────────

describe('scoreAndSortTasks', () => {
  const planDate = '2026-10-14';

  const tasks: PlannerTask[] = [
    {
      id: 'low',
      title: 'Low priority',
      goalId: null,
      durationMinutes: 30,
      priority: 1,
      dueDate: null,
      isFixed: false,
      fixedStart: null,
      deferCount: 0,
      status: 'pending',
      notes: '',
    },
    {
      id: 'high',
      title: 'High priority',
      goalId: null,
      durationMinutes: 60,
      priority: 5,
      dueDate: '2026-10-14',
      isFixed: false,
      fixedStart: null,
      deferCount: 2,
      status: 'pending',
      notes: '',
    },
    {
      id: 'fixed',
      title: 'Gym',
      goalId: null,
      durationMinutes: 60,
      priority: 3,
      dueDate: null,
      isFixed: true,
      fixedStart: '08:00',
      deferCount: 0,
      status: 'pending',
      notes: '',
    },
    {
      id: 'completed',
      title: 'Already done',
      goalId: null,
      durationMinutes: 30,
      priority: 4,
      dueDate: null,
      isFixed: false,
      fixedStart: null,
      deferCount: 0,
      status: 'completed',
      notes: '',
    },
  ];

  it('separates fixed and flexible tasks', () => {
    const { fixed, flexible } = scoreAndSortTasks(tasks, [], planDate);
    expect(fixed).toHaveLength(1);
    expect(fixed[0].id).toBe('fixed');
    expect(flexible.length).toBeGreaterThanOrEqual(1);
  });

  it('excludes completed tasks', () => {
    const { fixed, flexible } = scoreAndSortTasks(tasks, [], planDate);
    const allIds = [...fixed, ...flexible].map((t) => t.id);
    expect(allIds).not.toContain('completed');
  });

  it('sorts flexible tasks by score descending', () => {
    const { flexible } = scoreAndSortTasks(tasks, [], planDate);
    for (let i = 1; i < flexible.length; i++) {
      expect(flexible[i - 1].score).toBeGreaterThanOrEqual(flexible[i].score);
    }
  });

  it('puts high-priority urgent task first in flexible list', () => {
    const { flexible } = scoreAndSortTasks(tasks, [], planDate);
    expect(flexible[0].id).toBe('high');
  });
});
