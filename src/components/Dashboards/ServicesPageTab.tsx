import React from 'react';
import type { ServiceType } from '../../types/reservation';
import { SERVICE_LABELS, SERVICE_ICONS } from '../../types/reservation';

interface Props {
  onSelectService: (service: ServiceType) => void;
}

const SERVICE_DESCRIPTIONS: Record<ServiceType, string> = {
  library:       'Достъп до книги и тихо учебно пространство',
  sports:        'Тренировки и спортни занимания',
  computer_lab:  'Работа с компютри и интернет',
  meeting_room:  'Срещи, презентации и групова работа',
  music_room:    'Музикални репетиции и практика',
  chemistry_lab: 'Лабораторни упражнения и изследвания',
  art_room:      'Рисуване и творчески проекти',
  auditorium:    'Представления, прояви и лекции',
};

const ServicesPageTab: React.FC<Props> = ({ onSelectService }) => {
  return (
    <div>
      <p style={{ color: '#64748b', marginBottom: '1.25rem', fontSize: '0.9rem' }}>
        Изберете услуга, за да направите резервация
      </p>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
        gap: '0.875rem',
      }}>
        {(Object.entries(SERVICE_LABELS) as [ServiceType, string][]).map(([type, label]) => (
          <button
            key={type}
            onClick={() => onSelectService(type)}
            style={{
              padding: '1.25rem 1rem', borderRadius: 14, cursor: 'pointer',
              border: '2px solid #e2e8f0', background: 'white',
              textAlign: 'left', transition: 'all 0.2s',
              fontFamily: 'DM Sans, sans-serif',
            }}
            onMouseEnter={e => {
              const el = e.currentTarget;
              el.style.borderColor = 'var(--navy)';
              el.style.transform = 'translateY(-2px)';
              el.style.boxShadow = '0 8px 24px rgba(15,31,61,0.12)';
            }}
            onMouseLeave={e => {
              const el = e.currentTarget;
              el.style.borderColor = '#e2e8f0';
              el.style.transform = 'translateY(0)';
              el.style.boxShadow = 'none';
            }}
          >
            <div style={{ fontSize: '2rem', marginBottom: '0.6rem' }}>
              {SERVICE_ICONS[type]}
            </div>
            <p style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: '0.3rem', fontSize: '0.925rem' }}>
              {label}
            </p>
            <p style={{ fontSize: '0.78rem', color: '#94a3b8', lineHeight: 1.4 }}>
              {SERVICE_DESCRIPTIONS[type]}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ServicesPageTab;
