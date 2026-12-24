import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { UI } from '../constants/interface';
import { ScreenContainer } from './screen-container';
import { useStudyStore } from '../hooks/useStudyStore';

const FEATURES = [
  { icon: 'science' as const, title: 'Your studies. One place.', detail: 'Keep study details and recruitment together.' },
  { icon: 'people-outline' as const, title: 'People, not paperwork.', detail: 'Review applications and coordinate next steps.' },
  { icon: 'assignment' as const, title: 'Keep things moving.', detail: 'Assign tasks and share participant updates.' },
];

export default function InstitutionsLanding() {
  const { openLoginModal } = useStudyStore();
  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.hero}>
          <View style={styles.heroTop}><Text style={styles.eyebrow}>FOR RESEARCH TEAMS</Text><View style={styles.symbol}><MaterialIcons name="business" size={26} color="#FFFFFF" /></View></View>
          <Text accessibilityRole="header" style={styles.title}>Good research.{ '\n' }Better connected.</Text>
          <Text style={styles.description}>A dedicated workspace for your team. A simpler experience for participants.</Text>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Explore demo workspace" style={styles.action} onPress={() => openLoginModal('institution')} activeOpacity={0.8}>
            <Text style={styles.actionText}>Explore demo workspace</Text><MaterialIcons name="arrow-forward" size={20} color={UI.text} />
          </TouchableOpacity>
          <Text style={styles.demoNote}>Sample teams · no real staff sign-in</Text>
        </View>
        <Text style={styles.sectionTitle}>Built around your team</Text>
        {FEATURES.map((feature) => (
          <View key={feature.title} style={styles.feature}>
            <View style={styles.featureIcon}><MaterialIcons name={feature.icon} size={24} color={UI.text} /></View>
            <View style={styles.flex}><Text style={styles.featureTitle}>{feature.title}</Text><Text style={styles.featureDetail}>{feature.detail}</Text></View>
          </View>
        ))}
        <View style={styles.disclosure}><MaterialIcons name="info-outline" size={18} color={UI.muted} /><Text style={styles.disclosureText}>Demo data only. Real team accounts, verified membership, and server-side access controls are not connected.</Text></View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: UI.gutter, paddingTop: 12, paddingBottom: 32 },
  hero: { backgroundColor: '#063D54', borderRadius: 22, padding: 22 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 24 },
  symbol: { width: 44, height: 44, borderRadius: 14, backgroundColor: UI.primary, alignItems: 'center', justifyContent: 'center' },
  eyebrow: { color: '#91D9F0', fontSize: 10, lineHeight: 15, letterSpacing: 1.1, fontWeight: '700', flex: 1 },
  title: { fontSize: 32, lineHeight: 37, fontWeight: '700', letterSpacing: -1, color: '#FFFFFF' },
  description: { fontSize: 14, lineHeight: 21, color: '#C6E3EE', marginTop: 15 },
  action: { minHeight: 50, paddingHorizontal: 17, borderRadius: 26, backgroundColor: '#FFFFFF', marginTop: 26, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  actionText: { fontSize: 13, fontWeight: '600', color: UI.text, flex: 1 },
  demoNote: { color: '#B5D8E5', fontSize: 11, lineHeight: 17, marginTop: 12 },
  sectionTitle: { fontSize: 20, lineHeight: 26, fontWeight: '700', letterSpacing: -0.5, color: UI.text, marginTop: 30, marginBottom: 6 },
  feature: { flexDirection: 'row', alignItems: 'center', paddingVertical: 18, gap: 14, borderBottomWidth: 1, borderBottomColor: UI.border },
  featureIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: UI.primarySoft, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1, minWidth: 0 },
  featureTitle: { fontSize: 15, fontWeight: '600', color: UI.text, lineHeight: 21 },
  featureDetail: { fontSize: 12, lineHeight: 18, color: UI.secondary, marginTop: 4 },
  disclosure: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, marginTop: 24 },
  disclosureText: { flex: 1, fontSize: 11, lineHeight: 17, color: UI.muted },
});
