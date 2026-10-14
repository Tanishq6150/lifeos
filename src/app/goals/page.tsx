"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Target,
  Calendar,
  Clock,
  Star,
  ChevronRight,
  Layers,
  Sparkles,
  CheckCircle2,
  TrendingUp,
  Sliders,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  CATEGORY_CONFIG,
  formatDaysRemaining,
  formatDate,
} from "@/lib/goals-data";
import { useGoalsStore, GoalWithStats } from "@/lib/goals-store";
import { GoalCategory } from "@/types";
import { cn } from "@/lib/utils";

const CATEGORY_ITEMS: Record<string, string> = {
  exam: "Exam",
  placement: "Placement",
  project: "Project",
  life: "Life",
  daily: "Daily",
};

const PRIORITY_ITEMS: Record<string, string> = {
  "5": "P5 — Critical / Urgent",
  "4": "P4 — High Priority",
  "3": "P3 — Medium Priority",
  "2": "P2 — Low Priority",
  "1": "P1 — Someday / Later",
};

export default function GoalsPage() {
  const { getGoalsWithStats, addGoal, isLoaded } = useGoalsStore();
  const [activeTab, setActiveTab] = useState<string>("all");
  const [isAddOpen, setIsAddOpen] = useState(false);

  // Form state for new goal
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<GoalCategory>("exam");
  const [newDescription, setNewDescription] = useState("");
  const [newPriority, setNewPriority] = useState<number>(5);
  const [newTargetDate, setNewTargetDate] = useState("");
  const [newImportance, setNewImportance] = useState<number>(0.85);
  const [newDailyCap, setNewDailyCap] = useState<number>(120);
  const [formError, setFormError] = useState("");

  const allGoals = getGoalsWithStats();
  const examGoals = getGoalsWithStats("exam");
  const placementGoals = getGoalsWithStats("placement");
  const projectGoals = getGoalsWithStats("project");
  const lifeGoals = getGoalsWithStats("life");

  const totalActive = allGoals.filter((g) => g.status === "active").length;
  const totalCompletedMilestones = allGoals.reduce(
    (acc, g) => acc + g.completedMilestones,
    0
  );
  const totalMilestonesCount = allGoals.reduce(
    (acc, g) => acc + g.totalMilestones,
    0
  );

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      setFormError("Goal title is required.");
      return;
    }

    addGoal({
      title: newTitle.trim(),
      category: newCategory,
      description: newDescription.trim(),
      priority: Number(newPriority),
      targetDate: newTargetDate ? newTargetDate : null,
      importance: Number(newImportance),
      dailyCapMinutes: Number(newDailyCap) || 120,
    });

    // Reset and close
    setNewTitle("");
    setNewCategory("exam");
    setNewDescription("");
    setNewPriority(5);
    setNewTargetDate("");
    setNewImportance(0.85);
    setNewDailyCap(120);
    setFormError("");
    setIsAddOpen(false);
  };

  return (
    <div className="relative px-4 py-4 space-y-4 max-w-lg mx-auto w-full pb-24">
      {/* Top Header */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Target className="h-4 w-4 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Goals</h1>
              <p className="text-xs text-muted-foreground">
                Long-term priorities broken down into milestones
              </p>
            </div>
          </div>
          <Badge variant="outline" className="text-xs px-2 py-0.5 font-medium">
            {totalActive} Active
          </Badge>
        </div>

        {/* Quick summary stats strip */}
        <div className="grid grid-cols-3 gap-2 pt-2">
          <div className="bg-muted/40 rounded-lg p-2.5 border text-center">
            <span className="text-[10px] text-muted-foreground block font-medium uppercase tracking-wider">
              Total Goals
            </span>
            <span className="text-base font-bold tabular-nums">
              {allGoals.length}
            </span>
          </div>
          <div className="bg-muted/40 rounded-lg p-2.5 border text-center">
            <span className="text-[10px] text-muted-foreground block font-medium uppercase tracking-wider">
              Milestones
            </span>
            <span className="text-base font-bold tabular-nums text-primary">
              {totalCompletedMilestones}/{totalMilestonesCount}
            </span>
          </div>
          <div className="bg-muted/40 rounded-lg p-2.5 border text-center">
            <span className="text-[10px] text-muted-foreground block font-medium uppercase tracking-wider">
              Focus Scope
            </span>
            <span className="text-base font-bold tabular-nums">
              {Math.round(
                allGoals.reduce((sum, g) => sum + g.calculatedProgress, 0) /
                  (allGoals.length || 1)
              )}
              %
            </span>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(val) => setActiveTab(val as string)}
        className="w-full"
      >
        <div className="w-full overflow-x-auto no-scrollbar -mx-4 px-4 pb-1">
          <TabsList className="inline-flex w-auto min-w-full justify-start p-1 bg-muted/60 gap-1 rounded-xl">
            <TabsTrigger
              value="all"
              className="rounded-lg px-2.5 py-1 text-xs font-medium shrink-0"
            >
              All ({allGoals.length})
            </TabsTrigger>
            <TabsTrigger
              value="exam"
              className="rounded-lg px-2.5 py-1 text-xs font-medium shrink-0 flex items-center gap-1.5"
            >
              <span className="size-1.5 rounded-full bg-blue-500" />
              Exam ({examGoals.length})
            </TabsTrigger>
            <TabsTrigger
              value="placement"
              className="rounded-lg px-2.5 py-1 text-xs font-medium shrink-0 flex items-center gap-1.5"
            >
              <span className="size-1.5 rounded-full bg-purple-500" />
              Placement ({placementGoals.length})
            </TabsTrigger>
            <TabsTrigger
              value="project"
              className="rounded-lg px-2.5 py-1 text-xs font-medium shrink-0 flex items-center gap-1.5"
            >
              <span className="size-1.5 rounded-full bg-amber-500" />
              Project ({projectGoals.length})
            </TabsTrigger>
            <TabsTrigger
              value="life"
              className="rounded-lg px-2.5 py-1 text-xs font-medium shrink-0 flex items-center gap-1.5"
            >
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Life ({lifeGoals.length})
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Tab contents */}
        <TabsContent value="all" className="mt-3 space-y-3">
          <GoalCardsList goals={allGoals} />
        </TabsContent>
        <TabsContent value="exam" className="mt-3 space-y-3">
          <GoalCardsList
            goals={examGoals}
            emptyMessage="No exam goals found. Add GATE DA or CAT to get started."
          />
        </TabsContent>
        <TabsContent value="placement" className="mt-3 space-y-3">
          <GoalCardsList
            goals={placementGoals}
            emptyMessage="No placement goals found."
          />
        </TabsContent>
        <TabsContent value="project" className="mt-3 space-y-3">
          <GoalCardsList
            goals={projectGoals}
            emptyMessage="No project goals found."
          />
        </TabsContent>
        <TabsContent value="life" className="mt-3 space-y-3">
          <GoalCardsList
            goals={lifeGoals}
            emptyMessage="No life / personal goals found."
          />
        </TabsContent>
      </Tabs>

      {/* Floating Add Goal Button */}
      <Button
        onClick={() => setIsAddOpen(true)}
        className="fixed bottom-20 right-4 sm:right-6 z-40 shadow-xl rounded-full h-12 px-4 gap-2 bg-primary text-primary-foreground hover:bg-primary/90 transition-all hover:scale-105 active:scale-95"
        aria-label="Add new goal"
      >
        <Plus className="h-5 w-5 stroke-[2.5]" />
        <span className="font-semibold text-sm">New Goal</span>
      </Button>

      {/* Add Goal Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Add New Goal
            </DialogTitle>
            <DialogDescription>
              Define a high-level outcome to break down into milestones and tasks.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateGoal} className="space-y-3.5 py-1">
            {formError && (
              <div className="p-2.5 rounded-lg bg-destructive/10 text-destructive text-xs font-medium">
                {formError}
              </div>
            )}

            {/* Title */}
            <div className="space-y-1">
              <label
                htmlFor="goal-title"
                className="text-xs font-medium text-foreground"
              >
                Goal Title <span className="text-destructive">*</span>
              </label>
              <Input
                id="goal-title"
                placeholder="e.g. GATE DA 2027, System Design"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
              />
            </div>

            {/* Category Select */}
            <div className="space-y-1">
              <label
                htmlFor="goal-category"
                className="text-xs font-medium text-foreground"
              >
                Category
              </label>
              <Select
                items={CATEGORY_ITEMS}
                value={newCategory}
                onValueChange={(val) => setNewCategory(val as GoalCategory)}
              >
                <SelectTrigger id="goal-category" className="w-full">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="exam">Exam (Blue)</SelectItem>
                  <SelectItem value="placement">Placement (Purple)</SelectItem>
                  <SelectItem value="project">Project (Amber)</SelectItem>
                  <SelectItem value="life">Life (Green)</SelectItem>
                  <SelectItem value="daily">Daily (Slate)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Description */}
            <div className="space-y-1">
              <label
                htmlFor="goal-desc"
                className="text-xs font-medium text-foreground"
              >
                Description / Scope
              </label>
              <Textarea
                id="goal-desc"
                placeholder="What is the objective and criteria for success?"
                rows={2}
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
              />
            </div>

            {/* Priority & Target Date in 2 columns */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label
                  htmlFor="goal-priority"
                  className="text-xs font-medium text-foreground"
                >
                  Priority (1-5)
                </label>
                <Select
                  items={PRIORITY_ITEMS}
                  value={String(newPriority)}
                  onValueChange={(val) => setNewPriority(Number(val))}
                >
                  <SelectTrigger id="goal-priority" className="w-full">
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">P5 — Critical</SelectItem>
                    <SelectItem value="4">P4 — High</SelectItem>
                    <SelectItem value="3">P3 — Medium</SelectItem>
                    <SelectItem value="2">P2 — Low</SelectItem>
                    <SelectItem value="1">P1 — Someday</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="goal-target-date"
                  className="text-xs font-medium text-foreground"
                >
                  Target Date
                </label>
                <Input
                  id="goal-target-date"
                  type="date"
                  value={newTargetDate}
                  onChange={(e) => setNewTargetDate(e.target.value)}
                />
              </div>
            </div>

            {/* Importance Slider / Input */}
            <div className="space-y-1.5 p-2.5 rounded-lg border bg-muted/30">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="goal-importance"
                  className="text-xs font-medium text-foreground flex items-center gap-1.5"
                >
                  <Sliders className="h-3.5 w-3.5 text-primary" />
                  Planner Importance Weight:
                </label>
                <span className="text-xs font-bold text-primary tabular-nums">
                  {Number(newImportance).toFixed(2)}
                </span>
              </div>
              <input
                id="goal-importance"
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={newImportance}
                onChange={(e) => setNewImportance(parseFloat(e.target.value))}
                className="w-full accent-primary h-1.5 bg-muted rounded-lg cursor-pointer"
              />
              <p className="text-[10px] text-muted-foreground leading-tight">
                Used by the daily planner scoring formula (0.0 = low weight, 1.0 = top exam/priority).
              </p>
            </div>

            {/* Daily Cap Minutes (Optional) */}
            <div className="space-y-1">
              <label
                htmlFor="goal-daily-cap"
                className="text-xs font-medium text-foreground"
              >
                Daily Study Cap (Minutes)
              </label>
              <Input
                id="goal-daily-cap"
                type="number"
                min="15"
                max="480"
                step="15"
                placeholder="120"
                value={newDailyCap}
                onChange={(e) => setNewDailyCap(parseInt(e.target.value) || 0)}
              />
              <p className="text-[10px] text-muted-foreground">
                Prevents this goal from overbooking a single day.
              </p>
            </div>

            <DialogFooter className="pt-2 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Create Goal</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Subcomponent: Goal cards list
function GoalCardsList({
  goals,
  emptyMessage = "No goals found.",
}: {
  goals: GoalWithStats[];
  emptyMessage?: string;
}) {
  if (goals.length === 0) {
    return (
      <div className="p-8 text-center rounded-xl border border-dashed bg-muted/20">
        <Target className="h-8 w-8 mx-auto text-muted-foreground/50 mb-2" />
        <p className="text-sm font-medium text-muted-foreground">
          {emptyMessage}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {goals.map((goal) => {
        const catConfig = CATEGORY_CONFIG[goal.category] || CATEGORY_CONFIG.daily;
        const daysInfo = formatDaysRemaining(goal.targetDate);

        return (
          <Link
            key={goal.id}
            href={`/goals/${goal.id}`}
            className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl group"
          >
            <Card className="transition-all hover:border-foreground/30 hover:shadow-sm active:scale-[0.99] border relative overflow-hidden">
              {/* Category accent bar on the left */}
              <div
                className={cn(
                  "absolute left-0 top-0 bottom-0 w-1",
                  catConfig.pillClass
                )}
              />

              <CardContent className="p-4 pl-4.5 space-y-3">
                {/* Header row: Category Badge, Priority Stars, Status */}
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    {/* Category badge */}
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border",
                        catConfig.badgeClass
                      )}
                    >
                      <span
                        className={cn(
                          "size-1.5 rounded-full",
                          catConfig.pillClass
                        )}
                      />
                      {catConfig.label}
                    </span>

                    {/* Status badge */}
                    <Badge
                      variant="outline"
                      className={cn(
                        "capitalize text-[10px] px-1.5 py-0 h-4.5 font-medium border",
                        goal.status === "completed"
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                          : goal.status === "archived"
                          ? "bg-muted text-muted-foreground border-border"
                          : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30"
                      )}
                    >
                      {goal.status}
                    </Badge>
                  </div>

                  {/* Priority stars and number */}
                  <div
                    className="flex items-center gap-0.5"
                    title={`Priority ${goal.priority} of 5`}
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={cn(
                          "h-3 w-3",
                          i < goal.priority
                            ? "fill-amber-400 text-amber-400"
                            : "text-muted-foreground/20"
                        )}
                      />
                    ))}
                    <span className="ml-1 text-[11px] font-bold text-foreground/80 tabular-nums">
                      P{goal.priority}
                    </span>
                  </div>
                </div>

                {/* Goal Title & Description */}
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold tracking-tight text-foreground group-hover:text-primary transition-colors line-clamp-1">
                      {goal.title}
                    </h2>
                    <ChevronRight className="h-4 w-4 text-muted-foreground/60 group-hover:translate-x-0.5 group-hover:text-primary transition-all shrink-0" />
                  </div>
                  {goal.description && (
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5 leading-relaxed">
                      {goal.description}
                    </p>
                  )}
                </div>

                {/* Progress Bar & Milestone Count */}
                <div className="space-y-1.5 pt-0.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 text-muted-foreground font-medium text-[11px]">
                      <Layers className="h-3 w-3" />
                      {goal.totalMilestones > 0
                        ? `${goal.completedMilestones}/${goal.totalMilestones} milestones`
                        : `${goal.completedTasks}/${goal.totalTasks} tasks`}
                    </span>
                    <span className="font-bold tabular-nums text-foreground text-xs">
                      {goal.calculatedProgress}%
                    </span>
                  </div>
                  <Progress
                    value={goal.calculatedProgress}
                    className="h-1.5 w-full bg-muted/80"
                  />
                </div>

                {/* Footer: Target Date & Days Remaining */}
                <div className="flex items-center justify-between text-xs pt-1 border-t border-border/50 text-muted-foreground flex-wrap gap-1">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 shrink-0" />
                    <span className="text-[11px] font-medium">
                      {formatDate(goal.targetDate)}
                    </span>
                  </div>

                  <span
                    className={cn(
                      "text-[11px] font-semibold px-2 py-0.5 rounded-md",
                      daysInfo.isOverdue
                        ? "bg-destructive/10 text-destructive"
                        : daysInfo.days !== null && daysInfo.days <= 30
                        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                        : "bg-muted text-muted-foreground"
                    )}
                  >
                    {daysInfo.text}
                  </span>
                </div>
              </CardContent>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
