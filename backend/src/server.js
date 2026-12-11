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

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);

app.use(express.json());
app.use(morgan("dev"));
app.use("/videos", express.static(path.resolve("uploads/videos")));
app.use("/api/auth", authRoutes);
app.use("/api/pdf", pdfRoutes);
app.use("/api/pdf/mcq", mcqRoutes);
app.use("/api/video", videoRoutes);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to PDF2Tutor Backend",
  });
});

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "PDF2Tutor API is running",
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(PORT, () => {
    console.log(`PDF2Tutor server running on port ${PORT}`);
  });
};

startServer();
