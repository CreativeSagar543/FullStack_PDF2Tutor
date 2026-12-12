
import express from "express";
import protect from "../middleware/auth.js";
import ai from "../config/gemini.js";

const router = express.Router();

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));


const withGeminiRetry = async (operation) => {
  const maxAttempts = 4;
  let lastError;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;

      const status = Number(
        error.status ||
        error.statusCode ||
        error.code ||
        error.response?.status
      );

      console.error(`MCQ attempt ${attempt}/${maxAttempts} failed:`, {
        message: error.message,
        status,
        code: error.code,
        details: error.response?.data || error.errorDetails,
      });

      if (status === 429) {
        throw new Error(
          `Gemini API quota exceeded: ${error.message}`
        );
      }

      const retryable = [500, 502, 503, 504].includes(status);

      if (!retryable || attempt === maxAttempts) {
        throw error;
      }

      const delay = 2000 * 2 ** (attempt - 1);

      console.log(
        `Retrying MCQ generation in ${delay / 1000} seconds...`
      );

      await sleep(delay);
    }
  }

  throw lastError || new Error("MCQ generation failed.");
};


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

    if (
      !Number.isInteger(questionCount) ||
      questionCount < 1 ||
      questionCount > 20
    ) {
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
- Generate exactly ${questionCount} questions.
- Exactly four options per question.
- Answer must be an index from 0 to 3.
- Only one correct answer.
- No repeated questions.
- Return JSON only, without Markdown.

Study material:
${text}
`;

    const result = await withGeminiRetry(() =>
      ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      })
    );

    if (!result?.text) {
      throw new Error("Gemini returned an empty response.");
    }

    const parsed = JSON.parse(result.text);

    if (
      !Array.isArray(parsed.questions) ||
      parsed.questions.length !== questionCount ||
      parsed.questions.some(
        (q) =>
          typeof q.question !== "string" ||
          !Array.isArray(q.options) ||
          q.options.length !== 4 ||
          !q.options.every(
            (option) => typeof option === "string"
          ) ||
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

  const status = Number(
    error.status ||
    error.statusCode ||
    error.code ||
    error.response?.status
  );

  const quotaError =
    status === 429 ||
    error.message?.includes("Gemini API quota exceeded");

  const temporarilyUnavailable = [
    429, 500, 502, 503, 504,
  ].includes(status);

  return res.status(
    quotaError || temporarilyUnavailable ? 503 : 500
  ).json({
    success: false,
    message: quotaError
      ? "Gemini API quota exceeded. Please try again after your quota resets."
      : temporarilyUnavailable
        ? "Gemini is temporarily unavailable. Please try again later."
        : error.message || "Failed to generate MCQs.",
  });
}

});

export default router;
