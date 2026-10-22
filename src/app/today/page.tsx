"use client";

import * as React from "react";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarPickerModal } from "@/components/calendar-picker";
import { format, isToday } from "date-fns";
import {
  Calendar,
  Clock,
  Plus,
  AlertTriangle,
  CheckCircle2,
  Circle,
  Flame,
  GraduationCap,
  Briefcase,
  Code2,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Dumbbell,
  BookOpen,
  Check,
  RotateCcw,
  Target,
  Layers,
  Bot,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { GoalCategory, TaskStatus } from "@/types";
import { useLifeOS } from "@/lib/lifeos-store";
import { AIAssistantModal } from "@/components/ai-assistant-modal";

// Types for Today Dashboard
interface DashboardTask {
  id: string;
  title: string;
  dueDate: string;
  durationMinutes: number;
  priority: number; // 1-5
  status: TaskStatus;
  goalId: string;
  goalTitle: string;
  goalCategory: GoalCategory;
  isFixed?: boolean;
  fixedStart?: string;
  orderIndex: number;
}

interface DashboardHabit {
  id: string;
  title: string;
  completed: boolean;
  streak: number;
  targetPerWeek: number;
  completedThisWeek: number;
  iconName: "code" | "dumbbell" | "book" | "sparkles";
}

interface ExamCountdown {
  name: string;
  targetDate: string;
  daysRemaining: number;
  variant: "gate" | "cat" | "placement";
  subtitle: string;
}

// Initial realistic data from SRS Appendix A
const initialExamCountdowns: ExamCountdown[] = [
  {
    name: "GATE DA 2027",
    targetDate: "2027-02-07",
    daysRemaining: 116,
    variant: "gate",
    subtitle: "Data Science & AI",
  },
  {
    name: "CAT 2026",
    targetDate: "2026-11-29",
    daysRemaining: 46,
    variant: "cat",
    subtitle: "Management entrance",
  },
  {
    name: "Campus Placements",
    targetDate: "2026-10-25",
    daysRemaining: 11,
    variant: "placement",
    subtitle: "Resume & OA Phase",
  },
];

const initialTodayTasks: DashboardTask[] = [
  {
    id: "task-dsa-today",
    title: "DSA: Solve 2 Graph DP Problems (LeetCode Hard)",
    dueDate: "2026-10-14",
    durationMinutes: 75,
    priority: 5,
    status: "pending",
    goalId: "m-place-dsa",
    goalTitle: "NeetCode 75 & Advanced DSA",
    goalCategory: "placement",
    orderIndex: 0,
  },
  {
    id: "task-la-rev",
    title: "Linear Algebra: Eigenvalues & SVD Revision",
    dueDate: "2026-10-14",
    durationMinutes: 60,
    priority: 5,
    status: "pending",
    goalId: "m-gate-la",
    goalTitle: "GATE DA: Linear Algebra",
    goalCategory: "exam",
    orderIndex: 1,
  },
  {
    id: "task-nids-cr",
    title: "NIDS: PyTorch Attention Module Code Review",
    dueDate: "2026-10-14",
    durationMinutes: 45,
    priority: 4,
    status: "pending",
    goalId: "m-nids-model",
    goalTitle: "NIDS Deep Learning Project",
    goalCategory: "project",
    orderIndex: 2,
  },
  {
    id: "task-resume-update",
    title: "Resume: Update Project Section & Quantify Metrics",
    dueDate: "2026-10-14",
    durationMinutes: 45,
    priority: 4,
    status: "pending",
    goalId: "m-place-resume",
    goalTitle: "Placements Preparation",
    goalCategory: "placement",
    orderIndex: 3,
  },
  {
    id: "task-gym-session",
    title: "Gym: Upper Body Push & Core Workout",
    dueDate: "2026-10-14",
    durationMinutes: 60,
    priority: 4,
    status: "completed",
    goalId: "m-fit-gym",
    goalTitle: "Physical Fitness",
    goalCategory: "life",
    isFixed: true,
    fixedStart: "18:00",
    orderIndex: 4,
  },
  {
    id: "task-gate-prob-pyq",
    title: "Probability: Conditional Distributions PYQ Practice",
    dueDate: "2026-10-14",
    durationMinutes: 60,
    priority: 3,
    status: "pending",
    goalId: "m-gate-prob",
    goalTitle: "GATE DA: Probability & Stats",
    goalCategory: "exam",
    orderIndex: 5,
  },
  {
    id: "task-daily-reading",
    title: "Research Reading: Graph Neural Networks for Botnet Detection",
    dueDate: "2026-10-14",
    durationMinutes: 30,
    priority: 3,
    status: "pending",
    goalId: "m-iot-exp",
    goalTitle: "IoT Botnet Research Paper",
    goalCategory: "project",
    isFixed: true,
    fixedStart: "22:00",
    orderIndex: 6,
  },
];

const initialOverdueTasks: DashboardTask[] = [
  {
    id: "task-dbms-sql",
    title: "DBMS: Complex SQL Window Functions Practice",
    dueDate: "2026-10-13",
    durationMinutes: 45,
    priority: 4,
    status: "pending",
    goalId: "m-place-cs",
    goalTitle: "Core CS Revision",
    goalCategory: "placement",
    orderIndex: 7,
  },
];

const initialHabits: DashboardHabit[] = [
  {
    id: "habit-dsa",
    title: "Daily DSA Problem",
    completed: true,
    streak: 6,
    targetPerWeek: 7,
    completedThisWeek: 6,
    iconName: "code",
  },
  {
    id: "habit-gym",
    title: "Strength & Workout Session",
    completed: true,
    streak: 4,
    targetPerWeek: 4,
    completedThisWeek: 3,
    iconName: "dumbbell",
  },
  {
    id: "habit-revision",
    title: "Active Recall & Revision Block",
    completed: false,
    streak: 5,
    targetPerWeek: 7,
    completedThisWeek: 5,
    iconName: "sparkles",
  },
  {
    id: "habit-reading",
    title: "Technical Paper / Documentation Reading",
    completed: false,
    streak: 7,
    targetPerWeek: 7,
    completedThisWeek: 5,
    iconName: "book",
  },
];

const goalCategoryStyles: Record<GoalCategory, { label: string; badgeClass: string; dotClass: string }> = {
  exam: {
    label: "Exam",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800",
    dotClass: "bg-indigo-500",
  },
  placement: {
    label: "Placement",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
    dotClass: "bg-emerald-500",
  },
  project: {
    label: "Project",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
    dotClass: "bg-amber-500",
  },
  life: {
    label: "Life",
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
    dotClass: "bg-sky-500",
  },
  daily: {
    label: "Daily",
    badgeClass: "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800",
    dotClass: "bg-slate-500",
  },
};

const priorityConfig: Record<number, { label: string; color: string; border: string }> = {
  5: { label: "P5 Urgent", color: "bg-rose-500", border: "border-rose-300" },
  4: { label: "P4 High", color: "bg-amber-500", border: "border-amber-300" },
  3: { label: "P3 Medium", color: "bg-blue-500", border: "border-blue-300" },
  2: { label: "P2 Low", color: "bg-slate-400", border: "border-slate-200" },
  1: { label: "P1 Minimal", color: "bg-slate-300", border: "border-slate-200" },
};

function formatMinutes(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

function calculateDaysRemaining(targetDateStr: string): number {
  const target = new Date(targetDateStr);
  const now = new Date();
  target.setHours(0, 0, 0, 0);
  now.setHours(0, 0, 0, 0);
  const diffTime = target.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
}

export default function TodayDashboardPage() {
  const {
    tasks: storedTasks,
    addTask: addStoredTask,
    toggleTask: toggleStoredTask,
    deleteTask: deleteStoredTask,
    habits: storedHabits,
    exams: storedExams,
  } = useLifeOS();

  const router = useRouter();
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  const [currentDateFormatted, setCurrentDateFormatted] = useState<string>("");

  React.useEffect(() => {
    const now = new Date();
    setCurrentDateFormatted(
      now.toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    );
  }, []);

  // Map persistent tasks
  const tasks: DashboardTask[] = storedTasks.map((t) => ({
    id: t.id,
    title: t.title,
    dueDate: t.dueDate || new Date().toISOString().split("T")[0],
    durationMinutes: t.durationMinutes,
    priority: t.priority,
    status: t.status,
    goalId: t.goalId || "daily",
    goalTitle: t.notes || "General Focus",
    goalCategory: "daily" as GoalCategory,
    orderIndex: t.orderIndex,
  }));

  const overdueTasks: DashboardTask[] = [];

  // Persistent exam countdowns
  const examCountdowns: ExamCountdown[] = storedExams.map((exam) => ({
    name: exam.title,
    targetDate: exam.targetDate,
    daysRemaining: exam.daysRemaining,
    variant: exam.title.toLowerCase().includes("gate")
      ? "gate"
      : exam.title.toLowerCase().includes("cat")
      ? "cat"
      : "placement",
    subtitle: exam.subtitle,
  }));

  // Persistent habits
  const habits: DashboardHabit[] = storedHabits.map((h) => ({
    id: h.id,
    title: h.title,
    completed: false,
    streak: 0,
    targetPerWeek: h.targetPerWeek,
    completedThisWeek: 0,
    iconName: "sparkles",
  }));

  // Quick Add Form State
  const [newTitle, setNewTitle] = useState("");
  const [newDuration, setNewDuration] = useState("45");
  const [newPriority, setNewPriority] = useState("4");
  const [newGoal, setNewGoal] = useState<{ id: string; title: string; category: GoalCategory }>({
    id: "general-focus",
    title: "General Focus",
    category: "daily",
  });
  const [newIsTopPriority, setNewIsTopPriority] = useState(false);

  // Time calculations
  const totalCapacityMinutes = 480; // 8 hours capacity
  const bufferMinutes = 96; // 20% reserved buffer

  const plannedMinutes = tasks.reduce((acc, t) => acc + t.durationMinutes, 0);
  const completedMinutes = tasks
    .filter((t) => t.status === "completed")
    .reduce((acc, t) => acc + t.durationMinutes, 0);
  const remainingPlanned = Math.max(0, plannedMinutes - completedMinutes);

  const budgetProgressPercent = Math.min(100, Math.round((plannedMinutes / totalCapacityMinutes) * 100));

  // Toggle task completion
  const handleToggleTask = (taskId: string) => {
    toggleStoredTask(taskId);
  };

  // Toggle habit
  const handleToggleHabit = (habitId: string) => {
    // Habits toggle locally
  };

  // Move overdue task to today
  const handleRescheduleOverdue = (taskId: string) => {};

  // Dismiss overdue task
  const handleDismissOverdue = (taskId: string) => {};

  // Quick Add submit
  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    addStoredTask({
      title: newTitle.trim(),
      durationMinutes: parseInt(newDuration, 10) || 45,
      priority: parseInt(newPriority, 10) || 4,
      notes: newGoal.title,
    });

    setNewTitle("");
    setNewDuration("45");
    setNewPriority("4");
    setNewIsTopPriority(false);
    setIsQuickAddOpen(false);
  };

  // Top 3 priorities (highest priority, then pending first)
  const topPriorities = [...tasks]
    .sort((a, b) => {
      // Pending tasks first
      if (a.status === "completed" && b.status !== "completed") return 1;
      if (a.status !== "completed" && b.status === "completed") return -1;
      // Then higher priority first
      return b.priority - a.priority;
    })
    .slice(0, 3);

  const completedCount = tasks.filter((t) => t.status === "completed").length;

  return (
    <div className="relative px-3.5 py-4 space-y-5 pb-24 max-w-lg mx-auto">
      {/* 1. Header & Date Display */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setIsCalendarOpen(true)}
            className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors uppercase tracking-wider group cursor-pointer"
            title="Click to jump to date"
          >
            <Calendar className="h-3.5 w-3.5 text-primary/80 group-hover:text-primary group-hover:scale-110 transition-transform" />
            <span suppressHydrationWarning className="underline-offset-4 group-hover:underline">
              {currentDateFormatted || "Today"}
            </span>
            <span className="text-[10px] text-primary font-normal bg-primary/10 px-1.5 py-0.2 rounded capitalize">
              date
            </span>
          </button>
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsAIAssistantOpen(true)}
              className="h-6 px-2 text-[11px] gap-1 border-primary/30 bg-primary/5 hover:bg-primary/10 text-primary font-medium"
            >
              <Sparkles className="size-3" />
              <span>AI Plan</span>
            </Button>
            <Badge variant="outline" className="text-[11px] font-normal px-2 py-0 h-5">
              Day 42 of 90
            </Badge>
          </div>
        </div>
        <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Today&apos;s Focus
        </h1>
        <p className="text-xs text-muted-foreground">
          {completedCount} of {tasks.length} tasks completed • {formatMinutes(remainingPlanned)} left to do
        </p>
      </div>

      {/* 2. Exam Countdown Chips */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-muted-foreground font-medium px-0.5">
          <span className="flex items-center gap-1">
            <GraduationCap className="h-3.5 w-3.5 text-primary" /> Key Milestones
          </span>
          <span className="text-[10px]">Target 2026–2027</span>
        </div>
        {examCountdowns.length > 0 ? (
          <div className="grid grid-cols-3 gap-2">
            {examCountdowns.map((exam) => (
              <div
                key={exam.name}
                className={cn(
                  "flex flex-col justify-between p-2.5 rounded-xl border text-left transition-all",
                  exam.variant === "gate" &&
                    "bg-gradient-to-br from-indigo-50/80 to-indigo-100/40 border-indigo-200/80 dark:from-indigo-950/40 dark:to-indigo-900/20 dark:border-indigo-800/60",
                  exam.variant === "cat" &&
                    "bg-gradient-to-br from-amber-50/80 to-amber-100/40 border-amber-200/80 dark:from-amber-950/40 dark:to-amber-900/20 dark:border-amber-800/60",
                  exam.variant === "placement" &&
                    "bg-gradient-to-br from-emerald-50/80 to-emerald-100/40 border-emerald-200/80 dark:from-emerald-950/40 dark:to-emerald-900/20 dark:border-emerald-800/60"
                )}
              >
                <span className="text-[11px] font-semibold text-foreground truncate">{exam.name}</span>
                <div className="mt-1 flex items-baseline gap-1">
                  <span className="text-lg font-bold tracking-tight text-foreground">
                    {exam.daysRemaining}
                  </span>
                  <span className="text-[10px] text-muted-foreground">days</span>
                </div>
                <span className="text-[9px] text-muted-foreground/90 truncate mt-0.5">
                  {exam.subtitle}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <Link
            href="/exams"
            className="flex items-center justify-between p-2.5 rounded-xl border border-dashed hover:border-primary/50 bg-muted/20 text-xs text-muted-foreground transition-colors group"
          >
            <span className="flex items-center gap-1.5">
              <Plus className="size-3.5 text-primary" />
              <span>Track target exams (e.g. GATE, CAT, GRE, Placements)</span>
            </span>
            <ArrowRight className="size-3 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        )}
      </div>

      {/* 3. Overdue Tasks Alert (if any) */}
      {overdueTasks.length > 0 && (
        <Card className="border-amber-300/80 bg-amber-50/60 dark:bg-amber-950/20 dark:border-amber-800/80 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300">
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <span className="text-xs font-semibold">
                {overdueTasks.length} Overdue Task{overdueTasks.length > 1 ? "s" : ""}
              </span>
            </div>
            <Badge variant="destructive" className="text-[10px] px-1.5 py-0 h-4 bg-amber-600 text-white border-0">
              Action Required
            </Badge>
          </div>

          <div className="space-y-2 pt-1">
            {overdueTasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between gap-2 bg-background/90 p-2 rounded-lg border border-amber-200 dark:border-amber-900/60 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-foreground truncate">{task.title}</p>
                  <p className="text-[10px] text-muted-foreground">
                    Due {task.dueDate} • {task.durationMinutes}m • {task.goalTitle}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    size="xs"
                    variant="outline"
                    className="text-[10px] h-6 px-2 bg-amber-100 hover:bg-amber-200 border-amber-300 text-amber-900 dark:bg-amber-900/50 dark:text-amber-100"
                    onClick={() => handleRescheduleOverdue(task.id)}
                  >
                    + Today
                  </Button>
                  <Button
                    size="xs"
                    variant="ghost"
                    className="text-[10px] h-6 px-1.5 text-muted-foreground hover:text-foreground"
                    onClick={() => handleDismissOverdue(task.id)}
                  >
                    Skip
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 4. Top 3 Priorities Section (Prominent) */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Flame className="h-4 w-4 text-rose-500 fill-rose-500/20" />
            <h2 className="text-sm font-semibold text-foreground">Top 3 Priorities</h2>
          </div>
          <span className="text-[11px] text-muted-foreground">Focus first</span>
        </div>

        {topPriorities.length > 0 ? (
          <div className="space-y-2">
            {topPriorities.map((task, index) => {
              const isDone = task.status === "completed";
              const categoryMeta = goalCategoryStyles[task.goalCategory];

              return (
                <Card
                  key={task.id}
                  className={cn(
                    "p-3.5 transition-all relative overflow-hidden border shadow-xs",
                    isDone
                      ? "bg-muted/40 border-muted opacity-75"
                      : "bg-card border-border hover:border-primary/40"
                  )}
                >
                  {/* Left rank accent stripe */}
                  <div
                    className={cn(
                      "absolute left-0 top-0 bottom-0 w-1",
                      isDone
                        ? "bg-muted"
                        : index === 0
                        ? "bg-rose-500"
                        : index === 1
                        ? "bg-amber-500"
                        : "bg-indigo-500"
                    )}
                  />

                  <div className="flex items-start gap-3 pl-1.5">
                    {/* Priority Rank Badge */}
                    <div
                      className={cn(
                        "flex items-center justify-center size-5 rounded-full text-[10px] font-bold shrink-0 mt-0.5",
                        isDone
                          ? "bg-muted text-muted-foreground"
                          : index === 0
                          ? "bg-rose-100 text-rose-700 dark:bg-rose-950/80 dark:text-rose-300"
                          : index === 1
                          ? "bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-300"
                          : "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300"
                      )}
                    >
                      #{index + 1}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className={cn(
                            "text-[10px] font-medium px-1.5 py-0.5 rounded-md border",
                            categoryMeta.badgeClass
                          )}
                        >
                          {task.goalTitle}
                        </span>
                        <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {formatMinutes(task.durationMinutes)}
                        </span>
                      </div>

                      <p
                        className={cn(
                          "text-xs font-semibold mt-1 text-foreground leading-snug line-clamp-2",
                          isDone && "line-through text-muted-foreground"
                        )}
                      >
                        {task.title}
                      </p>
                    </div>

                    {/* Toggle button */}
                    <button
                      type="button"
                      onClick={() => handleToggleTask(task.id)}
                      aria-label={`Mark ${task.title} as ${isDone ? "incomplete" : "complete"}`}
                      className={cn(
                        "mt-0.5 shrink-0 size-6 rounded-md border flex items-center justify-center transition-colors cursor-pointer",
                        isDone
                          ? "bg-primary text-primary-foreground border-primary"
                          : "border-input hover:border-primary/60 bg-background"
                      )}
                    >
                      {isDone && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                    </button>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="p-6 border-dashed border-2 text-center space-y-3 bg-muted/20">
            <div className="size-11 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
              <Sparkles className="size-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-foreground">Clean Slate — Day Starts at Zero</h3>
              <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                No tasks yet for today. Add what you want to achieve or let LifeOS AI break down your study goals.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-1">
              <Button size="sm" onClick={() => setIsQuickAddOpen(true)} className="gap-1 text-xs h-8">
                <Plus className="size-3.5" /> Add First Task
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsAIAssistantOpen(true)}
                className="gap-1 text-xs h-8"
              >
                <Bot className="size-3.5 text-primary" /> Ask AI to Break Down
              </Button>
            </div>
          </Card>
        )}
      </section>

      {/* 5. Time Budget Bar */}
      <Card className="p-3.5 space-y-2.5 bg-card/60 backdrop-blur-xs">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-medium text-foreground">
            <Clock className="h-3.5 w-3.5 text-primary" />
            <span>Daily Time Budget</span>
          </div>
          <span className="text-muted-foreground font-semibold tabular-nums text-xs">
            {formatMinutes(plannedMinutes)} / {formatMinutes(totalCapacityMinutes)} planned
          </span>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1">
          <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full transition-all duration-300 rounded-full",
                budgetProgressPercent > 100
                  ? "bg-destructive"
                  : budgetProgressPercent > 85
                  ? "bg-amber-500"
                  : "bg-primary"
              )}
              style={{ width: `${Math.min(100, budgetProgressPercent)}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-0.5">
            <span className="flex items-center gap-1">
              <span className="size-1.5 rounded-full bg-primary inline-block" />
              {budgetProgressPercent}% allocated
            </span>
            <span>
              {formatMinutes(Math.max(0, totalCapacityMinutes - plannedMinutes))} free capacity
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between text-[10px] text-muted-foreground/80 bg-muted/40 px-2.5 py-1.5 rounded-lg border border-border/50">
          <span>Protected buffer: {formatMinutes(bufferMinutes)} (20%)</span>
          <span className="text-foreground/80 font-medium">
            Done today: {formatMinutes(completedMinutes)}
          </span>
        </div>
      </Card>

      {/* 6. Ordered Task List for Today */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Target className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold text-foreground">All Tasks for Today</h2>
            <Badge variant="secondary" className="text-[10px] h-4.5 px-1.5">
              {tasks.length}
            </Badge>
          </div>
          <span className="text-[11px] text-muted-foreground">Order of execution</span>
        </div>

        <div className="space-y-1.5">
          {tasks.map((task, idx) => {
            const isDone = task.status === "completed";
            const priorityInfo = priorityConfig[task.priority] || priorityConfig[3];
            const categoryMeta = goalCategoryStyles[task.goalCategory];

            return (
              <div
                key={task.id}
                className={cn(
                  "group flex items-center gap-2.5 p-2.5 rounded-xl border bg-card transition-all",
                  isDone
                    ? "bg-muted/20 border-border/60 opacity-65"
                    : "hover:border-primary/40 hover:shadow-2xs"
                )}
              >
                {/* Custom Checkbox click target */}
                <button
                  type="button"
                  onClick={() => handleToggleTask(task.id)}
                  aria-label={`Toggle ${task.title}`}
                  className={cn(
                    "size-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer",
                    isDone
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-input bg-background hover:border-primary/70"
                  )}
                >
                  {isDone && <Check className="h-3 w-3 stroke-[3]" />}
                </button>

                {/* Priority dot */}
                <span
                  title={priorityInfo.label}
                  className={cn(
                    "size-2 rounded-full shrink-0",
                    isDone ? "bg-muted-foreground/40" : priorityInfo.color
                  )}
                />

                {/* Task Details */}
                <div className="flex-1 min-w-0">
                  <p
                    className={cn(
                      "text-xs font-medium text-foreground truncate",
                      isDone && "line-through text-muted-foreground"
                    )}
                  >
                    {task.title}
                  </p>
                  <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-muted-foreground">
                    <span
                      className={cn(
                        "px-1 py-0.2 rounded border text-[9px] font-normal truncate max-w-[130px]",
                        categoryMeta.badgeClass
                      )}
                    >
                      {task.goalTitle}
                    </span>
                    {task.fixedStart && (
                      <span className="font-mono text-primary/80 font-medium">
                        @{task.fixedStart}
                      </span>
                    )}
                  </div>
                </div>

                {/* Duration Badge */}
                <Badge
                  variant="outline"
                  className={cn(
                    "text-[10px] shrink-0 font-normal px-1.5 py-0 h-5",
                    isDone && "text-muted-foreground/60"
                  )}
                >
                  {formatMinutes(task.durationMinutes)}
                </Badge>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. Habit Checklist */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <RotateCcw className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <h2 className="text-sm font-semibold text-foreground">Habit Checklist</h2>
          </div>
          <span className="text-[11px] text-muted-foreground">
            {habits.filter((h) => h.completed).length} / {habits.length} done
          </span>
        </div>

        {habits.length > 0 ? (
          <Card className="divide-y divide-border/60 overflow-hidden p-0 border">
            {habits.map((habit) => {
              const isCompleted = habit.completed;

              return (
                <div
                  key={habit.id}
                  onClick={() => handleToggleHabit(habit.id)}
                  className={cn(
                    "flex items-center justify-between p-3 gap-2.5 cursor-pointer transition-colors select-none",
                    isCompleted ? "bg-muted/15" : "hover:bg-muted/30"
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={cn(
                        "size-5 rounded-md border flex items-center justify-center shrink-0 transition-colors",
                        isCompleted
                          ? "bg-emerald-600 text-white border-emerald-600"
                          : "border-input bg-background"
                      )}
                    >
                      {isCompleted && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>

                    <div className="min-w-0">
                      <p
                        className={cn(
                          "text-xs font-medium text-foreground truncate",
                          isCompleted && "text-muted-foreground line-through"
                        )}
                      >
                        {habit.title}
                      </p>
                      <p className="text-[10px] text-muted-foreground">
                        {habit.completedThisWeek}/{habit.targetPerWeek} this week
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 text-amber-600 dark:text-amber-400 font-medium text-[11px]">
                    <Flame className="h-3.5 w-3.5 fill-amber-500/20" />
                    <span>{habit.streak}d streak</span>
                  </div>
                </div>
              );
            })}
          </Card>
        ) : (
          <Link
            href="/habits"
            className="flex items-center justify-between p-3 rounded-xl border border-dashed hover:border-primary/50 bg-muted/20 text-xs text-muted-foreground transition-colors group"
          >
            <span className="flex items-center gap-1.5">
              <Plus className="size-3.5 text-primary" />
              <span>Track your first daily habit (e.g. DSA Practice, Gym, Revision)</span>
            </span>
            <ArrowRight className="size-3 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        )}
      </section>

      {/* 8. Floating Quick-Add Button */}
      <button
        type="button"
        onClick={() => setIsQuickAddOpen(true)}
        aria-label="Quick Add Task"
        className="fixed bottom-20 right-4 z-40 size-13 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:bg-primary/90 active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:right-[max(1rem,calc(50%-240px+1rem))]"
      >
        <Plus className="h-6 w-6 stroke-[2.5]" />
      </button>

      {/* Quick Add Dialog */}
      <Dialog open={isQuickAddOpen} onOpenChange={setIsQuickAddOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleCreateTask}>
            <DialogHeader>
              <DialogTitle>Quick Add Task</DialogTitle>
              <DialogDescription>
                Add a task to today&apos;s schedule with estimated duration and priority.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3.5 py-3">
              {/* Task Title */}
              <div className="space-y-1">
                <label htmlFor="task-title" className="text-xs font-medium text-foreground">
                  Task Title
                </label>
                <Input
                  id="task-title"
                  placeholder="e.g. Practice 3 CAT DILR sets"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  autoFocus
                  required
                />
              </div>

              {/* Goal Selection */}
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Linked Goal</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { id: "m-place-dsa", title: "Placements / DSA", category: "placement" as GoalCategory },
                    { id: "goal-gate-da", title: "GATE DA 2027", category: "exam" as GoalCategory },
                    { id: "goal-cat", title: "CAT 2026", category: "exam" as GoalCategory },
                    { id: "goal-nids", title: "NIDS ML Project", category: "project" as GoalCategory },
                    { id: "goal-paper", title: "Research Paper", category: "project" as GoalCategory },
                    { id: "goal-life", title: "Personal / Fitness", category: "life" as GoalCategory },
                  ].map((g) => (
                    <button
                      type="button"
                      key={g.id}
                      onClick={() => setNewGoal(g)}
                      className={cn(
                        "text-left p-1.5 rounded-lg border text-[11px] truncate transition-colors",
                        newGoal.id === g.id
                          ? "border-primary bg-primary/10 text-primary font-medium"
                          : "border-border text-muted-foreground hover:bg-muted/50"
                      )}
                    >
                      {g.title}
                    </button>
                  ))}
                </div>
              </div>

              {/* Duration and Priority */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="task-duration" className="text-xs font-medium text-foreground">
                    Duration
                  </label>
                  <select
                    id="task-duration"
                    value={newDuration}
                    onChange={(e) => setNewDuration(e.target.value)}
                    className="w-full h-8 rounded-lg border border-input bg-transparent px-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="15">15 minutes</option>
                    <option value="30">30 minutes</option>
                    <option value="45">45 minutes</option>
                    <option value="60">1 hour (60m)</option>
                    <option value="75">1h 15m (75m)</option>
                    <option value="90">1h 30m (90m)</option>
                    <option value="120">2 hours (120m)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="task-priority" className="text-xs font-medium text-foreground">
                    Priority
                  </label>
                  <select
                    id="task-priority"
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value)}
                    className="w-full h-8 rounded-lg border border-input bg-transparent px-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    <option value="5">P5 — Critical</option>
                    <option value="4">P4 — High</option>
                    <option value="3">P3 — Medium</option>
                    <option value="2">P2 — Low</option>
                  </select>
                </div>
              </div>

              {/* Top Priority Checkbox */}
              <label className="flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={newIsTopPriority}
                  onChange={(e) => setNewIsTopPriority(e.target.checked)}
                  className="size-4 rounded border-input text-primary accent-primary"
                />
                <span>Set as #1 Top Priority for today</span>
              </label>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsQuickAddOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={!newTitle.trim()}>
                Add Task
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* AI Assistant Sheet/Modal */}
      <AIAssistantModal open={isAIAssistantOpen} onOpenChange={setIsAIAssistantOpen} />

      {/* Calendar Picker to Jump to Any Date */}
      <CalendarPickerModal
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        selectedDate={selectedDate}
        onSelectDate={(newDate) => {
          setSelectedDate(newDate);
          if (!isToday(newDate)) {
            const dateStr = format(newDate, "yyyy-MM-dd");
            router.push(`/planner?date=${dateStr}`);
          }
        }}
        title="Jump to Date"
      />
    </div>
  );
}
