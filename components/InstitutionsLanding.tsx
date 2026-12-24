import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { UI } from '../constants/interface';
import { ScreenContainer } from './screen-container';
import { useStudyStore } from '../hooks/useStudyStore';

const FEATURES = [
  { icon: 'science' as const, title: 'Manage your studies', detail: 'Keep study information and recruitment together.' },
  { icon: 'people-outline' as const, title: 'Review applicants', detail: 'See applications and coordinate next steps.' },
  { icon: 'assignment' as const, title: 'Support participation', detail: 'Assign tasks and share participant updates.' },
];

export default function InstitutionsLanding() {
  const { openLoginModal } = useStudyStore();
  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.intro}>
          <View style={styles.symbol}><MaterialIcons name="business" size={30} color={UI.primary} /></View>
          <Text style={styles.eyebrow}>For research teams</Text>
          <Text accessibilityRole="header" style={styles.title}>A dedicated space{ '\n' }for your research.</Text>
          <Text style={styles.description}>Manage studies and participant applications, separate from the volunteer experience.</Text>
          <TouchableOpacity accessibilityRole="button" style={styles.action} onPress={() => openLoginModal('institution')} activeOpacity={0.8}>
            <Text style={styles.actionText}>Open demo workspace</Text><MaterialIcons name="arrow-forward" size={20} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.demoNote}>Sample teams and studies · no real staff sign-in</Text>
        </View>
        <View style={styles.features}>
          {FEATURES.map((feature) => (
            <View key={feature.title} style={styles.feature}>
              <View style={styles.featureIcon}><MaterialIcons name={feature.icon} size={23} color={UI.primary} /></View>
              <View style={styles.flex}><Text style={styles.featureTitle}>{feature.title}</Text><Text style={styles.featureDetail}>{feature.detail}</Text></View>
            </View>
          ))}
        </View>
        <View style={styles.disclosure}><MaterialIcons name="info-outline" size={19} color={UI.secondary} /><Text style={styles.disclosureText}>This preview uses demo data. Real institution accounts, verified team membership, and server-side access controls need a separate implementation.</Text></View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: { padding: 20, paddingBottom: 32 },
  intro: { paddingTop: 12, paddingBottom: 25 },
  symbol: { width: 56, height: 56, borderRadius: 16, backgroundColor: UI.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 22 },
  eyebrow: { color: UI.primary, fontSize: 14, fontWeight: '600', marginBottom: 9 },
  title: { fontSize: 30, lineHeight: 37, fontWeight: '700', letterSpacing: -0.8, color: UI.text },
  description: { fontSize: 16, lineHeight: 24, color: UI.secondary, marginTop: 13 },
  action: { minHeight: 50, paddingHorizontal: 18, borderRadius: 13, backgroundColor: UI.primary, marginTop: 24, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  actionText: { fontSize: 16, fontWeight: '600', color: '#FFFFFF' },
  demoNote: { color: UI.muted, fontSize: 12, lineHeight: 18, marginTop: 10 },
  features: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: UI.border, paddingVertical: 6 },
  feature: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 17, gap: 14 },
  featureIcon: { width: 32, paddingTop: 2, alignItems: 'center' },
  flex: { flex: 1, minWidth: 0 },
  featureTitle: { fontSize: 16, fontWeight: '600', color: UI.text, lineHeight: 23 },
  featureDetail: { fontSize: 14, lineHeight: 21, color: UI.secondary, marginTop: 3 },
  disclosure: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, marginTop: 22 },
  disclosureText: { flex: 1, fontSize: 13, lineHeight: 20, color: UI.secondary },
});
