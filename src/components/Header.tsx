import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import { ROLE_LABELS } from '../types/user';
import { BookOpen, LogOut, Menu, X, ChevronDown } from 'lucide-react';
import toast from 'react-hot-toast';

const Header: React.FC = () => {
  const { userProfile } = useAuth();
  const navigate        = useNavigate();
  const [menuOpen, setMenuOpen]     = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await authService.logout();
      toast.success('Излязохте успешно.');
      navigate('/login');
    } catch {
      toast.error('Грешка при излизане.');
    }
  };

  return (
    <header style={{
      background: 'var(--navy)',
      boxShadow: '0 2px 20px rgba(15,31,61,0.15)',
      position: 'sticky', top: 0, zIndex: 100,
    }}>
      <div style={{
        maxWidth: 1280, margin: '0 auto',
        padding: '0 1.5rem',
        display: 'flex', alignItems: 'center',
        height: 64,
      }}>
        {/* Logo */}
        <Link to="/home" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10,
            background: 'var(--gold)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <BookOpen size={20} style={{ color: 'var(--navy)' }} />
          </div>
          <div>
            <p style={{ color: 'white', fontFamily: 'Playfair Display, serif',
              fontWeight: 700, fontSize: '0.95rem', lineHeight: 1.1 }}>Училищни</p>
            <p style={{ color: 'var(--gold)', fontFamily: 'Playfair Display, serif',
              fontWeight: 700, fontSize: '0.95rem', lineHeight: 1.1 }}>Услуги</p>
          </div>
        </Link>

        <div style={{ flex: 1 }} />

        {/* Desktop nav */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <Link to="/home"
            style={{ padding: '0.45rem 0.875rem', color: 'rgba(255,255,255,0.75)',
              textDecoration: 'none', borderRadius: 8, fontSize: '0.875rem', fontWeight: 500,
              transition: 'all 0.15s' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'white')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.75)')}>
            Табло
          </Link>
          <Link to="/services"
            style={{ padding: '0.45rem 0.875rem', color: 'rgba(255,255,255,0.75)',
              textDecoration: 'none', borderRadius: 8, fontSize: '0.875rem', fontWeight: 500,
              transition: 'all 0.15s' }}
            onMouseEnter={e => (e.currentTarget.style.color = 'white')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.75)')}>
            Услуги
          </Link>
        </nav>

        {/* Profile dropdown */}
        <div style={{ position: 'relative', marginLeft: '1rem' }}>
          <button
            onClick={() => setProfileOpen(p => !p)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: 'rgba(255,255,255,0.1)', border: 'none',
              borderRadius: 10, padding: '0.45rem 0.875rem',
              cursor: 'pointer', color: 'white',
              fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem',
              fontWeight: 500, transition: 'background 0.15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
          >
            <div style={{
              width: 28, height: 28, borderRadius: '50%',
              background: 'var(--gold)', color: 'var(--navy)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.8rem', fontWeight: 700, flexShrink: 0,
            }}>
              {userProfile?.displayName?.[0]?.toUpperCase() || '?'}
            </div>
            <span style={{ maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {userProfile?.displayName?.split(' ')[0]}
            </span>
            <ChevronDown size={14} style={{ opacity: 0.7 }} />
          </button>

          {profileOpen && (
            <>
              <div
                style={{ position: 'fixed', inset: 0, zIndex: 99 }}
                onClick={() => setProfileOpen(false)}
              />
              <div style={{
                position: 'absolute', right: 0, top: 'calc(100% + 8px)',
                background: 'white', borderRadius: 12, padding: '0.5rem',
                minWidth: 200, boxShadow: '0 8px 32px rgba(15,31,61,0.15)',
                zIndex: 100, border: '1px solid rgba(15,31,61,0.06)',
              }}>
                <div style={{ padding: '0.75rem 1rem', borderBottom: '1px solid #f1f5f9', marginBottom: '0.25rem' }}>
                  <p style={{ fontWeight: 600, color: 'var(--navy)', fontSize: '0.9rem' }}>
                    {userProfile?.displayName}
                  </p>
                  <p style={{ fontSize: '0.78rem', color: '#94a3b8' }}>{userProfile?.email}</p>
                  <span style={{
                    display: 'inline-flex', marginTop: '0.35rem',
                    padding: '0.15rem 0.5rem', borderRadius: 999, fontSize: '0.72rem', fontWeight: 700,
                    background: userProfile?.role === 'admin' ? '#fef3c7' : userProfile?.role === 'employee' ? '#dbeafe' : '#d1fae5',
                    color:      userProfile?.role === 'admin' ? '#92400e' : userProfile?.role === 'employee' ? '#1e40af' : '#065f46',
                  }}>
                    {ROLE_LABELS[userProfile?.role || 'user']}
                  </span>
                </div>

                <button
                  onClick={handleLogout}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8, width: '100%',
                    padding: '0.65rem 1rem', background: 'none', border: 'none',
                    cursor: 'pointer', color: '#dc2626', borderRadius: 8,
                    fontFamily: 'DM Sans, sans-serif', fontSize: '0.875rem', fontWeight: 500,
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.background = '#fef2f2')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                >
                  <LogOut size={16} /> Изход
                </button>
              </div>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMenuOpen(p => !p)}
          style={{ display: 'none', background: 'none', border: 'none',
            cursor: 'pointer', color: 'white', marginLeft: '0.75rem' }}
          className="mobile-menu-btn"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{
          background: 'var(--navy-light, #1a3060)',
          borderTop: '1px solid rgba(255,255,255,0.1)',
          padding: '1rem 1.5rem',
        }}>
          {[
            { to: '/home',     label: 'Табло'   },
            { to: '/services', label: 'Услуги'  },
          ].map(l => (
            <Link key={l.to} to={l.to}
              onClick={() => setMenuOpen(false)}
              style={{ display: 'block', padding: '0.65rem 0', color: 'rgba(255,255,255,0.8)',
                textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500,
                borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              {l.label}
            </Link>
          ))}
          <button onClick={handleLogout}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '0.65rem 0',
              background: 'none', border: 'none', cursor: 'pointer', color: '#fca5a5',
              fontFamily: 'DM Sans, sans-serif', fontSize: '0.9rem', fontWeight: 500 }}>
            <LogOut size={16} /> Изход
          </button>
        </div>
      )}
    </header>
  );
};

export default Header;