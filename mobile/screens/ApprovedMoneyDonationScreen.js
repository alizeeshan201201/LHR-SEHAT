import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, ActivityIndicator, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { fetchApprovedDonations } from '../api/moneyDonationApi';

const ApprovedMoneyDonationScreen = ({ navigation, route }) => {
  const language = route?.params?.language || 'en';
  const tr = (en, ur) => (language === 'en' ? en : ur);

  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    setLoading(true);
    const data = await fetchApprovedDonations();
    setDonations(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const totalDonated = donations.reduce((sum, d) => sum + (d.amount || 0), 0);

  const formatDate = (d) => {
    if (!d) return '';
    return new Date(d).toLocaleDateString('en-GB', {
      day: '2-digit', month: 'short', year: 'numeric',
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor="#0d9488" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={26} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{tr('Approved Donations', 'منظور شدہ عطیات')}</Text>
        <View style={{ width: 26 }} />
      </View>

      {/* Summary */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryIcon}>
          <Ionicons name="checkmark-circle" size={28} color="#0d9488" />
        </View>
        <View>
          <Text style={styles.summaryLabel}>{tr('Total Verified Donations', 'کل تصدیق شدہ عطیات')}</Text>
          <Text style={styles.summaryAmount}>PKR {totalDonated.toLocaleString()}</Text>
          <Text style={styles.summaryCount}>{donations.length} {tr('donations', 'عطیات')}</Text>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#0d9488" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          {donations.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="folder-open-outline" size={64} color="#d1d5db" />
              <Text style={styles.emptyText}>{tr('No approved donations yet', 'ابھی کوئی منظور شدہ عطیہ نہیں')}</Text>
            </View>
          ) : (
            donations.map((d) => (
              <View key={d._id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={[styles.typeIcon, {
                    backgroundColor: d.donationType === 'charity' ? '#fffbeb' : '#f0fdfa',
                  }]}>
                    <Ionicons
                      name={d.donationType === 'charity' ? 'gift' : 'heart'}
                      size={20}
                      color={d.donationType === 'charity' ? '#f59e0b' : '#0d9488'}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.caseName}>
                      {d.caseId?.patientName || d.patientName || tr('LhrSehat Charity', 'LhrSehat چیریٹی')}
                    </Text>
                    <Text style={styles.dateText}>{formatDate(d.approvedAt || d.createdAt)}</Text>
                  </View>
                  <View style={styles.statusBadge}>
                    <Ionicons name="checkmark-circle" size={14} color="#22c55e" />
                    <Text style={styles.statusText}>{tr('Approved', 'منظور')}</Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>{tr('Amount', 'رقم')}</Text>
                  <Text style={styles.amountText}>PKR {(d.amount || 0).toLocaleString()}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>{tr('Transaction ID', 'ٹرانزیکشن آئی ڈی')}</Text>
                  <Text style={styles.txText}>{d.transactionId}</Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#0d9488', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14 },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  summaryCard: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#fff', margin: 16, marginBottom: 4, padding: 16, borderRadius: 14, borderWidth: 1, borderColor: '#ccfbf1' },
  summaryIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#f0fdfa', justifyContent: 'center', alignItems: 'center' },
  summaryLabel: { fontSize: 12, color: '#6b7280' },
  summaryAmount: { fontSize: 22, fontWeight: 'bold', color: '#0d9488', marginTop: 2 },
  summaryCount: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#f0f0f0' },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  typeIcon: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  caseName: { fontSize: 15, fontWeight: 'bold', color: '#1a1a2e' },
  dateText: { fontSize: 12, color: '#9ca3af', marginTop: 2 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#f0fdf4', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10 },
  statusText: { fontSize: 11, color: '#22c55e', fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#f3f4f6', marginVertical: 12 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  detailLabel: { fontSize: 13, color: '#6b7280' },
  amountText: { fontSize: 16, fontWeight: 'bold', color: '#0d9488' },
  txText: { fontSize: 13, color: '#374151', fontWeight: '600' },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 14, color: '#888', marginTop: 12 },
});

export default ApprovedMoneyDonationScreen;