// screens/PatientCaseDetailScreen.js
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView,
  StatusBar, SafeAreaView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const PatientCaseDetailScreen = ({ navigation, route }) => {
  const { caseData, language: initialLang = 'en' } = route.params || {};
  const [language, setLanguage] = useState(initialLang);
  const tr = (en, ur) => (language === 'en' ? en : ur);
  const toggleLanguage = () => setLanguage((p) => (p === 'en' ? 'ur' : 'en'));

  if (!caseData) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={{ padding: 20 }}>No patient data</Text>
      </SafeAreaView>
    );
  }

  // ✅ Safe field reads (handle both normalized + raw DB fields)
  const name = caseData.name || caseData.patientName || 'Unknown';
  const condition = caseData.condition || caseData.category || caseData.disease || '';
  const hospital = caseData.hospital || caseData.hospitalName || '';
  const raised = caseData.raised ?? caseData.raisedAmount ?? 0;
  const goal = caseData.goal ?? caseData.targetAmount ?? 1;
  const description = caseData.disease || caseData.description || caseData.story || '';
  const contact = caseData.contact || caseData.contactNumber || '';
  const initials =
    caseData.initials ||
    name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  const percentage = Math.min(Math.round((raised / (goal || 1)) * 100), 100);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d9488" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{tr('Patient Details', 'مریض کی تفصیلات')}</Text>
        <TouchableOpacity style={styles.langToggle} onPress={toggleLanguage}>
          <Text style={styles.langToggleText}>{language === 'en' ? 'اردو' : 'English'}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.topBlock}>
          <View style={styles.bigAvatar}>
            <Text style={styles.bigAvatarText}>{initials}</Text>
          </View>
          <Text style={styles.patientName}>{name}</Text>
          {!!condition && <Text style={styles.patientCondition}>{condition}</Text>}
        </View>

        <View style={styles.infoSection}>
          {!!condition && (
            <InfoRow icon="medical" label={tr('Condition', 'حالت')} value={condition} />
          )}
          {!!hospital && (
            <InfoRow icon="business" label={tr('Hospital', 'ہسپتال')} value={hospital} />
          )}
          {!!contact && (
            <InfoRow icon="call" label={tr('Contact', 'رابطہ')} value={contact} />
          )}
        </View>

        {!!description && (
          <View style={styles.descBox}>
            <Text style={styles.descTitle}>🏥 {tr('Case Details', 'کیس کی تفصیل')}</Text>
            <Text style={styles.descText}>{description}</Text>
          </View>
        )}

        <View style={styles.progressBox}>
          <Text style={styles.descTitle}>💰 {tr('Funding Progress', 'فنڈنگ کی پیشرفت')}</Text>
          <View style={styles.progressRow}>
            <Text style={styles.raisedText}>
              {tr('Raised', 'جمع شدہ')}: PKR {raised.toLocaleString()}
            </Text>
            <Text style={styles.percentageText}>{percentage}%</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${percentage}%` }]} />
          </View>
          <Text style={styles.goalText}>
            {tr('Goal', 'ہدف')}: PKR {goal.toLocaleString()}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.donateBtn}
          onPress={() =>
            navigation.navigate('DonationDetails', {
              caseId: caseData._id || caseData.id,
              caseData,
              donationType: 'case',
              language,
            })
          }
        >
          <Ionicons name="heart" size={20} color="#fff" />
          <Text style={styles.donateBtnText}>{tr('Donate Now', 'ابھی عطیہ کریں')}</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const InfoRow = ({ icon, label, value }) => (
  <View style={styles.infoRow}>
    <View style={styles.infoIcon}>
      <Ionicons name={icon} size={18} color="#0d9488" />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { backgroundColor: '#0d9488', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, paddingTop: Platform.OS === 'ios' ? 10 : 14 },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  langToggle: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.25)' },
  langToggleText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  topBlock: { alignItems: 'center', backgroundColor: '#f0fdfa', paddingVertical: 24, borderBottomWidth: 1, borderBottomColor: '#ccfbf1' },
  bigAvatar: { width: 90, height: 90, borderRadius: 45, backgroundColor: '#0d9488', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  bigAvatarText: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
  patientName: { fontSize: 22, fontWeight: 'bold', color: '#1a1a2e' },
  patientCondition: { fontSize: 14, color: '#0d9488', fontWeight: '600', marginTop: 4 },
  infoSection: { padding: 16 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  infoIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#f0fdfa', justifyContent: 'center', alignItems: 'center' },
  infoLabel: { fontSize: 12, color: '#6b7280' },
  infoValue: { fontSize: 15, color: '#1a1a2e', fontWeight: '600', marginTop: 2 },
  descBox: { margin: 16, padding: 14, backgroundColor: '#fffbeb', borderRadius: 12, borderWidth: 1, borderColor: '#fde68a' },
  descTitle: { fontSize: 15, fontWeight: 'bold', color: '#1a1a2e', marginBottom: 8 },
  descText: { fontSize: 14, color: '#374151', lineHeight: 22 },
  progressBox: { marginHorizontal: 16, padding: 14, backgroundColor: '#f0fdfa', borderRadius: 12, borderWidth: 1, borderColor: '#ccfbf1' },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6, marginBottom: 8 },
  raisedText: { fontSize: 14, color: '#0d9488', fontWeight: '700' },
  percentageText: { fontSize: 14, color: '#1a1a2e', fontWeight: '700' },
  progressBarBg: { height: 8, backgroundColor: '#e5e7eb', borderRadius: 4, overflow: 'hidden', marginBottom: 6 },
  progressBarFill: { height: '100%', backgroundColor: '#0d9488', borderRadius: 4 },
  goalText: { fontSize: 12, color: '#6b7280', textAlign: 'right' },
  donateBtn: { margin: 16, backgroundColor: '#0d9488', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 24 },
  donateBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});

export default PatientCaseDetailScreen;