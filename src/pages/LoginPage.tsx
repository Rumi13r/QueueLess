import React from 'react';
import { BookOpen } from 'lucide-react';
import Login from '../components/Login';

const LoginPage: React.FC = () => (
  <div style={{
    minHeight: '100vh', display: 'flex', background: 'var(--bg)',
  }}>
    {/* Left decorative panel */}
    <div style={{
      display: 'none',
      width: '45%',
      background: 'var(--navy)',
      flexDirection: 'column',
      justifyContent: 'center',
      padding: '4rem',
      position: 'relative',
      overflow: 'hidden',
    }} className="auth-panel">
      {/* Background blobs */}
      <div style={{
        position: 'absolute', inset: 0, opacity: 0.08,
        backgroundImage: `
          radial-gradient(circle at 20% 20%, var(--gold) 0%, transparent 50%),
          radial-gradient(circle at 80% 80%, #e8c97a 0%, transparent 50%)
        `,
      }} />
      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '3rem' }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--gold)',
            display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BookOpen size={24} style={{ color: 'var(--navy)' }} />
          </div>
          <span style={{ color: 'white', fontFamily: 'Playfair Display, serif',
            fontWeight: 700, fontSize: '1.25rem' }}>Училищни Услуги</span>
        </div>

        <h1 style={{ color: 'white', fontFamily: 'Playfair Display, serif',
          fontSize: '2.75rem', lineHeight: 1.15, marginBottom: '1.25rem' }}>
          Система за<br />
          <span style={{ color: 'var(--gold)' }}>Резервации</span>
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '1.05rem', lineHeight: 1.7, maxWidth: 380 }}>
          Управлявайте лесно резервациите на училищни ресурси — библиотека, спортни съоръжения, лаборатории и много повече.
        </p>

        <div style={{ marginTop: '2.5rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          {['Лесна резервация', 'Управление на профил', 'Ролеви достъп', 'Бързо одобрение'].map(f => (
            <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--gold)', flexShrink: 0 }} />
              <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.875rem' }}>{f}</span>
            </div>
          ))}
        </div>
      </div>
    </div>

    {/* Right form panel */}
    <div style={{
      flex: 1, display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: '2rem',
    }}>
      <div style={{ width: '100%', maxWidth: 440 }}>
        {/* Mobile logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10,
          justifyContent: 'center', marginBottom: '2rem' }}
          className="mobile-logo">
          <div style={{ width: 40, height: 40, borderRadius: 11, background: 'var(--navy)',
            display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <BookOpen size={20} style={{ color: 'var(--gold)' }} />
          </div>
          <span style={{ fontFamily: 'Playfair Display, serif', fontWeight: 700,
            fontSize: '1.2rem', color: 'var(--navy)' }}>Училищни Услуги</span>
        </div>

        <div style={{
          background: 'white', borderRadius: 20, padding: '2.5rem',
          boxShadow: '0 4px 40px rgba(15,31,61,0.1)',
          border: '1px solid rgba(15,31,61,0.06)',
        }}>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.75rem',
            color: 'var(--navy)', marginBottom: '0.25rem' }}>
            Влезте в системата
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '1.75rem' }}>
            Въведете данните си, за да продължите
          </p>
          <Login />
        </div>
      </div>
    </div>
  </div>
);

export default LoginPage;