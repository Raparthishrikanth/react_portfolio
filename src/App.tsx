import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, User, Terminal, CheckCircle2, Folder, Briefcase, GraduationCap } from 'lucide-react';

// Import local components
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Skills } from './components/Skills';
import { Experience } from './components/Experience';
import { Education } from './components/Education';
import { Projects } from './components/Projects';
import { Writing } from './components/Writing';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { ProfileEditor } from './components/ProfileEditor';
import { BlogEditor } from './components/BlogEditor';
import { ProjectEditor } from './components/ProjectEditor';
import { ExperienceEditor } from './components/ExperienceEditor';
import { EducationEditor } from './components/EducationEditor';
import { ProjectDetail } from './components/ProjectDetail';

// Import initial static JSON data
import initialPortfolioData from './data/portfolio.json';

// Types definition
export interface PortfolioData {
  profile: {
    name: string;
    title: string;
    bio: string;
    location: string;
    phone: string;
    email: string;
    resumeUrl: string;
    socials: {
      github: string;
      linkedin: string;
      email: string;
    };
  };
  skills: Record<string, string[]>;
  experiences: Array<{
    id: string;
    role: string;
    company: string;
    location: string;
    period: string;
    description: string[];
    tags: string[];
  }>;
  education: Array<{
    id: string;
    degree: string;
    institution: string;
    location: string;
    period: string;
    description: string[];
    tags: string[];
  }>;
  projects: Array<{
    id: string;
    title: string;
    description: string[];
    tags: string[];
    sourceUrl: string;
    liveUrl: string;
  }>;
  blogs: Array<{
    id: string;
    title: string;
    date: string;
    readTime: string;
    tags: string[];
    content: string;
  }>;
}

const BACKEND_URL = 'http://localhost:3001/api/portfolio';

export const App: React.FC = () => {
  const [portfolioData, setPortfolioData] = useState<PortfolioData>(initialPortfolioData);
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Resilient data loading on mount
  useEffect(() => {
    const loadData = async () => {
      // 1. Initial baseline from static JSON import (already set in useState default)

      // 2. Check LocalStorage fallback
      const stored = localStorage.getItem('portfolio_data_fallback');
      if (stored) {
        try {
          setPortfolioData(JSON.parse(stored));
        } catch (e) {
          console.error('Error parsing local storage fallback data:', e);
        }
      }

      // 3. Attempt to fetch from local API server
      try {
        const response = await fetch(BACKEND_URL);
        if (response.ok) {
          const serverData = await response.json();
          setPortfolioData(serverData);
          // Keep localStorage in sync
          localStorage.setItem('portfolio_data_fallback', JSON.stringify(serverData));
        }
      } catch (err) {
        console.log('Local backend server not running (using static JSON/localStorage)');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const triggerToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Centralized save handler
  const handleSave = async (newData: PortfolioData): Promise<boolean> => {
    // Optimistic UI update
    setPortfolioData(newData);
    localStorage.setItem('portfolio_data_fallback', JSON.stringify(newData));

    try {
      const response = await fetch(BACKEND_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newData),
      });

      if (response.ok) {
        triggerToast('Portfolio saved to src/data/portfolio.json!');
        return true;
      } else {
        throw new Error('Server returned error');
      }
    } catch (err) {
      console.warn('Could not save to local filesystem server. Saved in browser cache.', err);
      triggerToast('Saved locally in browser storage.');
      return true; // Still return true as it saved in state & localStorage
    }
  };

  if (loading) {
    return (
      <div style={{
        height: '100vh',
        backgroundColor: '#0a0c10',
        color: '#10b981',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: 'var(--font-mono)'
      }}>
        <div style={{ fontSize: '1.5rem', marginBottom: '16px', animation: 'pulse 1.5s infinite' }}>Loading portfolio...</div>
        <div style={{ width: '40px', height: '40px', border: '3px solid rgba(16,185,129,0.1)', borderTopColor: '#10b981', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
        
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes spin { to { transform: rotate(360deg); } }
          @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        `}} />
      </div>
    );
  }

  return (
    <Router>
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Header data={portfolioData} />
        
        <main style={{ flexGrow: 1 }}>
          <Routes>
            <Route path="/" element={<HomeView data={portfolioData} />} />
            <Route path="/blog/:id" element={<BlogDetailView data={portfolioData} />} />
            <Route path="/project/:id" element={<ProjectDetail data={portfolioData} />} />
            <Route path="/admin" element={<AdminDashboard data={portfolioData} onSave={handleSave} />} />
          </Routes>
        </main>

        <Footer data={portfolioData} />

        {toastMessage && (
          <div className="toast">
            <CheckCircle2 size={16} style={{ color: 'var(--accent-green)' }} />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    </Router>
  );
};

// Sub-view: Home Portfolio Section List
interface ViewProps {
  data: PortfolioData;
}

const HomeView: React.FC<ViewProps> = ({ data }) => {
  return (
    <>
      <Hero data={data} />
      <Skills data={data} />
      <Experience data={data} />
      <Education data={data} />
      <Projects data={data} />
      <Writing data={data} />
      <Contact data={data} />
    </>
  );
};

// Sub-view: Blog Article Reading Page
const BlogDetailView: React.FC<ViewProps> = ({ data }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const blog = data.blogs.find((b) => b.id === id);

  if (!blog) {
    return (
      <div className="container" style={{ paddingTop: '120px', textAlign: 'center' }}>
        <h2>Post Not Found</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '20px 0' }}>The blog post you are looking for does not exist.</p>
        <button onClick={() => navigate('/')} className="btn-secondary">
          <ArrowLeft size={16} /> Back to Portfolio
        </button>
      </div>
    );
  }

  return (
    <article className="blog-detail">
      <button onClick={() => navigate('/#writing')} className="blog-back-btn" style={{ background: 'none', border: 'none', font: 'inherit' }}>
        <ArrowLeft size={16} /> Back to Portfolio
      </button>

      <div className="blog-detail-header">
        <h1 className="blog-detail-title">{blog.title}</h1>
        <div className="blog-detail-meta">
          <BookOpen size={16} className="skills-icon" />
          <span>Published on {blog.date}</span>
          <span style={{ color: 'var(--text-muted)' }}>•</span>
          <span style={{ color: 'var(--text-secondary)' }}>{blog.readTime}</span>
        </div>
      </div>

      <div
        className="blog-detail-body"
        dangerouslySetInnerHTML={{ __html: blog.content }}
      />
    </article>
  );
};

// Sub-view: Admin Dashboard Panel
interface AdminDashboardProps {
  data: PortfolioData;
  onSave: (newData: PortfolioData) => Promise<boolean>;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ data, onSave }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('admin_authenticated') === 'true';
  });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [activePane, setActivePane] = useState<'profile' | 'blogs' | 'projects' | 'experience' | 'education'>('profile');
  const navigate = useNavigate();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email === 'shrikanth7raparthi@gmail.com' && password === 'admin@77') {
      setIsAuthenticated(true);
      sessionStorage.setItem('admin_authenticated', 'true');
      setError('');
    } else {
      setError('Invalid admin credentials.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('admin_authenticated');
    navigate('/');
  };

  if (!isAuthenticated) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: 'calc(100vh - var(--header-height))',
        marginTop: 'var(--header-height)',
        padding: '24px',
        backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.03) 0%, transparent 60%)'
      }}>
        <div className="admin-editor-card" style={{ maxWidth: '400px', width: '100%', boxShadow: '0 20px 40px -15px rgba(0,0,0,0.5)' }}>
          <div style={{ textAlign: 'center', marginBottom: '28px' }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              color: 'var(--accent-green)',
              marginBottom: '16px',
              boxShadow: 'var(--shadow-neon)'
            }}>
              <Terminal size={24} />
            </div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '6px' }}>Admin Portal Access</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Enter credentials to configure database</p>
          </div>

          {error && (
            <div className="status-badge error" style={{ width: '100%', display: 'flex', justifyContent: 'center', marginBottom: '16px', borderRadius: '4px' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="demo"
                className="form-input"
                required
              />
            </div>
            <div className="form-group" style={{ marginBottom: '28px' }}>
              <label className="form-label">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="form-input"
                required
              />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                Access Dashboard
              </button>
              <button type="button" onClick={() => navigate('/')} className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                Return to Site
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <button
          onClick={() => setActivePane('profile')}
          className={`admin-sidebar-btn ${activePane === 'profile' ? 'active' : ''}`}
        >
          <User size={18} />
          <span>Profile & Skills</span>
        </button>
        <button
          onClick={() => setActivePane('blogs')}
          className={`admin-sidebar-btn ${activePane === 'blogs' ? 'active' : ''}`}
        >
          <BookOpen size={18} />
          <span>Manage Blogs</span>
        </button>
        <button
          onClick={() => setActivePane('projects')}
          className={`admin-sidebar-btn ${activePane === 'projects' ? 'active' : ''}`}
        >
          <Folder size={18} />
          <span>Manage Projects</span>
        </button>
        <button
          onClick={() => setActivePane('experience')}
          className={`admin-sidebar-btn ${activePane === 'experience' ? 'active' : ''}`}
        >
          <Briefcase size={18} />
          <span>Manage Experience</span>
        </button>
        <button
          onClick={() => setActivePane('education')}
          className={`admin-sidebar-btn ${activePane === 'education' ? 'active' : ''}`}
        >
          <GraduationCap size={18} />
          <span>Manage Education</span>
        </button>
        <div style={{ marginTop: 'auto', padding: '0 16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <button
            onClick={() => navigate('/')}
            className="btn-secondary"
            style={{ width: '100%', display: 'flex', justifyContent: 'center', padding: '8px 12px' }}
          >
            <ArrowLeft size={14} /> Home Site
          </button>
          <button
            onClick={handleLogout}
            className="btn-secondary"
            style={{ width: '100%', display: 'flex', justifyContent: 'center', padding: '8px 12px', borderColor: '#ef4444', color: '#ef4444' }}
          >
            Log Out
          </button>
        </div>
      </aside>

      <div className="admin-content">
        <div className="admin-header">
          <div>
            <h2 className="admin-title">
              {activePane === 'profile' ? 'Profile & Skills Editor'
                : activePane === 'blogs' ? 'Blog Manager'
                : activePane === 'projects' ? 'Projects Manager'
                : activePane === 'experience' ? 'Experience Manager'
                : 'Education Manager'}
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
              Changes will write back directly to the local JSON file.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="status-badge success">
              <Terminal size={12} /> Local JSON Link Active
            </span>
          </div>
        </div>

        {activePane === 'profile' ? (
          <ProfileEditor data={data} onSave={onSave} />
        ) : activePane === 'blogs' ? (
          <BlogEditor data={data} onSave={onSave} />
        ) : activePane === 'projects' ? (
          <ProjectEditor data={data} onSave={onSave} />
        ) : activePane === 'experience' ? (
          <ExperienceEditor data={data} onSave={onSave} />
        ) : (
          <EducationEditor data={data} onSave={onSave} />
        )}
      </div>
    </div>
  );
};

export default App;
