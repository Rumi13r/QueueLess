import React, { useState } from 'react';
import { AlertTriangle, X, Eye, EyeOff } from 'lucide-react';

interface Props {
  isOpen:     boolean;
  title:      string;
  message:    string;
  requirePassword?: boolean;
  onConfirm:  (password?: string) => Promise<void> | void;
  onCancel:   () => void;
}

const ConfirmDeleteModal: React.FC<Props> = ({
  isOpen, title, message, requirePassword = false, onConfirm, onCancel,
}) => {
  const [password, setPassword]   = useState('');
  const [showPass, setShowPass]   = useState(false);
  const [loading, setLoading]     = useState(false);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    if (requirePassword && !password) return;
    setLoading(true);
    try {
      await onConfirm(requirePassword ? password : undefined);
    } finally {
      setLoading(false);
      setPassword('');
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1rem',
    }}>
      <div style={{
        background: 'white', borderRadius: 16, padding: '2rem',
        maxWidth: 440, width: '100%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        animation: 'fadeUp 0.2s ease',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
          <div style={{
            width: 48, height: 48, borderRadius: 12,
            background: '#fef2f2', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
          }}>
            <AlertTriangle size={24} style={{ color: '#dc2626' }} />
          </div>
          <button onClick={onCancel} style={{
            background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8',
          }}>
            <X size={20} />
          </button>
        </div>

        <h3 style={{
          fontFamily: 'Playfair Display, serif',
          fontSize: '1.25rem', color: 'var(--navy)', marginBottom: '0.5rem',
        }}>
          {title}
        </h3>
        <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
          {message}
        </p>

        {requirePassword && (
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{
              display: 'block', fontWeight: 500, marginBottom: '0.4rem',
              color: 'var(--navy)', fontSize: '0.875rem',
            }}>
              Въведете паролата си за потвърждение:
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Вашата парола"
                onKeyDown={e => e.key === 'Enter' && handleConfirm()}
                style={{
                  width: '100%', padding: '0.75rem 2.75rem 0.75rem 1rem',
                  border: '2px solid #fca5a5', borderRadius: 8,
                  fontFamily: 'DM Sans, sans-serif', outline: 'none',
                  color: 'var(--navy)', fontSize: '0.95rem',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPass(s => !s)}
                style={{
                  position: 'absolute', right: '0.75rem', top: '50%',
                  transform: 'translateY(-50%)', background: 'none',
                  border: 'none', cursor: 'pointer', color: '#94a3b8',
                }}
              >
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            onClick={handleConfirm}
            disabled={loading || (requirePassword && !password)}
            style={{
              flex: 1, padding: '0.75rem',
              background: loading || (requirePassword && !password) ? '#f87171' : '#dc2626',
              color: 'white', border: 'none', borderRadius: 8,
              cursor: loading || (requirePassword && !password) ? 'not-allowed' : 'pointer',
              fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: '0.9rem',
            }}
          >
            {loading ? 'Изтриване...' : 'Потвърди'}
          </button>
          <button
            onClick={onCancel}
            style={{
              flex: 1, padding: '0.75rem', background: 'transparent',
              color: 'var(--navy)', border: '2px solid #e2e8f0', borderRadius: 8,
              cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontWeight: 500,
            }}
          >
            Отказ
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;
