import React from 'react';
import { View, StyleSheet, type ViewProps } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { UI } from '../constants/interface';

interface ScreenContainerProps extends ViewProps {
  edges?: Edge[];
  className?: string;
  containerClassName?: string;
  safeAreaClassName?: string;
}

/** Headers and tab navigation own their top/bottom insets; screens own side insets. */
export function ScreenContainer({ children, edges = ['left', 'right'], style, ...props }: ScreenContainerProps) {
  return (
    <View style={styles.background}>
      <SafeAreaView edges={edges} style={[styles.screen, style]} {...props}>
        {children}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: UI.background },
  screen: { flex: 1, minHeight: 0, backgroundColor: UI.background },
});
