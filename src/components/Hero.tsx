import React, { useState } from 'react';
import { Mail, ArrowUpRight, ArrowRight } from 'lucide-react';
import type { PortfolioData } from '../App';
import { GithubIcon, LinkedinIcon } from './Icons';
import { ResumeModal } from './ResumeModal';

interface HeroProps {
  data: PortfolioData;
}

export const Hero: React.FC<HeroProps> = ({ data }) => {
  const { name, title, bio, socials, resumeUrl } = data.profile;
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);

  const getSocialIcon = (key: string) => {
    switch (key) {
      case 'github':
        return <GithubIcon size={20} />;
      case 'linkedin':
        return <LinkedinIcon size={20} />;
      case 'email':
        return <Mail size={20} />;
      default:
        return null;
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="container hero-wrapper">
      <div className="hero-content">
        <p className="hero-intro">Hi, my name is</p>
        <h1 className="hero-name">{name}</h1>
        <h2 className="hero-title">{title}</h2>
        <p className="hero-bio">{bio}</p>
        
        <div className="hero-actions">
          <button onClick={() => scrollToSection('projects')} className="btn-primary">
            View Projects <ArrowRight size={16} />
          </button>
          <button onClick={() => setIsResumeModalOpen(true)} className="btn-secondary">
            Resume <ArrowUpRight size={16} />
          </button>
        </div>

        <div className="hero-socials">
          {Object.entries(socials).map(([key, url]) => (
            <a
              key={key}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="social-icon"
              title={key.charAt(0).toUpperCase() + key.slice(1)}
            >
              {getSocialIcon(key)}
            </a>
          ))}
        </div>
      </div>

      <div className="hero-visual">
        <div className="avatar-container">
          <div className="avatar-border"></div>
          <div className="avatar-image-wrapper">
            <img src="/avatar.png" alt={name} className="avatar-img" />
          </div>
        </div>
      </div>
      <ResumeModal
        isOpen={isResumeModalOpen}
        onClose={() => setIsResumeModalOpen(false)}
        resumeUrl={resumeUrl}
      />
    </section>
  );
};
