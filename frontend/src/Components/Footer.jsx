
import { Link } from "react-router-dom";
import "./Footer.css";

const Footer = () => {
  return (
    <footer className="footer-section">

      <div className="footer-container">

        {/* Brand */}
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            <span className="footer-logo-icon">S</span>
            PDF2TUTOR
          </Link>

          <p>
            Transform your PDFs into smarter learning experiences.
            Generate MCQs, chapter-wise summaries, and AI-powered
            lecture videos with ease.
          </p>

          <div className="footer-socials">
            <a href="https://github.com/" target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer">
              Instagram
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div className="footer-links">
          <h3>Quick Links</h3>

          <Link to="/">Home</Link>
          <a href="/#features">Features</a>
          <a href="/#how-it-works">How It Works</a>
          <a href="/#preview">Preview</a>
        </div>

        {/* Features */}
        <div className="footer-links">
          <h3>Our Features</h3>

          <a href="/#features">PDF Upload</a>
          <a href="/#features">AI MCQ Generator</a>
          <a href="/#features">Chapter Summaries</a>
          <a href="/#features">AI Lecture Videos</a>
        </div>

        {/* Account */}
        <div className="footer-links">
          <h3>Account</h3>

          <Link to="/login">Login</Link>
          <Link to="/register">Create Account</Link>
        </div>

      </div>

      {/* Bottom Footer */}
      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} PDF2Tutor. All rights reserved.
        </p>

        <p>
          Made with <span>♥</span> for smarter learning.
        </p>
      </div>

    </footer>
  );
};

export default Footer;
