"use client";

import { useState, useEffect, useCallback } from "react";
import { Goal, Task, GoalCategory, GoalStatus, TaskStatus } from "@/types";
import { INITIAL_GOALS, INITIAL_TASKS } from "./goals-data";

const GOALS_STORAGE_KEY = "lifeos_goals_data_v2";
const TASKS_STORAGE_KEY = "lifeos_tasks_data_v2";
const UPDATE_EVENT = "lifeos_goals_tasks_updated";

// One-time client cleanup to purge legacy mock seed data and enforce clean zero slate
if (typeof window !== "undefined") {
  try {
    const resetDone = localStorage.getItem("lifeos_clean_reset_v4");
    if (!resetDone) {
      localStorage.removeItem("lifeos_goals_v1");
      localStorage.removeItem("lifeos_tasks_v1");
      localStorage.setItem("lifeos_goals_data_v2", JSON.stringify([]));
      localStorage.setItem("lifeos_tasks_data_v2", JSON.stringify([]));
      localStorage.setItem("lifeos_habits_data_v2", JSON.stringify([]));
      localStorage.setItem("lifeos_exams_data_v2", JSON.stringify([]));
      localStorage.setItem("lifeos_slate_mode_v2", "zero");
      localStorage.setItem("lifeos_clean_reset_v4", "true");
    }
  } catch (e) {
    console.error("Storage reset error:", e);
  }
}

function getStoredGoals(): Goal[] {
  if (typeof window === "undefined") return [];
  try {
    const mode = localStorage.getItem("lifeos_slate_mode_v2") || "zero";
    const item = localStorage.getItem(GOALS_STORAGE_KEY);
    if (!item) {
      const defaultGoals = mode === "sample" ? INITIAL_GOALS : [];
      localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(defaultGoals));
      return defaultGoals;
    }
    return JSON.parse(item);
  } catch {
    return [];
  }
}

function getStoredTasks(): Task[] {
  if (typeof window === "undefined") return [];
  try {
    const mode = localStorage.getItem("lifeos_slate_mode_v2") || "zero";
    const item = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!item) {
      const defaultTasks = mode === "sample" ? INITIAL_TASKS : [];
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(defaultTasks));
      return defaultTasks;
    }
    return JSON.parse(item);
  } catch {
    return [];
  }
}

function notifyUpdate() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(UPDATE_EVENT));
  }
}

export interface GoalWithStats extends Goal {
  milestones: Goal[];
  completedMilestones: number;
  totalMilestones: number;
  tasks: Task[];
  completedTasks: number;
  totalTasks: number;
  calculatedProgress: number; // 0 - 100
}

export function useGoalsStore() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const reloadData = useCallback(() => {
    setGoals(getStoredGoals());
    setTasks(getStoredTasks());
  }, []);

  useEffect(() => {
    reloadData();
    setIsLoaded(true);

    const handleUpdate = () => {
      reloadData();
    };

    window.addEventListener(UPDATE_EVENT, handleUpdate);
    window.addEventListener("storage", handleUpdate);
    return () => {
      window.removeEventListener(UPDATE_EVENT, handleUpdate);
      window.removeEventListener("storage", handleUpdate);
    };
  }, [reloadData]);

  // Derived: get root goals (parentGoalId === null) with computed stats
  const getGoalsWithStats = useCallback(
    (categoryFilter?: string): GoalWithStats[] => {
      const rootGoals = goals.filter((g) => g.parentGoalId === null);

      const computed = rootGoals.map((goal) => {
        const milestones = goals.filter((g) => g.parentGoalId === goal.id);
        const milestoneIds = new Set(milestones.map((m) => m.id));

        // Tasks directly under this goal or under any of its milestones
        const goalTasks = tasks.filter(
          (t) => t.goalId === goal.id || (t.goalId && milestoneIds.has(t.goalId))
        );

        const totalMilestones = milestones.length;
        const completedMilestones = milestones.filter(
          (m) => m.status === "completed"
        ).length;

        const totalTasks = goalTasks.length;
        const completedTasks = goalTasks.filter(
          (t) => t.status === "completed"
        ).length;

        // Calculate progress: if milestones exist, combine milestone & task progress
        let calculatedProgress = goal.currentValue;
        if (totalMilestones > 0 && totalTasks > 0) {
          const taskWeight = completedTasks / totalTasks;
          const milestoneWeight = completedMilestones / totalMilestones;
          calculatedProgress = Math.round(
            (milestoneWeight * 0.5 + taskWeight * 0.5) * 100
          );
        } else if (totalMilestones > 0) {
          calculatedProgress = Math.round(
            (completedMilestones / totalMilestones) * 100
          );
        } else if (totalTasks > 0) {
          calculatedProgress = Math.round((completedTasks / totalTasks) * 100);
        }

        return {
          ...goal,
          milestones,
          completedMilestones,
          totalMilestones,
          tasks: goalTasks,
          completedTasks,
          totalTasks,
          calculatedProgress,
        };
      });

      if (!categoryFilter || categoryFilter === "all") {
        return computed;
      }
      return computed.filter((g) => g.category === categoryFilter);
    },
    [goals, tasks]
  );

  // Get single goal with its milestones and tasks
  const getGoalDetails = useCallback(
    (goalId: string): GoalWithStats | null => {
      const goal = goals.find((g) => g.id === goalId);
      if (!goal) return null;

      const milestones = goals.filter((g) => g.parentGoalId === goal.id);
      const milestoneIds = new Set(milestones.map((m) => m.id));

      const goalTasks = tasks.filter(
        (t) => t.goalId === goal.id || (t.goalId && milestoneIds.has(t.goalId))
      );

      const totalMilestones = milestones.length;
      const completedMilestones = milestones.filter(
        (m) => m.status === "completed"
      ).length;

      const totalTasks = goalTasks.length;
      const completedTasks = goalTasks.filter(
        (t) => t.status === "completed"
      ).length;

      let calculatedProgress = goal.currentValue;
      if (totalMilestones > 0 && totalTasks > 0) {
        const taskWeight = completedTasks / totalTasks;
        const milestoneWeight = completedMilestones / totalMilestones;
        calculatedProgress = Math.round(
          (milestoneWeight * 0.5 + taskWeight * 0.5) * 100
        );
      } else if (totalMilestones > 0) {
        calculatedProgress = Math.round(
          (completedMilestones / totalMilestones) * 100
        );
      } else if (totalTasks > 0) {
        calculatedProgress = Math.round((completedTasks / totalTasks) * 100);
      }

      return {
        ...goal,
        milestones,
        completedMilestones,
        totalMilestones,
        tasks: goalTasks,
        completedTasks,
        totalTasks,
        calculatedProgress,
      };
    },
    [goals, tasks]
  );

  // Add a new root goal
  const addGoal = useCallback(
    (newGoalData: {
      title: string;
      category: GoalCategory;
      description: string;
      priority: number;
      targetDate: string | null;
      importance: number;
      dailyCapMinutes?: number | null;
    }) => {
      const now = new Date().toISOString();
      const slug =
        newGoalData.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") || `goal-${Date.now()}`;

      const newGoal: Goal = {
        id: slug,
        userId: "user-1",
        parentGoalId: null,
        title: newGoalData.title,
        category: newGoalData.category,
        description: newGoalData.description,
        priority: newGoalData.priority,
        importance: newGoalData.importance,
        targetDate: newGoalData.targetDate,
        status: "active",
        dailyCapMinutes: newGoalData.dailyCapMinutes ?? 120,
        targetValue: 100,
        currentValue: 0,
        createdAt: now,
        updatedAt: now,
      };

      const updated = [newGoal, ...goals];
      setGoals(updated);
      if (typeof window !== "undefined") {
        localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(updated));
        notifyUpdate();
      }
      return newGoal;
    },
    [goals]
  );

  // Add a milestone (child goal)
  const addMilestone = useCallback(
    (
      parentGoalId: string,
      milestoneData: {
        title: string;
        targetDate?: string | null;
        description?: string;
        priority?: number;
      }
    ) => {
      const parent = goals.find((g) => g.id === parentGoalId);
      const now = new Date().toISOString();
      const slug = `${parentGoalId}-m-${Date.now().toString().slice(-4)}`;

      const newMilestone: Goal = {
        id: slug,
        userId: "user-1",
        parentGoalId,
        title: milestoneData.title,
        category: parent?.category || "exam",
        description: milestoneData.description || "",
        priority: milestoneData.priority ?? parent?.priority ?? 4,
        importance: parent?.importance ?? 0.8,
        targetDate: milestoneData.targetDate || null,
        status: "active",
        dailyCapMinutes: null,
        targetValue: 100,
        currentValue: 0,
        createdAt: now,
        updatedAt: now,
      };

      const updated = [...goals, newMilestone];
      setGoals(updated);
      if (typeof window !== "undefined") {
        localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(updated));
        notifyUpdate();
      }
      return newMilestone;
    },
    [goals]
  );

  // Add a task
  const addTask = useCallback(
    (taskData: {
      goalId: string;
      title: string;
      dueDate?: string | null;
      durationMinutes?: number;
      priority?: number;
      notes?: string;
    }) => {
      const now = new Date().toISOString();
      const taskId = `task-${Date.now()}`;

      const newTask: Task = {
        id: taskId,
        userId: "user-1",
        goalId: taskData.goalId,
        title: taskData.title,
        dueDate: taskData.dueDate || null,
        durationMinutes: taskData.durationMinutes || 60,
        priority: taskData.priority || 4,
        status: "pending",
        isFixed: false,
        fixedStart: null,
        deferCount: 0,
        orderIndex: tasks.length + 1,
        notes: taskData.notes || "",
        createdAt: now,
        updatedAt: now,
      };

      const updated = [newTask, ...tasks];
      setTasks(updated);
      if (typeof window !== "undefined") {
        localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(updated));
        notifyUpdate();
      }
      return newTask;
    },
    [tasks]
  );

  // Toggle task completed/pending
  const toggleTaskStatus = useCallback(
    (taskId: string) => {
      const now = new Date().toISOString();
      const updatedTasks = tasks.map((t) => {
        if (t.id === taskId) {
          const nextStatus: TaskStatus =
            t.status === "completed" ? "pending" : "completed";
          return {
            ...t,
            status: nextStatus,
            updatedAt: now,
          };
        }
        return t;
      });

      setTasks(updatedTasks);
      if (typeof window !== "undefined") {
        localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(updatedTasks));
        notifyUpdate();
      }
    },
    [tasks]
  );

  // Toggle milestone completed/active
  const toggleMilestoneStatus = useCallback(
    (milestoneId: string) => {
      const now = new Date().toISOString();
      const updatedGoals = goals.map((g) => {
        if (g.id === milestoneId) {
          const nextStatus: GoalStatus =
            g.status === "completed" ? "active" : "completed";
          return {
            ...g,
            status: nextStatus,
            currentValue: nextStatus === "completed" ? 100 : 0,
            updatedAt: now,
          };
        }
        return g;
      });

      setGoals(updatedGoals);
      if (typeof window !== "undefined") {
        localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(updatedGoals));
        notifyUpdate();
      }
    },
    [goals]
  );

  // Reset to default mock data if needed
  const resetToDefault = useCallback(() => {
    setGoals(INITIAL_GOALS);
    setTasks(INITIAL_TASKS);
    if (typeof window !== "undefined") {
      localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(INITIAL_GOALS));
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(INITIAL_TASKS));
      notifyUpdate();
    }
  }, []);

  return {
    goals,
    tasks,
    isLoaded,
    getGoalsWithStats,
    getGoalDetails,
    addGoal,
    addMilestone,
    addTask,
    toggleTaskStatus,
    toggleMilestoneStatus,
    resetToDefault,
  };
}
