
import { useState} from "react";
import { Link } from "react-router-dom";
import "./MCQ.css";

const MCQ = () => {
  const [pdfText, setPdfText] = useState(
  () => sessionStorage.getItem("pdf2tutor_extracted_text") || ""
);
  
  const [questionCount, setQuestionCount] = useState(10);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [showResults, setShowResults] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  

  const generateMCQs = async () => {
    if (!pdfText.trim()) {
      setError("Please enter your PDF text first.");
      return;
    }

    setLoading(true);
    setError("");
    setQuestions([]);
    setAnswers({});
    setShowResults(false);

    try {
      const token = localStorage.getItem("pdf2tutor_token");

      const response = await fetch(`${API_URL}/api/pdf/mcq`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          text: pdfText,
          count: Number(questionCount),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to generate MCQs.");
      }

      setQuestions(data.questions);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const calculateScore = () => {
    return questions.filter(
      (question, index) => answers[index] === question.answer
    ).length;
  };

  return (
    <div className="dashboard">
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-logo">
          <span>S</span> StudyAI
        </Link>

        <p className="sidebar-label">MENU</p>

        <Link to="/dashboard" className="sidebar-link">🏠 Dashboard</Link>
        <Link to="/upload" className="sidebar-link">📄 My Documents</Link>
        <Link to="/mcq" className="sidebar-link active">☑️ MCQ Practice</Link>
        <Link to="/summary" className="sidebar-link">📚 Summaries</Link>
        <Link to="/lectures" className="sidebar-link">🎬 AI Lectures</Link>
        <Link to="/" className="sidebar-link logout-link">↩ Back to Home</Link>
      </aside>

      <main className="dashboard-main mcq-main">
        <header className="dashboard-header">
          <div>
            <h2>MCQ Practice</h2>
           <p>Your uploaded PDF text is ready. Generate practice questions instantly.</p>
          </div>
          <div className="dashboard-user">
            <div className="user-avatar">S</div>
            <span>Student</span>
          </div>
        </header>

        <section className="mcq-welcome">
          <span>☑️ AI QUESTION GENERATOR</span>
          <h1>Test Your Knowledge</h1>
          <p>Paste your extracted PDF text and generate practice questions.</p>
        </section>

        <section className="mcq-generator">
          <label htmlFor="pdfText">Study material text</label>
          <textarea
            id="pdfText"
            value={pdfText}
            onChange={(e) => setPdfText(e.target.value)}
           placeholder="Your extracted PDF text will appear here automatically..."
            rows={10}
          />

          <div className="mcq-controls">
            <div>
              <label htmlFor="questionCount">Number of questions</label>
              <select
                id="questionCount"
                value={questionCount}
                onChange={(e) => setQuestionCount(e.target.value)}
              >
                <option value={5}>5 Questions</option>
                <option value={10}>10 Questions</option>
                <option value={15}>15 Questions</option>
                <option value={20}>20 Questions</option>
              </select>
            </div>

            <button onClick={generateMCQs} disabled={loading}>
              {loading ? "Generating..." : "✨ Generate MCQs"}
            </button>
          </div>

          {error && <p className="mcq-error">{error}</p>}
        </section>

        {questions.length > 0 && (
          <section className="mcq-questions">
            <div className="mcq-heading">
              <h2>Generated Questions</h2>
              <span>{questions.length} Questions</span>
            </div>

            {questions.map((question, index) => (
              <article className="mcq-question-card" key={index}>
                <h3>{index + 1}. {question.question}</h3>

                <div className="mcq-options">
                  {question.options.map((option, optionIndex) => (
                    <label
                      className={`mcq-option ${
                        answers[index] === optionIndex ? "selected" : ""
                      } ${
                        showResults && optionIndex === question.answer
                          ? "correct"
                          : ""
                      } ${
                        showResults &&
                        answers[index] === optionIndex &&
                        answers[index] !== question.answer
                          ? "incorrect"
                          : ""
                      }`}
                      key={optionIndex}
                    >
                      <input
                        type="radio"
                        name={`question-${index}`}
                        value={optionIndex}
                        checked={answers[index] === optionIndex}
                        disabled={showResults}
                        onChange={() =>
                          setAnswers({ ...answers, [index]: optionIndex })
                        }
                      />
                      {option}
                    </label>
                  ))}
                </div>

                {showResults && (
                  <div className="mcq-explanation">
                    <strong>Explanation:</strong> {question.explanation}
                  </div>
                )}
              </article>
            ))}

            {!showResults ? (
              <button
                className="mcq-submit"
                onClick={() => setShowResults(true)}
                disabled={Object.keys(answers).length !== questions.length}
              >
                Submit Answers
              </button>
            ) : (
              <div className="mcq-score">
                <h2>Your Score: {calculateScore()} / {questions.length}</h2>
                <button onClick={() => {
                  setAnswers({});
                  setShowResults(false);
                }}>
                  Try Again
                </button>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
};

export default MCQ;
