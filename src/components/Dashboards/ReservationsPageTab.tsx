import React, { useEffect, useState, useCallback } from 'react';
import { reservationService } from '../../services/reservationService';
import type { Reservation, ReservationStatus } from '../../types/reservation';
import { SERVICE_LABELS, STATUS_LABELS, STATUS_COLORS } from '../../types/reservation';
import { useAuth } from '../../hooks/useAuth';
import { Calendar, RefreshCw, Filter } from 'lucide-react';

interface Props {
  isAdmin?: boolean;
  onRefreshTrigger?: number;
}

const ReservationsPageTab: React.FC<Props> = ({ isAdmin = false, onRefreshTrigger }) => {
  const { userProfile } = useAuth();
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading]           = useState(true);
  const [filter, setFilter]             = useState<ReservationStatus | 'all'>('all');
  const [updating, setUpdating]         = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!userProfile) return;
    setLoading(true);
    try {
      const data = isAdmin
        ? await reservationService.getAllReservations()
        : await reservationService.getUserReservations(userProfile.uid);
      setReservations(data);
    } finally {
      setLoading(false);
    }
  }, [userProfile, isAdmin]);

  useEffect(() => { load(); }, [load, onRefreshTrigger]);

  const handleStatus = async (id: string, status: ReservationStatus) => {
    setUpdating(id);
    try {
      let notes: string | undefined;
      if (status === 'rejected') {
        const n = window.prompt('Причина за отхвърляне (по избор):');
        if (n !== null) notes = n;
        else { setUpdating(null); return; }
      }
      await reservationService.updateStatus(id, status, userProfile?.uid, notes);
      setReservations(prev => prev.map(r =>
        r.id === id ? { ...r, status, ...(notes ? { employeeNotes: notes } : {}) } : r,
      ));
    } finally {
      setUpdating(null);
    }
  };

  const filtered = filter === 'all'
    ? reservations
    : reservations.filter(r => r.status === filter);

  const counts = (['pending','approved','rejected','completed'] as ReservationStatus[]).reduce(
    (acc, s) => ({ ...acc, [s]: reservations.filter(r => r.status === s).length }),
    {} as Record<ReservationStatus, number>,
  );

  return (
    <div>
      {/* Filter bar */}
      <div style={{
        display: 'flex', gap: '0.5rem', flexWrap: 'wrap',
        alignItems: 'center', marginBottom: '1.25rem',
      }}>
        <Filter size={15} style={{ color: '#94a3b8' }} />
        {(['all', 'pending', 'approved', 'rejected', 'completed'] as const).map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            style={{
              padding: '0.35rem 0.875rem', borderRadius: 999, border: 'none',
              cursor: 'pointer', fontFamily: 'DM Sans, sans-serif',
              fontSize: '0.82rem', fontWeight: filter === s ? 600 : 400,
              background: filter === s ? 'var(--navy)' : '#f1f5f9',
              color: filter === s ? 'white' : '#64748b', transition: 'all 0.15s',
            }}
          >
            {s === 'all' ? 'Всички' : STATUS_LABELS[s]}
            {s !== 'all' && <span style={{ opacity: 0.7, marginLeft: 4 }}>({counts[s]})</span>}
          </button>
        ))}
        <button
          onClick={load}
          style={{
            marginLeft: 'auto', background: 'none', border: 'none',
            cursor: 'pointer', color: '#94a3b8',
            display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.82rem',
          }}
        >
          <RefreshCw size={14} /> Обнови
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            border: '3px solid var(--navy)', borderTopColor: 'transparent',
            animation: 'spin 0.8s linear infinite',
          }} />
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <Calendar size={40} style={{ color: '#cbd5e1', margin: '0 auto 1rem' }} />
          <p style={{ color: '#94a3b8' }}>Няма резервации</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {filtered.map(r => {
            const sc = STATUS_COLORS[r.status];
            return (
              <div
                key={r.id}
                style={{
                  background: 'white', borderRadius: 12, padding: '1.1rem 1.25rem',
                  border: '1px solid #f1f5f9',
                  boxShadow: '0 1px 6px rgba(15,31,61,0.05)',
                  transition: 'box-shadow 0.15s',
                }}
                onMouseEnter={e => (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 16px rgba(15,31,61,0.1)'}
                onMouseLeave={e => (e.currentTarget as HTMLDivElement).style.boxShadow = '0 1px 6px rgba(15,31,61,0.05)'}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 600, color: 'var(--navy)' }}>
                        {SERVICE_LABELS[r.serviceType] || r.serviceLabel}
                      </span>
                      <span style={{
                        padding: '0.15rem 0.5rem', borderRadius: 999,
                        fontSize: '0.72rem', fontWeight: 700,
                        background: sc.bg, color: sc.text,
                      }}>
                        {STATUS_LABELS[r.status]}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.83rem', color: '#64748b' }}>
                      📅 {r.date} &nbsp;·&nbsp; 🕐 {r.timeSlot}
                    </p>
                    {isAdmin && (
                      <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                        👤 {r.userName} ({r.userEmail})
                      </p>
                    )}
                    {r.purpose && (
                      <p style={{
                        fontSize: '0.83rem', color: '#475569', marginTop: '0.4rem',
                        background: '#f8fafc', padding: '0.35rem 0.6rem', borderRadius: 6,
                        display: 'inline-block',
                      }}>
                        📝 {r.purpose}
                      </p>
                    )}
                    {r.employeeNotes && (
                      <p style={{
                        fontSize: '0.8rem', color: '#1e40af', marginTop: '0.3rem',
                        background: '#eff6ff', padding: '0.35rem 0.6rem', borderRadius: 6,
                        display: 'inline-block',
                      }}>
                        💬 {r.employeeNotes}
                      </p>
                    )}
                  </div>

                  {/* Staff actions */}
                  {isAdmin && (
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', flexShrink: 0 }}>
                      {r.status === 'pending' && (
                        <>
                          <button
                            disabled={updating === r.id}
                            onClick={() => handleStatus(r.id, 'approved')}
                            style={{
                              padding: '0.4rem 0.75rem', background: '#dcfce7', color: '#166534',
                              border: 'none', borderRadius: 7, cursor: 'pointer',
                              fontSize: '0.8rem', fontWeight: 600, fontFamily: 'DM Sans, sans-serif',
                              opacity: updating === r.id ? 0.6 : 1,
                            }}
                          >✓ Одобри</button>
                          <button
                            disabled={updating === r.id}
                            onClick={() => handleStatus(r.id, 'rejected')}
                            style={{
                              padding: '0.4rem 0.75rem', background: '#fee2e2', color: '#991b1b',
                              border: 'none', borderRadius: 7, cursor: 'pointer',
                              fontSize: '0.8rem', fontWeight: 600, fontFamily: 'DM Sans, sans-serif',
                              opacity: updating === r.id ? 0.6 : 1,
                            }}
                          >✗ Отхвърли</button>
                        </>
                      )}
                      {r.status === 'approved' && (
                        <button
                          disabled={updating === r.id}
                          onClick={() => handleStatus(r.id, 'completed')}
                          style={{
                            padding: '0.4rem 0.75rem', background: '#e0e7ff', color: '#3730a3',
                            border: 'none', borderRadius: 7, cursor: 'pointer',
                            fontSize: '0.8rem', fontWeight: 600, fontFamily: 'DM Sans, sans-serif',
                            opacity: updating === r.id ? 0.6 : 1,
                          }}
                        >✓ Завърши</button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ReservationsPageTab;
