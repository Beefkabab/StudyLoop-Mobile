import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { UI } from '../constants/interface';

/**
 * Expo Router already supplies SafeAreaProvider. Keep the root unpadded:
 * the tab header owns the top inset, the tab bar owns the bottom inset,
 * and full-screen modals manage their own edges.
 *
 * Without this explicit layout, Router's native DefaultNavigator wraps
 * the tabs in SafeAreaView and those insets are applied twice.
 */
export default function RootLayout() {
  return (
    <View style={styles.root}>
      <Slot />
      <StatusBar style="dark" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: UI.surface },
});
