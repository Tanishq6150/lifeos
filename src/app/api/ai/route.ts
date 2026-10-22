import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

function generateFallbackResponse(action: string, prompt?: string, payload?: any) {
  if (action === "parse-syllabus") {
    const text = prompt || payload?.text || "";
    const lines = text
      .split("\n")
      .map((l: string) => l.trim())
      .filter((l: string) => l.length > 0);

    const modules = [];
    let currentModule = { title: "Core Module 1", tasks: [] as { title: string; estimatedMinutes: number }[] };

    for (const line of lines) {
      if (line.startsWith("#") || line.toLowerCase().includes("unit") || line.toLowerCase().includes("chapter")) {
        if (currentModule.tasks.length > 0) {
          modules.push(currentModule);
        }
        currentModule = {
          title: line.replace(/^[#\-\*0-9\.\s]+/, "").trim(),
          tasks: [],
        };
      } else {
        const cleanTask = line.replace(/^[#\-\*0-9\.\s]+/, "").trim();
        if (cleanTask.length > 0) {
          currentModule.tasks.push({
            title: cleanTask,
            estimatedMinutes: 45,
          });
        }
      }
    }
    if (currentModule.tasks.length > 0) {
      modules.push(currentModule);
    }

    return {
      milestones: modules.length > 0 ? modules : [
        {
          title: "Syllabus Fundamentals",
          tasks: [
            { title: "Review Syllabus Concepts", estimatedMinutes: 45 },
            { title: "Solve Practice Problems", estimatedMinutes: 60 },
          ],
        },
      ],
    };
  }

  if (action === "breakdown-task") {
    const taskName = prompt || "Selected Goal";
    return {
      tasks: [
        { title: `Part 1: Understand core concepts of ${taskName}`, durationMinutes: 30, priority: 5 },
        { title: `Part 2: Practice 3 key problems for ${taskName}`, durationMinutes: 45, priority: 4 },
        { title: `Part 3: Summary review and error log for ${taskName}`, durationMinutes: 20, priority: 3 },
      ],
    };
  }

  if (action === "suggest-plan") {
    return {
      advice: "Focus on your highest priority items first while your cognitive energy is peak. Protect a 20% buffer for unexpected interruptions, and defer low-urgency tasks if time is tight.",
      top3Recommendation: ["Start with high-focus problem solving", "Follow with concept revision", "Wrap up with quick review"],
    };
  }

  return {
    text: "LifeOS AI is ready. To enable full server-side generative intelligence with Gemini 2.5 Flash, add GEMINI_API_KEY to your Vercel project environment variables or local .env file.",
  };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { action, prompt, payload } = body;

    const apiKey =
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_API_KEY ||
      process.env.NEXT_PUBLIC_GEMINI_API_KEY;

    if (!apiKey) {
      const fallback = generateFallbackResponse(action, prompt, payload);
      return NextResponse.json({
        success: true,
        isFallback: true,
        requiresKey: true,
        message: "No GEMINI_API_KEY detected in server environment variables. Using smart deterministic fallback.",
        data: fallback,
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    // Low-parameter, fast inference model
    const model = "gemini-2.5-flash";

    if (action === "suggest-plan") {
      const systemInstruction = `You are LifeOS AI productivity planner. You analyze a user's task list and time budget to suggest an optimal, realistic day schedule. Keep advice calm, direct, and under 150 words. Highlight the Top 3 focus tasks.`;
      const content = `Tasks and schedule: ${JSON.stringify(payload)}. What is the best sequence and advice for today?`;

      const response = await ai.models.generateContent({
        model,
        contents: content,
        config: {
          systemInstruction,
          temperature: 0.2,
        },
      });

      return NextResponse.json({
        success: true,
        isFallback: false,
        text: response.text,
        model,
      });
    }

    if (action === "parse-syllabus") {
      const systemInstruction = `You are a syllabus parser for LifeOS. Convert any pasted syllabus text into valid JSON with this exact structure:
{
  "milestones": [
    {
      "title": "Module or Chapter Name",
      "tasks": [
        { "title": "Subtopic or task title", "estimatedMinutes": 45 }
      ]
    }
  ]
}
Return ONLY valid JSON without markdown formatting or code fences.`;

      const content = `Parse this syllabus into modules and tasks: \n${prompt || payload?.text}`;

      const response = await ai.models.generateContent({
        model,
        contents: content,
        config: {
          systemInstruction,
          temperature: 0.1,
          responseMimeType: "application/json",
        },
      });

      let parsedData;
      try {
        parsedData = JSON.parse(response.text || "{}");
      } catch {
        parsedData = generateFallbackResponse("parse-syllabus", prompt, payload);
      }

      return NextResponse.json({
        success: true,
        isFallback: false,
        data: parsedData,
        model,
      });
    }

    if (action === "breakdown-task") {
      const systemInstruction = `You break down a goal or large task into 3 to 5 realistic, bite-sized study/work sessions (25 to 60 minutes each). Return ONLY valid JSON:
{
  "tasks": [
    { "title": "Specific action step", "durationMinutes": 45, "priority": 4 }
  ]
}`;

      const content = `Break down this task into actionable subtasks: "${prompt}"`;

      const response = await ai.models.generateContent({
        model,
        contents: content,
        config: {
          systemInstruction,
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      });

      let parsedData;
      try {
        parsedData = JSON.parse(response.text || "{}");
      } catch {
        parsedData = generateFallbackResponse("breakdown-task", prompt);
      }

      return NextResponse.json({
        success: true,
        isFallback: false,
        data: parsedData,
        model,
      });
    }

    // Default chat
    const systemInstruction = `You are LifeOS AI, a calm, disciplined mentor for an ambitious student/engineer preparing for competitive exams (GATE, CAT, Placements). Be concise, encouraging, and focused on consistent execution.`;
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.4,
      },
    });

    return NextResponse.json({
      success: true,
      isFallback: false,
      text: response.text,
      model,
    });
  } catch (error: any) {
    console.error("AI route error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to process AI request",
      },
      { status: 500 }
    );
  }
}
