import { useState } from 'react';
import { userService } from '../services/userService';
import { authService } from '../services/authService';
import { useAuth } from './useAuth';
import type { UserProfile, UserRole } from '../types/user';
import toast from 'react-hot-toast';

export const useUser = () => {
  const { userProfile, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);

  const updateProfile = async (data: Partial<Pick<UserProfile, 'displayName' | 'phone' | 'grade'>>) => {
    if (!userProfile) return;
    setLoading(true);
    try {
      await userService.updateUser(userProfile.uid, data);
      await refreshProfile();
      toast.success('Профилът е обновен успешно!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Грешка при обновяване.';
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    setLoading(true);
    try {
      await authService.changePassword(currentPassword, newPassword);
      toast.success('Паролата е сменена успешно!');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Грешка при смяна на парола.';
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const deleteAccount = async (password: string) => {
    if (!userProfile) return;
    setLoading(true);
    try {
      await userService.deleteUser(userProfile.uid);
      await authService.deleteAccount(password);
      toast.success('Акаунтът е изтрит.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Грешка при изтриване.';
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateRole = async (uid: string, role: UserRole) => {
    setLoading(true);
    try {
      await userService.updateRole(uid, role);
      toast.success('Ролята е обновена.');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Грешка при обновяване на роля.';
      toast.error(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { userProfile, loading, updateProfile, changePassword, deleteAccount, updateRole };
};