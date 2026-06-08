import React, { useEffect, useRef, useState } from 'react';
import { X, Download, FileText } from 'lucide-react';
// @ts-ignore
import { renderAsync } from 'docx-preview';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  resumeUrl: string;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ isOpen, onClose, resumeUrl }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isDocx = resumeUrl.endsWith('.docx') || resumeUrl.endsWith('.doc');

  useEffect(() => {
    if (!isOpen) return;

    if (isDocx) {
      const loadDocx = async () => {
        setLoading(true);
        setError('');
        try {
          const response = await fetch(resumeUrl);
          if (!response.ok) {
            throw new Error('Failed to fetch Word document');
          }
          const arrayBuffer = await response.arrayBuffer();
          if (containerRef.current) {
            containerRef.current.innerHTML = '';
            await renderAsync(arrayBuffer, containerRef.current, undefined, {
              className: 'docx-rendered',
              inWrapper: false,
              ignoreWidth: true,
              ignoreHeight: true
            });
          }
        } catch (err) {
          console.error(err);
          setError('Could not render Word document preview. Please download the file to view.');
        } finally {
          setLoading(false);
        }
      };

      // Wait a tiny bit for the container ref to mount in the modal
      setTimeout(loadDocx, 100);
    }
  }, [isOpen, resumeUrl, isDocx]);

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      backgroundColor: 'rgba(0, 0, 0, 0.85)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 2000,
      backdropFilter: 'blur(8px)',
      animation: 'fadeIn 0.2s ease'
    }}>
      <div style={{
        backgroundColor: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-lg)',
        width: '90%',
        maxWidth: '960px',
        height: '90%',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        boxShadow: 'var(--shadow-neon)'
      }}>
        {/* Modal Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px 24px',
          borderBottom: '1px solid var(--border-color)',
          backgroundColor: 'var(--bg-darker)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileText size={18} className="skills-icon" />
            <span style={{ fontWeight: 600, fontFamily: 'var(--font-heading)' }}>Resume Preview</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <a
              href={resumeUrl}
              download={isDocx ? 'Srikanth_Raparthi_Resume.docx' : 'Srikanth_Raparthi_Resume.pdf'}
              className="btn-secondary"
              style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', fontSize: '0.85rem' }}
            >
              <Download size={14} /> Download
            </a>
            <button
              onClick={onClose}
              className="rte-btn"
              style={{ padding: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div style={{
          flexGrow: 1,
          overflowY: 'auto',
          backgroundColor: isDocx ? '#ffffff' : 'var(--bg-main)',
          padding: isDocx ? '30px' : '0',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: loading || error ? 'center' : 'stretch',
          alignItems: loading || error ? 'center' : 'stretch',
          position: 'relative'
        }}>
          {loading && (
            <div style={{ color: 'var(--accent-green)', fontFamily: 'var(--font-mono)', textAlign: 'center' }}>
              Loading preview...
            </div>
          )}

          {error && (
            <div style={{ textAlign: 'center', padding: '24px' }}>
              <p style={{ color: '#ef4444', marginBottom: '16px', fontFamily: 'var(--font-sans)' }}>{error}</p>
              <a href={resumeUrl} download className="btn-primary">
                Download Document
              </a>
            </div>
          )}

          {/* Always keep docx container in DOM so containerRef is available when renderAsync runs */}
          {isDocx ? (
            <div
              ref={containerRef}
              className="docx-container"
              style={{
                color: '#000000',
                margin: '0 auto',
                maxWidth: '800px',
                width: '100%',
                display: loading || error ? 'none' : 'block'
              }}
            />
          ) : (
            !loading && !error && (
              <iframe
                src={resumeUrl}
                style={{ width: '100%', height: '100%', border: 'none' }}
                title="PDF Resume Preview"
              />
            )
          )}
        </div>
      </div>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        /* Word Document Custom Styles */
        .docx-container .docx-rendered {
          background-color: white !important;
          color: black !important;
          box-shadow: none !important;
          padding: 0 !important;
          font-family: Arial, sans-serif !important;
        }
        .docx-container .docx-rendered section {
          background-color: white !important;
          color: black !important;
          padding: 0 !important;
          margin: 0 !important;
        }
        .docx-container .docx-rendered p, .docx-container .docx-rendered span, .docx-container .docx-rendered h1, .docx-container .docx-rendered h2, .docx-container .docx-rendered h3 {
          color: black !important;
        }
      `}} />
    </div>
  );
};
