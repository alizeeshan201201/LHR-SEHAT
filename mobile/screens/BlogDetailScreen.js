import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Image,
  ActivityIndicator,
  Platform,
  Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const API_BASE = 'http://192.168.100.10:5000';

const SEVERITY_COLORS = {
  low: { bg: '#f0fdf4', text: '#16a34a', label: 'Low Severity' },
  medium: { bg: '#fffbeb', text: '#d97706', label: 'Medium Severity' },
  high: { bg: '#fef2f2', text: '#dc2626', label: 'High Severity' },
  critical: { bg: '#fef2f2', text: '#dc2626', label: '🆘 Critical' },
};

const CATEGORY_LABELS = {
  disease_awareness: 'Disease Awareness',
  prevention: 'Prevention',
  emergency: 'Emergency',
  nutrition: 'Nutrition',
  mental_health: 'Mental Health',
  donation: 'Donation',
  general: 'General',
};

export default function BlogDetailScreen({ navigation, route }) {
  const { blogId } = route.params || {};
  const { getBlogById } = useAuth();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const data = await getBlogById(blogId);
      setBlog(data);
      setLoading(false);
    })();
  }, [blogId]);

  const handleShare = async () => {
    if (!blog) return;
    try {
      await Share.share({
        message: `${blog.title}\n\n${blog.shortDescription}\n\n— Shared from LhrSehat`,
      });
    } catch (e) {}
  };

  const formatDate = (d) => {
    if (!d) return '';
    return new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  if (loading) {
    return (
      <View style={s.loadingScreen}>
        <ActivityIndicator size="large" color="#0d9488" />
        <Text style={s.loadingText}>Loading article...</Text>
      </View>
    );
  }

  if (!blog) {
    return (
      <View style={s.loadingScreen}>
        <Ionicons name="alert-circle-outline" size={56} color="#cbd5e1" />
        <Text style={s.errorText}>Article not found</Text>
        <TouchableOpacity style={s.backBtn2} onPress={() => navigation.goBack()}>
          <Text style={s.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const sev = SEVERITY_COLORS[blog.severity] || SEVERITY_COLORS.medium;
  const imageUrl = blog.coverImage
    ? (blog.coverImage.startsWith('http') ? blog.coverImage : `${API_BASE}${blog.coverImage}`)
    : null;

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />

      <View style={s.floatHeader}>
        <TouchableOpacity style={s.floatBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={s.floatBtn} onPress={handleShare}>
          <Ionicons name="share-social-outline" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={s.cover} />
        ) : (
          <View style={[s.cover, s.coverPlaceholder]}>
            <Ionicons name="document-text-outline" size={64} color="#cbd5e1" />
          </View>
        )}

        <View style={s.body}>
          <View style={s.metaRow}>
            <View style={[s.sevBadge, { backgroundColor: sev.bg }]}>
              <Text style={[s.sevText, { color: sev.text }]}>{sev.label}</Text>
            </View>
            <View style={s.catBadge}>
              <Text style={s.catText}>{CATEGORY_LABELS[blog.category] || blog.category}</Text>
            </View>
          </View>

          <Text style={s.title}>{blog.title}</Text>

          {blog.disease ? (
            <View style={s.diseaseRow}>
              <Ionicons name="medkit" size={16} color="#0d9488" />
              <Text style={s.diseaseText}>{blog.disease}</Text>
            </View>
          ) : null}

          <View style={s.authorRow}>
            <View style={s.authorAvatar}>
              <Ionicons name="person" size={18} color="#0d9488" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.authorName}>{blog.authorName || 'LhrSehat Admin'}</Text>
              <Text style={s.dateText}>{formatDate(blog.createdAt)} • {blog.views || 0} views</Text>
            </View>
          </View>

          <View style={s.divider} />
          <Text style={s.shortDesc}>{blog.shortDescription}</Text>

          {blog.affectedAreas?.length > 0 && (
            <View style={s.sectionBox}>
              <View style={s.sectionHeader}>
                <Ionicons name="location" size={18} color="#dc2626" />
                <Text style={s.sectionTitle}>Affected Areas</Text>
              </View>
              <View style={s.tagsWrap}>
                {blog.affectedAreas.map((a, i) => (
                  <View key={i} style={s.areaTag}>
                    <Text style={s.areaText}>{a}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {blog.symptoms?.length > 0 && (
            <View style={s.sectionBox}>
              <View style={s.sectionHeader}>
                <Ionicons name="pulse" size={18} color="#d97706" />
                <Text style={s.sectionTitle}>Symptoms</Text>
              </View>
              {blog.symptoms.map((sym, i) => (
                <View key={i} style={s.bulletRow}>
                  <View style={s.bullet} />
                  <Text style={s.bulletText}>{sym}</Text>
                </View>
              ))}
            </View>
          )}

          {blog.precautions?.length > 0 && (
            <View style={s.sectionBox}>
              <View style={s.sectionHeader}>
                <Ionicons name="shield-checkmark" size={18} color="#16a34a" />
                <Text style={s.sectionTitle}>Precautions</Text>
              </View>
              {blog.precautions.map((p, i) => (
                <View key={i} style={s.bulletRow}>
                  <View style={[s.bullet, { backgroundColor: '#16a34a' }]} />
                  <Text style={s.bulletText}>{p}</Text>
                </View>
              ))}
            </View>
          )}

          <View style={s.contentBox}>
            <Text style={s.contentText}>{blog.content}</Text>
          </View>

          {blog.tags?.length > 0 && (
            <View style={s.tagsWrap}>
              {blog.tags.map((t, i) => (
                <Text key={i} style={s.hashTag}>#{t}</Text>
              ))}
            </View>
          )}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  loadingScreen: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  loadingText: { fontSize: 13, color: '#64748b', marginTop: 10 },
  errorText: { fontSize: 16, color: '#64748b', marginTop: 12, fontWeight: '600' },
  backBtn2: { marginTop: 20, backgroundColor: '#0d9488', paddingHorizontal: 24, paddingVertical: 10, borderRadius: 12 },
  backBtnText: { color: '#fff', fontWeight: '600' },

  floatHeader: { position: 'absolute', top: Platform.OS === 'ios' ? 50 : 30, left: 16, right: 16, zIndex: 10, flexDirection: 'row', justifyContent: 'space-between' },
  floatBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },

  cover: { width: '100%', height: 260, backgroundColor: '#e2e8f0' },
  coverPlaceholder: { justifyContent: 'center', alignItems: 'center' },

  body: { padding: 20 },
  metaRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  sevBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  sevText: { fontSize: 11, fontWeight: '700' },
  catBadge: { backgroundColor: '#f0fdfa', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10 },
  catText: { fontSize: 11, fontWeight: '600', color: '#0d9488' },

  title: { fontSize: 24, fontWeight: '800', color: '#1e293b', lineHeight: 32, marginBottom: 12 },

  diseaseRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 14 },
  diseaseText: { fontSize: 14, fontWeight: '600', color: '#0d9488' },

  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  authorAvatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#f0fdfa', justifyContent: 'center', alignItems: 'center' },
  authorName: { fontSize: 14, fontWeight: '700', color: '#1e293b' },
  dateText: { fontSize: 12, color: '#94a3b8', marginTop: 1 },

  divider: { height: 1, backgroundColor: '#f1f5f9', marginBottom: 18 },

  shortDesc: { fontSize: 15, color: '#475569', lineHeight: 24, fontStyle: 'italic', marginBottom: 20, paddingLeft: 14, borderLeftWidth: 3, borderLeftColor: '#0d9488' },

  sectionBox: { backgroundColor: '#f8fafc', borderRadius: 14, padding: 16, marginBottom: 16 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
  bulletRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginBottom: 6 },
  bullet: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#d97706', marginTop: 7 },
  bulletText: { flex: 1, fontSize: 14, color: '#475569', lineHeight: 20 },

  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  areaTag: { backgroundColor: '#fef2f2', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  areaText: { fontSize: 12, color: '#dc2626', fontWeight: '600' },

  contentBox: { marginTop: 8, marginBottom: 16 },
  contentText: { fontSize: 15, color: '#334155', lineHeight: 26 },

  hashTag: { fontSize: 13, color: '#0d9488', backgroundColor: '#f0fdfa', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, fontWeight: '500' },
});