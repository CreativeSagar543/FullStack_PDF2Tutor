
import "./Preview.css";

const Preview = () => {
  return (
    <section className="preview-section" id="preview">
      <div className="preview-container">

        {/* Section Heading */}
        <div className="preview-heading">
          <span className="preview-tag">PLATFORM PREVIEW</span>

          <h2>
            Everything You Need to
            <span> Study Smarter</span>
          </h2>

          <p>
            Turn your PDF documents into interactive learning materials
            with the power of AI.
          </p>
        </div>

        {/* Preview Dashboard */}
        <div className="preview-dashboard">

          {/* Sidebar */}
          <div className="preview-sidebar">
            <h3>PDF2TUTOR</h3>

            <div className="preview-menu active">
              <span>▦</span> Dashboard
            </div>

            <div className="preview-menu">
              <span>📄</span> My Documents
            </div>

            <div className="preview-menu">
              <span>☑</span> MCQ Practice
            </div>

            <div className="preview-menu">
              <span>📚</span> Summaries
            </div>

            <div className="preview-menu">
              <span>🎬</span> AI Lectures
            </div>
          </div>

          {/* Main Content */}
          <div className="preview-main">

            <div className="preview-topbar">
              <div>
                <h3>Welcome back, Student!</h3>
                <p>Continue your learning journey.</p>
              </div>

              <div className="preview-avatar">S</div>
            </div>

            
           
            {/* Recent Activity */}
            <div className="preview-content">

              <div className="preview-content-header">
                <h3>Recent Study Materials</h3>
                <span>View All →</span>
              </div>

              <div className="preview-material">
                <div className="material-icon pdf-icon">PDF</div>
                <div className="material-info">
                  <h4>Operating System.pdf</h4>
                  <p>5 Chapters · 20 MCQs</p>
                </div>
                <span className="material-status">Completed</span>
              </div>

              <div className="preview-material">
                <div className="material-icon summary-icon">TXT</div>
                <div className="material-info">
                  <h4>Database Management.pdf</h4>
                  <p>8 Chapters · 8 Summaries</p>
                </div>
                <span className="material-status">Completed</span>
              </div>

              <div className="preview-material">
                <div className="material-icon video-icon">MP4</div>
                <div className="material-info">
                  <h4>Computer Networks.pdf</h4>
                  <p>AI Lecture · 15 Minutes</p>
                </div>
                <span className="material-status">Generated</span>
              </div>

            </div>

          </div>
        </div>

        {/* Bottom Text */}
        <div className="preview-bottom">
          <h3>One PDF. Multiple Ways to Learn.</h3>
          <p>
            Upload your study material once and let AI create
            everything you need to prepare smarter.
          </p>
        </div>

      </div>
    </section>
  );
};

export default Preview;
