"use client";

import * as React from "react";
import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Target,
  Sparkles,
  Zap,
  Save,
  Check,
  ChevronRight,
  TrendingUp,
  Award,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { useLifeOS } from "@/lib/lifeos-store";

interface DailyTaskStat {
  day: string;
  dateStr: string;
  planned: number;
  completed: number;
}

const ENERGY_OPTIONS = [
  { value: 1, emoji: "😴", label: "Exhausted" },
  { value: 2, emoji: "🥱", label: "Low" },
  { value: 3, emoji: "😐", label: "Steady" },
  { value: 4, emoji: "⚡", label: "High" },
  { value: 5, emoji: "🚀", label: "Unstoppable" },
];

export default function InsightsPage() {
  const [isMounted, setIsMounted] = useState(false);
  const { tasks, goals, habits, isLoaded } = useLifeOS();

  // Daily Review Form State
  const [energyRating, setEnergyRating] = useState<number>(4);
  const [wins, setWins] = useState("");
  const [blockers, setBlockers] = useState("");
  const [adjustment, setAdjustment] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  // Today's ISO date string (YYYY-MM-DD)
  const todayDateStr = useMemo(() => {
    const now = new Date();
    return now.toISOString().split("T")[0];
  }, []);

  const todayFormatted = useMemo(() => {
    return new Date().toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }, []);

  // Compute Current Week's Monday - Sunday task stats dynamically
  const weeklyTaskStats = useMemo<DailyTaskStat[]>(() => {
    const now = new Date();
    // Monday as day 1 (0 is Sunday in JS, so adjust)
    const dayOfWeek = now.getDay();
    const distanceToMonday = (dayOfWeek + 6) % 7;
    const monday = new Date(now);
    monday.setDate(now.getDate() - distanceToMonday);
    monday.setHours(0, 0, 0, 0);

    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    return days.map((dayLabel, idx) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + idx);
      const dStr = d.toISOString().split("T")[0];

      // Match tasks for this day
      const dayTasks = tasks.filter((t) => {
        if (!t.dueDate) return false;
        return t.dueDate.startsWith(dStr);
      });

      const completed = dayTasks.filter((t) => t.status === "completed").length;
      return {
        day: dayLabel,
        dateStr: dStr,
        planned: dayTasks.length,
        completed,
      };
    });
  }, [tasks]);

  const totalWeeklyPlanned = weeklyTaskStats.reduce((sum, d) => sum + d.planned, 0);
  const totalWeeklyCompleted = weeklyTaskStats.reduce((sum, d) => sum + d.completed, 0);

  // Overdue Tasks calculation
  const overdueCount = useMemo(() => {
    return tasks.filter((t) => {
      if (t.status === "completed" || !t.dueDate) return false;
      return t.dueDate < todayDateStr;
    }).length;
  }, [tasks, todayDateStr]);

  // Habit Consistency calculation
  const habitConsistency = useMemo(() => {
    if (habits.length === 0) return 0;
    // Base consistency on configured active habits
    const activeCount = habits.filter((h) => h.active).length;
    return Math.round((activeCount / habits.length) * 100);
  }, [habits]);

  // Load existing daily review on mount
  useEffect(() => {
    setIsMounted(true);
    try {
      const savedReview = localStorage.getItem(`lifeos_review_${todayDateStr}`);
      if (savedReview) {
        const parsed = JSON.parse(savedReview);
        if (parsed.energyRating) setEnergyRating(parsed.energyRating);
        if (parsed.wins) setWins(parsed.wins);
        if (parsed.blockers) setBlockers(parsed.blockers);
        if (parsed.adjustment) setAdjustment(parsed.adjustment);
        if (parsed.savedAt) setLastSavedTime(parsed.savedAt);
      }
    } catch (e) {
      console.error("Error reading saved daily review:", e);
    }
  }, [todayDateStr]);

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setLastSavedTime(timeStr);

    try {
      localStorage.setItem(
        `lifeos_review_${todayDateStr}`,
        JSON.stringify({
          energyRating,
          wins,
          blockers,
          adjustment,
          savedAt: timeStr,
          updatedAt: now.toISOString(),
        })
      );
    } catch (e) {
      console.error("Failed to save review:", e);
    }

    setTimeout(() => {
      setIsSaved(false);
    }, 3000);
  };

  return (
    <div className="space-y-6 px-4 py-5 max-w-lg mx-auto pb-24">
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Insights & Review</h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Weekly calibration, habit rhythm, and end-of-day reflection.
        </p>
      </div>

      {/* Top High-Level Metrics */}
      <div className="grid grid-cols-2 gap-3">
        {/* Habit Consistency */}
        <Card className="border-border/70 p-3.5 space-y-1">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-[11px] font-medium">Habit Consistency</span>
            <Sparkles className="h-3.5 w-3.5 text-primary" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold tracking-tight tabular-nums">
              {habits.length > 0 ? `${habitConsistency}%` : "0%"}
            </span>
          </div>
          <p className="text-[10px] text-muted-foreground">
            {habits.length > 0
              ? `${habits.filter((h) => h.active).length} active habits`
              : "No active habits configured"}
          </p>
        </Card>

        {/* Overdue Tasks Count */}
        <Card className="border-border/70 p-3.5 space-y-1">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-[11px] font-medium">Overdue Tasks</span>
            <AlertTriangle
              className={cn(
                "h-3.5 w-3.5",
                overdueCount > 0 ? "text-amber-500" : "text-emerald-500"
              )}
            />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span
              className={cn(
                "text-2xl font-bold tracking-tight tabular-nums",
                overdueCount > 0
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-foreground"
              )}
            >
              {overdueCount}
            </span>
            <span className="text-[10px] text-muted-foreground font-normal">
              tasks
            </span>
          </div>
          <p className="text-[10px] text-muted-foreground">
            {overdueCount > 0
              ? "Ready to reschedule or trim"
              : "All caught up! No overdue tasks"}
          </p>
        </Card>
      </div>

      {/* SECTION 1: Weekly Task Completion Chart */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <BarChart3 className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold tracking-tight">
              Weekly Task Completion
            </h2>
          </div>
          <span className="text-xs text-muted-foreground">Mon – Sun</span>
        </div>

        <Card className="border-border/70">
          <CardContent className="p-3.5 space-y-2">
            <div className="flex items-center justify-between text-[11px] text-muted-foreground">
              <span>
                {totalWeeklyCompleted} of {totalWeeklyPlanned} completed this week
              </span>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-primary/30" />
                  <span>Planned</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-primary" />
                  <span>Done</span>
                </div>
              </div>
            </div>

            <div className="w-full h-48">
              {isMounted && isLoaded ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={weeklyTaskStats}
                    margin={{ top: 10, right: 5, left: -25, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="oklch(0.5 0 0 / 0.15)"
                    />
                    <XAxis
                      dataKey="day"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: "currentColor" }}
                      className="text-muted-foreground"
                    />
                    <YAxis
                      domain={[0, (dataMax: number) => Math.max(4, dataMax + 1)]}
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 10, fill: "currentColor" }}
                      className="text-muted-foreground"
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          const planned = payload.find((p) => p.dataKey === "planned")?.value;
                          const completed = payload.find((p) => p.dataKey === "completed")?.value;
                          return (
                            <div className="rounded-lg border bg-popover p-2 text-xs shadow-md space-y-0.5">
                              <p className="font-semibold text-popover-foreground">
                                {label}
                              </p>
                              <p className="text-muted-foreground">
                                Planned: {planned} tasks
                              </p>
                              <p className="font-medium text-primary">
                                Completed: {completed} tasks
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar
                      dataKey="planned"
                      fill="currentColor"
                      radius={[4, 4, 0, 0]}
                      className="text-primary/25"
                    />
                    <Bar
                      dataKey="completed"
                      fill="currentColor"
                      radius={[4, 4, 0, 0]}
                      className="text-primary"
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                  Loading chart...
                </div>
              )}
            </div>

            {totalWeeklyPlanned === 0 && (
              <p className="text-center text-[11px] text-muted-foreground py-1 bg-muted/20 rounded-md">
                Zero tasks scheduled for this week yet. Plan your days in Today or Planner to track completion.
              </p>
            )}
          </CardContent>
        </Card>
      </section>

      {/* SECTION 2: Goal Milestone Progress Summary */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Target className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold tracking-tight">
              Goal Milestone Progress
            </h2>
          </div>
          <Link
            href="/goals"
            className="text-xs text-primary hover:underline flex items-center gap-0.5"
          >
            <span>Manage Goals</span>
            <ChevronRight className="h-3 w-3" />
          </Link>
        </div>

        {goals.length === 0 ? (
          <div className="p-6 rounded-xl border border-dashed border-border/80 text-center space-y-2 bg-card/40">
            <Target className="h-6 w-6 text-muted-foreground/60 mx-auto" />
            <p className="text-xs font-medium text-foreground">No Goals Created Yet</p>
            <p className="text-[11px] text-muted-foreground max-w-xs mx-auto">
              Define your primary targets in Goals or Exams to track your milestone progress and deadlines here.
            </p>
            <Link
              href="/goals"
              className="mt-2 inline-flex items-center justify-center rounded-lg border border-border bg-background hover:bg-muted text-xs h-7 px-2.5 font-medium text-foreground transition-colors"
            >
              <Plus className="h-3 w-3 mr-1" />
              Add Goal
            </Link>
          </div>
        ) : (
          <div className="space-y-2.5">
            {goals.map((goal) => {
              const progressVal = goal.targetValue
                ? Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100))
                : goal.status === "completed"
                ? 100
                : Math.min(100, goal.currentValue || 0);

              const formattedDue = goal.targetDate
                ? new Date(goal.targetDate).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })
                : "No deadline";

              return (
                <div
                  key={goal.id}
                  className="p-3.5 rounded-xl border border-border/70 bg-card space-y-2 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <span className="text-xs font-semibold text-foreground truncate block">
                        {goal.title}
                      </span>
                      <p className="text-[11px] text-muted-foreground leading-snug line-clamp-1">
                        {goal.description || `${goal.category.toUpperCase()} focus`}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <Badge
                        variant={
                          goal.status === "completed"
                            ? "secondary"
                            : goal.priority >= 4
                            ? "default"
                            : "outline"
                        }
                        className="text-[10px] px-1.5 py-0 h-4 font-normal"
                      >
                        {goal.status === "completed" ? "Done" : `Priority ${goal.priority}`}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground block tabular-nums mt-0.5">
                        {progressVal}% • {formattedDue}
                      </span>
                    </div>
                  </div>

                  <Progress value={progressVal} className="h-1.5" />
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* SECTION 3: Daily Review & Reflection */}
      <section className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold tracking-tight">
              Daily Review & Calibration
            </h2>
          </div>
          <span className="text-xs text-muted-foreground">Today's Closure</span>
        </div>

        <Card className="border-border/70 shadow-xs">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-medium">
              Calibrate Today • {todayFormatted}
            </CardTitle>
            <CardDescription className="text-xs">
              Quick reflection closes the cognitive loop and adjusts tomorrow's capacity.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-4 pt-1 space-y-4">
            <form onSubmit={handleSaveReview} className="space-y-4">
              {/* Energy Rating with Emoji Buttons */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-foreground flex items-center gap-1">
                    <Zap className="h-3.5 w-3.5 text-primary" />
                    <span>Energy Rating (1 – 5)</span>
                  </label>
                  <span className="text-xs font-semibold text-primary">
                    {ENERGY_OPTIONS.find((e) => e.value === energyRating)?.emoji}{" "}
                    {ENERGY_OPTIONS.find((e) => e.value === energyRating)?.label}
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-1.5">
                  {ENERGY_OPTIONS.map((item) => {
                    const isSelected = energyRating === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setEnergyRating(item.value)}
                        className={cn(
                          "flex flex-col items-center justify-center py-2 px-1 rounded-xl border text-center transition-all",
                          isSelected
                            ? "bg-primary text-primary-foreground border-primary shadow-xs ring-2 ring-primary/20 scale-[1.02]"
                            : "bg-muted/30 border-border/60 hover:bg-muted text-muted-foreground hover:text-foreground"
                        )}
                      >
                        <span className="text-xl leading-none mb-1">
                          {item.emoji}
                        </span>
                        <span className="text-[10px] font-medium leading-tight">
                          {item.value}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Wins Textarea */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Wins & Progress Today
                </label>
                <Textarea
                  value={wins}
                  onChange={(e) => setWins(e.target.value)}
                  placeholder="What went well? Even small completions count..."
                  className="min-h-18 text-xs leading-relaxed"
                />
              </div>

              {/* Blockers Textarea */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Blockers & Friction
                </label>
                <Textarea
                  value={blockers}
                  onChange={(e) => setBlockers(e.target.value)}
                  placeholder="Where did momentum drop? Distractions, context switching..."
                  className="min-h-18 text-xs leading-relaxed"
                />
              </div>

              {/* Tomorrow's Adjustment Textarea */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Tomorrow's Adjustment
                </label>
                <Textarea
                  value={adjustment}
                  onChange={(e) => setAdjustment(e.target.value)}
                  placeholder="One concrete tweak for tomorrow's schedule or buffer..."
                  className="min-h-18 text-xs leading-relaxed"
                />
              </div>

              {/* Save Button */}
              <div className="pt-1 flex items-center justify-between">
                {lastSavedTime ? (
                  <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                    <Check className="h-3 w-3 text-emerald-500" />
                    <span>Saved at {lastSavedTime}</span>
                  </span>
                ) : (
                  <span className="text-[11px] text-muted-foreground">
                    Unsaved reflection
                  </span>
                )}

                <Button
                  type="submit"
                  size="sm"
                  className={cn(
                    "gap-1.5 transition-colors",
                    isSaved && "bg-emerald-600 hover:bg-emerald-600 text-white"
                  )}
                >
                  {isSaved ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Saved!</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>Save Review</span>
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
