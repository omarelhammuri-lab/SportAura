import { useAuthStore } from '@/store/authStore';
import { useAuth } from './useAuth';

export function useProfile() {
  const profile = useAuthStore((s) => s.profile);
  const { updateProfile } = useAuth();

  const initials = profile?.full_name
    ? profile.full_name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '?';

  return { profile, initials, updateProfile };
}
