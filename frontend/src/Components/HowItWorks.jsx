
import {
  FileUp,
  BrainCircuit,
  GraduationCap,
  ArrowRight,
  ClipboardList,
  BookOpen,
  Video,
  Sparkles
} from 'lucide-react';

import './HowItWorks.css';

const steps = [
  {
    id: 1,
    number: '01',
    icon: FileUp,
    title: 'Upload Your PDF',
    description:
      'Upload your lecture notes, textbooks or study materials in PDF format. Your document becomes the source for your learning resources.',
    color: 'blue'
  },
  {
    id: 2,
    number: '02',
    icon: BrainCircuit,
    title: 'Let AI Do the Work',
    description:
      'Our AI processes the extracted document content and generates MCQ questions, concise summaries and narrated video lessons.',
    color: 'purple'
  },
  {
    id: 3,
    number: '03',
    icon: GraduationCap,
    title: 'Start Learning',
    description:
      'Explore your generated resources, practice questions, understand difficult concepts and track your learning progress.',
    color: 'green'
  }
];

const HowItWorks = () => {
  return (
    <section className="how-section" id="how-it-works">

      {/* HEADING */}

      <div className="how-heading">

        <div className="how-badge">
          <Sparkles size={15} />
          SIMPLE LEARNING PROCESS
        </div>

        <h2>
          How <span>PDF2Tutor</span> Works
        </h2>

        <p>
          Transform your study materials into a complete
          learning experience with just three simple steps.
        </p>

      </div>


      {/* STEPS */}

      <div className="how-steps">

        {steps.map((step, index) => {

          const Icon = step.icon;

          return (
            <div className="how-step-wrapper" key={step.id}>

              <div className={`how-card ${step.color}`}>

                <div className="how-card-top">

                  <div className="how-icon">
                    <Icon size={30} />
                  </div>

                  <span className="step-number">
                    {step.number}
                  </span>

                </div>

                <h3>{step.title}</h3>

                <p>{step.description}</p>

              </div>

              {index !== steps.length - 1 && (
                <div className="how-arrow">
                  <ArrowRight size={23} />
                </div>
              )}

            </div>
          );

        })}

      </div>


      {/* RESULT SECTION */}

      <div className="how-result">

        <div className="result-content">

          <div className="result-badge">
            <Sparkles size={15} />
            ONE PDF, MULTIPLE POSSIBILITIES
          </div>

          <h3>
            Everything you need,
            <span> in one place.</span>
          </h3>

          <p>
            Stop switching between different learning tools.
            Get your practice questions, summaries and
            video lessons generated from your study material.
          </p>

        </div>


        <div className="result-resources">

          <div className="result-item">
            <div className="result-icon quiz-result">
              <ClipboardList size={24} />
            </div>

            <div>
              <h4>Practice MCQs</h4>
              <p>Test your knowledge</p>
            </div>
          </div>


          <div className="result-item">
            <div className="result-icon summary-result">
              <BookOpen size={24} />
            </div>

            <div>
              <h4>Smart Summaries</h4>
              <p>Understand key concepts</p>
            </div>
          </div>


          <div className="result-item">
            <div className="result-icon video-result">
              <Video size={24} />
            </div>

            <div>
              <h4>Video Lectures</h4>
              <p>Learn through narration</p>
            </div>
          </div>

        </div>

      </div>

    </section>
  );
};

export default HowItWorks;
