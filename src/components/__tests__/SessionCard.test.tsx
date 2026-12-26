
import React from 'react';

import {
  describe,
  expect,
  test,
  jest,
} from '@jest/globals';

import {
  render,
  fireEvent,
} from '@testing-library/react-native';

import SessionCard from '../SessionCard';
import type { TutorSession } from '../../types/tutoring';

const mockSession: TutorSession = {
  id: 'session-1',
  subject: 'Programming Fundamentals',
  tutor: 'John Doe',
  category: 'Programming',
  description: 'Learn the basics of programming.',
  day: 'Mon',
  start_time: '09:00',
  end_time: '10:00',
  room: 'Computer Lab 1',
  lat: 8.5,
  lng: 124.5,
  seats: 5,
  color: '#C83255',
};

describe('SessionCard Component', () => {
  test('renders the session subject', async () => {
    const { getByText } = await render(
      <SessionCard session={mockSession} onPress={() => {}} />
    );

    expect(getByText('Programming Fundamentals')).toBeTruthy();
  });

  test('renders the tutor name', async () => {
    const { getByText } = await render(
      <SessionCard session={mockSession} onPress={() => {}} />
    );

    expect(getByText('Tutor: John Doe')).toBeTruthy();
  });

  test('renders the session room', async () => {
    const { getByText } = await render(
      <SessionCard session={mockSession} onPress={() => {}} />
    );

    expect(getByText('Computer Lab 1')).toBeTruthy();
  });

  test('renders the available seats', async () => {
    const { getByText } = await render(
      <SessionCard session={mockSession} onPress={() => {}} />
    );

    expect(getByText('5 seats left')).toBeTruthy();
  });

  test('calls onPress when the card is tapped', async () => {
    const mockOnPress = jest.fn<() => void>();

    const { getByText } = await render(
      <SessionCard session={mockSession} onPress={mockOnPress} />
    );

    await fireEvent.press(
      getByText('Programming Fundamentals')
    );

    expect(mockOnPress).toHaveBeenCalledTimes(1);
  });
});
