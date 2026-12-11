
import express from "express";
import protect from "../middleware/auth.js";
import ai from "../config/gemini.js";

const router = express.Router();

router.post("/", protect, async (req, res) => {
  try {
    const { text, count = 10 } = req.body;

    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide study material text.",
      });
    }

    const questionCount = Number(count);

    if (!Number.isInteger(questionCount) || questionCount < 1 || questionCount > 20) {
      return res.status(400).json({
        success: false,
        message: "Question count must be between 1 and 20.",
      });
    }

    if (text.length > 45000) {
      return res.status(400).json({
        success: false,
        message: "Study material is too long.",
      });
    }

    const prompt = `
Create exactly ${questionCount} multiple-choice questions using ONLY the study material below.

Return valid JSON with this structure:
{
  "questions": [
    {
      "question": "Question text",
      "options": ["A", "B", "C", "D"],
      "answer": 0,
      "explanation": "Short explanation"
    }
  ]
}

Rules:
- Exactly four options per question.
- Answer must be an index from 0 to 3.
- Only one correct answer.
- No repeated questions.
- Return JSON only, without Markdown.

Study material:
${text}
`;

    const result = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const responseText = result.text;
    const parsed = JSON.parse(responseText);

    if (
      !Array.isArray(parsed.questions) ||
      parsed.questions.length !== questionCount ||
      parsed.questions.some((q) =>
        typeof q.question !== "string" ||
        !Array.isArray(q.options) ||
        q.options.length !== 4 ||
        !Number.isInteger(q.answer) ||
        q.answer < 0 ||
        q.answer > 3 ||
        typeof q.explanation !== "string"
      )
    ) {
      throw new Error("AI returned an invalid question format.");
    }

    return res.status(200).json({
      success: true,
      questions: parsed.questions,
    });

  } catch (error) {
    console.error("MCQ generation error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate MCQs. Please try again.",
    });
  }
});

export default router;
