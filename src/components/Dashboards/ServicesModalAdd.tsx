import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { ServiceType, NewReservationData } from '../../types/reservation';
import { SERVICE_LABELS, SERVICE_ICONS, TIME_SLOTS } from '../../types/reservation';
import { reservationService } from '../../services/reservationService';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';

interface Props {
  isOpen:   boolean;
  onClose:  () => void;
  onSuccess: () => void;
}

const ServicesModalAdd: React.FC<Props> = ({ isOpen, onClose, onSuccess }) => {
  const { userProfile } = useAuth();
  const [step, setStep]           = useState<1 | 2 | 3>(1);
  const [service, setService]     = useState<ServiceType | null>(null);
  const [form, setForm]           = useState({ date: '', timeSlot: '', purpose: '', notes: '' });
  const [errors, setErrors]       = useState<Record<string, string>>({});
  const [loading, setLoading]     = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const reset = () => {
    setStep(1); setService(null);
    setForm({ date: '', timeSlot: '', purpose: '', notes: '' });
    setErrors({});
  };

  const handleClose = () => { reset(); onClose(); };

  const validateStep2 = () => {
    const e: Record<string, string> = {};
    if (!form.date)              e.date      = 'Изберете дата.';
    else if (form.date < today)  e.date      = 'Датата не може да е в миналото.';
    if (!form.timeSlot)          e.timeSlot  = 'Изберете час.';
    if (!form.purpose.trim())    e.purpose   = 'Описанието е задължително.';
    else if (form.purpose.length < 5) e.purpose = 'Описанието е твърде кратко.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!userProfile || !service) return;
    setLoading(true);
    try {
      const data: NewReservationData = {
        serviceType: service,
        date:        form.date,
        timeSlot:    form.timeSlot,
        purpose:     form.purpose.trim(),
        notes:       form.notes.trim(),
      };
      await reservationService.createReservation(
        userProfile.uid,
        userProfile.displayName,
        userProfile.email,
        data,
      );
      toast.success('Резервацията е изпратена успешно!');
      reset();
      onSuccess();
      onClose();
    } catch {
      toast.error('Грешка при запис на резервацията.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const inputStyle = (hasErr: boolean): React.CSSProperties => ({
    width: '100%', padding: '0.7rem 1rem',
    border: `2px solid ${hasErr ? '#dc2626' : '#e2e8f0'}`,
    borderRadius: 8, fontSize: '0.9rem',
    fontFamily: 'DM Sans, sans-serif', outline: 'none', color: 'var(--navy)',
  });

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1rem',
    }}>
      <div style={{
        background: 'white', borderRadius: 20, width: '100%', maxWidth: 580,
        maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
      }}>
        {/* Modal header */}
        <div style={{
          padding: '1.5rem 1.75rem',
          borderBottom: '1px solid #f1f5f9',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          position: 'sticky', top: 0, background: 'white', zIndex: 10,
          borderRadius: '20px 20px 0 0',
        }}>
          <div>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.25rem', color: 'var(--navy)' }}>
              Нова резервация
            </h2>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
              {[1, 2, 3].map(s => (
                <div key={s} style={{
                  width: 28, height: 4, borderRadius: 2,
                  background: step >= s ? 'var(--navy)' : '#e2e8f0',
                  transition: 'background 0.3s',
                }} />
              ))}
            </div>
          </div>
          <button onClick={handleClose} style={{
            background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8',
          }}>
            <X size={22} />
          </button>
        </div>

        <div style={{ padding: '1.75rem' }}>

          {/* STEP 1 */}
          {step === 1 && (
            <div>
              <p style={{ color: '#64748b', marginBottom: '1.25rem', fontSize: '0.9rem' }}>
                Изберете желаната услуга
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
                {(Object.entries(SERVICE_LABELS) as [ServiceType, string][]).map(([type, label]) => (
                  <button
                    key={type}
                    onClick={() => setService(type)}
                    style={{
                      padding: '1rem', borderRadius: 12, cursor: 'pointer',
                      border: `2px solid ${service === type ? 'var(--navy)' : '#e2e8f0'}`,
                      background: service === type ? 'var(--navy)' : 'white',
                      textAlign: 'left', transition: 'all 0.15s', fontFamily: 'DM Sans, sans-serif',
                    }}
                  >
                    <div style={{ fontSize: '1.5rem', marginBottom: '0.35rem' }}>
                      {SERVICE_ICONS[type]}
                    </div>
                    <p style={{
                      fontWeight: 600, fontSize: '0.85rem',
                      color: service === type ? 'white' : 'var(--navy)',
                    }}>{label}</p>
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button
                  onClick={() => {
                    if (!service) { toast.error('Моля, изберете услуга.'); return; }
                    setStep(2);
                  }}
                  style={{
                    padding: '0.75rem 2rem', background: 'var(--navy)', color: 'white',
                    border: 'none', borderRadius: 8, cursor: 'pointer',
                    fontFamily: 'DM Sans, sans-serif', fontWeight: 600,
                  }}
                >
                  Следващо →
                </button>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div>
              <p style={{ color: '#64748b', marginBottom: '1.25rem', fontSize: '0.9rem' }}>
                Услуга: <strong style={{ color: 'var(--navy)' }}>
                  {service && `${SERVICE_ICONS[service]} ${SERVICE_LABELS[service]}`}
                </strong>
              </p>

              {/* Date */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontWeight: 500, marginBottom: '0.4rem', color: 'var(--navy)', fontSize: '0.875rem' }}>
                  Дата *
                </label>
                <input
                  type="date"
                  min={today}
                  value={form.date}
                  onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                  style={inputStyle(!!errors.date)}
                />
                {errors.date && <p style={{ color: '#dc2626', fontSize: '0.8rem', marginTop: '0.25rem' }}>{errors.date}</p>}
              </div>

              {/* Time slots */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontWeight: 500, marginBottom: '0.5rem', color: 'var(--navy)', fontSize: '0.875rem' }}>
                  Час *
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.4rem' }}>
                  {TIME_SLOTS.map((slot: string) => (
                    <button
                      key={slot}
                      onClick={() => setForm(f => ({ ...f, timeSlot: slot }))}
                      style={{
                        padding: '0.5rem 0.25rem', borderRadius: 8, border: 'none',
                        cursor: 'pointer', fontFamily: 'DM Sans, sans-serif',
                        fontSize: '0.78rem', fontWeight: 500,
                        background: form.timeSlot === slot ? 'var(--navy)' : '#f1f5f9',
                        color: form.timeSlot === slot ? 'white' : '#475569',
                        transition: 'all 0.15s',
                      }}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
                {errors.timeSlot && <p style={{ color: '#dc2626', fontSize: '0.8rem', marginTop: '0.35rem' }}>{errors.timeSlot}</p>}
              </div>

              {/* Purpose */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontWeight: 500, marginBottom: '0.4rem', color: 'var(--navy)', fontSize: '0.875rem' }}>
                  Цел на резервацията *
                </label>
                <textarea
                  rows={3}
                  value={form.purpose}
                  onChange={e => setForm(f => ({ ...f, purpose: e.target.value }))}
                  placeholder="Опишете целта..."
                  style={{ ...inputStyle(!!errors.purpose), resize: 'vertical' }}
                />
                {errors.purpose && <p style={{ color: '#dc2626', fontSize: '0.8rem', marginTop: '0.25rem' }}>{errors.purpose}</p>}
              </div>

              {/* Notes */}
              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontWeight: 500, marginBottom: '0.4rem', color: 'var(--navy)', fontSize: '0.875rem' }}>
                  Допълнителни бележки
                </label>
                <textarea
                  rows={2}
                  value={form.notes}
                  onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  placeholder="По избор..."
                  style={{ ...inputStyle(false), resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button onClick={() => setStep(1)} style={{
                  padding: '0.75rem 1.5rem', background: 'transparent', color: 'var(--navy)',
                  border: '2px solid var(--navy)', borderRadius: 8, cursor: 'pointer',
                  fontFamily: 'DM Sans, sans-serif', fontWeight: 500,
                }}>
                  ← Назад
                </button>
                <button onClick={() => { if (validateStep2()) setStep(3); }} style={{
                  padding: '0.75rem 2rem', background: 'var(--navy)', color: 'white',
                  border: 'none', borderRadius: 8, cursor: 'pointer',
                  fontFamily: 'DM Sans, sans-serif', fontWeight: 600,
                }}>
                  Следващо →
                </button>
              </div>
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div>
              <p style={{ color: '#64748b', marginBottom: '1.25rem', fontSize: '0.9rem' }}>
                Проверете данните и потвърдете
              </p>

              <div style={{ background: '#f8fafc', borderRadius: 12, padding: '1.25rem', marginBottom: '1.25rem' }}>
                {[
                  { label: 'Услуга', value: service ? `${SERVICE_ICONS[service]} ${SERVICE_LABELS[service]}` : '—' },
                  { label: 'Дата',   value: form.date ? new Date(form.date + 'T00:00:00').toLocaleDateString('bg-BG', { weekday: 'long', day: 'numeric', month: 'long' }) : '—' },
                  { label: 'Час',    value: form.timeSlot || '—' },
                  { label: 'Цел',    value: form.purpose },
                  { label: 'Бележки', value: form.notes || '—' },
                ].map(item => (
                  <div key={item.label} style={{
                    display: 'flex', gap: '1rem', padding: '0.6rem 0',
                    borderBottom: '1px solid #e2e8f0',
                  }}>
                    <span style={{ minWidth: 90, fontWeight: 600, color: '#64748b', fontSize: '0.85rem' }}>{item.label}</span>
                    <span style={{ color: 'var(--navy)', fontSize: '0.85rem' }}>{item.value}</span>
                  </div>
                ))}
              </div>

              <div style={{
                background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 10,
                padding: '0.875rem', marginBottom: '1.5rem',
              }}>
                <p style={{ color: '#92400e', fontSize: '0.83rem' }}>
                  ℹ️ Резервацията ще бъде изпратена за одобрение от служител.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                <button onClick={() => setStep(2)} style={{
                  padding: '0.75rem 1.5rem', background: 'transparent', color: 'var(--navy)',
                  border: '2px solid var(--navy)', borderRadius: 8, cursor: 'pointer',
                  fontFamily: 'DM Sans, sans-serif', fontWeight: 500,
                }}>
                  ← Назад
                </button>
                <button onClick={handleSubmit} disabled={loading} style={{
                  padding: '0.75rem 2rem',
                  background: loading ? '#94a3b8' : 'var(--navy)', color: 'white',
                  border: 'none', borderRadius: 8,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  fontFamily: 'DM Sans, sans-serif', fontWeight: 600,
                  display: 'flex', alignItems: 'center', gap: 8,
                }}>
                  {loading && <div style={{
                    width: 16, height: 16, borderRadius: '50%',
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderTopColor: 'white', animation: 'spin 0.8s linear infinite',
                  }} />}
                  {loading ? 'Изпращане...' : '✓ Изпрати'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ServicesModalAdd;