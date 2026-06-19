import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  BackHandler,
  Modal,
  TextInput,
  ActivityIndicator,
  Image,
  RefreshControl,
  Linking,
  Animated,
  Dimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const THEME = {
  primary: '#0d9488',
  primaryLight: '#f0fdfa',
  primaryBorder: '#99f6e4',
  accent: '#ef4444',
  bg: '#f8fafc',
  card: '#ffffff',
  text: '#1e293b',
  textSecondary: '#64748b',
  textMuted: '#94a3b8',
  border: '#e2e8f0',
};

const translations = {
  en: {
    appName: 'LHRSEHAT',
    defaultCity: 'Lahore',
    pageTitle: '🩸 Blood Donation',

    myStatusTitle: 'My Donation Status',
    myStatusSubtitle: 'Blood Donation Profile',
    bloodGroupLabel: 'Blood Group',
    eligible: 'Eligible to Donate',
    notEligible: 'Not Eligible Yet',
    total: 'Total',
    lastDonation: 'Last Donation',
    nextEligible: 'Next Eligible',
    now: 'Now!',
    na: 'N/A',

    tabActive: 'Active Requests',
    tabMy: 'My Requests',
    tabCompleted: 'Completed',

    all: 'All',

    critical: '🆘 Critical',
    urgent: '🚨 Urgent',
    normal: '🩸 Normal',
    urgencyCritical: 'Critical',
    urgencyUrgent: 'Urgent',
    urgencyNormal: 'Normal',

    units: 'units',
    donors: 'donors',
    verified: 'verified',
    pledgeBtn: 'Pledge to Donate',
    youvePledged: "You've Pledged",
    uploadProof: 'Upload Proof',
    yourRequest: 'Your Request',
    callContact: 'Call',
    contact: 'Contact',
    cancelRequest: 'Cancel Request',

    active: 'Active',
    fulfilled: 'Fulfilled',
    cancelled: 'Cancelled',
    expired: 'Expired',

    emptyActive: 'No active blood requests right now',
    emptyMy: "You haven't made any requests yet",
    emptyCompleted: 'No completed requests yet',
    loading: 'Loading requests...',

    justNow: 'Just now',

    bottomNote: 'Donors must wait 90 days between donations. Upload proof after donating for admin verification.',

    modalTitle: '🩸 New Blood Request',
    patientName: 'Patient Name *',
    patientNamePh: 'Enter patient name',
    bloodGroupNeeded: 'Blood Group Needed *',
    urgencyLevel: 'Urgency Level',
    unitsNeeded: 'Units Needed',
    hospitalName: 'Hospital Name *',
    hospitalNamePh: 'Hospital name',
    hospitalAddress: 'Hospital Address',
    hospitalAddressPh: 'Hospital address (optional)',
    wardRoom: 'Ward / Room Number',
    wardRoomPh: 'Ward or room (optional)',
    contactName: 'Contact Name *',
    contactNamePh: 'Your name',
    contactPhone: 'Contact Phone *',
    contactPhonePh: '03XX-XXXXXXX',
    additionalNotes: 'Additional Notes',
    additionalNotesPh: 'Any additional info...',
    sendRequest: 'Send Blood Request',
    modalNote: 'This request will notify all compatible donors in Lahore.',

    proofTitle: '📋 Upload Donation Proof',
    proofSubtitle: 'Take a photo or select an image of your donation receipt.',
    camera: 'Camera',
    gallery: 'Gallery',
    cancel: 'Cancel',
    submit: 'Submit',

    errPatientName: 'Patient name is required',
    errBloodGroup: 'Please select a blood group',
    errHospital: 'Hospital name is required',
    errContactName: 'Contact name is required',
    errContactPhone: 'Contact phone is required',
    successCreated: '✅ Request Created!',
    successCreatedMsg: 'Your blood request has been sent to all compatible donors.',
    pledgeTitle: '🩸 Pledge to Donate',
    pledgeMsg: 'Are you willing to donate',
    pledgeMsgAt: 'blood at',
    yesPledge: 'Yes, I Pledge!',
    thankYou: '🙏 Thank You!',
    pledgeRecorded: 'Your pledge has been recorded.',
    permissionRequired: 'Permission Required',
    galleryPermission: 'Gallery permission is needed.',
    cameraPermission: 'Camera permission is needed.',
    errProofPhoto: 'Please select or take a photo of your donation proof.',
    proofUploaded: '✅ Proof Uploaded!',
    awaitingVerify: 'Awaiting admin verification.',
    cancelReqTitle: 'Cancel Request?',
    cancelReqMsg: 'Are you sure?',
    no: 'No',
    yesCancel: 'Yes, Cancel',
    cancelledMsg: 'Request cancelled.',
    error: 'Error',
  },

  ur: {
    appName: 'لاہور صحت',
    defaultCity: 'لاہور',
    pageTitle: '🩸 خون کا عطیہ',

    // Status Card
    myStatusTitle: 'میرے عطیہ کی حالت',
    myStatusSubtitle: 'خون کے عطیہ کا پروفائل',
    bloodGroupLabel: 'بلڈ گروپ',
    eligible: 'عطیہ کے لیے اہل',
    notEligible: 'ابھی اہل نہیں',
    total: 'کل',
    lastDonation: 'آخری عطیہ',
    nextEligible: 'اگلی اہلیت',
    now: 'ابھی!',
    na: 'دستیاب نہیں',

    // Tabs
    tabActive: 'فعال درخواستیں',
    tabMy: 'میری درخواستیں',
    tabCompleted: 'مکمل شدہ',

    // Filter
    all: 'تمام',

    // Urgency
    critical: '🆘 انتہائی ضروری',
    urgent: '🚨 ضروری',
    normal: '🩸 عام',
    urgencyCritical: 'انتہائی ضروری',
    urgencyUrgent: 'ضروری',
    urgencyNormal: 'عام',

    // Card
    units: 'یونٹ',
    donors: 'عطیہ دہندگان',
    verified: 'تصدیق شدہ',
    pledgeBtn: 'عطیہ دینے کا عہد',
    youvePledged: 'آپ نے عہد کیا',
    uploadProof: 'ثبوت اپ لوڈ کریں',
    yourRequest: 'آپ کی درخواست',
    callContact: 'کال کریں',
    contact: 'رابطہ',
    cancelRequest: 'درخواست منسوخ کریں',

    // Status
    active: 'فعال',
    fulfilled: 'پوری ہوئی',
    cancelled: 'منسوخ',
    expired: 'ختم',

    // Empty states
    emptyActive: 'ابھی کوئی فعال خون کی درخواست نہیں',
    emptyMy: 'آپ نے ابھی تک کوئی درخواست نہیں کی',
    emptyCompleted: 'ابھی تک کوئی مکمل درخواست نہیں',
    loading: 'درخواستیں لوڈ ہو رہی ہیں...',

    // Time
    justNow: 'ابھی',

    // Note
    bottomNote: 'عطیہ دہندگان کو عطیات کے درمیان 90 دن انتظار کرنا چاہیے۔ عطیہ کے بعد ایڈمن کی تصدیق کے لیے ثبوت اپ لوڈ کریں۔',

    // Create Modal
    modalTitle: '🩸 نئی خون کی درخواست',
    patientName: 'مریض کا نام *',
    patientNamePh: 'مریض کا نام درج کریں',
    bloodGroupNeeded: 'مطلوبہ بلڈ گروپ *',
    urgencyLevel: 'ضرورت کی سطح',
    unitsNeeded: 'مطلوبہ یونٹ',
    hospitalName: 'ہسپتال کا نام *',
    hospitalNamePh: 'ہسپتال کا نام',
    hospitalAddress: 'ہسپتال کا پتہ',
    hospitalAddressPh: 'ہسپتال کا پتہ (اختیاری)',
    wardRoom: 'وارڈ / کمرہ نمبر',
    wardRoomPh: 'وارڈ یا کمرہ (اختیاری)',
    contactName: 'رابطہ نام *',
    contactNamePh: 'آپ کا نام',
    contactPhone: 'رابطہ فون *',
    contactPhonePh: '03XX-XXXXXXX',
    additionalNotes: 'اضافی نوٹس',
    additionalNotesPh: 'کوئی اضافی معلومات...',
    sendRequest: 'خون کی درخواست بھیجیں',
    modalNote: 'یہ درخواست لاہور میں تمام موزوں عطیہ دہندگان کو مطلع کرے گی۔',

    // Proof Modal
    proofTitle: '📋 عطیہ کا ثبوت اپ لوڈ کریں',
    proofSubtitle: 'اپنے عطیہ کی رسید کی تصویر کھینچیں یا منتخب کریں۔',
    camera: 'کیمرہ',
    gallery: 'گیلری',
    cancel: 'منسوخ',
    submit: 'جمع کریں',

    // Alerts
    errPatientName: 'مریض کا نام درکار ہے',
    errBloodGroup: 'براہ کرم بلڈ گروپ منتخب کریں',
    errHospital: 'ہسپتال کا نام درکار ہے',
    errContactName: 'رابطہ نام درکار ہے',
    errContactPhone: 'رابطہ فون درکار ہے',
    successCreated: '✅ درخواست بن گئی!',
    successCreatedMsg: 'آپ کی خون کی درخواست تمام موزوں عطیہ دہندگان کو بھیج دی گئی ہے۔',
    pledgeTitle: '🩸 عطیہ دینے کا عہد',
    pledgeMsg: 'کیا آپ',
    pledgeMsgAt: 'خون عطیہ کرنے کے لیے تیار ہیں؟ مقام:',
    yesPledge: 'ہاں، میں عہد کرتا ہوں!',
    thankYou: '🙏 شکریہ!',
    pledgeRecorded: 'آپ کا عہد ریکارڈ کر لیا گیا ہے۔',
    permissionRequired: 'اجازت درکار',
    galleryPermission: 'گیلری کی اجازت درکار ہے۔',
    cameraPermission: 'کیمرہ کی اجازت درکار ہے۔',
    errProofPhoto: 'براہ کرم اپنے عطیہ کے ثبوت کی تصویر منتخب کریں یا کھینچیں۔',
    proofUploaded: '✅ ثبوت اپ لوڈ ہو گیا!',
    awaitingVerify: 'ایڈمن کی تصدیق کا انتظار ہے۔',
    cancelReqTitle: 'درخواست منسوخ کریں؟',
    cancelReqMsg: 'کیا آپ پرکھے ہیں؟',
    no: 'نہیں',
    yesCancel: 'ہاں، منسوخ کریں',
    cancelledMsg: 'درخواست منسوخ ہو گئی۔',
    error: 'خرابی',
  },
};

const BloodDonationScreen = ({ navigation, route }) => {
  const {
    user,
    bloodGroup,
    donationStats,
    reliabilityScore,
    createBloodRequest,
    getActiveBloodRequests,
    getMyBloodRequests,
    getCompletedBloodRequests,
    pledgeBloodDonation,
    uploadDonationProof,
    cancelBloodRequest,
    refreshUser,
    unreadNotifications,
  } = useAuth();

  const fromHome = route.params?.fromHome || false;

  const [language, setLanguage] = useState('en');
  const t = translations[language];
  const toggleLanguage = () => setLanguage((p) => (p === 'en' ? 'ur' : 'en'));

  const URGENCY_LEVELS = [
    { id: 'normal', label: t.urgencyNormal, color: '#22c55e', icon: 'time-outline' },
    { id: 'urgent', label: t.urgencyUrgent, color: '#f59e0b', icon: 'alert-circle-outline' },
    { id: 'critical', label: t.urgencyCritical, color: '#ef4444', icon: 'warning-outline' },
  ];

  const [activeTab, setActiveTab] = useState('requests');
  const [activeRequests, setActiveRequests] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [completedRequests, setCompletedRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterBloodGroup, setFilterBloodGroup] = useState(null);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [reqPatientName, setReqPatientName] = useState('');
  const [reqBloodGroup, setReqBloodGroup] = useState('');
  const [reqHospitalName, setReqHospitalName] = useState('');
  const [reqHospitalAddress, setReqHospitalAddress] = useState('');
  const [reqWardNumber, setReqWardNumber] = useState('');
  const [reqContactName, setReqContactName] = useState(user?.name || '');
  const [reqContactPhone, setReqContactPhone] = useState(user?.phone || '');
  const [reqUnitsNeeded, setReqUnitsNeeded] = useState('1');
  const [reqUrgency, setReqUrgency] = useState('normal');
  const [reqNotes, setReqNotes] = useState('');

  const [showProofModal, setShowProofModal] = useState(false);
  const [proofRequestId, setProofRequestId] = useState(null);
  const [proofImage, setProofImage] = useState(null);
  const [uploading, setUploading] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;

  const handleBack = useCallback(() => {
    if (fromHome) navigation.navigate('HomeTab');
    else navigation.goBack();
  }, [fromHome, navigation]);

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (fromHome) { navigation.navigate('HomeTab'); return true; }
        return false;
      };
      const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);
      return () => subscription.remove();
    }, [fromHome, navigation])
  );

  const loadData = async () => {
    setLoading(true);
    try {
      const [activeData, myData, completedData] = await Promise.all([
        getActiveBloodRequests(filterBloodGroup),
        getMyBloodRequests(),
        getCompletedBloodRequests(),
      ]);
      if (activeData) setActiveRequests(activeData.requests || []);
      if (myData) setMyRequests(myData.requests || []);
      if (completedData) setCompletedRequests(completedData.requests || []);
    } catch (error) {
      console.log('Load blood data error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [filterBloodGroup]);
  useFocusEffect(useCallback(() => { loadData(); }, []));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    await refreshUser();
    setRefreshing(false);
  };

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.04, duration: 500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return t.na;
    return new Date(dateString).toLocaleDateString(language === 'ur' ? 'ur-PK' : 'en-US', {
      year: 'numeric', month: 'short', day: 'numeric',
    });
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return '';
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMins < 1) return t.justNow;
    if (language === 'ur') {
      if (diffMins < 60) return `${diffMins} منٹ پہلے`;
      if (diffHours < 24) return `${diffHours} گھنٹے پہلے`;
      if (diffDays < 7) return `${diffDays} دن پہلے`;
      return formatDate(dateString);
    }
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return formatDate(dateString);
  };

  const isEligible = () => {
    if (!donationStats.lastDonationDate) return true;
    return new Date() >= new Date(donationStats.nextEligibleDate);
  };

  const getUrgencyStyle = (urgency) => {
    switch (urgency) {
      case 'critical': return { bg: '#fef2f2', color: '#ef4444', label: t.critical };
      case 'urgent': return { bg: '#fffbeb', color: '#f59e0b', label: t.urgent };
      default: return { bg: '#f0fdf4', color: '#22c55e', label: t.normal };
    }
  };

  const getStatusLabel = (status) => {
    const map = {
      active: t.active,
      fulfilled: t.fulfilled,
      cancelled: t.cancelled,
      expired: t.expired,
    };
    return map[status] || status;
  };

  const handleCreateRequest = async () => {
    if (!reqPatientName.trim()) return Alert.alert(t.error, t.errPatientName);
    if (!reqBloodGroup) return Alert.alert(t.error, t.errBloodGroup);
    if (!reqHospitalName.trim()) return Alert.alert(t.error, t.errHospital);
    if (!reqContactName.trim()) return Alert.alert(t.error, t.errContactName);
    if (!reqContactPhone.trim()) return Alert.alert(t.error, t.errContactPhone);

    setCreating(true);
    const result = await createBloodRequest({
      patientName: reqPatientName.trim(),
      bloodGroup: reqBloodGroup,
      hospitalName: reqHospitalName.trim(),
      hospitalAddress: reqHospitalAddress.trim(),
      wardNumber: reqWardNumber.trim(),
      contactName: reqContactName.trim(),
      contactPhone: reqContactPhone.trim(),
      unitsNeeded: parseInt(reqUnitsNeeded) || 1,
      urgency: reqUrgency,
      additionalNotes: reqNotes.trim(),
    });
    setCreating(false);

    if (result.success) {
      setShowCreateModal(false);
      resetCreateForm();
      Alert.alert(t.successCreated, t.successCreatedMsg);
      loadData();
    } else {
      Alert.alert(t.error, result.error);
    }
  };

  const resetCreateForm = () => {
    setReqPatientName(''); setReqBloodGroup(''); setReqHospitalName('');
    setReqHospitalAddress(''); setReqWardNumber(''); setReqContactName(user?.name || '');
    setReqContactPhone(user?.phone || ''); setReqUnitsNeeded('1'); setReqUrgency('normal'); setReqNotes('');
  };

  const handlePledge = (request) => {
    Alert.alert(
      t.pledgeTitle,
      `${t.pledgeMsg} ${request.bloodGroup} ${t.pledgeMsgAt} ${request.hospitalName}?`,
      [
        { text: t.cancel, style: 'cancel' },
        { text: t.yesPledge, onPress: async () => {
          const result = await pledgeBloodDonation(request.id);
          if (result.success) { Alert.alert(t.thankYou, t.pledgeRecorded); loadData(); }
          else Alert.alert(t.error, result.error);
        }},
      ]
    );
  };

  const handlePickProofImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert(t.permissionRequired, t.galleryPermission); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.3,
      base64: true,
    });
    if (!result.canceled && result.assets[0]) {
      console.log('📸 Image base64 size:', result.assets[0].base64.length, 'chars');
      setProofImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') { Alert.alert(t.permissionRequired, t.cameraPermission); return; }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.3,
      base64: true,
    });
    if (!result.canceled && result.assets[0]) {
      console.log('📸 Image base64 size:', result.assets[0].base64.length, 'chars');
      setProofImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const handleSubmitProof = async () => {
    if (!proofImage) { Alert.alert(t.error, t.errProofPhoto); return; }
    setUploading(true);
    const result = await uploadDonationProof(proofRequestId, proofImage);
    setUploading(false);
    if (result.success) {
      setShowProofModal(false); setProofImage(null); setProofRequestId(null);
      Alert.alert(t.proofUploaded, t.awaitingVerify);
      loadData();
    } else Alert.alert(t.error, result.error);
  };

  const openProofUpload = (requestId) => { setProofRequestId(requestId); setProofImage(null); setShowProofModal(true); };

  const handleCancelRequest = (requestId) => {
    Alert.alert(t.cancelReqTitle, t.cancelReqMsg, [
      { text: t.no, style: 'cancel' },
      { text: t.yesCancel, style: 'destructive', onPress: async () => {
        const result = await cancelBloodRequest(requestId);
        if (result.success) { Alert.alert(t.cancelled, t.cancelledMsg); loadData(); }
        else Alert.alert(t.error, result.error);
      }},
    ]);
  };

  const renderStatusCard = () => (
    <View style={s.statusCard}>
      <View style={s.statusCardHeader}>
        <View style={s.statusCardIcon}>
          <Ionicons name="water" size={20} color={THEME.accent} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.statusCardTitle}>{t.myStatusTitle}</Text>
          <Text style={s.statusCardSubtitle}>{t.myStatusSubtitle}</Text>
        </View>
        <View style={s.reliabilityBadge}>
          <Ionicons name="shield-checkmark" size={13} color={THEME.primary} />
          <Text style={s.reliabilityText}>{reliabilityScore}%</Text>
        </View>
      </View>

      <View style={s.statusMainRow}>
        <View style={s.bloodCircle}>
          <Text style={s.bloodCircleText}>{bloodGroup || '?'}</Text>
        </View>
        <View style={s.statusInfoCol}>
          <Text style={s.bloodLabel}>{t.bloodGroupLabel}</Text>
          <View style={s.eligibleRow}>
            <View style={[s.eligibleDot, { backgroundColor: isEligible() ? '#22c55e' : '#f59e0b' }]} />
            <Text style={[s.eligibleText, { color: isEligible() ? '#22c55e' : '#f59e0b' }]}>
              {isEligible() ? t.eligible : t.notEligible}
            </Text>
          </View>
        </View>
      </View>

      <View style={s.statsRow}>
        <View style={s.statItem}>
          <Text style={s.statValue}>{donationStats.totalDonations}</Text>
          <Text style={s.statLabel}>{t.total}</Text>
        </View>
        <View style={s.statSep} />
        <View style={s.statItem}>
          <Text style={s.statValue}>{formatDate(donationStats.lastDonationDate)}</Text>
          <Text style={s.statLabel}>{t.lastDonation}</Text>
        </View>
        <View style={s.statSep} />
        <View style={s.statItem}>
          <Text style={[s.statValue, { color: isEligible() ? '#22c55e' : '#f59e0b' }]}>
            {!donationStats.lastDonationDate ? t.now : isEligible() ? t.now : formatDate(donationStats.nextEligibleDate)}
          </Text>
          <Text style={s.statLabel}>{t.nextEligible}</Text>
        </View>
      </View>
    </View>
  );

  const renderTabs = () => (
    <View style={s.tabRow}>
      {[
        { id: 'requests', label: t.tabActive, icon: 'pulse-outline', count: activeRequests.length },
        { id: 'myRequests', label: t.tabMy, icon: 'person-outline', count: myRequests.length },
        { id: 'completed', label: t.tabCompleted, icon: 'checkmark-done-outline', count: completedRequests.length },
      ].map((tab) => (
        <TouchableOpacity
          key={tab.id}
          style={[s.tabItem, activeTab === tab.id && s.tabItemActive]}
          onPress={() => setActiveTab(tab.id)}
          activeOpacity={0.7}
        >
          <Ionicons name={tab.icon} size={16} color={activeTab === tab.id ? THEME.primary : THEME.textMuted} />
          <Text style={[s.tabLabel, activeTab === tab.id && s.tabLabelActive]} numberOfLines={1}>{tab.label}</Text>
          {tab.count > 0 && (
            <View style={[s.tabCount, activeTab === tab.id && s.tabCountActive]}>
              <Text style={[s.tabCountText, activeTab === tab.id && s.tabCountTextActive]}>{tab.count}</Text>
            </View>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderFilter = () => {
    if (activeTab !== 'requests') return null;
    return (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filterRow} style={{ marginBottom: 12 }}>
        <TouchableOpacity style={[s.filterChip, !filterBloodGroup && s.filterChipActive]} onPress={() => setFilterBloodGroup(null)}>
          <Text style={[s.filterChipText, !filterBloodGroup && s.filterChipTextActive]}>{t.all}</Text>
        </TouchableOpacity>
        {BLOOD_GROUPS.map((group) => (
          <TouchableOpacity
            key={group}
            style={[s.filterChip, filterBloodGroup === group && s.filterChipActive]}
            onPress={() => setFilterBloodGroup(filterBloodGroup === group ? null : group)}
          >
            <Text style={[s.filterChipText, filterBloodGroup === group && s.filterChipTextActive]}>{group}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    );
  };

  const renderRequestCard = (request) => {
    const urg = getUrgencyStyle(request.urgency);
    const isCritical = request.urgency === 'critical';
    const Wrapper = isCritical ? Animated.View : View;
    const wrapperProps = isCritical
      ? { style: [s.card, s.cardCritical, { transform: [{ scale: pulseAnim }] }] }
      : { style: s.card };

    return (
      <Wrapper key={request.id} {...wrapperProps}>
        <View style={[s.cardBadgeRow, { backgroundColor: urg.bg }]}>
          <Text style={[s.cardBadgeText, { color: urg.color }]}>{urg.label}</Text>
          <Text style={s.cardTime}>{formatTimeAgo(request.createdAt)}</Text>
        </View>

        <View style={s.cardMainRow}>
          <View style={[s.cardIconCircle, { borderColor: urg.color }]}>
            <Text style={[s.cardIconText, { color: urg.color }]}>{request.bloodGroup}</Text>
          </View>
          <View style={s.cardInfo}>
            <Text style={s.cardTitle}>{request.patientName}</Text>
            <View style={s.cardLocationRow}>
              <Ionicons name="business-outline" size={13} color={THEME.textMuted} />
              <Text style={s.cardSubtitle}>{request.hospitalName}</Text>
            </View>
            {request.area ? (
              <View style={s.cardLocationRow}>
                <Ionicons name="location-outline" size={13} color={THEME.textMuted} />
                <Text style={s.cardSubtitleSmall}>{request.area}</Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={s.cardMetaRow}>
          <View style={s.cardMeta}>
            <Ionicons name="water-outline" size={13} color={THEME.textSecondary} />
            <Text style={s.cardMetaText}>{request.unitsFulfilled || 0}/{request.unitsNeeded} {t.units}</Text>
          </View>
          <View style={s.cardMeta}>
            <Ionicons name="people-outline" size={13} color={THEME.textSecondary} />
            <Text style={s.cardMetaText}>{request.donorsCount} {t.donors}</Text>
          </View>
        </View>

        <View style={s.progressBg}>
          <View style={[s.progressFill, { width: `${Math.min(100, ((request.unitsFulfilled || 0) / request.unitsNeeded) * 100)}%`, backgroundColor: urg.color }]} />
        </View>

        {!request.isMyRequest && !request.hasPledged && (
          <TouchableOpacity style={[s.actionBtn, { backgroundColor: urg.color }]} onPress={() => handlePledge(request)} activeOpacity={0.7}>
            <Ionicons name="heart" size={16} color="#fff" />
            <Text style={s.actionBtnText}>{t.pledgeBtn}</Text>
          </TouchableOpacity>
        )}

        {request.hasPledged && (
          <View style={s.pledgedRow}>
            <View style={s.pledgedBadge}>
              <Ionicons name="checkmark-circle" size={15} color={THEME.primary} />
              <Text style={s.pledgedText}>{t.youvePledged}</Text>
            </View>
            <TouchableOpacity style={s.proofBtn} onPress={() => openProofUpload(request.id)}>
              <Ionicons name="camera" size={13} color="#fff" />
              <Text style={s.proofBtnText}>{t.uploadProof}</Text>
            </TouchableOpacity>
          </View>
        )}

        {request.isMyRequest && (
          <View style={s.myBadge}>
            <Ionicons name="person-circle" size={15} color={THEME.primary} />
            <Text style={s.myBadgeText}>{t.yourRequest}</Text>
          </View>
        )}

        {request.contactPhone && (
          <TouchableOpacity style={s.contactBtn} onPress={() => Linking.openURL(`tel:${request.contactPhone}`)}>
            <Ionicons name="call-outline" size={14} color={THEME.primary} />
            <Text style={s.contactBtnText}>{t.callContact} {request.contactName || t.contact}</Text>
          </TouchableOpacity>
        )}
      </Wrapper>
    );
  };

  const renderMyRequestCard = (request) => {
    const urg = getUrgencyStyle(request.urgency);
    const statusColors = { active: '#22c55e', fulfilled: THEME.primary, cancelled: '#ef4444', expired: '#888' };
    const sc = statusColors[request.status] || '#888';

    return (
      <View key={request.id} style={s.card}>
        <View style={s.myReqHeader}>
          <View style={[s.statusDot, { backgroundColor: sc }]} />
          <Text style={[s.myReqStatus, { color: sc }]}>{getStatusLabel(request.status)}</Text>
          <Text style={s.cardTime}>{formatTimeAgo(request.createdAt)}</Text>
        </View>
        <View style={s.cardMainRow}>
          <View style={[s.cardIconCircle, { borderColor: urg.color }]}>
            <Text style={[s.cardIconText, { color: urg.color }]}>{request.bloodGroup}</Text>
          </View>
          <View style={s.cardInfo}>
            <Text style={s.cardTitle}>{request.patientName}</Text>
            <Text style={s.cardSubtitle}>{request.hospitalName}</Text>
          </View>
        </View>
        <View style={s.cardMetaRow}>
          <Text style={s.cardMetaText}>
            {request.unitsFulfilled || 0}/{request.unitsNeeded} {t.units} • {request.donorsCount} {t.donors} • {request.verifiedDonors || 0} {t.verified}
          </Text>
        </View>
        <View style={s.progressBg}>
          <View style={[s.progressFill, { width: `${Math.min(100, ((request.unitsFulfilled || 0) / request.unitsNeeded) * 100)}%`, backgroundColor: sc }]} />
        </View>
        {request.status === 'active' && (
          <TouchableOpacity style={s.cancelBtn} onPress={() => handleCancelRequest(request.id)}>
            <Ionicons name="close-circle-outline" size={16} color="#ef4444" />
            <Text style={s.cancelBtnText}>{t.cancelRequest}</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderCompletedCard = (request) => (
    <View key={request.id} style={[s.card, s.completedCard]}>
      <View style={s.completedHeader}>
        <Ionicons name="checkmark-circle" size={18} color={THEME.primary} />
        <Text style={s.completedTitle}>{t.fulfilled}</Text>
        <Text style={s.cardTime}>{formatDate(request.fulfilledAt)}</Text>
      </View>
      <View style={s.cardMainRow}>
        <View style={[s.cardIconCircle, { borderColor: THEME.primary }]}>
          <Text style={[s.cardIconText, { color: THEME.primary }]}>{request.bloodGroup}</Text>
        </View>
        <View style={s.cardInfo}>
          <Text style={s.cardTitle}>{request.patientName}</Text>
          <Text style={s.cardSubtitle}>{request.hospitalName}</Text>
          <Text style={s.completedDonors}>{request.donorsCount} {t.donors} • {request.unitsFulfilled} {t.units}</Text>
        </View>
      </View>
    </View>
  );

  const renderEmptyState = (message, icon) => (
    <View style={s.emptyState}>
      <Ionicons name={icon || 'water-outline'} size={48} color="#cbd5e1" />
      <Text style={s.emptyStateText}>{message}</Text>
    </View>
  );

  const renderCreateModal = () => (
    <Modal visible={showCreateModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowCreateModal(false)}>
      <View style={s.modalContainer}>
        <StatusBar barStyle="dark-content" />
        <View style={s.modalHeader}>
          <TouchableOpacity onPress={() => setShowCreateModal(false)}>
            <Ionicons name="close" size={28} color={THEME.text} />
          </TouchableOpacity>
          <Text style={s.modalTitle}>{t.modalTitle}</Text>
          <View style={{ width: 28 }} />
        </View>
        <ScrollView contentContainerStyle={s.modalScroll} showsVerticalScrollIndicator={false}>
          <Text style={s.inputLabel}>{t.patientName}</Text>
          <TextInput style={s.input} value={reqPatientName} onChangeText={setReqPatientName} placeholder={t.patientNamePh} placeholderTextColor={THEME.textMuted} maxLength={100} />

          <Text style={s.inputLabel}>{t.bloodGroupNeeded}</Text>
          <View style={s.bgGrid}>
            {BLOOD_GROUPS.map((group) => (
              <TouchableOpacity key={group} style={[s.bgBtn, reqBloodGroup === group && s.bgBtnActive]} onPress={() => setReqBloodGroup(group)}>
                <Text style={[s.bgBtnText, reqBloodGroup === group && s.bgBtnTextActive]}>{group}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={s.inputLabel}>{t.urgencyLevel}</Text>
          <View style={s.urgencyRow}>
            {URGENCY_LEVELS.map((level) => (
              <TouchableOpacity
                key={level.id}
                style={[s.urgencyBtn, reqUrgency === level.id && { backgroundColor: level.color, borderColor: level.color }]}
                onPress={() => setReqUrgency(level.id)}
              >
                <Ionicons name={level.icon} size={15} color={reqUrgency === level.id ? '#fff' : level.color} />
                <Text style={[s.urgencyBtnText, reqUrgency === level.id && { color: '#fff' }]}>{level.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={s.inputLabel}>{t.unitsNeeded}</Text>
          <TextInput style={s.input} value={reqUnitsNeeded} onChangeText={setReqUnitsNeeded} placeholder="1" keyboardType="number-pad" placeholderTextColor={THEME.textMuted} maxLength={2} />

          <Text style={s.inputLabel}>{t.hospitalName}</Text>
          <TextInput style={s.input} value={reqHospitalName} onChangeText={setReqHospitalName} placeholder={t.hospitalNamePh} placeholderTextColor={THEME.textMuted} maxLength={200} />

          <Text style={s.inputLabel}>{t.hospitalAddress}</Text>
          <TextInput style={s.input} value={reqHospitalAddress} onChangeText={setReqHospitalAddress} placeholder={t.hospitalAddressPh} placeholderTextColor={THEME.textMuted} maxLength={200} />

          <Text style={s.inputLabel}>{t.wardRoom}</Text>
          <TextInput style={s.input} value={reqWardNumber} onChangeText={setReqWardNumber} placeholder={t.wardRoomPh} placeholderTextColor={THEME.textMuted} maxLength={50} />

          <Text style={s.inputLabel}>{t.contactName}</Text>
          <TextInput style={s.input} value={reqContactName} onChangeText={setReqContactName} placeholder={t.contactNamePh} placeholderTextColor={THEME.textMuted} maxLength={100} />

          <Text style={s.inputLabel}>{t.contactPhone}</Text>
          <TextInput style={s.input} value={reqContactPhone} onChangeText={setReqContactPhone} placeholder={t.contactPhonePh} keyboardType="phone-pad" placeholderTextColor={THEME.textMuted} maxLength={15} />

          <Text style={s.inputLabel}>{t.additionalNotes}</Text>
          <TextInput style={[s.input, s.inputMulti]} value={reqNotes} onChangeText={setReqNotes} placeholder={t.additionalNotesPh} placeholderTextColor={THEME.textMuted} multiline numberOfLines={3} maxLength={500} />

          <TouchableOpacity style={s.submitBtn} onPress={handleCreateRequest} disabled={creating} activeOpacity={0.7}>
            {creating ? <ActivityIndicator color="#fff" /> : (
              <>
                <Ionicons name="paper-plane" size={18} color="#fff" />
                <Text style={s.submitBtnText}>{t.sendRequest}</Text>
              </>
            )}
          </TouchableOpacity>

          <View style={s.noteBox}>
            <Ionicons name="information-circle-outline" size={16} color={THEME.textMuted} />
            <Text style={s.noteText}>{t.modalNote}</Text>
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </Modal>
  );

  const renderProofModal = () => (
    <Modal visible={showProofModal} transparent animationType="fade" onRequestClose={() => setShowProofModal(false)}>
      <View style={s.overlay}>
        <View style={s.overlayCard}>
          <Text style={s.overlayTitle}>{t.proofTitle}</Text>
          <Text style={s.overlaySubtitle}>{t.proofSubtitle}</Text>

          {proofImage ? (
            <View style={s.previewWrap}>
              <Image source={{ uri: proofImage }} style={s.previewImg} />
              <TouchableOpacity style={s.previewRemove} onPress={() => setProofImage(null)}>
                <Ionicons name="close-circle" size={28} color="#ef4444" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={s.photoRow}>
              <TouchableOpacity style={s.photoBtn} onPress={handleTakePhoto}>
                <Ionicons name="camera" size={26} color={THEME.primary} />
                <Text style={s.photoBtnText}>{t.camera}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.photoBtn} onPress={handlePickProofImage}>
                <Ionicons name="images" size={26} color={THEME.primary} />
                <Text style={s.photoBtnText}>{t.gallery}</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={s.overlayActions}>
            <TouchableOpacity style={s.overlayCancelBtn} onPress={() => { setShowProofModal(false); setProofImage(null); }}>
              <Text style={s.overlayCancelText}>{t.cancel}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[s.overlaySubmitBtn, !proofImage && s.overlaySubmitDisabled]} onPress={handleSubmitProof} disabled={!proofImage || uploading}>
              {uploading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.overlaySubmitText}>{t.submit}</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" backgroundColor={THEME.primary} />

      <View style={s.header}>
        <View style={s.headerLeft}>
          <View style={s.headerLogo}><Text style={s.headerLogoText}>L</Text></View>
          <View>
            <Text style={s.headerTitle}>{t.appName}</Text>
            <View style={s.headerLocRow}>
              <Ionicons name="location-sharp" size={11} color="rgba(255,255,255,0.7)" />
              <Text style={s.headerLoc}>{user?.area || t.defaultCity}</Text>
            </View>
          </View>
        </View>

        <View style={s.headerRight}>
          <TouchableOpacity style={s.langButton} onPress={toggleLanguage} activeOpacity={0.7}>
            <Ionicons name="language" size={14} color="#fff" />
            <Text style={s.langButtonText}>{language === 'en' ? 'اردو' : 'EN'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.headerNotifBtn} onPress={() => navigation.navigate('Notifications')}>
            <Ionicons name="notifications-outline" size={22} color="#fff" />
            {unreadNotifications > 0 && (
              <View style={s.notifDot}>
                <Text style={s.notifDotText}>{unreadNotifications > 9 ? '9+' : unreadNotifications}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={s.titleBar}>
        <TouchableOpacity onPress={handleBack} style={s.backBtn}>
          <Ionicons name="chevron-back" size={24} color={THEME.text} />
        </TouchableOpacity>
        <Text style={s.titleText}>{t.pageTitle}</Text>
      </View>

      <ScrollView
        contentContainerStyle={s.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[THEME.primary]} />}
      >
        {renderStatusCard()}
        {renderTabs()}
        {renderFilter()}

        {loading ? (
          <View style={s.loadingWrap}>
            <ActivityIndicator size="large" color={THEME.primary} />
            <Text style={s.loadingText}>{t.loading}</Text>
          </View>
        ) : (
          <>
            {activeTab === 'requests' && (
              activeRequests.length > 0 ? activeRequests.map(renderRequestCard) : renderEmptyState(t.emptyActive, 'water-outline')
            )}
            {activeTab === 'myRequests' && (
              myRequests.length > 0 ? myRequests.map(renderMyRequestCard) : renderEmptyState(t.emptyMy, 'document-outline')
            )}
            {activeTab === 'completed' && (
              completedRequests.length > 0 ? completedRequests.map(renderCompletedCard) : renderEmptyState(t.emptyCompleted, 'checkmark-done-outline')
            )}
          </>
        )}

        <View style={s.noteBox}>
          <Ionicons name="information-circle-outline" size={18} color={THEME.textMuted} />
          <Text style={s.noteText}>{t.bottomNote}</Text>
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>

      <TouchableOpacity style={s.fab} onPress={() => setShowCreateModal(true)} activeOpacity={0.8}>
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {renderCreateModal()}
      {renderProofModal()}
    </View>
  );
};

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },

  header: {
    backgroundColor: THEME.primary,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerLogo: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  headerLogoText: { fontSize: 18, fontWeight: '800', color: '#fff' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#fff', letterSpacing: 1.5 },
  headerLocRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  headerLoc: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginLeft: 3 },

  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },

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
  langButtonText: { color: '#fff', fontSize: 12, fontWeight: '700' },

  headerNotifBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  notifDot: { position: 'absolute', top: 2, right: 2, backgroundColor: '#ef4444', minWidth: 18, height: 18, borderRadius: 9, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: THEME.primary, paddingHorizontal: 4 },
  notifDotText: { color: '#fff', fontSize: 9, fontWeight: 'bold' },

  titleBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: THEME.border },
  backBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: THEME.bg, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  titleText: { fontSize: 22, fontWeight: '800', color: THEME.text },

  scrollContent: { padding: 20 },

  statusCard: { backgroundColor: '#fff', borderRadius: 20, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 12, elevation: 3 },
  statusCardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  statusCardIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#fef2f2', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  statusCardTitle: { fontSize: 16, fontWeight: '700', color: THEME.text },
  statusCardSubtitle: { fontSize: 12, color: THEME.textMuted, marginTop: 1 },
  reliabilityBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: THEME.primaryLight, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  reliabilityText: { fontSize: 13, fontWeight: '700', color: THEME.primary },
  statusMainRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  bloodCircle: { width: 56, height: 56, borderRadius: 28, backgroundColor: THEME.accent, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  bloodCircleText: { fontSize: 18, fontWeight: '800', color: '#fff' },
  statusInfoCol: { flex: 1 },
  bloodLabel: { fontSize: 16, fontWeight: '600', color: THEME.text, marginBottom: 4 },
  eligibleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  eligibleDot: { width: 8, height: 8, borderRadius: 4 },
  eligibleText: { fontSize: 13, fontWeight: '600' },
  statsRow: { flexDirection: 'row', backgroundColor: THEME.bg, borderRadius: 14, padding: 14 },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 14, fontWeight: '700', color: THEME.text, marginBottom: 3, textAlign: 'center' },
  statLabel: { fontSize: 11, color: THEME.textMuted, textAlign: 'center' },
  statSep: { width: 1, backgroundColor: THEME.border, marginHorizontal: 6 },

  tabRow: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 16, padding: 4, marginBottom: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  tabItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 11, borderRadius: 12, gap: 4 },
  tabItemActive: { backgroundColor: THEME.primaryLight },
  tabLabel: { fontSize: 10, fontWeight: '600', color: THEME.textMuted },
  tabLabelActive: { color: THEME.primary },
  tabCount: { backgroundColor: '#e2e8f0', minWidth: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 5 },
  tabCountActive: { backgroundColor: THEME.primary },
  tabCountText: { fontSize: 10, fontWeight: 'bold', color: THEME.textSecondary },
  tabCountTextActive: { color: '#fff' },

  filterRow: { gap: 8, paddingBottom: 4 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20, borderWidth: 1.5, borderColor: THEME.border, backgroundColor: '#fff' },
  filterChipActive: { borderColor: THEME.primary, backgroundColor: THEME.primary },
  filterChipText: { fontSize: 13, fontWeight: '600', color: THEME.textSecondary },
  filterChipTextActive: { color: '#fff' },

  card: { backgroundColor: '#fff', borderRadius: 20, padding: 18, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 2 },
  cardCritical: { borderWidth: 1.5, borderColor: '#fecaca' },
  cardBadgeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, marginBottom: 14 },
  cardBadgeText: { fontSize: 12, fontWeight: '700' },
  cardTime: { fontSize: 11, color: THEME.textMuted },
  cardMainRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  cardIconCircle: { width: 50, height: 50, borderRadius: 25, borderWidth: 2.5, justifyContent: 'center', alignItems: 'center', marginRight: 14, backgroundColor: '#fff' },
  cardIconText: { fontSize: 17, fontWeight: '800' },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: THEME.text, marginBottom: 3 },
  cardLocationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  cardSubtitle: { fontSize: 13, color: THEME.textSecondary },
  cardSubtitleSmall: { fontSize: 12, color: THEME.textMuted },
  cardMetaRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cardMetaText: { fontSize: 12, color: THEME.textSecondary },
  progressBg: { height: 5, backgroundColor: '#f1f5f9', borderRadius: 3, marginBottom: 14, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  actionBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 13, borderRadius: 14, gap: 8 },
  actionBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  pledgedRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: THEME.primaryLight, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
  pledgedBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pledgedText: { fontSize: 13, fontWeight: '600', color: THEME.primary },
  proofBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: THEME.primary, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, gap: 5 },
  proofBtnText: { fontSize: 12, fontWeight: '600', color: '#fff' },
  myBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: THEME.primaryLight, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
  myBadgeText: { fontSize: 13, fontWeight: '600', color: THEME.primary },
  contactBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  contactBtnText: { fontSize: 13, color: THEME.primary, fontWeight: '500' },

  myReqHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  myReqStatus: { fontSize: 13, fontWeight: '700', flex: 1 },
  cancelBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 11, borderRadius: 12, borderWidth: 1.5, borderColor: '#fecaca', marginTop: 4 },
  cancelBtnText: { fontSize: 13, fontWeight: '600', color: '#ef4444' },

  completedCard: { borderLeftWidth: 3, borderLeftColor: THEME.primary },
  completedHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  completedTitle: { fontSize: 13, fontWeight: '700', color: THEME.primary, flex: 1 },
  completedDonors: { fontSize: 12, color: THEME.primary, fontWeight: '500', marginTop: 4 },

  emptyState: { alignItems: 'center', paddingVertical: 44 },
  emptyStateText: { fontSize: 14, color: THEME.textMuted, marginTop: 12, textAlign: 'center' },

  loadingWrap: { alignItems: 'center', paddingVertical: 44 },
  loadingText: { fontSize: 14, color: THEME.textMuted, marginTop: 12 },

  noteBox: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#f8fafc', borderRadius: 14, padding: 16, gap: 10, marginTop: 8 },
  noteText: { flex: 1, fontSize: 12, color: THEME.textMuted, lineHeight: 18 },

  fab: { position: 'absolute', bottom: 90, right: 20, width: 58, height: 58, borderRadius: 29, backgroundColor: THEME.accent, justifyContent: 'center', alignItems: 'center', shadowColor: THEME.accent, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 8 },

  modalContainer: { flex: 1, backgroundColor: '#fff' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 60 : 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: THEME.border },
  modalTitle: { fontSize: 18, fontWeight: '800', color: THEME.text },
  modalScroll: { padding: 20 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: THEME.textSecondary, marginBottom: 6, marginTop: 16 },
  input: { backgroundColor: THEME.bg, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, borderWidth: 1, borderColor: THEME.border, color: THEME.text },
  inputMulti: { height: 80, textAlignVertical: 'top' },
  bgGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  bgBtn: { width: '23%', paddingVertical: 13, borderRadius: 14, borderWidth: 1.5, borderColor: THEME.border, backgroundColor: '#fff', alignItems: 'center' },
  bgBtnActive: { borderColor: THEME.accent, backgroundColor: THEME.accent },
  bgBtnText: { fontSize: 15, fontWeight: '700', color: THEME.text },
  bgBtnTextActive: { color: '#fff' },
  urgencyRow: { flexDirection: 'row', gap: 10 },
  urgencyBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 11, borderRadius: 14, borderWidth: 1.5, borderColor: THEME.border, gap: 5 },
  urgencyBtnText: { fontSize: 11, fontWeight: '600', color: THEME.textSecondary },
  submitBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: THEME.accent, borderRadius: 16, paddingVertical: 16, marginTop: 24, gap: 8 },
  submitBtnText: { fontSize: 16, fontWeight: '800', color: '#fff' },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  overlayCard: { backgroundColor: '#fff', borderRadius: 24, padding: 24, width: '100%', maxWidth: 360 },
  overlayTitle: { fontSize: 18, fontWeight: '800', color: THEME.text, textAlign: 'center', marginBottom: 6 },
  overlaySubtitle: { fontSize: 13, color: THEME.textMuted, textAlign: 'center', marginBottom: 20 },
  photoRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  photoBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 22, borderRadius: 16, borderWidth: 1.5, borderColor: THEME.border, gap: 8 },
  photoBtnText: { fontSize: 12, fontWeight: '600', color: THEME.textSecondary },
  previewWrap: { alignItems: 'center', marginBottom: 20 },
  previewImg: { width: '100%', height: 200, borderRadius: 16 },
  previewRemove: { position: 'absolute', top: -10, right: -10 },
  overlayActions: { flexDirection: 'row', gap: 12 },
  overlayCancelBtn: { flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 14, borderWidth: 1.5, borderColor: THEME.border },
  overlayCancelText: { fontSize: 15, fontWeight: '600', color: THEME.textSecondary },
  overlaySubmitBtn: { flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 14, backgroundColor: THEME.primary },
  overlaySubmitDisabled: { backgroundColor: '#cbd5e1' },
  overlaySubmitText: { fontSize: 15, fontWeight: '700', color: '#fff' },
});

export default BloodDonationScreen;