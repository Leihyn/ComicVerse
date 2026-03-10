import React, { useCallback, useState, useEffect } from 'react';
import { View, Text, Platform } from 'react-native';

// Lazy load heavy modules to isolate web crashes
const LazyApp = React.lazy(() => import('./src/AppMain'));

export default function App() {
  const [error, setError] = useState<string | null>(null);

  if (error) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0A0A0F', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
        <Text style={{ color: '#FF4D6A', fontSize: 18, marginBottom: 10 }}>Web Preview Error</Text>
        <Text style={{ color: '#A0A0B8', fontSize: 13, textAlign: 'center' }}>{error}</Text>
      </View>
    );
  }

  return (
    <React.Suspense
      fallback={
        <View style={{ flex: 1, backgroundColor: '#0A0A0F', justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: '#9F7AFF', fontSize: 20 }}>Loading ComicVerse...</Text>
        </View>
      }
    >
      <ErrorBoundary onError={(e: string) => setError(e)}>
        <LazyApp />
      </ErrorBoundary>
    </React.Suspense>
  );
}

class ErrorBoundary extends React.Component<{ children: React.ReactNode; onError: (msg: string) => void }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error: any) { this.props.onError(error?.message || String(error)); }
  render() { return this.state.hasError ? null : this.props.children; }
}
