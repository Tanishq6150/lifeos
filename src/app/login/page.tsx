"use client";

import * as React from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Info,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";

import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("divyanshu@lifeos.local");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    if (isSupabaseConfigured()) {
      const supabase = createClient();
      if (supabase) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          setIsLoading(false);
          setErrorMessage(error.message);
          return;
        }

        setIsLoading(false);
        router.push("/today");
        router.refresh();
        return;
      }
    }

    // Local / direct fallback mode
    setTimeout(() => {
      setIsLoading(false);
      router.push("/today");
    }, 400);
  };

  return (
    <div className="w-full max-w-sm mx-auto space-y-6">
      {/* LifeOS Branding at Top */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-primary text-primary-foreground shadow-xs mx-auto mb-1">
          <span className="font-bold text-xl tracking-tight">L</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          LifeOS
        </h1>
        <p className="text-xs text-muted-foreground max-w-xs mx-auto">
          Calm, goal-based personal planner & daily execution system.
        </p>
      </div>

      {/* Centered Login Card */}
      <Card className="border-border/80 shadow-sm">
        <CardHeader className="p-5 pb-3">
          <CardTitle className="text-base font-semibold">
            Sign In
          </CardTitle>
          <CardDescription className="text-xs">
            Enter your credentials to access your workspace.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-5 pt-0 space-y-4">
          <form onSubmit={handleSignIn} className="space-y-3.5">
            {errorMessage && (
              <div className="p-2.5 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-xs">
                {errorMessage}
              </div>
            )}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-foreground">
                Email Address
              </label>
              <div className="relative">
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@lifeos.local"
                  required
                  autoFocus
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-foreground">
                  Password
                </label>
                <span className="text-[10px] text-muted-foreground">
                  Local passkey
                </span>
              </div>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <div className="flex items-center gap-2 pt-0.5">
              <Checkbox
                checked={rememberMe}
                onCheckedChange={(checked) => setRememberMe(!!checked)}
                id="remember"
              />
              <label
                htmlFor="remember"
                className="text-xs text-muted-foreground cursor-pointer select-none"
              >
                Remember this device
              </label>
            </div>

            <Button
              type="submit"
              className="w-full h-9 mt-1 text-xs font-medium gap-1.5"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Entering Workspace...</span>
                </>
              ) : (
                <>
                  <span>Sign In to LifeOS</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </>
              )}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="p-5 pt-0 flex flex-col gap-3">
          {/* Note Callout */}
          <div className="w-full rounded-lg border bg-muted/40 p-3 text-left space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
              <Info className="h-3.5 w-3.5 text-primary shrink-0" />
              <span>Single-user app — sign-up is disabled</span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              This instance is preconfigured for your single-user local life OS. Authentication is managed without external account creation.
            </p>
          </div>

          <Link
            href="/today"
            className="w-full text-center text-xs text-muted-foreground hover:text-foreground h-8 flex items-center justify-center rounded-lg hover:bg-muted transition-colors"
          >
            Skip to Workspace (Direct Access) →
          </Link>
        </CardFooter>
      </Card>

      {/* Footer Branding Note */}
      <p className="text-center text-[11px] text-muted-foreground">
        LifeOS • Private & Focused
      </p>
    </div>
  );
}
