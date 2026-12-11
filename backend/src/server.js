
import path from "path";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import morgan from "morgan";

import connectDB from "../config/db.js";
import authRoutes from "./routes/auth.js";
import mcqRoutes from "./routes/mcq.js";
import pdfRoutes from "./routes/pdf.js";
import videoRoutes from "./routes/video.js";

dotenv.config();

const app = express();

const allowedOrigins = [
  "https://full-stack-pdf-2-tutor.vercel.app",
  "http://localhost:5173"
];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`CORS blocked origin: ${origin}`));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204
}));

app.use(helmet());
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to PDF2Tutor Backend"
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "PDF2Tutor API is running"
  });
});

app.use("/videos", express.static(path.resolve("uploads/videos")));

app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error("Database unavailable:", error.message);

    res.status(503).json({
      success: false,
      message: "Database connection unavailable. Please try again."
    });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/pdf/mcq", mcqRoutes);
app.use("/api/pdf", pdfRoutes);
app.use("/api/video", videoRoutes);

if (process.env.VERCEL !== "1") {
  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`PDF2Tutor server running on port ${PORT}`);
  });
}

export default app;
