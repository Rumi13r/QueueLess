import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';
import { Eye, EyeOff, UserPlus, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';

const passRequirements = (pw: string) => [
  { label: 'Поне 8 символа',     ok: pw.length >= 8 },
  { label: 'Поне 1 главна буква', ok: /[A-Z]/.test(pw) },
  { label: 'Поне 1 цифра',       ok: /[0-9]/.test(pw) },
];

const Register: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ displayName: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors]     = useState<Record<string, string>>({});
  const [showPass, setShowPass] = useState(false);
  const [showConf, setShowConf] = useState(false);
  const [loading, setLoading]   = useState(false);

  const reqs = passRequirements(form.password);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.displayName.trim() || form.displayName.trim().length < 2) e.displayName = 'Въведете пълното си име (мин. 2 символа).';
    if (!form.email.trim())        e.email    = 'Имейлът е задължителен.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Невалиден формат на имейл.';
    if (!form.password)            e.password = 'Паролата е задължителна.';
    else if (reqs.some(r => !r.ok)) e.password = 'Паролата не отговаря на изискванията.';
    if (!form.confirmPassword)     e.confirmPassword = 'Потвърдете паролата.';
    else if (form.password !== form.confirmPassword) e.confirmPassword = 'Паролите не съвпадат.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await authService.register(form.email, form.password, form.displayName.trim());
      toast.success('Регистрацията е успешна! Добре дошли!');
      navigate('/home');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Грешка при регистрация.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const inp = (key: string): React.CSSProperties => ({
    width: '100%', padding: '0.75rem 1rem',
    border: `2px solid ${errors[key] ? '#dc2626' : '#e2e8f0'}`,
    borderRadius: 8, fontSize: '0.95rem',
    fontFamily: 'DM Sans, sans-serif', outline: 'none', color: 'var(--navy)',
  });

  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* Display name */}
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', fontWeight: 500, marginBottom: '0.4rem',
          color: 'var(--navy)', fontSize: '0.9rem' }}>Пълно име</label>
        <input
          value={form.displayName}
          onChange={e => setForm(f => ({ ...f, displayName: e.target.value }))}
          placeholder="Иван Иванов"
          autoComplete="name"
          style={inp('displayName')}
        />
        {errors.displayName && <p style={{ color: '#dc2626', fontSize: '0.8rem', marginTop: '0.25rem' }}>{errors.displayName}</p>}
      </div>

      {/* Email */}
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', fontWeight: 500, marginBottom: '0.4rem',
          color: 'var(--navy)', fontSize: '0.9rem' }}>Имейл адрес</label>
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
      <div style={{ marginBottom: '0.5rem' }}>
        <label style={{ display: 'block', fontWeight: 500, marginBottom: '0.4rem',
          color: 'var(--navy)', fontSize: '0.9rem' }}>Парола</label>
        <div style={{ position: 'relative' }}>
          <input
            type={showPass ? 'text' : 'password'}
            value={form.password}
            onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
            placeholder="••••••••"
            autoComplete="new-password"
            style={{ ...inp('password'), paddingRight: '2.75rem' }}
          />
          <button type="button" onClick={() => setShowPass(s => !s)}
            style={{ position: 'absolute', right: '0.75rem', top: '50%',
              transform: 'translateY(-50%)', background: 'none',
              border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
            {showPass ? <EyeOff size={18}/> : <Eye size={18}/>}
          </button>
        </div>
        {errors.password && <p style={{ color: '#dc2626', fontSize: '0.8rem', marginTop: '0.25rem' }}>{errors.password}</p>}
      </div>

      {/* Requirements */}
      {form.password && (
        <div style={{ background: '#f8fafc', borderRadius: 8, padding: '0.65rem',
          marginBottom: '1rem', marginTop: '0.35rem' }}>
          {passRequirements(form.password).map(r => (
            <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 5,
              fontSize: '0.79rem', marginBottom: '0.15rem' }}>
              {r.ok ? <Check size={11} style={{ color: '#16a34a' }}/> : <X size={11} style={{ color: '#dc2626' }}/>}
              <span style={{ color: r.ok ? '#16a34a' : '#dc2626' }}>{r.label}</span>
            </div>
          ))}
        </div>
      )}

      {/* Confirm password */}
      <div style={{ marginBottom: '1rem' }}>
        <label style={{ display: 'block', fontWeight: 500, marginBottom: '0.4rem',
          color: 'var(--navy)', fontSize: '0.9rem' }}>Потвърди парола</label>
        <div style={{ position: 'relative' }}>
          <input
            type={showConf ? 'text' : 'password'}
            value={form.confirmPassword}
            onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
            placeholder="••••••••"
            autoComplete="new-password"
            style={{ ...inp('confirmPassword'), paddingRight: '2.75rem' }}
          />
          <button type="button" onClick={() => setShowConf(s => !s)}
            style={{ position: 'absolute', right: '0.75rem', top: '50%',
              transform: 'translateY(-50%)', background: 'none',
              border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
            {showConf ? <EyeOff size={18}/> : <Eye size={18}/>}
          </button>
        </div>
        {errors.confirmPassword && <p style={{ color: '#dc2626', fontSize: '0.8rem', marginTop: '0.25rem' }}>{errors.confirmPassword}</p>}
        {form.confirmPassword && !errors.confirmPassword && form.password !== form.confirmPassword && (
          <p style={{ color: '#dc2626', fontSize: '0.8rem', marginTop: '0.25rem' }}>Паролите не съвпадат.</p>
        )}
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
          marginTop: '0.5rem',
        }}>
        {loading ? (
          <>
            <div style={{ width: 18, height: 18, borderRadius: '50%',
              border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white',
              animation: 'spin 0.8s linear infinite' }} />
            Регистрация...
          </>
        ) : (
          <><UserPlus size={18}/> Регистрация</>
        )}
      </button>

      <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem', color: '#64748b' }}>
        Вече имате акаунт?{' '}
        <Link to="/login" style={{ color: 'var(--navy)', fontWeight: 600, textDecoration: 'none' }}>
          Влезте тук
        </Link>
      </p>
    </form>
  );
};

export default Register;