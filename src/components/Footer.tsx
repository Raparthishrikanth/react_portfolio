import React from 'react';
import type { PortfolioData } from '../App';

interface FooterProps {
  data: PortfolioData;
}

export const Footer: React.FC<FooterProps> = ({ data }) => {
  return (
    <footer className="footer">
      <div className="container">
        <p className="footer-text">
          Designed & Built by{' '}
          <a
            href={data.profile.socials.github}
            target="_blank"
            rel="noopener noreferrer"
            className="footer-name"
            style={{ fontWeight: 600 }}
          >
            {data.profile.name}
          </a>
        </p>
        <p className="footer-text" style={{ fontSize: '0.75rem', marginTop: '6px', color: 'var(--text-muted)' }}>
          © {new Date().getFullYear()} — All rights reserved.
        </p>
      </div>
    </footer>
  );
};
