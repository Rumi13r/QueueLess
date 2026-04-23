import React from 'react';
import { BookOpen } from 'lucide-react';
import ForgotPassword from '../components/ForgotPassword';

const ForgotPasswordPage: React.FC = () => (
  <div style={{
    minHeight: '100vh', display: 'flex', alignItems: 'center',
    justifyContent: 'center', background: 'var(--bg)', padding: '2rem',
  }}>
    <div style={{ width: '100%', maxWidth: 420 }}>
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
        <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.6rem',
          color: 'var(--navy)', marginBottom: '1.5rem', textAlign: 'center' }}>
          Забравена парола
        </h2>
        <ForgotPassword />
      </div>
    </div>
  </div>
);

export default ForgotPasswordPage;
