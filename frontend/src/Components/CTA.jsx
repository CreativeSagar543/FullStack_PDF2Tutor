
import { Link } from "react-router-dom";
import "./CTA.css";

const CTA = () => {
  return (
    <section className="cta-section">
      <div className="cta-container">

        <div className="cta-content">

          <span className="cta-badge">
            🚀 START LEARNING SMARTER
          </span>

          <h2>
            Turn Your PDFs Into
            <span> Powerful Learning Experiences</span>
          </h2>

          <p>
            Stop spending hours creating study materials.
            Upload your PDFs and let AI generate MCQs,
            chapter-wise summaries, and lecture videos
            in just a few clicks.
          </p>

          <div className="cta-buttons">
            <Link to="/register" className="cta-primary-btn">
              Get Started for Free
              <span>→</span>
            </Link>

            <Link to="/login" className="cta-secondary-btn">
              Sign In
            </Link>
          </div>

          <div className="cta-features">
            <span>✓ Free to Start</span>
            <span>✓ AI-Powered Learning</span>
            <span>✓ Learn at Your Own Pace</span>
          </div>

        </div>

        <div className="cta-decoration">
          <div className="cta-circle circle-one"></div>
          <div className="cta-circle circle-two"></div>

          <div className="cta-floating-card">
            <span className="cta-card-icon">📄</span>
            <div>
              <h4>Upload PDF</h4>
              <p>Start your learning journey</p>
            </div>
          </div>

          <div className="cta-floating-card card-bottom">
            <span className="cta-card-icon">✨</span>
            <div>
              <h4>AI Generated</h4>
              <p>Your study materials are ready!</p>
            </div>
          </div>

          <div className="cta-center-icon">
            🎓
          </div>
        </div>

      </div>
    </section>
  );
};

export default CTA;
