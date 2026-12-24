import React from 'react';
import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import Feather from '@expo/vector-icons/Feather';
import { StudyStoreProvider } from '../../hooks/useStudyStore';
import { NotificationBell } from '../../components/NotificationBell';
import { useScreenInsets } from '../../components/screen-container';
import LoginModal from '../../components/LoginModal';
import { UI } from '../../constants/interface';

function AppHeader({ title }: { title: string }) {
  const insets = useScreenInsets();
  const discover = title === 'Discover';
  return (
    <View style={[styles.headerSafeArea, discover && styles.discoverCanvas, { paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right }]}>
      <View style={[styles.header, discover && styles.discoverHeader]}>
        <View style={styles.headerTitle}>
          <Text accessibilityRole="header" numberOfLines={1} style={discover ? styles.wordmark : styles.title}>{discover ? 'StudyLoop' : title}</Text>
          {discover && <View style={styles.brandDot} />}
        </View>
        {title !== 'Institutions' && <NotificationBell />}
      </View>
    </View>
  );
}

function TabsContent() {
  const insets = useScreenInsets();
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
          height: 60 + bottomPadding,
          paddingBottom: bottomPadding,
          paddingTop: 6,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarIconStyle: { height: 26 },
        tabBarLabelStyle: { fontSize: 10, lineHeight: 15, fontWeight: '600', marginTop: 2, marginBottom: 0 },
        sceneStyle: { backgroundColor: UI.background },
      }}>
        <Tabs.Screen name="index" options={{ title: 'Discover', tabBarIcon: ({ color, focused }) => focused ? <MaterialIcons name="explore" size={25} color={color} /> : <Feather name="compass" size={24} color={color} /> }} />
        <Tabs.Screen name="applications" options={{ title: 'My Studies', tabBarIcon: ({ color, focused }) => focused ? <MaterialIcons name="assignment" size={25} color={color} /> : <Feather name="clipboard" size={24} color={color} /> }} />
        <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color, focused }) => focused ? <MaterialIcons name="person" size={26} color={color} /> : <Feather name="user" size={24} color={color} /> }} />
        <Tabs.Screen name="researcher" options={{ title: 'Institutions', tabBarIcon: ({ color }) => <MaterialIcons name="business" size={25} color={color} /> }} />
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
  header: { height: 62, paddingLeft: UI.gutter, paddingRight: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  discoverCanvas: { backgroundColor: UI.background },
  discoverHeader: { height: 52 },
  headerTitle: { flexDirection: 'row', alignItems: 'baseline', flex: 1, minWidth: 0, gap: 3 },
  wordmark: { fontSize: 23, lineHeight: 30, fontWeight: '800', letterSpacing: -0.9, color: UI.text },
  brandDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: UI.accent },
  title: { fontSize: 30, lineHeight: 36, fontWeight: '700', letterSpacing: -1.1, color: UI.text },
});
