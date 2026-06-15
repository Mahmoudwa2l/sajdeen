import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';

/**
 * ErrorBoundary catches any JS crash and displays the error on screen
 * instead of showing a white screen. This helps debug production builds.
 */
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error('[ErrorBoundary] Caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>⚠️ App Crashed</Text>
          <Text style={styles.subtitle}>
            The following error caused the white screen:
          </Text>
          <ScrollView style={styles.scrollView}>
            <Text style={styles.errorText}>
              {this.state.error?.toString()}
            </Text>
            <Text style={styles.stackText}>
              {this.state.errorInfo?.componentStack}
            </Text>
          </ScrollView>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1A1A2E',
    paddingTop: 80,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B6B',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 14,
    color: '#A0A0AA',
    marginBottom: 20,
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#121220',
    borderRadius: 12,
    padding: 16,
  },
  errorText: {
    fontSize: 16,
    color: '#FF6B6B',
    fontFamily: 'monospace',
    marginBottom: 16,
  },
  stackText: {
    fontSize: 12,
    color: '#A0A0AA',
    fontFamily: 'monospace',
  },
});

export default ErrorBoundary;
