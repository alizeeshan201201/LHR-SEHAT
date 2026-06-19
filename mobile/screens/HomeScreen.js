import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Linking,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import EmergencyScreen from './EmergencyScreen';

const API_BASE = 'http://192.168.100.10:5000';

// ── Translations ──
const translations = {
  en: {
    appName: 'LHRSEHAT',
    defaultCity: 'Lahore',
    goodMorning: 'Good Morning',
    goodAfternoon: 'Good Afternoon',
    goodEvening: 'Good Evening',
    goodNight: 'Good Night',
    howFeeling: 'How are you feeling today?',
    heroTitle: 'Your Health, Our Priority',
    heroSubtitle: "Lahore's complete healthcare ecosystem",
    checkSymptoms: 'Check Symptoms',
    myContribution: 'My Contribution',
    donations: 'Donations',
    livesSaved: 'Lives Saved',
    reliability: 'Reliability',
    quickActions: 'Quick Actions',
    qaBlood: 'Blood\nDonation',
    qaOrgan: 'Organ\nDonation',
    qaMoney: 'Money\nDonation',
    qaSymptoms: 'Check\nSymptoms',
    qaHospitals: 'Nearby\nHospitals',
    qaBlogs: 'Health\nBlogs',
    urgentBlood: 'Urgent Blood Requests',
    viewAll: 'View All ›',
    noUrgent: 'No urgent requests right now',
    needed: 'needed',
    communityImpact: 'Community Impact',
    bloodUnits: 'Blood Units',
    activeDonors: 'Active Donors',
    healthAlerts: 'Health Alerts',
    noAlerts: 'No active health alerts',
    emergencyTitle: '🚨 Emergency Numbers - Lahore',
    rescue: 'Rescue',
    edhi: 'Edhi',
    police: 'Police',
    critical: 'Critical',
    urgent: 'Urgent',
    justNow: 'Just now',
  },
  ur: {
    appName: 'لاہور صحت',
    defaultCity: 'لاہور',
    goodMorning: 'صبح بخیر',
    goodAfternoon: 'دوپہر بخیر',
    goodEvening: 'شام بخیر',
    goodNight: 'شب بخیر',
    howFeeling: 'آج آپ کیسا محسوس کر رہے ہیں؟',
    heroTitle: 'آپ کی صحت، ہماری ترجیح',
    heroSubtitle: 'لاہور کا مکمل صحت کا نظام',
    checkSymptoms: 'علامات چیک کریں',
    myContribution: 'میرا حصہ',
    donations: 'عطیات',
    livesSaved: 'بچائی گئی زندگیاں',
    reliability: 'قابل اعتماد',
    quickActions: 'فوری اقدامات',
    qaBlood: 'خون کا\nعطیہ',
    qaOrgan: 'عضو کا\nعطیہ',
    qaMoney: 'رقم کا\nعطیہ',
    qaSymptoms: 'علامات\nچیک کریں',
    qaHospitals: 'قریبی\nہسپتال',
    qaBlogs: 'صحت کے\nبلاگز',
    urgentBlood: 'فوری خون کی درخواستیں',
    viewAll: 'سب دیکھیں ›',
    noUrgent: 'ابھی کوئی فوری درخواست نہیں',
    needed: 'درکار',
    communityImpact: 'کمیونٹی کا اثر',
    bloodUnits: 'خون کے یونٹ',
    activeDonors: 'فعال عطیہ دہندگان',
    healthAlerts: 'صحت کے انتباہات',
    noAlerts: 'کوئی فعال صحت انتباہ نہیں',
    emergencyTitle: '🚨 ہنگامی نمبر - لاہور',
    rescue: 'ریسکیو',
    edhi: 'ایدھی',
    police: 'پولیس',
    critical: 'انتہائی ضروری',
    urgent: 'ضروری',
    justNow: 'ابھی',
  },
};

const HomeScreen = ({ navigation }) => {
  const {
    user,
    donationStats,
    reliabilityScore,
    bloodGroup,
    unreadNotifications,
    getCommunityStats,
    getUrgentBloodRequests,
    getHealthAlerts,
  } = useAuth();

  // ── Language state ──
  const [language, setLanguage] = useState('en');
  const t = translations[language];

  const toggleLanguage = () => setLanguage((prev) => (prev === 'en' ? 'ur' : 'en'));

  const [emergencyVisible, setEmergencyVisible] = useState(false);
  const [communityStats, setCommunityStats] = useState({
    bloodUnits: 0,
    livesSaved: 0,
    activeDonors: 0,
  });
  const [urgentRequests, setUrgentRequests] = useState([]);
  const [healthAlerts, setHealthAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [stats, urgent, alerts] = await Promise.all([
        getCommunityStats(),
        getUrgentBloodRequests(),
        getHealthAlerts(),
      ]);
      if (stats) setCommunityStats(stats);
      if (urgent) setUrgentRequests(urgent.slice(0, 3));
      if (alerts) setHealthAlerts(alerts.slice(0, 3));
    } catch (err) {
      console.log('Home load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);
  useFocusEffect(useCallback(() => { loadData(); }, []));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t.goodMorning;
    if (hour < 17) return t.goodAfternoon;
    if (hour < 21) return t.goodEvening;
    return t.goodNight;
  };

  const getFirstName = () => {
    if (!user?.name) return language === 'en' ? 'User' : 'صارف';
    return user.name.split(' ')[0];
  };

  const formatTimeAgo = (date) => {
    if (!date) return '';
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    const hrs = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 1) return t.justNow;
    if (language === 'ur') {
      if (mins < 60) return `${mins} منٹ پہلے`;
      if (hrs < 24) return `${hrs} گھنٹے پہلے`;
      return `${days} دن پہلے`;
    }
    if (mins < 60) return `${mins}m ago`;
    if (hrs < 24) return `${hrs}h ago`;
    return `${days}d ago`;
  };

  const quickActions = [
    {
      id: 1,
      title: t.qaBlood,
      icon: 'water',
      color: '#ef4444',
      bgColor: '#fef2f2',
      onPress: () => navigation.navigate('DonateTab', { screen: 'BloodDonation', params: { fromHome: true } }),
    },
    {
      id: 2,
      title: t.qaOrgan,
      icon: 'heart',
      color: '#8b5cf6',
      bgColor: '#f5f3ff',
      onPress: () => navigation.navigate('DonateTab', { screen: 'OrganDonation', params: { fromHome: true } }),
    },
    {
      id: 3,
      title: t.qaMoney,
      icon: 'wallet',
      color: '#0d9488',
      bgColor: '#f0fdfa',
      onPress: () => navigation.navigate('DonateTab', { screen: 'MoneyDonation', params: { fromHome: true } }),
    },
    {
      id: 4,
      title: t.qaSymptoms,
      icon: 'fitness',
      color: '#f59e0b',
      bgColor: '#fffbeb',
      onPress: () => navigation.navigate('SymptomsTab'),
    },
    {
      id: 5,
      title: t.qaHospitals,
      icon: 'business',
      color: '#2563eb',
      bgColor: '#eff6ff',
      onPress: () => navigation.navigate('HospitalsTab'),
    },
    {
      id: 6,
      title: t.qaBlogs,
      icon: 'newspaper',
      color: '#7c3aed',
      bgColor: '#f3e8ff',
      onPress: () => navigation.navigate('Blogs'),
    },
  ];

  const sevColor = (sev) => {
    if (sev === 'critical' || sev === 'high') return { c: '#ef4444', bg: '#fef2f2' };
    if (sev === 'medium') return { c: '#f59e0b', bg: '#fffbeb' };
    return { c: '#0d9488', bg: '#f0fdfa' };
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d9488" />

      <EmergencyScreen
        visible={emergencyVisible}
        onClose={() => setEmergencyVisible(false)}
        navigation={navigation}
      />

      {/* ── HEADER ── */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerLogo}>
            <Text style={styles.headerLogoText}>L</Text>
          </View>
          <View>
            <Text style={styles.headerTitle}>{t.appName}</Text>
            <View style={styles.locationRow}>
              <Ionicons name="location-sharp" size={12} color="rgba(255,255,255,0.7)" />
              <Text style={styles.headerLocation}>{user?.area || t.defaultCity}</Text>
            </View>
          </View>
        </View>

        <View style={styles.headerRight}>
          {/* ── Language Toggle Button ── */}
          <TouchableOpacity style={styles.langButton} onPress={toggleLanguage} activeOpacity={0.7}>
            <Ionicons name="language" size={14} color="#fff" />
            <Text style={styles.langButtonText}>
              {language === 'en' ? 'اردو' : 'EN'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.headerIconButton}
            onPress={() => navigation.navigate('Notifications')}
          >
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
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0d9488']} />
        }
      >
        {/* GREETING */}
        <View style={styles.greetingSection}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greetingText}>
              {getGreeting()}, {getFirstName()}! 👋
            </Text>
            <Text style={styles.greetingSubtext}>{t.howFeeling}</Text>
          </View>
          {bloodGroup && (
            <View style={styles.bloodGroupBadge}>
              <Ionicons name="water" size={14} color="#ef4444" />
              <Text style={styles.bloodGroupText}>{bloodGroup}</Text>
            </View>
          )}
        </View>

        {/* HERO BANNER */}
        <View style={styles.heroBanner}>
          <View style={styles.heroContent}>
            <Text style={styles.heroTitle}>{t.heroTitle}</Text>
            <Text style={styles.heroSubtitle}>{t.heroSubtitle}</Text>
            <TouchableOpacity
              style={styles.heroButton}
              onPress={() => navigation.navigate('SymptomsTab')}
            >
              <Text style={styles.heroButtonText}>{t.checkSymptoms}</Text>
              <Ionicons name="arrow-forward" size={16} color="#0d9488" />
            </TouchableOpacity>
          </View>
          <View style={styles.heroIconContainer}>
            <Ionicons name="fitness" size={50} color="#fff" />
          </View>
        </View>

        {/* MY CONTRIBUTION */}
        {donationStats.totalDonations > 0 && (
          <View style={styles.myStatsCard}>
            <View style={styles.myStatsHeader}>
              <Ionicons name="stats-chart" size={18} color="#0d9488" />
              <Text style={styles.myStatsTitle}>{t.myContribution}</Text>
            </View>
            <View style={styles.myStatsRow}>
              <View style={styles.myStatItem}>
                <Text style={styles.myStatValue}>{donationStats.totalDonations}</Text>
                <Text style={styles.myStatLabel}>{t.donations}</Text>
              </View>
              <View style={styles.myStatDivider} />
              <View style={styles.myStatItem}>
                <Text style={styles.myStatValue}>{donationStats.livesImpacted}</Text>
                <Text style={styles.myStatLabel}>{t.livesSaved}</Text>
              </View>
              <View style={styles.myStatDivider} />
              <View style={styles.myStatItem}>
                <Text style={styles.myStatValue}>{reliabilityScore}%</Text>
                <Text style={styles.myStatLabel}>{t.reliability}</Text>
              </View>
            </View>
          </View>
        )}

        {/* QUICK ACTIONS */}
        <Text style={styles.sectionTitle}>{t.quickActions}</Text>
        <View style={styles.quickActionsGrid}>
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.id}
              style={styles.quickActionCard}
              activeOpacity={0.7}
              onPress={action.onPress}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: action.bgColor }]}>
                <Ionicons name={action.icon} size={26} color={action.color} />
              </View>
              <Text style={styles.quickActionText}>{action.title}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* URGENT BLOOD REQUESTS */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="alert-circle" size={20} color="#ef4444" />
            <Text style={styles.sectionTitleRed}>{t.urgentBlood}</Text>
          </View>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('DonateTab', {
                screen: 'BloodDonation',
                params: { fromHome: true },
              })
            }
          >
            <Text style={styles.viewAllText}>{t.viewAll}</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color="#ef4444" />
          </View>
        ) : urgentRequests.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="checkmark-circle-outline" size={32} color="#cbd5e1" />
            <Text style={styles.emptyText}>{t.noUrgent}</Text>
          </View>
        ) : (
          urgentRequests.map((req) => (
            <TouchableOpacity
              key={req.id}
              style={styles.urgentCard}
              activeOpacity={0.7}
              onPress={() =>
                navigation.navigate('DonateTab', {
                  screen: 'BloodDonation',
                  params: { fromHome: true },
                })
              }
            >
              <View style={styles.urgentLeft}>
                <View style={styles.urgentBloodCircle}>
                  <Text style={styles.urgentBloodText}>{req.bloodGroup}</Text>
                </View>
                <View style={styles.urgentInfo}>
                  <Text style={styles.urgentHospital} numberOfLines={1}>
                    {req.bloodGroup} {t.needed} · {req.hospital}
                  </Text>
                  <View style={styles.urgentMeta}>
                    <Ionicons name="time-outline" size={12} color="#888" />
                    <Text style={styles.urgentMetaText}>{formatTimeAgo(req.createdAt)}</Text>
                    <Ionicons
                      name="location-outline"
                      size={12}
                      color="#888"
                      style={{ marginLeft: 8 }}
                    />
                    <Text style={styles.urgentMetaText} numberOfLines={1}>
                      {req.area}
                    </Text>
                  </View>
                </View>
              </View>
              <View
                style={[
                  styles.urgencyBadge,
                  { backgroundColor: req.urgency === 'Critical' ? '#fef2f2' : '#fffbeb' },
                ]}
              >
                <Text
                  style={[
                    styles.urgencyText,
                    { color: req.urgency === 'Critical' ? '#ef4444' : '#f59e0b' },
                  ]}
                >
                  {req.urgency === 'Critical' ? t.critical : t.urgent}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}

        {/* COMMUNITY IMPACT */}
        <Text style={[styles.sectionTitle, { marginTop: 8 }]}>{t.communityImpact}</Text>
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#fef2f2' }]}>
              <Ionicons name="water" size={20} color="#ef4444" />
            </View>
            <Text style={styles.statValue}>{communityStats.bloodUnits.toLocaleString()}</Text>
            <Text style={styles.statLabel}>{t.bloodUnits}</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#f0fdfa' }]}>
              <Ionicons name="heart" size={20} color="#0d9488" />
            </View>
            <Text style={styles.statValue}>{communityStats.livesSaved.toLocaleString()}</Text>
            <Text style={styles.statLabel}>{t.livesSaved}</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#f5f3ff' }]}>
              <Ionicons name="people" size={20} color="#7c3aed" />
            </View>
            <Text style={styles.statValue}>{communityStats.activeDonors.toLocaleString()}</Text>
            <Text style={styles.statLabel}>{t.activeDonors}</Text>
          </View>
        </View>

        {/* HEALTH ALERTS */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{t.healthAlerts}</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Blogs')}>
            <Text style={styles.viewAllText}>{t.viewAll}</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color="#0d9488" />
          </View>
        ) : healthAlerts.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="newspaper-outline" size={32} color="#cbd5e1" />
            <Text style={styles.emptyText}>{t.noAlerts}</Text>
          </View>
        ) : (
          healthAlerts.map((alert) => {
            const col = sevColor(alert.severity);
            return (
              <TouchableOpacity
                key={alert._id}
                style={[styles.alertCard, { borderLeftColor: col.c }]}
                activeOpacity={0.7}
                onPress={() => navigation.navigate('BlogDetail', { blogId: alert._id })}
              >
                <View style={[styles.alertIcon, { backgroundColor: col.bg }]}>
                  <Ionicons
                    name={
                      alert.severity === 'critical' || alert.severity === 'high'
                        ? 'alert-circle'
                        : alert.severity === 'medium'
                        ? 'warning'
                        : 'information-circle'
                    }
                    size={22}
                    color={col.c}
                  />
                </View>
                <Text style={styles.alertText} numberOfLines={2}>
                  {alert.title}
                </Text>
                <Ionicons name="chevron-forward" size={20} color="#ccc" />
              </TouchableOpacity>
            );
          })
        )}

        {/* EMERGENCY NUMBERS */}
        <View style={styles.emergencyCard}>
          <Text style={styles.emergencyTitle}>{t.emergencyTitle}</Text>
          <View style={styles.emergencyNumbers}>
            <TouchableOpacity style={styles.emergencyNumberItem} onPress={() => Linking.openURL('tel:1122')}>
              <View style={[styles.emergencyNumberIcon, { backgroundColor: '#fef2f2' }]}>
                <Ionicons name="car" size={18} color="#ef4444" />
              </View>
              <View>
                <Text style={styles.emergencyNumberLabel}>{t.rescue}</Text>
                <Text style={styles.emergencyNumberValue}>1122</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.emergencyNumberItem} onPress={() => Linking.openURL('tel:115')}>
              <View style={[styles.emergencyNumberIcon, { backgroundColor: '#f0fdfa' }]}>
                <Ionicons name="medkit" size={18} color="#0d9488" />
              </View>
              <View>
                <Text style={styles.emergencyNumberLabel}>{t.edhi}</Text>
                <Text style={styles.emergencyNumberValue}>115</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.emergencyNumberItem} onPress={() => Linking.openURL('tel:15')}>
              <View style={[styles.emergencyNumberIcon, { backgroundColor: '#eff6ff' }]}>
                <Ionicons name="shield" size={18} color="#2563eb" />
              </View>
              <View>
                <Text style={styles.emergencyNumberLabel}>{t.police}</Text>
                <Text style={styles.emergencyNumberValue}>15</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* EMERGENCY FAB */}
      <TouchableOpacity
        style={styles.emergencyFab}
        activeOpacity={0.8}
        onPress={() => setEmergencyVisible(true)}
      >
        <Ionicons name="alert-circle" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: {
    backgroundColor: '#0d9488',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerLogo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  headerLogoText: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff', letterSpacing: 1 },
  locationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  headerLocation: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginLeft: 3 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },

  /* ── Language Button ── */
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
  langButtonText: { color: '#fff', fontSize: 12, fontWeight: '700' },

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
  notificationBadgeText: { color: '#fff', fontSize: 9, fontWeight: 'bold' },

  scrollContent: { padding: 16 },
  greetingSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  greetingText: { fontSize: 22, fontWeight: 'bold', color: '#1a1a2e', marginBottom: 2 },
  greetingSubtext: { fontSize: 14, color: '#888' },
  bloodGroupBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    gap: 4,
  },
  bloodGroupText: { fontSize: 14, fontWeight: '700', color: '#ef4444' },

  heroBanner: {
    backgroundColor: '#0d9488',
    borderRadius: 16,
    padding: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#0d9488',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  heroContent: { flex: 1, marginRight: 16 },
  heroTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 6 },
  heroSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: 14 },
  heroButton: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  heroButtonText: { color: '#0d9488', fontWeight: '600', fontSize: 13 },
  heroIconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  myStatsCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  myStatsHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  myStatsTitle: { fontSize: 16, fontWeight: 'bold', color: '#1a1a2e' },
  myStatsRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  myStatItem: { alignItems: 'center' },
  myStatValue: { fontSize: 22, fontWeight: 'bold', color: '#0d9488', marginBottom: 2 },
  myStatLabel: { fontSize: 12, color: '#888', textAlign: 'center' },
  myStatDivider: { width: 1, height: 36, backgroundColor: '#f0f0f0' },

  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1a1a2e', marginBottom: 14 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 },
  sectionTitleRed: { fontSize: 17, fontWeight: 'bold', color: '#ef4444', flexShrink: 1 },
  viewAllText: { color: '#0d9488', fontSize: 14, fontWeight: '600' },

  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  quickActionCard: {
    width: '31%',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    lineHeight: 16,
  },

  urgentCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#fecaca',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  urgentLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  urgentBloodCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  urgentBloodText: { fontSize: 14, fontWeight: 'bold', color: '#fff' },
  urgentInfo: { flex: 1 },
  urgentHospital: { fontSize: 14, fontWeight: '600', color: '#1a1a2e', marginBottom: 4 },
  urgentMeta: { flexDirection: 'row', alignItems: 'center' },
  urgentMetaText: { fontSize: 12, color: '#888', marginLeft: 3 },
  urgencyBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, marginLeft: 8 },
  urgencyText: { fontSize: 11, fontWeight: '700' },

  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statCard: {
    width: '31%',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: { fontSize: 20, fontWeight: 'bold', color: '#1a1a2e', marginBottom: 2 },
  statLabel: { fontSize: 11, color: '#888', textAlign: 'center' },

  alertCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  alertIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  alertText: { flex: 1, fontSize: 14, color: '#333', fontWeight: '500' },

  loadingBox: { paddingVertical: 20, alignItems: 'center' },
  emptyBox: {
    paddingVertical: 24,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    borderStyle: 'dashed',
  },
  emptyText: { marginTop: 6, fontSize: 13, color: '#888' },

  emergencyCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    marginTop: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  emergencyTitle: { fontSize: 16, fontWeight: 'bold', color: '#1a1a2e', marginBottom: 14 },
  emergencyNumbers: { flexDirection: 'row', justifyContent: 'space-between' },
  emergencyNumberItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  emergencyNumberIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emergencyNumberLabel: { fontSize: 11, color: '#888' },
  emergencyNumberValue: { fontSize: 16, fontWeight: 'bold', color: '#1a1a2e' },

  emergencyFab: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#ef4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
});

export default HomeScreen;