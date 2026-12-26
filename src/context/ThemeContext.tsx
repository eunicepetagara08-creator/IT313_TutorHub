import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

export type AppTheme = 'light' | 'dark';

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceAlt: string;
  card: string;
  text: string;
  textSecondary: string;
  label: string;
  border: string;
  primary: string;
  primaryDark: string;
  primarySoft: string;
  primaryText: string;
  accent: string;
  input: string;
  tabBar: string;
  muted: string;
  danger: string;
  dangerStrong: string;
  dangerSurface: string;
  dangerBorder: string;
  dangerButton: string;
  onDanger: string;
  success: string;
  successSurface: string;
  warning: string;
  warningText: string;
};

export const lightColors: ThemeColors = {
  background: '#FFF7F8',
  surface: '#FFFFFF',
  surfaceAlt: '#FCE8ED',
  card: '#FFFFFF',
  text: '#29232A',
  textSecondary: '#82747A',
  label: '#55464C',
  border: '#F1DCE2',
  primary: '#C83255',
  primaryDark: '#A52445',
  primarySoft: '#FFF0F3',
  primaryText: '#FFFFFF',
  accent: '#F7D5DE',
  input: '#FFFFFF',
  tabBar: '#FFFFFF',
  muted: '#A99BA0',
  danger: '#D14343',
  dangerStrong: '#991B1B',
  dangerSurface: '#FEF2F2',
  dangerBorder: '#FECACA',
  dangerButton: '#DC2626',
  onDanger: '#FFFFFF',
  success: '#23865A',
  successSurface: '#E7F6EE',
  warning: '#D18A30',
  warningText: '#B45309',
};

export const darkColors: ThemeColors = {
  background: '#191419',
  surface: '#241C22',
  surfaceAlt: '#392630',
  card: '#2B2028',
  text: '#FFF5F7',
  textSecondary: '#C5B5BD',
  label: '#E6D6DD',
  border: '#493541',
  primary: '#F28AA5',
  primaryDark: '#F7A6BA',
  primarySoft: '#352530',
  primaryText: '#2B131A',
  accent: '#492A38',
  input: '#30242C',
  tabBar: '#241C22',
  muted: '#A98D99',
  danger: '#F07179',
  dangerStrong: '#FFB3BA',
  dangerSurface: '#3A2027',
  dangerBorder: '#6E3743',
  dangerButton: '#C83255',
  onDanger: '#FFFFFF',
  success: '#62C994',
  successSurface: '#233A30',
  warning: '#F0B75E',
  warningText: '#F0B75E',
};

interface ThemeContextType {
  theme: AppTheme;
  colors: ThemeColors;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (theme: AppTheme) => void;
}

// Default context keeps isolated component renders (and tests) safe.
// The app always mounts ThemeProvider around the whole tree.
const defaultThemeContext: ThemeContextType = {
  theme: 'light',
  colors: lightColors,
  isDark: false,
  toggleTheme: () => {},
  setTheme: () => {},
};

const ThemeContext = createContext<ThemeContextType>(
  defaultThemeContext,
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
    let mounted = true;

    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem(STORAGE_KEY);

        if (
          mounted &&
          (savedTheme === 'light' || savedTheme === 'dark')
        ) {
          setThemeState(savedTheme);
        }
      } catch (error) {
        console.warn('Unable to load theme:', error);
      } finally {
        if (mounted) {
          setLoaded(true);
        }
      }
    };

    void loadTheme();

    return () => {
      mounted = false;
    };
  }, []);

  const setTheme = useCallback((newTheme: AppTheme) => {
    setThemeState(newTheme);

    AsyncStorage.setItem(STORAGE_KEY, newTheme).catch((error) => {
      console.warn('Unable to save theme:', error);
    });
  }, []);

  const toggleTheme = useCallback(() => {
    const nextTheme: AppTheme = theme === 'dark' ? 'light' : 'dark';

    setThemeState(nextTheme);

    AsyncStorage.setItem(STORAGE_KEY, nextTheme).catch((error) => {
      console.warn('Unable to save theme:', error);
    });
  }, [theme]);

  const colors = theme === 'dark' ? darkColors : lightColors;

  const value = useMemo(
    () => ({
      theme,
      colors,
      isDark: theme === 'dark',
      toggleTheme,
      setTheme,
    }),
    [theme, colors, toggleTheme, setTheme],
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
  return useContext(ThemeContext);
}
