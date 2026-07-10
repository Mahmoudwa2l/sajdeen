import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';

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

  handleTryAgain = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={styles.container}>
          <View style={styles.content}>
            <Text style={styles.title}>⚠️ Something went wrong</Text>
            <Text style={styles.subtitle}>
              The app encountered an unexpected error. You can try restarting or reloading the app.
            </Text>
            
            <ScrollView style={styles.scrollView}>
              <Text style={styles.errorText}>
                {this.state.error?.toString()}
              </Text>
              <Text style={styles.stackText}>
                {this.state.errorInfo?.componentStack}
              </Text>
            </ScrollView>

            <TouchableOpacity 
              style={styles.retryButton} 
              onPress={this.handleTryAgain}
              activeOpacity={0.8}
            >
              <Text style={styles.retryButtonText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121220',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B6B',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#A0A0AA',
    marginBottom: 24,
    lineHeight: 24,
  },
  scrollView: {
    flex: 1,
    backgroundColor: '#1E1E32',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  errorText: {
    fontSize: 14,
    color: '#FF6B6B',
    fontFamily: 'monospace',
    marginBottom: 16,
    fontWeight: 'bold',
  },
  stackText: {
    fontSize: 12,
    color: '#A0A0AA',
    fontFamily: 'monospace',
  },
  retryButton: {
    backgroundColor: '#1A9E8F',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ErrorBoundary;
