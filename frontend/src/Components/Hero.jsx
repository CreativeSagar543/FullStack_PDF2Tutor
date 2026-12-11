
import { Link } from 'react-router-dom';

import {
  FileText,
  ClipboardList,
  BookOpen,
  Video,
  ArrowDown,
  ArrowRight,
  Sparkles,
  CheckCircle
} from 'lucide-react';

import './Hero.css';

const Hero = () => {
  return (
    <section className="hero">

      {/* LEFT CONTENT */}

      <div className="hero-content">

        <div className="hero-badge">
          <Sparkles size={15} />
          AI-POWERED LEARNING PLATFORM
        </div>

        <h1>
          Your PDFs.
          <span> Your AI Tutor.</span>
          Your Smarter Learning.
        </h1>

        <p className="hero-description">
          Transform your study notes into interactive quizzes,
          smart summaries and AI-powered video lectures.
          Learn better, understand faster and study smarter
          with PDF2Tutor.
        </p>

        <div className="hero-buttons">

          <Link to="/register" className="hero-primary-btn">
            Get Started Free
            <ArrowRight size={18} />
          </Link>

          <a href="#features" className="hero-secondary-btn">
            Explore Features
            <ArrowDown size={17} />
          </a>

        </div>

        <div className="hero-note">
          <CheckCircle size={17} />
          <span>One PDF. Multiple learning resources.</span>
        </div>

      </div>


      {/* RIGHT ILLUSTRATION */}

      <div className="hero-visual">

        <div className="visual-glow"></div>

        <div className="learning-card">

          <div className="card-heading">
            <div className="card-heading-icon">
              <FileText size={21} />
            </div>

            <div>
              <h3>Your Study Material</h3>
              <p>PDF document uploaded</p>
            </div>

            <CheckCircle className="success-icon" size={21} />
          </div>


          <div className="pdf-preview">

            <div className="pdf-icon">
              <FileText size={35} />
            </div>

            <div className="pdf-details">
              <h4>Computer Science Notes.pdf</h4>
              <p>Study material • PDF</p>
            </div>

          </div>


          <div className="ai-connector">
            <div className="connector-line"></div>
            <div className="ai-badge">
              <Sparkles size={16} />
              AI Processing
            </div>
            <div className="connector-line"></div>
          </div>


          <div className="generated-heading">
            Generated Learning Resources
          </div>


          <div className="resource-item quiz-resource">
            <div className="resource-icon">
              <ClipboardList size={23} />
            </div>

            <div className="resource-details">
              <h4>Practice MCQs</h4>
              <p>AI-generated questions</p>
            </div>

            <CheckCircle size={19} />
          </div>


          <div className="resource-item summary-resource">
            <div className="resource-icon">
              <BookOpen size={23} />
            </div>

            <div className="resource-details">
              <h4>Smart Summary</h4>
              <p>Important concepts explained</p>
            </div>

            <CheckCircle size={19} />
          </div>


          <div className="resource-item video-resource">
            <div className="resource-icon">
              <Video size={23} />
            </div>

            <div className="resource-details">
              <h4>Video Lectures</h4>
              <p>Narrated learning videos</p>
            </div>

            <CheckCircle size={19} />
          </div>

        </div>


        <div className="floating-label">
          <Sparkles size={17} />
          <span>Smarter Learning!</span>
        </div>

      </div>

    </section>
  );
};

export default Hero;
