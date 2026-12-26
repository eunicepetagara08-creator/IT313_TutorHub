
import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

export type AppTheme = 'light' | 'dark';

export const lightColors = {
  background: '#FFF7F8',
  surface: '#FFFFFF',
  surfaceAlt: '#FCE8ED',
  card: '#FFFFFF',
  text: '#29232A',
  textSecondary: '#82747A',
  border: '#F1DCE2',
  primary: '#C83255',
  primaryDark: '#A52445',
  primaryText: '#FFFFFF',
  accent: '#F7D5DE',
  input: '#FFFFFF',
  tabBar: '#FFFFFF',
  muted: '#A99BA0',
  danger: '#D14343',
  success: '#23865A',
  warning: '#D18A30',
};

export const darkColors = {
  background: '#191419',
  surface: '#241C22',
  surfaceAlt: '#392630',
  card: '#2B2028',
  text: '#FFF5F7',
  textSecondary: '#C5B5BD',
  border: '#493541',
  primary: '#F28AA5',
  primaryDark: '#C83255',
  primaryText: '#FFFFFF',
  accent: '#492A38',
  input: '#30242C',
  tabBar: '#241C22',
  muted: '#A98D99',
  danger: '#F07179',
  success: '#62C994',
  warning: '#F0B75E',
};

// Compatible with both light and dark color values.
export type ThemeColors = {
  [K in keyof typeof lightColors]: string;
};

interface ThemeContextType {
  theme: AppTheme;
  colors: ThemeColors;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (theme: AppTheme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined,
);

const STORAGE_KEY = 'tutorhub-theme';

export function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setThemeState] = useState<AppTheme>('light');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem(STORAGE_KEY);

        if (savedTheme === 'light' || savedTheme === 'dark') {
          setThemeState(savedTheme);
        }
      } catch (error) {
        console.warn('Unable to load theme:', error);
      } finally {
        setLoaded(true);
      }
    };

    loadTheme();
  }, []);

  const setTheme = (newTheme: AppTheme) => {
    setThemeState(newTheme);

    AsyncStorage.setItem(STORAGE_KEY, newTheme).catch((error) => {
      console.warn('Unable to save theme:', error);
    });
  };

  const toggleTheme = () => {
    setThemeState((currentTheme) => {
      const nextTheme =
        currentTheme === 'dark' ? 'light' : 'dark';

      AsyncStorage.setItem(STORAGE_KEY, nextTheme).catch(
        (error) => {
          console.warn('Unable to save theme:', error);
        },
      );

      return nextTheme;
    });
  };

  const colors: ThemeColors =
    theme === 'dark' ? darkColors : lightColors;

  const value = useMemo(
    () => ({
      theme,
      colors,
      isDark: theme === 'dark',
      toggleTheme,
      setTheme,
    }),
    [theme],
  );

  if (!loaded) {
    return null;
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      'useAppTheme must be used inside ThemeProvider',
    );
  }

  return context;
}
