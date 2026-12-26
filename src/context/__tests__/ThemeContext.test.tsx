import React from 'react';

import {
  beforeEach,
  describe,
  expect,
  test,
} from '@jest/globals';

import {
  fireEvent,
  render,
  waitFor,
} from '@testing-library/react-native';

import {
  Pressable,
  Text,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import {
  ThemeProvider,
  useAppTheme,
} from '../ThemeContext';

function ThemeHarness() {
  const { theme, toggleTheme } = useAppTheme();

  return (
    <>
      <Text>{theme}</Text>
      <Pressable onPress={toggleTheme}>
        <Text>Toggle</Text>
      </Pressable>
    </>
  );
}

describe('ThemeProvider', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  test('switches theme immediately and saves the choice', async () => {
    const screen = await render(
      <ThemeProvider>
        <ThemeHarness />
      </ThemeProvider>,
    );

    expect(await screen.findByText('light')).toBeTruthy();

    await fireEvent.press(screen.getByText('Toggle'));

    expect(await screen.findByText('dark')).toBeTruthy();

    await waitFor(async () => {
      expect(
        await AsyncStorage.getItem('tutorhub-theme'),
      ).toBe('dark');
    });
  });

  test('restores the saved theme when it starts', async () => {
    await AsyncStorage.setItem('tutorhub-theme', 'dark');

    const screen = await render(
      <ThemeProvider>
        <ThemeHarness />
      </ThemeProvider>,
    );

    expect(await screen.findByText('dark')).toBeTruthy();
  });
});
