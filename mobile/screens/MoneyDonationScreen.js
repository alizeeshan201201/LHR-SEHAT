// screens/MoneyDonationScreen.js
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
import { useAuth } from '../context/AuthContext';
import { fetchActiveCases } from '../api/moneyDonationApi';

const MoneyDonationScreen = ({ navigation }) => {
  const { user, unreadNotifications = 0 } = useAuth();
  const [language, setLanguage] = useState('en');
  const [activeCases, setActiveCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const t = {
    en: {
      appName: 'LHRSEHAT',
      defaultCity: 'Lahore',
      moneyDonation: 'Money Donation',
      activeCases: 'Active Cases',
      viewAll: 'View All',
      donateNow: 'Donate Now',
      raised: 'Raised',
      goal: 'Goal',
      myDonations: 'My Donations',
      myDonationsSub: 'View your impact',
      charityDonation: 'Donate to LhrSehat Charity',
      charitySub: 'Help us help more patients',
      approvedDonations: 'Approved Donations',
      approvedSub: 'View verified donations',
      noActiveCases: 'No active cases at the moment',
      checkBack: 'Please check back later',
    },
    ur: {
      appName: 'لاہور صحت',
      defaultCity: 'لاہور',
      moneyDonation: 'مالی عطیہ',
      activeCases: 'فعال کیسز',
      viewAll: 'سب دیکھیں',
      donateNow: 'ابھی عطیہ کریں',
      raised: 'جمع شدہ',
      goal: 'ہدف',
      myDonations: 'میرے عطیات',
      myDonationsSub: 'اپنا اثر دیکھیں',
      charityDonation: 'LhrSehat چیریٹی کو عطیہ کریں',
      charitySub: 'مزید مریضوں کی مدد کریں',
      approvedDonations: 'منظور شدہ عطیات',
      approvedSub: 'تصدیق شدہ عطیات دیکھیں',
      noActiveCases: 'فی الحال کوئی فعال کیس نہیں',
      checkBack: 'بعد میں دوبارہ چیک کریں',
    },
  };

  const tr = t[language];
  const toggleLanguage = () => setLanguage((p) => (p === 'en' ? 'ur' : 'en'));

  const loadCases = async () => {
    setLoading(true);
    const cases = await fetchActiveCases();
    setActiveCases(cases);
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      loadCases();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCases();
    setRefreshing(false);
  };

  const handleViewCaseDetails = (caseItem) => {
    navigation.navigate('PatientCaseDetail', {
      caseId: caseItem._id || caseItem.id,
      caseData: caseItem,
      language,
    });
  };

  const handleDonateNow = (caseItem) => {
    navigation.navigate('DonationDetails', {
      caseId: caseItem._id || caseItem.id,
      caseData: caseItem,
      donationType: 'case',
      language,
    });
  };

  const handleCharityDonate = () => {
    navigation.navigate('DonationDetails', {
      donationType: 'charity',
      caseData: {
        name: 'LhrSehat Charity',
        nameUrdu: 'LhrSehat چیریٹی',
      },
      language,
    });
  };

  const handleMyDonations = () => navigation.navigate('MyDonations', { language });
  const handleNotifications = () => navigation.navigate('Notifications');

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor="#0d9488" />

      {/* ===== HEADER (same pattern as HomeScreen / DonateScreen) ===== */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerLogo}>
            <Text style={styles.headerLogoText}>
              {user?.name?.charAt(0)?.toUpperCase() || 'L'}
            </Text>
          </View>
          <View>
            <Text style={styles.headerTitle}>{tr.appName}</Text>
            <View style={styles.locationRow}>
              <Ionicons name="location-sharp" size={12} color="rgba(255,255,255,0.7)" />
              <Text style={styles.headerLocation}>
                {user?.area || tr.defaultCity}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.headerRight}>
          {/* Language Toggle Button (same as other screens) */}
          <TouchableOpacity style={styles.langButton} onPress={toggleLanguage} activeOpacity={0.7}>
            <Ionicons name="language" size={14} color="#fff" />
            <Text style={styles.langButtonText}>
              {language === 'en' ? 'اردو' : 'EN'}
            </Text>
          </TouchableOpacity>

          {/* Notification Bell */}
          <TouchableOpacity style={styles.headerIconButton} onPress={handleNotifications}>
            <Ionicons name="notifications" size={20} color="#fff" />
            {unreadNotifications > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0d9488']} />}
      >
        {/* TITLE */}
        <View style={styles.titleRow}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={28} color="#1a1a2e" />
          </TouchableOpacity>
          <Text style={[styles.pageTitle, language === 'ur' && styles.urduText]}>
            {tr.moneyDonation}
          </Text>
        </View>

        {/* MY DONATIONS BANNER */}
        <TouchableOpacity style={styles.bannerCard} onPress={handleMyDonations}>
          <View style={styles.bannerLeft}>
            <View style={[styles.bannerIcon, { backgroundColor: '#0d9488' }]}>
              <Ionicons name="heart" size={22} color="#fff" />
            </View>
            <View>
              <Text style={styles.bannerTitle}>{tr.myDonations}</Text>
              <Text style={styles.bannerSub}>{tr.myDonationsSub}</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={22} color="#0d9488" />
        </TouchableOpacity>

        {/* CHARITY DONATION BANNER */}
        <TouchableOpacity style={[styles.bannerCard, styles.charityBanner]} onPress={handleCharityDonate}>
          <View style={styles.bannerLeft}>
            <View style={[styles.bannerIcon, { backgroundColor: '#f59e0b' }]}>
              <Ionicons name="gift" size={22} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerTitle}>{tr.charityDonation}</Text>
              <Text style={styles.bannerSub}>{tr.charitySub}</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={22} color="#f59e0b" />
        </TouchableOpacity>

        {/* APPROVED DONATIONS BANNER */}
        <TouchableOpacity
          style={[styles.bannerCard, { borderColor: '#22c55e', backgroundColor: '#f0fdf4' }]}
          onPress={() => navigation.navigate('ApprovedMoneyDonation', { language })}
        >
          <View style={styles.bannerLeft}>
            <View style={[styles.bannerIcon, { backgroundColor: '#22c55e' }]}>
              <Ionicons name="checkmark-done" size={22} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerTitle}>{tr.approvedDonations}</Text>
              <Text style={styles.bannerSub}>{tr.approvedSub}</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={22} color="#22c55e" />
        </TouchableOpacity>

        {/* ACTIVE CASES HEADER */}
        <View style={styles.activeCasesHeader}>
          <Text style={[styles.sectionTitle, language === 'ur' && styles.urduText]}>
            {tr.activeCases}
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('AllActiveCases', { language })}>
            <Text style={styles.viewAllText}>{tr.viewAll} {'>'}</Text>
          </TouchableOpacity>
        </View>

        {/* CASES LIST */}
        {loading ? (
          <ActivityIndicator size="large" color="#0d9488" style={{ marginTop: 30 }} />
        ) : activeCases.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="folder-open-outline" size={64} color="#d1d5db" />
            <Text style={styles.emptyTitle}>{tr.noActiveCases}</Text>
            <Text style={styles.emptySub}>{tr.checkBack}</Text>
          </View>
        ) : (
          activeCases.map((caseItem) => {
            const id = caseItem._id || caseItem.id;
            const raised = caseItem.raised || 0;
            const goal = caseItem.goal || 1;
            const percentage = Math.round((raised / goal) * 100);
            const initials =
              caseItem.initials ||
              (caseItem.patientName || caseItem.name || 'NA')
                .split(' ')
                .map((w) => w[0])
                .slice(0, 2)
                .join('')
                .toUpperCase();

            return (
              <View key={id} style={styles.caseCard}>
                <View style={styles.caseHeader}>
                  <View style={styles.caseAvatar}>
                    <Text style={styles.caseAvatarText}>{initials}</Text>
                  </View>
                  <View style={styles.caseInfo}>
                    <Text style={styles.caseName}>
                      {language === 'en'
                        ? caseItem.patientName || caseItem.name
                        : caseItem.patientNameUrdu || caseItem.nameUrdu || caseItem.patientName}
                    </Text>
                    <Text style={styles.caseCondition}>
                      {language === 'en'
                        ? caseItem.condition
                        : caseItem.conditionUrdu || caseItem.condition}
                    </Text>
                    <Text style={styles.caseHospital}>
                      {language === 'en'
                        ? caseItem.hospital
                        : caseItem.hospitalUrdu || caseItem.hospital}
                    </Text>
                  </View>
                </View>

                <View style={styles.progressRow}>
                  <Text style={styles.raisedText}>
                    {tr.raised}: PKR {raised.toLocaleString()}
                  </Text>
                  <Text style={styles.percentageText}>{percentage}%</Text>
                </View>
                <View style={styles.progressBarBg}>
                  <View style={[styles.progressBarFill, { width: `${Math.min(percentage, 100)}%` }]} />
                </View>
                <Text style={styles.goalText}>
                  {tr.goal}: PKR {goal.toLocaleString()}
                </Text>

                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    style={styles.donateButton}
                    onPress={() => handleDonateNow(caseItem)}
                  >
                    <Ionicons name="heart" size={18} color="#fff" />
                    <Text style={styles.donateButtonText}>{tr.donateNow}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.eyeButton}
                    onPress={() => handleViewCaseDetails(caseItem)}
                  >
                    <Ionicons name="eye-outline" size={22} color="#0d9488" />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },

  // ===== HEADER (matches HomeScreen / DonateScreen exactly) =====
  header: {
    backgroundColor: '#0d9488',
    paddingTop: 16,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerLogo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  headerLogoText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 1,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  headerLocation: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginLeft: 3,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  // Language Button (same pattern across all screens)
  langButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  langButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },

  headerIconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    backgroundColor: '#ef4444',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  notificationBadgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: 'bold',
  },

  // ===== CONTENT =====
  scrollContent: { flex: 1 },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  pageTitle: { fontSize: 24, fontWeight: 'bold', color: '#1a1a2e' },
  urduText: { textAlign: 'right' },

  bannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f0fdfa',
    marginHorizontal: 16,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#0d9488',
    marginBottom: 10,
  },
  charityBanner: {
    backgroundColor: '#fffbeb',
    borderColor: '#f59e0b',
  },
  bannerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  bannerIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerTitle: { fontSize: 15, fontWeight: 'bold', color: '#1a1a2e' },
  bannerSub: { fontSize: 12, color: '#6b7280', marginTop: 2 },

  activeCasesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 12,
  },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#1a1a2e' },
  viewAllText: { color: '#0d9488', fontSize: 14, fontWeight: '600' },

  emptyBox: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  emptyTitle: { fontSize: 16, color: '#6b7280', marginTop: 12, fontWeight: '600' },
  emptySub: { fontSize: 13, color: '#9ca3af', marginTop: 4 },

  caseCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  caseHeader: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  caseAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#d1fae5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  caseAvatarText: { color: '#0d9488', fontSize: 16, fontWeight: 'bold' },
  caseInfo: { flex: 1 },
  caseName: { fontSize: 16, fontWeight: 'bold', color: '#1a1a2e', marginBottom: 2 },
  caseCondition: { fontSize: 14, color: '#0d9488', fontWeight: '600', marginBottom: 2 },
  caseHospital: { fontSize: 13, color: '#6b7280' },

  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  raisedText: { fontSize: 14, color: '#0d9488', fontWeight: '700' },
  percentageText: { fontSize: 14, color: '#1a1a2e', fontWeight: '700' },
  progressBarBg: {
    height: 6,
    backgroundColor: '#e5e7eb',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressBarFill: { height: '100%', backgroundColor: '#0d9488', borderRadius: 3 },
  goalText: { fontSize: 12, color: '#9ca3af', textAlign: 'right', marginBottom: 14 },

  actionsRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  donateButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#0d9488',
    paddingVertical: 12,
    borderRadius: 24,
  },
  donateButtonText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  eyeButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#0d9488',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});

export default MoneyDonationScreen;