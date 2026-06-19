import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  TextInput,
  FlatList,
  Image,
  RefreshControl,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';

const API_BASE = 'http://192.168.100.10:5000';

const CATEGORIES = [
  { id: 'all', label: 'All', icon: 'apps-outline' },
  { id: 'disease_awareness', label: 'Diseases', icon: 'medkit-outline' },
  { id: 'prevention', label: 'Prevention', icon: 'shield-checkmark-outline' },
  { id: 'emergency', label: 'Emergency', icon: 'warning-outline' },
  { id: 'nutrition', label: 'Nutrition', icon: 'nutrition-outline' },
  { id: 'mental_health', label: 'Mental Health', icon: 'happy-outline' },
  { id: 'donation', label: 'Donation', icon: 'heart-outline' },
  { id: 'general', label: 'General', icon: 'book-outline' },
];

const SEVERITY_COLORS = {
  low: { bg: '#f0fdf4', text: '#16a34a', label: 'Low' },
  medium: { bg: '#fffbeb', text: '#d97706', label: 'Medium' },
  high: { bg: '#fef2f2', text: '#dc2626', label: 'High' },
  critical: { bg: '#fef2f2', text: '#dc2626', label: '🆘 Critical' },
};

export default function BlogsScreen({ navigation }) {
  const { getBlogs, unreadNotifications } = useAuth();
  const [blogs, setBlogs] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadBlogs = async (cat = activeCategory, q = search) => {
    setLoading(true);
    const data = await getBlogs(cat, q);
    setBlogs(data.blogs || []);
    setLoading(false);
  };

  useFocusEffect(useCallback(() => { loadBlogs(); }, []));

  useEffect(() => {
    const t = setTimeout(() => loadBlogs(activeCategory, search), 400);
    return () => clearTimeout(t);
  }, [activeCategory, search]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBlogs();
    setRefreshing(false);
  };

  const formatDate = (d) => {
    if (!d) return '';
    return new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const renderBlog = ({ item }) => {
    const sev = SEVERITY_COLORS[item.severity] || SEVERITY_COLORS.medium;
    const imageUrl = item.coverImage
      ? (item.coverImage.startsWith('http') ? item.coverImage : `${API_BASE}${item.coverImage}`)
      : null;

    return (
      <TouchableOpacity
        style={s.blogCard}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('BlogDetail', { blogId: item._id })}
      >
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={s.blogImage} />
        ) : (
          <View style={[s.blogImage, s.blogImagePlaceholder]}>
            <Ionicons name="document-text-outline" size={36} color="#cbd5e1" />
          </View>
        )}

        {item.isPinned && (
          <View style={s.pinBadge}>
            <Ionicons name="bookmark" size={11} color="#fff" />
            <Text style={s.pinBadgeText}>PINNED</Text>
          </View>
        )}

        <View style={s.blogBody}>
          <View style={s.blogMetaRow}>
            <View style={[s.sevBadge, { backgroundColor: sev.bg }]}>
              <Text style={[s.sevText, { color: sev.text }]}>{sev.label}</Text>
            </View>
            {item.disease ? <Text style={s.diseaseTag}>{item.disease}</Text> : null}
          </View>

          <Text style={s.blogTitle} numberOfLines={2}>{item.title}</Text>
          <Text style={s.blogDesc} numberOfLines={2}>{item.shortDescription}</Text>

          <View style={s.blogFooter}>
            <View style={s.authorRow}>
              <Ionicons name="person-circle-outline" size={16} color="#94a3b8" />
              <Text style={s.authorText}>{item.authorName || 'LhrSehat'}</Text>
            </View>
            <View style={s.metaItem}>
              <Ionicons name="eye-outline" size={13} color="#94a3b8" />
              <Text style={s.metaText}>{item.views || 0}</Text>
            </View>
            <Text style={s.dateText}>{formatDate(item.createdAt)}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d9488" />

      <View style={s.header}>
        <View style={s.headerLeft}>
          <View style={s.headerLogo}><Text style={s.headerLogoText}>L</Text></View>
          <View>
            <Text style={s.headerTitle}>LHRSEHAT</Text>
            <View style={s.headerLocRow}>
              <Ionicons name="location-sharp" size={11} color="rgba(255,255,255,0.7)" />
              <Text style={s.headerLoc}>Lahore</Text>
            </View>
          </View>
        </View>
        <TouchableOpacity style={s.headerNotifBtn} onPress={() => navigation.navigate('Notifications')}>
          <Ionicons name="notifications-outline" size={22} color="#fff" />
          {unreadNotifications > 0 && (
            <View style={s.notifDot}><Text style={s.notifDotText}>{unreadNotifications}</Text></View>
          )}
        </TouchableOpacity>
      </View>

      <View style={s.titleBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Ionicons name="chevron-back" size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text style={s.titleText}>📰 Health Blogs</Text>
      </View>

      <View style={s.searchWrap}>
        <Ionicons name="search" size={18} color="#94a3b8" />
        <TextInput
          style={s.searchInput}
          placeholder="Search articles, diseases..."
          placeholderTextColor="#94a3b8"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color="#94a3b8" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={s.catScroll}
        contentContainerStyle={s.catRow}
      >
        {CATEGORIES.map((c) => (
          <TouchableOpacity
            key={c.id}
            style={[s.catChip, activeCategory === c.id && s.catChipActive]}
            onPress={() => setActiveCategory(c.id)}
          >
            <Ionicons
              name={c.icon}
              size={14}
              color={activeCategory === c.id ? '#fff' : '#64748b'}
            />
            <Text style={[s.catText, activeCategory === c.id && s.catTextActive]}>
              {c.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <View style={s.loadingWrap}>
          <ActivityIndicator size="large" color="#0d9488" />
          <Text style={s.loadingText}>Loading blogs...</Text>
        </View>
      ) : (
        <FlatList
          data={blogs}
          keyExtractor={(item) => item._id}
          renderItem={renderBlog}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#0d9488']} />}
          ListEmptyComponent={
            <View style={s.emptyState}>
              <Ionicons name="document-text-outline" size={56} color="#cbd5e1" />
              <Text style={s.emptyText}>No blogs found</Text>
              <Text style={s.emptySubtext}>Try a different category or search term</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  header: {
    backgroundColor: '#0d9488', paddingTop: Platform.OS === 'ios' ? 56 : 44, paddingBottom: 16, paddingHorizontal: 20,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerLogo: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  headerLogoText: { fontSize: 18, fontWeight: '800', color: '#fff' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#fff', letterSpacing: 1.5 },
  headerLocRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  headerLoc: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginLeft: 3 },
  headerNotifBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  notifDot: { position: 'absolute', top: 2, right: 2, backgroundColor: '#ef4444', width: 18, height: 18, borderRadius: 9, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#0d9488' },
  notifDotText: { color: '#fff', fontSize: 9, fontWeight: 'bold' },
  titleBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#e2e8f0' },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#f8fafc', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  titleText: { fontSize: 20, fontWeight: '800', color: '#1e293b' },
  searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', marginHorizontal: 16, marginTop: 14, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 14, gap: 8, borderWidth: 1, borderColor: '#e2e8f0' },
  searchInput: { flex: 1, fontSize: 14, color: '#1e293b' },
  catScroll: { marginTop: 12, maxHeight: 50 },
  catRow: { paddingHorizontal: 16, gap: 8 },
  catChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1.5, borderColor: '#e2e8f0', backgroundColor: '#fff', height: 36 },
  catChipActive: { backgroundColor: '#0d9488', borderColor: '#0d9488' },
  catText: { fontSize: 12, fontWeight: '600', color: '#64748b' },
  catTextActive: { color: '#fff' },
  blogCard: { backgroundColor: '#fff', borderRadius: 18, marginBottom: 14, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  blogImage: { width: '100%', height: 160, backgroundColor: '#f1f5f9' },
  blogImagePlaceholder: { justifyContent: 'center', alignItems: 'center' },
  pinBadge: { position: 'absolute', top: 12, right: 12, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#0d9488', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  pinBadgeText: { fontSize: 9, fontWeight: '700', color: '#fff', letterSpacing: 0.5 },
  blogBody: { padding: 14 },
  blogMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  sevBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  sevText: { fontSize: 11, fontWeight: '700' },
  diseaseTag: { fontSize: 11, color: '#0d9488', fontWeight: '600', backgroundColor: '#f0fdfa', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  blogTitle: { fontSize: 16, fontWeight: '700', color: '#1e293b', lineHeight: 22, marginBottom: 4 },
  blogDesc: { fontSize: 13, color: '#64748b', lineHeight: 18, marginBottom: 12 },
  blogFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#f1f5f9', paddingTop: 10 },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 },
  authorText: { fontSize: 12, color: '#64748b', fontWeight: '500' },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 3, marginRight: 10 },
  metaText: { fontSize: 11, color: '#94a3b8' },
  dateText: { fontSize: 11, color: '#94a3b8' },
  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { fontSize: 13, color: '#94a3b8', marginTop: 10 },
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 15, color: '#64748b', fontWeight: '600', marginTop: 12 },
  emptySubtext: { fontSize: 13, color: '#94a3b8', marginTop: 4 },
});