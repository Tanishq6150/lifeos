"use client";

import { useState } from "react";
import Link from "next/link";
import { Settings, Sparkles } from "lucide-react";
import { buttonVariants, Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AIAssistantModal } from "@/components/ai-assistant-modal";

export function Header() {
  const [isAiOpen, setIsAiOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="flex items-center justify-between h-14 px-4 max-w-lg mx-auto">
          <Link href="/today" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">L</span>
            </div>
            <span className="font-semibold text-lg tracking-tight">LifeOS</span>
          </Link>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open AI Assistant"
              onClick={() => setIsAiOpen(true)}
              className="text-primary hover:text-primary hover:bg-primary/10 cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
            </Button>
            <Link
              href="/settings"
              aria-label="Settings"
              className={cn(buttonVariants({ variant: "ghost", size: "icon" }))}
            >
              <Settings className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </header>
      <AIAssistantModal open={isAiOpen} onOpenChange={setIsAiOpen} />
    </>
  );
}
