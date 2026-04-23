import React, { useEffect, useState } from 'react';
import { useUser } from '../../hooks/useUser';
import { useAuth } from '../../hooks/useAuth';
import { userService } from '../../services/userService';
import { reservationService } from '../../services/reservationService';
import ReservationsPageTab from './ReservationsPageTab';
import ConfirmDeleteModal from '../modals/ConfirmDeleteModal';
import type { UserProfile, UserRole } from '../../types/user';
import { ROLE_LABELS } from '../../types/user';
import { Users, Calendar, Shield, Search, Trash2, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

type Tab = 'reservations' | 'users';

const AdminDashboard: React.FC = () => {
  const { userProfile: me } = useAuth();
  const { updateRole }      = useUser();

  const [tab, setTab]           = useState<Tab>('reservations');
  const [users, setUsers]       = useState<UserProfile[]>([]);
  const [usersLoading, setUL]   = useState(false);
  const [search, setSearch]     = useState('');
  const [roleFilter, setRFil]   = useState<UserRole | 'all'>('all');
  const [_refreshKey, _setRefKey] = useState(0);
  const [totalRes, setTotalRes] = useState(0);

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState<UserProfile | null>(null);

  const loadUsers = async () => {
    setUL(true);
    try {
      const all = await userService.getAllUsers();
      setUsers(all);
    } finally { setUL(false); }
  };

  const loadStats = async () => {
    const all = await reservationService.getAllReservations();
    setTotalRes(all.length);
  };

  useEffect(() => {
    if (tab === 'users') loadUsers();
  }, [tab]);

  useEffect(() => { loadStats(); }, []);

  const handleRoleChange = async (uid: string, role: UserRole) => {
    if (uid === me?.uid) { toast.error('Не можете да промените собствената си роля.'); return; }
    try {
      await updateRole(uid, role);
      setUsers(prev => prev.map(u => u.uid === uid ? { ...u, role } : u));
    } catch { /* handled in hook */ }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await userService.deleteUser(deleteTarget.uid);
    setUsers(prev => prev.filter(u => u.uid !== deleteTarget.uid));
    toast.success('Потребителят е изтрит.');
    setDeleteTarget(null);
  };

  const filteredUsers = users.filter(u => {
    const matchS = u.displayName.toLowerCase().includes(search.toLowerCase())
      || u.email.toLowerCase().includes(search.toLowerCase());
    const matchR = roleFilter === 'all' || u.role === roleFilter;
    return matchS && matchR;
  });

  const roleStyle = (role: UserRole): React.CSSProperties => {
    const m: Record<UserRole, { background: string; color: string }> = {
      admin:    { background: '#fef3c7', color: '#92400e' },
      employee: { background: '#dbeafe', color: '#1e40af' },
      user:     { background: '#d1fae5', color: '#065f46' },
    };
    return m[role];
  };

  const statCards = [
    { label: 'Всички потребители', value: users.length,  icon: Users,    color: '#3b82f6', bg: '#eff6ff' },
    { label: 'Всички резервации',  value: totalRes,       icon: Calendar, color: '#10b981', bg: '#ecfdf5' },
    { label: 'Служители',          value: users.filter(u=>u.role==='employee').length, icon: Shield, color: '#f59e0b', bg: '#fffbeb' },
  ];

  return (
    <div>
      {/* Tab bar */}
      <div style={{
        display: 'flex', gap: '0.25rem', background: 'white',
        padding: '0.4rem', borderRadius: 12, marginBottom: '1.5rem',
        boxShadow: '0 2px 12px rgba(15,31,61,0.06)', width: 'fit-content',
      }}>
        {([
          { id: 'reservations' as const, label: 'Резервации', icon: Calendar },
          { id: 'users'        as const, label: 'Потребители', icon: Users    },
        ]).map(t => (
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

      {/* RESERVATIONS TAB */}
      {tab === 'reservations' && (
        <div>
          {/* Stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            {statCards.map(s => (
              <div key={s.label} style={{
                background: 'white', borderRadius: 12, padding: '1rem',
                boxShadow: '0 2px 12px rgba(15,31,61,0.06)',
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <p style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--navy)', lineHeight: 1 }}>{s.value}</p>
                    <p style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.25rem' }}>{s.label}</p>
                  </div>
                  <div style={{ width: 36, height: 36, borderRadius: 9, background: s.bg,
                    display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <s.icon size={18} style={{ color: s.color }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <ReservationsPageTab isAdmin={true} onRefreshTrigger={_refreshKey} />
        </div>
      )}

      {/* USERS TAB */}
      {tab === 'users' && (
        <div>
          {/* Filters */}
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap',
            alignItems: 'center', marginBottom: '1.25rem' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
              <Search size={15} style={{ position: 'absolute', left: '0.75rem',
                top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Търсене..."
                style={{ width: '100%', padding: '0.6rem 0.75rem 0.6rem 2.25rem',
                  border: '2px solid #e2e8f0', borderRadius: 8, fontFamily: 'DM Sans, sans-serif',
                  fontSize: '0.875rem', outline: 'none', color: 'var(--navy)' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              {(['all','user','employee','admin'] as const).map(r => (
                <button key={r} onClick={() => setRFil(r)}
                  style={{ padding: '0.4rem 0.75rem', borderRadius: 999, border: 'none',
                    cursor: 'pointer', fontFamily: 'DM Sans, sans-serif', fontSize: '0.82rem',
                    fontWeight: roleFilter === r ? 600 : 400,
                    background: roleFilter === r ? 'var(--navy)' : '#f1f5f9',
                    color: roleFilter === r ? 'white' : '#64748b' }}>
                  {r === 'all' ? 'Всички' : ROLE_LABELS[r]}
                </button>
              ))}
            </div>
            <button onClick={loadUsers}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8',
                display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.82rem' }}>
              <RefreshCw size={14} /> Обнови
            </button>
          </div>

          {/* Table */}
          <div style={{ background: 'white', borderRadius: 14, overflow: 'hidden',
            boxShadow: '0 2px 20px rgba(15,31,61,0.07)' }}>
            {usersLoading ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%',
                  border: '3px solid var(--navy)', borderTopColor: 'transparent',
                  animation: 'spin 0.8s linear infinite' }} />
              </div>
            ) : filteredUsers.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem' }}>
                <Users size={36} style={{ color: '#cbd5e1', margin: '0 auto 1rem' }} />
                <p style={{ color: '#94a3b8' }}>Няма намерени потребители.</p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #f1f5f9', background: '#fafafa' }}>
                      {['Потребител','Имейл','Клас','Роля','Регистриран',''].map(h => (
                        <th key={h} style={{ textAlign: 'left', padding: '0.875rem 1rem',
                          fontSize: '0.75rem', fontWeight: 600, color: '#94a3b8',
                          textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map(u => (
                      <tr key={u.uid}
                        style={{ borderBottom: '1px solid #f8fafc', transition: 'background 0.1s' }}
                        onMouseEnter={e => (e.currentTarget as HTMLTableRowElement).style.background = '#f8f9ff'}
                        onMouseLeave={e => (e.currentTarget as HTMLTableRowElement).style.background = 'white'}>
                        <td style={{ padding: '0.875rem 1rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ width: 32, height: 32, borderRadius: '50%',
                              background: 'var(--navy)', color: 'var(--gold)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: '0.8rem', fontWeight: 700, flexShrink: 0 }}>
                              {u.displayName?.[0]?.toUpperCase() || '?'}
                            </div>
                            <span style={{ fontWeight: 500, color: 'var(--navy)', fontSize: '0.875rem' }}>
                              {u.displayName}
                              {u.uid === me?.uid && <span style={{ fontSize: '0.7rem', color: 'var(--gold)', marginLeft: 5, fontWeight: 700 }}>(Вие)</span>}
                            </span>
                          </div>
                        </td>
                        <td style={{ padding: '0.875rem 1rem', fontSize: '0.85rem', color: '#64748b' }}>
                          {u.email}
                        </td>
                        <td style={{ padding: '0.875rem 1rem', fontSize: '0.85rem', color: '#64748b' }}>
                          {u.grade || '—'}
                        </td>
                        <td style={{ padding: '0.875rem 1rem' }}>
                          {me?.role === 'admin' ? (
                            <select
                              value={u.role}
                              onChange={e => handleRoleChange(u.uid, e.target.value as UserRole)}
                              disabled={u.uid === me.uid}
                              style={{
                                padding: '0.3rem 0.5rem', borderRadius: 7,
                                border: '2px solid #e2e8f0', fontFamily: 'DM Sans, sans-serif',
                                fontSize: '0.82rem', cursor: u.uid === me.uid ? 'not-allowed' : 'pointer',
                                fontWeight: 600, outline: 'none', ...roleStyle(u.role),
                              }}>
                              <option value="user">Потребител</option>
                              <option value="employee">Служител</option>
                              <option value="admin">Администратор</option>
                            </select>
                          ) : (
                            <span style={{ padding: '0.2rem 0.6rem', borderRadius: 999, fontSize: '0.75rem',
                              fontWeight: 600, ...roleStyle(u.role) }}>
                              {ROLE_LABELS[u.role]}
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '0.875rem 1rem', fontSize: '0.8rem', color: '#94a3b8' }}>
                          {new Date(u.createdAt).toLocaleDateString('bg-BG')}
                        </td>
                        <td style={{ padding: '0.875rem 1rem' }}>
                          {me?.role === 'admin' && u.uid !== me.uid && (
                            <button
                              onClick={() => setDeleteTarget(u)}
                              style={{ background: '#fee2e2', color: '#dc2626', border: 'none',
                                borderRadius: 7, padding: '0.35rem 0.6rem', cursor: 'pointer',
                                display: 'flex', alignItems: 'center', gap: 4,
                                fontSize: '0.8rem', fontWeight: 500, fontFamily: 'DM Sans, sans-serif' }}>
                              <Trash2 size={13} /> Изтрий
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete user modal */}
      <ConfirmDeleteModal
        isOpen={!!deleteTarget}
        title="Изтриване на потребител"
        message={`Сигурни ли сте, че искате да изтриете потребителя "${deleteTarget?.displayName}"? Данните в Firestore ще бъдат премахнати.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default AdminDashboard;
