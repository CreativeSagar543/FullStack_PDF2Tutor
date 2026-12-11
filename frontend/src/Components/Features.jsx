
import {
  ClipboardList,
  BookOpenText,
  Video,
  ChartNoAxesCombined,
  ArrowUpRight,
  Sparkles
} from 'lucide-react';

import './Features.css';

const featureData = [
  {
    id: 1,
    icon: ClipboardList,
    title: 'AI MCQ Generator',
    description:
      'Generate multiple-choice questions directly from your uploaded PDF notes. Test your knowledge and improve your understanding.',
    label: 'Practice Smarter',
    color: 'green'
  },
  {
    id: 2,
    icon: BookOpenText,
    title: 'Smart PDF Summaries',
    description:
      'Convert lengthy study materials into concise and easy-to-understand summaries. Focus on the important concepts.',
    label: 'Understand Faster',
    color: 'orange'
  },
  {
    id: 3,
    icon: Video,
    title: 'AI Video Lectures',
    description:
      'Transform your PDF content into narrated video lessons with explanations and visual slides.',
    label: 'Learn Visually',
    color: 'purple'
  },
  {
    id: 4,
    icon: ChartNoAxesCombined,
    title: 'Learning Progress',
    description:
      'Track your quiz scores, review your performance and monitor your learning journey in one place.',
    label: 'Track Progress',
    color: 'blue'
  }
];

const Features = () => {
  return (
    <section className="features-section" id="features">

      {/* SECTION HEADING */}

      <div className="features-heading">

        <div className="features-badge">
          <Sparkles size={15} />
          WHAT PDF2TUTOR OFFERS
        </div>

        <h2>
          Everything You Need to
          <span> Learn Smarter</span>
        </h2>

        <p>
          One document. Multiple ways to understand,
          practice and master your subjects.
          Let AI make your learning experience easier.
        </p>

      </div>


      {/* FEATURE CARDS */}

      <div className="features-grid">

        {featureData.map((feature) => {

          const Icon = feature.icon;

          return (
            <div
              className={`feature-card ${feature.color}`}
              key={feature.id}
            >

              <div className="feature-card-top">

                <div className="feature-icon">
                  <Icon size={27} />
                </div>

                <ArrowUpRight
                  className="feature-arrow"
                  size={21}
                />

              </div>


              <h3>{feature.title}</h3>

              <p>{feature.description}</p>


              <div className="feature-label">
                {feature.label}
                <span>→</span>
              </div>

            </div>
          );

        })}

      </div>

    </section>
  );
};

export default Features;
