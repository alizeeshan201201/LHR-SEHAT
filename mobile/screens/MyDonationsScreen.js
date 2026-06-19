// screens/MyDonationsScreen.js
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { fetchMyDonations } from '../api/moneyDonationApi';

const MyDonationsScreen = ({ navigation, route }) => {
  const { language: initialLang = 'en' } = route.params || {};
  const [language, setLanguage] = useState(initialLang);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const tr = (en, ur) => (language === 'en' ? en : ur);
  const toggleLanguage = () => setLanguage((p) => (p === 'en' ? 'ur' : 'en'));

  const loadDonations = async () => {
    setLoading(true);
    const data = await fetchMyDonations();
    setDonations(data);
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadDonations();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDonations();
    setRefreshing(false);
  };

  const approved = donations.filter((d) => d.status === 'approved');
  const pending = donations.filter((d) => d.status === 'pending');
  const totalDonated = approved.reduce((s, d) => s + (d.amount || 0), 0);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor="#0d9488" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{tr('My Donations', 'میرے عطیات')}</Text>
        <TouchableOpacity style={styles.langToggle} onPress={toggleLanguage}>
          <Text style={styles.langToggleText}>
            {language === 'en' ? 'اردو' : 'English'}
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#0d9488" style={{ marginTop: 60 }} />
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          <View style={styles.impactBanner}>
            <Text style={styles.impactTitle}>🌟 {tr('Your Impact', 'آپ کا اثر')}</Text>
            <Text style={styles.impactSubtitle}>
              {tr('Thank you for making a difference!', 'فرق پیدا کرنے کا شکریہ!')}
            </Text>
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>PKR {totalDonated.toLocaleString()}</Text>
                <Text style={styles.statLabel}>{tr('Total Donated', 'کل عطیہ')}</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{approved.length}</Text>
                <Text style={styles.statLabel}>{tr('Approved', 'منظور شدہ')}</Text>
              </View>
            </View>
          </View>

          {donations.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="heart-outline" size={64} color="#d1d5db" />
              <Text style={styles.emptyTitle}>
                {tr('No donations yet', 'ابھی کوئی عطیہ نہیں')}
              </Text>
              <Text style={styles.emptySub}>
                {tr('Start by making your first donation', 'پہلا عطیہ کرکے شروع کریں')}
              </Text>
            </View>
          ) : (
            <>
              {approved.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>
                    ✅ {tr('Approved Donations', 'منظور شدہ عطیات')} ({approved.length})
                  </Text>
                  {approved.map((d) => (
                    <DonationCard key={d._id} d={d} language={language} tr={tr} approved />
                  ))}
                </View>
              )}

              {pending.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>
                    ⏳ {tr('Pending Approval', 'منظوری کا منتظر')} ({pending.length})
                  </Text>
                  {pending.map((d) => (
                    <DonationCard key={d._id} d={d} language={language} tr={tr} />
                  ))}
                </View>
              )}
            </>
          )}

          <TouchableOpacity
            style={styles.ctaBtn}
            onPress={() => navigation.navigate('MoneyDonation')}
          >
            <Ionicons name="heart" size={20} color="#fff" />
            <Text style={styles.ctaBtnText}>
              {tr('Make Another Donation', 'مزید عطیہ کریں')}
            </Text>
          </TouchableOpacity>
          <View style={{ height: 40 }} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const DonationCard = ({ d, language, tr, approved }) => {
  const date = d.createdAt ? new Date(d.createdAt).toLocaleDateString() : '';
  const name =
    d.donationType === 'charity'
      ? tr('LhrSehat Charity', 'LhrSehat چیریٹی')
      : d.patientName || (d.caseId && d.caseId.patientName) || tr('Patient', 'مریض');
  return (
    <View style={[styles.donationCard, approved ? styles.approvedCard : styles.pendingCard]}>
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.patientName}>{name}</Text>
          <Text style={styles.dateText}>{date}</Text>
        </View>
        <View style={approved ? styles.statusBadgeApproved : styles.statusBadgePending}>
          <Ionicons name={approved ? 'checkmark-circle' : 'time'} size={14} color="#fff" />
          <Text style={styles.statusBadgeText}>
            {approved ? tr('Approved', 'منظور شدہ') : tr('Pending', 'زیر التواء')}
          </Text>
        </View>
      </View>

      <View style={styles.amountRow}>
        <Text style={styles.amountLabel}>{tr('Amount', 'رقم')}:</Text>
        <Text style={styles.amountValue}>PKR {(d.amount || 0).toLocaleString()}</Text>
      </View>
      <View style={styles.tidRow}>
        <Text style={styles.tidLabel}>{tr('Transaction ID', 'ٹرانزیکشن ID')}:</Text>
        <Text style={styles.tidValue}>{d.transactionId}</Text>
      </View>
      <View style={styles.tidRow}>
        <Text style={styles.tidLabel}>{tr('Type', 'قسم')}:</Text>
        <Text style={styles.tidValue}>
          {d.donationType === 'charity'
            ? tr('Charity', 'چیریٹی')
            : tr('Patient Case', 'مریض')}
        </Text>
      </View>

      {approved && (
        <View style={styles.impactBox}>
          <Ionicons name="heart" size={14} color="#0d9488" />
          <Text style={styles.impactText}>
            {language === 'en'
              ? d.impact || 'Thank you for your contribution!'
              : d.impactUrdu || 'آپ کے تعاون کا شکریہ!'}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    backgroundColor: '#0d9488',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
  },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  langToggle: {
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  langToggleText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  impactBanner: {
    margin: 16, padding: 18,
    backgroundColor: '#0d9488',
    borderRadius: 16,
  },
  impactTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  impactSubtitle: { color: '#ccfbf1', fontSize: 13, marginTop: 4, marginBottom: 16 },
  statsRow: { flexDirection: 'row', gap: 12 },
  statBox: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 14, borderRadius: 12,
    alignItems: 'center',
  },
  statValue: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  statLabel: { color: '#ccfbf1', fontSize: 12, marginTop: 4 },
  section: { paddingHorizontal: 16, paddingTop: 10 },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', color: '#1a1a2e', marginBottom: 12 },
  emptyBox: { alignItems: 'center', paddingVertical: 40 },
  emptyTitle: { fontSize: 16, color: '#6b7280', marginTop: 12, fontWeight: '600' },
  emptySub: { fontSize: 13, color: '#9ca3af', marginTop: 4 },
  donationCard: {
    backgroundColor: '#fff',
    borderRadius: 14, padding: 14,
    marginBottom: 12, borderWidth: 1,
  },
  approvedCard: { borderColor: '#86efac', backgroundColor: '#f0fdf4' },
  pendingCard: { borderColor: '#fde68a', backgroundColor: '#fffbeb' },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  patientName: { fontSize: 16, fontWeight: 'bold', color: '#1a1a2e' },
  dateText: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  statusBadgeApproved: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#10b981',
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgePending: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#f59e0b',
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 12,
  },
  statusBadgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  amountRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  amountLabel: { fontSize: 13, color: '#6b7280' },
  amountValue: { fontSize: 16, fontWeight: 'bold', color: '#0d9488' },
  tidRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  tidLabel: { fontSize: 12, color: '#6b7280' },
  tidValue: { fontSize: 12, color: '#1a1a2e', fontWeight: '600' },
  impactBox: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#fff',
    padding: 8, borderRadius: 8, marginTop: 8,
  },
  impactText: { fontSize: 12, color: '#0d9488', fontWeight: '600', flex: 1 },
  ctaBtn: {
    margin: 16, backgroundColor: '#0d9488',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 14, borderRadius: 24,
  },
  ctaBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});

export default MyDonationsScreen;