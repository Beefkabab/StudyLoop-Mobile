import React from 'react';
import { View, StyleSheet, Platform, useWindowDimensions, type ViewProps } from 'react-native';
import { useSafeAreaInsets, type Edge } from 'react-native-safe-area-context';
import { UI, resolveInterfaceInsets } from '../constants/interface';

interface ScreenContainerProps extends ViewProps {
  edges?: Edge[];
  className?: string;
  containerClassName?: string;
  safeAreaClassName?: string;
}

export function useScreenInsets() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  let framedMobilePreview = false;
  if (Platform.OS === 'web' && width <= 600 && typeof window !== 'undefined') {
    try { framedMobilePreview = window.self !== window.top; }
    catch { framedMobilePreview = true; }
  }
  return resolveInterfaceInsets(insets, framedMobilePreview);
}

/** Headers own top insets; navigation owns bottom. Full-screen modals opt into all edges. */
export function ScreenContainer({ children, edges = ['left', 'right'], style, className, containerClassName, safeAreaClassName, ...props }: ScreenContainerProps) {
  const insets = useScreenInsets();
  return (
    <View style={styles.background}>
      <View style={[styles.screen, style, {
        paddingTop: edges.includes('top') ? insets.top : 0,
        paddingBottom: edges.includes('bottom') ? insets.bottom : 0,
        paddingLeft: edges.includes('left') ? insets.left : 0,
        paddingRight: edges.includes('right') ? insets.right : 0,
      }]} {...props}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: UI.background },
  screen: { flex: 1, minHeight: 0, backgroundColor: UI.background },
});
