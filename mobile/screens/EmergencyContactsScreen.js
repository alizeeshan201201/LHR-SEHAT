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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

// ── Translations ──
const translations = {
  en: {
    title: 'Emergency Contacts',
    infoText: 'Add up to 3 emergency contacts. These are private and only visible to you.',
    contact: 'Contact',
    name: 'Name',
    namePlaceholder: 'Contact name',
    phoneNumber: 'Phone Number',
    phonePlaceholder: '03XX-XXXXXXX',
    addContact: 'Add Contact',
    saveContacts: 'Save Contacts',

    // Alerts
    limitReached: 'Limit Reached',
    limitMsg: 'You can add up to 3 emergency contacts.',
    error: 'Error',
    errName: 'Contact name must be at least 2 characters',
    errPhone: 'Invalid phone number for',
    success: 'Success',
    saved: 'Emergency contacts saved!',
    ok: 'OK',
  },
  ur: {
    title: 'ہنگامی رابطے',
    infoText: '3 تک ہنگامی رابطے شامل کریں۔ یہ صرف آپ کو نظر آتے ہیں۔',
    contact: 'رابطہ',
    name: 'نام',
    namePlaceholder: 'رابطے کا نام',
    phoneNumber: 'فون نمبر',
    phonePlaceholder: '03XX-XXXXXXX',
    addContact: 'رابطہ شامل کریں',
    saveContacts: 'رابطے محفوظ کریں',

    // Alerts
    limitReached: 'حد پوری ہو گئی',
    limitMsg: 'آپ زیادہ سے زیادہ 3 ہنگامی رابطے شامل کر سکتے ہیں۔',
    error: 'خرابی',
    errName: 'رابطے کا نام کم از کم 2 حروف کا ہونا چاہیے',
    errPhone: 'غلط فون نمبر برائے',
    success: 'کامیابی',
    saved: 'ہنگامی رابطے محفوظ ہو گئے!',
    ok: 'ٹھیک ہے',
  },
};

const EmergencyContactsScreen = ({ navigation }) => {
  const { user, updateEmergencyContacts } = useAuth();

  // ── Language ──
  const [language, setLanguage] = useState('en');
  const t = translations[language];
  const toggleLanguage = () => setLanguage((p) => (p === 'en' ? 'ur' : 'en'));

  const [contacts, setContacts] = useState(
    user?.emergencyContacts?.length > 0
      ? user.emergencyContacts.map((c) => ({ name: c.name, phone: c.phone }))
      : [{ name: '', phone: '' }]
  );
  const [saving, setSaving] = useState(false);

  const addContact = () => {
    if (contacts.length >= 3) {
      Alert.alert(t.limitReached, t.limitMsg);
      return;
    }
    setContacts([...contacts, { name: '', phone: '' }]);
  };

  const removeContact = (index) => {
    const updated = contacts.filter((_, i) => i !== index);
    setContacts(updated.length > 0 ? updated : [{ name: '', phone: '' }]);
  };

  const updateContact = (index, field, value) => {
    const updated = [...contacts];
    updated[index][field] = value;
    setContacts(updated);
  };

  const handleSave = async () => {
    const validContacts = contacts.filter(
      (c) => c.name.trim() && c.phone.trim()
    );

    for (const contact of validContacts) {
      if (contact.name.trim().length < 2) {
        Alert.alert(t.error, t.errName);
        return;
      }
      if (
        !/^(\+92|0)?[0-9]{10,11}$/.test(contact.phone.replace(/[-\s]/g, ''))
      ) {
        Alert.alert(t.error, `${t.errPhone} ${contact.name}`);
        return;
      }
    }

    setSaving(true);
    const result = await updateEmergencyContacts(validContacts);
    setSaving(false);

    if (result.success) {
      Alert.alert(t.success, t.saved, [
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

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Info Box */}
        <View style={styles.infoBox}>
          <Ionicons name="information-circle" size={20} color="#0d9488" />
          <Text style={styles.infoText}>{t.infoText}</Text>
        </View>

        {/* Contact Cards */}
        {contacts.map((contact, index) => (
          <View key={index} style={styles.contactCard}>
            <View style={styles.contactHeader}>
              <Text style={styles.contactTitle}>{t.contact} {index + 1}</Text>
              {contacts.length > 1 && (
                <TouchableOpacity onPress={() => removeContact(index)}>
                  <Ionicons name="trash-outline" size={20} color="#ef4444" />
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.label}>{t.name}</Text>
            <TextInput
              style={styles.input}
              value={contact.name}
              onChangeText={(val) => updateContact(index, 'name', val)}
              placeholder={t.namePlaceholder}
              placeholderTextColor="#aaa"
              maxLength={50}
            />

            <Text style={styles.label}>{t.phoneNumber}</Text>
            <TextInput
              style={styles.input}
              value={contact.phone}
              onChangeText={(val) => updateContact(index, 'phone', val)}
              placeholder={t.phonePlaceholder}
              placeholderTextColor="#aaa"
              keyboardType="phone-pad"
              maxLength={15}
            />
          </View>
        ))}

        {/* Add Contact Button */}
        {contacts.length < 3 && (
          <TouchableOpacity style={styles.addButton} onPress={addContact}>
            <Ionicons name="add-circle-outline" size={20} color="#0d9488" />
            <Text style={styles.addButtonText}>{t.addContact}</Text>
          </TouchableOpacity>
        )}

        {/* Save Button */}
        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>{t.saveContacts}</Text>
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

  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#e6f7f5',
    borderRadius: 12,
    padding: 14,
    gap: 10,
    marginBottom: 20,
    alignItems: 'center',
  },
  infoText: { flex: 1, fontSize: 13, color: '#0d9488', lineHeight: 18 },

  contactCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  contactHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  contactTitle: { fontSize: 15, fontWeight: 'bold', color: '#1a1a2e' },

  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#555',
    marginBottom: 4,
    marginTop: 10,
  },
  input: {
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },

  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#0d9488',
    borderStyle: 'dashed',
    gap: 6,
    marginBottom: 16,
  },
  addButtonText: { fontSize: 14, fontWeight: '600', color: '#0d9488' },

  saveButton: {
    backgroundColor: '#0d9488',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  saveButtonText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
});

export default EmergencyContactsScreen;