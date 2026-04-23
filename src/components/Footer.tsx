import React from 'react';
import { BookOpen } from 'lucide-react';

const Footer: React.FC = () => (
  <footer style={{
    background: 'var(--navy)',
    color: 'rgba(255,255,255,0.5)',
    padding: '1.5rem',
    marginTop: 'auto',
    textAlign: 'center',
    fontSize: '0.82rem',
  }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: '0.4rem' }}>
      <BookOpen size={14} style={{ color: 'var(--gold)' }} />
      <span style={{ color: 'rgba(255,255,255,0.75)', fontWeight: 500 }}>Училищни Услуги</span>
    </div>
    <p>© {new Date().getFullYear()} — Система за резервации на училищни ресурси</p>
  </footer>
);

export default Footer;