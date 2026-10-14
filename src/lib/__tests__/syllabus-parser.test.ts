import { describe, it, expect } from "vitest";
import {
  extractDuration,
  parseSyllabusText,
  calculateSyllabusCoverage,
  SyllabusImportSchema,
} from "../syllabus-parser";

describe("extractDuration", () => {
  it("extracts minutes correctly from (45m)", () => {
    const res = extractDuration("Eigenvalues & Eigenvectors (45m)");
    expect(res.durationMinutes).toBe(45);
    expect(res.cleanTitle).toBe("Eigenvalues & Eigenvectors");
  });

  it("extracts minutes from brackets [60 mins]", () => {
    const res = extractDuration("Matrix SVD Decomposition [60 mins]");
    expect(res.durationMinutes).toBe(60);
    expect(res.cleanTitle).toBe("Matrix SVD Decomposition");
  });

  it("extracts hours into minutes from (1h 30m)", () => {
    const res = extractDuration("Complete Mock Test 1 (1h 30m)");
    expect(res.durationMinutes).toBe(90);
    expect(res.cleanTitle).toBe("Complete Mock Test 1");
  });

  it("extracts single hour (2h)", () => {
    const res = extractDuration("Full Length Simulation (2h)");
    expect(res.durationMinutes).toBe(120);
    expect(res.cleanTitle).toBe("Full Length Simulation");
  });

  it("defaults to 45m when no duration tag is provided", () => {
    const res = extractDuration("Basic Probability Rules");
    expect(res.durationMinutes).toBe(45);
    expect(res.cleanTitle).toBe("Basic Probability Rules");
  });
});

describe("parseSyllabusText", () => {
  it("parses markdown headings and bullet items", () => {
    const markdown = `
# Linear Algebra
- Vector Spaces (30m)
- Eigenvalues & SVD (60m)

# Probability & Statistics
* Bayes Theorem (45m)
* Random Variables
`;
    const milestones = parseSyllabusText(markdown);
    expect(milestones).toHaveLength(2);
    expect(milestones[0].title).toBe("Linear Algebra");
    expect(milestones[0].tasks).toHaveLength(2);
    expect(milestones[0].tasks[0].title).toBe("Vector Spaces");
    expect(milestones[0].tasks[0].estimatedMinutes).toBe(30);
    expect(milestones[0].tasks[1].estimatedMinutes).toBe(60);

    expect(milestones[1].title).toBe("Probability & Statistics");
    expect(milestones[1].tasks).toHaveLength(2);
    expect(milestones[1].tasks[0].title).toBe("Bayes Theorem");
  });

  it("parses indented lists without markdown headers", () => {
    const indented = `
Machine Learning
  Gradient Descent (40m)
  Decision Trees & Random Forests (50m)
Database Systems
  SQL Window Functions (45m)
`;
    const milestones = parseSyllabusText(indented);
    expect(milestones).toHaveLength(2);
    expect(milestones[0].title).toBe("Machine Learning");
    expect(milestones[0].tasks).toHaveLength(2);
    expect(milestones[1].title).toBe("Database Systems");
    expect(milestones[1].tasks).toHaveLength(1);
    expect(milestones[1].tasks[0].title).toBe("SQL Window Functions");
    expect(milestones[1].tasks[0].estimatedMinutes).toBe(45);
  });

  it("creates a default milestone if tasks are provided without headers", () => {
    const raw = `
- Intro to Python (30m)
- Dynamic Programming Drill (90m)
`;
    const milestones = parseSyllabusText(raw);
    expect(milestones).toHaveLength(1);
    expect(milestones[0].title).toBe("Core Syllabus");
    expect(milestones[0].tasks).toHaveLength(2);
  });
});

describe("calculateSyllabusCoverage", () => {
  it("computes accurate percentage", () => {
    expect(calculateSyllabusCoverage(10, 5)).toEqual({
      percentage: 50,
      remainingTasks: 5,
    });
    expect(calculateSyllabusCoverage(3, 1)).toEqual({
      percentage: 33,
      remainingTasks: 2,
    });
    expect(calculateSyllabusCoverage(8, 8)).toEqual({
      percentage: 100,
      remainingTasks: 0,
    });
  });

  it("handles edge cases (zero tasks, over-completion)", () => {
    expect(calculateSyllabusCoverage(0, 0)).toEqual({
      percentage: 0,
      remainingTasks: 0,
    });
    expect(calculateSyllabusCoverage(5, 7)).toEqual({
      percentage: 100,
      remainingTasks: 0,
    });
  });
});

describe("SyllabusImportSchema validation", () => {
  it("validates valid payload", () => {
    const payload = {
      goalId: "goal-gate-da",
      milestones: [
        {
          title: "Math",
          tasks: [{ title: "Calculus", estimatedMinutes: 60 }],
        },
      ],
    };
    const parsed = SyllabusImportSchema.safeParse(payload);
    expect(parsed.success).toBe(true);
  });

  it("rejects empty milestones array", () => {
    const payload = {
      goalId: "goal-gate-da",
      milestones: [],
    };
    const parsed = SyllabusImportSchema.safeParse(payload);
    expect(parsed.success).toBe(false);
  });
});
