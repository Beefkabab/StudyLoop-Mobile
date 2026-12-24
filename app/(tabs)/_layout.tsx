import React from 'react';
import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StudyStoreProvider } from '../../hooks/useStudyStore';
import { StudyLoopLogo } from '../../components/StudyLoopLogo';
import { NotificationBell } from '../../components/NotificationBell';
import LoginModal from '../../components/LoginModal';
import { UI } from '../../constants/interface';

function AppHeader({ title }: { title: string }) {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.headerSafeArea}>
      <View style={styles.header}>
        <View style={styles.headerTitle}>
          <StudyLoopLogo size={28} />
          <Text accessibilityRole="header" style={styles.title}>{title}</Text>
        </View>
        {title !== 'Institutions' && <NotificationBell />}
      </View>
    </SafeAreaView>
  );
}

function TabsContent() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 8);
  return (
    <>
      <Tabs screenOptions={{
        header: ({ options }) => <AppHeader title={options.title || 'StudyLoop'} />,
        tabBarActiveTintColor: UI.primary,
        tabBarInactiveTintColor: UI.muted,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: UI.surface,
          borderTopColor: UI.border,
          borderTopWidth: 1,
          height: 64 + bottomPadding,
          paddingBottom: bottomPadding,
          paddingTop: 7,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarIconStyle: { height: 26 },
        tabBarLabelStyle: { fontSize: 11, lineHeight: 16, fontWeight: '600', marginTop: 2, marginBottom: 0 },
        sceneStyle: { backgroundColor: UI.background },
      }}>
        <Tabs.Screen name="index" options={{ title: 'Discover', tabBarIcon: ({ color }) => <MaterialIcons name="explore" size={24} color={color} /> }} />
        <Tabs.Screen name="applications" options={{ title: 'My Studies', tabBarIcon: ({ color }) => <MaterialIcons name="assignment-turned-in" size={24} color={color} /> }} />
        <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color }) => <MaterialIcons name="person-outline" size={25} color={color} /> }} />
        <Tabs.Screen name="researcher" options={{ title: 'Institutions', tabBarIcon: ({ color }) => <MaterialIcons name="business" size={24} color={color} /> }} />
      </Tabs>
      <LoginModal />
    </>
  );
}

export default function TabLayout() {
  return <StudyStoreProvider><TabsContent /></StudyStoreProvider>;
}

const styles = StyleSheet.create({
  headerSafeArea: { backgroundColor: UI.surface },
  header: { height: 60, paddingLeft: UI.gutter, paddingRight: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: UI.border },
  headerTitle: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontSize: 24, fontWeight: '700', letterSpacing: -0.6, color: UI.text },
});
