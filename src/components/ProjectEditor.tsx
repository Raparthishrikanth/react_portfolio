import React, { useState, useEffect } from 'react';
import { Save, Trash2, Edit, PlusCircle, X, Plus } from 'lucide-react';
import type { PortfolioData } from '../App';

interface ProjectEditorProps {
  data: PortfolioData;
  onSave: (newData: PortfolioData) => Promise<boolean>;
}

interface Project {
  id: string;
  title: string;
  description: string[];
  tags: string[];
  sourceUrl: string;
  liveUrl: string;
}

const EMPTY_PROJECT: Omit<Project, 'id'> = {
  title: '',
  description: [''],
  tags: [],
  sourceUrl: '',
  liveUrl: '',
};

export const ProjectEditor: React.FC<ProjectEditorProps> = ({ data, onSave }) => {
  const [projects, setProjects] = useState<Project[]>(data.projects);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Form fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState<string[]>(['']);
  const [tags, setTags] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');

  useEffect(() => {
    setProjects(data.projects);
  }, [data.projects]);

  const openCreate = () => {
    const newProject: Project = {
      id: 'proj-' + Date.now(),
      ...EMPTY_PROJECT,
    };
    setEditingProject(newProject);
    setTitle('');
    setDescription(['']);
    setTags('');
    setSourceUrl('');
    setLiveUrl('');
  };

  const openEdit = (project: Project) => {
    setEditingProject(project);
    setTitle(project.title);
    setDescription(project.description.length > 0 ? project.description : ['']);
    setTags(project.tags.join(', '));
    setSourceUrl(project.sourceUrl);
    setLiveUrl(project.liveUrl);
  };

  const handleCancel = () => {
    setEditingProject(null);
    setSaveStatus('idle');
  };

  // Description bullet handlers
  const handleDescChange = (idx: number, value: string) => {
    setDescription((prev) => prev.map((d, i) => (i === idx ? value : d)));
  };

  const handleAddBullet = () => {
    setDescription((prev) => [...prev, '']);
  };

  const handleRemoveBullet = (idx: number) => {
    if (description.length <= 1) return;
    setDescription((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleDelete = async (projectId: string) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;

    const updated = projects.filter((p) => p.id !== projectId);
    const updatedData: PortfolioData = { ...data, projects: updated };

    setSaving(true);
    const success = await onSave(updatedData);
    setSaving(false);

    if (success) {
      setProjects(updated);
      if (editingProject?.id === projectId) setEditingProject(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;

    const cleanDesc = description.map((d) => d.trim()).filter((d) => d.length > 0);
    const cleanTags = tags.split(',').map((t) => t.trim()).filter((t) => t.length > 0);

    const updatedProject: Project = {
      ...editingProject,
      title: title.trim(),
      description: cleanDesc.length > 0 ? cleanDesc : ['No description provided.'],
      tags: cleanTags,
      sourceUrl: sourceUrl.trim(),
      liveUrl: liveUrl.trim(),
    };

    const isExisting = projects.some((p) => p.id === editingProject.id);
    const updatedProjects = isExisting
      ? projects.map((p) => (p.id === editingProject.id ? updatedProject : p))
      : [...projects, updatedProject];

    const updatedData: PortfolioData = { ...data, projects: updatedProjects };

    setSaving(true);
    setSaveStatus('idle');
    const success = await onSave(updatedData);
    setSaving(false);

    if (success) {
      setProjects(updatedProjects);
      setEditingProject(null);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } else {
      setSaveStatus('error');
    }
  };

  // ─── List View ────────────────────────────────────────────────────────────
  if (!editingProject) {
    return (
      <div className="admin-editor-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3 style={{ fontFamily: 'var(--font-heading)' }}>Projects Management</h3>
          <button onClick={openCreate} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            <PlusCircle size={16} /> Add New Project
          </button>
        </div>

        {saveStatus === 'success' && (
          <span className="status-badge success" style={{ marginBottom: '16px', display: 'inline-block' }}>
            Project saved to portfolio.json!
          </span>
        )}

        {projects.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '40px 0' }}>
            No projects yet. Add your first project!
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {projects.map((project, idx) => (
              <div
                key={project.id}
                style={{
                  backgroundColor: 'var(--bg-darker)',
                  border: '1px solid var(--border-color)',
                  padding: '16px 20px',
                  borderRadius: '8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '16px',
                }}
              >
                <div style={{ flexGrow: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--accent-green)' }}>
                      #{String(idx + 1).padStart(2, '0')}
                    </span>
                    <h4 style={{ fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {project.title}
                    </h4>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {project.tags.slice(0, 5).map((tag, i) => (
                      <span
                        key={i}
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: '0.65rem',
                          color: 'var(--accent-cyan)',
                          background: 'rgba(6,182,212,0.06)',
                          border: '1px solid rgba(6,182,212,0.15)',
                          padding: '2px 7px',
                          borderRadius: '4px',
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                    {project.tags.length > 5 && (
                      <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>+{project.tags.length - 5} more</span>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                  <button onClick={() => openEdit(project)} className="rte-btn" title="Edit Project">
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(project.id)}
                    className="rte-btn"
                    style={{ color: '#ef4444' }}
                    title="Delete Project"
                    disabled={saving}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ─── Edit / Create Form ────────────────────────────────────────────────────
  const isCreating = !projects.some((p) => p.id === editingProject.id);

  return (
    <div className="admin-editor-card">
      <form onSubmit={handleSubmit}>
        <h3 style={{ fontFamily: 'var(--font-heading)', marginBottom: '24px' }}>
          {isCreating ? 'Create New Project' : 'Edit Project'}
        </h3>

        {/* Title */}
        <div className="form-group">
          <label className="form-label">Project Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Enterprise RAG HR Assistant"
            className="form-input"
            required
          />
        </div>

        {/* Description Bullets */}
        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <label className="form-label" style={{ marginBottom: 0 }}>Description Bullets</label>
            <button
              type="button"
              onClick={handleAddBullet}
              className="btn-secondary"
              style={{ padding: '4px 10px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <Plus size={13} /> Add Bullet
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {description.map((bullet, idx) => (
              <div key={idx} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <span style={{ color: 'var(--accent-green)', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', flexShrink: 0 }}>▹</span>
                <input
                  type="text"
                  value={bullet}
                  onChange={(e) => handleDescChange(idx, e.target.value)}
                  placeholder={`Bullet point ${idx + 1}`}
                  className="form-input"
                  style={{ flexGrow: 1 }}
                />
                <button
                  type="button"
                  onClick={() => handleRemoveBullet(idx)}
                  className="rte-btn"
                  style={{ color: '#ef4444', flexShrink: 0 }}
                  disabled={description.length <= 1}
                  title="Remove bullet"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div className="form-group">
          <label className="form-label">Tech Stack Tags (comma separated)</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="FastAPI, React, PostgreSQL, AWS"
            className="form-input"
          />
          {tags.trim().length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
              {tags.split(',').map((t) => t.trim()).filter((t) => t).map((tag, i) => (
                <span
                  key={i}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.72rem',
                    color: 'var(--accent-cyan)',
                    background: 'rgba(6,182,212,0.08)',
                    border: '1px solid rgba(6,182,212,0.2)',
                    padding: '3px 9px',
                    borderRadius: '4px',
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* URLs */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Source Code URL (GitHub)</label>
            <input
              type="url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://github.com/..."
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Live Demo URL</label>
            <input
              type="url"
              value={liveUrl}
              onChange={(e) => setLiveUrl(e.target.value)}
              placeholder="https://..."
              className="form-input"
            />
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '32px' }}>
          <button type="submit" className="btn-primary" disabled={saving}>
            <Save size={16} /> {saving ? 'Saving...' : isCreating ? 'Create Project' : 'Save Changes'}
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
    </div>
  );
};
