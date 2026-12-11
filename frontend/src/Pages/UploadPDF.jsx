
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./UploadPDF.css";

const UploadPDF = () => {
  const fileInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  const [extractedText, setExtractedText] = useState("");
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';


  const MAX_SIZE = 15 * 1024 * 1024;

  const handleFile = (selectedFile) => {
    setError("");
    setStatus("");

    if (!selectedFile) return;

    if (selectedFile.type !== "application/pdf") {
      setError("Please select a valid PDF file.");
      return;
    }

    if (selectedFile.size > MAX_SIZE) {
      setError("File size must be less than 15 MB.");
      return;
    }

    setFile(selectedFile);
  };

  const handleFileChange = (e) => {
    handleFile(e.target.files[0]);
    e.target.value = "";
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const removeFile = () => {
    setFile(null);
    setError("");
    setStatus("");
  };


  const handleUpload = async () => {
    if (!file) {
      setError("Please select a PDF first.");
      return;
    }

    setError("");
    setStatus("Uploading PDF and extracting text...");

    const formData = new FormData();
    formData.append("pdf", file);

    try {
      const token = localStorage.getItem("pdf2tutor_token");

      const response = await fetch(
        `${API_URL}/api/pdf/upload`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Upload failed.");
      }

      setStatus(
        `Success! ${data.document.name} was processed. ` +
        `${data.document.totalPages} pages and ` +
        `${data.document.totalCharacters} characters extracted.`
      );

      console.log("Extracted PDF text:", data.document.extractedText);
      setExtractedText(data.document.extractedText);
      sessionStorage.setItem(
        "pdf2tutor_extracted_text",
        data.document.extractedText
      );
      setFile(null);

    } catch (error) {
      setError(error.message || "Something went wrong.");
      setStatus("");
    }
  };


  const formatSize = (bytes) => {
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  };

  return (
    <div className="upload-page">

      {/* Sidebar */}
      <aside className="upload-sidebar">

        <Link to="/" className="upload-logo">
          <span>2</span> PDF2TUTOR
        </Link>

        <p className="upload-sidebar-label">WORKSPACE</p>

        <Link to="/dashboard" className="upload-nav-link">
          <span>🏠</span> Dashboard
        </Link>

        <Link to="/upload" className="upload-nav-link active">
          <span>📄</span> Upload PDF
        </Link>

        <Link to="/mcq" className="upload-nav-link">
          <span>☑️</span> MCQ Generator
        </Link>

        <Link to="/summary" className="upload-nav-link">
          <span>📚</span> Summaries
        </Link>

        <Link to="/lectures" className="upload-nav-link">
          <span>🎬</span> AI Lectures
        </Link>

        <Link to="/dashboard" className="upload-back-link">
          ← Back to Dashboard
        </Link>

      </aside>

      {/* Main Content */}
      <main className="upload-main">

        <header className="upload-header">
          <div>
            <h1>Upload PDF</h1>
            <p>Turn your study documents into smart learning materials.</p>
          </div>

          <div className="upload-user-avatar">S</div>
        </header>

        {/* Welcome */}
        <section className="upload-welcome">
          <div>
            <span className="upload-small-label">
              YOUR AI STUDY ASSISTANT
            </span>

            <h2>Start Learning Smarter!</h2>

            <p>
              Upload your textbook, notes, or study material.
              PDF2TUTOR will help transform it into MCQs,
              summaries, and AI lectures.
            </p>
          </div>

          <div className="upload-welcome-icon">📚</div>
        </section>

        {/* Upload Area */}
        <section className="upload-card">

          <div className="upload-card-heading">
            <h2>Upload Your Study Material</h2>
            <p>Select a PDF file from your device.</p>
          </div>

          <div
            className={`upload-dropzone ${dragging ? "dragging" : ""}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >

            <div className="upload-cloud-icon">
              <span>↑</span>
            </div>

            <h3>Drag & Drop Your PDF Here</h3>

            <p>or browse files from your computer</p>

            <button
              type="button"
              className="browse-file-btn"
              onClick={() => fileInputRef.current.click()}
            >
              Browse Files
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              hidden
              onChange={handleFileChange}
            />

            <div className="upload-file-requirements">
              PDF format · Maximum file size: 20 MB
            </div>

          </div>

          {/* Error */}
          {error && (
            <div className="upload-error">
              ⚠️ {error}
            </div>
          )}

          {/* Selected File */}
          {file && (
            <div className="selected-file">

              <div className="selected-file-icon">PDF</div>

              <div className="selected-file-info">
                <h4>{file.name}</h4>
                <p>{formatSize(file.size)}</p>
              </div>

              <button
                type="button"
                className="remove-file-btn"
                onClick={removeFile}
                aria-label="Remove selected PDF"
              >
                ✕
              </button>

            </div>
          )}

          {/* Upload Button */}
          <button
            type="button"
            className="upload-submit-btn"
            disabled={!file}
            onClick={handleUpload}
          >
            Upload PDF <span>→</span>
          </button>

          {status && (
            <div className="upload-status">
              {status}
              {extractedText && (
                <div className="extracted-text-preview">
                  <h3>Extracted PDF Text</h3>
                  <pre>{extractedText.slice(0, 3000)}</pre>
                </div>
              )}
            </div>
          )}

        </section>

        {/* Features */}
        <section className="upload-benefits">

          <h2>What Can PDF2TUTOR Create?</h2>

          <div className="upload-benefit-grid">

            <div className="upload-benefit">
              <span>☑️</span>
              <h3>AI MCQ Generation</h3>
              <p>Create practice questions from your PDF.</p>
            </div>

            <div className="upload-benefit">
              <span>📖</span>
              <h3>Chapter Summaries</h3>
              <p>Understand lengthy chapters easily.</p>
            </div>

            <div className="upload-benefit">
              <span>🎙️</span>
              <h3>AI Lecture Scripts</h3>
              <p>Convert study material into lecture scripts.</p>
            </div>

            <div className="upload-benefit">
              <span>🎬</span>
              <h3>AI Lecture Videos</h3>
              <p>Turn your lessons into video presentations.</p>
            </div>

          </div>

        </section>

      </main>
    </div>
  );
};

export default UploadPDF;
