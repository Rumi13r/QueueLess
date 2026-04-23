import React from 'react';
import { BookOpen } from 'lucide-react';
import Register from '../components/Register';

const RegisterPage: React.FC = () => (
  <div style={{
    minHeight: '100vh', display: 'flex', alignItems: 'center',
    justifyContent: 'center', background: 'var(--bg)', padding: '2rem',
  }}>
    <div style={{ width: '100%', maxWidth: 480 }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10,
        justifyContent: 'center', marginBottom: '2rem' }}>
        <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--navy)',
          display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <BookOpen size={22} style={{ color: 'var(--gold)' }} />
        </div>
        <span style={{ fontFamily: 'Playfair Display, serif', fontWeight: 700,
          fontSize: '1.25rem', color: 'var(--navy)' }}>Училищни Услуги</span>
      </div>

      <div style={{
        background: 'white', borderRadius: 20, padding: '2.5rem',
        boxShadow: '0 4px 40px rgba(15,31,61,0.1)',
        border: '1px solid rgba(15,31,61,0.06)',
      }}>
        <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.75rem',
          color: 'var(--navy)', marginBottom: '0.25rem' }}>
          Създайте акаунт
        </h2>
        <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '1.75rem' }}>
          Попълнете данните си за регистрация
        </p>
        <Register />
      </div>
    </div>
  </div>
);

export default RegisterPage;