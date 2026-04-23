export type UserRole = 'user' | 'employee' | 'admin';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  phone?: string;
  grade?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export const ROLE_LABELS: Record<UserRole, string> = {
  user:     'Потребител',
  employee: 'Служител',
  admin:    'Администратор',
};