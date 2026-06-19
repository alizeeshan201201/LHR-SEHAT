// screens/NotificationsScreen.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  RefreshControl,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

// ── Translations ──
const translations = {
  en: {
    title: 'Notifications',
    noNotifications: 'No Notifications',
    noNotificationsMsg: "You're all caught up! New notifications will appear here.",
    deleteTitle: 'Delete Notification',
    deleteMsg: 'Remove this notification?',
    cancel: 'Cancel',
    delete: 'Delete',
    justNow: 'Just now',
    minAgo: 'm ago',
    hAgo: 'h ago',
    dAgo: 'd ago',
  },
  ur: {
    title: 'اطلاعات',
    noNotifications: 'کوئی اطلاع نہیں',
    noNotificationsMsg: 'سب کچھ دیکھ لیا! نئی اطلاعات یہاں ظاہر ہوں گی۔',
    deleteTitle: 'اطلاع حذف کریں',
    deleteMsg: 'کیا یہ اطلاع ہٹا دیں؟',
    cancel: 'منسوخ',
    delete: 'حذف کریں',
    justNow: 'ابھی',
    minAgo: 'منٹ پہلے',
    hAgo: 'گھنٹے پہلے',
    dAgo: 'دن پہلے',
  },
};

const ICON_MAP = {
  // Blood Donation
  blood_request: { name: 'water', color: '#ef4444', bg: '#fef2f2' },
  donation_pledge: { name: 'heart', color: '#0d9488', bg: '#f0fdfa' },
  donation_proof: { name: 'camera', color: '#f59e0b', bg: '#fffbeb' },
  donation_verified: { name: 'checkmark-circle', color: '#22c55e', bg: '#f0fdf4' },
  donation_fulfilled: { name: 'trophy', color: '#0d9488', bg: '#f0fdfa' },
  donation_rejected: { name: 'close-circle', color: '#ef4444', bg: '#fef2f2' },

  // Organ Donation
  organ_request: { name: 'body', color: '#8b5cf6', bg: '#f5f3ff' },
  organ_offer: { name: 'gift', color: '#ec4899', bg: '#fdf2f8' },
  organ_pledge: { name: 'heart', color: '#8b5cf6', bg: '#f5f3ff' },
  organ_interest: { name: 'person-add', color: '#3b82f6', bg: '#eff6ff' },
  organ_response_confirmed: { name: 'checkmark-done', color: '#22c55e', bg: '#f0fdf4' },
  organ_interest_confirmed: { name: 'checkmark-done', color: '#3b82f6', bg: '#eff6ff' },
  organ_doctor_approved: { name: 'shield-checkmark', color: '#22c55e', bg: '#f0fdf4' },
  organ_doctor_rejected: { name: 'close-circle', color: '#ef4444', bg: '#fef2f2' },
  organ_donor_approved: { name: 'medkit', color: '#0d9488', bg: '#f0fdfa' },
  organ_proof_submitted: { name: 'document-attach', color: '#f59e0b', bg: '#fffbeb' },
  organ_donation_verified: { name: 'ribbon', color: '#059669', bg: '#ecfdf5' },
  organ_request_fulfilled: { name: 'trophy', color: '#8b5cf6', bg: '#f5f3ff' },
  organ_proof_rejected: { name: 'close-circle', color: '#ef4444', bg: '#fef2f2' },

  // Money / Other
  money_donation_request: { name: 'cash-outline', color: '#0ea5e9', bg: '#f0f9ff' },
  organ_donation_request: { name: 'heart', color: '#ec4899', bg: '#fdf2f8' },
  disease_alert: { name: 'warning', color: '#f59e0b', bg: '#fffbeb' },
  admin_announcement: { name: 'megaphone', color: '#8b5cf6', bg: '#f5f3ff' },
  emergency_sos: { name: 'alert-circle', color: '#ef4444', bg: '#fef2f2' },
  pledge_reminder: { name: 'time', color: '#f59e0b', bg: '#fffbeb' },
  donation_thankyou: { name: 'heart-circle', color: '#22c55e', bg: '#f0fdf4' },
  general: { name: 'notifications', color: '#0d9488', bg: '#e6f7f5' },
};

const NotificationsScreen = ({ navigation }) => {
  const {
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useAuth();

  // ── Language ──
  const [language, setLanguage] = useState('en');
  const t = translations[language];
  const toggleLanguage = () => setLanguage((p) => (p === 'en' ? 'ur' : 'en'));

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    setLoading(true);
    const data = await getNotifications(1);
    if (data?.notifications) {
      setNotifications(data.notifications);
    }
    setLoading(false);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    const data = await getNotifications(1);
    if (data?.notifications) {
      setNotifications(data.notifications);
    }
    setRefreshing(false);
  }, []);

  const handlePress = async (item) => {
    if (!item.isRead) {
      await markNotificationRead(item._id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === item._id ? { ...n, isRead: true } : n))
      );
    }

    if (item.data) {
      if (item.type === 'blood_request' && item.data.requestId) {
        navigation.navigate('BloodDonation');
      } else if (
        item.type.startsWith('organ_') &&
        (item.data.requestId || item.data.offerId || item.data.entryId)
      ) {
        navigation.navigate('OrganDonation');
      }
    }
  };

  const handleLongPress = (item) => {
    Alert.alert(t.deleteTitle, t.deleteMsg, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.delete,
        style: 'destructive',
        onPress: async () => {
          await deleteNotification(item._id);
          setNotifications((prev) => prev.filter((n) => n._id !== item._id));
        },
      },
    ]);
  };

  const handleMarkAllRead = async () => {
    await markAllNotificationsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const getTimeAgo = (dateStr) => {
    const now = new Date();
    const date = new Date(dateStr);
    const diff = Math.floor((now - date) / 1000);
    if (diff < 60) return t.justNow;
    if (diff < 3600) return `${Math.floor(diff / 60)}${language === 'ur' ? ' ' : ''}${t.minAgo}`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}${language === 'ur' ? ' ' : ''}${t.hAgo}`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}${language === 'ur' ? ' ' : ''}${t.dAgo}`;
    return date.toLocaleDateString(language === 'ur' ? 'ur-PK' : 'en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const hasUnread = notifications.some((n) => !n.isRead);

  const renderItem = ({ item }) => {
    const icon = ICON_MAP[item.type] || ICON_MAP.general;

    return (
      <TouchableOpacity
        style={[styles.notifCard, !item.isRead && styles.notifCardUnread]}
        onPress={() => handlePress(item)}
        onLongPress={() => handleLongPress(item)}
        activeOpacity={0.7}
      >
        <View style={[styles.notifIcon, { backgroundColor: icon.bg }]}>
          <Ionicons name={icon.name} size={22} color={icon.color} />
        </View>
        <View style={styles.notifContent}>
          <Text
            style={[styles.notifTitle, !item.isRead && { fontWeight: 'bold' }]}
          >
            {item.title}
          </Text>
          <Text style={styles.notifMessage} numberOfLines={2}>
            {item.message}
          </Text>
          <Text style={styles.notifTime}>{getTimeAgo(item.createdAt)}</Text>
        </View>
        {!item.isRead && <View style={styles.unreadDot} />}
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => {
    if (loading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="notifications-off-outline" size={60} color="#ccc" />
        <Text style={styles.emptyTitle}>{t.noNotifications}</Text>
        <Text style={styles.emptySubtitle}>{t.noNotificationsMsg}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d9488" />

      {/* ===== HEADER (back + title + mark-all-read + language toggle, no bell) ===== */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>{t.title}</Text>

        <View style={styles.headerRight}>
          {hasUnread && (
            <TouchableOpacity onPress={handleMarkAllRead} style={styles.markAllBtn}>
              <Ionicons name="checkmark-done" size={22} color="#fff" />
            </TouchableOpacity>
          )}

          {/* Language Toggle */}
          <TouchableOpacity style={styles.langButton} onPress={toggleLanguage} activeOpacity={0.7}>
            <Ionicons name="language" size={14} color="#fff" />
            <Text style={styles.langButtonText}>
              {language === 'en' ? 'اردو' : 'EN'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0d9488" />
        </View>
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderItem}
          keyExtractor={(item) => item._id}
          contentContainerStyle={
            notifications.length === 0
              ? styles.emptyListContainer
              : styles.listContainer
          }
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#0d9488']}
              tintColor="#0d9488"
            />
          }
          ListEmptyComponent={renderEmpty}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },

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
  backBtn: { padding: 4 },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    marginLeft: 8,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  markAllBtn: {
    padding: 4,
  },

  // Language Button (same as other screens)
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

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  listContainer: { padding: 16 },
  emptyListContainer: { flex: 1, padding: 16 },

  notifCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  notifCardUnread: {
    backgroundColor: '#f0fdfa',
    borderLeftWidth: 3,
    borderLeftColor: '#0d9488',
  },
  notifIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  notifContent: { flex: 1 },
  notifTitle: { fontSize: 14, fontWeight: '600', color: '#1a1a2e', marginBottom: 3 },
  notifMessage: { fontSize: 13, color: '#666', lineHeight: 18, marginBottom: 4 },
  notifTime: { fontSize: 11, color: '#aaa' },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#0d9488',
    marginLeft: 8,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#999',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#bbb',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },
});

export default NotificationsScreen;