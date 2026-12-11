
import express from "express";
import multer from "multer";

import protect from "../middleware/auth.js";
import ai from "../config/gemini.js";

const router = express.Router();

// ==========================================
// GEMINI RETRY HELPER
// ==========================================

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const withGeminiRetry = async (operationName, operation) => {
  const maxAttempts = 4;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      const status = Number(error.status || error.code);

      const retryable = [429, 500, 502, 503, 504].includes(status);

      if (!retryable || attempt === maxAttempts) {
        console.error(`${operationName} failed:`, error.message);
        throw error;
      }

      const delay = Math.min(2000 * 2 ** (attempt - 1), 16000);

      console.log(
        `${operationName}: Gemini busy. Retrying in ${delay / 1000} seconds...`
      );

      await sleep(delay);
    }
  }
};

// ==========================================
// PDF UPLOAD CONFIGURATION
// ==========================================

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Only PDF files are allowed."));
    }

    cb(null, true);
  },
});

const { CanvasFactory } = await import("pdf-parse/worker");
const { PDFParse } = await import("pdf-parse");

// ==========================================
// PDF UPLOAD AND TEXT EXTRACTION
// ==========================================

router.post(
  "/upload",
  protect,
  (req, res, next) => {
    upload.single("pdf")(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      next();
    });
  },
  async (req, res) => {
    let parser;

    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please select a PDF file.",
        });
      }



      parser = new PDFParse({
        data: req.file.buffer,
        CanvasFactory,
      });

      const pdfData = await parser.getText();

      if (!pdfData.text || !pdfData.text.trim()) {
        return res.status(400).json({
          success: false,
          message: "No readable text found in this PDF.",
        });
      }

      return res.status(200).json({
        success: true,
        message: "PDF uploaded and text extracted successfully.",
        document: {
          name: req.file.originalname,
          totalPages: pdfData.total,
          totalCharacters: pdfData.text.length,
          extractedText: pdfData.text,
        },
      });
    } catch (error) {
      console.error("PDF processing error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to process PDF.",
      });
    } finally {
      if (parser) {
        await parser.destroy();
      }
    }
  }
);

// ==========================================
// AI SUMMARY GENERATION
// ==========================================

router.post("/summary", protect, async (req, res) => {
  try {
    const { text } = req.body;

    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide PDF text.",
      });
    }

    if (text.length > 45000) {
      return res.status(400).json({
        success: false,
        message:
          "Your PDF text is too long. Please use a shorter document.",
      });
    }

    const prompt = `
You are an educational study assistant.

Create clear, useful study notes using ONLY the material provided below.

Return valid JSON in exactly this structure:

{
  "title": "A suitable title for the notes",
  "overview": "A concise overview of the material",
  "sections": [
    {
      "heading": "Topic heading",
      "content": "Explain the topic in simple, student-friendly language."
    }
  ],
  "keyPoints": [
    "Important point 1",
    "Important point 2"
  ],
  "definitions": [
    {
      "term": "Important term",
      "meaning": "Its meaning according to the material"
    }
  ],
  "takeaways": [
    "Important takeaway 1",
    "Important takeaway 2"
  ]
}

Rules:
- Use only information from the supplied material.
- Do not invent facts or definitions.
- Organize the notes logically by topic.
- Explain concepts in simple language.
- Keep the notes informative but concise.
- Include important definitions and concepts.
- If a category has no relevant information, return an empty array.
- Return JSON only. Do not include Markdown code fences.

STUDY MATERIAL:

${text}
`;

    // Generate summary with automatic retries
    const result = await withGeminiRetry(
      "Summary generation",
      () =>
        ai.models.generateContent({
          model: "gemini-3.5-flash-lite",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
          },
        })
    );

    const summary = JSON.parse(result.text);

    // Validate AI response
    if (
      typeof summary.title !== "string" ||
      typeof summary.overview !== "string" ||
      !Array.isArray(summary.sections) ||
      !Array.isArray(summary.keyPoints) ||
      !Array.isArray(summary.definitions) ||
      !Array.isArray(summary.takeaways)
    ) {
      throw new Error("Invalid summary format returned by AI.");
    }

    return res.status(200).json({
      success: true,
      summary,
    });

  } catch (error) {
    console.error("Summary generation error:", error);

    const status = Number(error.status || error.code);

    const temporarilyUnavailable = [
      429,
      500,
      502,
      503,
      504,
    ].includes(status);

    return res.status(temporarilyUnavailable ? 503 : 500).json({
      success: false,
      message: temporarilyUnavailable
        ? "Gemini is currently busy. Please try again in a few moments."
        : "Failed to generate summary. Please try again.",
    });
  }
});

export default router;
