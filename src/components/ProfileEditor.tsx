import React, { useState } from 'react';
import { Save, Plus, X, User, Share2, Award, Upload } from 'lucide-react';
import type { PortfolioData } from '../App';

interface ProfileEditorProps {
  data: PortfolioData;
  onSave: (newData: PortfolioData) => Promise<boolean>;
}

export const ProfileEditor: React.FC<ProfileEditorProps> = ({ data, onSave }) => {
  const [formData, setFormData] = useState<PortfolioData>(JSON.parse(JSON.stringify(data)));
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileType = file.type;
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    const allowedExtensions = ['pdf', 'doc', 'docx'];

    if (!allowedTypes.includes(fileType) && !allowedExtensions.includes(fileExtension || '')) {
      alert('Please upload a PDF or Word document (.pdf, .doc, .docx).');
      return;
    }

    setUploading(true);
    setUploadStatus('idle');

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const base64 = reader.result as string;
      try {
        const response = await fetch('http://localhost:3001/api/upload-resume', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ fileData: base64, filename: file.name }),
        });

        if (response.ok) {
          const resData = await response.json();
          setFormData((prev) => ({
            ...prev,
            profile: {
              ...prev.profile,
              resumeUrl: resData.url,
            },
          }));
          setUploadStatus('success');
          setTimeout(() => setUploadStatus('idle'), 3000);
        } else {
          setUploadStatus('error');
        }
      } catch (err) {
        console.error('Error uploading resume:', err);
        setUploadStatus('error');
      } finally {
        setUploading(false);
      }
    };
  };
  const [activeTab, setActiveTab] = useState<'info' | 'socials' | 'skills'>('info');
  const [newSkill, setNewSkill] = useState<Record<string, string>>({});
  const [newCategory, setNewCategory] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        [field]: value,
      },
    }));
  };

  const handleSocialChange = (platform: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        socials: {
          ...prev.profile.socials,
          [platform]: value,
        },
      },
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveStatus('idle');
    const success = await onSave(formData);
    setSaving(false);
    if (success) {
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } else {
      setSaveStatus('error');
    }
  };

  // Skill manipulations
  const handleAddSkill = (category: string) => {
    const skillName = newSkill[category]?.trim();
    if (!skillName) return;

    // Check if skill already exists
    if (formData.skills[category].includes(skillName)) return;

    setFormData((prev) => {
      const updated = { ...prev.skills };
      updated[category] = [...updated[category], skillName];
      return { ...prev, skills: updated };
    });

    setNewSkill((prev) => ({ ...prev, [category]: '' }));
  };

  const handleRemoveSkill = (category: string, indexToRemove: number) => {
    setFormData((prev) => {
      const updated = { ...prev.skills };
      updated[category] = updated[category].filter((_, idx) => idx !== indexToRemove);
      return { ...prev, skills: updated };
    });
  };

  const handleAddCategory = () => {
    const cat = newCategory.trim();
    if (!cat || formData.skills[cat]) return;

    setFormData((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        [cat]: [],
      },
    }));
    setNewCategory('');
  };

  const handleRemoveCategory = (cat: string) => {
    if (!window.confirm(`Are you sure you want to delete the category "${cat}"?`)) return;
    setFormData((prev) => {
      const updated = { ...prev.skills };
      delete updated[cat];
      return { ...prev, skills: updated };
    });
  };

  return (
    <div className="admin-editor-card">
      <div style={{ display: 'flex', gap: '12px', borderBottom: '1px solid var(--border-color)', marginBottom: '24px', paddingBottom: '8px' }}>
        <button
          onClick={() => setActiveTab('info')}
          className={`rte-btn ${activeTab === 'info' ? 'active' : ''}`}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', width: 'auto', padding: '0 12px' }}
        >
          <User size={16} /> Bio Info
        </button>
        <button
          onClick={() => setActiveTab('socials')}
          className={`rte-btn ${activeTab === 'socials' ? 'active' : ''}`}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', width: 'auto', padding: '0 12px' }}
        >
          <Share2 size={16} /> Social Links
        </button>
        <button
          onClick={() => setActiveTab('skills')}
          className={`rte-btn ${activeTab === 'skills' ? 'active' : ''}`}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', width: 'auto', padding: '0 12px' }}
        >
          <Award size={16} /> Skills Database
        </button>
      </div>

      <form onSubmit={handleSave}>
        {activeTab === 'info' && (
          <div>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                value={formData.profile.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="form-input"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Professional Title</label>
              <input
                type="text"
                value={formData.profile.title}
                onChange={(e) => handleInputChange('title', e.target.value)}
                className="form-input"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Bio Details</label>
              <textarea
                value={formData.profile.bio}
                onChange={(e) => handleInputChange('bio', e.target.value)}
                className="form-textarea"
                required
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div className="form-group">
                <label className="form-label">Location</label>
                <input
                  type="text"
                  value={formData.profile.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="text"
                  value={formData.profile.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="form-input"
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                value={formData.profile.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="form-input"
                required
              />
            </div>
            <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '16px', alignItems: 'end' }}>
              <div>
                <label className="form-label">Resume URL / Path</label>
                <input
                  type="text"
                  value={formData.profile.resumeUrl}
                  onChange={(e) => handleInputChange('resumeUrl', e.target.value)}
                  className="form-input"
                />
              </div>
              <div style={{ border: '1px dashed var(--border-color)', padding: '12px', borderRadius: '8px', position: 'relative', height: '46px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', margin: 0 }}>
                  <Upload size={14} className="skills-icon" />
                  <span>Upload PDF/Word</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleResumeUpload}
                    style={{ display: 'none' }}
                    disabled={uploading}
                  />
                </label>
                {uploading && <span style={{ fontSize: '0.7rem', color: 'var(--accent-cyan)', position: 'absolute', right: '8px', bottom: '2px' }}>Uploading...</span>}
                {uploadStatus === 'success' && <span style={{ fontSize: '0.7rem', color: 'var(--accent-green)', position: 'absolute', right: '8px', bottom: '2px' }}>Success!</span>}
                {uploadStatus === 'error' && <span style={{ fontSize: '0.7rem', color: '#ef4444', position: 'absolute', right: '8px', bottom: '2px' }}>Failed!</span>}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'socials' && (
          <div>
            {Object.keys(formData.profile.socials).map((platform) => (
              <div className="form-group" key={platform}>
                <label className="form-label" style={{ textTransform: 'capitalize' }}>
                  {platform} URL
                </label>
                <input
                  type="text"
                  value={formData.profile.socials[platform as keyof typeof formData.profile.socials]}
                  onChange={(e) => handleSocialChange(platform, e.target.value)}
                  className="form-input"
                />
              </div>
            ))}
          </div>
        )}

        {activeTab === 'skills' && (
          <div>
            <div className="form-group" style={{ display: 'flex', gap: '12px', alignItems: 'flex-end', marginBottom: '32px' }}>
              <div style={{ flexGrow: 1 }}>
                <label className="form-label">Add New Skill Category</label>
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="e.g. Databases, Tools, DevOps"
                  className="form-input"
                />
              </div>
              <button
                type="button"
                onClick={handleAddCategory}
                className="btn-secondary"
                style={{ padding: '12px 20px', height: '46px' }}
              >
                <Plus size={16} /> Category
              </button>
            </div>

            {Object.entries(formData.skills).map(([category, list]) => (
              <div
                key={category}
                style={{
                  backgroundColor: 'var(--bg-darker)',
                  border: '1px solid var(--border-color)',
                  padding: '20px',
                  borderRadius: '8px',
                  marginBottom: '20px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h4 style={{ color: 'var(--accent-green)', fontFamily: 'var(--font-heading)' }}>{category}</h4>
                  <button
                    type="button"
                    onClick={() => handleRemoveCategory(category)}
                    className="rte-btn"
                    style={{ color: '#ef4444' }}
                    title="Delete Category"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="skills-list" style={{ marginBottom: '16px' }}>
                  {list.map((skill, idx) => (
                    <span
                      key={idx}
                      className="skill-tag"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', paddingRight: '6px' }}
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(category, idx)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--text-muted)',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                        }}
                      >
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    value={newSkill[category] || ''}
                    onChange={(e) => setNewSkill((prev) => ({ ...prev, [category]: e.target.value }))}
                    placeholder="Add skill tag"
                    className="form-input"
                    style={{ height: '36px', padding: '6px 12px', fontSize: '0.85rem' }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill(category);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleAddSkill(category)}
                    className="btn-secondary"
                    style={{ height: '36px', padding: '0 12px', fontSize: '0.85rem' }}
                  >
                    Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '32px' }}>
          <button type="submit" className="btn-primary" disabled={saving}>
            <Save size={16} /> {saving ? 'Saving...' : 'Save Profile Details'}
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
