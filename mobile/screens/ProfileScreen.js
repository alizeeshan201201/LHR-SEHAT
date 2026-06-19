import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StatusBar,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

// ── Translations ──
const translations = {
  en: {
    appName: 'LHRSEHAT',
    defaultCity: 'Lahore',
    defaultUser: 'User',

    // Profile Card
    editProfile: 'Edit Profile',

    // Stats
    bloodDonation: 'Blood Donation',
    myPledges: 'My Pledges',
    totalDonated: 'Total Donated',

    // Blood Donation Card
    bloodDonationTitle: 'Blood Donation',
    lastDonation: 'Last Donation',
    nextEligibleDate: 'Next Eligible Date',
    reliabilityScore: 'Reliability Score',
    na: 'N/A',

    // Menu
    notifications: 'Notifications',
    emergencyContacts: 'Emergency Contacts',
    changePassword: 'Change Password',

    // Logout
    logout: 'Logout',
    logoutConfirm: 'Are you sure you want to logout?',
    cancel: 'Cancel',

    // Footer
    memberSince: 'Member since',
  },
  ur: {
    appName: 'لاہور صحت',
    defaultCity: 'لاہور',
    defaultUser: 'صارف',

    // Profile Card
    editProfile: 'پروفائل میں ترمیم',

    // Stats
    bloodDonation: 'خون کا عطیہ',
    myPledges: 'میرے عہد',
    totalDonated: 'کل عطیہ',

    // Blood Donation Card
    bloodDonationTitle: 'خون کا عطیہ',
    lastDonation: 'آخری عطیہ',
    nextEligibleDate: 'اگلی اہلیت کی تاریخ',
    reliabilityScore: 'قابل اعتماد سکور',
    na: 'دستیاب نہیں',

    // Menu
    notifications: 'اطلاعات',
    emergencyContacts: 'ہنگامی رابطے',
    changePassword: 'پاس ورڈ تبدیل کریں',

    // Logout
    logout: 'لاگ آؤٹ',
    logoutConfirm: 'کیا آپ واقعی لاگ آؤٹ کرنا چاہتے ہیں؟',
    cancel: 'منسوخ',

    // Footer
    memberSince: 'رکن بنے',
  },
};

const ProfileScreen = ({ navigation }) => {
  const {
    user,
    logout,
    refreshUser,
    donationStats,
    pledgeStats,
    reliabilityScore,
    bloodGroup,
    unreadNotifications,
  } = useAuth();

  // ── Language ──
  const [language, setLanguage] = useState('en');
  const t = translations[language];
  const toggleLanguage = () => setLanguage((p) => (p === 'en' ? 'ur' : 'en'));

  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadProfile();
    });
    return unsubscribe;
  }, [navigation]);

  const loadProfile = async () => {
    setLoadingProfile(true);
    await refreshUser();
    setLoadingProfile(false);
  };

  // ==================== HANDLERS ====================
  const handleLogout = () => {
    Alert.alert(t.logout, t.logoutConfirm, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.logout,
        style: 'destructive',
        onPress: async () => await logout(),
      },
    ]);
  };

  // ==================== HELPERS ====================
  const formatDate = (dateString) => {
    if (!dateString) return t.na;
    return new Date(dateString).toLocaleDateString(
      language === 'ur' ? 'ur-PK' : 'en-US',
      {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }
    );
  };

  const formatCurrency = (amount) => {
    if (!amount) return '0';
    if (amount >= 1000) {
      return amount.toLocaleString();
    }
    return amount.toString();
  };

  const getMemberSince = () => {
    if (!user?.createdAt) return '';
    return new Date(user.createdAt).toLocaleDateString(
      language === 'ur' ? 'ur-PK' : 'en-US',
      {
        year: 'numeric',
        month: 'short',
      }
    );
  };

  // ==================== RENDER ====================
  if (loadingProfile && !user) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0d9488" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d9488" />

      {/* ==================== HEADER (matches HomeScreen) ==================== */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerLogo}>
            <Text style={styles.headerLogoText}>L</Text>
          </View>
          <View>
            <Text style={styles.headerTitle}>{t.appName}</Text>
            <View style={styles.headerLocationRow}>
              <Ionicons name="location-sharp" size={12} color="rgba(255,255,255,0.7)" />
              <Text style={styles.headerLocation}>
                {user?.area || t.defaultCity}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.headerRight}>
          {/* Language Toggle (same as HomeScreen) */}
          <TouchableOpacity style={styles.langButton} onPress={toggleLanguage} activeOpacity={0.7}>
            <Ionicons name="language" size={14} color="#fff" />
            <Text style={styles.langButtonText}>
              {language === 'en' ? 'اردو' : 'EN'}
            </Text>
          </TouchableOpacity>

          {/* Notification Bell */}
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
      >
        {/* ==================== PROFILE CARD ==================== */}
        <View style={styles.profileCard}>
          <View style={styles.profileRow}>
            <View style={styles.avatarContainer}>
              {user?.profileImage ? (
                <Image
                  source={{ uri: user.profileImage }}
                  style={styles.avatarImage}
                />
              ) : (
                <View style={styles.avatar}>
                  <Ionicons name="person" size={32} color="#0d9488" />
                </View>
              )}
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{user?.name || t.defaultUser}</Text>
              <Text style={styles.profileEmail}>{user?.email || ''}</Text>
              <View style={styles.profileBadges}>
                {bloodGroup && (
                  <View style={styles.bloodBadge}>
                    <Ionicons name="water" size={12} color="#ef4444" />
                    <Text style={styles.bloodBadgeText}>{bloodGroup}</Text>
                  </View>
                )}
                <View style={styles.reliabilityBadge}>
                  <Ionicons name="shield-checkmark" size={12} color="#0d9488" />
                  <Text style={styles.reliabilityBadgeText}>
                    {reliabilityScore}%
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Edit Profile Button */}
          <TouchableOpacity
            style={styles.editProfileButton}
            onPress={() => navigation.navigate('EditProfile')}
          >
            <Ionicons name="create-outline" size={16} color="#0d9488" />
            <Text style={styles.editProfileText}>{t.editProfile}</Text>
          </TouchableOpacity>
        </View>

        {/* ==================== STATS CARDS ==================== */}
        <View style={styles.statsRow}>
          {/* Blood Donations */}
          <View style={styles.statCard}>
            <View style={[styles.statIconCircle, { backgroundColor: '#fef2f2' }]}>
              <Ionicons name="water" size={20} color="#ef4444" />
            </View>
            <Text style={styles.statNumber}>{donationStats.totalDonations}</Text>
            <Text style={styles.statLabel}>{t.bloodDonation}</Text>
          </View>

          {/* My Pledges */}
          <View style={styles.statCard}>
            <View style={[styles.statIconCircle, { backgroundColor: '#f0fdf4' }]}>
              <Ionicons name="heart" size={20} color="#22c55e" />
            </View>
            <Text style={styles.statNumber}>{pledgeStats.totalPledges}</Text>
            <Text style={styles.statLabel}>{t.myPledges}</Text>
          </View>

          {/* Total Donated */}
          <View style={styles.statCard}>
            <View style={[styles.statIconCircle, { backgroundColor: '#f0f9ff' }]}>
              <Ionicons name="wallet" size={20} color="#0ea5e9" />
            </View>
            <Text style={styles.statNumber}>
              {formatCurrency(donationStats.totalAmountDonated)}
            </Text>
            <Text style={styles.statLabel}>{t.totalDonated}</Text>
          </View>
        </View>

        {/* ==================== BLOOD DONATION CARD ==================== */}
        <View style={styles.bloodDonationCard}>
          <View style={styles.bloodDonationHeader}>
            <Ionicons name="water" size={20} color="#ef4444" />
            <Text style={styles.bloodDonationTitle}>{t.bloodDonationTitle}</Text>
          </View>

          <View style={styles.bloodInfoRow}>
            <Text style={styles.bloodInfoLabel}>{t.lastDonation}</Text>
            <View style={styles.bloodInfoValueRow}>
              <Ionicons name="calendar-outline" size={14} color="#0d9488" />
              <Text style={styles.bloodInfoValue}>
                {formatDate(donationStats.lastDonationDate)}
              </Text>
            </View>
          </View>

          <View style={styles.bloodDivider} />

          <View style={styles.bloodInfoRow}>
            <Text style={styles.bloodInfoLabel}>{t.nextEligibleDate}</Text>
            <Text style={[styles.bloodInfoValue, { color: '#0d9488' }]}>
              {formatDate(donationStats.nextEligibleDate)}
            </Text>
          </View>

          <View style={styles.bloodDivider} />

          <View style={styles.bloodInfoRow}>
            <Text style={styles.bloodInfoLabel}>{t.reliabilityScore}</Text>
            <View style={styles.reliabilityRow}>
              <View style={styles.reliabilityBarBg}>
                <View
                  style={[
                    styles.reliabilityBarFill,
                    {
                      width: `${reliabilityScore}%`,
                      backgroundColor:
                        reliabilityScore >= 80
                          ? '#0d9488'
                          : reliabilityScore >= 50
                          ? '#f59e0b'
                          : '#ef4444',
                    },
                  ]}
                />
              </View>
              <Text
                style={[
                  styles.reliabilityPercent,
                  {
                    color:
                      reliabilityScore >= 80
                        ? '#0d9488'
                        : reliabilityScore >= 50
                        ? '#f59e0b'
                        : '#ef4444',
                  },
                ]}
              >
                {reliabilityScore}%
              </Text>
            </View>
          </View>
        </View>

        {/* ==================== MENU ITEMS ==================== */}
        <View style={styles.menuCard}>
          {/* Notifications */}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('Notifications')}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="notifications-outline" size={22} color="#555" />
              <Text style={styles.menuText}>{t.notifications}</Text>
            </View>
            <View style={styles.menuRight}>
              {unreadNotifications > 0 && (
                <View style={styles.menuBadge}>
                  <Text style={styles.menuBadgeText}>
                    {unreadNotifications > 9 ? '9+' : unreadNotifications}
                  </Text>
                </View>
              )}
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </View>
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          {/* Emergency Contacts */}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('EmergencyContacts')}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="call-outline" size={22} color="#555" />
              <Text style={styles.menuText}>{t.emergencyContacts}</Text>
            </View>
            <View style={styles.menuRight}>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </View>
          </TouchableOpacity>

          <View style={styles.menuDivider} />

          {/* Change Password */}
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('ChangePassword')}
          >
            <View style={styles.menuLeft}>
              <Ionicons name="lock-closed-outline" size={22} color="#555" />
              <Text style={styles.menuText}>{t.changePassword}</Text>
            </View>
            <View style={styles.menuRight}>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </View>
          </TouchableOpacity>
        </View>

        {/* ==================== LOGOUT BUTTON ==================== */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#ef4444" />
          <Text style={styles.logoutText}>{t.logout}</Text>
        </TouchableOpacity>

        {/* ==================== FOOTER ==================== */}
        <Text style={styles.footerText}>
          {t.memberSince} {getMemberSince()} • v1.0.0
        </Text>

        <View style={{ height: 80 }} />
      </ScrollView>
    </View>
  );
};

// ==================== STYLES ====================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },

  // ===== HEADER (matches HomeScreen exactly) =====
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

  // Language Button (same as HomeScreen)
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

  // ===== SCROLL =====
  scrollContent: {
    padding: 16,
  },

  // ===== PROFILE CARD =====
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    marginRight: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#e6f7f5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#0d9488',
  },
  avatarImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: '#0d9488',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a2e',
    marginBottom: 2,
  },
  profileEmail: {
    fontSize: 13,
    color: '#888',
    marginBottom: 8,
  },
  profileBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bloodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef2f2',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  bloodBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ef4444',
  },
  reliabilityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e6f7f5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  reliabilityBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0d9488',
  },
  editProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#0d9488',
    gap: 6,
  },
  editProfileText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0d9488',
  },

  // ===== STATS ROW =====
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  statIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a1a2e',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 11,
    color: '#888',
    textAlign: 'center',
  },

  // ===== BLOOD DONATION CARD =====
  bloodDonationCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  bloodDonationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  bloodDonationTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1a1a2e',
  },
  bloodInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  bloodInfoLabel: {
    fontSize: 14,
    color: '#666',
  },
  bloodInfoValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  bloodInfoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  bloodDivider: {
    height: 1,
    backgroundColor: '#f0f0f0',
  },
  reliabilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reliabilityBarBg: {
    width: 100,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#e5e7eb',
    overflow: 'hidden',
  },
  reliabilityBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  reliabilityPercent: {
    fontSize: 14,
    fontWeight: '700',
  },

  // ===== MENU CARD =====
  menuCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  menuText: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
  },
  menuBadge: {
    backgroundColor: '#ef4444',
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  menuBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  menuDivider: {
    height: 1,
    backgroundColor: '#f5f5f5',
  },

  // ===== LOGOUT =====
  logoutButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1.5,
    borderColor: '#fecaca',
    gap: 8,
    marginBottom: 12,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ef4444',
  },

  // ===== FOOTER =====
  footerText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#aaa',
    marginBottom: 20,
  },
});

export default ProfileScreen;