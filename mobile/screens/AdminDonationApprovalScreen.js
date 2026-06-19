import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Image, Alert, Modal } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

const PENDING_DONATIONS = [
  { id: 'DN1003', userName: 'Ahmad Khan', userPhone: '03001234567', amount: 5000, transactionId: 'TX9876543212', screenshotUri: null, submittedAt: '2025-01-25 14:30' },
  { id: 'DN1004', userName: 'Sara Malik', userPhone: '03007654321', amount: 2500, transactionId: 'TX9876543213', screenshotUri: null, submittedAt: '2025-01-25 16:10' },
];

const AdminDonationApprovalScreen = ({ navigation }) => {
  const [donations, setDonations] = useState(PENDING_DONATIONS);
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const handleApprove = (donation) => {
    Alert.alert(
      'Approve Donation?',
      `Confirm PKR ${donation.amount.toLocaleString()} from ${donation.userName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Approve',
          onPress: () => {
            // TODO: API call to approve & add to user profile total
            setDonations((prev) => prev.filter((d) => d.id !== donation.id));
            setShowModal(false);
            Alert.alert('✅ Approved', `Donation marked as DONE. PKR ${donation.amount.toLocaleString()} added to ${donation.userName}'s profile.`);
          },
        },
      ]
    );
  };

  const handleReject = (donation) => {
    Alert.alert(
      'Reject Donation?',
      'Donor will be notified. Reason will be required.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: () => {
            setDonations((prev) => prev.filter((d) => d.id !== donation.id));
            setShowModal(false);
          },
        },
      ]
    );
  };

  const handleUploadBill = async (donation) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchImageLibraryAsync({ quality: 0.7 });
    if (!result.canceled) {
      // TODO: upload to backend & link to donation/patient case
      Alert.alert('✅ Bill Uploaded', 'Receipt linked to this donation. Donors can now see it.');
    }
  };

  const openDetails = (d) => {
    setSelectedDonation(d);
    setShowModal(true);
  };

  const totalPendingAmount = donations.reduce((s, d) => s + d.amount, 0);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d9488" />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Donation Approvals</Text>
        <View style={{ width: 36 }} />
      </View>

      <View style={styles.statsBar}>
        <Text style={styles.statsLabel}>Pending Approvals</Text>
        <Text style={styles.statsValue}>{donations.length} • PKR {totalPendingAmount.toLocaleString()}</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {donations.length === 0 ? (
          <View style={styles.empty}>
            <MaterialCommunityIcons name="check-all" size={64} color="#22c55e" />
            <Text style={styles.emptyText}>All caught up! No pending approvals.</Text>
          </View>
        ) : (
          donations.map((d) => (
            <View key={d.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{d.userName[0]}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.userName}>{d.userName}</Text>
                  <Text style={styles.userPhone}>{d.userPhone}</Text>
                </View>
                <View style={styles.pendingBadge}>
                  <Text style={styles.pendingBadgeText}>PENDING</Text>
                </View>
              </View>

              <View style={styles.detailGrid}>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>Amount</Text>
                  <Text style={styles.detailAmount}>PKR {d.amount.toLocaleString()}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Text style={styles.detailLabel}>TID</Text>
                  <Text style={styles.detailValue}>{d.transactionId}</Text>
                </View>
              </View>

              <Text style={styles.dateText}>Submitted: {d.submittedAt}</Text>

              <View style={styles.cardActions}>
                <TouchableOpacity style={styles.viewBtn} onPress={() => openDetails(d)}>
                  <Ionicons name="eye-outline" size={16} color="#0d9488" />
                  <Text style={styles.viewBtnText}>View Proof</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.rejectBtn} onPress={() => handleReject(d)}>
                  <Ionicons name="close" size={16} color="#fff" />
                  <Text style={styles.rejectBtnText}>Reject</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.approveBtn} onPress={() => handleApprove(d)}>
                  <Ionicons name="checkmark" size={16} color="#fff" />
                  <Text style={styles.approveBtnText}>Approve</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* DETAILS MODAL */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Donation Proof</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color="#1a1a2e" />
              </TouchableOpacity>
            </View>
            {selectedDonation && (
              <ScrollView>
                <View style={styles.modalRow}><Text style={styles.modalLabel}>Donor:</Text><Text style={styles.modalVal}>{selectedDonation.userName}</Text></View>
                <View style={styles.modalRow}><Text style={styles.modalLabel}>Phone:</Text><Text style={styles.modalVal}>{selectedDonation.userPhone}</Text></View>
                <View style={styles.modalRow}><Text style={styles.modalLabel}>Amount:</Text><Text style={[styles.modalVal, { color: '#0d9488', fontWeight: 'bold' }]}>PKR {selectedDonation.amount.toLocaleString()}</Text></View>
                <View style={styles.modalRow}><Text style={styles.modalLabel}>TID:</Text><Text style={styles.modalVal}>{selectedDonation.transactionId}</Text></View>

                <Text style={styles.modalLabel}>Screenshot:</Text>
                <View style={styles.screenshotPlaceholder}>
                  {selectedDonation.screenshotUri ? (
                    <Image source={{ uri: selectedDonation.screenshotUri }} style={{ width: '100%', height: 300, borderRadius: 8 }} />
                  ) : (
                    <View style={{ alignItems: 'center', padding: 40 }}>
                      <Ionicons name="image-outline" size={64} color="#ccc" />
                      <Text style={{ color: '#888', marginTop: 8 }}>Screenshot would appear here</Text>
                    </View>
                  )}
                </View>

                <TouchableOpacity style={styles.uploadBillBtn} onPress={() => handleUploadBill(selectedDonation)}>
                  <Ionicons name="cloud-upload-outline" size={18} color="#fff" />
                  <Text style={styles.uploadBillText}>Upload Hospital Bill / Receipt</Text>
                </TouchableOpacity>

                <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                  <TouchableOpacity style={[styles.rejectBtn, { flex: 1 }]} onPress={() => handleReject(selectedDonation)}>
                    <Ionicons name="close" size={16} color="#fff" />
                    <Text style={styles.rejectBtnText}>Reject</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.approveBtn, { flex: 1 }]} onPress={() => handleApprove(selectedDonation)}>
                    <Ionicons name="checkmark" size={16} color="#fff" />
                    <Text style={styles.approveBtnText}>Approve</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#0d9488', paddingTop: 50, paddingBottom: 16, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  statsBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 14, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  statsLabel: { fontSize: 13, color: '#888' },
  statsValue: { fontSize: 14, fontWeight: 'bold', color: '#0d9488' },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 12, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6 },
  cardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#e6f7f5', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  avatarText: { fontSize: 16, fontWeight: 'bold', color: '#0d9488' },
  userName: { fontSize: 14, fontWeight: 'bold', color: '#1a1a2e' },
  userPhone: { fontSize: 11, color: '#888' },
  pendingBadge: { backgroundColor: '#fef3c7', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  pendingBadgeText: { fontSize: 10, color: '#f59e0b', fontWeight: '700' },
  detailGrid: { flexDirection: 'row', gap: 10, marginBottom: 8 },
  detailItem: { flex: 1, backgroundColor: '#f9fafb', padding: 10, borderRadius: 8 },
  detailLabel: { fontSize: 10, color: '#888' },
  detailAmount: { fontSize: 16, fontWeight: 'bold', color: '#0d9488', marginTop: 2 },
  detailValue: { fontSize: 13, fontWeight: '600', color: '#1a1a2e', marginTop: 2 },
  dateText: { fontSize: 11, color: '#888', marginBottom: 10 },
  cardActions: { flexDirection: 'row', gap: 8 },
  viewBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, borderWidth: 1.5, borderColor: '#0d9488', paddingVertical: 8, borderRadius: 8 },
  viewBtnText: { color: '#0d9488', fontSize: 12, fontWeight: '700' },
  rejectBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: '#ef4444', paddingVertical: 8, borderRadius: 8 },
  rejectBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  approveBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, backgroundColor: '#22c55e', paddingVertical: 8, borderRadius: 8 },
  approveBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  empty: { alignItems: 'center', paddingVertical: 80 },
  emptyText: { fontSize: 14, color: '#888', marginTop: 12 },

  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#1a1a2e' },
  modalRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  modalLabel: { fontSize: 13, color: '#888' },
  modalVal: { fontSize: 13, color: '#1a1a2e', fontWeight: '600' },
  screenshotPlaceholder: { backgroundColor: '#f9fafb', borderRadius: 8, marginVertical: 12, overflow: 'hidden' },
  uploadBillBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#0d9488', paddingVertical: 12, borderRadius: 10, marginTop: 8 },
  uploadBillText: { color: '#fff', fontSize: 14, fontWeight: '700' },
});

export default AdminDonationApprovalScreen;