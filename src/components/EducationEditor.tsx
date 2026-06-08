import React, { useState, useEffect } from 'react';
import { Save, Trash2, Edit, PlusCircle, X, Plus, GraduationCap } from 'lucide-react';
import type { PortfolioData } from '../App';

interface EducationEditorProps {
  data: PortfolioData;
  onSave: (newData: PortfolioData) => Promise<boolean>;
}

interface Education {
  id: string;
  degree: string;
  institution: string;
  location: string;
  period: string;
  description: string[];
  tags: string[];
}

export const EducationEditor: React.FC<EducationEditorProps> = ({ data, onSave }) => {
  const [educations, setEducations] = useState<Education[]>(data.education ?? []);
  const [editingEdu, setEditingEdu] = useState<Education | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Form state
  const [degree, setDegree] = useState('');
  const [institution, setInstitution] = useState('');
  const [location, setLocation] = useState('');
  const [period, setPeriod] = useState('');
  const [description, setDescription] = useState<string[]>(['']);
  const [tags, setTags] = useState('');

  useEffect(() => {
    setEducations(data.education ?? []);
  }, [data.education]);

  const openCreate = () => {
    const newEdu: Education = {
      id: 'edu-' + Date.now(),
      degree: '',
      institution: '',
      location: '',
      period: '',
      description: [''],
      tags: [],
    };
    setEditingEdu(newEdu);
    setDegree('');
    setInstitution('');
    setLocation('');
    setPeriod('');
    setDescription(['']);
    setTags('');
  };

  const openEdit = (edu: Education) => {
    setEditingEdu(edu);
    setDegree(edu.degree);
    setInstitution(edu.institution);
    setLocation(edu.location);
    setPeriod(edu.period);
    setDescription(edu.description.length > 0 ? edu.description : ['']);
    setTags(edu.tags.join(', '));
  };

  const handleCancel = () => {
    setEditingEdu(null);
    setSaveStatus('idle');
  };

  const handleDescChange = (idx: number, value: string) =>
    setDescription((prev) => prev.map((d, i) => (i === idx ? value : d)));
  const handleAddBullet = () => setDescription((prev) => [...prev, '']);
  const handleRemoveBullet = (idx: number) => {
    if (description.length <= 1) return;
    setDescription((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleDelete = async (eduId: string) => {
    if (!window.confirm('Are you sure you want to delete this education entry?')) return;
    const updated = educations.filter((e) => e.id !== eduId);
    const updatedData: PortfolioData = { ...data, education: updated };
    setSaving(true);
    const success = await onSave(updatedData);
    setSaving(false);
    if (success) {
      setEducations(updated);
      if (editingEdu?.id === eduId) setEditingEdu(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEdu) return;

    const cleanDesc = description.map((d) => d.trim()).filter((d) => d.length > 0);
    const cleanTags = tags.split(',').map((t) => t.trim()).filter((t) => t.length > 0);

    const updatedEdu: Education = {
      ...editingEdu,
      degree: degree.trim(),
      institution: institution.trim(),
      location: location.trim(),
      period: period.trim(),
      description: cleanDesc.length > 0 ? cleanDesc : [''],
      tags: cleanTags,
    };

    const isExisting = educations.some((e) => e.id === editingEdu.id);
    const updatedEducations = isExisting
      ? educations.map((e) => (e.id === editingEdu.id ? updatedEdu : e))
      : [...educations, updatedEdu];

    const updatedData: PortfolioData = { ...data, education: updatedEducations };

    setSaving(true);
    setSaveStatus('idle');
    const success = await onSave(updatedData);
    setSaving(false);

    if (success) {
      setEducations(updatedEducations);
      setEditingEdu(null);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } else {
      setSaveStatus('error');
    }
  };

  // ─── List View ────────────────────────────────────────────────────────────
  if (!editingEdu) {
    return (
      <div className="admin-editor-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h3 style={{ fontFamily: 'var(--font-heading)' }}>Education Management</h3>
          <button onClick={openCreate} className="btn-primary" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
            <PlusCircle size={16} /> Add Education
          </button>
        </div>

        {saveStatus === 'success' && (
          <span className="status-badge success" style={{ marginBottom: '16px', display: 'inline-block' }}>
            Saved to portfolio.json!
          </span>
        )}

        {educations.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: '40px 0' }}>
            No education entries yet. Add your first one!
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {educations.map((edu) => (
              <div
                key={edu.id}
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexGrow: 1, minWidth: 0 }}>
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: 'rgba(6,182,212,0.08)',
                    border: '1px solid rgba(6,182,212,0.2)',
                    flexShrink: 0,
                  }}>
                    <GraduationCap size={16} style={{ color: 'var(--accent-cyan)' }} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <h4 style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {edu.degree || 'Untitled Degree'}
                    </h4>
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--accent-cyan)' }}>
                      {edu.institution}{edu.location && ` • ${edu.location}`}{edu.period && ` • ${edu.period}`}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
                  <button onClick={() => openEdit(edu)} className="rte-btn" title="Edit">
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(edu.id)}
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
  const isCreating = !educations.some((e) => e.id === editingEdu.id);

  return (
    <div className="admin-editor-card">
      <form onSubmit={handleSubmit}>
        <h3 style={{ fontFamily: 'var(--font-heading)', marginBottom: '24px' }}>
          {isCreating ? 'Add Education' : 'Edit Education'}
        </h3>

        {/* Degree */}
        <div className="form-group">
          <label className="form-label">Degree / Qualification *</label>
          <input
            type="text"
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
            placeholder="e.g. Bachelor of Technology (B.Tech)"
            className="form-input"
            required
          />
        </div>

        {/* Institution + Location */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div className="form-group">
            <label className="form-label">Institution / University *</label>
            <input
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="e.g. JNTU University"
              className="form-input"
              required
            />
          </div>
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
        </div>

        {/* Period */}
        <div className="form-group">
          <label className="form-label">Period</label>
          <input
            type="text"
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            placeholder="e.g. July 2017 – May 2021"
            className="form-input"
          />
        </div>

        {/* Description Bullets */}
        <div className="form-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <label className="form-label" style={{ marginBottom: 0 }}>Details / Highlights</label>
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
                <span style={{ color: 'var(--accent-cyan)', fontFamily: 'var(--font-mono)', fontSize: '0.85rem', flexShrink: 0 }}>▹</span>
                <input
                  type="text"
                  value={bullet}
                  onChange={(e) => handleDescChange(idx, e.target.value)}
                  placeholder={`Detail ${idx + 1}`}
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
          <label className="form-label">Relevant Tags (comma separated)</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="Java, SQL, Data Structures, Algorithms"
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
            <Save size={16} /> {saving ? 'Saving...' : isCreating ? 'Add Education' : 'Save Changes'}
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
