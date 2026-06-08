import React from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';
import type { PortfolioData } from '../App';

interface ContactProps {
  data: PortfolioData;
}

export const Contact: React.FC<ContactProps> = ({ data }) => {
  const { email, phone, location } = data.profile;

  return (
    <section id="contact" className="section container">
      <div className="contact-wrapper">
        <p className="hero-intro" style={{ marginBottom: '8px' }}>06. What's Next?</p>
        <h2 className="section-title" style={{ justifyContent: 'center', marginBottom: '20px' }}>
          Get In Touch
        </h2>
        <p className="contact-text">
          I'm currently looking for new full stack opportunities. Whether you have a question, a project proposal, or just want to say hi, my inbox is open!
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center', marginBottom: '36px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)' }}>
            <MapPin size={16} className="skills-icon" />
            <span>{location}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)' }}>
            <Phone size={16} className="skills-icon" />
            <span>{phone}</span>
          </div>
        </div>

        <a href={`mailto:${email}`} className="btn-primary" style={{ textDecoration: 'none' }}>
          <Mail size={16} /> Say Hello
        </a>
      </div>
    </section>
  );
};
