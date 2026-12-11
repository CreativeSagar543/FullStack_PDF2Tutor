
import express from "express";
import protect from "../middleware/auth.js";
import sharp from "sharp";
import ai from "../config/gemini.js";
import ffmpegPath from "ffmpeg-static";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";
import { randomUUID } from "crypto";
import { fileURLToPath } from "url";
import { put } from "@vercel/blob";

const router = express.Router();

const currentFile = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFile);

const fontPath = path.resolve(
  currentDir,
  "../../assets/DejaVuSans.ttf"
);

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

const runFFmpeg = (args, cwd) => {
  return new Promise((resolve, reject) => {
    const executable = ffmpegPath;

    if (!executable || !fs.existsSync(executable)) {
      return reject(
        new Error(
          `FFmpeg executable not found. Resolved path: ${executable}`
        )
      );
    }

    const ffmpegProcess = spawn(executable, args, {
      cwd,
      stdio: ["ignore", "ignore", "pipe"],
    });

    let errorOutput = "";

    ffmpegProcess.stderr.on("data", (data) => {
      errorOutput += data.toString();

      if (errorOutput.length > 10000) {
        errorOutput = errorOutput.slice(-10000);
      }
    });

    ffmpegProcess.on("error", (error) => {
      reject(error);
    });

    ffmpegProcess.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(
          new Error(
            `FFmpeg exited with code ${code}: ${errorOutput.slice(-3000)}`
          )
        );
      }
    });
  });
};

const generateNarration = async (narrationText, outputPath) => {
  const interaction = await withGeminiRetry(
    "Voice narration",
    () =>
      ai.interactions.create({
        model: "gemini-3.8-flash-tts",
        input: [
          {
            type: "user_input",
            content: [
              {
                type: "text",
                text: narrationText,
                annotations: [
                  {
                    type: "speech_metadata",
                    style:
                      "Warm, clear, friendly teacher explaining a lesson slowly and naturally.",
                  },
                ],
              },
            ],
          },
        ],
        response_format: {
          type: "audio",
        },
        generation_config: {
          speech_config: [
            {
              voice: "Kore",
            },
          ],
        },
      })
  );

  const audioData = interaction.output_audio?.data;

  if (!audioData) {
    throw new Error("Gemini did not return narration audio.");
  }

  await fs.promises.writeFile(
    outputPath,
    Buffer.from(audioData, "base64")
  );
};


const escapeXml = (value) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const wrapText = (text, maxLength = 55) => {
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";

  for (const word of words) {
    if (line && (line + " " + word).length > maxLength) {
      lines.push(line);
      line = word;
    } else {
      line = line ? line + " " + word : word;
    }
  }

  if (line) lines.push(line);

  return lines;
};

const generateSlideImage = async (slide, outputPath) => {
  const titleLines = wrapText(slide.title.slice(0, 120), 35);

  let titleSvg = "";
  let titleY = titleLines.length > 1 ? 105 : 145;

  titleLines.forEach((line, index) => {
    titleSvg += `
      <text x="640" y="${titleY + index * 65}"
        text-anchor="middle"
        font-family="DejaVu Sans, sans-serif"
        font-size="48"
        font-weight="bold"
        fill="white">${escapeXml(line)}</text>
    `;
  });

  let pointsSvg = "";
  let currentY = 280;

  slide.points.forEach((point, index) => {
    const lines = wrapText(point.slice(0, 180), 55);

    pointsSvg += `
      <text x="130" y="${currentY}"
        font-family="DejaVu Sans, sans-serif"
        font-size="29"
        fill="white">•</text>
    `;

    lines.forEach((line, lineIndex) => {
      pointsSvg += `
        <text x="170" y="${currentY + lineIndex * 42}"
          font-family="DejaVu Sans, sans-serif"
          font-size="27"
          fill="white">${escapeXml(line)}</text>
      `;
    });

    currentY += lines.length * 42 + 38;
  });

  const svg = `
    <svg width="1280" height="720"
      xmlns="http://www.w3.org/2000/svg">
      <rect width="1280" height="720" fill="#292052"/>
      ${titleSvg}
      ${pointsSvg}
    </svg>
  `;

  await sharp(Buffer.from(svg))
    .png()
    .toFile(outputPath);
};

router.post("/generate", protect, async (req, res) => {
  let tempDir;

  try {
    const { text } = req.body;

    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF first.",
      });
    }

    if (text.length > 45000) {
      return res.status(400).json({
        success: false,
        message: "Study material is too long.",
      });
    }

    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      throw new Error("Vercel Blob token is missing.");
    }

    if (!ffmpegPath || !fs.existsSync(ffmpegPath)) {
      throw new Error("FFmpeg executable is missing from the deployment.");
    }

    if (!fs.existsSync(fontPath)) {
      throw new Error(`DejaVuSans.ttf not found at: ${fontPath}`);
    }

    const prompt = `
Create exactly 6 educational presentation slides from the study material.

Return valid JSON in this format:
{
  "slides": [
    {
      "title": "Slide title",
      "points": [
        "First explanation",
        "Second explanation",
        "Third explanation"
      ]
    }
  ]
}

Rules:
- Use only the supplied study material.
- Explain concepts in simple beginner-friendly language.
- Each slide must have 2 to 4 short points.
- Avoid repeating information.
- Make the first slide an introduction.
- Make the final slide a recap.
- Return JSON only.

Study material:
${text}
`;

    const result = await withGeminiRetry(
      "Slide generation",
      () =>
        ai.models.generateContent({
          model: "gemini-3.5-flash-lite",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
          },
        })
    );

    if (!result?.text) {
      throw new Error("Gemini returned an empty slide response.");
    }

    const parsed = JSON.parse(result.text);

    if (
      !Array.isArray(parsed.slides) ||
      parsed.slides.length !== 6 ||
      parsed.slides.some(
        (slide) =>
          typeof slide.title !== "string" ||
          !Array.isArray(slide.points) ||
          slide.points.length < 2 ||
          slide.points.length > 4 ||
          !slide.points.every(
            (point) => typeof point === "string"
          )
      )
    ) {
      throw new Error("Gemini returned an invalid slide format.");
    }

    tempDir = await fs.promises.mkdtemp(
      path.join(os.tmpdir(), "pdf2tutor-")
    );

    const segmentFiles = [];

    
const clipName = `slide${i}.mp4`;
const imageName = `slide${i}.png`;

const imagePath = path.join(tempDir, imageName);

await generateSlideImage(slide, imagePath);

await runFFmpeg(
  [
    "-y",
    "-loop", "1",
    "-framerate", "30",
    "-i", imageName,
    "-i", audioName,
    "-map", "0:v:0",
    "-map", "1:a:0",
    "-c:v", "libx264",
    "-preset", "ultrafast",
    "-tune", "stillimage",
    "-pix_fmt", "yuv420p",
    "-c:a", "aac",
    "-b:a", "128k",
    "-shortest",
    clipName,
  ],
  tempDir
);

segmentFiles.push(clipName);

console.log(`Slide ${i + 1}/6 completed.`);


    for (let i = 0; i < parsed.slides.length; i++) {
      const slide = parsed.slides[i];

      console.log(`Generating slide ${i + 1}/6...`);

      const title = slide.title.slice(0, 120);

      const points = slide.points
        .map((point) => "•  " + point.slice(0, 180))
        .join("\n\n");

      await fs.promises.writeFile(
        path.join(tempDir, `title${i}.txt`),
        title,
        "utf8"
      );

      await fs.promises.writeFile(
        path.join(tempDir, `points${i}.txt`),
        points,
        "utf8"
      );

      const narrationText =
        `${title}. ${slide.points.join(". ")}.`;

      const audioName = `narration${i}.wav`;

      await generateNarration(
        narrationText,
        path.join(tempDir, audioName)
      );

      const clipName = `slide${i}.mp4`;

      const filter = [
        `drawtext=fontfile='${escapedFontPath}':textfile=title${i}.txt:expansion=none:fontcolor=white:fontsize=52:x=(w-text_w)/2:y=130`,
        `drawtext=fontfile='${escapedFontPath}':textfile=points${i}.txt:expansion=none:fontcolor=white:fontsize=30:line_spacing=18:x=130:y=270`,
      ].join(",");

      await runFFmpeg(
        [
          "-y",
          "-f", "lavfi",
          "-i", "color=c=0x292052:s=1280x720:r=30:d=600",
          "-i", audioName,
          "-vf", filter,
          "-map", "0:v:0",
          "-map", "1:a:0",
          "-c:v", "libx264",
          "-preset", "ultrafast",
          "-pix_fmt", "yuv420p",
          "-c:a", "aac",
          "-b:a", "128k",
          "-shortest",
          clipName,
        ],
        tempDir
      );

      segmentFiles.push(clipName);

      console.log(`Slide ${i + 1}/6 completed.`);
    }

    const concatContent = segmentFiles
      .map((file) => `file '${file}'`)
      .join("\n");

    await fs.promises.writeFile(
      path.join(tempDir, "concat.txt"),
      concatContent,
      "utf8"
    );

    const videoName = `lecture-${randomUUID()}.mp4`;
    const outputPath = path.join(tempDir, videoName);

    await runFFmpeg(
      [
        "-y",
        "-f", "concat",
        "-safe", "0",
        "-i", "concat.txt",
        "-c", "copy",
        "-movflags", "+faststart",
        outputPath,
      ],
      tempDir
    );

    console.log("Uploading generated video to Vercel Blob...");

    const blob = await put(
      `lectures/${videoName}`,
      fs.createReadStream(outputPath),
      {
        access: "public",
        contentType: "video/mp4",
        token: process.env.BLOB_READ_WRITE_TOKEN,
        multipart: true,
      }
    );

    console.log("Video uploaded successfully:", blob.url);

    return res.status(200).json({
      success: true,
      message: "AI lecture video generated successfully.",
      videoUrl: blob.url,
    });

  } catch (error) {
    console.error("Video generation error:", error);

    const status = Number(error.status || error.code);

    const temporarilyUnavailable = [
      429, 500, 502, 503, 504,
    ].includes(status);

    return res.status(temporarilyUnavailable ? 503 : 500).json({
      success: false,
      message: temporarilyUnavailable
        ? "Gemini is currently busy. Please try again in a few moments."
        : "Video generation failed. Please try again.",
    });

  } finally {
    if (tempDir) {
      await fs.promises.rm(tempDir, {
        recursive: true,
        force: true,
      }).catch((error) => {
        console.error("Temporary file cleanup failed:", error.message);
      });
    }
  }
});

export default router;
