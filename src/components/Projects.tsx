import React from 'react';
import { Folder, ExternalLink, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { PortfolioData } from '../App';
import { GithubIcon } from './Icons';

interface ProjectsProps {
  data: PortfolioData;
}

export const Projects: React.FC<ProjectsProps> = ({ data }) => {
  const navigate = useNavigate();

  return (
    <section id="projects" className="section container">
      <h2 className="section-title">
        <span className="section-num">03.</span> Projects
      </h2>

      <div className="projects-grid">
        {data.projects.map((project) => (
          <div
            key={project.id}
            className="project-card"
            style={{ cursor: 'pointer' }}
            onClick={() => navigate(`/project/${project.id}`)}
            role="link"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && navigate(`/project/${project.id}`)}
          >
            <div className="project-header">
              <Folder size={32} className="project-folder" />
              <div className="project-links">
                {project.sourceUrl && (
                  <a
                    href={project.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-link"
                    title="Source Code"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <GithubIcon size={20} />
                  </a>
                )}
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-link"
                    title="Live Demo"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <ExternalLink size={20} />
                  </a>
                )}
              </div>
            </div>

            <h3 className="project-title">{project.title}</h3>

            <div className="project-desc">
              {project.description.map((bullet, idx) => (
                <p key={idx}>{bullet}</p>
              ))}
            </div>

            <div className="project-tags">
              {project.tags.map((tag, idx) => (
                <span key={idx} className="project-tag">
                  {tag} {idx < project.tags.length - 1 && '• '}
                </span>
              ))}
            </div>

            <div className="project-card-cta">
              View Details <ArrowRight size={14} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
