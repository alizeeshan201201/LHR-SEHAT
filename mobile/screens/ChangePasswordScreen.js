import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

// ── Translations ──
const translations = {
  en: {
    title: 'Change Password',
    currentPassword: 'Current Password',
    currentPlaceholder: 'Enter current password',
    newPassword: 'New Password',
    newPlaceholder: 'At least 6 characters',
    confirmPassword: 'Confirm New Password',
    confirmPlaceholder: 'Re-enter new password',
    changePassword: 'Change Password',

    // Alerts
    error: 'Error',
    errCurrent: 'Enter your current password',
    errNewLength: 'New password must be at least 6 characters',
    errMismatch: 'New passwords do not match',
    success: 'Success',
    successMsg: 'Password changed successfully!',
    ok: 'OK',
  },
  ur: {
    title: 'پاس ورڈ تبدیل کریں',
    currentPassword: 'موجودہ پاس ورڈ',
    currentPlaceholder: 'موجودہ پاس ورڈ درج کریں',
    newPassword: 'نیا پاس ورڈ',
    newPlaceholder: 'کم از کم 6 حروف',
    confirmPassword: 'نئے پاس ورڈ کی تصدیق',
    confirmPlaceholder: 'نیا پاس ورڈ دوبارہ درج کریں',
    changePassword: 'پاس ورڈ تبدیل کریں',

    // Alerts
    error: 'خرابی',
    errCurrent: 'اپنا موجودہ پاس ورڈ درج کریں',
    errNewLength: 'نیا پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے',
    errMismatch: 'نئے پاس ورڈ مماثل نہیں ہیں',
    success: 'کامیابی',
    successMsg: 'پاس ورڈ کامیابی سے تبدیل ہو گیا!',
    ok: 'ٹھیک ہے',
  },
};

const ChangePasswordScreen = ({ navigation }) => {
  const { changePassword } = useAuth();

  // ── Language ──
  const [language, setLanguage] = useState('en');
  const t = translations[language];
  const toggleLanguage = () => setLanguage((p) => (p === 'en' ? 'ur' : 'en'));

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!currentPassword) {
      return Alert.alert(t.error, t.errCurrent);
    }
    if (newPassword.length < 6) {
      return Alert.alert(t.error, t.errNewLength);
    }
    if (newPassword !== confirmPassword) {
      return Alert.alert(t.error, t.errMismatch);
    }

    setSaving(true);
    const result = await changePassword(currentPassword, newPassword);
    setSaving(false);

    if (result.success) {
      Alert.alert(t.success, t.successMsg, [
        { text: t.ok, onPress: () => navigation.goBack() },
      ]);
    } else {
      Alert.alert(t.error, result.error);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d9488" />

      {/* ===== HEADER (back + title + language toggle only, no bell) ===== */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>{t.title}</Text>

        {/* Language Toggle */}
        <TouchableOpacity style={styles.langButton} onPress={toggleLanguage} activeOpacity={0.7}>
          <Ionicons name="language" size={14} color="#fff" />
          <Text style={styles.langButtonText}>
            {language === 'en' ? 'اردو' : 'EN'}
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <View style={styles.content}>
          {/* Icon */}
          <View style={styles.iconContainer}>
            <Ionicons name="lock-closed" size={40} color="#0d9488" />
          </View>

          {/* Current Password */}
          <Text style={styles.label}>{t.currentPassword}</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.inputFlex}
              value={currentPassword}
              onChangeText={setCurrentPassword}
              placeholder={t.currentPlaceholder}
              placeholderTextColor="#aaa"
              secureTextEntry={!showCurrent}
            />
            <TouchableOpacity onPress={() => setShowCurrent(!showCurrent)}>
              <Ionicons
                name={showCurrent ? 'eye-off' : 'eye'}
                size={20}
                color="#888"
              />
            </TouchableOpacity>
          </View>

          {/* New Password */}
          <Text style={styles.label}>{t.newPassword}</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.inputFlex}
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder={t.newPlaceholder}
              placeholderTextColor="#aaa"
              secureTextEntry={!showNew}
            />
            <TouchableOpacity onPress={() => setShowNew(!showNew)}>
              <Ionicons
                name={showNew ? 'eye-off' : 'eye'}
                size={20}
                color="#888"
              />
            </TouchableOpacity>
          </View>

          {/* Confirm New Password */}
          <Text style={styles.label}>{t.confirmPassword}</Text>
          <View style={styles.inputRow}>
            <TextInput
              style={styles.inputFlex}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder={t.confirmPlaceholder}
              placeholderTextColor="#aaa"
              secureTextEntry={!showConfirm}
            />
            <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}>
              <Ionicons
                name={showConfirm ? 'eye-off' : 'eye'}
                size={20}
                color="#888"
              />
            </TouchableOpacity>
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
              <Text style={styles.saveButtonText}>{t.changePassword}</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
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

  // ===== CONTENT =====
  content: { padding: 20 },
  iconContainer: {
    alignItems: 'center',
    marginVertical: 20,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#e6f7f5',
    justifyContent: 'center',
    alignSelf: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
    marginTop: 16,
  },
  inputRow: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  inputFlex: { flex: 1, fontSize: 15 },
  saveButton: {
    backgroundColor: '#0d9488',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 30,
  },
  saveButtonText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
});

export default ChangePasswordScreen;