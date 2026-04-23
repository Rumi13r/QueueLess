import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import toast from 'react-hot-toast';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm]       = useState({ email: '', password: '' });
  const [errors, setErrors]   = useState<Record<string, string>>({});
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.email.trim())       e.email    = 'Имейлът е задължителен.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Невалиден формат на имейл.';
    if (!form.password)           e.password = 'Паролата е задължителна.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await authService.login(form.email, form.password);
      toast.success('Влязохте успешно!');
      navigate('/home');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Грешка при вход.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const inp = (key: 'email' | 'password'): React.CSSProperties => ({
    width: '100%', padding: '0.75rem 1rem',
    border: `2px solid ${errors[key] ? '#dc2626' : '#e2e8f0'}`,
    borderRadius: 8, fontSize: '0.95rem',
    fontFamily: 'DM Sans, sans-serif', outline: 'none', color: 'var(--navy)',
    transition: 'border-color 0.2s',
  });

  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* Email */}
      <div style={{ marginBottom: '1.1rem' }}>
        <label style={{ display: 'block', fontWeight: 500, marginBottom: '0.4rem',
          color: 'var(--navy)', fontSize: '0.9rem' }}>
          Имейл адрес
        </label>
        <input
          type="email"
          value={form.email}
          onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
          placeholder="your@email.com"
          autoComplete="email"
          style={inp('email')}
        />
        {errors.email && <p style={{ color: '#dc2626', fontSize: '0.8rem', marginTop: '0.25rem' }}>{errors.email}</p>}
      </div>

      {/* Password */}
      <div style={{ marginBottom: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
          <label style={{ fontWeight: 500, color: 'var(--navy)', fontSize: '0.9rem' }}>
            Парола
          </label>
          <Link to="/forgot-password"
            style={{ fontSize: '0.82rem', color: 'var(--gold)', textDecoration: 'none', fontWeight: 600 }}>
            Забравена парола?
          </Link>
        </div>
        <div style={{ position: 'relative' }}>
          <input
            type={showPass ? 'text' : 'password'}
            value={form.password}
            onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            placeholder="••••••••"
            autoComplete="current-password"
            style={{ ...inp('password'), paddingRight: '2.75rem' }}
          />
          <button type="button" onClick={() => setShowPass(s => !s)}
            style={{ position: 'absolute', right: '0.75rem', top: '50%',
              transform: 'translateY(-50%)', background: 'none',
              border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
            {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.password && <p style={{ color: '#dc2626', fontSize: '0.8rem', marginTop: '0.25rem' }}>{errors.password}</p>}
      </div>

      <button
        type="submit"
        disabled={loading}
        style={{
          width: '100%', padding: '0.875rem',
          background: loading ? '#94a3b8' : 'var(--navy)',
          color: 'white', border: 'none', borderRadius: 8,
          fontSize: '1rem', fontWeight: 600,
          cursor: loading ? 'not-allowed' : 'pointer',
          fontFamily: 'DM Sans, sans-serif',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
          marginTop: '1rem',
        }}
      >
        {loading ? (
          <>
            <div style={{ width: 18, height: 18, borderRadius: '50%',
              border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white',
              animation: 'spin 0.8s linear infinite' }} />
            Влизане...
          </>
        ) : (
          <><LogIn size={18} /> Вход</>
        )}
      </button>

      <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: '#64748b' }}>
        Нямате акаунт?{' '}
        <Link to="/register" style={{ color: 'var(--navy)', fontWeight: 600, textDecoration: 'none' }}>
          Регистрирайте се
        </Link>
      </p>
    </form>
  );
};

export default Login;
