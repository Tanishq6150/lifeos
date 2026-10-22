"use client";

import * as React from "react";
import { useState } from "react";
import {
  Sparkles,
  Bot,
  ArrowRight,
  Plus,
  Check,
  Send,
  Loader2,
  AlertCircle,
  Lightbulb,
  Split,
  CalendarCheck,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useLifeOS } from "@/lib/lifeos-store";

interface AIAssistantModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AIAssistantModal({ open, onOpenChange }: AIAssistantModalProps) {
  const { tasks, addTask } = useLifeOS();
  const [activeTab, setActiveTab] = useState<string>("breakdown");

  // Breakdown state
  const [goalInput, setGoalInput] = useState("");
  const [breakdownLoading, setBreakdownLoading] = useState(false);
  const [breakdownTasks, setBreakdownTasks] = useState<
    { title: string; durationMinutes: number; priority: number; added?: boolean }[]
  >([]);

  // Plan advice state
  const [planAdvice, setPlanAdvice] = useState<string | null>(null);
  const [planLoading, setPlanLoading] = useState(false);

  // Chat state
  const [chatMessage, setChatMessage] = useState("");
  const [chatLog, setChatLog] = useState<{ role: "user" | "ai"; text: string }[]>([
    {
      role: "ai",
      text: "Hello! I am your LifeOS AI mentor powered by Gemini Flash. I can break down big goals into actionable 30-45m study blocks or optimize your daily schedule. What are you working on today?",
    },
  ]);
  const [chatLoading, setChatLoading] = useState(false);

  const [requiresKeyNotice, setRequiresKeyNotice] = useState<string | null>(null);

  // Handle Break Down Task
  const handleBreakdown = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalInput.trim()) return;

    setBreakdownLoading(true);
    setRequiresKeyNotice(null);

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "breakdown-task",
          prompt: goalInput.trim(),
        }),
      });

      const data = await res.json();
      if (data.requiresKey) {
        setRequiresKeyNotice(data.message);
      }

      if (data.data?.tasks) {
        setBreakdownTasks(data.data.tasks.map((t: any) => ({ ...t, added: false })));
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setBreakdownLoading(false);
    }
  };

  // Add individual task from breakdown to today
  const handleAddBreakdownTask = (index: number) => {
    const item = breakdownTasks[index];
    if (!item || item.added) return;

    addTask({
      title: item.title,
      durationMinutes: item.durationMinutes || 45,
      priority: item.priority || 4,
    });

    setBreakdownTasks((prev) =>
      prev.map((t, idx) => (idx === index ? { ...t, added: true } : t))
    );
  };

  // Add all breakdown tasks
  const handleAddAllTasks = () => {
    breakdownTasks.forEach((item, idx) => {
      if (!item.added) {
        addTask({
          title: item.title,
          durationMinutes: item.durationMinutes || 45,
          priority: item.priority || 4,
        });
      }
    });

    setBreakdownTasks((prev) => prev.map((t) => ({ ...t, added: true })));
  };

  // Handle Suggest Plan
  const handleSuggestPlan = async () => {
    setPlanLoading(true);
    setRequiresKeyNotice(null);

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "suggest-plan",
          payload: {
            taskCount: tasks.length,
            tasks: tasks.map((t) => ({ title: t.title, duration: t.durationMinutes, priority: t.priority })),
          },
        }),
      });

      const data = await res.json();
      if (data.requiresKey) {
        setRequiresKeyNotice(data.message);
      }
      setPlanAdvice(data.text || data.data?.advice || "Prioritize your highest urgency tasks early.");
    } catch (err: any) {
      console.error(err);
      setPlanAdvice("Failed to reach AI planner. Prioritize your highest priority tasks first.");
    } finally {
      setPlanLoading(false);
    }
  };

  // Handle Chat
  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    const userText = chatMessage.trim();
    setChatMessage("");
    setChatLog((prev) => [...prev, { role: "user", text: userText }]);
    setChatLoading(true);
    setRequiresKeyNotice(null);

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          prompt: userText,
        }),
      });

      const data = await res.json();
      if (data.requiresKey) {
        setRequiresKeyNotice(data.message);
      }

      setChatLog((prev) => [
        ...prev,
        {
          role: "ai",
          text: data.text || data.data?.text || "Stay consistent and stick to your 45-minute blocks.",
        },
      ]);
    } catch (err: any) {
      console.error(err);
      setChatLog((prev) => [
        ...prev,
        { role: "ai", text: "Connection error. Please try again." },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[350px] sm:max-w-md max-h-[85vh] flex flex-col p-4 sm:p-6">
        <DialogHeader className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="size-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
              <Sparkles className="size-4" />
            </div>
            <div>
              <DialogTitle className="text-base font-semibold">LifeOS AI Assistant</DialogTitle>
              <DialogDescription className="text-xs">
                Lightweight server AI (Gemini 2.5 Flash) for execution planning.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {requiresKeyNotice && (
          <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs flex items-start gap-2">
            <AlertCircle className="size-4 shrink-0 mt-0.5" />
            <span>
              {requiresKeyNotice} (Add <code className="font-mono text-[10px]">GEMINI_API_KEY</code> in Vercel to unlock live Gemini inference).
            </span>
          </div>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col mt-2">
          <TabsList className="grid grid-cols-3 h-8">
            <TabsTrigger value="breakdown" className="text-xs">
              Breakdown
            </TabsTrigger>
            <TabsTrigger value="optimize" className="text-xs">
              Daily Plan
            </TabsTrigger>
            <TabsTrigger value="chat" className="text-xs">
              Mentor
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: Task Breakdown */}
          <TabsContent value="breakdown" className="space-y-3 flex-1 overflow-y-auto pt-2">
            <form onSubmit={handleBreakdown} className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground block">
                Enter any syllabus topic, exam unit, or goal:
              </label>
              <div className="flex gap-2">
                <Input
                  placeholder="e.g. Graph Algorithms, Linear Algebra, CAT DILR"
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  className="text-xs h-9"
                  disabled={breakdownLoading}
                />
                <Button type="submit" size="sm" disabled={breakdownLoading || !goalInput.trim()}>
                  {breakdownLoading ? <Loader2 className="size-4 animate-spin" /> : "Break Down"}
                </Button>
              </div>
            </form>

            {breakdownTasks.length > 0 && (
              <div className="space-y-2 pt-2 border-t">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-foreground">Actionable 30-45m Steps:</span>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-[11px] gap-1"
                    onClick={handleAddAllTasks}
                  >
                    <Plus className="size-3" /> Add All to Today
                  </Button>
                </div>

                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {breakdownTasks.map((task, idx) => (
                    <div
                      key={idx}
                      className="p-2 rounded-lg border bg-muted/30 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate text-foreground">{task.title}</p>
                        <span className="text-[10px] text-muted-foreground">
                          {task.durationMinutes} mins • P{task.priority}
                        </span>
                      </div>
                      <Button
                        size="icon-sm"
                        variant={task.added ? "secondary" : "default"}
                        disabled={task.added}
                        onClick={() => handleAddBreakdownTask(idx)}
                      >
                        {task.added ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* TAB 2: Day Plan Optimization */}
          <TabsContent value="optimize" className="space-y-3 flex-1 overflow-y-auto pt-2">
            <div className="space-y-2 text-xs text-muted-foreground">
              <p>
                Have the server AI inspect your current tasks ({tasks.length} active) and recommend the best order to protect buffer time and maintain focus.
              </p>
              <Button
                onClick={handleSuggestPlan}
                disabled={planLoading}
                className="w-full gap-1.5 h-9"
              >
                {planLoading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <>
                    <CalendarCheck className="size-4" />
                    <span>Generate AI Day Advice</span>
                  </>
                )}
              </Button>
            </div>

            {planAdvice && (
              <Card className="bg-muted/40 border-primary/20">
                <CardContent className="p-3 text-xs space-y-2">
                  <div className="flex items-center gap-1.5 text-primary font-semibold">
                    <Lightbulb className="size-4" />
                    <span>AI Recommendation</span>
                  </div>
                  <div className="text-foreground leading-relaxed whitespace-pre-wrap">
                    {planAdvice}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* TAB 3: Mentor Chat */}
          <TabsContent value="chat" className="space-y-3 flex-1 flex flex-col pt-2 min-h-[220px]">
            <div className="flex-1 overflow-y-auto space-y-2 max-h-56 pr-1">
              {chatLog.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-xl p-2.5 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "bg-primary text-primary-foreground ml-4"
                        : "bg-muted border border-border text-foreground mr-4"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-muted border rounded-xl p-2.5 text-xs flex items-center gap-1.5 text-muted-foreground">
                    <Loader2 className="size-3.5 animate-spin" />
                    <span>Thinking...</span>
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleSendChat} className="flex gap-2 pt-1 border-t mt-auto">
              <Input
                placeholder="Ask about revision schedule, fatigue, or focus..."
                value={chatMessage}
                onChange={(e) => setChatMessage(e.target.value)}
                className="text-xs h-9"
                disabled={chatLoading}
              />
              <Button type="submit" size="sm" disabled={chatLoading || !chatMessage.trim()}>
                <Send className="size-3.5" />
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
