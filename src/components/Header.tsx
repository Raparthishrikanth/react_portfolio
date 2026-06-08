import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Terminal, Settings, Menu, X } from 'lucide-react';
import type { PortfolioData } from '../App';

interface HeaderProps {
  data: PortfolioData;
}

export const Header: React.FC<HeaderProps> = ({ data }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Close mobile menu on transition/navigation
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle cross-page section navigation
  useEffect(() => {
    if (location.pathname === '/' && location.hash) {
      const id = location.hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        // Wait a small fraction of a second to ensure component mounted
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    }
  }, [location]);

  const handleNavClick = (sectionId: string) => {
    if (location.pathname === '/') {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(`/#${sectionId}`);
    }
  };

  const navItems = [
    { label: 'Skills', id: 'skills', num: '01.' },
    { label: 'Experience', id: 'experience', num: '02.' },
    { label: 'Education', id: 'education', num: '03.' },
    { label: 'Projects', id: 'projects', num: '04.' },
    { label: 'Writing', id: 'writing', num: '05.' },
    { label: 'Contact', id: 'contact', num: '06.' },
  ];

  return (
    <header className={`header ${scrolled ? 'scrolled' : ''}`}>
      <div className="container nav">
        <Link to="/" className="logo">
          <Terminal size={20} className="logo-slash" />
          <span>{data.profile.name.split(' ')[0]}</span>
          <span className="logo-slash">.dev</span>
        </Link>

        {/* Hamburger Menu Toggle */}
        <button
          className="mobile-menu-toggle"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Navigation Links */}
        <div className={`nav-links ${mobileMenuOpen ? 'active' : ''}`}>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className="nav-link"
              style={{ background: 'none', border: 'none', font: 'inherit', color: 'inherit' }}
            >
              <span className="nav-link-num">{item.num}</span>
              {item.label}
            </button>
          ))}
          <Link to="/admin" className="nav-btn" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Settings size={14} />
            Admin
          </Link>
        </div>
      </div>
    </header>
  );
};
