import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { fetchActiveCases } from '../api/moneyDonationApi';

const FILTERS = ['All', 'Critical', 'High'];

const AllActiveCasesScreen = ({ navigation, route }) => {
  const language = route?.params?.language || 'en';

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadCases = async () => {
    setLoading(true);
    const data = await fetchActiveCases();
    setCases(Array.isArray(data) ? data : []);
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

  const normalizeUrgency = (u) => {
    if (!u) return 'High';
    const val = u.toLowerCase();
    if (val === 'critical') return 'Critical';
    return 'High';
  };

  const filtered = cases.filter((c) => {
    const name = c.patientName || c.name || '';
    const condition = c.condition || c.disease || c.category || '';
    const matchesSearch =
      name.toLowerCase().includes(search.toLowerCase()) ||
      condition.toLowerCase().includes(search.toLowerCase());
    const matchesFilter =
      filter === 'All' || normalizeUrgency(c.urgency) === filter;
    return matchesSearch && matchesFilter;
  });

  const getInitials = (n) =>
    (n || 'NA')
      .split(' ')
      .map((x) => x[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  const getPercent = (r, g) => Math.min(Math.round((r / (g || 1)) * 100), 100);
  const getColor = (p) =>
    p >= 80 ? '#22c55e' : p >= 50 ? '#0d9488' : p >= 25 ? '#f59e0b' : '#ef4444';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d9488" />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Active Cases</Text>
        <View style={{ width: 36 }} />
      </View>

      <View style={styles.searchBar}>
        <Ionicons name="search" size={18} color="#888" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or condition..."
          placeholderTextColor="#aaa"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={styles.filters}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.resultsCount}>{filtered.length} cases found</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#0d9488" style={{ marginTop: 40 }} />
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: 30 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {filtered.length === 0 ? (
            <View style={styles.empty}>
              <MaterialCommunityIcons name="account-search" size={64} color="#ccc" />
              <Text style={styles.emptyText}>No cases match your search</Text>
            </View>
          ) : (
            filtered.map((c) => {
              const id = c._id || c.id;
              const name = c.patientName || c.name || 'Unknown';
              const condition = c.condition || c.disease || c.category || '';
              const hospital = c.hospital || c.hospitalName || '';
              const raised = c.raised ?? c.raisedAmount ?? 0;
              const goal = c.goal ?? c.targetAmount ?? 1;
              const urgency = normalizeUrgency(c.urgency);
              const percent = getPercent(raised, goal);
              const color = getColor(percent);

              return (
                <View key={id} style={styles.card}>
                  <View style={styles.cardTop}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{getInitials(name)}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.name}>{name}</Text>
                      <Text style={styles.condition}>{condition}</Text>
                      <Text style={styles.hospital}>{hospital}</Text>
                    </View>
                    <View
                      style={[
                        styles.urgencyBadge,
                        {
                          backgroundColor:
                            urgency === 'Critical' ? '#fee2e2' : '#fef3c7',
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.urgencyText,
                          { color: urgency === 'Critical' ? '#ef4444' : '#f59e0b' },
                        ]}
                      >
                        {urgency}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.progressRow}>
                    <Text style={[styles.raised, { color }]}>
                      PKR {raised.toLocaleString()}
                    </Text>
                    <Text style={styles.percent}>{percent}%</Text>
                  </View>
                  <View style={styles.progressBg}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${percent}%`, backgroundColor: color },
                      ]}
                    />
                  </View>
                  <Text style={styles.goal}>Goal: PKR {goal.toLocaleString()}</Text>

                  <View style={styles.actions}>
                    <TouchableOpacity
                      style={styles.donateBtn}
                      onPress={() =>
                        navigation.navigate('DonationDetails', {
                          caseId: id,
                          caseData: c,
                          donationType: 'case',
                          language,
                        })
                      }
                    >
                      <Ionicons name="heart-outline" size={16} color="#fff" />
                      <Text style={styles.donateText}>Donate</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.viewBtn}
                      onPress={() =>
                        navigation.navigate('PatientCaseDetail', {
                          caseId: id,
                          caseData: c,
                          language,
                        })
                      }
                    >
                      <Ionicons name="eye-outline" size={16} color="#0d9488" />
                      <Text style={styles.viewText}>View</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#0d9488', paddingTop: 50, paddingBottom: 16, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  searchBar: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', margin: 16, marginBottom: 8, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
  searchInput: { flex: 1, fontSize: 14, color: '#333' },
  filters: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginBottom: 6 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 16, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e5e7eb' },
  filterChipActive: { backgroundColor: '#0d9488', borderColor: '#0d9488' },
  filterText: { fontSize: 12, color: '#888', fontWeight: '600' },
  filterTextActive: { color: '#fff' },
  resultsCount: { paddingHorizontal: 16, paddingTop: 8, fontSize: 12, color: '#888' },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 12 },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#e6f7f5', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  avatarText: { fontSize: 14, fontWeight: 'bold', color: '#0d9488' },
  name: { fontSize: 15, fontWeight: 'bold', color: '#1a1a2e' },
  condition: { fontSize: 12, color: '#0d9488', fontWeight: '600', marginTop: 2 },
  hospital: { fontSize: 11, color: '#888', marginTop: 1 },
  urgencyBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  urgencyText: { fontSize: 10, fontWeight: '700' },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  raised: { fontSize: 12, fontWeight: '600' },
  percent: { fontSize: 12, fontWeight: '700', color: '#333' },
  progressBg: { height: 6, backgroundColor: '#e5e7eb', borderRadius: 3, overflow: 'hidden', marginBottom: 4 },
  progressFill: { height: '100%', borderRadius: 3 },
  goal: { fontSize: 10, color: '#888', textAlign: 'right', marginBottom: 10 },
  actions: { flexDirection: 'row', gap: 8 },
  donateBtn: { flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: '#0d9488', paddingVertical: 8, borderRadius: 8 },
  donateText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  viewBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, borderWidth: 1.5, borderColor: '#0d9488', paddingVertical: 8, borderRadius: 8 },
  viewText: { color: '#0d9488', fontWeight: '700', fontSize: 12 },
  empty: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 14, color: '#888', marginTop: 10 },
});

export default AllActiveCasesScreen;