import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Switch,
  Modal,
  Platform,
} from "react-native";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useStudyStore } from "../../hooks/useStudyStore";
import { ScreenContainer } from "../../components/screen-container";
import { UI } from "../../constants/interface";
import {
  Gender,
  LivingEnvironment,
  EducationLevel,
  PreferredContactMethod,
  PreferredLocationType,
  TransportationAccess,
  ConsentType,
} from "../../constants/types";

const COMMON_CONDITIONS = [
  "Type 2 Diabetes",
  "Mild Hypertension",
  "Asthma",
  "Migraines",
  "Osteoarthritis",
  "High Cholesterol",
];

const CONSENT_LABELS: Record<ConsentType, { title: string; desc: string }> = {
  matching_communications: {
    title: "Clinical Study Matching Communications",
    desc: "Permit StudyLoop's automated matching engine to notify you of qualified clinical research trials.",
  },
  transactional_email: {
    title: "Essential Protocol & Appointment Updates",
    desc: "Receive clinic visit confirmations, screening decisions, and coordinator messages.",
  },
  sms_opt_in: {
    title: "SMS Visit & Fasting Reminders",
    desc: "Receive timely text message alerts 24 hours prior to scheduled clinic visits and blood draws.",
  },
  marketing_email: {
    title: "Educational Newsletters & Research Discoveries",
    desc: "Occasional digest of published scientific findings and new university research cores.",
  },
  terms_of_service: {
    title: "Terms of Service Agreement (v2026.1)",
    desc: "Standard platform terms governing voluntary research participation.",
  },
  privacy_policy: {
    title: "Privacy Policy Agreement (v2026.1)",
    desc: "Immutable guarantee that personal health data is never sold or brokered.",
  },
};

export default function ProfileScreen() {
  const {
    currentProfile,
    updateProfile,
    profileChecklist,
    myConsents,
    toggleConsent,
    openLoginModal,
  } = useStudyStore();

  // Local form state initialized from currentProfile
  const [fullName, setFullName] = useState(currentProfile.fullName);
  const [email, setEmail] = useState(currentProfile.email);
  const [phone, setPhone] = useState(currentProfile.phone || "");
  const [age, setAge] = useState(currentProfile.age.toString());
  const [gender, setGender] = useState<Gender>(currentProfile.gender);
  const [living, setLiving] = useState<LivingEnvironment>(currentProfile.livingEnvironment);
  const [education, setEducation] = useState<EducationLevel>(currentProfile.educationLevel);
  const [city, setCity] = useState(currentProfile.city);
  const [state, setState] = useState(currentProfile.state);
  const [travelMiles, setTravelMiles] = useState(currentProfile.travelDistanceMiles.toString());
  const [isHealthy, setIsHealthy] = useState(currentProfile.isHealthyVolunteer);
  const [conditions, setConditions] = useState<string[]>(currentProfile.conditions || []);
  const [recentAntibiotics, setRecentAntibiotics] = useState(currentProfile.hasRecentAntibiotics);
  const [smokerStatus, setSmokerStatus] = useState<"never" | "former" | "current">(currentProfile.smokerStatus);

  // Phase 1 Reusable Passport fields
  const [contactMethod, setContactMethod] = useState<PreferredContactMethod>(
    currentProfile.preferredContactMethod || "email"
  );
  const [locationType, setLocationType] = useState<PreferredLocationType>(
    currentProfile.preferredLocationType || "no_preference"
  );
  const [language, setLanguage] = useState(currentProfile.preferredLanguage || "English");
  const [transit, setTransit] = useState<TransportationAccess>(
    currentProfile.transportationAccess || "personal_vehicle"
  );
  const [hasCaregiver, setHasCaregiver] = useState(Boolean(currentProfile.hasCaregiver));
  const [hasSmartphone, setHasSmartphone] = useState(
    currentProfile.hasInternetSmartphone !== false
  );
  const [accommodations, setAccommodations] = useState(currentProfile.accessibilityNeeds || "");

  // Modal for Privacy & Consents
  const [privacyModalVisible, setPrivacyModalVisible] = useState(false);
  const [showChecklistDetails, setShowChecklistDetails] = useState(false);
  const [editSection, setEditSection] = useState<'contact' | 'location' | 'health' | 'logistics' | null>(null);
  const [savedMessage, setSavedMessage] = useState('');

  // Reset unsaved drafts when an editor opens/closes or the active profile changes.
  useEffect(() => {
    setFullName(currentProfile.fullName);
    setEmail(currentProfile.email);
    setPhone(currentProfile.phone || "");
    setAge(currentProfile.age.toString());
    setGender(currentProfile.gender);
    setLiving(currentProfile.livingEnvironment);
    setEducation(currentProfile.educationLevel);
    setCity(currentProfile.city);
    setState(currentProfile.state);
    setTravelMiles(currentProfile.travelDistanceMiles.toString());
    setIsHealthy(currentProfile.isHealthyVolunteer);
    setConditions(currentProfile.conditions || []);
    setRecentAntibiotics(currentProfile.hasRecentAntibiotics);
    setSmokerStatus(currentProfile.smokerStatus);
    setContactMethod(currentProfile.preferredContactMethod || "email");
    setLocationType(currentProfile.preferredLocationType || "no_preference");
    setLanguage(currentProfile.preferredLanguage || "English");
    setTransit(currentProfile.transportationAccess || "personal_vehicle");
    setHasCaregiver(Boolean(currentProfile.hasCaregiver));
    setHasSmartphone(currentProfile.hasInternetSmartphone !== false);
    setAccommodations(currentProfile.accessibilityNeeds || "");
  }, [currentProfile, editSection]);

  const toggleCondition = (cond: string) => {
    if (conditions.includes(cond)) {
      setConditions(conditions.filter((c) => c !== cond));
    } else {
      setConditions([...conditions, cond]);
      setIsHealthy(false);
    }
  };

  const handleSave = () => {
    const ageNum = Number(age);
    const travelNum = Number(travelMiles);
    if (!fullName.trim() || !email.trim() || !age.trim() || !travelMiles.trim() || !Number.isInteger(ageNum) || ageNum < 0 || !Number.isFinite(travelNum) || travelNum < 0) {
      Alert.alert('Check your details', 'Enter your name, email, age, and a non-negative travel distance.');
      return;
    }

    updateProfile({
      fullName,
      email,
      phone,
      age: ageNum,
      gender,
      livingEnvironment: living,
      educationLevel: education,
      city,
      state,
      travelDistanceMiles: travelNum,
      isHealthyVolunteer: isHealthy,
      conditions,
      hasRecentAntibiotics: recentAntibiotics,
      smokerStatus,
      preferredContactMethod: contactMethod,
      preferredLocationType: locationType,
      preferredLanguage: language,
      transportationAccess: transit,
      hasCaregiver,
      hasInternetSmartphone: hasSmartphone,
      accessibilityNeeds: accommodations || undefined,
      avatarInitials: fullName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2),
    });

    setEditSection(null);
    setSavedMessage('Profile updated for this demo session.');
  };

  const rows: { key: 'contact' | 'location' | 'health' | 'logistics'; title: string; subtitle: string; icon: keyof typeof MaterialIcons.glyphMap }[] = [
    { key: 'contact', title: 'Contact details', subtitle: currentProfile.email, icon: 'alternate-email' },
    { key: 'location', title: 'Location & preferences', subtitle: `${currentProfile.city}, ${currentProfile.state} · ${currentProfile.travelDistanceMiles} mile travel radius`, icon: 'location-on' },
    { key: 'health', title: 'Health details', subtitle: currentProfile.isHealthyVolunteer ? 'Healthy volunteer' : 'Conditions & screening information', icon: 'favorite-border' },
    { key: 'logistics', title: 'Accessibility & support', subtitle: 'Transportation, devices & accommodations', icon: 'accessible' },
  ];

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={overview.content}>
        <View style={overview.identity}>
          <View style={overview.avatar}><Text style={overview.initials}>{currentProfile.avatarInitials}</Text></View>
          <View style={overview.flex}><Text style={overview.name}>{currentProfile.fullName}</Text><Text style={overview.secondary}>{currentProfile.city}, {currentProfile.state}</Text></View>
        </View>
        <TouchableOpacity accessibilityRole="button" accessibilityState={{ expanded: showChecklistDetails }} style={overview.completion} onPress={() => setShowChecklistDetails(!showChecklistDetails)}>
          <MaterialIcons name={profileChecklist.score === 100 ? 'check-circle-outline' : 'account-circle'} size={22} color={UI.primary} />
          <View style={overview.flex}><Text style={overview.rowTitle}>{profileChecklist.score === 100 ? 'Profile complete' : 'Complete your profile'}</Text><Text style={overview.secondary}>{profileChecklist.completedCount} of {profileChecklist.totalCount} sections complete</Text></View>
          <MaterialIcons name={showChecklistDetails ? 'expand-less' : 'expand-more'} size={22} color={UI.muted} />
        </TouchableOpacity>
        {showChecklistDetails && <View style={overview.checklist}>{profileChecklist.items.map((item) => <View key={item.key} style={overview.checkItem}><MaterialIcons name={item.done ? 'check' : 'radio-button-unchecked'} size={18} color={UI.primary} /><Text style={overview.secondary}>{item.label}</Text></View>)}</View>}
        <Text style={overview.groupTitle}>Your information</Text>
        <View style={overview.settings}>
          {rows.map((row, index) => <TouchableOpacity key={row.key} accessibilityRole="button" style={[overview.row, index > 0 && overview.divider]} onPress={() => setEditSection(row.key)}>
            <View style={overview.rowIcon}><MaterialIcons name={row.icon} size={22} color={UI.text} /></View>
            <View style={overview.flex}><Text style={overview.rowTitle}>{row.title}</Text><Text style={overview.secondary}>{row.subtitle}</Text></View>
            <MaterialIcons name="chevron-right" size={23} color={UI.muted} />
          </TouchableOpacity>)}
        </View>
        <Text style={overview.groupTitle}>Preferences</Text>
        <TouchableOpacity accessibilityRole="button" style={[overview.settings, overview.row]} onPress={() => setPrivacyModalVisible(true)}>
          <MaterialIcons name="lock-outline" size={23} color={UI.secondary} /><View style={overview.flex}><Text style={overview.rowTitle}>Privacy & notifications</Text><Text style={overview.secondary}>Review communication preferences</Text></View><MaterialIcons name="chevron-right" size={23} color={UI.muted} />
        </TouchableOpacity>
        {!!savedMessage && <Text accessibilityLiveRegion="polite" style={overview.saved}>{savedMessage}</Text>}
        <TouchableOpacity accessibilityRole="button" style={overview.demoAction} onPress={() => openLoginModal('consumer')}><Text style={overview.demoLink}>Switch demo profile</Text></TouchableOpacity>
        <Text style={overview.note}>Demo profile · changes are held for this session, not saved to a real account.</Text>
      </ScrollView>

      <Modal visible={editSection !== null} animationType={Platform.OS === "web" ? "none" : "slide"} presentationStyle="fullScreen" onRequestClose={() => setEditSection(null)}>
        <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
          <View style={overview.modalHeader}><Text style={overview.modalTitle}>{rows.find((row) => row.key === editSection)?.title}</Text><TouchableOpacity accessibilityRole="button" accessibilityLabel="Close profile editor" style={overview.iconButton} onPress={() => setEditSection(null)}><MaterialIcons name="close" size={24} color={UI.text} /></TouchableOpacity></View>
          <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
            {editSection === 'contact' && <>        {/* ================= SECTION 1: CONTACT & VERIFICATION ================= */}
        <View style={styles.sectionHeaderRow}>
          <MaterialIcons name="badge" size={18} color="#122033" />
          <Text style={styles.sectionHeader}>Contact details</Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.label}>Full name</Text>
          <TextInput style={styles.input} value={fullName} onChangeText={setFullName} />

          <Text style={styles.label}>Email Address</Text>
          <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" />

          <Text style={styles.label}>Phone Number</Text>
          <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

          <Text style={styles.label}>Preferred Contact Method</Text>
          <View style={styles.pillSelectorRow}>
            {(["email", "phone", "sms"] as PreferredContactMethod[]).map((m) => (
              <TouchableOpacity
                key={m}
                style={[styles.selectorPill, contactMethod === m && styles.selectorPillActive]}
                onPress={() => setContactMethod(m)}
              >
                <Text style={[styles.selectorPillText, contactMethod === m && styles.selectorPillTextActive]}>
                  {m.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

</>}
            {editSection === 'location' && <>        {/* ================= SECTION 2: COMMUTE & PREFERENCES ================= */}
        <View style={styles.sectionHeaderRow}>
          <MaterialIcons name="location-on" size={18} color="#122033" />
          <Text style={styles.sectionHeader}>Location & preferences</Text>
        </View>

        <View style={styles.formCard}>
          <View style={styles.twoCol}>
            <View style={{ flex: 1.2 }}>
              <Text style={styles.label}>City</Text>
              <TextInput style={styles.input} value={city} onChangeText={setCity} />
            </View>
            <View style={{ flex: 0.8 }}>
              <Text style={styles.label}>State</Text>
              <TextInput style={styles.input} value={state} onChangeText={setState} />
            </View>
          </View>

          <View style={styles.twoCol}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Age</Text>
              <TextInput style={styles.input} value={age} onChangeText={setAge} keyboardType="numeric" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Max Travel (Miles)</Text>
              <TextInput style={styles.input} value={travelMiles} onChangeText={setTravelMiles} keyboardType="numeric" />
            </View>
          </View>

          <Text style={styles.label}>Gender</Text>
          <View style={styles.pillSelectorRow}>
            {(["male", "female", "non_binary"] as Gender[]).map((g) => (
              <TouchableOpacity
                key={g}
                style={[styles.selectorPill, gender === g && styles.selectorPillActive]}
                onPress={() => setGender(g)}
              >
                <Text style={[styles.selectorPillText, gender === g && styles.selectorPillTextActive]}>
                  {g === "non_binary" ? "Non-Binary" : g.charAt(0).toUpperCase() + g.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Living environment</Text>
          <View style={styles.pillSelectorRow}>
            {(["rural", "suburban", "urban"] as LivingEnvironment[]).map((env) => (
              <TouchableOpacity
                key={env}
                style={[styles.selectorPill, living === env && styles.selectorPillActive]}
                onPress={() => setLiving(env)}
              >
                <Text style={[styles.selectorPillText, living === env && styles.selectorPillTextActive]}>
                  {env.charAt(0).toUpperCase() + env.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Preferred Study Setting</Text>
          <View style={styles.pillSelectorRow}>
            {(["in_person", "remote", "hybrid", "no_preference"] as PreferredLocationType[]).map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.selectorPill, locationType === t && styles.selectorPillActive]}
                onPress={() => setLocationType(t)}
              >
                <Text style={[styles.selectorPillText, locationType === t && styles.selectorPillTextActive]}>
                  {t.replace(/_/g, " ").toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

</>}
            {editSection === 'health' && <>        {/* ================= SECTION 3: CLINICAL HEALTH CONTEXT ================= */}
        <View style={styles.sectionHeaderRow}>
          <MaterialIcons name="medical-services" size={18} color="#122033" />
          <Text style={styles.sectionHeader}>Health details</Text>
        </View>

        <View style={styles.formCard}>
          <View style={styles.switchRow}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.switchTitle}>Healthy Volunteer</Text>
              <Text style={styles.switchSubtitle}>
                Volunteer without a diagnosed condition. Final eligibility is reviewed by the study team.
              </Text>
            </View>
            <Switch
              value={isHealthy}
              onValueChange={(val) => {
                setIsHealthy(val);
                if (val) setConditions([]);
              }}
              trackColor={{ false: "#cbd5e1", true: UI.primary }}
            />
          </View>

          <View style={styles.divider} />

          <Text style={styles.label}>Diagnosed Medical Conditions</Text>
          <Text style={styles.fieldHelper}>Select any that apply.</Text>
          <View style={styles.conditionGrid}>
            {COMMON_CONDITIONS.map((cond) => {
              const isSelected = conditions.includes(cond);
              return (
                <TouchableOpacity
                  key={cond}
                  style={[styles.conditionChip, isSelected && styles.conditionChipActive]}
                  onPress={() => toggleCondition(cond)}
                >
                  <MaterialIcons
                    name={isSelected ? "check-circle" : "add-circle-outline"}
                    size={14}
                    color={isSelected ? "#122033" : "#65758A"}
                  />
                  <Text style={[styles.conditionChipText, isSelected && styles.conditionChipTextActive]}>
                    {cond}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.divider} />

          <View style={styles.switchRow}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.switchTitle}>Recent Oral Antibiotics (30 Days)</Text>
              <Text style={styles.switchSubtitle}>Required for biomarker & microbiome clinical exclusions.</Text>
            </View>
            <Switch
              value={recentAntibiotics}
              onValueChange={setRecentAntibiotics}
              trackColor={{ false: "#cbd5e1", true: UI.primary }}
            />
          </View>

          <View style={styles.divider} />

          <Text style={styles.label}>Smoker Status</Text>
          <View style={styles.pillSelectorRow}>
            {(["never", "former", "current"] as const).map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.selectorPill, smokerStatus === s && styles.selectorPillActive]}
                onPress={() => setSmokerStatus(s)}
              >
                <Text style={[styles.selectorPillText, smokerStatus === s && styles.selectorPillTextActive]}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

</>}
            {editSection === 'logistics' && <>        {/* ================= SECTION 4: LOGISTICS & ACCESSIBILITY ================= */}
        <View style={styles.sectionHeaderRow}>
          <MaterialIcons name="accessible" size={18} color="#122033" />
          <Text style={styles.sectionHeader}>Accessibility & support</Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.label}>Transportation Access</Text>
          <View style={styles.pillSelectorRow}>
            {(["personal_vehicle", "public_transit", "rideshare", "needs_assistance"] as TransportationAccess[]).map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.selectorPill, transit === t && styles.selectorPillActive]}
                onPress={() => setTransit(t)}
              >
                <Text style={[styles.selectorPillText, transit === t && styles.selectorPillTextActive]}>
                  {t.replace(/_/g, " ").toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.divider} />

          <View style={styles.switchRow}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.switchTitle}>Caregiver or Partner Accompaniment</Text>
              <Text style={styles.switchSubtitle}>
                A family member or caregiver assists you during clinical trial appointments.
              </Text>
            </View>
            <Switch
              value={hasCaregiver}
              onValueChange={setHasCaregiver}
              trackColor={{ false: "#cbd5e1", true: UI.primary }}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.switchRow}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={styles.switchTitle}>Reliable Smartphone / App Access</Text>
              <Text style={styles.switchSubtitle}>
                Required for decentralized trials that involve wearable sync or daily e-diaries.
              </Text>
            </View>
            <Switch
              value={hasSmartphone}
              onValueChange={setHasSmartphone}
              trackColor={{ false: "#cbd5e1", true: UI.primary }}
            />
          </View>

          <View style={styles.divider} />

          <Text style={styles.label}>Accessibility Needs or Accommodations (Optional)</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Wheelchair ramp, large-print consent forms, elevator access..."
            placeholderTextColor="#94a3b8"
            value={accommodations}
            onChangeText={setAccommodations}
          />
        </View>

</>}
            <TouchableOpacity accessibilityRole="button" style={styles.saveBtn} onPress={handleSave}><Text style={styles.saveBtnText}>Save changes</Text></TouchableOpacity>
            <Text style={overview.note}>Updates apply to this demo session only.</Text>
          </ScrollView>
        </ScreenContainer>
      </Modal>

      <Modal visible={privacyModalVisible} animationType={Platform.OS === "web" ? "none" : "slide"} presentationStyle="fullScreen" onRequestClose={() => setPrivacyModalVisible(false)}>
        <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
          <View style={overview.modalHeader}><Text style={overview.modalTitle}>Privacy & notifications</Text><TouchableOpacity accessibilityRole="button" accessibilityLabel="Close privacy settings" style={overview.iconButton} onPress={() => setPrivacyModalVisible(false)}><MaterialIcons name="close" size={24} color={UI.text} /></TouchableOpacity></View>
          <ScrollView contentContainerStyle={overview.content}>
            <Text style={overview.secondary}>Manage your communication preferences. These demo controls do not send email or SMS.</Text>
            {(['matching_communications', 'transactional_email', 'sms_opt_in', 'marketing_email'] as ConsentType[]).map((type) => {
              const record = myConsents.find((consent) => consent.consentType === type);
              return <View key={type} style={styles.consentRow}><View style={overview.flex}><Text style={styles.consentTitle}>{CONSENT_LABELS[type].title}</Text><Text style={styles.consentDesc}>{CONSENT_LABELS[type].desc}</Text></View><Switch accessibilityLabel={CONSENT_LABELS[type].title} value={Boolean(record?.isGranted)} onValueChange={() => toggleConsent(type)} trackColor={{ false: '#CBD5E1', true: UI.primary }} /></View>;
            })}
            <Text style={overview.groupTitle}>Demo agreement records</Text>
            {(['terms_of_service', 'privacy_policy'] as ConsentType[]).map((type) => {
              const record = myConsents.find((consent) => consent.consentType === type);
              return <View key={type} style={styles.policyRow}><MaterialIcons name="description" size={20} color={UI.secondary} /><View style={overview.flex}><Text style={styles.consentTitle}>{type === 'terms_of_service' ? 'Terms of service' : 'Privacy policy'}</Text><Text style={overview.secondary}>{record?.isGranted ? `Demo record · version ${record.version}` : 'No agreement recorded'}</Text></View></View>;
            })}
            <Text style={overview.note}>Real policy documents and account agreements are not connected in this prototype.</Text>
            <TouchableOpacity style={styles.saveBtn} onPress={() => setPrivacyModalVisible(false)}><Text style={styles.saveBtnText}>Done</Text></TouchableOpacity>
          </ScrollView>
        </ScreenContainer>
      </Modal>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F7F9FC" },
  container: { padding: 16, paddingBottom: 40 },

  headerCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5EBF1",
    shadowColor: "#122033",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    marginBottom: 14,
  },
  headerTop: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#122033",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#ffffff", fontSize: 20, fontWeight: "800" },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  profileName: { fontSize: 18, fontWeight: "800", color: "#122033" },
  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#EAF6FA",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#bae6fd",
  },
  verifiedText: { fontSize: 10, fontWeight: "700", color: "#122033" },
  profileSub: { fontSize: 12, color: "#65758A", marginTop: 2 },
  pillRow: { flexDirection: "row", gap: 6, marginTop: 8 },
  tag: {
    backgroundColor: "#EAF6FA",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  tagText: { fontSize: 10, fontWeight: "700", color: "#526174" },

  /* Passport Completion Card */
  completionCard: {
    backgroundColor: "#ffffff",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E5EBF1",
    marginBottom: 12,
  },
  completionTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  completionTitle: { fontSize: 13, fontWeight: "800", color: "#122033" },
  completionSub: { fontSize: 11, color: "#65758A", marginTop: 1 },
  completionPercent: { fontSize: 18, fontWeight: "900", color: "#122033" },
  progressBarBg: { height: 8, backgroundColor: "#EAF6FA", borderRadius: 4, overflow: "hidden" },
  progressBarFill: { height: "100%", backgroundColor: "#122033", borderRadius: 4 },
  checklistToggleBtn: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 10, paddingTop: 6 },
  checklistToggleText: { fontSize: 11, fontWeight: "700", color: "#122033" },
  checklistList: { marginTop: 10, borderTopWidth: 1, borderTopColor: "#EAF6FA", paddingTop: 8, gap: 8 },
  checklistItem: { flexDirection: "row", alignItems: "flex-start", gap: 8 },
  checklistItemTitle: { fontSize: 12, fontWeight: "700", color: "#334155" },
  checklistItemTitleDone: { color: "#16a34a" },
  checklistItemDesc: { fontSize: 10, color: "#65758A", marginTop: 1 },

  /* Privacy Button */
  privacyBannerBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#E5EBF1",
    padding: 12,
    borderRadius: 12,
    marginBottom: 14,
  },
  privacyBannerTitle: { fontSize: 13, fontWeight: "800", color: "#122033" },
  privacyBannerSub: { fontSize: 11, color: "#65758A", marginTop: 1 },

  personaSwitchSection: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: "#EAF6FA",
    marginBottom: 20,
    shadowColor: "#122033",
    shadowOpacity: 0.03,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 1 },
  },
  personaSectionTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#65758A",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  personaSegmentedRow: { flexDirection: "column", gap: 8 },
  personaPillBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 10,
    borderRadius: 12,
    backgroundColor: "#F7F9FC",
    borderWidth: 1,
    borderColor: "#E5EBF1",
  },
  personaPillBtnActive: {
    backgroundColor: "#EAF6FA",
    borderColor: "#bae6fd",
  },
  personaPillAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#E5EBF1",
    alignItems: "center",
    justifyContent: "center",
  },
  personaPillAvatarActive: {
    backgroundColor: "#122033",
  },
  personaPillAvatarText: { fontSize: 11, fontWeight: "800", color: "#526174" },
  personaPillAvatarTextActive: { color: "#ffffff" },
  personaPillName: { fontSize: 13, fontWeight: "700", color: "#334155" },
  personaPillNameActive: { color: "#122033", fontWeight: "800" },
  personaPillBadge: { fontSize: 11, color: "#65758A", marginTop: 1 },
  personaPillBadgeActive: { color: "#0369a1" },

  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  sectionHeader: { fontSize: 15, fontWeight: "800", color: "#122033" },

  formCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5EBF1",
    marginBottom: 20,
  },
  label: { fontSize: 14, fontWeight: "600", color: "#334155", marginBottom: 6, marginTop: 10 },
  fieldHelper: { fontSize: 11, color: "#65758A", marginBottom: 8 },
  input: {
    backgroundColor: "#F7F9FC",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: "#122033",
    fontWeight: "500",
  },
  twoCol: { flexDirection: "row", gap: 10 },
  pillSelectorRow: { flexDirection: "row", gap: 8, flexWrap: "wrap", marginTop: 4 },
  selectorPill: {
    flex: 1,
    minWidth: "45%",
    backgroundColor: "#F7F9FC",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    paddingVertical: 10,
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 8,
    alignItems: "center",
    marginBottom: 6,
  },
  selectorPillActive: {
    backgroundColor: UI.primary,
    borderColor: UI.primary,
  },
  selectorPillText: { fontSize: 14, fontWeight: "500", color: "#526174" },
  selectorPillTextActive: { color: "#ffffff" },

  switchRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginVertical: 4 },
  switchTitle: { fontSize: 15, fontWeight: "600", color: "#122033" },
  switchSubtitle: { fontSize: 13, color: "#65758A", marginTop: 2, lineHeight: 15 },
  divider: { height: 1, backgroundColor: "#EAF6FA", marginVertical: 14 },

  conditionGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  conditionChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#F7F9FC",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  conditionChipActive: {
    backgroundColor: "#EAF6FA",
    borderColor: "#122033",
  },
  conditionChipText: { fontSize: 12, fontWeight: "600", color: "#526174" },
  conditionChipTextActive: { color: "#122033", fontWeight: "700" },

  saveBtn: {
    backgroundColor: UI.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 26,
    gap: 8,
    shadowColor: "#122033",
    shadowOpacity: 0,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  saveBtnText: { color: "#ffffff", fontSize: 15, fontWeight: "800" },
  footerNote: { textAlign: "center", fontSize: 11, color: "#94a3b8", marginTop: 12 },

  institutionGatewayCard: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E5EBF1",
    marginTop: 16,
    gap: 12,
  },
  institutionGatewayTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: "#122033",
  },
  institutionGatewaySub: {
    fontSize: 11,
    color: "#65758A",
    marginTop: 3,
    lineHeight: 15,
  },
  institutionGatewayBtn: {
    backgroundColor: "#122033",
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: "center",
  },
  institutionGatewayBtnText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#ffffff",
  },

  /* Privacy Modal */
  modalOverlay: { flex: 1, backgroundColor: "rgba(15, 23, 42, 0.6)", justifyContent: "flex-end" },
  modalContent: { backgroundColor: "#ffffff", borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: "85%" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 },
  modalHeaderTitle: { fontSize: 16, fontWeight: "800", color: "#122033" },
  privacyTrustBox: { flexDirection: "row", gap: 10, backgroundColor: "#ecfdf5", padding: 12, borderRadius: 10, marginBottom: 16 },
  privacyTrustTitle: { fontSize: 12, fontWeight: "800", color: "#065f46" },
  privacyTrustDesc: { fontSize: 11, color: "#047857", marginTop: 2, lineHeight: 15 },
  settingsSectionTitle: { fontSize: 13, fontWeight: "800", color: "#122033", marginTop: 10, marginBottom: 8 },
  consentRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#EAF6FA" },
  consentTitle: { fontSize: 15, fontWeight: "700", color: "#334155" },
  consentDesc: { fontSize: 11, color: "#65758A", marginTop: 2, lineHeight: 14 },
  policyRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#EAF6FA" },
  policyTitle: { fontSize: 12, fontWeight: "700", color: "#122033" },
  policyMeta: { fontSize: 10, color: "#65758A", marginTop: 1 },
  closeModalBtn: { backgroundColor: "#122033", paddingVertical: 12, borderRadius: 10, alignItems: "center", marginTop: 18 },
  closeModalBtnText: { color: "#ffffff", fontSize: 14, fontWeight: "800" },
});


const overview = StyleSheet.create({
  content: { padding: UI.gutter, paddingTop: 12, paddingBottom: 32 },
  flex: { flex: 1, minWidth: 0 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingTop: 8, paddingBottom: 28 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: UI.primary, justifyContent: 'center', alignItems: 'center' },
  initials: { fontSize: 25, fontWeight: '600', color: '#FFFFFF' },
  name: { fontSize: 27, fontWeight: '700', letterSpacing: -0.9, lineHeight: 32, color: UI.text },
  secondary: { fontSize: 13, lineHeight: 19, color: UI.secondary, marginTop: 3 },
  completion: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 15, backgroundColor: UI.primarySoft, borderRadius: 14 },
  checklist: { padding: 14, gap: 8 },
  checkItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  groupTitle: { fontSize: 20, lineHeight: 26, letterSpacing: -0.5, fontWeight: '700', color: UI.text, marginTop: 28, marginBottom: 10 },
  settings: { backgroundColor: UI.surface },
  row: { minHeight: 80, paddingHorizontal: 0, paddingVertical: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  rowTitle: { fontSize: 15, lineHeight: 21, fontWeight: '600', color: UI.text },
  rowIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: UI.primarySoft, alignItems: 'center', justifyContent: 'center' },
  divider: { borderTopWidth: 1, borderTopColor: UI.border },
  demoAction: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start', marginTop: 18 },
  demoLink: { fontSize: 14, fontWeight: '600', color: UI.primary },
  note: { fontSize: 12, lineHeight: 19, color: UI.muted, marginTop: 8, marginBottom: 8 },
  saved: { fontSize: 14, lineHeight: 22, color: UI.primary, marginTop: 16 },
  modalHeader: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 20, paddingRight: 10, backgroundColor: UI.surface },
  modalTitle: { flex: 1, fontSize: 22, lineHeight: 28, fontWeight: '600', color: UI.text },
  iconButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
