/**
 * LifeOS — Syllabus Parser & Coverage Calculator
 *
 * Implements FR-10: Syllabus import from pasted markdown or indented lists.
 * Parses headers and bullet points into milestones and tasks, with duration extraction.
 */

import { z } from "zod";

export const ParsedTaskSchema = z.object({
  title: z.string().min(1, "Task title is required"),
  estimatedMinutes: z.number().int().min(5).max(360).default(45),
});

export const ParsedMilestoneSchema = z.object({
  title: z.string().min(1, "Milestone title is required"),
  tasks: z.array(ParsedTaskSchema).default([]),
});

export const SyllabusImportSchema = z.object({
  goalId: z.string().min(1, "Goal ID is required"),
  milestones: z.array(ParsedMilestoneSchema).min(1, "At least one milestone is required"),
});

export type ParsedTask = z.infer<typeof ParsedTaskSchema>;
export type ParsedMilestone = z.infer<typeof ParsedMilestoneSchema>;
export type SyllabusImport = z.infer<typeof SyllabusImportSchema>;

/**
 * Extracts duration in minutes from strings like:
 * - "Solve PYQs (60m)" -> 60
 * - "Matrix multiplication [45 mins]" -> 45
 * - "Calculus review (1h 30m)" -> 90
 * - "Probability revision (2h)" -> 120
 */
export function extractDuration(text: string): { cleanTitle: string; durationMinutes: number } {
  // Regex to match (XXm), (Xh), (Xh XXm), [XXm], etc.
  const durationRegex = /[\(\[]\s*(?:(\d+)\s*h(?:ours?)?)?\s*(?:(\d+)\s*m(?:in(?:ute)?s?)?)?\s*[\)\]]/i;
  const match = text.match(durationRegex);

  if (!match) {
    return { cleanTitle: text.trim(), durationMinutes: 45 }; // Default 45m
  }

  const hours = match[1] ? parseInt(match[1], 10) : 0;
  const minutes = match[2] ? parseInt(match[2], 10) : 0;
  const totalMinutes = hours * 60 + minutes;

  const cleanTitle = text.replace(match[0], "").trim();

  return {
    cleanTitle: cleanTitle || text.trim(),
    durationMinutes: totalMinutes > 0 ? totalMinutes : 45,
  };
}

/**
 * Parse raw pasted text (markdown or indented list) into Milestones and Tasks.
 *
 * Supported formats:
 * Format A (Markdown headers):
 * # Subject / Milestone 1
 * - Task 1 (45m)
 * - Task 2 [60m]
 * ## Subject / Milestone 2
 * * Task 3
 *
 * Format B (Indented list):
 * Linear Algebra
 *   Matrices and Vectors (30m)
 *   Eigenvalues & Eigenvectors (60m)
 * Probability
 *   Bayes Theorem (45m)
 */
export function parseSyllabusText(rawText: string): ParsedMilestone[] {
  const lines = rawText.split(/\r?\n/);
  const milestones: ParsedMilestone[] = [];
  let currentMilestone: ParsedMilestone | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const isHeading =
      trimmed.startsWith("#") ||
      trimmed.startsWith("==") ||
      (!line.startsWith(" ") && !line.startsWith("\t") && !trimmed.startsWith("-") && !trimmed.startsWith("*") && !trimmed.startsWith("•") && !trimmed.match(/^\d+[\.\)]/));

    if (isHeading) {
      // Clean header markers (#, ##, etc.)
      const title = trimmed.replace(/^#+\s*/, "").replace(/^[=\-]{2,}\s*/, "").trim();
      if (title) {
        currentMilestone = {
          title,
          tasks: [],
        };
        milestones.push(currentMilestone);
      }
      continue;
    }

    // It's a task/item under the current milestone
    // Clean bullet markers (-, *, •, 1., etc.)
    const cleanItem = trimmed
      .replace(/^[\-\*•]\s*/, "")
      .replace(/^\d+[\.\)]\s*/, "")
      .trim();

    if (cleanItem) {
      const { cleanTitle, durationMinutes } = extractDuration(cleanItem);

      // If no milestone has been created yet, create a default "General Topics" milestone
      if (!currentMilestone) {
        currentMilestone = {
          title: "Core Syllabus",
          tasks: [],
        };
        milestones.push(currentMilestone);
      }

      currentMilestone.tasks.push({
        title: cleanTitle,
        estimatedMinutes: durationMinutes,
      });
    }
  }

  return milestones.filter((m) => m.title && (m.tasks.length > 0 || m.title.length > 0));
}

/**
 * Calculate syllabus completion percentage based on tasks.
 * Formula: (completed_tasks / total_tasks) * 100
 */
export function calculateSyllabusCoverage(
  totalTasks: number,
  completedTasks: number
): { percentage: number; remainingTasks: number } {
  if (totalTasks <= 0) {
    return { percentage: 0, remainingTasks: 0 };
  }

  const validCompleted = Math.max(0, Math.min(completedTasks, totalTasks));
  const percentage = Math.round((validCompleted / totalTasks) * 100);
  const remainingTasks = totalTasks - validCompleted;

  return { percentage, remainingTasks };
}
