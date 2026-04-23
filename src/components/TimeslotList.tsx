import React, { useState, useEffect } from 'react';
import type { Timeslot } from '../types/timeslot'
import timeslotService from '../services/timeslotService';
import './TimeslotList.css';

interface TimeslotListProps {
  serviceId: string;
  onSelectTimeslot?: (timeslot: Timeslot) => void;
  userId?: string;
  selectedTimeslotId?: string;
}

const TimeslotList: React.FC<TimeslotListProps> = ({
  serviceId,
  onSelectTimeslot,

  selectedTimeslotId,
}) => {
  const [timeslots, setTimeslots] = useState<Timeslot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTimeslots = async () => {
      setLoading(true);
      setError(null);
      try {
        const slots = await timeslotService.getAvailableTimeslots(serviceId);
        setTimeslots(slots);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load timeslots';
        setError(message);
        console.error('Error fetching timeslots:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTimeslots();
  }, [serviceId]);

  const getAvailabilityStatus = (timeslot: Timeslot) => {
    const available = timeslot.maxCapacity - timeslot.currentBookings;
    const percentage = (timeslot.currentBookings / timeslot.maxCapacity) * 100;

    return {
      available,
      percentage,
      isFull: available === 0,
      isAlmostFull: available <= 1 && available > 0,
    };
  };

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString('bg-BG', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('bg-BG', {
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return <div className="timeslot-loading">Зареждане на слотавете...</div>;
  }

  if (error) {
    return <div className="timeslot-error">Грешка: {error}</div>;
  }

  if (timeslots.length === 0) {
    return <div className="timeslot-empty">Няма налични слотове</div>;
  }

  return (
    <div className="timeslot-list">
      <h3>Избери времеви слот</h3>
      <ul className="slots-grid">
        {timeslots.map((timeslot) => {
          const status = getAvailabilityStatus(timeslot);
          const isSelected = selectedTimeslotId === timeslot.id;
          const isDisabled = !timeslot.isActive || status.isFull;

          return (
            <li
              key={timeslot.id}
              className={`slot-item ${isSelected ? 'selected' : ''} ${
                status.isFull ? 'full' : ''
              } ${status.isAlmostFull ? 'almost-full' : ''}`}
            >
              <button
                className="slot-button"
                onClick={() => !isDisabled && onSelectTimeslot?.(timeslot)}
                disabled={isDisabled}
                title={
                  isDisabled ? (status.isFull ? 'Слотът е пълен' : 'Неактивен слот') : ''
                }
              >
                <div className="slot-time">
                  <span className="time-range">
                    {formatTime(timeslot.startTime)} - {formatTime(timeslot.endTime)}
                  </span>
                  <span className="slot-date">{formatDate(timeslot.startTime)}</span>
                </div>

                <div className="slot-capacity">
                  <div className="capacity-bar">
                    <div
                      className="capacity-used"
                      style={{ width: `${Math.min(status.percentage, 100)}%` }}
                    />
                  </div>
                  <span className="capacity-text">
                    {status.available} / {timeslot.maxCapacity} места
                  </span>
                </div>

                {status.isFull && <span className="status-badge full">ПЪЛЕН</span>}
                {status.isAlmostFull && !status.isFull && (
                  <span className="status-badge almost-full">ПОСЛЕДНО МЯСТО</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default TimeslotList;
