import React, { useState, useRef, useEffect } from 'react';
import { Save, Trash2, Edit, PlusCircle, Heading1, Heading2, Bold, Italic, List, ListOrdered, Code, FileText, Globe } from 'lucide-react';
import type { PortfolioData } from '../App';

interface BlogEditorProps {
  data: PortfolioData;
  onSave: (newData: PortfolioData) => Promise<boolean>;
}

interface BlogPost {
  id: string;
  title: string;
  date: string;
  readTime: string;
  tags: string[];
  content: string;
}

export const BlogEditor: React.FC<BlogEditorProps> = ({ data, onSave }) => {
  const [blogs, setBlogs] = useState<BlogPost[]>(data.blogs);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  
  // Blog Form Fields
  const [title, setTitle] = useState('');
  const [tags, setTags] = useState('');
  const [readTime, setReadTime] = useState('');
  const [content, setContent] = useState('');
  const [mode, setMode] = useState<'visual' | 'html'>('visual');

  const editorRef = useRef<HTMLDivElement>(null);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Sync blogs state if prop data changes
  useEffect(() => {
    setBlogs(data.blogs);
  }, [data.blogs]);

  // Sync content state to rich text editor DOM
  useEffect(() => {
    if (editingBlog && editorRef.current && mode === 'visual') {
      if (editorRef.current.innerHTML !== content) {
        editorRef.current.innerHTML = content;
      }
    }
  }, [editingBlog, mode]);

  const handleEditClick = (blog: BlogPost) => {
    setEditingBlog(blog);
    setTitle(blog.title);
    setTags(blog.tags.join(', '));
    setReadTime(blog.readTime);
    setContent(blog.content);
    setMode('visual');
  };

  const handleCreateNewClick = () => {
    const today = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
    setEditingBlog({
      id: 'blog-' + Date.now(),
      title: '',
      date: today,
      readTime: '5 min read',
      tags: [],
      content: '<h2>Start Writing</h2><p>Write your blog content here...</p>',
    });
    setTitle('');
    setTags('Web Development');
    setReadTime('5 min read');
    setContent('<h2>Start Writing</h2><p>Write your blog content here...</p>');
    setMode('visual');
  };

  const handleEditorInput = () => {
    if (editorRef.current) {
      setContent(editorRef.current.innerHTML);
    }
  };

  const executeCommand = (command: string, value: string = '') => {
    document.execCommand(command, false, value);
    handleEditorInput();
  };

  const handleCancel = () => {
    setEditingBlog(null);
  };

  const handleDelete = async (blogId: string) => {
    if (!window.confirm('Are you sure you want to delete this blog post?')) return;
    
    const updatedBlogs = blogs.filter((b) => b.id !== blogId);
    const updatedData = {
      ...data,
      blogs: updatedBlogs,
    };

    setSaving(true);
    const success = await onSave(updatedData);
    setSaving(false);

    if (success) {
      setBlogs(updatedBlogs);
      if (editingBlog?.id === blogId) {
        setEditingBlog(null);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBlog) return;

    let finalContent = content;
    if (mode === 'html' && editorRef.current) {
      finalContent = content; // content is already updated via textarea
    } else if (editorRef.current) {
      finalContent = editorRef.current.innerHTML;
    }

    const newOrUpdatedBlog: BlogPost = {
      ...editingBlog,
      title: title.trim() || 'Untitled Post',
      tags: tags.split(',').map((t) => t.trim()).filter((t) => t.length > 0),
      readTime: readTime.trim() || '5 min read',
      content: finalContent,
    };

    let updatedBlogs;
    const exists = blogs.some((b) => b.id === editingBlog.id);
    if (exists) {
      updatedBlogs = blogs.map((b) => (b.id === editingBlog.id ? newOrUpdatedBlog : b));
    } else {
      updatedBlogs = [...blogs, newOrUpdatedBlog];
    }

    const updatedData = {
      ...data,
      blogs: updatedBlogs,
    };

    setSaving(true);
    setSaveStatus('idle');
    const success = await onSave(updatedData);
    setSaving(false);

    if (success) {
      setSaveStatus('success');
      setBlogs(updatedBlogs);
      setEditingBlog(null);
      setTimeout(() => setSaveStatus('idle'), 3000);
    } else {
      setSaveStatus('error');
    }
  };

  return (
    <div className="admin-editor-card">
      {!editingBlog ? (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <h3 style={{ fontFamily: 'var(--font-heading)' }}>Blog Management</h3>
            <button onClick={handleCreateNewClick} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
              <PlusCircle size={16} /> Add New Blog
            </button>
          </div>

          {blogs.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '40px 0' }}>No blogs found. Write your first post!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {blogs.map((blog) => (
                <div
                  key={blog.id}
                  style={{
                    backgroundColor: 'var(--bg-darker)',
                    border: '1px solid var(--border-color)',
                    padding: '16px 20px',
                    borderRadius: '8px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <h4 style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>{blog.title}</h4>
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--accent-green)' }}>
                      {blog.date} • {blog.readTime}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => handleEditClick(blog)} className="rte-btn" title="Edit Post">
                      <Edit size={16} />
                    </button>
                    <button onClick={() => handleDelete(blog.id)} className="rte-btn" style={{ color: '#ef4444' }} title="Delete Post">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <h3 style={{ fontFamily: 'var(--font-heading)', marginBottom: '20px' }}>
            {blogs.some((b) => b.id === editingBlog.id) ? 'Edit Blog Post' : 'Create Blog Post'}
          </h3>

          <div className="form-group">
            <label className="form-label">Blog Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Why your React App is slow"
              className="form-input"
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Tags (comma separated)</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="React, Performance, WebDev"
                className="form-input"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Estimated Read Time</label>
              <input
                type="text"
                value={readTime}
                onChange={(e) => setReadTime(e.target.value)}
                placeholder="e.g. 5 min read"
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <label className="form-label">Content Editor</label>
              <div style={{ display: 'flex', gap: '4px' }}>
                <button
                  type="button"
                  onClick={() => {
                    if (mode === 'html' && editorRef.current) {
                      setContent(content); // keep state in sync
                    }
                    setMode('visual');
                  }}
                  className={`rte-btn ${mode === 'visual' ? 'active' : ''}`}
                  style={{ width: 'auto', padding: '0 8px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <Globe size={12} /> Visual Editor
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (mode === 'visual' && editorRef.current) {
                      setContent(editorRef.current.innerHTML); // save visual changes to state
                    }
                    setMode('html');
                  }}
                  className={`rte-btn ${mode === 'html' ? 'active' : ''}`}
                  style={{ width: 'auto', padding: '0 8px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <Code size={12} /> HTML Editor
                </button>
              </div>
            </div>

            {mode === 'visual' ? (
              <div className="rte-container">
                <div className="rte-toolbar">
                  <button type="button" onClick={() => executeCommand('bold')} className="rte-btn" title="Bold"><Bold size={16} /></button>
                  <button type="button" onClick={() => executeCommand('italic')} className="rte-btn" title="Italic"><Italic size={16} /></button>
                  <button type="button" onClick={() => executeCommand('formatBlock', '<h2>')} className="rte-btn" title="Heading 2"><Heading1 size={16} /></button>
                  <button type="button" onClick={() => executeCommand('formatBlock', '<h3>')} className="rte-btn" title="Heading 3"><Heading2 size={16} /></button>
                  <button type="button" onClick={() => executeCommand('insertUnorderedList')} className="rte-btn" title="Bullet List"><List size={16} /></button>
                  <button type="button" onClick={() => executeCommand('insertOrderedList')} className="rte-btn" title="Numbered List"><ListOrdered size={16} /></button>
                  <button type="button" onClick={() => {
                    const url = prompt('Enter image URL:');
                    if (url) executeCommand('insertImage', url);
                  }} className="rte-btn" title="Insert Image"><FileText size={16} /></button>
                  <button type="button" onClick={() => {
                    const url = prompt('Enter link URL:');
                    if (url) executeCommand('createLink', url);
                  }} className="rte-btn" title="Insert Link" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>Link</button>
                  <button type="button" onClick={() => executeCommand('formatBlock', '<pre>')} className="rte-btn" title="Code Block"><Code size={16} /></button>
                </div>
                <div
                  ref={editorRef}
                  contentEditable
                  onInput={handleEditorInput}
                  className="rte-editor"
                  style={{ outline: 'none' }}
                />
              </div>
            ) : (
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="form-textarea"
                style={{ height: '300px', fontFamily: 'var(--font-mono)', fontSize: '0.9rem' }}
              />
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '32px' }}>
            <button type="submit" className="btn-primary" disabled={saving}>
              <Save size={16} /> {saving ? 'Saving...' : 'Save Blog Post'}
            </button>
            <button type="button" onClick={handleCancel} className="btn-secondary">
              Cancel
            </button>

            {saveStatus === 'success' && (
              <span className="status-badge success">Saved to portfolio.json!</span>
            )}
            {saveStatus === 'error' && (
              <span className="status-badge error">Failed to save changes.</span>
            )}
          </div>
        </form>
      )}
    </div>
  );
};
