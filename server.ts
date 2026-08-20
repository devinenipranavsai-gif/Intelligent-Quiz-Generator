import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "15mb" }));

// Server-side Gemini initialization
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// API Route: Health Check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// API Route: URL Extraction & HTML Cleaning
app.post("/api/extract-url", async (req, res) => {
  try {
    const { url } = req.body;
    if (!url || typeof url !== "string") {
      return res.status(400).json({ error: "A valid URL string is required." });
    }

    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url);
      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        return res.status(400).json({ error: "Only http and https protocols are supported." });
      }
    } catch {
      return res.status(400).json({ error: "Invalid URL format. Please include http:// or https://" });
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000);

    const response = await fetch(parsedUrl.toString(), {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      return res.status(response.status).json({
        error: `Failed to fetch webpage (HTTP ${response.status}: ${response.statusText})`,
      });
    }

    const html = await response.text();

    // Clean HTML: Remove scripts, styles, headers, footers, navs, svg
    let cleaned = html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, " ")
      .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, " ")
      .replace(/<noscript\b[^<]*(?:(?!<\/noscript>)<[^<]*)*<\/noscript>/gi, " ")
      .replace(/<header\b[^<]*(?:(?!<\/header>)<[^<]*)*<\/header>/gi, " ")
      .replace(/<footer\b[^<]*(?:(?!<\/footer>)<[^<]*)*<\/footer>/gi, " ")
      .replace(/<nav\b[^<]*(?:(?!<\/nav>)<[^<]*)*<\/nav>/gi, " ")
      .replace(/<aside\b[^<]*(?:(?!<\/aside>)<[^<]*)*<\/aside>/gi, " ")
      .replace(/<svg\b[^<]*(?:(?!<\/svg>)<[^<]*)*<\/svg>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ");

    // Extract Title
    const titleMatch = cleaned.match(/<title\b[^>]*>(.*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, "").trim() : parsedUrl.hostname;

    // Convert HTML tags to whitespace and decode common HTML entities
    let text = cleaned
      .replace(/<h[1-6][^>]*>(.*?)<\/h[1-6]>/gi, "\n\n$1\n\n")
      .replace(/<p[^>]*>(.*?)<\/p>/gi, "\n$1\n")
      .replace(/<li[^>]*>(.*?)<\/li>/gi, "\n• $1")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\r\n|\r/g, "\n")
      .replace(/\n\s+\n/g, "\n\n")
      .replace(/[ \t]+/g, " ")
      .trim();

    if (!text || text.length < 50) {
      return res.status(422).json({
        error: "Webpage returned very little or no readable text. It may rely on client-side JavaScript rendering.",
      });
    }

    // Limit text to 25,000 characters for optimal processing
    const isTruncated = text.length > 25000;
    const finalContent = text.slice(0, 25000);

    return res.json({
      title,
      url: parsedUrl.toString(),
      characterCount: finalContent.length,
      originalLength: text.length,
      isTruncated,
      content: finalContent,
    });
  } catch (err: any) {
    console.error("URL extraction error:", err);
    if (err.name === "AbortError") {
      return res.status(504).json({ error: "The request to the webpage timed out after 12 seconds." });
    }
    return res.status(500).json({ error: err.message || "Failed to extract content from the URL." });
  }
});

// API Route: Quiz Generation via Gemini
app.post("/api/generate-quiz", async (req, res) => {
  try {
    const { sourceText, numQuestions = 5, difficulty = "Medium", quizType = "Multiple Choice Questions" } = req.body;

    if (!sourceText || typeof sourceText !== "string" || sourceText.trim().length < 40) {
      return res.status(400).json({
        error: "Source text must contain at least 40 characters of meaningful learning material.",
      });
    }

    const count = Math.min(Math.max(Number(numQuestions) || 5, 3), 15);
    const validDifficulties = ["Easy", "Medium", "Hard"];
    const selectedDifficulty = validDifficulties.includes(difficulty) ? difficulty : "Medium";

    // Text Preprocessing: Remove null chars, normalize whitespace, limit size
    const sanitizedText = sourceText
      .replace(/\0/g, "")
      .replace(/\r\n|\r/g, "\n")
      .replace(/[ \t]+/g, " ")
      .slice(0, 30000);

    const systemPrompt = `You are an expert educational assessment specialist and AI quiz generator.
Your task is to analyze the provided source content thoroughly and generate high-quality multiple choice questions.

CRITICAL RULES:
1. Grounding: All questions, answers, and explanations MUST BE STRICTLY DERIVED ONLY from the supplied source text. Do NOT hallucinate or bring in external trivia.
2. Structure: Generate exactly ${count} multiple choice questions.
3. Options: Each question MUST have exactly 4 distinct, plausible options.
4. Correct Answer: There must be EXACTLY ONE unambiguous correct answer. The "answer" field MUST match one of the 4 options verbatim.
5. Difficulty: Tailor the cognitive complexity to "${selectedDifficulty}" level:
   - Easy: Direct recall of key definitions, facts, and explicit concepts mentioned in the text.
   - Medium: Conceptual understanding, distinguishing between related ideas, or applying principles explained in the text.
   - Hard: In-depth analysis, inference, edge cases, and synthesis of multiple sections from the text.
6. Explanations: Provide a concise, clear educational explanation justifying why the correct answer is right and citing the context from the text.
7. Format: Return pure JSON conforming strictly to the requested schema.`;

    const userPrompt = `Source Learning Material:
---
${sanitizedText}
---

Generate ${count} ${selectedDifficulty} difficulty ${quizType}. Ensure 4 options per question with 1 exact matching correct answer.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: [
        {
          role: "user",
          parts: [{ text: userPrompt }],
        },
      ],
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.2, // Low temperature for high factual accuracy
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: {
                    type: Type.STRING,
                    description: "The clear, unambiguous question text.",
                  },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Exactly 4 unique answer choices.",
                  },
                  answer: {
                    type: Type.STRING,
                    description: "The exact correct answer matching one of the options.",
                  },
                  explanation: {
                    type: Type.STRING,
                    description: "Detailed educational rationale grounded in the source text.",
                  },
                },
                required: ["question", "options", "answer", "explanation"],
              },
            },
          },
          required: ["questions"],
        },
      },
    });

    const rawJson = response.text;
    if (!rawJson) {
      return res.status(500).json({ error: "Gemini AI returned an empty response." });
    }

    let parsed: any;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      return res.status(500).json({ error: "Failed to parse structured JSON from LLM output." });
    }

    if (!parsed.questions || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
      return res.status(422).json({ error: "No valid questions could be generated from the provided material." });
    }

    // Server-side validation of question schema & uniqueness
    const validQuestions: Array<{
      id: string;
      question: string;
      options: string[];
      answer: string;
      explanation: string;
    }> = [];

    for (let i = 0; i < parsed.questions.length; i++) {
      const q = parsed.questions[i];
      if (!q.question || typeof q.question !== "string") continue;
      if (!Array.isArray(q.options) || q.options.length !== 4) continue;
      if (!q.answer || typeof q.answer !== "string") continue;

      // Ensure all 4 options are non-empty and unique
      const uniqueOptions: string[] = Array.from(
        new Set<string>(q.options.map((o: any) => String(o).trim()))
      );
      if (uniqueOptions.length !== 4) continue;

      // Ensure answer is in options
      const trimmedAnswer = q.answer.trim();
      const match = uniqueOptions.find((opt: string) => opt.toLowerCase() === trimmedAnswer.toLowerCase());
      if (!match) continue;

      validQuestions.push({
        id: `q-${i + 1}-${Date.now().toString(36)}`,
        question: q.question.trim(),
        options: uniqueOptions,
        answer: match,
        explanation: q.explanation ? String(q.explanation).trim() : "Correct answer based on provided material.",
      });
    }

    if (validQuestions.length === 0) {
      return res.status(422).json({
        error: "AI generated questions did not pass the 4-option validation check. Please try again.",
      });
    }

    return res.json({
      success: true,
      questions: validQuestions,
      meta: {
        totalGenerated: validQuestions.length,
        difficulty: selectedDifficulty,
        characterCount: sanitizedText.length,
      },
    });
  } catch (err: any) {
    console.error("Quiz generation error:", err);
    return res.status(500).json({
      error: err.message || "An unexpected error occurred during quiz generation.",
    });
  }
});

// Vite middleware / production static serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
