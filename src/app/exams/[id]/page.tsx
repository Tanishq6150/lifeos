"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Clock,
  Plus,
  TrendingUp,
  Award,
  AlertCircle,
  CheckCircle2,
  ListOrdered,
  BookOpen,
  Filter,
  BarChart2,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getExamUrgency } from "../page";
import { parseSyllabusText, type ParsedMilestone } from "@/lib/syllabus-parser";
import { FileUp, Check, Sparkles, Loader2 } from "lucide-react";
import { useLifeOS } from "@/lib/lifeos-store";

interface Milestone {
  id: string;
  title: string;
  coverage: number; // 0-100
  status: "strong" | "in-progress" | "needs-focus";
  notes?: string;
}

interface MockTestEntry {
  id: string;
  date: string;
  name: string;
  section: string;
  score: number;
  maxScore: number;
  minutesTaken: number;
  weakTopics: string;
}

interface ExamDetailData {
  id: string;
  title: string;
  subtitle: string;
  targetDate: string;
  formattedDate: string;
  daysRemaining: number;
  syllabusCoverage: number;
  milestones: Milestone[];
  mockTests: MockTestEntry[];
}

const DEFAULT_EXAMS_DATA: Record<string, ExamDetailData> = {
  "gate-da-2027": {
    id: "gate-da-2027",
    title: "GATE DA 2027",
    subtitle: "Data Science & Artificial Intelligence",
    targetDate: "2027-02-07",
    formattedDate: "Feb 07, 2027",
    daysRemaining: 116,
    syllabusCoverage: 45,
    milestones: [
      {
        id: "m-1",
        title: "Probability & Statistics",
        coverage: 85,
        status: "strong",
        notes: "Random variables, Bayes theorem, Distributions completed",
      },
      {
        id: "m-2",
        title: "Linear Algebra",
        coverage: 70,
        status: "strong",
        notes: "Matrices, Eigenvalues, SVD in progress",
      },
      {
        id: "m-3",
        title: "Machine Learning",
        coverage: 55,
        status: "in-progress",
        notes: "Supervised models done. Unsupervised & Neural Networks pending",
      },
      {
        id: "m-4",
        title: "Data Structures & Algorithms",
        coverage: 60,
        status: "in-progress",
        notes: "Trees, Graphs, Sorting algorithms mastered",
      },
      {
        id: "m-5",
        title: "Database Management & Warehousing",
        coverage: 40,
        status: "needs-focus",
        notes: "ER modeling done, SQL joins & Normalization in progress",
      },
      {
        id: "m-6",
        title: "General Aptitude & Reasoning",
        coverage: 90,
        status: "strong",
        notes: "Verbal & Numerical aptitude speed practice ongoing",
      },
    ],
    mockTests: [
      {
        id: "mock-1",
        date: "Aug 15, 2026",
        name: "Diagnostic Mock #1",
        section: "Full Length",
        score: 48,
        maxScore: 100,
        minutesTaken: 175,
        weakTopics: "Eigenvalues, Bayes Theorem, SQL Group By",
      },
      {
        id: "mock-2",
        date: "Sep 01, 2026",
        name: "Math & Stats Subject Test",
        section: "Math & Stats",
        score: 58,
        maxScore: 100,
        minutesTaken: 120,
        weakTopics: "Hypothesis Testing, Rank of Matrix",
      },
      {
        id: "mock-3",
        date: "Sep 15, 2026",
        name: "Full Mock #2",
        section: "Full Length",
        score: 63,
        maxScore: 100,
        minutesTaken: 180,
        weakTopics: "Tree traversals, SVD Decomposition",
      },
      {
        id: "mock-4",
        date: "Sep 30, 2026",
        name: "ML & DSA Subject Test",
        section: "ML & DSA",
        score: 69,
        maxScore: 100,
        minutesTaken: 140,
        weakTopics: "Backpropagation equations, Graph DFS",
      },
      {
        id: "mock-5",
        date: "Oct 08, 2026",
        name: "Full Mock #3",
        section: "Full Length",
        score: 74,
        maxScore: 100,
        minutesTaken: 170,
        weakTopics: "SVM Dual formulation, SQL Edge cases",
      },
      {
        id: "mock-6",
        date: "Oct 13, 2026",
        name: "Full Mock #4",
        section: "Full Length",
        score: 79,
        maxScore: 100,
        minutesTaken: 165,
        weakTopics: "PCA variance calculations",
      },
    ],
  },
  "cat-2026": {
    id: "cat-2026",
    title: "CAT 2026",
    subtitle: "Common Admission Test (IIMs)",
    targetDate: "2026-11-29",
    formattedDate: "Nov 29, 2026",
    daysRemaining: 46,
    syllabusCoverage: 68,
    milestones: [
      {
        id: "cat-m-1",
        title: "Quantitative Aptitude (QA)",
        coverage: 72,
        status: "strong",
        notes: "Arithmetic, Algebra completed. Geometry in review",
      },
      {
        id: "cat-m-2",
        title: "Data Interpretation & Logical Reasoning (DILR)",
        coverage: 65,
        status: "in-progress",
        notes: "Matrix arrangements, Games & tournaments practice",
      },
      {
        id: "cat-m-3",
        title: "Verbal Ability & Reading Comprehension (VARC)",
        coverage: 80,
        status: "strong",
        notes: "Daily 4 RCs + Para jumbles",
      },
    ],
    mockTests: [
      {
        id: "cat-mock-1",
        date: "Aug 20, 2026",
        name: "SimCAT 1",
        section: "Full Length",
        score: 62,
        maxScore: 198,
        minutesTaken: 120,
        weakTopics: "Number Systems, Arrangement sets",
      },
      {
        id: "cat-mock-2",
        date: "Sep 05, 2026",
        name: "SimCAT 3",
        section: "Full Length",
        score: 78,
        maxScore: 198,
        minutesTaken: 120,
        weakTopics: "Para Jumbles, Games & Tournaments",
      },
      {
        id: "cat-mock-3",
        date: "Sep 20, 2026",
        name: "Sectional QA Sprint",
        section: "Quant Only",
        score: 36,
        maxScore: 66,
        minutesTaken: 40,
        weakTopics: "Coordinate Geometry, Modern Math",
      },
      {
        id: "cat-mock-4",
        date: "Oct 02, 2026",
        name: "SimCAT 5",
        section: "Full Length",
        score: 95,
        maxScore: 198,
        minutesTaken: 120,
        weakTopics: "DILR matrix puzzles, Time management",
      },
      {
        id: "cat-mock-5",
        date: "Oct 11, 2026",
        name: "SimCAT 7",
        section: "Full Length",
        score: 110,
        maxScore: 198,
        minutesTaken: 120,
        weakTopics: "Philosophy RC passages",
      },
    ],
  },
};

export default function ExamDetailPage() {
  const params = useParams();
  const router = useRouter();
  const examId = (params?.id as string) || "gate-da-2027";
  const { exams: storedExams, updateExam } = useLifeOS();

  const foundExam = storedExams.find((e) => e.id === examId);

  const [exam, setExam] = useState<ExamDetailData>(() => {
    if (foundExam) {
      return {
        id: foundExam.id,
        title: foundExam.title,
        subtitle: foundExam.subtitle,
        targetDate: foundExam.targetDate,
        formattedDate: foundExam.formattedDate,
        daysRemaining: foundExam.daysRemaining,
        syllabusCoverage: foundExam.syllabusCoverage,
        milestones: (foundExam.milestones as any) || [],
        mockTests: (foundExam.mockTests as any) || [],
      };
    }
    return DEFAULT_EXAMS_DATA[examId] || DEFAULT_EXAMS_DATA["gate-da-2027"];
  });

  // Sync when storedExams change
  useEffect(() => {
    if (foundExam) {
      setExam({
        id: foundExam.id,
        title: foundExam.title,
        subtitle: foundExam.subtitle,
        targetDate: foundExam.targetDate,
        formattedDate: foundExam.formattedDate,
        daysRemaining: foundExam.daysRemaining,
        syllabusCoverage: foundExam.syllabusCoverage,
        milestones: (foundExam.milestones as any) || [],
        mockTests: (foundExam.mockTests as any) || [],
      });
    }
  }, [foundExam]);

  const [isMounted, setIsMounted] = useState(false);
  const [isAddMockOpen, setIsAddMockOpen] = useState(false);

  // New mock form state
  const [testName, setTestName] = useState("");
  const [testDate, setTestDate] = useState("2026-10-14");
  const [section, setSection] = useState("Full Length");
  const [score, setScore] = useState(82);
  const [maxScore, setMaxScore] = useState(100);
  const [timeTaken, setTimeTaken] = useState(160);
  const [weakTopics, setWeakTopics] = useState("");

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const urgency = getExamUrgency(exam.daysRemaining);

  const handleAddMock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!testName.trim()) return;

    const formattedDate = new Date(testDate).toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });

    const newMock: MockTestEntry = {
      id: `mock-${Date.now()}`,
      date: formattedDate,
      name: testName.trim(),
      section: section.trim() || "Full Length",
      score: Number(score),
      maxScore: Number(maxScore) || 100,
      minutesTaken: Number(timeTaken) || 0,
      weakTopics: weakTopics.trim() || "None logged",
    };

    setExam((prev) => ({
      ...prev,
      mockTests: [...prev.mockTests, newMock],
    }));

    if (foundExam) {
      updateExam(examId, (prev) => ({
        ...prev,
        mockTests: [...(prev.mockTests || []), newMock as any],
        mockTestsCount: (prev.mockTestsCount || 0) + 1,
      }));
    }

    setTestName("");
    setWeakTopics("");
    setIsAddMockOpen(false);
  };

  // Syllabus Import state (FR-10)
  const [isImportSyllabusOpen, setIsImportSyllabusOpen] = useState(false);
  const [syllabusInput, setSyllabusInput] = useState(
    "# Module 1: Foundations\n- Concept overview (45m)\n- Key formulas (60m)\n\n# Module 2: Practice & PYQs\n- Solve past 5 years questions (90m)"
  );
  const [aiParsing, setAiParsing] = useState(false);
  const [importSuccessNotice, setImportSuccessNotice] = useState<string | null>(null);

  const previewMilestones = parseSyllabusText(syllabusInput);
  const totalPreviewTasks = previewMilestones.reduce((acc, m) => acc + m.tasks.length, 0);

  const handleAIAutoParse = async () => {
    if (!syllabusInput.trim()) return;
    setAiParsing(true);
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "parse-syllabus",
          prompt: syllabusInput,
        }),
      });
      const json = await res.json();
      if (json.data?.milestones) {
        const formatted = json.data.milestones
          .map(
            (m: any) =>
              `# ${m.title}\n${(m.tasks || [])
                .map((t: any) => `- ${t.title} (${t.estimatedMinutes || 45}m)`)
                .join("\n")}`
          )
          .join("\n\n");
        setSyllabusInput(formatted);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAiParsing(false);
    }
  };

  const handleConfirmImport = () => {
    if (previewMilestones.length === 0) return;

    const newMilestones: Milestone[] = previewMilestones.map((pm, idx) => ({
      id: `m-imported-${Date.now()}-${idx}`,
      title: pm.title,
      coverage: 0,
      status: "needs-focus",
      notes: `${pm.tasks.length} topics: ${pm.tasks.map((t) => t.title).slice(0, 3).join(", ")}${pm.tasks.length > 3 ? "..." : ""}`,
    }));

    setExam((prev) => ({
      ...prev,
      milestones: [...prev.milestones, ...newMilestones],
    }));

    if (foundExam) {
      updateExam(examId, (prev) => ({
        ...prev,
        milestones: [...(prev.milestones || []), ...(newMilestones as any)],
      }));
    }

    setIsImportSyllabusOpen(false);
    setImportSuccessNotice(
      `Successfully imported ${newMilestones.length} modules and ${totalPreviewTasks} tasks into syllabus!`
    );
    setTimeout(() => setImportSuccessNotice(null), 4000);
  };

  // Prepare chart data (normalized to percentage)
  const chartData = exam.mockTests.map((t, idx) => ({
    name: `M${idx + 1}`,
    fullName: t.name,
    date: t.date,
    percentage: Math.round((t.score / (t.maxScore || 100)) * 100),
    rawScore: `${t.score}/${t.maxScore}`,
    section: t.section,
  }));

  const averagePercentage =
    exam.mockTests.length > 0
      ? Math.round(
          exam.mockTests.reduce(
            (acc, m) => acc + (m.score / (m.maxScore || 100)) * 100,
            0
          ) / exam.mockTests.length
        )
      : 0;

  const highestPercentage =
    exam.mockTests.length > 0
      ? Math.round(
          Math.max(
            ...exam.mockTests.map(
              (m) => (m.score / (m.maxScore || 100)) * 100
            )
          )
        )
      : 0;

  return (
    <div className="space-y-6 px-4 py-5 max-w-lg mx-auto">
      {/* Back Button & Breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href="/exams"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Exams</span>
        </Link>
        <span className="text-[11px] text-muted-foreground">
          Target Goal Tracking
        </span>
      </div>

      {/* Exam Header Card */}
      <Card className="border-border/70 overflow-hidden shadow-xs">
        <CardHeader className="p-4 pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <CardTitle className="text-lg font-bold tracking-tight">
                {exam.title}
              </CardTitle>
              <CardDescription className="text-xs">
                {exam.subtitle}
              </CardDescription>
            </div>

            {/* Countdown Badge */}
            <div
              className={cn(
                "flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold tabular-nums shrink-0",
                urgency.badgeClass
              )}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{exam.daysRemaining} days left</span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-4 pt-0 space-y-4">
          {/* Target date and Urgency callout */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-muted/40 text-xs">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <span className="text-[10px] uppercase font-semibold tracking-wider text-muted-foreground block">
                  Target Exam Date
                </span>
                <span className="font-medium text-foreground">
                  {exam.formattedDate}
                </span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] uppercase font-semibold tracking-wider text-muted-foreground block">
                Status
              </span>
              <span className={cn("font-semibold", urgency.numberClass)}>
                {urgency.label}
              </span>
            </div>
          </div>

          {/* Overall Syllabus Coverage */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-foreground">
                Total Syllabus Coverage
              </span>
              <span className="font-semibold tabular-nums">
                {exam.syllabusCoverage}%
              </span>
            </div>
            <Progress
              value={exam.syllabusCoverage}
              className={cn("h-2", urgency.progressClass)}
            />
          </div>
        </CardContent>
      </Card>

      {/* SECTION 1: Syllabus Milestones */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <BookOpen className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold tracking-tight">
              Syllabus Coverage Breakdown
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {exam.milestones.length} Modules
            </span>
            <Button
              size="xs"
              variant="outline"
              className="text-[11px] h-7 gap-1 px-2 border-primary/30 hover:bg-primary/10 hover:text-primary"
              onClick={() => setIsImportSyllabusOpen(true)}
            >
              <FileUp className="h-3 w-3" />
              <span>Import</span>
            </Button>
          </div>
        </div>

        {importSuccessNotice && (
          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in-50">
            <Check className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{importSuccessNotice}</span>
          </div>
        )}

        <div className="space-y-2.5">
          {exam.milestones.map((m) => (
            <div
              key={m.id}
              className="p-3.5 rounded-xl border border-border/70 bg-card space-y-2 shadow-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <span className="text-xs font-semibold text-foreground leading-snug block">
                    {m.title}
                  </span>
                  {m.notes && (
                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      {m.notes}
                    </p>
                  )}
                </div>

                <Badge
                  variant={
                    m.status === "strong"
                      ? "secondary"
                      : m.status === "in-progress"
                      ? "outline"
                      : "destructive"
                  }
                  className="text-[10px] px-1.5 py-0 h-4 font-normal shrink-0"
                >
                  {m.coverage}%
                </Badge>
              </div>

              <Progress value={m.coverage} className="h-1.5" />
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 2: Score Trend Chart */}
      <section className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <TrendingUp className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold tracking-tight">
              Mock Test Performance Trend
            </h2>
          </div>
          <span className="text-xs text-muted-foreground">
            {exam.mockTests.length} tests logged
          </span>
        </div>

        <Card className="border-border/70">
          <CardContent className="p-3.5 space-y-3">
            {/* Quick metrics row */}
            <div className="grid grid-cols-2 gap-2 pb-2 border-b text-center">
              <div className="p-2 rounded-lg bg-muted/30">
                <span className="text-[10px] text-muted-foreground block">
                  Average Score
                </span>
                <span className="text-base font-bold tabular-nums text-foreground">
                  {averagePercentage}%
                </span>
              </div>
              <div className="p-2 rounded-lg bg-muted/30">
                <span className="text-[10px] text-muted-foreground block">
                  Best Score
                </span>
                <span className="text-base font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {highestPercentage}%
                </span>
              </div>
            </div>

            {/* Recharts LineChart */}
            <div className="w-full h-48 pt-1">
              {isMounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="oklch(0.5 0 0 / 0.15)"
                    />
                    <XAxis
                      dataKey="name"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: "currentColor" }}
                      className="text-muted-foreground"
                    />
                    <YAxis
                      domain={[0, 100]}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 10, fill: "currentColor" }}
                      className="text-muted-foreground"
                      tickFormatter={(val) => `${val}%`}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="rounded-lg border bg-popover p-2 text-xs shadow-md space-y-0.5">
                              <p className="font-semibold text-popover-foreground">
                                {data.fullName}
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                {data.date} • {data.section}
                              </p>
                              <p className="font-medium text-primary">
                                Score: {data.rawScore} ({data.percentage}%)
                              </p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="percentage"
                      stroke="currentColor"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: "currentColor" }}
                      activeDot={{ r: 6 }}
                      className="text-primary"
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
                  Loading trend...
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* SECTION 3: Mock Test Log */}
      <section className="space-y-3 pt-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <ListOrdered className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold tracking-tight">
              Mock Test Log
            </h2>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs gap-1"
            onClick={() => setIsAddMockOpen(true)}
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Mock</span>
          </Button>
        </div>

        {/* Responsive Test Log Items */}
        <div className="space-y-2.5">
          {exam.mockTests.map((mock) => {
            const pct = Math.round((mock.score / (mock.maxScore || 100)) * 100);

            return (
              <div
                key={mock.id}
                className="p-3.5 rounded-xl border border-border/70 bg-card space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-foreground truncate">
                        {mock.name}
                      </span>
                      <Badge variant="secondary" className="text-[9px] px-1.5 py-0 h-4">
                        {mock.section}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                      <span>{mock.date}</span>
                      <span>•</span>
                      <span>{mock.minutesTaken} mins</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-sm font-bold tabular-nums text-foreground">
                      {mock.score}/{mock.maxScore}
                    </span>
                    <span className="text-[10px] text-muted-foreground block tabular-nums">
                      {pct}%
                    </span>
                  </div>
                </div>

                {mock.weakTopics && (
                  <div className="pt-1 border-t border-border/40 text-[11px] text-muted-foreground">
                    <span className="font-medium text-foreground/80">Weak areas: </span>
                    <span>{mock.weakTopics}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Add Mock Test Dialog */}
      <Dialog open={isAddMockOpen} onOpenChange={setIsAddMockOpen}>
        <DialogContent className="max-w-[340px] sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Log Mock Test</DialogTitle>
            <DialogDescription>
              Record your scores and weak areas to calibrate subsequent practice.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddMock} className="space-y-3.5 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Test Name
              </label>
              <Input
                placeholder="e.g. Full Length Mock #5, Sectional ML"
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                autoFocus
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Date Taken
                </label>
                <Input
                  type="date"
                  value={testDate}
                  onChange={(e) => setTestDate(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Section
                </label>
                <Input
                  placeholder="Full Length / QA"
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Score
                </label>
                <Input
                  type="number"
                  value={score}
                  onChange={(e) => setScore(Number(e.target.value))}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Max Score
                </label>
                <Input
                  type="number"
                  value={maxScore}
                  onChange={(e) => setMaxScore(Number(e.target.value))}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Time (min)
                </label>
                <Input
                  type="number"
                  value={timeTaken}
                  onChange={(e) => setTimeTaken(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Weak Topics / Missed Concepts
              </label>
              <Input
                placeholder="e.g. Eigenvalues, Bayes theorem edge cases"
                value={weakTopics}
                onChange={(e) => setWeakTopics(e.target.value)}
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsAddMockOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={!testName.trim()}>
                Save Test
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Syllabus Import Dialog (FR-10) */}
      <Dialog open={isImportSyllabusOpen} onOpenChange={setIsImportSyllabusOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-1.5 text-base">
              <FileUp className="h-4 w-4 text-primary" />
              <span>Import Syllabus</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Paste your syllabus as markdown headers (<code className="bg-muted px-1 py-0.5 rounded text-[11px]"># Subject</code>) or indented text. Durations like <code className="bg-muted px-1 py-0.5 rounded text-[11px]">(45m)</code> are parsed automatically.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3.5 py-1">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-foreground">
                  Paste Syllabus Content
                </label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAIAutoParse}
                  disabled={aiParsing || !syllabusInput.trim()}
                  className="h-6 text-[11px] gap-1 border-primary/30 text-primary bg-primary/5 hover:bg-primary/10"
                >
                  {aiParsing ? <Loader2 className="size-3 animate-spin" /> : <Sparkles className="size-3" />}
                  <span>AI Auto-Parse</span>
                </Button>
              </div>
              <Textarea
                rows={6}
                value={syllabusInput}
                onChange={(e) => setSyllabusInput(e.target.value)}
                placeholder="# Subject 1&#10;- Topic A (45m)&#10;- Topic B (60m)&#10;&#10;# Subject 2&#10;- Topic C"
                className="font-mono text-xs"
              />
            </div>

            {/* Live Parsing Preview */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                  <span>Live Parser Preview</span>
                </span>
                <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
                  <Badge variant="secondary" className="text-[10px] h-4 px-1.5">
                    {previewMilestones.length} modules
                  </Badge>
                  <Badge variant="outline" className="text-[10px] h-4 px-1.5">
                    {totalPreviewTasks} tasks
                  </Badge>
                </div>
              </div>

              {previewMilestones.length === 0 ? (
                <div className="p-3 rounded-lg border border-dashed text-center text-xs text-muted-foreground">
                  Paste headers and topics above to preview imported structure.
                </div>
              ) : (
                <div className="max-h-44 overflow-y-auto space-y-2 p-2.5 rounded-lg border bg-muted/30 text-xs">
                  {previewMilestones.map((m, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="font-semibold text-foreground flex items-center justify-between">
                        <span>{idx + 1}. {m.title}</span>
                        <span className="text-[10px] text-muted-foreground">
                          {m.tasks.length} topics
                        </span>
                      </div>
                      <div className="pl-3 space-y-0.5 border-l-2 border-primary/30">
                        {m.tasks.map((t, tIdx) => (
                          <div key={tIdx} className="text-[11px] text-muted-foreground flex items-center justify-between">
                            <span className="truncate max-w-[220px]">• {t.title}</span>
                            <span className="font-mono text-[10px] text-primary/80">{t.estimatedMinutes}m</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsImportSyllabusOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={previewMilestones.length === 0}
              onClick={handleConfirmImport}
              className="gap-1.5"
            >
              <Check className="h-3.5 w-3.5" />
              <span>Confirm & Import ({previewMilestones.length})</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
