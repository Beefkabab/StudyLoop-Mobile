import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, TextInput, ScrollView, StyleSheet } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useStudyStore } from '../hooks/useStudyStore';
import { DEMO_PERSONAS, PI_ACCOUNTS } from '../constants/sampleData';
import type { Persona } from '../constants/types';
import { ScreenContainer } from './screen-container';
import { UI } from '../constants/interface';

/** These are existing sample identities, not password or SSO authentication. */
export default function LoginModal() {
  const { loginModalVisible, setLoginModalVisible, loginModalAudience, loginAsConsumer, loginAsPI, activePersonaId, activePI } = useStudyStore();
  const [search, setSearch] = useState('');
  const institution = loginModalAudience === 'institution';
  useEffect(() => { if (loginModalVisible) setSearch(''); }, [loginModalVisible, loginModalAudience]);
  const query = search.trim().toLowerCase();
  const accounts = PI_ACCOUNTS.filter((account) => [account.name, account.institution, account.studyTitle].some((value) => value.toLowerCase().includes(query)));
  const personas = Object.values(DEMO_PERSONAS).filter((persona) => persona.name.toLowerCase().includes(query));

  return (
    <Modal visible={loginModalVisible} animationType="slide" presentationStyle="fullScreen" onRequestClose={() => setLoginModalVisible(false)}>
      <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
        <View style={styles.header}>
          <View style={styles.flex}><Text style={styles.title}>{institution ? 'Choose a demo workspace' : 'Choose a demo profile'}</Text></View>
          <TouchableOpacity style={styles.iconButton} accessibilityRole="button" accessibilityLabel="Close account selector" onPress={() => setLoginModalVisible(false)}><MaterialIcons name="close" size={24} color={UI.text} /></TouchableOpacity>
        </View>
        <View style={styles.intro}><Text style={styles.body}>{institution ? 'Try the institution experience using a sample research team. No real staff account is created.' : 'Explore StudyLoop with a sample participant. This does not create a real account.'}</Text></View>
        <View style={styles.search}><MaterialIcons name="search" size={21} color={UI.muted} /><TextInput style={styles.searchInput} accessibilityLabel={institution ? 'Search demo workspaces' : 'Search demo profiles'} placeholder={institution ? 'Search team or study' : 'Search profiles'} placeholderTextColor={UI.muted} value={search} onChangeText={setSearch} autoCapitalize="none" /></View>
        <ScrollView contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled">
          {institution ? accounts.map((account) => (
            <TouchableOpacity key={account.id} accessibilityRole="button" accessibilityLabel={`Open demo workspace for ${account.name}`} style={styles.account} activeOpacity={0.7} onPress={() => loginAsPI(account.id)}>
              <View style={styles.avatar}><MaterialIcons name="business" size={22} color={UI.primary} /></View>
              <View style={styles.flex}><Text style={styles.accountName}>{account.name}</Text><Text style={styles.secondary}>{account.institution}</Text><Text style={styles.study}>{account.studyTitle}</Text></View>
              <MaterialIcons name={activePI?.id === account.id ? 'check-circle-outline' : 'chevron-right'} size={23} color={UI.primary} />
            </TouchableOpacity>
          )) : personas.map((persona) => (
            <TouchableOpacity key={persona.id} accessibilityRole="button" accessibilityLabel={`Use demo profile ${persona.name}`} style={styles.account} activeOpacity={0.7} onPress={() => loginAsConsumer(persona.id as Persona['id'])}>
              <View style={styles.avatar}><Text style={styles.initials}>{persona.profile.avatarInitials}</Text></View>
              <View style={styles.flex}><Text style={styles.accountName}>{persona.name}</Text><Text style={styles.secondary}>{persona.profile.city}, {persona.profile.state}</Text></View>
              <MaterialIcons name={activePersonaId === persona.id ? 'check-circle-outline' : 'chevron-right'} size={23} color={UI.primary} />
            </TouchableOpacity>
          ))}
          {(institution ? accounts.length : personas.length) === 0 && <Text style={styles.body}>No demo accounts match. Try another search.</Text>}
          <Text style={styles.note}>Demo only. Production authentication and institution permissions are not connected.</Text>
        </ScrollView>
      </ScreenContainer>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minWidth: 0 },
  header: { minHeight: 72, flexDirection: 'row', alignItems: 'center', paddingLeft: 20, paddingRight: 10, backgroundColor: UI.surface, gap: 8 },
  title: { fontSize: 23, fontWeight: '700', lineHeight: 29, letterSpacing: -0.5, color: UI.text },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  intro: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 14 },
  body: { fontSize: 15, lineHeight: 23, color: UI.secondary },
  search: { marginHorizontal: 18, marginBottom: 8, backgroundColor: UI.surface, borderWidth: 1, borderColor: UI.border, borderRadius: 12, minHeight: 48, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  searchInput: { flex: 1, minWidth: 0, fontSize: 16, color: UI.text, paddingVertical: 12 },
  list: { padding: 18, gap: 10 },
  account: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 14, backgroundColor: UI.surface, borderWidth: 1, borderColor: UI.border },
  avatar: { width: 42, height: 42, borderRadius: 12, backgroundColor: UI.primarySoft, alignItems: 'center', justifyContent: 'center' },
  initials: { fontSize: 16, fontWeight: '600', color: UI.primary },
  accountName: { fontSize: 16, fontWeight: '600', color: UI.text, lineHeight: 22 },
  secondary: { fontSize: 14, color: UI.secondary, lineHeight: 20, marginTop: 3 },
  study: { fontSize: 13, color: UI.muted, lineHeight: 19, marginTop: 5 },
  note: { fontSize: 13, lineHeight: 20, color: UI.muted, paddingTop: 12 },
});
