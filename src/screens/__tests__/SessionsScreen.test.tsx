
import React from 'react';

import {
  describe,
  expect,
  test,
  jest,
  beforeEach,
} from '@jest/globals';

import { render } from '@testing-library/react-native';

import SessionsScreen from '../SessionsScreen';

import type { TutorSession } from '../../types/tutoring';

import { useSessions } from '@/hooks/useSessions';
import { useBookings } from '@/hooks/useBookings';

// Mock navigation
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
  }),
}));

// Mock sessions hook
jest.mock('@/hooks/useSessions', () => ({
  useSessions: jest.fn(),
}));

// Mock bookings hook
jest.mock('@/hooks/useBookings', () => ({
  useBookings: jest.fn(),
}));

// Mock filter store
jest.mock('@/store/filterStore', () => ({
  useFilterStore: (selector: (state: any) => any) =>
    selector({
      searchText: '',
      selectedCategory: 'All',
      setSearchText: jest.fn(),
      setSelectedCategory: jest.fn(),
      resetFilters: jest.fn(),
    }),
}));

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

// Convert hooks into Jest mocks
const mockedUseSessions = useSessions as jest.Mock;
const mockedUseBookings = useBookings as jest.Mock;

describe('SessionsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockedUseBookings.mockReturnValue({
      data: [],
      isLoading: false,
    });
  });

  test('displays the loading indicator', async () => {
    mockedUseSessions.mockReturnValue({
      data: [],
      isLoading: true,
      isError: false,
      refetch: jest.fn(),
    });

    const screen = await render(<SessionsScreen />);

    expect(
      screen.getByText('Loading sessions...')
    ).toBeTruthy();
  });

  test('displays an error message when sessions fail to load', async () => {
    mockedUseSessions.mockReturnValue({
      data: [],
      isLoading: false,
      isError: true,
      refetch: jest.fn(),
    });

    const screen = await render(<SessionsScreen />);

    expect(
      screen.getByText('Unable to load sessions')
    ).toBeTruthy();

    expect(
      screen.getByText(
        'Please check your connection and try again.'
      )
    ).toBeTruthy();
  });

  test('displays the sessions screen heading', async () => {
    mockedUseSessions.mockReturnValue({
      data: [mockSession],
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    });

    const screen = await render(<SessionsScreen />);

    expect(
      screen.getByText('Find Your Tutor')
    ).toBeTruthy();
  });

  test('displays an available tutoring session', async () => {
    mockedUseSessions.mockReturnValue({
      data: [mockSession],
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    });

    const screen = await render(<SessionsScreen />);

    expect(
      screen.getByText('Programming Fundamentals')
    ).toBeTruthy();

    expect(
      screen.getByText('Tutor: John Doe')
    ).toBeTruthy();
  });

  test('displays an empty message when there are no sessions', async () => {
    mockedUseSessions.mockReturnValue({
      data: [],
      isLoading: false,
      isError: false,
      refetch: jest.fn(),
    });

    const screen = await render(<SessionsScreen />);

    expect(
      screen.getByText('No sessions found')
    ).toBeTruthy();

    expect(
      screen.getByText('Try another search or category.')
    ).toBeTruthy();
  });
});
