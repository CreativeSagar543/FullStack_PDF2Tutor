
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  FileText,
  Sparkles,
  Copy,
  Printer,
  RefreshCw,
} from "lucide-react";
import "./Summarize.css";

const Summarize = () => {
  const [pdfText, setPdfText] = useState(
    () => sessionStorage.getItem("pdf2tutor_extracted_text") || ""
  );

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

  const generateSummary = async () => {
    if (!pdfText.trim()) {
      setError("Please upload a PDF or enter your study material first.");
      return;
    }

    setLoading(true);
    setError("");
    setSummary(null);

    try {
      const token = localStorage.getItem("pdf2tutor_token");

      const response = await fetch(
        `${API_URL}/api/pdf/summary`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ text: pdfText }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Summary generation failed.");
      }

      setSummary(data.summary);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const getSummaryText = () => {
    if (!summary) return "";

    return [
      summary.title,
      "",
      "OVERVIEW",
      summary.overview,
      "",
      "TOPIC-WISE NOTES",
      ...summary.sections.map(
        (section) => `${section.heading}\n${section.content}`
      ),
      "",
      "KEY POINTS",
      ...summary.keyPoints.map((point) => `• ${point}`),
      "",
      "IMPORTANT DEFINITIONS",
      ...summary.definitions.map(
        (item) => `${item.term}: ${item.meaning}`
      ),
      "",
      "KEY TAKEAWAYS",
      ...summary.takeaways.map((item) => `• ${item}`),
    ].join("\n");
  };

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(getSummaryText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy. Please try selecting the notes manually.");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="summary-page">
      <aside className="summary-sidebar">
        <Link to="/" className="summary-logo">
          <span>2</span> PDF2TUTOR
        </Link>

        <p className="summary-sidebar-label">WORKSPACE</p>

        <Link to="/dashboard" className="summary-nav-link">
          🏠 Dashboard
        </Link>

        <Link to="/upload" className="summary-nav-link">
          📄 Upload PDF
        </Link>

        <Link to="/mcq" className="summary-nav-link">
          ☑️ MCQ Generator
        </Link>

        <Link to="/summary" className="summary-nav-link active">
          📚 Summaries
        </Link>

        <Link to="/lectures" className="summary-nav-link">
          🎬 AI Lectures
        </Link>

        <Link to="/dashboard" className="summary-back-link">
          ← Back to Dashboard
        </Link>
      </aside>

      <main className="summary-main">
        <header className="summary-header">
          <div>
            <h1>AI Study Summaries</h1>
            <p>Turn lengthy study material into clear and organized notes.</p>
          </div>
          <div className="summary-avatar">S</div>
        </header>

        <section className="summary-welcome">
          <span>YOUR AI STUDY ASSISTANT</span>
          <h2>Understand More. Study Smarter.</h2>
          <p>
            Generate easy-to-understand topic-wise notes,
            important definitions, key points, and takeaways
            from your PDF.
          </p>
        </section>

        <section className="summary-generator">
          <div className="summary-section-title">
            <FileText size={23} />
            <div>
              <h2>Your Study Material</h2>
              <p>
                Your previously uploaded PDF text is loaded automatically.
              </p>
            </div>
          </div>

          <div className="summary-document-status">
            <BookOpen size={25} />
            <div>
              <strong>
                {pdfText.trim()
                  ? "Study material ready"
                  : "No PDF text found"}
              </strong>
              <p>
                {pdfText.trim()
                  ? `${pdfText.length.toLocaleString()} characters loaded`
                  : "Upload a PDF to get started."}
              </p>
            </div>
          </div>

          <label htmlFor="summary-pdf-text">
            Extracted PDF text
          </label>

          <textarea
            id="summary-pdf-text"
            value={pdfText}
            onChange={(e) => setPdfText(e.target.value)}
            placeholder="Upload your PDF first. Its extracted text will appear here..."
            rows={8}
          />

          <button
            className="summary-generate-btn"
            onClick={generateSummary}
            disabled={loading || !pdfText.trim()}
          >
            {loading ? (
              <>
                <RefreshCw className="summary-spin" size={18} />
                Generating Notes...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Generate AI Summary
              </>
            )}
          </button>

          {loading && (
            <p className="summary-loading">
              AI is reading your material and preparing study notes.
              Please wait...
            </p>
          )}

          {error && <p className="summary-error">{error}</p>}
        </section>

        {summary && (
          <section className="summary-results" id="summary-results">
            <div className="summary-result-header">
              <div>
                <span>YOUR GENERATED NOTES</span>
                <h2>{summary.title}</h2>
              </div>

              <div className="summary-actions">
                <button onClick={copySummary}>
                  <Copy size={16} />
                  {copied ? "Copied!" : "Copy"}
                </button>

                <button onClick={handlePrint}>
                  <Printer size={16} />
                  Print / Save PDF
                </button>
              </div>
            </div>

            <article className="summary-content">
              <div className="summary-overview">
                <h3>📖 Overview</h3>
                <p>{summary.overview}</p>
              </div>

              <div className="summary-block">
                <h3>📚 Topic-wise Notes</h3>

                {summary.sections.map((section, index) => (
                  <div className="summary-topic" key={index}>
                    <h4>{index + 1}. {section.heading}</h4>
                    <p>{section.content}</p>
                  </div>
                ))}
              </div>

              <div className="summary-block">
                <h3>⭐ Key Points</h3>
                <ul>
                  {summary.keyPoints.map((point, index) => (
                    <li key={index}>{point}</li>
                  ))}
                </ul>
              </div>

              <div className="summary-block">
                <h3>📌 Important Definitions</h3>

                {summary.definitions.length > 0 ? (
                  summary.definitions.map((item, index) => (
                    <div className="summary-definition" key={index}>
                      <strong>{item.term}</strong>
                      <p>{item.meaning}</p>
                    </div>
                  ))
                ) : (
                  <p>No separate definitions were identified.</p>
                )}
              </div>

              <div className="summary-block">
                <h3>🎯 Key Takeaways</h3>
                <ul>
                  {summary.takeaways.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>
            </article>

            <button
              className="summary-regenerate-btn"
              onClick={generateSummary}
              disabled={loading}
            >
              <RefreshCw size={17} />
              Regenerate Summary
            </button>
          </section>
        )}
      </main>
    </div>
  );
};

export default Summarize;
