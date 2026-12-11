
import { Link } from "react-router-dom";
import "./Dashboard.css";

const Dashboard = () => {
  const features = [
    {
      icon: "📄",
      title: "Upload PDF",
      desc: "Upload your study materials and extract their content.",
      link: "/upload",
      color: "blue",
      label: "Get started",
    },
    {
      icon: "☑️",
      title: "MCQ Practice",
      desc: "Generate interactive questions and test your knowledge.",
      link: "/mcq",
      color: "purple",
      label: "Practice now",
    },
    {
      icon: "📚",
      title: "Study Summaries",
      desc: "Turn lengthy chapters into simple, organized notes.",
      link: "/summary",
      color: "green",
      label: "View summaries",
    },
    {
      icon: "🎬",
      title: "AI Lecture Videos",
      desc: "Learn through AI-generated video lessons with narration.",
      link: "/lectures",
      color: "orange",
      label: "Watch lessons",
    },
  ];

  return (
    <div className="dashboard">

      {/* Sidebar */}
      <aside className="dashboard-sidebar">

        <Link to="/" className="dashboard-logo">
          <span>2</span>
          <div>
            PDF2TUTOR
            <small>AI LEARNING PLATFORM</small>
          </div>
        </Link>

        <p className="sidebar-label">WORKSPACE</p>

        <Link to="/dashboard" className="sidebar-link active">
          <span>🏠</span> Dashboard
        </Link>

        <Link to="/upload" className="sidebar-link">
          <span>📄</span> My Documents
        </Link>

        <Link to="/mcq" className="sidebar-link">
          <span>☑️</span> MCQ Practice
        </Link>

        <Link to="/summary" className="sidebar-link">
          <span>📚</span> Summaries
        </Link>

        <Link to="/lectures" className="sidebar-link">
          <span>🎬</span> AI Lectures
        </Link>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <span>💡</span>
            <div>
              <strong>Study smarter</strong>
              <p>Your learning journey starts here.</p>
            </div>
          </div>

          <Link to="/" className="sidebar-link logout-link">
            <span>↩</span> Back to Home
          </Link>
        </div>

      </aside>

      {/* Main Content */}
      <main className="dashboard-main">

        {/* Header */}
        <header className="dashboard-header">
          <div>
            <p className="dashboard-breadcrumb">
              WORKSPACE / DASHBOARD
            </p>
            <h1>Dashboard</h1>
            <p className="dashboard-subtitle">
              Welcome back! Ready to learn something new today?
            </p>
          </div>

          <div className="dashboard-user">
            <div className="user-avatar">S</div>
            <div>
              <strong>Student</strong>
              <span>My Learning Space</span>
            </div>
          </div>
        </header>

        {/* Welcome Banner */}
        <section className="dashboard-welcome">

          <div className="welcome-content">
            <span className="welcome-label">
              ✨ YOUR PERSONAL AI STUDY ASSISTANT
            </span>

            <h2>
              Turn your PDFs into
              <br />
              powerful learning experiences.
            </h2>

            <p>
              Upload your study material and transform it into
              summaries, interactive MCQ tests, and AI-powered
              video lectures.
            </p>

            <Link to="/upload" className="dashboard-upload-btn">
              + Upload Your PDF
            </Link>
          </div>

          <div className="welcome-illustration">
            <div className="illustration-circle">
              <span>🎓</span>
            </div>
            <div className="floating-card floating-card-one">
              📚 Study Notes
            </div>
            <div className="floating-card floating-card-two">
              ☑️ Smart Quiz
            </div>
          </div>

        </section>

        {/* Learning Tools */}
        <section className="dashboard-tools">

          <div className="dashboard-section-heading">
            <div>
              <span className="section-eyebrow">LEARN YOUR WAY</span>
              <h2>Your AI Study Tools</h2>
              <p>
                Everything you need to understand, practice,
                and revise your study material.
              </p>
            </div>
          </div>

          <div className="dashboard-tool-grid">

            {features.map((feature) => (
              <Link
                to={feature.link}
                className="dashboard-tool-card"
                key={feature.title}
              >
                <div className={`tool-icon ${feature.color}`}>
                  {feature.icon}
                </div>

                <div className="tool-card-content">
                  <h3>{feature.title}</h3>
                  <p>{feature.desc}</p>
                </div>

                <span className="tool-arrow">
                  {feature.label} →
                </span>
              </Link>
            ))}

          </div>

        </section>

        {/* Learning Workflow */}
        <section className="dashboard-workflow">

          <div className="dashboard-section-heading">
            <div>
              <span className="section-eyebrow">SIMPLE PROCESS</span>
              <h2>How PDF2TUTOR Works</h2>
              <p>
                Four simple steps to make your studying easier.
              </p>
            </div>
          </div>

          <div className="workflow-grid">

            <div className="workflow-item">
              <span className="workflow-number">01</span>
              <div className="workflow-icon">📤</div>
              <h3>Upload</h3>
              <p>Upload your PDF study material.</p>
            </div>

            <div className="workflow-item">
              <span className="workflow-number">02</span>
              <div className="workflow-icon">🤖</div>
              <h3>Generate</h3>
              <p>Let AI prepare your learning content.</p>
            </div>

            <div className="workflow-item">
              <span className="workflow-number">03</span>
              <div className="workflow-icon">🧠</div>
              <h3>Understand</h3>
              <p>Learn through notes and video lessons.</p>
            </div>

            <div className="workflow-item">
              <span className="workflow-number">04</span>
              <div className="workflow-icon">🏆</div>
              <h3>Practice</h3>
              <p>Test your knowledge with MCQs.</p>
            </div>

          </div>

        </section>

        {/* Recent Documents */}
        <section className="dashboard-recent">

          <div className="dashboard-section-heading">
            <div>
              <span className="section-eyebrow">YOUR LIBRARY</span>
              <h2>Recent Documents</h2>
              <p>
                Access your study materials and continue learning.
              </p>
            </div>

            <Link to="/upload" className="view-all-link">
              Upload PDF →
            </Link>
          </div>

          <div className="empty-documents">
            <div className="empty-documents-icon">📂</div>
            <h3>Your learning library starts here</h3>
            <p>
              Upload a PDF to begin creating summaries,
              quizzes, and video lessons.
            </p>
            <Link to="/upload" className="empty-upload-link">
              Upload your first PDF →
            </Link>
          </div>

        </section>

        {/* Footer */}
        <footer className="dashboard-footer">
          <p>© 2026 PDF2TUTOR. Learn smarter, every day.</p>
        </footer>

      </main>
    </div>
  );
};

export default Dashboard;
