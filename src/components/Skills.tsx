import React from 'react';
import { Code, Layout, Server, Cpu, Wrench, Shield } from 'lucide-react';
import type { PortfolioData } from '../App';

interface SkillsProps {
  data: PortfolioData;
}

export const Skills: React.FC<SkillsProps> = ({ data }) => {
  const getCategoryIcon = (category: string) => {
    const lower = category.toLowerCase();
    if (lower.includes('lang')) return <Code size={18} className="skills-icon" />;
    if (lower.includes('front')) return <Layout size={18} className="skills-icon" />;
    if (lower.includes('back') || lower.includes('cloud')) return <Server size={18} className="skills-icon" />;
    if (lower.includes('ai') || lower.includes('data')) return <Cpu size={18} className="skills-icon" />;
    if (lower.includes('test') || lower.includes('tool')) return <Wrench size={18} className="skills-icon" />;
    return <Shield size={18} className="skills-icon" />;
  };

  return (
    <section id="skills" className="section container">
      <h2 className="section-title">
        <span className="section-num">01.</span> Skills & Technologies
      </h2>
      
      <div className="skills-grid">
        {Object.entries(data.skills).map(([category, list]) => (
          <div key={category} className="skills-card">
            <h3 className="skills-card-title">
              {getCategoryIcon(category)}
              {category}
            </h3>
            <div className="skills-list">
              {list.map((skill) => (
                <span key={skill} className="skill-tag">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
