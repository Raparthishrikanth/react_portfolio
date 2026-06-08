import React from 'react';
import { GraduationCap } from 'lucide-react';
import type { PortfolioData } from '../App';

interface EducationProps {
  data: PortfolioData;
}

export const Education: React.FC<EducationProps> = ({ data }) => {
  if (!data.education || data.education.length === 0) return null;

  return (
    <section id="education" className="section container">
      <h2 className="section-title">
        <span className="section-num">03.</span> Education
      </h2>

      <div className="education-grid">
        {data.education.map((edu) => (
          <div key={edu.id} className="education-card">
            {/* Top accent bar */}
            <div className="education-card-bar" />

            <div className="education-card-header">
              <div className="education-icon-wrap">
                <GraduationCap size={24} />
              </div>
              <div>
                <p className="education-period">{edu.period}</p>
                <h3 className="education-degree">{edu.degree}</h3>
                <span className="education-institution">
                  {edu.institution}
                  {edu.location && <span className="education-location"> @ {edu.location}</span>}
                </span>
              </div>
            </div>

            {edu.description && edu.description.length > 0 && (
              <ul className="education-desc">
                {edu.description.map((bullet, idx) => (
                  <li key={idx}>{bullet}</li>
                ))}
              </ul>
            )}

            {edu.tags && edu.tags.length > 0 && (
              <div className="education-tags">
                {edu.tags.map((tag) => (
                  <span key={tag} className="education-tag">{tag}</span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};
