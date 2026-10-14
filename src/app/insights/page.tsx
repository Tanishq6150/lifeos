"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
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
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";

interface DailyTaskStat {
  day: string;
  planned: number;
  completed: number;
}

const WEEKLY_TASK_STATS: DailyTaskStat[] = [
  { day: "Mon", planned: 6, completed: 6 },
  { day: "Tue", planned: 6, completed: 5 },
  { day: "Wed", planned: 5, completed: 5 }, // Today
  { day: "Thu", planned: 5, completed: 0 },
  { day: "Fri", planned: 6, completed: 0 },
  { day: "Sat", planned: 4, completed: 0 },
  { day: "Sun", planned: 3, completed: 0 },
];

const GOAL_MILESTONES = [
  {
    id: "g-1",
    title: "GATE DA 2027",
    milestone: "Machine Learning & Neural Nets",
    progress: 55,
    dueDate: "Nov 15, 2026",
    status: "On Track",
  },
  {
    id: "g-2",
    title: "CAT 2026",
    milestone: "DILR Speed & Accuracy Sprint",
    progress: 68,
    dueDate: "Oct 30, 2026",
    status: "On Track",
  },
  {
    id: "g-3",
    title: "Final Year Tech Placement",
    milestone: "DSA Advanced Graphs & DP",
    progress: 82,
    dueDate: "Oct 25, 2026",
    status: "Ahead",
  },
  {
    id: "g-4",
    title: "B.Tech Capstone Project",
    milestone: "Model Benchmarking & Pipeline",
    progress: 40,
    dueDate: "Nov 30, 2026",
    status: "Attention",
  },
];

const ENERGY_OPTIONS = [
  { value: 1, emoji: "😴", label: "Exhausted" },
  { value: 2, emoji: "🥱", label: "Low" },
  { value: 3, emoji: "😐", label: "Steady" },
  { value: 4, emoji: "⚡", label: "High" },
  { value: 5, emoji: "🚀", label: "Unstoppable" },
];

export default function InsightsPage() {
  const [isMounted, setIsMounted] = useState(false);

  // Daily Review Form State
  const [energyRating, setEnergyRating] = useState<number>(4);
  const [wins, setWins] = useState(
    "Completed Bayes theorem problem set and finished 2 DILR caselets with good speed."
  );
  const [blockers, setBlockers] = useState(
    "Afternoon slump around 3 PM slowed down Machine Learning paper reading."
  );
  const [adjustment, setAdjustment] = useState(
    "Shift intense math problem solving to the 8 AM deep work window. Take a 15-minute walk at 3 PM."
  );
  const [isSaved, setIsSaved] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    const now = new Date();
    setLastSavedTime(
      now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );

    setTimeout(() => {
      setIsSaved(false);
    }, 3000);
  };

  return (
    <div className="space-y-6 px-4 py-5 max-w-lg mx-auto">
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Insights & Review</h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Weekly calibration, habit rhythm, and end-of-day reflection.
        </p>
      </div>

      {/* Top 3 High-Level Metrics */}
      <div className="grid grid-cols-2 gap-3">
        {/* Habit Consistency */}
        <Card className="border-border/70 p-3.5 space-y-1">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-[11px] font-medium">Habit Consistency</span>
            <Sparkles className="h-3.5 w-3.5 text-primary" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold tracking-tight tabular-nums">
              82%
            </span>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
              +4%
            </span>
          </div>
          <p className="text-[10px] text-muted-foreground">
            18 of 22 scheduled habits done
          </p>
        </Card>

        {/* Overdue Tasks Count */}
        <Card className="border-border/70 p-3.5 space-y-1">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-[11px] font-medium">Overdue Tasks</span>
            <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold tracking-tight tabular-nums text-amber-600 dark:text-amber-400">
              2
            </span>
            <span className="text-[10px] text-muted-foreground font-normal">
              tasks
            </span>
          </div>
          <p className="text-[10px] text-muted-foreground">
            Ready to reschedule or trim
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
            <div className="flex items-center justify-end gap-3 text-[11px] text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-primary/30" />
                <span>Planned</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-primary" />
                <span>Completed</span>
              </div>
            </div>

            <div className="w-full h-52">
              {isMounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={WEEKLY_TASK_STATS}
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
                      domain={[0, 8]}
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
          <span className="text-xs text-muted-foreground">Active Targets</span>
        </div>

        <div className="space-y-2.5">
          {GOAL_MILESTONES.map((goal) => (
            <div
              key={goal.id}
              className="p-3.5 rounded-xl border border-border/70 bg-card space-y-2 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-0.5 min-w-0">
                  <span className="text-xs font-semibold text-foreground truncate block">
                    {goal.title}
                  </span>
                  <p className="text-[11px] text-muted-foreground leading-snug">
                    {goal.milestone}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <Badge
                    variant={
                      goal.status === "Ahead"
                        ? "secondary"
                        : goal.status === "On Track"
                        ? "outline"
                        : "destructive"
                    }
                    className="text-[10px] px-1.5 py-0 h-4 font-normal"
                  >
                    {goal.status}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground block tabular-nums mt-0.5">
                    {goal.progress}%
                  </span>
                </div>
              </div>

              <Progress value={goal.progress} className="h-1.5" />
            </div>
          ))}
        </div>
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
              Calibrate Today • Oct 14, 2026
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
