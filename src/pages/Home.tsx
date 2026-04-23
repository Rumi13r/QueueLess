import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { reservationService } from '../services/reservationService';
import { ROLE_LABELS } from '../types/user';
import UserDashboard from '../components/Dashboards/UserDashboard';
import AdminDashboard from '../components/Dashboards/AdminDashboard';
import { Calendar, CheckCircle, Clock, XCircle } from 'lucide-react';

const Home: React.FC = () => {
  const { userProfile } = useAuth();
  const isStaff = userProfile?.role === 'admin' || userProfile?.role === 'employee';

  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });

  useEffect(() => {
    if (!userProfile) return;
    const load = async () => {
      const res = isStaff
        ? await reservationService.getAllReservations()
        : await reservationService.getUserReservations(userProfile.uid);
      setStats({
        total:    res.length,
        pending:  res.filter(r => r.status === 'pending').length,
        approved: res.filter(r => r.status === 'approved').length,
        rejected: res.filter(r => r.status === 'rejected').length,
      });
    };
    load();
  }, [userProfile, isStaff]);

  const statCards = [
    { label: isStaff ? 'Всички резервации' : 'Мои резервации', value: stats.total,    icon: Calendar,     color: '#3b82f6', bg: '#eff6ff' },
    { label: 'Изчакващи',                                       value: stats.pending,  icon: Clock,        color: '#f59e0b', bg: '#fffbeb' },
    { label: 'Одобрени',                                        value: stats.approved, icon: CheckCircle,  color: '#10b981', bg: '#ecfdf5' },
    { label: 'Отхвърлени',                                      value: stats.rejected, icon: XCircle,      color: '#ef4444', bg: '#fef2f2' },
  ];

  return (
    <div className="page-enter" style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.5rem' }}>
      {/* Page header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', color: 'var(--navy)' }}>
          Добре дошли, {userProfile?.displayName?.split(' ')[0]}! 👋
        </h1>
        <div style={{ width: 48, height: 4, background: 'var(--gold)',
          borderRadius: 2, margin: '0.5rem 0 0.75rem' }} />
        <p style={{ color: '#64748b' }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center',
            padding: '0.2rem 0.6rem', borderRadius: 999, fontSize: '0.78rem', fontWeight: 700,
            background: userProfile?.role === 'admin' ? '#fef3c7'
              : userProfile?.role === 'employee' ? '#dbeafe' : '#d1fae5',
            color: userProfile?.role === 'admin' ? '#92400e'
              : userProfile?.role === 'employee' ? '#1e40af' : '#065f46',
            marginRight: 8,
          }}>
            {ROLE_LABELS[userProfile?.role || 'user']}
          </span>
          {new Date().toLocaleDateString('bg-BG', {
            weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
          })}
        </p>
      </div>

      {/* Stats */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem',
      }}>
        {statCards.map(s => (
          <div key={s.label} style={{
            background: 'white', borderRadius: 14, padding: '1.25rem',
            boxShadow: '0 2px 12px rgba(15,31,61,0.06)',
            border: '1px solid rgba(15,31,61,0.05)',
            transition: 'transform 0.2s, box-shadow 0.2s',
            cursor: 'default',
          }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
              (e.currentTarget as HTMLDivElement).style.boxShadow = '0 6px 20px rgba(15,31,61,0.1)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
              (e.currentTarget as HTMLDivElement).style.boxShadow = '0 2px 12px rgba(15,31,61,0.06)';
            }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ fontSize: '0.78rem', color: '#94a3b8', marginBottom: '0.4rem',
                  fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {s.label}
                </p>
                <p style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--navy)', lineHeight: 1 }}>
                  {s.value}
                </p>
              </div>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: s.bg,
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <s.icon size={20} style={{ color: s.color }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Dashboard content */}
      <div style={{
        background: 'white', borderRadius: 16, padding: '1.75rem',
        boxShadow: '0 2px 20px rgba(15,31,61,0.07)',
      }}>
        {isStaff ? <AdminDashboard /> : <UserDashboard />}
      </div>
    </div>
  );
};

export default Home;
