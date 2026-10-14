"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Calendar,
  Clock,
  Star,
  Target,
  Layers,
  ListTodo,
  CheckCircle2,
  Circle,
  Flag,
  Sparkles,
  ChevronRight,
  Filter,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Separator } from "@/components/ui/separator";
import {
  CATEGORY_CONFIG,
  formatDaysRemaining,
  formatDate,
} from "@/lib/goals-data";
import { useGoalsStore } from "@/lib/goals-store";
import { cn } from "@/lib/utils";

const PRIORITY_ITEMS: Record<string, string> = {
  "5": "P5 — Critical",
  "4": "P4 — High",
  "3": "P3 — Medium",
  "2": "P2 — Low",
  "1": "P1 — Someday",
};

export default function GoalDetailPage() {
  const params = useParams();
  const goalId = (params?.id as string) || "";
  const {
    getGoalDetails,
    toggleTaskStatus,
    toggleMilestoneStatus,
    addMilestone,
    addTask,
    isLoaded,
  } = useGoalsStore();

  const goal = getGoalDetails(goalId);

  // Filter state for tasks by milestone
  const [selectedMilestoneFilter, setSelectedMilestoneFilter] =
    useState<string>("all");

  // Dialog states
  const [isMilestoneOpen, setIsMilestoneOpen] = useState(false);
  const [isTaskOpen, setIsTaskOpen] = useState(false);

  // Add Milestone Form state
  const [mTitle, setMTitle] = useState("");
  const [mTargetDate, setMTargetDate] = useState("");
  const [mDescription, setMDescription] = useState("");
  const [mPriority, setMPriority] = useState<number>(4);
  const [mError, setMError] = useState("");

  // Add Task Form state
  const [tTitle, setTTitle] = useState("");
  const [tMilestoneId, setTMilestoneId] = useState<string>("");
  const [tDueDate, setTDueDate] = useState("");
  const [tDuration, setTDuration] = useState<number>(60);
  const [tPriority, setTPriority] = useState<number>(4);
  const [tNotes, setTNotes] = useState("");
  const [tError, setTError] = useState("");

  // Milestone select options for task creation
  const milestoneSelectItems = useMemo(() => {
    const items: Record<string, string> = {
      [goalId]: "Directly under Goal",
    };
    if (goal?.milestones) {
      goal.milestones.forEach((m) => {
        items[m.id] = m.title;
      });
    }
    return items;
  }, [goal, goalId]);

  if (!isLoaded && !goal) {
    return (
      <div className="p-8 text-center space-y-3">
        <div className="size-6 border-2 border-primary border-t-transparent animate-spin rounded-full mx-auto" />
        <p className="text-xs text-muted-foreground">Loading goal details...</p>
      </div>
    );
  }

  if (!goal) {
    return (
      <div className="px-4 py-8 max-w-lg mx-auto text-center space-y-4">
        <div className="p-8 rounded-xl border border-dashed bg-muted/20 space-y-3">
          <Target className="h-10 w-10 mx-auto text-muted-foreground/60" />
          <h2 className="text-base font-semibold">Goal Not Found</h2>
          <p className="text-xs text-muted-foreground">
            The requested goal ID &ldquo;{goalId}&rdquo; was not found in your
            planner.
          </p>
          <div className="pt-2">
            <Button
              variant="default"
              size="sm"
              render={<Link href="/goals" />}
            >
              <ArrowLeft className="h-4 w-4 mr-1.5" /> Return to Goals List
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const catConfig = CATEGORY_CONFIG[goal.category] || CATEGORY_CONFIG.daily;
  const daysInfo = formatDaysRemaining(goal.targetDate);

  // Compute tasks for each milestone
  const milestonesWithStats = goal.milestones.map((m) => {
    const mTasks = goal.tasks.filter((t) => t.goalId === m.id);
    const mCompletedTasks = mTasks.filter(
      (t) => t.status === "completed"
    ).length;
    const progress =
      mTasks.length > 0
        ? Math.round((mCompletedTasks / mTasks.length) * 100)
        : m.status === "completed"
        ? 100
        : 0;

    return {
      ...m,
      tasks: mTasks,
      completedTasksCount: mCompletedTasks,
      totalTasksCount: mTasks.length,
      calculatedProgress: progress,
    };
  });

  // Filtered tasks list
  const filteredTasks =
    selectedMilestoneFilter === "all"
      ? goal.tasks
      : goal.tasks.filter((t) => t.goalId === selectedMilestoneFilter);

  // Handlers
  const handleCreateMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mTitle.trim()) {
      setMError("Milestone title is required.");
      return;
    }

    addMilestone(goal.id, {
      title: mTitle.trim(),
      targetDate: mTargetDate || null,
      description: mDescription.trim(),
      priority: Number(mPriority),
    });

    setMTitle("");
    setMTargetDate("");
    setMDescription("");
    setMPriority(4);
    setMError("");
    setIsMilestoneOpen(false);
  };

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tTitle.trim()) {
      setTError("Task title is required.");
      return;
    }

    const assignedGoalId = tMilestoneId || goal.id;
    addTask({
      goalId: assignedGoalId,
      title: tTitle.trim(),
      dueDate: tDueDate || null,
      durationMinutes: Number(tDuration) || 60,
      priority: Number(tPriority),
      notes: tNotes.trim(),
    });

    setTTitle("");
    setTMilestoneId("");
    setTDueDate("");
    setTDuration(60);
    setTPriority(4);
    setTNotes("");
    setTError("");
    setIsTaskOpen(false);
  };

  return (
    <div className="relative px-4 py-4 space-y-5 max-w-lg mx-auto w-full pb-24">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          render={<Link href="/goals" />}
          className="-ml-2 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 mr-1.5" /> Goals List
        </Button>

        <Badge
          variant="outline"
          className={cn(
            "capitalize text-[11px] px-2 py-0.5 font-semibold border",
            catConfig.badgeClass
          )}
        >
          {catConfig.label}
        </Badge>
      </div>

      {/* Goal Header Card */}
      <Card className="border relative overflow-hidden shadow-xs">
        <div
          className={cn(
            "absolute left-0 top-0 bottom-0 w-1.5",
            catConfig.pillClass
          )}
        />
        <CardContent className="p-4 pl-5 space-y-3.5">
          {/* Top metadata strip */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5">
              <span
                className={cn(
                  "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold border",
                  catConfig.badgeClass
                )}
              >
                <span
                  className={cn("size-1.5 rounded-full", catConfig.pillClass)}
                />
                {catConfig.label}
              </span>

              <Badge
                variant="outline"
                className={cn(
                  "capitalize text-[10px] px-2 py-0.5 font-medium border",
                  goal.status === "completed"
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                    : "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/30"
                )}
              >
                {goal.status}
              </Badge>
            </div>

            {/* Priority and Importance */}
            <div className="flex items-center gap-2">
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
                <span className="ml-1 text-[11px] font-bold text-foreground tabular-nums">
                  P{goal.priority}
                </span>
              </div>
            </div>
          </div>

          {/* Goal Title & Description */}
          <div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              {goal.title}
            </h1>
            {goal.description && (
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                {goal.description}
              </p>
            )}
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-3 gap-2 pt-1 border-t border-border/50 text-xs">
            <div className="space-y-0.5">
              <span className="text-[10px] text-muted-foreground block font-medium">
                Target Date
              </span>
              <span className="font-semibold text-[11px] flex items-center gap-1">
                <Calendar className="h-3 w-3 text-muted-foreground shrink-0" />
                {formatDate(goal.targetDate)}
              </span>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] text-muted-foreground block font-medium">
                Timeline
              </span>
              <span
                className={cn(
                  "text-[11px] font-bold inline-block px-1.5 py-0.5 rounded",
                  daysInfo.isOverdue
                    ? "bg-destructive/10 text-destructive"
                    : "bg-muted text-foreground"
                )}
              >
                {daysInfo.text}
              </span>
            </div>

            <div className="space-y-0.5">
              <span className="text-[10px] text-muted-foreground block font-medium">
                Daily Cap
              </span>
              <span className="font-semibold text-[11px] flex items-center gap-1">
                <Clock className="h-3 w-3 text-muted-foreground shrink-0" />
                {goal.dailyCapMinutes ? `${goal.dailyCapMinutes}m` : "None"}
              </span>
            </div>
          </div>

          {/* Overall Progress Bar */}
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-[11px] text-foreground">
                Overall Goal Progress
              </span>
              <span className="font-bold tabular-nums text-foreground">
                {goal.calculatedProgress}%
              </span>
            </div>
            <Progress
              value={goal.calculatedProgress}
              className="h-2 w-full bg-muted"
            />
            <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-0.5">
              <span>
                {goal.completedMilestones} of {goal.totalMilestones} milestones
                done
              </span>
              <span>
                {goal.completedTasks} of {goal.totalTasks} tasks completed
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Milestones Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold tracking-tight">Milestones</h2>
            <Badge
              variant="secondary"
              className="text-[10px] px-1.5 py-0 h-4 font-bold"
            >
              {goal.milestones.length}
            </Badge>
          </div>
          <Button
            size="xs"
            variant="outline"
            onClick={() => setIsMilestoneOpen(true)}
            className="gap-1 text-xs"
          >
            <Plus className="h-3.5 w-3.5" /> Add Milestone
          </Button>
        </div>

        {milestonesWithStats.length === 0 ? (
          <div className="p-6 text-center rounded-xl border border-dashed bg-muted/20">
            <Layers className="h-6 w-6 mx-auto text-muted-foreground/50 mb-1" />
            <p className="text-xs text-muted-foreground">
              No milestones defined yet. Break this goal into 3-5 key syllabus or
              project milestones.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {milestonesWithStats.map((milestone) => {
              const isSelected = selectedMilestoneFilter === milestone.id;
              const isDone = milestone.status === "completed";

              return (
                <div
                  key={milestone.id}
                  onClick={() =>
                    setSelectedMilestoneFilter(
                      isSelected ? "all" : milestone.id
                    )
                  }
                  className={cn(
                    "p-3 rounded-xl border bg-card transition-all cursor-pointer relative",
                    isSelected
                      ? "ring-2 ring-primary border-transparent bg-primary/5"
                      : "hover:border-foreground/30"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleMilestoneStatus(milestone.id);
                          }}
                          className="text-muted-foreground hover:text-primary transition-colors focus:outline-none"
                          title="Toggle milestone completion"
                        >
                          {isDone ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 fill-emerald-500/20" />
                          ) : (
                            <Circle className="h-4 w-4 text-muted-foreground" />
                          )}
                        </button>
                        <h3
                          className={cn(
                            "text-xs font-bold tracking-tight truncate",
                            isDone && "line-through text-muted-foreground"
                          )}
                        >
                          {milestone.title}
                        </h3>
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[9px] px-1.5 py-0 h-4 uppercase tracking-wider font-semibold",
                            isDone
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          {isDone ? "Done" : "Active"}
                        </Badge>
                      </div>

                      {milestone.description && (
                        <p className="text-[11px] text-muted-foreground line-clamp-1 pl-6">
                          {milestone.description}
                        </p>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-xs font-bold tabular-nums text-foreground">
                        {milestone.calculatedProgress}%
                      </span>
                    </div>
                  </div>

                  {/* Milestone Progress Bar */}
                  <div className="mt-2.5 space-y-1">
                    <Progress
                      value={milestone.calculatedProgress}
                      className="h-1 w-full bg-muted/80"
                    />
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground pt-0.5">
                      <span>
                        {milestone.completedTasksCount}/
                        {milestone.totalTasksCount} tasks completed
                      </span>
                      {milestone.targetDate && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-2.5 w-2.5" />
                          {formatDate(milestone.targetDate)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Filter affordance */}
                  {isSelected && (
                    <div className="mt-2 pt-1.5 border-t border-primary/20 flex items-center justify-between text-[10px] text-primary font-medium">
                      <span>Filtering tasks below</span>
                      <span>Tap to clear filter</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Separator />

      {/* Tasks Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ListTodo className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold tracking-tight">Tasks</h2>
            <Badge
              variant="secondary"
              className="text-[10px] px-1.5 py-0 h-4 font-bold"
            >
              {filteredTasks.length}
            </Badge>
          </div>
          <Button
            size="xs"
            onClick={() => setIsTaskOpen(true)}
            className="gap-1 text-xs"
          >
            <Plus className="h-3.5 w-3.5" /> Add Task
          </Button>
        </div>

        {/* Milestone filter banner if active */}
        {selectedMilestoneFilter !== "all" && (
          <div className="flex items-center justify-between p-2 rounded-lg bg-primary/10 border border-primary/20 text-xs">
            <div className="flex items-center gap-1.5 truncate">
              <Filter className="h-3.5 w-3.5 text-primary shrink-0" />
              <span className="text-[11px] font-medium text-foreground truncate">
                Showing tasks for:{" "}
                <strong className="font-bold">
                  {goal.milestones.find(
                    (m) => m.id === selectedMilestoneFilter
                  )?.title || "Selected Milestone"}
                </strong>
              </span>
            </div>
            <button
              onClick={() => setSelectedMilestoneFilter("all")}
              className="text-[11px] font-semibold text-primary hover:underline shrink-0 ml-2"
            >
              Show All
            </button>
          </div>
        )}

        {/* Tasks List */}
        {filteredTasks.length === 0 ? (
          <div className="p-6 text-center rounded-xl border border-dashed bg-muted/20 space-y-1">
            <ListTodo className="h-6 w-6 mx-auto text-muted-foreground/50" />
            <p className="text-xs font-medium text-muted-foreground">
              No tasks found under this selection.
            </p>
            <p className="text-[10px] text-muted-foreground/80">
              Click &ldquo;Add Task&rdquo; to schedule study blocks or problem
              sets.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredTasks.map((task) => {
              const isCompleted = task.status === "completed";
              const parentMilestone = goal.milestones.find(
                (m) => m.id === task.goalId
              );

              return (
                <div
                  key={task.id}
                  className={cn(
                    "p-3 rounded-xl border bg-card transition-all flex items-start gap-3",
                    isCompleted
                      ? "bg-muted/30 border-muted-foreground/20 opacity-80"
                      : "hover:border-foreground/30 shadow-2xs"
                  )}
                >
                  {/* Interactive Checkbox */}
                  <div className="pt-0.5">
                    <Checkbox
                      checked={isCompleted}
                      onCheckedChange={() => toggleTaskStatus(task.id)}
                      aria-label={`Mark "${task.title}" as ${
                        isCompleted ? "pending" : "completed"
                      }`}
                    />
                  </div>

                  {/* Task Content */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <p
                      onClick={() => toggleTaskStatus(task.id)}
                      className={cn(
                        "text-xs font-medium leading-snug cursor-pointer",
                        isCompleted
                          ? "line-through text-muted-foreground"
                          : "text-foreground font-semibold"
                      )}
                    >
                      {task.title}
                    </p>

                    {task.notes && (
                      <p className="text-[10px] text-muted-foreground line-clamp-1">
                        {task.notes}
                      </p>
                    )}

                    {/* Metadata tags */}
                    <div className="flex items-center gap-2 flex-wrap pt-0.5 text-[10px] text-muted-foreground">
                      {parentMilestone && (
                        <span className="px-1.5 py-0.5 rounded bg-muted font-medium text-[9px] text-foreground/80 truncate max-w-[140px]">
                          {parentMilestone.title}
                        </span>
                      )}

                      {task.dueDate && (
                        <span className="flex items-center gap-1 font-medium">
                          <Calendar className="h-2.5 w-2.5" />
                          {formatDate(task.dueDate)}
                        </span>
                      )}

                      <span className="flex items-center gap-1 font-medium">
                        <Clock className="h-2.5 w-2.5" />
                        {task.durationMinutes}m
                      </span>

                      <span className="flex items-center gap-0.5 font-bold text-amber-600 dark:text-amber-400">
                        <Flag className="h-2.5 w-2.5 fill-amber-500/20" />
                        P{task.priority}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Milestone Dialog */}
      <Dialog open={isMilestoneOpen} onOpenChange={setIsMilestoneOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" />
              Add Milestone to {goal.title}
            </DialogTitle>
            <DialogDescription>
              Create a child milestone to divide this goal into manageable phases.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateMilestone} className="space-y-3 py-1">
            {mError && (
              <div className="p-2 rounded bg-destructive/10 text-destructive text-xs font-medium">
                {mError}
              </div>
            )}

            <div className="space-y-1">
              <label
                htmlFor="m-title"
                className="text-xs font-medium text-foreground"
              >
                Milestone Title <span className="text-destructive">*</span>
              </label>
              <Input
                id="m-title"
                placeholder="e.g. Calculus & Optimization, Core API"
                value={mTitle}
                onChange={(e) => setMTitle(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label
                  htmlFor="m-target-date"
                  className="text-xs font-medium text-foreground"
                >
                  Target Date
                </label>
                <Input
                  id="m-target-date"
                  type="date"
                  value={mTargetDate}
                  onChange={(e) => setMTargetDate(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="m-priority"
                  className="text-xs font-medium text-foreground"
                >
                  Priority (1-5)
                </label>
                <Select
                  items={PRIORITY_ITEMS}
                  value={String(mPriority)}
                  onValueChange={(val) => setMPriority(Number(val))}
                >
                  <SelectTrigger id="m-priority" className="w-full">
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
            </div>

            <div className="space-y-1">
              <label
                htmlFor="m-description"
                className="text-xs font-medium text-foreground"
              >
                Description (Optional)
              </label>
              <Textarea
                id="m-description"
                placeholder="Topics covered or criteria for completion..."
                rows={2}
                value={mDescription}
                onChange={(e) => setMDescription(e.target.value)}
              />
            </div>

            <DialogFooter className="pt-2 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsMilestoneOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Add Milestone</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Task Dialog */}
      <Dialog open={isTaskOpen} onOpenChange={setIsTaskOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ListTodo className="h-4 w-4 text-primary" />
              Add Task to {goal.title}
            </DialogTitle>
            <DialogDescription>
              Schedule a concrete study unit, practice drill, or project task.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateTask} className="space-y-3 py-1">
            {tError && (
              <div className="p-2 rounded bg-destructive/10 text-destructive text-xs font-medium">
                {tError}
              </div>
            )}

            <div className="space-y-1">
              <label
                htmlFor="t-title"
                className="text-xs font-medium text-foreground"
              >
                Task Title <span className="text-destructive">*</span>
              </label>
              <Input
                id="t-title"
                placeholder="e.g. Solve 2023 GATE DA PYQs (30 questions)"
                value={tTitle}
                onChange={(e) => setTTitle(e.target.value)}
                required
              />
            </div>

            {/* Linked Milestone Select */}
            <div className="space-y-1">
              <label
                htmlFor="t-milestone"
                className="text-xs font-medium text-foreground"
              >
                Linked Milestone
              </label>
              <Select
                items={milestoneSelectItems}
                value={tMilestoneId || goalId}
                onValueChange={(val) => setTMilestoneId(val as string)}
              >
                <SelectTrigger id="t-milestone" className="w-full">
                  <SelectValue placeholder="Select milestone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={goalId}>
                    Directly under Goal ({goal.title})
                  </SelectItem>
                  {goal.milestones.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1">
                <label
                  htmlFor="t-due-date"
                  className="text-xs font-medium text-foreground"
                >
                  Due Date
                </label>
                <Input
                  id="t-due-date"
                  type="date"
                  value={tDueDate}
                  onChange={(e) => setTDueDate(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="t-duration"
                  className="text-xs font-medium text-foreground"
                >
                  Duration (min)
                </label>
                <Input
                  id="t-duration"
                  type="number"
                  min="5"
                  max="360"
                  step="15"
                  value={tDuration}
                  onChange={(e) => setTDuration(parseInt(e.target.value) || 30)}
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="t-priority"
                  className="text-xs font-medium text-foreground"
                >
                  Priority
                </label>
                <Select
                  items={PRIORITY_ITEMS}
                  value={String(tPriority)}
                  onValueChange={(val) => setTPriority(Number(val))}
                >
                  <SelectTrigger id="t-priority" className="w-full">
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">P5</SelectItem>
                    <SelectItem value="4">P4</SelectItem>
                    <SelectItem value="3">P3</SelectItem>
                    <SelectItem value="2">P2</SelectItem>
                    <SelectItem value="1">P1</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="t-notes"
                className="text-xs font-medium text-foreground"
              >
                Notes (Optional)
              </label>
              <Textarea
                id="t-notes"
                placeholder="Specific problem numbers, references, or tips..."
                rows={2}
                value={tNotes}
                onChange={(e) => setTNotes(e.target.value)}
              />
            </div>

            <DialogFooter className="pt-2 gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsTaskOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Add Task</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
