import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

import {
  useAppTheme,
  type ThemeColors,
} from '@/context/ThemeContext';

type Props = {
  children: ReactNode;
};

type State = {
  hasError: boolean;
};

function ErrorFallback({ onRetry }: { onRetry: () => void }) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);

  return (
    <View style={styles.container}>
      <Text style={styles.emoji}>⚠️</Text>

      <Text style={styles.title}>
        Something went wrong
      </Text>

      <Text style={styles.message}>
        TutorHub encountered an unexpected error.
        Please try again.
      </Text>

      <Pressable
        style={styles.button}
        onPress={onRetry}
      >
        <Text style={styles.buttonText}>
          Try Again
        </Text>
      </Pressable>
    </View>
  );
}

export default class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);

    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError(): State {
    return {
      hasError: true,
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('TutorHub Error:', error);
    console.error('Component Error Details:', info.componentStack);
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
    });
  };

  render() {
    if (this.state.hasError) {
      return <ErrorFallback onRetry={this.handleRetry} />;
    }

    return this.props.children;
  }
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 25,
    },

    emoji: {
      fontSize: 50,
      marginBottom: 20,
    },

    title: {
      fontSize: 23,
      fontWeight: '800',
      color: colors.text,
      textAlign: 'center',
    },

    message: {
      fontSize: 14,
      color: colors.textSecondary,
      textAlign: 'center',
      marginTop: 12,
      lineHeight: 22,
    },

    button: {
      backgroundColor: colors.primary,
      paddingHorizontal: 30,
      paddingVertical: 13,
      borderRadius: 12,
      marginTop: 25,
    },

    buttonText: {
      color: colors.primaryText,
      fontSize: 14,
      fontWeight: '700',
    },
  });
