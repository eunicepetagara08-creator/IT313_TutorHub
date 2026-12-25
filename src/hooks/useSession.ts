
import { useQuery } from '@tanstack/react-query';
import { getSessionById } from '@/services/sessionsApi';

export function useSession(sessionId: string) {
  return useQuery({
    queryKey: ['session', sessionId],
    queryFn: () => getSessionById(sessionId),
    enabled: Boolean(sessionId),
    retry: 1,
  });
}
