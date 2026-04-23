import React, { useState } from 'react';
import ServicesPageTab from '../components/Dashboards/ServicesPageTab';
import ServicesModalAdd from '../components/Dashboards/ServicesModalAdd';
import type { ServiceType } from '../types/reservation';
import { useNavigate } from 'react-router-dom';

const ServicesPage: React.FC = () => {
  const navigate = useNavigate();
  const [modalOpen, setModalOpen]     = useState(false);
  const [_preselected, setPreselected] = useState<ServiceType | null>(null);

  const handleSelect = (service: ServiceType) => {
    setPreselected(service);
    setModalOpen(true);
  };

  return (
    <div className="page-enter" style={{ maxWidth: 1100, margin: '0 auto', padding: '2rem 1.5rem' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', color: 'var(--navy)' }}>Училищни услуги</h1>
        <div style={{ width: 48, height: 4, background: 'var(--gold)',
          borderRadius: 2, margin: '0.5rem 0 0.75rem' }} />
        <p style={{ color: '#64748b' }}>
          Изберете услуга и направете резервация в удобен за вас час
        </p>
      </div>

      <div style={{
        background: 'white', borderRadius: 16, padding: '1.75rem',
        boxShadow: '0 2px 20px rgba(15,31,61,0.07)',
      }}>
        <ServicesPageTab onSelectService={handleSelect} />
      </div>

      <ServicesModalAdd
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setPreselected(null); }}
        onSuccess={() => navigate('/home')}
      />
    </div>
  );
};

export default ServicesPage;