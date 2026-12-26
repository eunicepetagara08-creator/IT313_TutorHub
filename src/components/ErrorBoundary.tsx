
import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

type Props = {
  children: ReactNode;
};

type State = {
  hasError: boolean;
};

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
            onPress={this.handleRetry}
          >
            <Text style={styles.buttonText}>
              Try Again
            </Text>
          </Pressable>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF7F8',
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
    color: '#29232A',
    textAlign: 'center',
  },

  message: {
    fontSize: 14,
    color: '#82747A',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 22,
  },

  button: {
    backgroundColor: '#C83255',
    paddingHorizontal: 30,
    paddingVertical: 13,
    borderRadius: 12,
    marginTop: 25,
  },

  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
