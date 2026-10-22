"use client";

import * as React from "react";
import { useState } from "react";
import Link from "next/link";
import {
  GraduationCap,
  Calendar,
  Clock,
  ArrowRight,
  Plus,
  BookOpen,
  Award,
  AlertCircle,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLifeOS } from "@/lib/lifeos-store";

export interface ExamGoal {
  id: string;
  title: string;
  subtitle: string;
  targetDate: string; // ISO format or string
  formattedDate: string;
  daysRemaining: number;
  syllabusCoverage: number; // 0 - 100
  mockTestsCount: number;
  avgScore: number;
  keyTopics: string[];
}

export const INITIAL_EXAMS: ExamGoal[] = [
  {
    id: "gate-da-2027",
    title: "GATE DA 2027",
    subtitle: "Data Science & Artificial Intelligence",
    targetDate: "2027-02-07",
    formattedDate: "Feb 07, 2027",
    daysRemaining: 116, // >60 days: GREEN
    syllabusCoverage: 45,
    mockTestsCount: 6,
    avgScore: 68,
    keyTopics: ["Probability & Stats", "Linear Algebra", "Machine Learning", "DSA"],
  },
  {
    id: "cat-2026",
    title: "CAT 2026",
    subtitle: "Common Admission Test (IIMs)",
    targetDate: "2026-11-29",
    formattedDate: "Nov 29, 2026",
    daysRemaining: 46, // 30-60 days: YELLOW
    syllabusCoverage: 68,
    mockTestsCount: 9,
    avgScore: 76,
    keyTopics: ["Quantitative Aptitude", "DILR", "VARC"],
  },
  {
    id: "placement-2026",
    title: "Placement Assessment",
    subtitle: "Final Year Tech Drive Assessment",
    targetDate: "2026-11-04",
    formattedDate: "Nov 04, 2026",
    daysRemaining: 21, // <30 days: RED
    syllabusCoverage: 82,
    mockTestsCount: 5,
    avgScore: 84,
    keyTopics: ["DSA & Trees", "System Design", "SQL & OS"],
  },
];

export function getExamUrgency(daysRemaining: number) {
  if (daysRemaining > 60) {
    return {
      tier: "green" as const,
      badgeClass:
        "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
      numberClass: "text-emerald-600 dark:text-emerald-400",
      progressClass: "[&_[data-slot=progress-indicator]]:bg-emerald-500",
      label: "On Horizon",
    };
  }
  if (daysRemaining >= 30) {
    return {
      tier: "yellow" as const,
      badgeClass:
        "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
      numberClass: "text-amber-600 dark:text-amber-400",
      progressClass: "[&_[data-slot=progress-indicator]]:bg-amber-500",
      label: "Approaching",
    };
  }
  return {
    tier: "red" as const,
    badgeClass:
      "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-400",
    numberClass: "text-rose-600 dark:text-rose-400",
    progressClass: "[&_[data-slot=progress-indicator]]:bg-rose-500",
    label: "Final Sprint",
  };
}

export default function ExamsPage() {
  const { exams: storedExams, addExam } = useLifeOS();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // New exam form state
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [targetDate, setTargetDate] = useState("2027-04-15");
  const [coverage, setCoverage] = useState(25);

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    addExam({
      title: title.trim(),
      subtitle: subtitle.trim() || "Target Examination",
      targetDate,
      syllabusCoverage: coverage,
    });

    setTitle("");
    setSubtitle("");
    setIsDialogOpen(false);
  };

  return (
    <div className="space-y-5 px-4 py-5 max-w-lg mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Exams & Targets</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Countdown, syllabus coverage, and performance benchmarks.
          </p>
        </div>
        <Button
          size="sm"
          className="gap-1.5 shadow-xs"
          onClick={() => setIsDialogOpen(true)}
        >
          <Plus className="h-4 w-4" />
          <span>Add Exam</span>
        </Button>
      </div>

      {/* Color Code Urgency Legend */}
      <div className="flex items-center justify-between p-2.5 rounded-lg border bg-muted/30 text-[11px] text-muted-foreground">
        <span className="font-medium text-foreground">Timeline:</span>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>&gt;60d</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <span>30-60d</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            <span>&lt;30d</span>
          </div>
        </div>
      </div>

      {/* Exam Cards List */}
      <div className="space-y-4">
        {storedExams.length === 0 ? (
          <Card className="p-8 border-dashed border-2 text-center space-y-3 bg-muted/20">
            <div className="size-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
              <GraduationCap className="size-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-foreground">No Exam Targets Yet</h3>
              <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                Track competitive exams (GATE, CAT, GRE, Placements) with syllabus coverage and mock test analytics.
              </p>
            </div>
            <div className="pt-1">
              <Button size="sm" onClick={() => setIsDialogOpen(true)} className="gap-1.5 text-xs">
                <Plus className="size-3.5" /> Add Your Target Exam
              </Button>
            </div>
          </Card>
        ) : (
          storedExams.map((exam) => {
          const urgency = getExamUrgency(exam.daysRemaining);

          return (
            <Link
              key={exam.id}
              href={`/exams/${exam.id}`}
              className="block group focus:outline-none"
            >
              <Card className="transition-all duration-200 border-border/70 hover:border-border hover:shadow-xs group-hover:ring-1 group-hover:ring-primary/20">
                <CardHeader className="p-4 pb-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-base font-semibold group-hover:text-primary transition-colors truncate">
                          {exam.title}
                        </CardTitle>
                      </div>
                      <CardDescription className="text-xs truncate">
                        {exam.subtitle}
                      </CardDescription>
                    </div>

                    {/* Countdown Chip */}
                    <div
                      className={cn(
                        "flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold tabular-nums shrink-0",
                        urgency.badgeClass
                      )}
                    >
                      <Clock className="h-3 w-3" />
                      <span>{exam.daysRemaining}d left</span>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-4 pt-0 space-y-3.5">
                  {/* Big number countdown & Target date info */}
                  <div className="flex items-baseline justify-between rounded-lg bg-muted/40 p-3">
                    <div className="space-y-0.5">
                      <span className="text-[11px] font-medium text-muted-foreground block">
                        Target Date
                      </span>
                      <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                        <span>{exam.formattedDate}</span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className={cn("text-2xl font-bold tracking-tight tabular-nums leading-none", urgency.numberClass)}>
                        {exam.daysRemaining}
                      </div>
                      <span className="text-[10px] text-muted-foreground">
                        days remaining
                      </span>
                    </div>
                  </div>

                  {/* Syllabus Coverage Progress */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-foreground">
                        Syllabus Coverage
                      </span>
                      <span className="font-semibold tabular-nums text-foreground">
                        {exam.syllabusCoverage}%
                      </span>
                    </div>

                    <Progress
                      value={exam.syllabusCoverage}
                      className={cn("h-2", urgency.progressClass)}
                    />
                  </div>

                  {/* Stats & Topics Footer */}
                  <div className="flex items-center justify-between pt-1 border-t border-border/50 text-[11px] text-muted-foreground">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Award className="h-3 w-3" />
                        <span>{exam.mockTestsCount} mocks</span>
                      </span>
                      {exam.avgScore > 0 && (
                        <span className="flex items-center gap-1">
                          <TrendingUp className="h-3 w-3" />
                          <span>Avg: {exam.avgScore}%</span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-primary group-hover:translate-x-0.5 transition-transform font-medium">
                      <span>View Detail</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })
      )}
      </div>

      {/* Add Exam Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-[340px] sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Exam Target</DialogTitle>
            <DialogDescription>
              Track syllabus completion and log full-length mock scores.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddExam} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Exam Title
              </label>
              <Input
                placeholder="e.g. GATE CS 2027, GRE General"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Subtitle / Specialization
              </label>
              <Input
                placeholder="e.g. Computer Science, Quant Focus"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Target Exam Date
              </label>
              <Input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-foreground">
                  Current Syllabus Coverage
                </label>
                <span className="text-xs font-semibold tabular-nums">
                  {coverage}%
                </span>
              </div>
              <Input
                type="number"
                min={0}
                max={100}
                value={coverage}
                onChange={(e) =>
                  setCoverage(Math.max(0, Math.min(100, parseInt(e.target.value) || 0)))
                }
              />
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
              <Button type="submit" size="sm" disabled={!title.trim()}>
                Save Target
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
