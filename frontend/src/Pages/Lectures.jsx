
import { useState } from "react";
import { Link } from "react-router-dom";
import "./Lectures.css";

const Lectures = () => {
  const [pdfText] = useState(
    () => sessionStorage.getItem("pdf2tutor_extracted_text") || ""
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState("");

  const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000";

  const generateVideo = async () => {
    if (!pdfText.trim()) {
      setError("Please upload a PDF first.");
      return;
    }

    setLoading(true);
    setError("");
    setVideoUrl("");
    setProgress(0);
    setProgressMessage("Connecting to AI video generator...");

    try {
      const token = localStorage.getItem("pdf2tutor_token");

      const response = await fetch(`${API_URL}/api/video/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ text: pdfText }),
      });

      if (!response.body) {
        throw new Error("Your browser does not support video streaming.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      let buffer = "";
      let generatedVideoUrl = "";
      let serverError = "";

      const processLine = (line) => {
        if (!line.trim()) return;

        try {
          const data = JSON.parse(line);

          if (data.progress !== undefined) {
            setProgress(Number(data.progress));
          }

          if (data.message) {
            setProgressMessage(data.message);
          }

          if (data.videoUrl) {
            generatedVideoUrl = data.videoUrl;
          }

          if (data.data?.videoUrl) {
            generatedVideoUrl = data.data.videoUrl;
          }

          if (data.error) {
            serverError = data.error;
          }

          if (data.success === false) {
            serverError =
              data.message || data.error || "Video generation failed.";
          }
        } catch {
          console.error("Unable to parse server progress:", line);
        }
      };

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        lines.forEach(processLine);
      }

      buffer += decoder.decode();

      if (buffer.trim()) {
        processLine(buffer);
      }

      if (!response.ok) {
        throw new Error(
          serverError || "Video generation failed. Please try again."
        );
      }

      if (serverError && !generatedVideoUrl) {
        throw new Error(serverError);
      }

      if (!generatedVideoUrl) {
        throw new Error(
          "Video generation finished, but the video URL was not received."
        );
      }

      setVideoUrl(generatedVideoUrl);
      setProgress(100);
      setProgressMessage("Your AI lecture is ready!");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lectures-page">
      <aside className="lectures-sidebar">
        <Link to="/" className="lectures-logo">
          <span>2</span> PDF2TUTOR
        </Link>

        <p className="lectures-sidebar-label">WORKSPACE</p>

        <Link to="/dashboard" className="lectures-nav-link">
          🏠 Dashboard
        </Link>

        <Link to="/upload" className="lectures-nav-link">
          📄 Upload PDF
        </Link>

        <Link to="/mcq" className="lectures-nav-link">
          ☑️ MCQ Generator
        </Link>

        <Link to="/lectures" className="lectures-nav-link active">
          🎬 AI Lectures
        </Link>

        <Link to="/dashboard" className="lectures-back-link">
          ← Back to Dashboard
        </Link>
      </aside>

      <main className="lectures-main">
        <header className="lectures-header">
          <div>
            <h1>AI Lecture Videos</h1>
            <p>Transform your study material into video lessons.</p>
          </div>

          <div className="lectures-avatar">S</div>
        </header>

        <section className="lectures-welcome">
          <span>YOUR AI STUDY ASSISTANT</span>
          <h1>Learn Through AI-Powered Videos</h1>
          <p>
            Generate educational presentation videos from your uploaded PDF
            using AI.
          </p>
        </section>

        <section className="lectures-generator">
          <h2>Generate Your Lecture</h2>

          <div className="lectures-document-status">
            <span>📄</span>

            <div>
              <strong>
                {pdfText ? "Study material ready" : "No PDF uploaded"}
              </strong>

              <p>
                {pdfText
                  ? `${pdfText.length.toLocaleString()} characters available`
                  : "Upload a PDF before generating your video."}
              </p>
            </div>
          </div>

          <button
            className="lectures-generate-btn"
            onClick={generateVideo}
            disabled={loading || !pdfText.trim()}
          >
            {loading ? "Generating video..." : "🎬 Generate AI Lecture"}
          </button>

          {loading && (
            <div className="lectures-progress">
              <p>{progressMessage}</p>

              <div className="lectures-progress-track">
                <div
                  className="lectures-progress-fill"
                  style={{ width: `${Math.min(progress, 100)}%` }}
                />
              </div>

              <strong>{Math.min(progress, 100)}%</strong>
            </div>
          )}

          {error && <p className="lectures-error">{error}</p>}
        </section>

        {videoUrl && (
          <section className="lectures-video-card">
            <h2>🎉 Your AI Lecture is Ready!</h2>

            <video
              key={videoUrl}
              controls
              playsInline
              preload="metadata"
              width="100%"
              src={videoUrl}
            >
              Your browser does not support video playback.
            </video>

            <a
              href={videoUrl}
              download="PDF2Tutor-Lecture.mp4"
              target="_blank"
              rel="noopener noreferrer"
              className="lectures-download-btn"
            >
              Download Video
            </a>
          </section>
        )}
      </main>
    </div>
  );
};

export default Lectures;
