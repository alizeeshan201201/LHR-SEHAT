import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  StatusBar,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// ── Translations ──
const translations = {
  en: {
    editProfile: 'Edit Profile',
    changePhoto: 'Change Photo',
    email: 'Email',
    fullName: 'Full Name',
    namePlaceholder: 'Enter your name',
    phoneNumber: 'Phone Number',
    phonePlaceholder: '03XX-XXXXXXX',
    bloodGroup: 'Blood Group',
    gender: 'Gender',
    male: 'Male',
    female: 'Female',
    other: 'Other',
    saveChanges: 'Save Changes',

    // Alerts
    permissionDenied: 'Permission Denied',
    galleryPermissionMsg: 'We need gallery access to upload a profile picture.',
    success: 'Success',
    imageUpdated: 'Profile image updated!',
    error: 'Error',
    errName: 'Name must be at least 2 characters',
    profileUpdated: 'Profile updated successfully!',
    ok: 'OK',
  },
  ur: {
    editProfile: 'پروفائل میں ترمیم',
    changePhoto: 'تصویر تبدیل کریں',
    email: 'ای میل',
    fullName: 'پورا نام',
    namePlaceholder: 'اپنا نام درج کریں',
    phoneNumber: 'فون نمبر',
    phonePlaceholder: '03XX-XXXXXXX',
    bloodGroup: 'بلڈ گروپ',
    gender: 'جنس',
    male: 'مرد',
    female: 'عورت',
    other: 'دیگر',
    saveChanges: 'تبدیلیاں محفوظ کریں',

    // Alerts
    permissionDenied: 'اجازت مسترد',
    galleryPermissionMsg: 'پروفائل تصویر اپ لوڈ کرنے کے لیے گیلری تک رسائی درکار ہے۔',
    success: 'کامیابی',
    imageUpdated: 'پروفائل تصویر اپڈیٹ ہو گئی!',
    error: 'خرابی',
    errName: 'نام کم از کم 2 حروف کا ہونا چاہیے',
    profileUpdated: 'پروفائل کامیابی سے اپڈیٹ ہو گیا!',
    ok: 'ٹھیک ہے',
  },
};

const EditProfileScreen = ({ navigation }) => {
  const { user, updateProfile, uploadProfileImage } = useAuth();

  // ── Language ──
  const [language, setLanguage] = useState('en');
  const t = translations[language];
  const toggleLanguage = () => setLanguage((p) => (p === 'en' ? 'ur' : 'en'));

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bloodGroup, setBloodGroup] = useState(user?.bloodGroup || '');
  const [gender, setGender] = useState(user?.gender || '');
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t.permissionDenied, t.galleryPermissionMsg);
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setUploadingImage(true);
      const base64Str = `data:image/jpeg;base64,${result.assets[0].base64}`;
      const res = await uploadProfileImage(base64Str);
      setUploadingImage(false);
      if (res.success) {
        Alert.alert(t.success, t.imageUpdated);
      } else {
        Alert.alert(t.error, res.error);
      }
    }
  };

  const handleSave = async () => {
    if (!name.trim() || name.trim().length < 2) {
      Alert.alert(t.error, t.errName);
      return;
    }

    setSaving(true);
    const updates = { name: name.trim() };
    if (phone.trim()) updates.phone = phone.trim();
    if (bloodGroup) updates.bloodGroup = bloodGroup;
    if (gender) updates.gender = gender;

    const result = await updateProfile(updates);
    setSaving(false);

    if (result.success) {
      Alert.alert(t.success, t.profileUpdated, [
        { text: t.ok, onPress: () => navigation.goBack() },
      ]);
    } else {
      Alert.alert(t.error, result.error);
    }
  };

  const getGenderLabel = (g) => {
    if (g === 'male') return t.male;
    if (g === 'female') return t.female;
    return t.other;
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d9488" />

      {/* ===== HEADER (with back button + title + language toggle only) ===== */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>{t.editProfile}</Text>

        {/* Language Toggle (only — no bell) */}
        <TouchableOpacity style={styles.langButton} onPress={toggleLanguage} activeOpacity={0.7}>
          <Ionicons name="language" size={14} color="#fff" />
          <Text style={styles.langButtonText}>
            {language === 'en' ? 'اردو' : 'EN'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Avatar */}
        <TouchableOpacity
          style={styles.avatarSection}
          onPress={pickImage}
          disabled={uploadingImage}
        >
          {uploadingImage ? (
            <View style={styles.avatarLarge}>
              <ActivityIndicator size="large" color="#0d9488" />
            </View>
          ) : user?.profileImage ? (
            <Image
              source={{ uri: user.profileImage }}
              style={styles.avatarLargeImage}
            />
          ) : (
            <View style={styles.avatarLarge}>
              <Ionicons name="person" size={48} color="#0d9488" />
            </View>
          )}
          <View style={styles.cameraIcon}>
            <Ionicons name="camera" size={16} color="#fff" />
          </View>
          <Text style={styles.changePhotoText}>{t.changePhoto}</Text>
        </TouchableOpacity>

        {/* Email (non-editable) */}
        <Text style={styles.label}>{t.email}</Text>
        <View style={styles.disabledInput}>
          <Ionicons name="mail-outline" size={18} color="#aaa" />
          <Text style={styles.disabledText}>{user?.email}</Text>
          <Ionicons name="lock-closed" size={14} color="#ccc" />
        </View>

        {/* Name */}
        <Text style={styles.label}>{t.fullName}</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder={t.namePlaceholder}
          placeholderTextColor="#aaa"
          maxLength={50}
        />

        {/* Phone */}
        <Text style={styles.label}>{t.phoneNumber}</Text>
        <TextInput
          style={styles.input}
          value={phone}
          onChangeText={setPhone}
          placeholder={t.phonePlaceholder}
          placeholderTextColor="#aaa"
          keyboardType="phone-pad"
          maxLength={13}
        />

        {/* Blood Group */}
        <Text style={styles.label}>{t.bloodGroup}</Text>
        <View style={styles.chipRow}>
          {BLOOD_GROUPS.map((bg) => (
            <TouchableOpacity
              key={bg}
              style={[styles.chip, bloodGroup === bg && styles.chipActive]}
              onPress={() => setBloodGroup(bg)}
            >
              <Text
                style={[
                  styles.chipText,
                  bloodGroup === bg && styles.chipTextActive,
                ]}
              >
                {bg}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Gender */}
        <Text style={styles.label}>{t.gender}</Text>
        <View style={styles.chipRow}>
          {['male', 'female', 'other'].map((g) => (
            <TouchableOpacity
              key={g}
              style={[
                styles.chip,
                styles.chipWide,
                gender === g && styles.chipActive,
              ]}
              onPress={() => setGender(g)}
            >
              <Ionicons
                name={
                  g === 'male'
                    ? 'male'
                    : g === 'female'
                    ? 'female'
                    : 'transgender'
                }
                size={16}
                color={gender === g ? '#fff' : '#666'}
              />
              <Text
                style={[
                  styles.chipText,
                  gender === g && styles.chipTextActive,
                ]}
              >
                {getGenderLabel(g)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>{t.saveChanges}</Text>
          )}
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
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
    textAlign: 'center',
    marginHorizontal: 8,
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

  // ===== CONTENT =====
  content: { padding: 20 },

  avatarSection: { alignItems: 'center', marginBottom: 24 },
  avatarLarge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#e6f7f5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#0d9488',
  },
  avatarLargeImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: '#0d9488',
  },
  cameraIcon: {
    position: 'absolute',
    top: 70,
    right: '35%',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#0d9488',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  changePhotoText: {
    marginTop: 8,
    fontSize: 14,
    color: '#0d9488',
    fontWeight: '600',
  },

  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    color: '#333',
  },
  disabledInput: {
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  disabledText: { flex: 1, fontSize: 15, color: '#888' },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  chipWide: { paddingHorizontal: 18 },
  chipActive: { backgroundColor: '#0d9488', borderColor: '#0d9488' },
  chipText: { fontSize: 13, fontWeight: '600', color: '#666' },
  chipTextActive: { color: '#fff' },

  saveButton: {
    backgroundColor: '#0d9488',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 30,
  },
  saveButtonText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
});

export default EditProfileScreen;