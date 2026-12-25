
import { supabase } from '@/services/supabase';
import type { TutorSession } from '@/types/tutoring';

export async function getSessions(): Promise<TutorSession[]> {
  const { data, error } = await supabase
    .from('tutoring_sessions')
    .select('*');

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as TutorSession[];
}

export async function getSessionById(
  sessionId: string
): Promise<TutorSession | null> {
  const { data, error } = await supabase
    .from('tutoring_sessions')
    .select('*')
    .eq('id', sessionId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data as TutorSession | null;
}
