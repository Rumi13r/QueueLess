import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authService } from '../services/authService';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';

const ForgotPassword: React.FC = () => {
  const [email, setEmail]     = useState('');
  const [emailErr, setEmailErr] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) { setEmailErr('Имейлът е задължителен.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setEmailErr('Невалиден формат на имейл.'); return; }
    setEmailErr('');
    setLoading(true);
    try {
      await authService.resetPassword(email);
    } catch {
      // Always show success for security
    } finally {
      setLoading(false);
      setSent(true);
    }
  };

  if (sent) {
    return (
      <div style={{ textAlign: 'center' }}>
        <CheckCircle size={56} style={{ color: '#16a34a', margin: '0 auto 1rem' }} />
        <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.3rem',
          color: 'var(--navy)', marginBottom: '0.75rem' }}>
          Имейлът е изпратен!
        </h3>
        <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '1.25rem' }}>
          Ако акаунт с адрес <strong>{email}</strong> съществува, ще получите инструкции за смяна на паролата.
        </p>
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 10,
          padding: '0.875rem', textAlign: 'left', marginBottom: '1.5rem' }}>
          <p style={{ color: '#166534', fontSize: '0.83rem', fontWeight: 600, marginBottom: '0.35rem' }}>💡 Проверете:</p>
          <ul style={{ color: '#166534', fontSize: '0.83rem', paddingLeft: '1.1rem', lineHeight: 1.8 }}>
            <li>Входяща поща</li>
            <li>Папка „Спам"</li>
            <li>Имейлът може да закъснее до 5 минути</li>
          </ul>
        </div>
        <Link to="/login"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6,
            color: 'var(--navy)', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem' }}>
          <ArrowLeft size={15} /> Обратно към вход
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <div style={{ width: 52, height: 52, borderRadius: 14, background: '#eff6ff',
          display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
          <Mail size={26} style={{ color: 'var(--navy)' }} />
        </div>
        <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.6 }}>
          Въведете имейла си и ще ви изпратим инструкции за смяна на паролата.
        </p>
      </div>

      <div style={{ marginBottom: '1.25rem' }}>
        <label style={{ display: 'block', fontWeight: 500, marginBottom: '0.4rem',
          color: 'var(--navy)', fontSize: '0.9rem' }}>
          Имейл адрес
        </label>
        <input
          type="email"
          value={email}
          onChange={e => { setEmail(e.target.value); setEmailErr(''); }}
          placeholder="your@email.com"
          autoComplete="email"
          style={{
            width: '100%', padding: '0.75rem 1rem',
            border: `2px solid ${emailErr ? '#dc2626' : '#e2e8f0'}`,
            borderRadius: 8, fontSize: '0.95rem',
            fontFamily: 'DM Sans, sans-serif', outline: 'none', color: 'var(--navy)',
          }}
        />
        {emailErr && <p style={{ color: '#dc2626', fontSize: '0.8rem', marginTop: '0.25rem' }}>{emailErr}</p>}
      </div>

      <button type="submit" disabled={loading}
        style={{
          width: '100%', padding: '0.875rem',
          background: loading ? '#94a3b8' : 'var(--navy)',
          color: 'white', border: 'none', borderRadius: 8,
          fontSize: '1rem', fontWeight: 600,
          cursor: loading ? 'not-allowed' : 'pointer',
          fontFamily: 'DM Sans, sans-serif',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          marginBottom: '1.25rem',
        }}>
        {loading ? (
          <>
            <div style={{ width: 18, height: 18, borderRadius: '50%',
              border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white',
              animation: 'spin 0.8s linear infinite' }} />
            Изпращане...
          </>
        ) : 'Изпрати инструкции'}
      </button>

      <Link to="/login"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
          color: 'var(--navy)', textDecoration: 'none', fontWeight: 500, fontSize: '0.9rem' }}>
        <ArrowLeft size={15} /> Обратно към вход
      </Link>
    </form>
  );
};

export default ForgotPassword;
