
import express from "express";
import protect from "../middleware/auth.js";
import sharp from "sharp";
import opentype from "opentype.js";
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

let slideFontPromise;

const getSlideFont = async () => {
  if (!slideFontPromise) {
    slideFontPromise = (async () => {
      if (!fs.existsSync(fontPath)) {
        throw new Error(`Slide font not found: ${fontPath}`);
      }

      const fontBuffer = await fs.promises.readFile(fontPath);

      const arrayBuffer = fontBuffer.buffer.slice(
        fontBuffer.byteOffset,
        fontBuffer.byteOffset + fontBuffer.byteLength
      );

      return opentype.parse(arrayBuffer);
    })();
  }

  return slideFontPromise;
};

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const withGeminiRetry = async (operationName, operation) => {
  const maxAttempts = 3;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      const status = Number(
        error.status ||
        error.statusCode ||
        error.response?.status
      );

      if (status === 429) {
        const retryAfterHeader =
          error.headers?.get?.("retry-after") ||
          error.headers?.["retry-after"] ||
          error.response?.headers?.get?.("retry-after") ||
          error.response?.headers?.["retry-after"];

        const retryAfterSeconds = Number(retryAfterHeader);

        console.error(
          `${operationName}: Gemini free-tier quota exceeded.`,
          `Retry after: ${
            Number.isFinite(retryAfterSeconds)
              ? retryAfterSeconds
              : "unknown"
          } seconds`
        );

        throw new Error(
          "Gemini free-tier voice generation quota exceeded. Please try again after your API quota resets."
        );
      }

      const retryable = [500, 502, 503, 504].includes(status);

      if (!retryable || attempt === maxAttempts) {
        console.error(
          `${operationName} failed:`,
          error.message
        );
        throw error;
      }

      const delay = Math.min(
        2000 * 2 ** (attempt - 1),
        16000
      );

      console.log(
        `${operationName}: Retrying in ${delay / 1000} seconds. Attempt ${attempt}/${maxAttempts}.`
      );

      await sleep(delay);
    }
  }

  throw new Error(`${operationName} failed after retries.`);
};

const runFFmpeg = (args, cwd) => {
  return new Promise((resolve, reject) => {
    if (!ffmpegPath || !fs.existsSync(ffmpegPath)) {
      return reject(new Error("FFmpeg executable not found."));
    }

    const ffmpegProcess = spawn(ffmpegPath, args, {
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

    ffmpegProcess.on("error", reject);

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

const getWavDuration = async (filePath) => {
  const buffer = await fs.promises.readFile(filePath);

  if (
    buffer.length < 44 ||
    buffer.toString("ascii", 0, 4) !== "RIFF" ||
    buffer.toString("ascii", 8, 12) !== "WAVE"
  ) {
    throw new Error("Invalid WAV narration file.");
  }

  let offset = 12;
  let byteRate = 0;
  let dataSize = 0;

  while (offset + 8 <= buffer.length) {
    const chunkId = buffer.toString("ascii", offset, offset + 4);
    const chunkSize = buffer.readUInt32LE(offset + 4);

    if (chunkId === "fmt " && chunkSize >= 16) {
      byteRate = buffer.readUInt32LE(offset + 16);
    }

    if (chunkId === "data") {
      dataSize = Math.min(
        chunkSize,
        buffer.length - offset - 8
      );
      break;
    }

    offset += 8 + chunkSize;

    if (chunkSize % 2 !== 0) {
      offset++;
    }
  }

  if (!byteRate || !dataSize) {
    throw new Error("Unable to read narration audio duration.");
  }

  return dataSize / byteRate;
};

const wrapText = (text, maxLength = 55) => {
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";

  for (const word of words) {
    if (line && (line + " " + word).length > maxLength) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }

  if (line) {
    lines.push(line);
  }

  return lines;
};

const textToSvgPath = (
  font,
  text,
  x,
  y,
  fontSize,
  centered = false
) => {
  const scale = fontSize / font.unitsPerEm;

  const glyphs = Array.from(text).map((character) => {
    const glyphIndex = font.encoding.charToGlyph(character);
    return font.glyphs.get(glyphIndex);
  });

  const totalWidth = glyphs.reduce(
    (width, glyph) =>
      width + (glyph.advanceWidth || 0) * scale,
    0
  );

  let currentX = centered ? x - totalWidth / 2 : x;
  let paths = "";

  for (const glyph of glyphs) {
    const commands = glyph.path.commands;
    let pathData = "";

    for (const command of commands) {
      switch (command.type) {
        case "M":
          pathData += `M${currentX + command.x * scale} ${y - command.y * scale}`;
          break;

        case "L":
          pathData += `L${currentX + command.x * scale} ${y - command.y * scale}`;
          break;

        case "C":
          pathData += `C${currentX + command.x1 * scale} ${y - command.y1 * scale} ${currentX + command.x2 * scale} ${y - command.y2 * scale} ${currentX + command.x * scale} ${y - command.y * scale}`;
          break;

        case "Q":
          pathData += `Q${currentX + command.x1 * scale} ${y - command.y1 * scale} ${currentX + command.x * scale} ${y - command.y * scale}`;
          break;

        case "Z":
          pathData += "Z";
          break;
      }
    }

    paths += pathData;
    currentX += (glyph.advanceWidth || 0) * scale;
  }

  return `<path d="${paths}" fill="white"/>`;
};

const generateSlideImage = async (slide, outputPath) => {
  const font = await getSlideFont();

  const titleLines = wrapText(
    slide.title.slice(0, 120),
    35
  );

  let titleSvg = "";
  const titleY = titleLines.length > 1 ? 105 : 145;

  titleLines.forEach((line, index) => {
    titleSvg += textToSvgPath(
      font,
      line,
      640,
      titleY + index * 65,
      48,
      true
    );
  });

  let pointsSvg = "";
  let currentY = 280;

  slide.points.forEach((point) => {
    const lines = wrapText(point.slice(0, 180), 55);

    pointsSvg += `
      <circle cx="135" cy="${currentY - 10}" r="7" fill="white"/>
    `;

    lines.forEach((line, lineIndex) => {
      pointsSvg += textToSvgPath(
        font,
        line,
        170,
        currentY + lineIndex * 42,
        27
      );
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
  let sendProgress;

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
      throw new Error("FFmpeg executable is missing.");
    }

    await getSlideFont();

    res.status(200);
    res.setHeader(
      "Content-Type",
      "application/x-ndjson; charset=utf-8"
    );
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("X-Accel-Buffering", "no");

    sendProgress = (data) => {
      if (!res.writableEnded) {
        res.write(JSON.stringify(data) + "\n");
        res.flush?.();
      }
    };

    sendProgress({
      type: "progress",
      stage: "preparing",
      progress: 5,
      message: "Preparing your presentation...",
    });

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

    sendProgress({
      type: "progress",
      stage: "slides",
      progress: 8,
      message: "Creating your 6-slide presentation...",
    });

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

    const slides = parsed.slides;
    const totalSlides = slides.length;

    tempDir = await fs.promises.mkdtemp(
      path.join(os.tmpdir(), "pdf2tutor-")
    );

    const audioName = "full-narration.wav";
    const audioPath = path.join(tempDir, audioName);

    const fullNarrationText = slides
      .map((slide, index) => {
        return `Slide ${index + 1}. ${slide.title}. ${slide.points.join(". ")}.`;
      })
      .join("\n\n");

    sendProgress({
      type: "progress",
      stage: "narration",
      progress: 12,
      message: "Generating complete lecture narration...",
    });

    console.log("Generating one complete lecture narration...");

    await generateNarration(
      fullNarrationText,
      audioPath
    );

    const audioDuration = await getWavDuration(audioPath);

    console.log(
      "Complete narration generated. Duration:",
      audioDuration,
      "seconds"
    );

    if (!Number.isFinite(audioDuration) || audioDuration <= 0) {
      throw new Error("Generated narration has an invalid duration.");
    }

    const narrationWeights = slides.map((slide) => {
      const narration =
        `${slide.title}. ${slide.points.join(". ")}.`;

      return narration.length;
    });

    const totalWeight = narrationWeights.reduce(
      (sum, weight) => sum + weight,
      0
    );

    if (totalWeight <= 0) {
      throw new Error("Unable to calculate slide durations.");
    }

    sendProgress({
      type: "progress",
      stage: "rendering",
      progress: 20,
      message: "Creating your presentation slides...",
    });

    const segmentFiles = [];

    for (let i = 0; i < totalSlides; i++) {
      const slide = slides[i];

      const imageName = `slide${i}.png`;
      const clipName = `slide${i}.mp4`;

      const imagePath = path.join(tempDir, imageName);

      const slideDuration =
        audioDuration * (narrationWeights[i] / totalWeight);

      if (!Number.isFinite(slideDuration) || slideDuration <= 0) {
        throw new Error(`Invalid duration for slide ${i + 1}.`);
      }

      console.log(
        `Rendering slide ${i + 1}/${totalSlides} for ${slideDuration.toFixed(2)} seconds`
      );

      sendProgress({
        type: "progress",
        stage: "rendering",
        slide: i + 1,
        total: totalSlides,
        progress: 22 + Math.round((i / totalSlides) * 48),
        message: `Rendering slide ${i + 1}/${totalSlides}...`,
      });

      await generateSlideImage(slide, imagePath);

      await runFFmpeg(
        [
          "-y",
          "-loop", "1",
          "-framerate", "30",
          "-i", imageName,
          "-t", slideDuration.toFixed(3),
          "-c:v", "libx264",
          "-preset", "ultrafast",
          "-tune", "stillimage",
          "-pix_fmt", "yuv420p",
          "-r", "30",
          "-an",
          clipName,
        ],
        tempDir
      );

      segmentFiles.push(clipName);

      console.log(
        `Slide ${i + 1}/${totalSlides} completed.`
      );

      sendProgress({
        type: "progress",
        stage: "slides",
        slide: i + 1,
        total: totalSlides,
        progress: 22 + Math.round(((i + 1) / totalSlides) * 48),
        message: `Completed slide ${i + 1}/${totalSlides}`,
      });
    }

    sendProgress({
      type: "progress",
      stage: "combining",
      progress: 85,
      message: "Combining slides with the complete narration...",
    });

    const concatContent = segmentFiles
      .map((file) => `file '${file}'`)
      .join("\n");

    await fs.promises.writeFile(
      path.join(tempDir, "concat.txt"),
      concatContent,
      "utf8"
    );

    const videoName = `lecture-${randomUUID()}.mp4`;

    const silentVideoPath = path.join(
      tempDir,
      "silent-video.mp4"
    );

    const outputPath = path.join(
      tempDir,
      videoName
    );

    await runFFmpeg(
      [
        "-y",
        "-f", "concat",
        "-safe", "0",
        "-i", "concat.txt",
        "-c", "copy",
        silentVideoPath,
      ],
      tempDir
    );

    await runFFmpeg(
      [
        "-y",
        "-i", silentVideoPath,
        "-i", audioName,
        "-map", "0:v:0",
        "-map", "1:a:0",
        "-c:v", "copy",
        "-c:a", "aac",
        "-b:a", "128k",
        "-shortest",
        "-movflags", "+faststart",
        outputPath,
      ],
      tempDir
    );

    sendProgress({
      type: "progress",
      stage: "uploading",
      progress: 95,
      message: "Uploading your completed lecture...",
    });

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

    console.log(
      "Video uploaded successfully:",
      blob.url
    );

    sendProgress({
      type: "complete",
      stage: "completed",
      progress: 100,
      message: "Your AI lecture is ready!",
      videoUrl: blob.url,
    });

    res.end();

  } catch (error) {
    console.error("Video generation error:", error);

    const status = Number(
      error.status ||
      error.statusCode ||
      error.response?.status
    );

    const temporarilyUnavailable = [
      429, 500, 502, 503, 504,
    ].includes(status);

    const message = error.message?.includes(
      "Gemini free-tier voice generation quota exceeded"
    )
      ? error.message
      : status === 429
        ? "Gemini API quota exceeded. Please try again later."
        : temporarilyUnavailable
          ? "Gemini is currently busy. Please try again in a few moments."
          : error.message || "Video generation failed. Please try again.";

    if (sendProgress) {
      sendProgress({
        type: "error",
        message,
      });

      res.end();
    } else {
      res.status(temporarilyUnavailable ? 503 : 500).json({
        success: false,
        message,
      });
    }

  } finally {
    if (tempDir) {
      await fs.promises.rm(tempDir, {
        recursive: true,
        force: true,
      }).catch((error) => {
        console.error(
          "Temporary file cleanup failed:",
          error.message
        );
      });
    }
  }
});

export default router;
