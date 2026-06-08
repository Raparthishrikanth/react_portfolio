import React, { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Folder, Tag, CheckCircle } from 'lucide-react';
import { GithubIcon } from './Icons';
import type { PortfolioData } from '../App';

interface ProjectDetailProps {
  data: PortfolioData;
}

export const ProjectDetail: React.FC<ProjectDetailProps> = ({ data }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const project = data.projects.find((p) => p.id === id);

  // Find adjacent projects for prev/next navigation
  const currentIndex = data.projects.findIndex((p) => p.id === id);
  const prevProject = currentIndex > 0 ? data.projects[currentIndex - 1] : null;
  const nextProject = currentIndex < data.projects.length - 1 ? data.projects[currentIndex + 1] : null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  if (!project) {
    return (
      <div className="container" style={{ paddingTop: '120px', textAlign: 'center', minHeight: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <Folder size={64} style={{ color: 'var(--accent-green)', marginBottom: '24px', opacity: 0.5 }} />
        <h2 style={{ marginBottom: '12px' }}>Project Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '28px' }}>
          The project you are looking for does not exist.
        </p>
        <button onClick={() => navigate('/#projects')} className="btn-secondary">
          <ArrowLeft size={16} /> Back to Projects
        </button>
      </div>
    );
  }

  return (
    <article className="project-detail-page">
      {/* Back navigation */}
      <div className="container">
        <button
          onClick={() => navigate('/#projects')}
          className="blog-back-btn"
          style={{ background: 'none', border: 'none', font: 'inherit' }}
        >
          <ArrowLeft size={16} /> Back to Projects
        </button>
      </div>

      {/* Hero Banner */}
      <div className="project-detail-hero">
        <div className="container">
          <div className="project-detail-hero-inner">
            <div className="project-detail-icon-wrap">
              <Folder size={40} style={{ color: 'var(--accent-green)' }} />
            </div>
            <h1 className="project-detail-title">{project.title}</h1>

            <div className="project-detail-actions">
              {project.sourceUrl && (
                <a
                  href={project.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <GithubIcon size={16} /> Source Code
                </a>
              )}
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  <ExternalLink size={16} /> Live Demo
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container">
        <div className="project-detail-body">

          {/* Overview / Description */}
          <section className="project-detail-section">
            <h2 className="project-detail-section-title">
              <CheckCircle size={20} style={{ color: 'var(--accent-green)' }} />
              Overview
            </h2>
            <ul className="project-detail-bullets">
              {project.description.map((bullet, idx) => (
                <li key={idx} className="project-detail-bullet">
                  <span className="project-detail-bullet-arrow">▹</span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Tech Stack */}
          <section className="project-detail-section">
            <h2 className="project-detail-section-title">
              <Tag size={20} style={{ color: 'var(--accent-green)' }} />
              Tech Stack
            </h2>
            <div className="project-detail-tags">
              {project.tags.map((tag, idx) => (
                <span key={idx} className="project-detail-tag">
                  {tag}
                </span>
              ))}
            </div>
          </section>

          {/* Links */}
          {(project.sourceUrl || project.liveUrl) && (
            <section className="project-detail-section">
              <h2 className="project-detail-section-title">
                <ExternalLink size={20} style={{ color: 'var(--accent-green)' }} />
                Links
              </h2>
              <div className="project-detail-links-list">
                {project.sourceUrl && (
                  <a
                    href={project.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-detail-link-item"
                  >
                    <GithubIcon size={18} />
                    <span>View Source Code on GitHub</span>
                    <ExternalLink size={14} style={{ marginLeft: 'auto', opacity: 0.5 }} />
                  </a>
                )}
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="project-detail-link-item"
                  >
                    <ExternalLink size={18} />
                    <span>View Live Demo</span>
                    <ExternalLink size={14} style={{ marginLeft: 'auto', opacity: 0.5 }} />
                  </a>
                )}
              </div>
            </section>
          )}
        </div>

        {/* Prev / Next Navigation */}
        <div className="project-detail-nav">
          <div>
            {prevProject && (
              <button
                className="project-nav-btn project-nav-btn--prev"
                onClick={() => navigate(`/project/${prevProject.id}`)}
              >
                <ArrowLeft size={16} />
                <div className="project-nav-btn-info">
                  <span className="project-nav-btn-label">Previous Project</span>
                  <span className="project-nav-btn-name">{prevProject.title}</span>
                </div>
              </button>
            )}
          </div>
          <div>
            {nextProject && (
              <button
                className="project-nav-btn project-nav-btn--next"
                onClick={() => navigate(`/project/${nextProject.id}`)}
              >
                <div className="project-nav-btn-info" style={{ textAlign: 'right' }}>
                  <span className="project-nav-btn-label">Next Project</span>
                  <span className="project-nav-btn-name">{nextProject.title}</span>
                </div>
                <ArrowLeft size={16} style={{ transform: 'rotate(180deg)' }} />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
