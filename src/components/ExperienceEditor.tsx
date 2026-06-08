import React, { useState, useEffect } from 'react';
import { Save, Trash2, Edit, PlusCircle, X, Plus, Briefcase } from 'lucide-react';
import type { PortfolioData } from '../App';

interface ExperienceEditorProps {
  data: PortfolioData;
  onSave: (newData: PortfolioData) => Promise<boolean>;
}

interface Experience {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  description: string[];
  tags: string[];
}

export const ExperienceEditor: React.FC<ExperienceEditorProps> = ({ data, onSave }) => {
  const [experiences, setExperiences] = useState<Experience[]>(data.experiences);
  const [editingExp, setEditingExp] = useState<Experience | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Form fields
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [period, setPeriod] = useState('');
  const [description, setDescription] = useState<string[]>(['']);
  const [tags, setTags] = useState('');

  useEffect(() => {
    setExperiences(data.experiences);
  }, [data.experiences]);

  const openCreate = () => {
    const newExp: Experience = {
      id: 'exp-' + Date.now(),
      role: '',
      company: '',
      location: '',
      period: '',
      description: [''],
      tags: [],
    };
    setEditingExp(newExp);
    setRole('');
    setCompany('');
    setLocation('');
    setPeriod('');
    setDescription(['']);
    setTags('');
  };

  const openEdit = (exp: Experience) => {
    setEditingExp(exp);
    setRole(exp.role);
    setCompany(exp.company);
    setLocation(exp.location);
    setPeriod(exp.period);
    setDescription(exp.description.length > 0 ? exp.description : ['']);
    setTags(exp.tags.join(', '));
  };

  const handleCancel = () => {
    setEditingExp(null);
    setSaveStatus('idle');
  };

  // Description bullet handlers
  const handleDescChange = (idx: number, value: string) =>
    setDescription((prev) => prev.map((d, i) => (i === idx ? value : d)));

  const handleAddBullet = () => setDescription((prev) => [...prev, '']);

  const handleRemoveBullet = (idx: number) => {
    if (description.length <= 1) return;
    setDescription((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleDelete = async (expId: string) => {
    if (!window.confirm('Are you sure you want to delete this experience?')) return;
    const updated = experiences.filter((e) => e.id !== expId);
    const updatedData: PortfolioData = { ...data, experiences: updated };
    setSaving(true);
    const success = await onSave(updatedData);
    setSaving(false);
    if (success) {
      setExperiences(updated);
      if (editingExp?.id === expId) setEditingExp(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingExp) return;

    const cleanDesc = description.map((d) => d.trim()).filter((d) => d.length > 0);
    const cleanTags = tags.split(',').map((t) => t.trim()).filter((t) => t.length > 0);

    const updatedExp: Experience = {
      ...editingExp,
      role: role.trim(),
      company: company.trim(),
      location: location.trim(),
      period: period.trim(),
      description: cleanDesc.length > 0 ? cleanDesc : ['No description provided.'],
      tags: cleanTags,
    };

    const isExisting = experiences.some((e) => e.id === editingExp.id);
    const updatedExperiences = isExisting
      ? experiences.map((e) => (e.id === editingExp.id ? updatedExp : e))
      : [...experiences, updatedExp];

    const updatedData: PortfolioData = { ...data, experiences: updatedExperiences };

    setSaving(true);
    setSaveStatus('idle');
    const success = await onSave(updatedData);
    setSaving(false);

    if (success) {
      setExperiences(updatedExperiences);
      setEditingExp(null);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } else {
      setSaveStatus('error');
    }
  };

  // ─── List View ────────────────────────────────────────────────────────────
  if (!editingExp) {
    return (
      <div className="admin-editor-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3 style={{ fontFamily: 'var(--font-heading)' }}>Experience Management</h3>
          <button onClick={openCreate} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            <PlusCircle size={16} /> Add Experience
          </button>
        </div>

        {saveStatus === 'success' && (
          <span className="status-badge success" style={{ marginBottom: '16px', display: 'inline-block' }}>
            Experience saved to portfolio.json!
          </span>
        )}

        {experiences.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '40px 0' }}>
            No experiences yet. Add your first one!
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {experiences.map((exp) => (
              <div
                key={exp.id}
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexGrow: 1, minWidth: 0 }}>
                  {/* Index badge */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: 'rgba(16,185,129,0.08)',
                    border: '1px solid var(--border-glow)',
                    flexShrink: 0,
                  }}>
                    <Briefcase size={16} style={{ color: 'var(--accent-green)' }} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <h4 style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {exp.role}
                    </h4>
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--accent-green)' }}>
                      {exp.company} {exp.location && `• ${exp.location}`} {exp.period && `• ${exp.period}`}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                  <button onClick={() => openEdit(exp)} className="rte-btn" title="Edit">
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(exp.id)}
                    className="rte-btn"
                    style={{ color: '#ef4444' }}
                    title="Delete"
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

  // ─── Create / Edit Form ───────────────────────────────────────────────────
  const isCreating = !experiences.some((e) => e.id === editingExp.id);

  return (
    <div className="admin-editor-card">
      <form onSubmit={handleSubmit}>
        <h3 style={{ fontFamily: 'var(--font-heading)', marginBottom: '24px' }}>
          {isCreating ? 'Add New Experience' : 'Edit Experience'}
        </h3>

        {/* Role + Company */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Job Title / Role *</label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Senior Software Engineer"
              className="form-input"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Company *</label>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="e.g. Tata Consultancy Services"
              className="form-input"
              required
            />
          </div>
        </div>

        {/* Location + Period */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Hyderabad, India"
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Period</label>
            <input
              type="text"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              placeholder="e.g. Jan 2022 – Dec 2024"
              className="form-input"
            />
          </div>
        </div>

        {/* Description Bullets */}
        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <label className="form-label" style={{ marginBottom: 0 }}>Responsibilities / Highlights</label>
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
                  placeholder={`Responsibility ${idx + 1}`}
                  className="form-input"
                  style={{ flexGrow: 1 }}
                />
                <button
                  type="button"
                  onClick={() => handleRemoveBullet(idx)}
                  className="rte-btn"
                  style={{ color: '#ef4444', flexShrink: 0 }}
                  disabled={description.length <= 1}
                  title="Remove"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div className="form-group">
          <label className="form-label">Tech Tags (comma separated)</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="Python, FastAPI, AWS, PostgreSQL"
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

        {/* Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '32px' }}>
          <button type="submit" className="btn-primary" disabled={saving}>
            <Save size={16} /> {saving ? 'Saving...' : isCreating ? 'Add Experience' : 'Save Changes'}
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
