import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, StyleSheet } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { useStudyStore } from '../hooks/useStudyStore';
import { UI } from '../constants/interface';
import { ScreenContainer } from './screen-container';

export function NotificationBell() {
  const [visible, setVisible] = useState(false);
  const { unreadNotificationCount, myNotifications, markNotificationRead, markAllNotificationsRead } = useStudyStore();
  return (
    <>
      <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Notifications, ${unreadNotificationCount} unread`} onPress={() => setVisible(true)} style={styles.iconButton}>
        <MaterialIcons name="notifications-none" size={23} color={UI.text} />
        {unreadNotificationCount > 0 && <View style={styles.dot} />}
      </TouchableOpacity>
      <Modal visible={visible} animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setVisible(false)}>
        <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
          <View style={styles.header}>
            <Text style={styles.title}>Notifications</Text>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Close notifications" style={styles.iconButton} onPress={() => setVisible(false)}><MaterialIcons name="close" size={24} color={UI.text} /></TouchableOpacity>
          </View>
          <ScrollView contentContainerStyle={styles.list}>
            {myNotifications.length > 0 && <TouchableOpacity style={styles.markAll} onPress={markAllNotificationsRead}><Text style={styles.link}>Mark all as read</Text></TouchableOpacity>}
            {myNotifications.length === 0 && <Text style={styles.body}>You're all caught up. Study updates will appear here.</Text>}
            {myNotifications.map((notification) => (
              <TouchableOpacity key={notification.id} style={[styles.item, !notification.isRead && styles.unread]} onPress={() => { markNotificationRead(notification.id); setVisible(false); router.push('/(tabs)/applications'); }}>
                <Text style={styles.itemTitle}>{notification.title}</Text>
                <Text style={styles.body}>{notification.body}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </ScreenContainer>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  iconButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', right: 10, top: 9, width: 9, height: 9, borderRadius: 4, backgroundColor: UI.accent, borderWidth: 2, borderColor: UI.surface },
  header: { paddingLeft: 20, paddingRight: 12, height: 64, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: UI.surface },
  title: { fontSize: 24, fontWeight: '700', color: UI.text },
  list: { padding: 18, gap: 12 },
  markAll: { minHeight: 44, alignSelf: 'flex-end', justifyContent: 'center' },
  link: { color: UI.primary, fontWeight: '600', fontSize: 15 },
  item: { backgroundColor: UI.surface, borderRadius: 14, padding: 16, borderWidth: 1, borderColor: UI.border, gap: 6 },
  unread: { borderColor: '#B5DFE9' },
  itemTitle: { color: UI.text, fontWeight: '600', fontSize: 16 },
  body: { color: UI.secondary, fontSize: 15, lineHeight: 22 },
});
