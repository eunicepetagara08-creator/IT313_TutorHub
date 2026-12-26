
import type { TutorSession } from '@/types/tutoring';

/**
 * Finds the first tutoring session that overlaps
 * with the candidate session.
 *
 * Returns the conflicting session or null.
 */
export function hasConflict(
  candidate: TutorSession,
  bookedSessions: TutorSession[]
): TutorSession | null {
  for (const booked of bookedSessions) {
    // Different days cannot conflict.
    if (candidate.day !== booked.day) {
      continue;
    }

    // Check whether the time ranges overlap.
    const startsBeforeOtherEnds =
      candidate.start_time < booked.end_time;

    const endsAfterOtherStarts =
      candidate.end_time > booked.start_time;

    if (startsBeforeOtherEnds && endsAfterOtherStarts) {
      return booked;
    }
  }

  return null;
}
