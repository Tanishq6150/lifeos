"use client";

import * as React from "react";
import { useState } from "react";
import {
  Plus,
  CheckCircle2,
  Calendar,
  Sparkles,
  Flame,
  Check,
  Circle,
  HelpCircle,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

interface DayStatus {
  dayName: string; // "M", "T", "W", "T", "F", "S", "S"
  dateLabel: string;
  status: "completed" | "missed" | "future";
}

interface WeekHistory {
  weekLabel: string;
  completionSummary: string; // e.g. "5/6"
  days: DayStatus[];
}

interface HabitItem {
  id: string;
  title: string;
  scheduleLabel: string;
  scheduleDays: number[]; // 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat, 0=Sun
  targetPerWeek: number;
  completedToday: boolean;
  thisWeekCount: number;
  weeks: WeekHistory[];
}

const INITIAL_HABITS: HabitItem[] = [
  {
    id: "habit-1",
    title: "GATE DA Practice (60 min)",
    scheduleLabel: "Mon – Sat (6 days)",
    scheduleDays: [1, 2, 3, 4, 5, 6],
    targetPerWeek: 6,
    completedToday: true,
    thisWeekCount: 3,
    weeks: [
      {
        weekLabel: "Week 1 (Sep 21 - 27)",
        completionSummary: "5/6",
        days: [
          { dayName: "M", dateLabel: "Sep 21", status: "completed" },
          { dayName: "T", dateLabel: "Sep 22", status: "completed" },
          { dayName: "W", dateLabel: "Sep 23", status: "completed" },
          { dayName: "T", dateLabel: "Sep 24", status: "completed" },
          { dayName: "F", dateLabel: "Sep 25", status: "completed" },
          { dayName: "S", dateLabel: "Sep 26", status: "missed" },
          { dayName: "S", dateLabel: "Sep 27", status: "missed" },
        ],
      },
      {
        weekLabel: "Week 2 (Sep 28 - Oct 04)",
        completionSummary: "6/6",
        days: [
          { dayName: "M", dateLabel: "Sep 28", status: "completed" },
          { dayName: "T", dateLabel: "Sep 29", status: "completed" },
          { dayName: "W", dateLabel: "Sep 30", status: "completed" },
          { dayName: "T", dateLabel: "Oct 01", status: "completed" },
          { dayName: "F", dateLabel: "Oct 02", status: "completed" },
          { dayName: "S", dateLabel: "Oct 03", status: "completed" },
          { dayName: "S", dateLabel: "Oct 04", status: "missed" },
        ],
      },
      {
        weekLabel: "Week 3 (Oct 05 - 11)",
        completionSummary: "5/6",
        days: [
          { dayName: "M", dateLabel: "Oct 05", status: "completed" },
          { dayName: "T", dateLabel: "Oct 06", status: "completed" },
          { dayName: "W", dateLabel: "Oct 07", status: "missed" },
          { dayName: "T", dateLabel: "Oct 08", status: "completed" },
          { dayName: "F", dateLabel: "Oct 09", status: "completed" },
          { dayName: "S", dateLabel: "Oct 10", status: "completed" },
          { dayName: "S", dateLabel: "Oct 11", status: "missed" },
        ],
      },
      {
        weekLabel: "This Week (Oct 12 - 18)",
        completionSummary: "3/6",
        days: [
          { dayName: "M", dateLabel: "Oct 12", status: "completed" },
          { dayName: "T", dateLabel: "Oct 13", status: "completed" },
          { dayName: "W", dateLabel: "Oct 14", status: "completed" },
          { dayName: "T", dateLabel: "Oct 15", status: "future" },
          { dayName: "F", dateLabel: "Oct 16", status: "future" },
          { dayName: "S", dateLabel: "Oct 17", status: "future" },
          { dayName: "S", dateLabel: "Oct 18", status: "future" },
        ],
      },
    ],
  },
  {
    id: "habit-2",
    title: "Morning Deep Work Block",
    scheduleLabel: "Mon – Fri (5 days)",
    scheduleDays: [1, 2, 3, 4, 5],
    targetPerWeek: 5,
    completedToday: true,
    thisWeekCount: 3,
    weeks: [
      {
        weekLabel: "Week 1 (Sep 21 - 27)",
        completionSummary: "4/5",
        days: [
          { dayName: "M", dateLabel: "Sep 21", status: "completed" },
          { dayName: "T", dateLabel: "Sep 22", status: "completed" },
          { dayName: "W", dateLabel: "Sep 23", status: "missed" },
          { dayName: "T", dateLabel: "Sep 24", status: "completed" },
          { dayName: "F", dateLabel: "Sep 25", status: "completed" },
          { dayName: "S", dateLabel: "Sep 26", status: "missed" },
          { dayName: "S", dateLabel: "Sep 27", status: "missed" },
        ],
      },
      {
        weekLabel: "Week 2 (Sep 28 - Oct 04)",
        completionSummary: "5/5",
        days: [
          { dayName: "M", dateLabel: "Sep 28", status: "completed" },
          { dayName: "T", dateLabel: "Sep 29", status: "completed" },
          { dayName: "W", dateLabel: "Sep 30", status: "completed" },
          { dayName: "T", dateLabel: "Oct 01", status: "completed" },
          { dayName: "F", dateLabel: "Oct 02", status: "completed" },
          { dayName: "S", dateLabel: "Oct 03", status: "missed" },
          { dayName: "S", dateLabel: "Oct 04", status: "missed" },
        ],
      },
      {
        weekLabel: "Week 3 (Oct 05 - 11)",
        completionSummary: "4/5",
        days: [
          { dayName: "M", dateLabel: "Oct 05", status: "completed" },
          { dayName: "T", dateLabel: "Oct 06", status: "completed" },
          { dayName: "W", dateLabel: "Oct 07", status: "completed" },
          { dayName: "T", dateLabel: "Oct 08", status: "missed" },
          { dayName: "F", dateLabel: "Oct 09", status: "completed" },
          { dayName: "S", dateLabel: "Oct 10", status: "missed" },
          { dayName: "S", dateLabel: "Oct 11", status: "missed" },
        ],
      },
      {
        weekLabel: "This Week (Oct 12 - 18)",
        completionSummary: "3/5",
        days: [
          { dayName: "M", dateLabel: "Oct 12", status: "completed" },
          { dayName: "T", dateLabel: "Oct 13", status: "completed" },
          { dayName: "W", dateLabel: "Oct 14", status: "completed" },
          { dayName: "T", dateLabel: "Oct 15", status: "future" },
          { dayName: "F", dateLabel: "Oct 16", status: "future" },
          { dayName: "S", dateLabel: "Oct 17", status: "future" },
          { dayName: "S", dateLabel: "Oct 18", status: "future" },
        ],
      },
    ],
  },
  {
    id: "habit-3",
    title: "Hydration (2.5L)",
    scheduleLabel: "Daily",
    scheduleDays: [0, 1, 2, 3, 4, 5, 6],
    targetPerWeek: 7,
    completedToday: false,
    thisWeekCount: 2,
    weeks: [
      {
        weekLabel: "Week 1 (Sep 21 - 27)",
        completionSummary: "6/7",
        days: [
          { dayName: "M", dateLabel: "Sep 21", status: "completed" },
          { dayName: "T", dateLabel: "Sep 22", status: "completed" },
          { dayName: "W", dateLabel: "Sep 23", status: "completed" },
          { dayName: "T", dateLabel: "Sep 24", status: "completed" },
          { dayName: "F", dateLabel: "Sep 25", status: "missed" },
          { dayName: "S", dateLabel: "Sep 26", status: "completed" },
          { dayName: "S", dateLabel: "Sep 27", status: "completed" },
        ],
      },
      {
        weekLabel: "Week 2 (Sep 28 - Oct 04)",
        completionSummary: "7/7",
        days: [
          { dayName: "M", dateLabel: "Sep 28", status: "completed" },
          { dayName: "T", dateLabel: "Sep 29", status: "completed" },
          { dayName: "W", dateLabel: "Sep 30", status: "completed" },
          { dayName: "T", dateLabel: "Oct 01", status: "completed" },
          { dayName: "F", dateLabel: "Oct 02", status: "completed" },
          { dayName: "S", dateLabel: "Oct 03", status: "completed" },
          { dayName: "S", dateLabel: "Oct 04", status: "completed" },
        ],
      },
      {
        weekLabel: "Week 3 (Oct 05 - 11)",
        completionSummary: "6/7",
        days: [
          { dayName: "M", dateLabel: "Oct 05", status: "completed" },
          { dayName: "T", dateLabel: "Oct 06", status: "completed" },
          { dayName: "W", dateLabel: "Oct 07", status: "completed" },
          { dayName: "T", dateLabel: "Oct 08", status: "completed" },
          { dayName: "F", dateLabel: "Oct 09", status: "missed" },
          { dayName: "S", dateLabel: "Oct 10", status: "completed" },
          { dayName: "S", dateLabel: "Oct 11", status: "completed" },
        ],
      },
      {
        weekLabel: "This Week (Oct 12 - 18)",
        completionSummary: "2/7",
        days: [
          { dayName: "M", dateLabel: "Oct 12", status: "completed" },
          { dayName: "T", dateLabel: "Oct 13", status: "completed" },
          { dayName: "W", dateLabel: "Oct 14", status: "missed" },
          { dayName: "T", dateLabel: "Oct 15", status: "future" },
          { dayName: "F", dateLabel: "Oct 16", status: "future" },
          { dayName: "S", dateLabel: "Oct 17", status: "future" },
          { dayName: "S", dateLabel: "Oct 18", status: "future" },
        ],
      },
    ],
  },
  {
    id: "habit-4",
    title: "Read Technical Paper / Chapter",
    scheduleLabel: "Mon, Wed, Fri (3 days)",
    scheduleDays: [1, 3, 5],
    targetPerWeek: 3,
    completedToday: false,
    thisWeekCount: 1,
    weeks: [
      {
        weekLabel: "Week 1 (Sep 21 - 27)",
        completionSummary: "3/3",
        days: [
          { dayName: "M", dateLabel: "Sep 21", status: "completed" },
          { dayName: "T", dateLabel: "Sep 22", status: "missed" },
          { dayName: "W", dateLabel: "Sep 23", status: "completed" },
          { dayName: "T", dateLabel: "Sep 24", status: "missed" },
          { dayName: "F", dateLabel: "Sep 25", status: "completed" },
          { dayName: "S", dateLabel: "Sep 26", status: "missed" },
          { dayName: "S", dateLabel: "Sep 27", status: "missed" },
        ],
      },
      {
        weekLabel: "Week 2 (Sep 28 - Oct 04)",
        completionSummary: "2/3",
        days: [
          { dayName: "M", dateLabel: "Sep 28", status: "completed" },
          { dayName: "T", dateLabel: "Sep 29", status: "missed" },
          { dayName: "W", dateLabel: "Sep 30", status: "missed" },
          { dayName: "T", dateLabel: "Oct 01", status: "missed" },
          { dayName: "F", dateLabel: "Oct 02", status: "completed" },
          { dayName: "S", dateLabel: "Oct 03", status: "missed" },
          { dayName: "S", dateLabel: "Oct 04", status: "missed" },
        ],
      },
      {
        weekLabel: "Week 3 (Oct 05 - 11)",
        completionSummary: "3/3",
        days: [
          { dayName: "M", dateLabel: "Oct 05", status: "completed" },
          { dayName: "T", dateLabel: "Oct 06", status: "missed" },
          { dayName: "W", dateLabel: "Oct 07", status: "completed" },
          { dayName: "T", dateLabel: "Oct 08", status: "missed" },
          { dayName: "F", dateLabel: "Oct 09", status: "completed" },
          { dayName: "S", dateLabel: "Oct 10", status: "missed" },
          { dayName: "S", dateLabel: "Oct 11", status: "missed" },
        ],
      },
      {
        weekLabel: "This Week (Oct 12 - 18)",
        completionSummary: "1/3",
        days: [
          { dayName: "M", dateLabel: "Oct 12", status: "completed" },
          { dayName: "T", dateLabel: "Oct 13", status: "missed" },
          { dayName: "W", dateLabel: "Oct 14", status: "missed" },
          { dayName: "T", dateLabel: "Oct 15", status: "future" },
          { dayName: "F", dateLabel: "Oct 16", status: "future" },
          { dayName: "S", dateLabel: "Oct 17", status: "future" },
          { dayName: "S", dateLabel: "Oct 18", status: "future" },
        ],
      },
    ],
  },
  {
    id: "habit-5",
    title: "Evening Mobility & Walk",
    scheduleLabel: "Daily",
    scheduleDays: [0, 1, 2, 3, 4, 5, 6],
    targetPerWeek: 7,
    completedToday: true,
    thisWeekCount: 3,
    weeks: [
      {
        weekLabel: "Week 1 (Sep 21 - 27)",
        completionSummary: "5/7",
        days: [
          { dayName: "M", dateLabel: "Sep 21", status: "completed" },
          { dayName: "T", dateLabel: "Sep 22", status: "completed" },
          { dayName: "W", dateLabel: "Sep 23", status: "missed" },
          { dayName: "T", dateLabel: "Sep 24", status: "completed" },
          { dayName: "F", dateLabel: "Sep 25", status: "completed" },
          { dayName: "S", dateLabel: "Sep 26", status: "completed" },
          { dayName: "S", dateLabel: "Sep 27", status: "missed" },
        ],
      },
      {
        weekLabel: "Week 2 (Sep 28 - Oct 04)",
        completionSummary: "6/7",
        days: [
          { dayName: "M", dateLabel: "Sep 28", status: "completed" },
          { dayName: "T", dateLabel: "Sep 29", status: "completed" },
          { dayName: "W", dateLabel: "Sep 30", status: "completed" },
          { dayName: "T", dateLabel: "Oct 01", status: "completed" },
          { dayName: "F", dateLabel: "Oct 02", status: "completed" },
          { dayName: "S", dateLabel: "Oct 03", status: "missed" },
          { dayName: "S", dateLabel: "Oct 04", status: "completed" },
        ],
      },
      {
        weekLabel: "Week 3 (Oct 05 - 11)",
        completionSummary: "6/7",
        days: [
          { dayName: "M", dateLabel: "Oct 05", status: "completed" },
          { dayName: "T", dateLabel: "Oct 06", status: "completed" },
          { dayName: "W", dateLabel: "Oct 07", status: "completed" },
          { dayName: "T", dateLabel: "Oct 08", status: "completed" },
          { dayName: "F", dateLabel: "Oct 09", status: "completed" },
          { dayName: "S", dateLabel: "Oct 10", status: "completed" },
          { dayName: "S", dateLabel: "Oct 11", status: "missed" },
        ],
      },
      {
        weekLabel: "This Week (Oct 12 - 18)",
        completionSummary: "3/7",
        days: [
          { dayName: "M", dateLabel: "Oct 12", status: "completed" },
          { dayName: "T", dateLabel: "Oct 13", status: "completed" },
          { dayName: "W", dateLabel: "Oct 14", status: "completed" },
          { dayName: "T", dateLabel: "Oct 15", status: "future" },
          { dayName: "F", dateLabel: "Oct 16", status: "future" },
          { dayName: "S", dateLabel: "Oct 17", status: "future" },
          { dayName: "S", dateLabel: "Oct 18", status: "future" },
        ],
      },
    ],
  },
];

const DAY_LABELS = [
  { id: 1, short: "M", name: "Mon" },
  { id: 2, short: "T", name: "Tue" },
  { id: 3, short: "W", name: "Wed" },
  { id: 4, short: "T", name: "Thu" },
  { id: 5, short: "F", name: "Fri" },
  { id: 6, short: "S", name: "Sat" },
  { id: 0, short: "S", name: "Sun" },
];

export default function HabitsPage() {
  const [habits, setHabits] = useState<HabitItem[]>(INITIAL_HABITS);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentWeekday, setCurrentWeekday] = useState<string>("");

  React.useEffect(() => {
    setCurrentWeekday(new Date().toLocaleDateString("en-US", { weekday: "long" }));
  }, []);

  // New Habit form state
  const [newTitle, setNewTitle] = useState("");
  const [newTarget, setNewTarget] = useState(5);
  const [selectedDays, setSelectedDays] = useState<number[]>([1, 2, 3, 4, 5]);

  const toggleTodayHabit = (id: string) => {
    setHabits((prev) =>
      prev.map((habit) => {
        if (habit.id !== id) return habit;
        const newCompleted = !habit.completedToday;
        const countDiff = newCompleted ? 1 : -1;
        const updatedCount = Math.max(0, habit.thisWeekCount + countDiff);

        // Update the current week (Week 4, Wednesday Oct 14)
        const updatedWeeks = habit.weeks.map((week, idx) => {
          if (idx !== 3) return week;
          const updatedDays = week.days.map((d, dIdx) => {
            if (dIdx === 2) {
              // Wednesday
              return {
                ...d,
                status: (newCompleted ? "completed" : "missed") as "completed" | "missed",
              };
            }
            return d;
          });
          return {
            ...week,
            completionSummary: `${updatedCount}/${habit.targetPerWeek}`,
            days: updatedDays,
          };
        });

        return {
          ...habit,
          completedToday: newCompleted,
          thisWeekCount: updatedCount,
          weeks: updatedWeeks,
        };
      })
    );
  };

  const handleDayToggle = (dayId: number) => {
    if (selectedDays.includes(dayId)) {
      if (selectedDays.length > 1) {
        setSelectedDays(selectedDays.filter((d) => d !== dayId));
      }
    } else {
      setSelectedDays([...selectedDays, dayId]);
    }
  };

  const handleCreateHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    let scheduleText = "Custom";
    if (selectedDays.length === 7) scheduleText = "Daily";
    else if (
      selectedDays.length === 5 &&
      [1, 2, 3, 4, 5].every((d) => selectedDays.includes(d))
    ) {
      scheduleText = "Mon – Fri (5 days)";
    } else {
      const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      scheduleText = selectedDays.map((d) => dayNames[d]).join(", ");
    }

    const newHabit: HabitItem = {
      id: `habit-${Date.now()}`,
      title: newTitle.trim(),
      scheduleLabel: scheduleText,
      scheduleDays: selectedDays,
      targetPerWeek: Math.min(newTarget, selectedDays.length),
      completedToday: false,
      thisWeekCount: 0,
      weeks: [
        {
          weekLabel: "Week 1 (Sep 21 - 27)",
          completionSummary: "0/5",
          days: DAY_LABELS.map((d) => ({
            dayName: d.short,
            dateLabel: d.name,
            status: "missed",
          })),
        },
        {
          weekLabel: "Week 2 (Sep 28 - Oct 04)",
          completionSummary: "0/5",
          days: DAY_LABELS.map((d) => ({
            dayName: d.short,
            dateLabel: d.name,
            status: "missed",
          })),
        },
        {
          weekLabel: "Week 3 (Oct 05 - 11)",
          completionSummary: "0/5",
          days: DAY_LABELS.map((d) => ({
            dayName: d.short,
            dateLabel: d.name,
            status: "missed",
          })),
        },
        {
          weekLabel: "This Week (Oct 12 - 18)",
          completionSummary: `0/${Math.min(newTarget, selectedDays.length)}`,
          days: DAY_LABELS.map((d, idx) => ({
            dayName: d.short,
            dateLabel: d.name,
            status: idx < 2 ? "missed" : idx === 2 ? "missed" : "future",
          })),
        },
      ],
    };

    setHabits([newHabit, ...habits]);
    setNewTitle("");
    setIsDialogOpen(false);
  };

  const completedCountToday = habits.filter((h) => h.completedToday).length;

  return (
    <div className="space-y-6 px-4 py-5 max-w-lg mx-auto">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Habits</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Calm, sustainable consistency. No punitive streaks.
          </p>
        </div>
        <Button
          size="sm"
          className="gap-1.5 shadow-xs"
          onClick={() => setIsDialogOpen(true)}
        >
          <Plus className="h-4 w-4" />
          <span>New Habit</span>
        </Button>
      </div>

      {/* Today's Overview Banner */}
      <Card className="border-border/60 bg-muted/30">
        <CardContent className="p-4 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-medium text-muted-foreground" suppressHydrationWarning>
              Today&apos;s Rhythm • {currentWeekday || "Today"}
            </span>
            <div className="text-lg font-semibold tracking-tight">
              {completedCountToday} of {habits.length} habits done
            </div>
            <p className="text-[11px] text-muted-foreground">
              Focus on daily repetition, not perfection.
            </p>
          </div>
          <div className="relative flex items-center justify-center">
            <div className="w-12 h-12 rounded-full border-2 border-primary/20 flex items-center justify-center bg-background">
              <span className="text-xs font-semibold tabular-nums">
                {Math.round((completedCountToday / (habits.length || 1)) * 100)}%
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* SECTION 1: Today's Habit Checklist */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold tracking-tight">
              Today's Checklist
            </h2>
          </div>
          <span className="text-xs text-muted-foreground">Tap to toggle</span>
        </div>

        <div className="space-y-2">
          {habits.map((habit) => (
            <div
              key={habit.id}
              onClick={() => toggleTodayHabit(habit.id)}
              className={cn(
                "group flex items-start gap-3 p-3.5 rounded-xl border transition-all cursor-pointer select-none",
                habit.completedToday
                  ? "bg-card border-border/80 shadow-xs"
                  : "bg-card/60 hover:bg-card border-border/50"
              )}
            >
              <div className="pt-0.5" onClick={(e) => e.stopPropagation()}>
                <Checkbox
                  checked={habit.completedToday}
                  onCheckedChange={() => toggleTodayHabit(habit.id)}
                  aria-label={`Mark ${habit.title} as completed today`}
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-baseline justify-between gap-2">
                  <span
                    className={cn(
                      "text-sm font-medium leading-snug transition-colors",
                      habit.completedToday
                        ? "text-muted-foreground line-through decoration-muted-foreground/50"
                        : "text-foreground"
                    )}
                  >
                    {habit.title}
                  </span>
                </div>

                <div className="flex items-center flex-wrap gap-2 mt-1.5">
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 font-normal">
                    {habit.scheduleLabel}
                  </Badge>

                  {/* Non-punitive streak / weekly consistency info */}
                  <span className="text-[11px] text-muted-foreground tabular-nums">
                    this week: {habit.thisWeekCount}/{habit.targetPerWeek}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 2: Weekly Consistency View (Past 4 Weeks) */}
      <section className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold tracking-tight">
              Weekly Consistency
            </h2>
          </div>
          <span className="text-xs text-muted-foreground">Past 4 weeks</span>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-start gap-4 px-1 py-1 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <span>Completed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-muted-foreground/30" />
            <span>Missed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full border border-dashed border-muted-foreground/50" />
            <span>Future</span>
          </div>
        </div>

        {/* Habits Consistency Cards */}
        <div className="space-y-3">
          {habits.map((habit) => (
            <Card key={`history-${habit.id}`} className="overflow-hidden border-border/70">
              <CardHeader className="p-3.5 pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle className="text-sm font-medium truncate">
                    {habit.title}
                  </CardTitle>
                  <Badge
                    variant="outline"
                    className="text-[11px] px-2 py-0 h-5 font-normal text-muted-foreground shrink-0"
                  >
                    this week: {habit.thisWeekCount}/{habit.targetPerWeek}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="p-3.5 pt-0 space-y-2">
                {/* 7-column header */}
                <div className="grid grid-cols-7 gap-1 text-center border-b pb-1">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => (
                    <span
                      key={i}
                      className={cn(
                        "text-[10px] font-medium",
                        i === 2 ? "text-primary font-semibold" : "text-muted-foreground"
                      )}
                    >
                      {d}
                    </span>
                  ))}
                </div>

                {/* 4 weeks rows */}
                <div className="space-y-1.5 pt-1">
                  {habit.weeks.map((week, wIdx) => {
                    const isCurrent = wIdx === 3;
                    return (
                      <div
                        key={wIdx}
                        className={cn(
                          "flex items-center justify-between rounded-lg p-1.5 transition-colors",
                          isCurrent
                            ? "bg-primary/5 ring-1 ring-primary/15"
                            : "bg-muted/20"
                        )}
                      >
                        <div className="flex flex-col min-w-[70px]">
                          <span
                            className={cn(
                              "text-[10px] font-medium leading-tight",
                              isCurrent ? "text-foreground" : "text-muted-foreground"
                            )}
                          >
                            {isCurrent ? "This Week" : `Wk -${3 - wIdx}`}
                          </span>
                          <span className="text-[9px] text-muted-foreground tabular-nums">
                            {week.completionSummary}
                          </span>
                        </div>

                        {/* 7 columns grid for days */}
                        <div className="grid grid-cols-7 gap-1.5 flex-1 max-w-[210px]">
                          {week.days.map((day, dIdx) => (
                            <div
                              key={dIdx}
                              className="flex items-center justify-center"
                              title={`${day.dateLabel}: ${day.status}`}
                            >
                              {day.status === "completed" && (
                                <div className="h-3 w-3 rounded-full bg-emerald-500 shadow-xs ring-1 ring-emerald-600/20" />
                              )}
                              {day.status === "missed" && (
                                <div className="h-3 w-3 rounded-full bg-muted-foreground/30" />
                              )}
                              {day.status === "future" && (
                                <div className="h-3 w-3 rounded-full border border-dashed border-muted-foreground/40 bg-background" />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Add Habit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-[340px] sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Habit</DialogTitle>
            <DialogDescription>
              Create a realistic routine. Focus on what you want to sustain.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateHabit} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Habit Title
              </label>
              <Input
                placeholder="e.g. DSA Problem Solving, Evening Journal"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                autoFocus
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-foreground">
                Schedule Days
              </label>
              <div className="grid grid-cols-7 gap-1">
                {DAY_LABELS.map((day) => {
                  const isSelected = selectedDays.includes(day.id);
                  return (
                    <button
                      type="button"
                      key={day.id}
                      onClick={() => handleDayToggle(day.id)}
                      className={cn(
                        "h-8 rounded-md text-xs font-medium transition-all flex flex-col items-center justify-center border",
                        isSelected
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-muted/40 text-muted-foreground border-border hover:bg-muted"
                      )}
                    >
                      <span>{day.short}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-muted-foreground">
                {selectedDays.length === 7
                  ? "Every day"
                  : `${selectedDays.length} days selected per week`}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-foreground">
                  Target per week
                </label>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {newTarget} days
                </span>
              </div>
              <Input
                type="number"
                min={1}
                max={Math.max(1, selectedDays.length)}
                value={newTarget}
                onChange={(e) =>
                  setNewTarget(
                    Math.max(
                      1,
                      Math.min(selectedDays.length, parseInt(e.target.value) || 1)
                    )
                  )
                }
              />
              <p className="text-[11px] text-muted-foreground">
                Realistic targets build long-term consistency.
              </p>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={!newTitle.trim()}>
                Save Habit
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
