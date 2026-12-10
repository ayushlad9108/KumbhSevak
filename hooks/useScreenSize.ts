import { useState, useEffect } from 'react';
import { Dimensions, Platform } from 'react-native';

export function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(() => {
    if (Platform.OS !== 'web') return false;
    return Dimensions.get('window').width >= 768;
  });

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const handler = (dims: { window: { width: number; height: number } }) => {
      setIsDesktop(dims.window.width >= 768);
    };
    const sub = Dimensions.addEventListener('change', handler);
    return () => sub?.remove();
  }, []);

  return isDesktop;
}
