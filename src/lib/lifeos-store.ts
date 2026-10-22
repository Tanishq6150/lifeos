"use client";

import { useState, useEffect, useCallback } from "react";
import { Goal, Task, Habit, HabitLog, MockTest, GoalCategory, TaskStatus } from "@/types";
import { mockGoals, mockTasks, mockHabits } from "@/data/seed";

export interface CustomExam {
  id: string;
  title: string;
  subtitle: string;
  targetDate: string;
  formattedDate: string;
  daysRemaining: number;
  syllabusCoverage: number;
  mockTestsCount: number;
  avgScore: number;
  keyTopics: string[];
  milestones?: {
    id: string;
    title: string;
    completed: boolean;
    tasks: { id: string; title: string; completed: boolean; durationMinutes: number }[];
  }[];
  mockTests?: {
    id: string;
    date: string;
    name: string;
    section: string;
    score: number;
    maxScore: number;
    minutesTaken: number;
    weakTopics: string;
  }[];
}

const STORAGE_KEYS = {
  TASKS: "lifeos_tasks_data_v2",
  GOALS: "lifeos_goals_data_v2",
  HABITS: "lifeos_habits_data_v2",
  EXAMS: "lifeos_exams_data_v2",
  SLATE_MODE: "lifeos_slate_mode_v2", // "zero" | "sample"
  AI_KEY: "lifeos_gemini_api_key",
};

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

const SYNC_EVENT = "lifeos_storage_sync";

function notifyChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SYNC_EVENT));
  }
}

// Helpers to read from localStorage
function readFromStorage<T>(key: string, defaultVal: T): T {
  if (typeof window === "undefined") return defaultVal;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultVal;
    return JSON.parse(raw);
  } catch {
    return defaultVal;
  }
}

function writeToStorage<T>(key: string, data: T) {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      notifyChange();
    } catch (e) {
      console.error("Failed to write to localStorage:", e);
    }
  }
}

export function calculateDaysRemaining(targetDateStr: string): number {
  const target = new Date(targetDateStr);
  const now = new Date();
  target.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  const diffTime = target.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
}

export function useLifeOS() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [exams, setExams] = useState<CustomExam[]>([]);
  const [slateMode, setSlateMode] = useState<string>("zero");
  const [isLoaded, setIsLoaded] = useState(false);

  const reloadData = useCallback(() => {
    if (typeof window === "undefined") return;

    // Check slate mode. Default is "zero" (clean slate)
    const mode = localStorage.getItem(STORAGE_KEYS.SLATE_MODE) || "zero";
    setSlateMode(mode);

    if (mode === "zero") {
      // Strict clean slate: only return user-created items
      const storedTasks = readFromStorage<Task[]>(STORAGE_KEYS.TASKS, []);
      const storedGoals = readFromStorage<Goal[]>(STORAGE_KEYS.GOALS, []);
      const storedHabits = readFromStorage<Habit[]>(STORAGE_KEYS.HABITS, []);
      const storedExams = readFromStorage<CustomExam[]>(STORAGE_KEYS.EXAMS, []);

      setTasks(storedTasks);
      setGoals(storedGoals);
      setHabits(storedHabits);
      setExams(
        storedExams.map((e) => ({
          ...e,
          daysRemaining: calculateDaysRemaining(e.targetDate),
        }))
      );
    } else {
      // Sample data mode
      const storedTasks = readFromStorage<Task[]>(STORAGE_KEYS.TASKS, mockTasks);
      const storedGoals = readFromStorage<Goal[]>(STORAGE_KEYS.GOALS, mockGoals);
      const storedHabits = readFromStorage<Habit[]>(STORAGE_KEYS.HABITS, mockHabits);
      const storedExams = readFromStorage<CustomExam[]>(STORAGE_KEYS.EXAMS, []);

      setTasks(storedTasks);
      setGoals(storedGoals);
      setHabits(storedHabits);
      setExams(
        storedExams.map((e) => ({
          ...e,
          daysRemaining: calculateDaysRemaining(e.targetDate),
        }))
      );
    }
  }, []);

  useEffect(() => {
    reloadData();
    setIsLoaded(true);

    const onSync = () => reloadData();
    window.addEventListener(SYNC_EVENT, onSync);
    window.addEventListener("storage", onSync);

    return () => {
      window.removeEventListener(SYNC_EVENT, onSync);
      window.removeEventListener("storage", onSync);
    };
  }, [reloadData]);

  // Task Actions
  const addTask = useCallback(
    (taskData: {
      title: string;
      dueDate?: string | null;
      durationMinutes?: number;
      priority?: number;
      goalId?: string | null;
      notes?: string;
    }) => {
      const now = new Date().toISOString();
      const newTask: Task = {
        id: `task-${Date.now()}`,
        userId: "user-1",
        goalId: taskData.goalId || null,
        title: taskData.title.trim(),
        dueDate: taskData.dueDate || new Date().toISOString().split("T")[0],
        durationMinutes: taskData.durationMinutes || 45,
        priority: taskData.priority || 4,
        status: "pending",
        isFixed: false,
        fixedStart: null,
        deferCount: 0,
        orderIndex: tasks.length,
        notes: taskData.notes || "",
        createdAt: now,
        updatedAt: now,
      };

      const updated = [newTask, ...tasks];
      writeToStorage(STORAGE_KEYS.TASKS, updated);
      setTasks(updated);
      return newTask;
    },
    [tasks]
  );

  const toggleTask = useCallback(
    (taskId: string) => {
      const updated = tasks.map((t) => {
        if (t.id === taskId) {
          const nextStatus: TaskStatus = t.status === "completed" ? "pending" : "completed";
          return { ...t, status: nextStatus, updatedAt: new Date().toISOString() };
        }
        return t;
      });
      writeToStorage(STORAGE_KEYS.TASKS, updated);
      setTasks(updated);
    },
    [tasks]
  );

  const deleteTask = useCallback(
    (taskId: string) => {
      const updated = tasks.filter((t) => t.id !== taskId);
      writeToStorage(STORAGE_KEYS.TASKS, updated);
      setTasks(updated);
    },
    [tasks]
  );

  // Habit Actions
  const addHabit = useCallback(
    (habitData: { title: string; scheduleDays?: number[]; targetPerWeek?: number }) => {
      const now = new Date().toISOString();
      const newHabit: Habit = {
        id: `habit-${Date.now()}`,
        userId: "user-1",
        title: habitData.title.trim(),
        scheduleDays: habitData.scheduleDays || [1, 2, 3, 4, 5],
        targetPerWeek: habitData.targetPerWeek || 5,
        active: true,
        createdAt: now,
        updatedAt: now,
      };

      const updated = [...habits, newHabit];
      writeToStorage(STORAGE_KEYS.HABITS, updated);
      setHabits(updated);
      return newHabit;
    },
    [habits]
  );

  const deleteHabit = useCallback(
    (habitId: string) => {
      const updated = habits.filter((h) => h.id !== habitId);
      writeToStorage(STORAGE_KEYS.HABITS, updated);
      setHabits(updated);
    },
    [habits]
  );

  // Exam Actions
  const addExam = useCallback(
    (examData: {
      title: string;
      subtitle?: string;
      targetDate: string;
      syllabusCoverage?: number;
      keyTopics?: string[];
    }) => {
      const days = calculateDaysRemaining(examData.targetDate);
      const formatted = new Date(examData.targetDate).toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      });

      const newExam: CustomExam = {
        id: `exam-${Date.now()}`,
        title: examData.title.trim(),
        subtitle: examData.subtitle?.trim() || "Target Examination",
        targetDate: examData.targetDate,
        formattedDate: formatted,
        daysRemaining: days,
        syllabusCoverage: examData.syllabusCoverage || 0,
        mockTestsCount: 0,
        avgScore: 0,
        keyTopics: examData.keyTopics || ["Core Fundamentals"],
        milestones: [],
        mockTests: [],
      };

      const updated = [newExam, ...exams];
      writeToStorage(STORAGE_KEYS.EXAMS, updated);
      setExams(updated);
      return newExam;
    },
    [exams]
  );

  const updateExam = useCallback(
    (examId: string, updater: (exam: CustomExam) => CustomExam) => {
      const updated = exams.map((e) => (e.id === examId ? updater(e) : e));
      writeToStorage(STORAGE_KEYS.EXAMS, updated);
      setExams(updated);
    },
    [exams]
  );

  const deleteExam = useCallback(
    (examId: string) => {
      const updated = exams.filter((e) => e.id !== examId);
      writeToStorage(STORAGE_KEYS.EXAMS, updated);
      setExams(updated);
    },
    [exams]
  );

  // Reset to Zero (Clean Slate)
  const resetToZero = useCallback(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEYS.SLATE_MODE, "zero");
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.EXAMS, JSON.stringify([]));
    localStorage.setItem("lifeos_goals_v1", JSON.stringify([]));
    localStorage.setItem("lifeos_tasks_v1", JSON.stringify([]));

    setTasks([]);
    setGoals([]);
    setHabits([]);
    setExams([]);
    setSlateMode("zero");
    notifyChange();
  }, []);

  // Seed Sample Data (For demonstration)
  const seedSampleData = useCallback(() => {
    if (typeof window === "undefined") return;
    localStorage.setItem(STORAGE_KEYS.SLATE_MODE, "sample");
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(mockTasks));
    localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(mockGoals));
    localStorage.setItem(STORAGE_KEYS.HABITS, JSON.stringify(mockHabits));

    const sampleExams: CustomExam[] = [
      {
        id: "gate-da-2027",
        title: "GATE DA 2027",
        subtitle: "Data Science & Artificial Intelligence",
        targetDate: "2027-02-07",
        formattedDate: "Feb 07, 2027",
        daysRemaining: calculateDaysRemaining("2027-02-07"),
        syllabusCoverage: 35,
        mockTestsCount: 14,
        avgScore: 82,
        keyTopics: ["Probability & Stats", "Linear Algebra", "Machine Learning"],
      },
      {
        id: "cat-2026",
        title: "CAT 2026",
        subtitle: "Common Admission Test (IIMs)",
        targetDate: "2026-11-29",
        formattedDate: "Nov 29, 2026",
        daysRemaining: calculateDaysRemaining("2026-11-29"),
        syllabusCoverage: 68,
        mockTestsCount: 9,
        avgScore: 76,
        keyTopics: ["Quantitative Aptitude", "DILR", "VARC"],
      },
    ];

    localStorage.setItem(STORAGE_KEYS.EXAMS, JSON.stringify(sampleExams));
    setTasks(mockTasks);
    setGoals(mockGoals);
    setHabits(mockHabits);
    setExams(sampleExams);
    setSlateMode("sample");
    notifyChange();
  }, []);

  return {
    tasks,
    goals,
    habits,
    exams,
    slateMode,
    isLoaded,
    addTask,
    toggleTask,
    deleteTask,
    addHabit,
    deleteHabit,
    addExam,
    updateExam,
    deleteExam,
    resetToZero,
    seedSampleData,
  };
}
