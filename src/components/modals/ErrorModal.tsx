import React from 'react';
import { XCircle, X } from 'lucide-react';

interface Props {
  isOpen:   boolean;
  title?:   string;
  message:  string;
  onClose:  () => void;
}

const ErrorModal: React.FC<Props> = ({ isOpen, title = 'Грешка', message, onClose }) => {
  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1rem',
    }}>
      <div style={{
        background: 'white', borderRadius: 16, padding: '2rem',
        maxWidth: 400, width: '100%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
        animation: 'fadeUp 0.2s ease',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
          <div style={{
            width: 48, height: 48, borderRadius: 12,
            background: '#fef2f2', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <XCircle size={24} style={{ color: '#dc2626' }} />
          </div>
          <button onClick={onClose} style={{
            background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8',
          }}>
            <X size={20} />
          </button>
        </div>

        <h3 style={{
          fontFamily: 'Playfair Display, serif',
          fontSize: '1.2rem', color: 'var(--navy)', marginBottom: '0.5rem',
        }}>
          {title}
        </h3>
        <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
          {message}
        </p>

        <button
          onClick={onClose}
          style={{
            width: '100%', padding: '0.75rem',
            background: 'var(--navy)', color: 'white',
            border: 'none', borderRadius: 8, cursor: 'pointer',
            fontFamily: 'DM Sans, sans-serif', fontWeight: 600,
          }}
        >
          Разбрах
        </button>
      </div>
    </div>
  );
};

export default ErrorModal;
