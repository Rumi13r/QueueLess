import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useUser } from '../../hooks/useUser';
import ReservationsPageTab from './ReservationsPageTab';
import ServicesPageTab from './ServicesPageTab';
import ServicesModalAdd from './ServicesModalAdd';
import ConfirmDeleteModal from '../modals/ConfirmDeleteModal';
import type { ServiceType } from '../../types/reservation';
import { Calendar, Grid, User, Lock, Trash2, Save, X, Eye, EyeOff, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';

type Tab = 'services' | 'reservations' | 'profile';

const UserDashboard: React.FC = () => {
  const { userProfile } = useAuth();
  const { updateProfile, changePassword, deleteAccount } = useUser();
  const navigate  = useNavigate();

  const [tab, setTab]           = useState<Tab>('services');
  const [refreshKey, setRefreshKey] = useState(0);

  // Reservation modal
  const [modalOpen, setModalOpen]       = useState(false);
  const [_preselected, setPreselected]  = useState<ServiceType | null>(null);

  // Profile edit
  const [editMode, setEditMode]         = useState(false);
  const [editForm, setEditForm]         = useState({
    displayName: userProfile?.displayName || '',
    phone:       userProfile?.phone       || '',
    grade:       userProfile?.grade       || '',
  });

  // Password
  const [passForm, setPassForm]         = useState({ cur: '', next: '', confirm: '' });
  const [showPass, setShowPass]         = useState({ cur: false, next: false, confirm: false });
  const [passLoading, setPassLoading]   = useState(false);

  // Delete
  const [deleteOpen, setDeleteOpen]     = useState(false);

  const handleServiceSelect = (service: ServiceType) => {
    setPreselected(service);
    setModalOpen(true);
  };

  const handleModalOpen = () => { setPreselected(null); setModalOpen(true); };

  const passReqs = [
    { label: 'Поне 8 символа',    ok: passForm.next.length >= 8 },
    { label: 'Поне 1 главна буква', ok: /[A-Z]/.test(passForm.next) },
    { label: 'Поне 1 цифра',      ok: /[0-9]/.test(passForm.next) },
  ];

  const handleSaveProfile = async () => {
    if (!editForm.displayName.trim()) { toast.error('Името е задължително.'); return; }
    await updateProfile(editForm);
    setEditMode(false);
  };

  const handleChangePass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passForm.cur)   { toast.error('Въведете текущата парола.'); return; }
    if (passReqs.some(r => !r.ok)) { toast.error('Паролата не отговаря на изискванията.'); return; }
    if (passForm.next !== passForm.confirm) { toast.error('Паролите не съвпадат.'); return; }
    setPassLoading(true);
    try {
      await changePassword(passForm.cur, passForm.next);
      setPassForm({ cur: '', next: '', confirm: '' });
    } finally {
      setPassLoading(false);
    }
  };

  const handleDelete = async (password?: string) => {
    if (!password) return;
    await deleteAccount(password);
    authService.logout();
    navigate('/login');
  };

  const inp = (hasErr = false): React.CSSProperties => ({
    width: '100%', padding: '0.7rem 1rem',
    border: `2px solid ${hasErr ? '#dc2626' : '#e2e8f0'}`,
    borderRadius: 8, fontSize: '0.9rem',
    fontFamily: 'DM Sans, sans-serif', outline: 'none', color: 'var(--navy)',
  });

  const navTabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'services',     label: 'Услуги',     icon: Grid     },
    { id: 'reservations', label: 'Резервации', icon: Calendar },
    { id: 'profile',      label: 'Профил',     icon: User     },
  ];

  return (
    <div>
      {/* Tab bar */}
      <div style={{
        display: 'flex', gap: '0.25rem',
        background: 'white', padding: '0.4rem',
        borderRadius: 12, marginBottom: '1.5rem',
        boxShadow: '0 2px 12px rgba(15,31,61,0.06)',
        width: 'fit-content',
      }}>
        {navTabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '0.55rem 1.1rem', borderRadius: 9, border: 'none',
              background: tab === t.id ? 'var(--navy)' : 'transparent',
              color: tab === t.id ? 'white' : '#64748b',
              cursor: 'pointer', fontFamily: 'DM Sans, sans-serif',
              fontSize: '0.875rem', fontWeight: tab === t.id ? 600 : 400,
              transition: 'all 0.2s',
            }}>
            <t.icon size={15} /> {t.label}
          </button>
        ))}
      </div>

      {/* SERVICES TAB */}
      {tab === 'services' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontFamily: 'Playfair Display, serif', color: 'var(--navy)', fontSize: '1.15rem' }}>
              Налични услуги
            </h3>
            <button onClick={handleModalOpen} style={{
              padding: '0.6rem 1.25rem', background: 'var(--gold)', color: 'var(--navy)',
              border: 'none', borderRadius: 8, cursor: 'pointer',
              fontFamily: 'DM Sans, sans-serif', fontWeight: 700, fontSize: '0.875rem',
            }}>
              + Нова резервация
            </button>
          </div>
          <ServicesPageTab onSelectService={handleServiceSelect} />
        </div>
      )}

      {/* RESERVATIONS TAB */}
      {tab === 'reservations' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontFamily: 'Playfair Display, serif', color: 'var(--navy)', fontSize: '1.15rem' }}>
              Моите резервации
            </h3>
            <button onClick={handleModalOpen} style={{
              padding: '0.6rem 1.25rem', background: 'var(--navy)', color: 'white',
              border: 'none', borderRadius: 8, cursor: 'pointer',
              fontFamily: 'DM Sans, sans-serif', fontWeight: 600, fontSize: '0.875rem',
            }}>
              + Нова резервация
            </button>
          </div>
          <ReservationsPageTab isAdmin={false} onRefreshTrigger={refreshKey} />
        </div>
      )}

      {/* PROFILE TAB */}
      {tab === 'profile' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.25rem', maxWidth: 560 }}>
          {/* Info / Edit card */}
          <div style={{ background: 'white', borderRadius: 16, padding: '1.5rem',
            boxShadow: '0 2px 16px rgba(15,31,61,0.07)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontFamily: 'Playfair Display, serif', color: 'var(--navy)' }}>
                Лична информация
              </h3>
              {!editMode && (
                <button onClick={() => {
                  setEditForm({ displayName: userProfile?.displayName || '', phone: userProfile?.phone || '', grade: userProfile?.grade || '' });
                  setEditMode(true);
                }} style={{
                  display: 'flex', alignItems: 'center', gap: 4,
                  background: 'none', border: '1.5px solid var(--navy)',
                  color: 'var(--navy)', borderRadius: 8, padding: '0.4rem 0.875rem',
                  cursor: 'pointer', fontFamily: 'DM Sans, sans-serif',
                  fontSize: '0.85rem', fontWeight: 500,
                }}>
                  ✎ Редактирай
                </button>
              )}
            </div>

            {!editMode ? (
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                {[
                  { label: 'Пълно име',     value: userProfile?.displayName },
                  { label: 'Имейл',         value: userProfile?.email },
                  { label: 'Телефон',       value: userProfile?.phone || '—' },
                  { label: 'Клас/Група',    value: userProfile?.grade || '—' },
                ].map(f => (
                  <div key={f.label} style={{ padding: '0.75rem', background: '#f8fafc', borderRadius: 8 }}>
                    <p style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600,
                      textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.2rem' }}>{f.label}</p>
                    <p style={{ color: 'var(--navy)', fontWeight: 500 }}>{f.value}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '0.875rem' }}>
                {[
                  { id: 'displayName', label: 'Пълно име *', placeholder: 'Иван Иванов' },
                  { id: 'phone',       label: 'Телефон',      placeholder: '+359 88 123 4567' },
                  { id: 'grade',       label: 'Клас/Група',   placeholder: '10А' },
                ].map(f => (
                  <div key={f.id}>
                    <label style={{ display: 'block', fontWeight: 500, marginBottom: '0.35rem',
                      color: 'var(--navy)', fontSize: '0.875rem' }}>{f.label}</label>
                    <input
                      value={(editForm as Record<string,string>)[f.id]}
                      onChange={e => setEditForm(p => ({ ...p, [f.id]: e.target.value }))}
                      placeholder={f.placeholder}
                      style={inp()}
                    />
                  </div>
                ))}
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.25rem' }}>
                  <button onClick={handleSaveProfile}
                    style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '0.7rem 1.25rem',
                      background: 'var(--navy)', color: 'white', border: 'none', borderRadius: 8,
                      cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontWeight: 600 }}>
                    <Save size={15} /> Запази
                  </button>
                  <button onClick={() => setEditMode(false)}
                    style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '0.7rem 1.25rem',
                      background: 'transparent', color: 'var(--navy)', border: '2px solid var(--navy)',
                      borderRadius: 8, cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontWeight: 500 }}>
                    <X size={15} /> Отказ
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Change password card */}
          <div style={{ background: 'white', borderRadius: 16, padding: '1.5rem',
            boxShadow: '0 2px 16px rgba(15,31,61,0.07)' }}>
            <h3 style={{ fontFamily: 'Playfair Display, serif', color: 'var(--navy)', marginBottom: '1.25rem',
              display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.05rem' }}>
              <Lock size={18} style={{ color: 'var(--gold)' }} /> Смяна на парола
            </h3>
            <form onSubmit={handleChangePass} style={{ display: 'grid', gap: '0.875rem' }}>
              {([
                { id: 'cur',     label: 'Текуща парола',   key: 'cur'     as const },
                { id: 'next',    label: 'Нова парола',     key: 'next'    as const },
                { id: 'confirm', label: 'Потвърди паролата', key: 'confirm' as const },
              ] as const).map(f => (
                <div key={f.id}>
                  <label style={{ display: 'block', fontWeight: 500, marginBottom: '0.35rem',
                    color: 'var(--navy)', fontSize: '0.875rem' }}>{f.label}</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showPass[f.key] ? 'text' : 'password'}
                      value={passForm[f.key]}
                      onChange={e => setPassForm(p => ({ ...p, [f.key]: e.target.value }))}
                      placeholder="••••••••"
                      style={{ ...inp(), paddingRight: '2.75rem' }}
                    />
                    <button type="button"
                      onClick={() => setShowPass(p => ({ ...p, [f.key]: !p[f.key] }))}
                      style={{ position: 'absolute', right: '0.75rem', top: '50%',
                        transform: 'translateY(-50%)', background: 'none', border: 'none',
                        cursor: 'pointer', color: '#94a3b8' }}>
                      {showPass[f.key] ? <EyeOff size={17}/> : <Eye size={17}/>}
                    </button>
                  </div>
                  {/* Requirements */}
                  {f.id === 'next' && passForm.next && (
                    <div style={{ marginTop: '0.4rem', background: '#f8fafc', borderRadius: 7, padding: '0.6rem' }}>
                      {passReqs.map(r => (
                        <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 5,
                          fontSize: '0.78rem', marginBottom: '0.15rem' }}>
                          {r.ok
                            ? <Check size={11} style={{ color: '#16a34a' }} />
                            : <X    size={11} style={{ color: '#dc2626' }} />}
                          <span style={{ color: r.ok ? '#16a34a' : '#dc2626' }}>{r.label}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {f.id === 'confirm' && passForm.confirm && passForm.next !== passForm.confirm && (
                    <p style={{ color: '#dc2626', fontSize: '0.8rem', marginTop: '0.25rem' }}>Паролите не съвпадат.</p>
                  )}
                </div>
              ))}
              <button type="submit" disabled={passLoading}
                style={{ padding: '0.75rem', background: passLoading ? '#94a3b8' : 'var(--navy)',
                  color: 'white', border: 'none', borderRadius: 8,
                  cursor: passLoading ? 'not-allowed' : 'pointer',
                  fontFamily: 'DM Sans, sans-serif', fontWeight: 600 }}>
                {passLoading ? 'Смяна...' : 'Смени паролата'}
              </button>
            </form>
          </div>

          {/* Delete account */}
          <div style={{ background: '#fef2f2', borderRadius: 16, padding: '1.5rem',
            border: '1px solid #fecaca' }}>
            <h3 style={{ fontFamily: 'Playfair Display, serif', color: '#dc2626', marginBottom: '0.5rem',
              display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.05rem' }}>
              <Trash2 size={18} /> Изтриване на акаунт
            </h3>
            <p style={{ color: '#b91c1c', fontSize: '0.875rem', marginBottom: '1rem' }}>
              Всички данни ще бъдат изтрити завинаги. Това действие е необратимо.
            </p>
            <button onClick={() => setDeleteOpen(true)}
              style={{ padding: '0.7rem 1.5rem', background: 'transparent', color: '#dc2626',
                border: '2px solid #dc2626', borderRadius: 8, cursor: 'pointer',
                fontFamily: 'DM Sans, sans-serif', fontWeight: 600 }}>
              Изтрий акаунта
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      <ServicesModalAdd
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setPreselected(null); }}
        onSuccess={() => setRefreshKey(k => k + 1)}
      />
      <ConfirmDeleteModal
        isOpen={deleteOpen}
        title="Изтриване на акаунт"
        message="Сигурни ли сте? Всички ваши данни и резервации ще бъдат изтрити завинаги."
        requirePassword
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  );
};

export default UserDashboard;