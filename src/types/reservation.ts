export type ReservationStatus = 'pending' | 'approved' | 'rejected' | 'completed';

export type ServiceType =
  | 'library'
  | 'sports'
  | 'computer_lab'
  | 'meeting_room'
  | 'music_room'
  | 'chemistry_lab'
  | 'art_room'
  | 'auditorium';

export interface Reservation {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  serviceType: ServiceType;
  serviceLabel: string;
  date: string;
  timeSlot: string;
  purpose: string;
  notes?: string;
  status: ReservationStatus;
  createdAt: Date;
  updatedAt: Date;
  employeeNotes?: string;
  handledBy?: string;
}

export interface NewReservationData {
  serviceType: ServiceType;
  date: string;
  timeSlot: string;
  purpose: string;
  notes?: string;
}

export const SERVICE_LABELS: Record<ServiceType, string> = {
  library:       'Библиотека',
  sports:        'Спортна зала',
  computer_lab:  'Компютърна зала',
  meeting_room:  'Заседателна зала',
  music_room:    'Музикална стая',
  chemistry_lab: 'Химическа лаборатория',
  art_room:      'Арт зала',
  auditorium:    'Аудитория',
};

export const SERVICE_ICONS: Record<ServiceType, string> = {
  library:       '📚',
  sports:        '🏃',
  computer_lab:  '💻',
  meeting_room:  '🏛️',
  music_room:    '🎵',
  chemistry_lab: '🧪',
  art_room:      '🎨',
  auditorium:    '🎤',
};

export const TIME_SLOTS = [
  '08:00 - 09:00',
  '09:00 - 10:00',
  '10:00 - 11:00',
  '11:00 - 12:00',
  '12:00 - 13:00',
  '13:00 - 14:00',
  '14:00 - 15:00',
  '15:00 - 16:00',
  '16:00 - 17:00',
];

export const STATUS_LABELS: Record<ReservationStatus, string> = {
  pending:   'Изчаква',
  approved:  'Одобрена',
  rejected:  'Отхвърлена',
  completed: 'Завършена',
};

export const STATUS_COLORS: Record<ReservationStatus, { bg: string; text: string }> = {
  pending:   { bg: '#fef9c3', text: '#713f12' },
  approved:  { bg: '#dcfce7', text: '#166534' },
  rejected:  { bg: '#fee2e2', text: '#991b1b' },
  completed: { bg: '#e0e7ff', text: '#3730a3' },
};