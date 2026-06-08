import React from 'react';
import type { PortfolioData } from '../App';

interface ExperienceProps {
  data: PortfolioData;
}

export const Experience: React.FC<ExperienceProps> = ({ data }) => {
  return (
    <section id="experience" className="section container">
      <h2 className="section-title">
        <span className="section-num">02.</span> Experience
      </h2>

      <div className="timeline">
        {data.experiences.map((exp) => (
          <div key={exp.id} className="timeline-item">
            <div className="timeline-node"></div>
            <p className="timeline-period">{exp.period}</p>
            <h3 className="timeline-role">{exp.role}</h3>
            <span className="timeline-company">
              {exp.company} <span>@ {exp.location}</span>
            </span>
            <ul className="timeline-desc">
              {exp.description.map((bullet, idx) => (
                <li key={idx}>{bullet}</li>
              ))}
            </ul>
            <div className="timeline-tags">
              {exp.tags.map((tag) => (
                <span key={tag} className="timeline-tag">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
