
import { describe, expect, test } from '@jest/globals';
import { hasConflict } from '../hasConflict';
import type { TutorSession } from '../../types/tutoring';

const createSession = (
  overrides: Partial<TutorSession> = {}
): TutorSession => ({
  id: 'session-1',
  subject: 'Programming',
  tutor: 'John',
  category: 'Programming',
  description: 'Programming tutoring session',
  day: 'Mon',
  start_time: '09:00',
  end_time: '10:00',
  room: 'Room 101',
  lat: 8.5,
  lng: 124.5,
  seats: 5,
  color: '#C83255',
  ...overrides,
});

describe('hasConflict', () => {
  test('detects overlapping sessions', () => {
    const candidate = createSession({
      start_time: '09:30',
      end_time: '10:30',
    });

    const booked = createSession({
      id: 'session-2',
      start_time: '09:00',
      end_time: '10:00',
    });

    expect(hasConflict(candidate, [booked])).toEqual(booked);
  });

  test('returns null when sessions are on different days', () => {
    const candidate = createSession({ day: 'Tue' });
    const booked = createSession({ day: 'Mon' });

    expect(hasConflict(candidate, [booked])).toBeNull();
  });

  test('returns null when sessions do not overlap', () => {
    const candidate = createSession({
      start_time: '10:00',
      end_time: '11:00',
    });

    const booked = createSession({
      start_time: '09:00',
      end_time: '10:00',
    });

    expect(hasConflict(candidate, [booked])).toBeNull();
  });

  test('detects a session inside another session', () => {
    const candidate = createSession({
      start_time: '09:15',
      end_time: '09:45',
    });

    const booked = createSession({
      start_time: '09:00',
      end_time: '10:00',
    });

    expect(hasConflict(candidate, [booked])).toEqual(booked);
  });

  test('returns null when there are no booked sessions', () => {
    const candidate = createSession();

    expect(hasConflict(candidate, [])).toBeNull();
  });
});
