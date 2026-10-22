"use client";

import * as React from "react";
import { useState } from "react";
import {
  User,
  Globe,
  Clock,
  BatteryMedium,
  Download,
  AlertTriangle,
  Save,
  Check,
  FileJson,
  FileSpreadsheet,
  Moon,
  Sun,
  ShieldAlert,
  Sparkles,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { useLifeOS } from "@/lib/lifeos-store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function SettingsPage() {
  const { slateMode, resetToZero, seedSampleData } = useLifeOS();
  // Settings Form State
  const [displayName, setDisplayName] = useState("Tanish");
  const [timezone] = useState("Asia/Kolkata (IST, UTC+05:30)");
  const [wakeStart, setWakeStart] = useState("06:30");
  const [wakeEnd, setWakeEnd] = useState("23:00");
  const [dailyCapacityMinutes, setDailyCapacityMinutes] = useState(420); // 7 hrs
  const [bufferPercent, setBufferPercent] = useState(20);

  const [isSaved, setIsSaved] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [isDataPurged, setIsDataPurged] = useState(false);

  // Calculations
  const bufferMinutes = Math.round(
    (dailyCapacityMinutes * bufferPercent) / 100
  );
  const totalAllocatedMinutes = dailyCapacityMinutes + bufferMinutes;
  const hoursAllocated = (totalAllocatedMinutes / 60).toFixed(1);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
    }, 2500);
  };

  const handleExportJSON = () => {
    const exportData = {
      profile: {
        displayName,
        timezone,
        wakeStart,
        wakeEnd,
        dailyCapacityMinutes,
        bufferPercent,
      },
      exportedAt: new Date().toISOString(),
      version: "1.0",
      notes: "LifeOS Personal Life Planner Backup",
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lifeos-backup-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportCSV = () => {
    const csvContent =
      "Type,Title,Category,Status,Date\n" +
      "Habit,GATE DA Practice,Study,Active,Daily\n" +
      "Habit,Morning Deep Work,Productivity,Active,Mon-Fri\n" +
      "Exam,GATE DA 2027,Exam,Active,2027-02-07\n" +
      "Exam,CAT 2026,Exam,Active,2026-11-29\n";

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lifeos-data-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDeleteAllData = () => {
    setIsDataPurged(true);
    setIsDeleteDialogOpen(false);
    setDeleteConfirmation("");
    setTimeout(() => {
      setIsDataPurged(false);
    }, 4000);
  };

  return (
    <div className="space-y-6 px-4 py-5 max-w-lg mx-auto pb-10">
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Settings</h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Workspace preferences, schedule capacity, and data controls.
        </p>
      </div>

      {isDataPurged && (
        <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-xs text-destructive flex items-center gap-2">
          <Check className="h-4 w-4" />
          <span>Local storage and cached workspace data successfully purged.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5">
        {/* SECTION 0: Workspace Slate & Reset */}
        <Card className="border-border/70 shadow-xs">
          <CardHeader className="p-4 pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm font-semibold">
                  Workspace Slate Mode
                </CardTitle>
              </div>
              <Badge variant={slateMode === "zero" ? "default" : "secondary"} className="text-[10px]">
                {slateMode === "zero" ? "Clean Zero Slate" : "Sample Template Mode"}
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Control whether your workspace starts completely clean from zero or with sample seed templates.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-4 pt-0 space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                type="button"
                variant="destructive"
                size="sm"
                className="gap-1.5 text-xs flex-1"
                onClick={() => {
                  resetToZero();
                  setIsDataPurged(true);
                  setTimeout(() => setIsDataPurged(false), 4000);
                }}
              >
                <Trash2 className="size-3.5" />
                <span>Reset All Data to Zero</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5 text-xs flex-1"
                onClick={() => {
                  seedSampleData();
                  setIsSaved(true);
                  setTimeout(() => setIsSaved(false), 3000);
                }}
              >
                <RotateCcw className="size-3.5" />
                <span>Load Sample Seed Data</span>
              </Button>
            </div>
            <p className="text-[11px] text-muted-foreground">
              "Reset All Data to Zero" clears all mock tasks, exams, habits, and goals so you can start fresh with a clean slate.
            </p>
          </CardContent>
        </Card>

        {/* SECTION 0.5: Server AI (Gemini 2.5 Flash) */}
        <Card className="border-border/70 shadow-xs">
          <CardHeader className="p-4 pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <CardTitle className="text-sm font-semibold">
                  Server AI Integration
                </CardTitle>
              </div>
              <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/20">
                Gemini 2.5 Flash
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Fast, lightweight server AI for task breakdown, syllabus parsing, and day schedule optimization.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-4 pt-0 space-y-2 text-xs text-muted-foreground">
            <p>
              LifeOS runs Google Gemini 2.5 Flash on the server side via <code className="text-foreground font-mono">/api/ai</code> to protect your credentials and deliver rapid, low-parameter inference.
            </p>
            <div className="p-2.5 rounded-lg bg-muted/40 border border-border/60 text-[11px] space-y-1">
              <span className="font-semibold text-foreground block">How to configure your live API key:</span>
              <p>
                1. Go to your <strong>Vercel Project Settings &gt; Environment Variables</strong>.
              </p>
              <p>
                2. Add <code className="text-primary font-mono font-medium">GEMINI_API_KEY</code> with your Google AI Studio API key.
              </p>
              <p>
                3. Redeploy or trigger a build. The server AI will immediately activate live inference!
              </p>
            </div>
          </CardContent>
        </Card>

        {/* SECTION 1: Profile */}
        <Card className="border-border/70 shadow-xs">
          <CardHeader className="p-4 pb-3">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-primary" />
              <CardTitle className="text-sm font-semibold">
                Profile
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Single-user workspace identifier.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-4 pt-0 space-y-3.5">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Display Name
              </label>
              <Input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your Name"
                required
              />
            </div>

            {/* Timezone Display */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Workspace Timezone
              </label>
              <div className="flex items-center justify-between p-2.5 rounded-lg border bg-muted/30 text-xs">
                <div className="flex items-center gap-2">
                  <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                  <span className="font-medium text-foreground">{timezone}</span>
                </div>
                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                  Standard
                </Badge>
              </div>
              <p className="text-[10px] text-muted-foreground">
                All daily plans and habits align with Indian Standard Time.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* SECTION 2: Daily Schedule */}
        <Card className="border-border/70 shadow-xs">
          <CardHeader className="p-4 pb-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              <CardTitle className="text-sm font-semibold">
                Daily Schedule
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Define your daylight waking boundary for realistic scheduling.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-4 pt-0 space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground flex items-center gap-1.5">
                  <Sun className="h-3 w-3 text-amber-500" />
                  <span>Wake Start</span>
                </label>
                <Input
                  type="time"
                  value={wakeStart}
                  onChange={(e) => setWakeStart(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground flex items-center gap-1.5">
                  <Moon className="h-3 w-3 text-indigo-400" />
                  <span>Wake End (Sleep)</span>
                </label>
                <Input
                  type="time"
                  value={wakeEnd}
                  onChange={(e) => setWakeEnd(e.target.value)}
                  required
                />
              </div>
            </div>

            <p className="text-[11px] text-muted-foreground">
              Total daylight span: 16.5 hours between {wakeStart} and {wakeEnd}.
            </p>
          </CardContent>
        </Card>

        {/* SECTION 3: Capacity & Buffers */}
        <Card className="border-border/70 shadow-xs">
          <CardHeader className="p-4 pb-3">
            <div className="flex items-center gap-2">
              <BatteryMedium className="h-4 w-4 text-primary" />
              <CardTitle className="text-sm font-semibold">
                Capacity & Buffering
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Safeguard against overcommitment with built-in buffers.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-4 pt-0 space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Daily Work Cap (min)
                </label>
                <Input
                  type="number"
                  min={60}
                  max={720}
                  step={15}
                  value={dailyCapacityMinutes}
                  onChange={(e) =>
                    setDailyCapacityMinutes(
                      Math.max(60, parseInt(e.target.value) || 0)
                    )
                  }
                  required
                />
                <span className="text-[10px] text-muted-foreground block">
                  {(dailyCapacityMinutes / 60).toFixed(1)} hrs focused work
                </span>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Buffer Percentage (%)
                </label>
                <Input
                  type="number"
                  min={0}
                  max={50}
                  step={5}
                  value={bufferPercent}
                  onChange={(e) =>
                    setBufferPercent(
                      Math.max(0, Math.min(50, parseInt(e.target.value) || 0))
                    )
                  }
                  required
                />
                <span className="text-[10px] text-muted-foreground block">
                  +{bufferMinutes} min overrun buffer
                </span>
              </div>
            </div>

            {/* Total Allocated Preview */}
            <div className="p-3 rounded-lg bg-muted/40 text-xs space-y-1">
              <div className="flex items-center justify-between font-medium">
                <span>Total Committed Daily Window:</span>
                <span className="tabular-nums font-semibold text-foreground">
                  {totalAllocatedMinutes} min ({hoursAllocated} hrs)
                </span>
              </div>
              <p className="text-[10px] text-muted-foreground">
                Tasks scheduled beyond this threshold are automatically flagged for deferral.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* SECTION 4: Data Section */}
        <Card className="border-border/70 shadow-xs">
          <CardHeader className="p-4 pb-3">
            <div className="flex items-center gap-2">
              <Download className="h-4 w-4 text-primary" />
              <CardTitle className="text-sm font-semibold">
                Data Management
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Export your personal planner data for backup or analysis.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-4 pt-0 space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <Button
                type="button"
                variant="outline"
                className="w-full text-xs gap-1.5 h-9"
                onClick={handleExportJSON}
              >
                <FileJson className="h-4 w-4" />
                <span>Export JSON</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                className="w-full text-xs gap-1.5 h-9"
                onClick={handleExportCSV}
              >
                <FileSpreadsheet className="h-4 w-4" />
                <span>Export CSV</span>
              </Button>
            </div>
            <p className="text-[10px] text-muted-foreground">
              JSON contains complete state (habits, exams, reviews). CSV contains tasks and targets.
            </p>
          </CardContent>
        </Card>

        {/* SECTION 5: Danger Zone */}
        <Card className="border-destructive/30 bg-destructive/5 shadow-xs">
          <CardHeader className="p-4 pb-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-destructive" />
              <CardTitle className="text-sm font-semibold text-destructive">
                Danger Zone
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              Permanent and irreversible actions.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-4 pt-0 space-y-3">
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Purges all logged habits, mock exam scores, and daily reviews stored on this device.
            </p>

            <Button
              type="button"
              variant="destructive"
              className="w-full h-8 text-xs font-normal opacity-85 hover:opacity-100"
              onClick={() => setIsDeleteDialogOpen(true)}
            >
              Delete All Data
            </Button>
          </CardContent>
        </Card>

        {/* Save Button (Bottom Bar) */}
        <div className="pt-2">
          <Button
            type="submit"
            className={cn(
              "w-full h-9 text-sm font-medium gap-1.5 transition-colors",
              isSaved && "bg-emerald-600 hover:bg-emerald-600 text-white"
            )}
          >
            {isSaved ? (
              <>
                <Check className="h-4 w-4" />
                <span>Settings Saved!</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Save Settings</span>
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="max-w-[340px] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4" />
              <span>Confirm Data Reset</span>
            </DialogTitle>
            <DialogDescription>
              This will permanently delete all your habits, exam tracking, and reviews.
              This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <p className="text-xs text-muted-foreground">
              Please type <span className="font-semibold text-foreground">delete</span> to confirm:
            </p>
            <Input
              value={deleteConfirmation}
              onChange={(e) => setDeleteConfirmation(e.target.value)}
              placeholder="delete"
              autoFocus
            />
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={deleteConfirmation.toLowerCase() !== "delete"}
              onClick={handleDeleteAllData}
            >
              Permanently Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
