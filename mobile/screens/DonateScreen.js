import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

// ── Translations ──
const translations = {
  en: {
    appName: 'LHRSEHAT',
    defaultCity: 'Lahore',
    pageTitle: 'Donate',
    pageSubtitle: 'Choose how you want to make a difference in Lahore',
    yourImpact: 'Your Impact',
    livesImpacted: 'lives impacted through your donations',
    bloodTitle: 'Blood Donation',
    bloodSubtitle: 'Donate blood & save lives in Lahore',
    bloodStats: 'donations made',
    organTitle: 'Organ Donation',
    organSubtitle: 'Pledge organs for living & after-death donation',
    organStats: 'Pledge to save lives',
    moneyTitle: 'Money Donation',
    moneySubtitle: 'Help pay hospital bills for patients in need',
    moneyStatsPrefix: 'PKR',
    moneyStatsSuffix: 'donated',
    infoNote:
      'All money donations go to a centralized account managed by verified admins. Hospital bills are paid directly with uploaded proof.',
  },
  ur: {
    appName: 'لاہور صحت',
    defaultCity: 'لاہور',
    pageTitle: 'عطیہ کریں',
    pageSubtitle: 'لاہور میں تبدیلی لانے کا طریقہ منتخب کریں',
    yourImpact: 'آپ کا اثر',
    livesImpacted: 'زندگیاں آپ کے عطیات سے متاثر ہوئیں',
    bloodTitle: 'خون کا عطیہ',
    bloodSubtitle: 'لاہور میں خون عطیہ کریں اور زندگیاں بچائیں',
    bloodStats: 'عطیات کیے گئے',
    organTitle: 'اعضاء کا عطیہ',
    organSubtitle: 'زندگی میں اور موت کے بعد اعضاء عطیہ کرنے کا عہد کریں',
    organStats: 'زندگیاں بچانے کا عہد',
    moneyTitle: 'رقم کا عطیہ',
    moneySubtitle: 'ضرورت مند مریضوں کے ہسپتال کے بل ادا کرنے میں مدد کریں',
    moneyStatsPrefix: 'روپے',
    moneyStatsSuffix: 'عطیہ کیے گئے',
    infoNote:
      'تمام رقم کے عطیات ایک مرکزی اکاؤنٹ میں جاتے ہیں جس کا انتظام تصدیق شدہ ایڈمنز کرتے ہیں۔ ہسپتال کے بل ثبوت کے ساتھ براہ راست ادا کیے جاتے ہیں۔',
  },
};

const DonateScreen = ({ navigation }) => {
  const { user, donationStats, unreadNotifications } = useAuth();

  // ── Language state ──
  const [language, setLanguage] = useState('en');
  const t = translations[language];

  const toggleLanguage = () => setLanguage((prev) => (prev === 'en' ? 'ur' : 'en'));

  const modules = [
    {
      id: 'blood',
      title: t.bloodTitle,
      subtitle: t.bloodSubtitle,
      icon: 'water',
      iconColor: '#ef4444',
      bgColor: '#fef2f2',
      borderColor: '#fecaca',
      screen: 'BloodDonation',
      stats: `${donationStats.totalDonations} ${t.bloodStats}`,
    },
    {
      id: 'organ',
      title: t.organTitle,
      subtitle: t.organSubtitle,
      icon: 'heart',
      iconColor: '#8b5cf6',
      bgColor: '#f5f3ff',
      borderColor: '#ddd6fe',
      screen: 'OrganDonation',
      stats: t.organStats,
    },
    {
      id: 'money',
      title: t.moneyTitle,
      subtitle: t.moneySubtitle,
      icon: 'wallet',
      iconColor: '#0d9488',
      bgColor: '#f0fdfa',
      borderColor: '#99f6e4',
      screen: 'MoneyDonation',
      stats: `${t.moneyStatsPrefix} ${(donationStats.totalAmountDonated || 0).toLocaleString()} ${t.moneyStatsSuffix}`,
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d9488" />

      {/* ===== HEADER (same as HomeScreen) ===== */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerLogo}>
            <Text style={styles.headerLogoText}>L</Text>
          </View>
          <View>
            <Text style={styles.headerTitle}>{t.appName}</Text>
            <View style={styles.headerLocationRow}>
              <Ionicons name="location-sharp" size={12} color="rgba(255,255,255,0.7)" />
              <Text style={styles.headerLocation}>{user?.area || t.defaultCity}</Text>
            </View>
          </View>
        </View>

        <View style={styles.headerRight}>
          {/* Language Toggle Button */}
          <TouchableOpacity style={styles.langButton} onPress={toggleLanguage} activeOpacity={0.7}>
            <Ionicons name="language" size={14} color="#fff" />
            <Text style={styles.langButtonText}>
              {language === 'en' ? 'اردو' : 'EN'}
            </Text>
          </TouchableOpacity>

          {/* Notification Bell — working, real count */}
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

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* ===== PAGE TITLE ===== */}
        <Text style={styles.pageTitle}>{t.pageTitle}</Text>
        <Text style={styles.pageSubtitle}>{t.pageSubtitle}</Text>

        {/* ===== IMPACT BANNER ===== */}
        <View style={styles.impactBanner}>
          <View style={styles.impactIconCircle}>
            <Ionicons name="heart-circle" size={28} color="#fff" />
          </View>
          <View style={styles.impactTextContainer}>
            <Text style={styles.impactTitle}>{t.yourImpact}</Text>
            <Text style={styles.impactSubtitle}>
              {donationStats.livesImpacted || 0} {t.livesImpacted}
            </Text>
          </View>
        </View>

        {/* ===== MODULE CARDS ===== */}
        {modules.map((module) => (
          <TouchableOpacity
            key={module.id}
            style={[styles.moduleCard, { borderColor: module.borderColor }]}
            onPress={() => navigation.navigate(module.screen)}
            activeOpacity={0.7}
          >
            <View style={styles.moduleRow}>
              <View style={[styles.moduleIconCircle, { backgroundColor: module.bgColor }]}>
                <Ionicons name={module.icon} size={28} color={module.iconColor} />
              </View>
              <View style={styles.moduleTextContainer}>
                <Text style={styles.moduleTitle}>{module.title}</Text>
                <Text style={styles.moduleSubtitle}>{module.subtitle}</Text>
                <Text style={[styles.moduleStats, { color: module.iconColor }]}>
                  {module.stats}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color="#ccc" />
            </View>
          </TouchableOpacity>
        ))}

        {/* ===== INFO NOTE ===== */}
        <View style={styles.infoNote}>
          <Ionicons name="information-circle-outline" size={18} color="#888" />
          <Text style={styles.infoNoteText}>{t.infoNote}</Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },

  // ===== HEADER =====
  header: {
    backgroundColor: '#0d9488',
    paddingTop: 50,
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
  headerLocationRow: {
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

  // ── Language Button (same as HomeScreen) ──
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
  scrollContent: {
    padding: 16,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1a1a2e',
    marginBottom: 4,
  },
  pageSubtitle: {
    fontSize: 14,
    color: '#888',
    marginBottom: 20,
  },

  // ===== IMPACT BANNER =====
  impactBanner: {
    backgroundColor: '#0d9488',
    borderRadius: 16,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 14,
  },
  impactIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  impactTextContainer: {
    flex: 1,
  },
  impactTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 2,
  },
  impactSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
  },

  // ===== MODULE CARDS =====
  moduleCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1.5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  moduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moduleIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  moduleTextContainer: {
    flex: 1,
  },
  moduleTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1a1a2e',
    marginBottom: 3,
  },
  moduleSubtitle: {
    fontSize: 13,
    color: '#888',
    marginBottom: 4,
    lineHeight: 18,
  },
  moduleStats: {
    fontSize: 12,
    fontWeight: '600',
  },

  // ===== INFO NOTE =====
  infoNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 14,
    marginTop: 6,
    gap: 10,
  },
  infoNoteText: {
    flex: 1,
    fontSize: 12,
    color: '#888',
    lineHeight: 18,
  },
});

export default DonateScreen;