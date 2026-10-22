"use client";

import * as React from "react";
import { useState, useTransition } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pin,
  PinOff,
  Sparkles,
  AlertTriangle,
  GripVertical,
  Plus,
  ArrowUpDown,
  ChevronUp,
  ChevronDown,
  RotateCcw,
  Check,
  X,
  Coffee,
  Lock,
  Layers,
  Edit2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import type { GoalCategory } from "@/types";
import {
  generateDailyPlan,
  scoreTask,
  type PlannerTask,
  type PlannerGoal,
  type PlannerConfig,
  type TimeSlot,
} from "@/lib/planner";
import { mockGoals } from "@/data/seed";
import { useLifeOS } from "@/lib/lifeos-store";
import { CalendarPickerModal } from "@/components/calendar-picker";
import { format, addDays, subDays, isToday, parseISO, isValid } from "date-fns";

interface ScheduledItem {
  id: string;
  taskId: string;
  title: string;
  goalTitle: string;
  goalCategory: GoalCategory;
  startAt: string; // HH:mm
  endAt: string; // HH:mm
  durationMinutes: number;
  pinned: boolean;
  isFixed?: boolean;
  priority: number;
  orderIndex: number;
}

interface UnscheduledTask {
  id: string;
  title: string;
  goalTitle: string;
  goalCategory: GoalCategory;
  durationMinutes: number;
  priority: number;
}

// Initial realistic timeline data for Wednesday, 14 Oct 2026
const initialScheduledItems: ScheduledItem[] = [
  {
    id: "item-1",
    taskId: "task-dsa-today",
    title: "DSA: Solve 2 Graph DP Problems (LeetCode Hard)",
    goalTitle: "NeetCode 75 & Advanced DSA",
    goalCategory: "placement",
    startAt: "08:30",
    endAt: "09:45",
    durationMinutes: 75,
    pinned: true,
    priority: 5,
    orderIndex: 0,
  },
  {
    id: "item-2",
    taskId: "task-la-rev",
    title: "Linear Algebra: Eigenvalues & SVD Revision",
    goalTitle: "GATE DA: Linear Algebra",
    goalCategory: "exam",
    startAt: "10:15",
    endAt: "11:15",
    durationMinutes: 60,
    pinned: false,
    priority: 5,
    orderIndex: 1,
  },
  {
    id: "item-3",
    taskId: "task-nids-cr",
    title: "NIDS: PyTorch Attention Module Code Review",
    goalTitle: "NIDS Deep Learning Project",
    goalCategory: "project",
    startAt: "14:00",
    endAt: "14:45",
    durationMinutes: 45,
    pinned: false,
    priority: 4,
    orderIndex: 2,
  },
  {
    id: "item-4",
    taskId: "task-resume-update",
    title: "Resume: Update Project Section & Quantify Metrics",
    goalTitle: "Placements Preparation",
    goalCategory: "placement",
    startAt: "15:30",
    endAt: "16:15",
    durationMinutes: 45,
    pinned: false,
    priority: 4,
    orderIndex: 3,
  },
  {
    id: "item-5",
    taskId: "task-gym-session",
    title: "Gym: Upper Body Push & Core Workout",
    goalTitle: "Physical Fitness",
    goalCategory: "life",
    startAt: "18:00",
    endAt: "19:00",
    durationMinutes: 60,
    pinned: true,
    isFixed: true,
    priority: 4,
    orderIndex: 4,
  },
  {
    id: "item-6",
    taskId: "task-gate-prob-pyq",
    title: "Probability: Conditional Distributions PYQ Practice",
    goalTitle: "GATE DA: Probability & Stats",
    goalCategory: "exam",
    startAt: "20:00",
    endAt: "21:00",
    durationMinutes: 60,
    pinned: false,
    priority: 3,
    orderIndex: 5,
  },
  {
    id: "item-7",
    taskId: "task-daily-reading",
    title: "Research Reading: Graph Neural Networks for Botnet Detection",
    goalTitle: "IoT Botnet Research Paper",
    goalCategory: "project",
    startAt: "22:00",
    endAt: "22:30",
    durationMinutes: 30,
    pinned: true,
    isFixed: true,
    priority: 3,
    orderIndex: 6,
  },
];

const initialUnscheduledTasks: UnscheduledTask[] = [
  {
    id: "task-dbms-sql",
    title: "DBMS: Complex SQL Window Functions Practice",
    goalTitle: "Core CS Revision",
    goalCategory: "placement",
    durationMinutes: 45,
    priority: 4,
  },
  {
    id: "task-cat-dilr",
    title: "CAT DILR: Matrix Arrangement & Tournament Sets",
    goalTitle: "CAT 2026 Preparation",
    goalCategory: "exam",
    durationMinutes: 45,
    priority: 4,
  },
  {
    id: "task-lc-tools",
    title: "LangGraph: Implement ToolNode with Custom Tools",
    goalTitle: "Agentic AI Projects",
    goalCategory: "project",
    durationMinutes: 60,
    priority: 3,
  },
];

const categoryBadgeClass: Record<GoalCategory, string> = {
  exam: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800",
  placement: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
  project: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
  life: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
  daily: "bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:border-slate-800",
};

// Helper: add minutes to HH:mm
function addMinutesToTime(timeStr: string, minutesToAdd: number): string {
  const [hStr, mStr] = timeStr.split(":");
  let totalM = parseInt(hStr, 10) * 60 + parseInt(mStr, 10) + minutesToAdd;
  totalM = totalM % (24 * 60);
  const h = Math.floor(totalM / 60);
  const m = totalM % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
}

// Helper: format duration in clean string
function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export default function DailyPlannerPage() {
  const { tasks: storedTasks } = useLifeOS();
  const [items, setItems] = useState<ScheduledItem[]>([]);
  const [unscheduled, setUnscheduled] = useState<UnscheduledTask[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [regenerateSuccessNotice, setRegenerateSuccessNotice] = useState<string | null>(null);

  // Sync date from URL param if present (e.g. /planner?date=2026-10-23)
  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const param = new URLSearchParams(window.location.search).get("date");
      if (param) {
        const parsed = parseISO(param);
        if (isValid(parsed)) {
          setSelectedDate(parsed);
        }
      }
    }
  }, []);

  React.useEffect(() => {
    if (storedTasks.length === 0) {
      setItems([]);
      setUnscheduled([]);
      return;
    }

    const selectedDateStr = format(selectedDate, "yyyy-MM-dd");
    // Match tasks for this day or tasks without fixed due dates
    const dayTasks = storedTasks.filter((t) => {
      if (!t.dueDate) return true;
      return t.dueDate.startsWith(selectedDateStr);
    });

    const activeList = dayTasks.length > 0 ? dayTasks : storedTasks;

    let currentStart = "08:00";
    const mapped: ScheduledItem[] = activeList.map((t, idx) => {
      const end = addMinutesToTime(currentStart, t.durationMinutes);
      const item: ScheduledItem = {
        id: t.id,
        taskId: t.id,
        title: t.title,
        durationMinutes: t.durationMinutes,
        startAt: currentStart,
        endAt: end,
        pinned: false,
        isFixed: false,
        goalTitle: t.notes || "General Focus",
        goalCategory: "daily",
        priority: t.priority,
        orderIndex: idx,
      };
      currentStart = addMinutesToTime(end, 15);
      return item;
    });

    setItems(mapped);
  }, [storedTasks, selectedDate]);

  // Duration Edit Dialog
  const [editingItem, setEditingItem] = useState<ScheduledItem | null>(null);
  const [editDurationValue, setEditDurationValue] = useState("45");

  // Capacity calculations
  const totalCapacityMinutes = 480; // 8 hours net capacity
  const bufferPercent = 20;
  const reservedBufferMinutes = Math.round(totalCapacityMinutes * (bufferPercent / 100)); // 96 minutes

  const plannedMinutes = items.reduce((sum, item) => sum + item.durationMinutes, 0);
  const isOverloaded = plannedMinutes > totalCapacityMinutes;
  const overloadAmount = Math.max(0, plannedMinutes - totalCapacityMinutes);
  const capacityUsedPercent = Math.round((plannedMinutes / totalCapacityMinutes) * 100);

  // Toggle Pin Status
  const handleTogglePin = (itemId: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, pinned: !item.pinned } : item))
    );
  };

  // Move item Up
  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    setItems((prev) => {
      const copy = [...prev];
      const temp = copy[index - 1];
      copy[index - 1] = copy[index];
      copy[index] = temp;
      return copy.map((it, i) => ({ ...it, orderIndex: i }));
    });
  };

  // Move item Down
  const handleMoveDown = (index: number) => {
    if (index === items.length - 1) return;
    setItems((prev) => {
      const copy = [...prev];
      const temp = copy[index + 1];
      copy[index + 1] = copy[index];
      copy[index] = temp;
      return copy.map((it, i) => ({ ...it, orderIndex: i }));
    });
  };

  // Unschedule an item
  const handleUnscheduleItem = (itemId: string) => {
    const item = items.find((it) => it.id === itemId);
    if (!item) return;

    setItems((prev) => prev.filter((it) => it.id !== itemId));
    setUnscheduled((prev) => [
      ...prev,
      {
        id: item.taskId,
        title: item.title,
        goalTitle: item.goalTitle,
        goalCategory: item.goalCategory,
        durationMinutes: item.durationMinutes,
        priority: item.priority,
      },
    ]);
  };

  // Schedule an unscheduled task
  const handleScheduleTask = (task: UnscheduledTask) => {
    setUnscheduled((prev) => prev.filter((t) => t.id !== task.id));

    // Calculate start time based on last item or default to 11:30
    const lastItem = items[items.length - 1];
    let newStart = "11:30";
    if (lastItem) {
      newStart = addMinutesToTime(lastItem.endAt, 15);
    }
    const newEnd = addMinutesToTime(newStart, task.durationMinutes);

    const newItem: ScheduledItem = {
      id: `item-${Date.now()}`,
      taskId: task.id,
      title: task.title,
      goalTitle: task.goalTitle,
      goalCategory: task.goalCategory,
      startAt: newStart,
      endAt: newEnd,
      durationMinutes: task.durationMinutes,
      pinned: false,
      priority: task.priority,
      orderIndex: items.length,
    };

    setItems((prev) => [...prev, newItem]);
  };

  // Open Duration Editor
  const handleOpenDurationEdit = (item: ScheduledItem) => {
    setEditingItem(item);
    setEditDurationValue(item.durationMinutes.toString());
  };

  // Save Duration Edit
  const handleSaveDuration = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    const newDuration = parseInt(editDurationValue, 10);
    if (isNaN(newDuration) || newDuration <= 0) return;

    setItems((prev) =>
      prev.map((it) => {
        if (it.id === editingItem.id) {
          const newEnd = addMinutesToTime(it.startAt, newDuration);
          return {
            ...it,
            durationMinutes: newDuration,
            endAt: newEnd,
          };
        }
        return it;
      })
    );

    setEditingItem(null);
  };

  // Regenerate Plan using the deterministic planner algorithm (SRS §5)
  const handleRegeneratePlan = () => {
    setIsRegenerating(true);
    setRegenerateSuccessNotice(null);

    setTimeout(() => {
      // Build planner tasks from both current items and unscheduled
      const allPlannerTasks: PlannerTask[] = [
        ...items.map((it) => ({
          id: it.taskId,
          title: it.title,
          goalId: it.goalCategory === "exam" ? "goal-gate-da" : it.goalCategory === "placement" ? "goal-placements" : null,
          durationMinutes: it.durationMinutes,
          priority: it.priority,
          dueDate: "2026-10-14",
          isFixed: !!it.isFixed,
          fixedStart: it.isFixed ? it.startAt : null,
          deferCount: 0,
          status: "pending" as const,
          notes: "",
        })),
        ...unscheduled.map((u) => ({
          id: u.id,
          title: u.title,
          goalId: u.goalCategory === "exam" ? "goal-gate-da" : u.goalCategory === "placement" ? "goal-placements" : null,
          durationMinutes: u.durationMinutes,
          priority: u.priority,
          dueDate: "2026-10-14",
          isFixed: false,
          fixedStart: null,
          deferCount: 0,
          status: "pending" as const,
          notes: "",
        })),
      ];

      // Convert mockGoals to PlannerGoal format
      const plannerGoals: PlannerGoal[] = mockGoals.map((g) => ({
        id: g.id,
        title: g.title,
        category: g.category,
        importance: g.importance,
        targetDate: g.targetDate,
        dailyCapMinutes: g.dailyCapMinutes,
        status: g.status,
      }));

      // Keep map of pinned items with their time slot
      const pinnedMap = new Map<string, TimeSlot>();
      items.forEach((it) => {
        if (it.pinned && it.startAt && it.endAt) {
          pinnedMap.set(it.taskId, { start: it.startAt, end: it.endAt });
        }
      });

      const config: PlannerConfig = {
        wakeStart: "07:00",
        wakeEnd: "23:00",
        dailyCapacityMinutes: totalCapacityMinutes,
        bufferPercent,
        planDate: "2026-10-14",
      };

      const result = generateDailyPlan(allPlannerTasks, plannerGoals, config, pinnedMap);

      // Map back to ScheduledItem[]
      const newScheduledItems: ScheduledItem[] = result.scheduledItems.map((pi, idx) => {
        const existing = items.find((it) => it.taskId === pi.taskId) ||
          unscheduled.find((u) => u.id === pi.taskId);
        return {
          id: `item-${pi.taskId}-${idx}`,
          taskId: pi.taskId,
          title: pi.task.title,
          goalTitle: existing?.goalTitle || "General",
          goalCategory: (existing?.goalCategory || "daily") as GoalCategory,
          startAt: pi.timeSlot?.start || "08:30",
          endAt: pi.timeSlot?.end || "09:30",
          durationMinutes: pi.task.durationMinutes,
          pinned: pi.pinned,
          isFixed: pi.task.isFixed,
          priority: pi.task.priority,
          orderIndex: pi.orderIndex,
        };
      });

      // Map deferred items back to UnscheduledTask[]
      const newUnscheduled: UnscheduledTask[] = result.deferredItems.map((di) => {
        const existing = items.find((it) => it.taskId === di.taskId) ||
          unscheduled.find((u) => u.id === di.taskId);
        return {
          id: di.taskId,
          title: di.task.title,
          goalTitle: existing?.goalTitle || "General",
          goalCategory: (existing?.goalCategory || "daily") as GoalCategory,
          durationMinutes: di.task.durationMinutes,
          priority: di.task.priority,
        };
      });

      setItems(newScheduledItems);
      setUnscheduled(newUnscheduled);
      setIsRegenerating(false);

      if (result.isOverloaded || result.deferredItems.length > 0) {
        setRegenerateSuccessNotice(
          `Plan optimized with priority formula! ${result.deferredItems.length} lower-priority items moved to unscheduled pool to preserve buffer.`
        );
      } else {
        setRegenerateSuccessNotice(
          "Plan regenerated using deterministic priority scoring! Fixed and pinned tasks were preserved."
        );
      }

      setTimeout(() => {
        setRegenerateSuccessNotice(null);
      }, 5000);
    }, 400);
  };

  return (
    <div className="relative px-3.5 py-4 space-y-4 pb-28 max-w-lg mx-auto">
      {/* 1. Date Header with Prev/Next Controls & Direct Calendar Picker */}
      <div className="flex items-center justify-between bg-card p-2 rounded-xl border border-border shadow-2xs">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setSelectedDate((prev) => subDays(prev, 1))}
          aria-label="Previous Day"
          title="Previous Day"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <button
          type="button"
          onClick={() => setIsCalendarOpen(true)}
          className="text-center group hover:bg-muted/60 transition-colors px-3 py-1.5 rounded-lg cursor-pointer flex flex-col items-center"
        >
          <div className="flex items-center justify-center gap-1.5">
            <CalendarIcon className="h-3.5 w-3.5 text-primary group-hover:scale-110 transition-transform" />
            <span className="text-xs font-semibold text-foreground underline-offset-4 group-hover:underline" suppressHydrationWarning>
              {format(selectedDate, "EEEE, MMM d, yyyy")}
            </span>
            {isToday(selectedDate) && (
              <Badge variant="default" className="text-[10px] px-1.5 py-0 h-4">
                Today
              </Badge>
            )}
          </div>
          <span className="text-[10px] text-muted-foreground flex items-center justify-center gap-1">
            <span>Wake: 07:00 • Sleep: 23:00</span>
            <span className="text-primary font-medium">(Click to jump date)</span>
          </span>
        </button>

        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setSelectedDate((prev) => addDays(prev, 1))}
          aria-label="Next Day"
          title="Next Day"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <CalendarPickerModal
        isOpen={isCalendarOpen}
        onClose={() => setIsCalendarOpen(false)}
        selectedDate={selectedDate}
        onSelectDate={(newDate) => setSelectedDate(newDate)}
        title="Jump to Planner Date"
      />

      {/* 2. Overload Warning Banner (when planned > totalCapacityMinutes) */}
      {isOverloaded && (
        <Card className="border-destructive bg-destructive/10 dark:bg-destructive/20 p-3 space-y-1.5 animate-in fade-in-50">
          <div className="flex items-center gap-2 text-destructive font-semibold text-xs">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Capacity Overloaded by {formatDuration(overloadAmount)}!</span>
          </div>
          <p className="text-[11px] text-muted-foreground leading-relaxed">
            You planned {formatDuration(plannedMinutes)} out of your {formatDuration(totalCapacityMinutes)} capacity.
            This infringes upon your reserved buffer. Trim durations or tap &apos;Regenerate Plan&apos;.
          </p>
        </Card>
      )}

      {/* 3. Time Budget Summary Bar */}
      <Card className="p-3.5 space-y-2.5 bg-card/60">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-medium text-foreground">
            <Clock className="h-3.5 w-3.5 text-primary" />
            <span>Time Budget Summary</span>
          </div>
          <div className="text-right">
            <span
              className={cn(
                "font-semibold tabular-nums text-xs",
                isOverloaded ? "text-destructive font-bold" : "text-foreground"
              )}
            >
              {formatDuration(plannedMinutes)} / {formatDuration(totalCapacityMinutes)}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-1">
          <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full transition-all duration-300 rounded-full",
                isOverloaded
                  ? "bg-destructive"
                  : capacityUsedPercent > 85
                  ? "bg-amber-500"
                  : "bg-primary"
              )}
              style={{ width: `${Math.min(100, capacityUsedPercent)}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-0.5">
            <span className="tabular-nums">
              {capacityUsedPercent}% capacity {isOverloaded ? "(exceeded)" : "planned"}
            </span>
            <span className="tabular-nums">
              {isOverloaded
                ? `+${formatDuration(overloadAmount)} over`
                : `${formatDuration(totalCapacityMinutes - plannedMinutes)} unallocated`}
            </span>
          </div>
        </div>

        {/* Buffer Time Indicator */}
        <div className="flex items-center justify-between text-[10px] bg-muted/40 px-2.5 py-1.5 rounded-lg border border-border/60">
          <span className="flex items-center gap-1 text-muted-foreground">
            <Coffee className="h-3 w-3 text-amber-500" />
            <span>Buffer reserved: {formatDuration(reservedBufferMinutes)} ({bufferPercent}%)</span>
          </span>
          <span className="text-foreground font-medium">
            {items.filter((i) => i.pinned).length} tasks pinned
          </span>
        </div>
      </Card>

      {/* Regeneration Notice Toast */}
      {regenerateSuccessNotice && (
        <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs">
          <Check className="h-4 w-4 shrink-0 stroke-[2.5]" />
          <span>{regenerateSuccessNotice}</span>
        </div>
      )}

      {/* 4. Action Row: Regenerate Plan Button */}
      <div className="flex items-center justify-between pt-1">
        <div>
          <h2 className="text-sm font-semibold text-foreground">Timeline Schedule</h2>
          <p className="text-[10px] text-muted-foreground">
            {items.length} scheduled blocks • Chronological
          </p>
        </div>

        <Button
          size="sm"
          variant="outline"
          className="text-xs h-8 gap-1.5 bg-card hover:bg-muted font-medium border-primary/20 hover:border-primary/50 shadow-2xs"
          onClick={handleRegeneratePlan}
          disabled={isRegenerating}
        >
          <Sparkles
            className={cn("h-3.5 w-3.5 text-primary", isRegenerating && "animate-spin")}
          />
          <span>{isRegenerating ? "Optimizing..." : "Regenerate Plan"}</span>
        </Button>
      </div>

      {/* 5. Timeline / List of Scheduled Items */}
      {items.length === 0 ? (
        <Card className="p-8 border-dashed border-2 text-center space-y-3 bg-muted/20">
          <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
            <Clock className="size-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-foreground">Timeline is Clear</h3>
            <p className="text-xs text-muted-foreground max-w-xs mx-auto">
              No tasks scheduled for today. Add tasks from the Today screen or Goals to simulate your timeline.
            </p>
          </div>
        </Card>
      ) : (
        <div className="relative pl-6 space-y-3 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-border">
          {items.map((item, index) => {
          const categoryClass = categoryBadgeClass[item.goalCategory];

          return (
            <div key={item.id} className="relative group">
              {/* Timeline Dot Node */}
              <div
                className={cn(
                  "absolute -left-6 top-3.5 size-3 rounded-full border-2 bg-background transition-colors",
                  item.pinned
                    ? "border-primary bg-primary ring-2 ring-primary/20"
                    : "border-muted-foreground/60 group-hover:border-primary"
                )}
              />

              {/* Task Card on Timeline */}
              <Card
                className={cn(
                  "p-3 rounded-xl border bg-card transition-all shadow-2xs hover:border-primary/40",
                  item.pinned && "border-primary/30 bg-primary/[0.02]"
                )}
              >
                {/* Top Row: Time Slot & Controls */}
                <div className="flex items-center justify-between gap-1 text-xs">
                  <div className="flex items-center gap-1.5">
                    {/* Time Slot Badge */}
                    <span className="font-mono text-[11px] font-semibold text-foreground bg-muted/60 px-1.5 py-0.5 rounded">
                      {item.startAt} – {item.endAt}
                    </span>

                    {item.isFixed && (
                      <span className="flex items-center gap-0.5 text-[9px] font-medium text-amber-600 dark:text-amber-400 bg-amber-500/10 px-1 rounded border border-amber-500/20">
                        <Lock className="h-2.5 w-2.5" /> Fixed
                      </span>
                    )}
                  </div>

                  {/* Actions: Reorder & Pin */}
                  <div className="flex items-center gap-0.5">
                    {/* Pin Button */}
                    <button
                      type="button"
                      onClick={() => handleTogglePin(item.id)}
                      title={item.pinned ? "Task is pinned (fixed in plan)" : "Click to pin task"}
                      aria-label={item.pinned ? "Unpin task" : "Pin task"}
                      className={cn(
                        "size-6 rounded flex items-center justify-center transition-colors cursor-pointer",
                        item.pinned
                          ? "bg-primary text-primary-foreground"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted"
                      )}
                    >
                      <Pin className="h-3 w-3" />
                    </button>

                    {/* Up button */}
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => handleMoveUp(index)}
                      aria-label="Move task up"
                      className="size-6 rounded flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                    >
                      <ChevronUp className="h-3.5 w-3.5" />
                    </button>

                    {/* Down button */}
                    <button
                      type="button"
                      disabled={index === items.length - 1}
                      onClick={() => handleMoveDown(index)}
                      aria-label="Move task down"
                      className="size-6 rounded flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                    >
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>

                    {/* Unschedule button */}
                    <button
                      type="button"
                      onClick={() => handleUnscheduleItem(item.id)}
                      aria-label="Remove from timeline"
                      title="Move to unscheduled"
                      className="size-6 rounded flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {/* Task Title */}
                <p className="text-xs font-semibold text-foreground mt-1.5 leading-snug">
                  {item.title}
                </p>

                {/* Bottom Row: Goal badge & Duration click-to-edit */}
                <div className="flex items-center justify-between gap-2 mt-2 pt-1 border-t border-border/40">
                  <span
                    className={cn(
                      "text-[10px] font-medium px-1.5 py-0.5 rounded border truncate max-w-[170px]",
                      categoryClass
                    )}
                  >
                    {item.goalTitle}
                  </span>

                  {/* Clickable Duration Badge */}
                  <button
                    type="button"
                    onClick={() => handleOpenDurationEdit(item)}
                    title="Click to change duration"
                    className="flex items-center gap-1 text-[10px] font-mono text-muted-foreground hover:text-foreground bg-muted/40 hover:bg-muted px-1.5 py-0.5 rounded border border-border/60 transition-colors cursor-pointer"
                  >
                    <Clock className="h-2.5 w-2.5" />
                    <span>{formatDuration(item.durationMinutes)}</span>
                    <Edit2 className="h-2.5 w-2.5 text-primary/70" />
                  </button>
                </div>
              </Card>
            </div>
          );
        })}
      </div>
      )}

      {/* 6. Unscheduled Tasks Section */}
      <section className="space-y-2.5 pt-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Layers className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-sm font-semibold text-foreground">Unscheduled Pool</h2>
            <Badge variant="secondary" className="text-[10px] h-4.5 px-1.5">
              {unscheduled.length}
            </Badge>
          </div>
          <span className="text-[10px] text-muted-foreground">Ready to insert</span>
        </div>

        {unscheduled.length === 0 ? (
          <div className="p-4 rounded-xl border border-dashed text-center text-xs text-muted-foreground">
            All tasks are scheduled into the timeline!
          </div>
        ) : (
          <div className="space-y-2">
            {unscheduled.map((task) => {
              const categoryClass = categoryBadgeClass[task.goalCategory];

              return (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-2 p-2.5 rounded-xl border bg-card hover:border-primary/40 transition-colors text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-foreground truncate">{task.title}</p>
                    <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-muted-foreground">
                      <span className={cn("px-1 py-0.2 rounded border text-[9px]", categoryClass)}>
                        {task.goalTitle}
                      </span>
                      <span>• {formatDuration(task.durationMinutes)}</span>
                    </div>
                  </div>

                  <Button
                    size="xs"
                    variant="outline"
                    className="text-[10px] h-6 px-2 gap-1 border-primary/30 hover:bg-primary/10 hover:text-primary"
                    onClick={() => handleScheduleTask(task)}
                  >
                    <Plus className="h-3 w-3" />
                    <span>Schedule</span>
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 7. Duration Editing Dialog */}
      <Dialog open={editingItem !== null} onOpenChange={(open) => !open && setEditingItem(null)}>
        <DialogContent className="sm:max-w-sm">
          <form onSubmit={handleSaveDuration}>
            <DialogHeader>
              <DialogTitle>Edit Task Duration</DialogTitle>
              <DialogDescription>
                Adjust duration for &ldquo;{editingItem?.title}&rdquo;. Timeline start and end times will update.
              </DialogDescription>
            </DialogHeader>

            <div className="py-4 space-y-3">
              <label htmlFor="duration-input" className="text-xs font-medium text-foreground">
                Duration (minutes)
              </label>
              <Input
                id="duration-input"
                type="number"
                min="5"
                max="360"
                step="5"
                value={editDurationValue}
                onChange={(e) => setEditDurationValue(e.target.value)}
                autoFocus
              />

              {/* Quick Duration Buttons */}
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                {[15, 30, 45, 60, 75, 90, 120].map((mins) => (
                  <Button
                    key={mins}
                    type="button"
                    variant={editDurationValue === mins.toString() ? "default" : "outline"}
                    size="xs"
                    className="text-[11px] h-6 px-2"
                    onClick={() => setEditDurationValue(mins.toString())}
                  >
                    {mins}m
                  </Button>
                ))}
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditingItem(null)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Save Duration
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
