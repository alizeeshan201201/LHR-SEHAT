// screens/OrganDonationScreen.js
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

const translations = {
  en: {
    appName: 'LHRSEHAT',
    defaultCity: 'Lahore',
    pageTitle: '🫀 Organ Donation',
    myProfile: 'My Organ Donation Profile',
    profileSubtitle: 'Pledge, Offer & Track',
    pledged: 'Pledged',
    offered: 'Offered',
    donated: 'Donated',
    tabPledges: 'Pledges',
    tabRequests: 'Requests',
    tabOffers: 'Offers',
    tabMyPosts: 'My Posts',
    tabDone: 'Done',
    livingDonation: 'Living Donation',
    livingSubtitle: 'These organs can be donated while alive',
    afterDeathDonation: 'After-Death Donation',
    afterDeathSubtitle: 'These organs can be donated after death',
    savePledges: 'Save Pledges',
    noChanges: 'No Changes',
    organs: 'organs',
    oneKidney: 'One Kidney',
    oneKidneyDesc: 'You can live with one kidney',
    partialLiver: 'Partial Liver',
    partialLiverDesc: 'Liver regenerates after donation',
    boneMarrow: 'Bone Marrow',
    boneMarrowDesc: 'Body regenerates bone marrow',
    heart: 'Heart',
    bothKidneys: 'Both Kidneys',
    lungs: 'Lungs',
    corneas: 'Corneas',
    liver: 'Liver',
    pancreas: 'Pancreas',
    emergency: '🆘 Emergency',
    critical: '🚨 Critical',
    urgent: '⚠️ Urgent',
    urgencyEmergency: 'Emergency',
    urgencyCritical: 'Critical',
    urgencyUrgent: 'Urgent',
    free: '🆓 Free',
    freeDesc: 'No compensation needed',
    monetary: '💰 Monetary',
    monetaryDesc: 'Specify amount in PKR',
    other: '🤝 Other',
    otherDesc: 'Describe your terms',
    negotiable: 'Negotiable',
    tbd: 'TBD',
    active: 'Active',
    matched: 'Matched',
    doctorReview: 'Admin Review',
    doctorApproved: 'Approved',
    doctorRejected: 'Rejected',
    awaitingVerification: 'Awaiting Verification',
    verified: 'Verified',
    cancelled: 'Cancelled',
    expired: 'Expired',
    offer: 'Offer',
    request: 'Request',
    living: '🟢 Living',
    afterDeath: '🔵 After-Death',
    patient: 'Patient',
    responded: 'responded',
    iNeedOrgan: 'I Need This Organ',
    pledgeToDonate: 'Pledge to Donate',
    youveResponded: "You've Responded",
    uploadProof: 'Upload Proof',
    yourStatus: 'Your Status',
    yourOffer: 'Your Offer',
    yourRequest: 'Your Request',
    callContact: 'Call',
    contact: 'Contact',
    cancel: 'Cancel',
    verifiedDone: 'Verified ✅',
    donor: 'Donor',
    emptyRequests: 'No active organ requests',
    emptyOffers: 'No active organ offers',
    emptyMyPosts: 'No posts yet',
    emptyCompleted: 'No completed donations',
    loading: 'Loading...',
    bottomNote: 'Organ donation requires admin verification. Submit doctor report when pledging.',
    offerFab: 'Offer',
    requestFab: 'Request',
    justNow: 'Just now',
    needOrgan: '🩺 Need an Organ',
    patientName: 'Patient Name *',
    patientNamePh: 'Patient name',
    organCategory: 'Organ Category *',
    organNeeded: 'Organ Needed *',
    urgencyLabel: 'Urgency *',
    hospitalName: 'Hospital Name *',
    hospitalNamePh: 'Hospital name',
    hospitalAddress: 'Hospital Address',
    optional: 'Optional',
    contactName: 'Contact Name *',
    yourName: 'Your name',
    contactPhone: 'Contact Phone *',
    phonePh: '03XX-XXXXXXX',
    doctorRef: 'Doctor Reference',
    medicalNotes: 'Medical Notes',
    medicalNotesPh: 'Medical details...',
    postRequest: 'Post Organ Request',
    requestNote: 'Admin will review donor reports before donation proceeds.',
    offerDonate: '🎁 Offer to Donate',
    donationType: 'Donation Type *',
    organToDonate: 'Organ to Donate *',
    compensation: 'Compensation *',
    amount: 'Amount (PKR) *',
    amountPh: 'e.g. 500000',
    describe: 'Describe *',
    yourTerms: 'Your terms...',
    medicalNotesOffer: 'Medical Notes',
    healthInfo: 'Health info...',
    postOffer: 'Post Offer',
    offerNote: 'Admin must verify eligibility before donation.',
    // ⭐ NEW - Pledge with proof
    pledgeTitle: '🩺 Pledge to Donate',
    pledgeSubtitle: 'Please upload the doctor report/certificate to proceed',
    doctorReportRequired: 'Doctor Report Required',
    doctorReportDesc: 'Upload a signed report from a registered doctor confirming your eligibility to donate this organ.',
    uploadReport: 'Upload Doctor Report',
    takePhoto: 'Take Photo',
    chooseGallery: 'Choose from Gallery',
    reportUploaded: 'Report Uploaded ✓',
    changeReport: 'Change Report',
    messageOptional: 'Message (Optional)',
    anyMessage: 'Any message for the patient...',
    submitPledge: 'Submit Pledge',
    pledgeSubmitted: '✅ Pledge Submitted!',
    pledgeSubmittedMsg: 'Your pledge and doctor report have been sent to admin for review.',
    showInterest: '👤 Show Interest',
    showInterestDesc: 'The donor will be notified.',
    pledge: 'Pledge',
    contactBtn: 'Contact',
    proofTitle: '📋 Upload Donation Proof',
    proofSubtitle: "Doctor's document or donation photo",
    camera: 'Camera',
    gallery: 'Gallery',
    notesOptional: 'Notes (Optional)',
    additionalNotes: 'Additional notes...',
    submit: 'Submit',
    error: 'Error',
    errPatientName: 'Patient name is required',
    errOrgan: 'Please select an organ',
    errHospital: 'Hospital name is required',
    errContactName: 'Contact name is required',
    errContactPhone: 'Contact phone is required',
    errAmount: 'Specify amount',
    errProof: 'Please select a photo.',
    errDoctorReport: 'Please upload your doctor report to proceed.',
    permissionRequired: 'Permission Required',
    requestCreated: '✅ Request Created!',
    requestCreatedMsg: 'Matching donors will be notified.',
    offerPosted: '✅ Offer Posted!',
    offerPostedMsg: 'Your offer is now visible. 🙏',
    pledgesSaved: '🎉 Pledges Saved!',
    thankYou: '🙏 Thank You!',
    proofUploaded: '✅ Proof Uploaded!',
    proofAwait: 'Awaiting admin verification.',
    cancelTitle: 'Cancel',
    cancelMsg: 'Are you sure?',
    no: 'No',
    yes: 'Yes',
    cancelledTitle: 'Cancelled',
    pledgeMsg1: 'organ(s) can save up to',
    pledgeMsg1Suffix: 'lives! 💚',
    pledgeMsg1Prefix: 'Your pledge of',
    pledgeMsg2: 'One organ donor can save and heal more than 75 people. Thank you! 🌟',
    pledgeMsg3: 'You have chosen to give the gift of life. 🙏',
    pledgeMsg4: 'Your selfless decision today can transform families tomorrow. JazakAllah! ☪️',
  },
  ur: {
    appName: 'لاہور صحت',
    defaultCity: 'لاہور',
    pageTitle: '🫀 اعضاء کا عطیہ',
    myProfile: 'میرا اعضاء کے عطیہ کا پروفائل',
    profileSubtitle: 'عہد، پیشکش اور ٹریک',
    pledged: 'عہد شدہ',
    offered: 'پیش کردہ',
    donated: 'عطیہ شدہ',
    tabPledges: 'عہد',
    tabRequests: 'درخواستیں',
    tabOffers: 'پیشکش',
    tabMyPosts: 'میری پوسٹس',
    tabDone: 'مکمل',
    livingDonation: 'زندگی میں عطیہ',
    livingSubtitle: 'یہ اعضاء زندگی میں عطیہ کیے جا سکتے ہیں',
    afterDeathDonation: 'موت کے بعد عطیہ',
    afterDeathSubtitle: 'یہ اعضاء موت کے بعد عطیہ کیے جا سکتے ہیں',
    savePledges: 'عہد محفوظ کریں',
    noChanges: 'کوئی تبدیلی نہیں',
    organs: 'اعضاء',
    oneKidney: 'ایک گردہ',
    oneKidneyDesc: 'آپ ایک گردے کے ساتھ زندہ رہ سکتے ہیں',
    partialLiver: 'جگر کا حصہ',
    partialLiverDesc: 'عطیہ کے بعد جگر دوبارہ بن جاتا ہے',
    boneMarrow: 'بون میرو',
    boneMarrowDesc: 'جسم بون میرو کو دوبارہ بناتا ہے',
    heart: 'دل',
    bothKidneys: 'دونوں گردے',
    lungs: 'پھیپھڑے',
    corneas: 'کارنیا',
    liver: 'جگر',
    pancreas: 'لبلبہ',
    emergency: '🆘 ایمرجنسی',
    critical: '🚨 انتہائی ضروری',
    urgent: '⚠️ ضروری',
    urgencyEmergency: 'ایمرجنسی',
    urgencyCritical: 'انتہائی ضروری',
    urgencyUrgent: 'ضروری',
    free: '🆓 مفت',
    freeDesc: 'کوئی معاوضہ نہیں چاہیے',
    monetary: '💰 نقد',
    monetaryDesc: 'روپوں میں رقم بتائیں',
    other: '🤝 دیگر',
    otherDesc: 'اپنی شرائط بیان کریں',
    negotiable: 'قابل بات چیت',
    tbd: 'طے ہونا ہے',
    active: 'فعال',
    matched: 'میل ہو گیا',
    doctorReview: 'ایڈمن کا جائزہ',
    doctorApproved: 'منظور شدہ',
    doctorRejected: 'مسترد',
    awaitingVerification: 'تصدیق کا انتظار',
    verified: 'تصدیق شدہ',
    cancelled: 'منسوخ',
    expired: 'ختم',
    offer: 'پیشکش',
    request: 'درخواست',
    living: '🟢 زندہ',
    afterDeath: '🔵 موت کے بعد',
    patient: 'مریض',
    responded: 'نے جواب دیا',
    iNeedOrgan: 'مجھے یہ عضو چاہیے',
    pledgeToDonate: 'عطیہ کا عہد',
    youveResponded: 'آپ نے جواب دیا',
    uploadProof: 'ثبوت اپ لوڈ کریں',
    yourStatus: 'آپ کی حالت',
    yourOffer: 'آپ کی پیشکش',
    yourRequest: 'آپ کی درخواست',
    callContact: 'کال کریں',
    contact: 'رابطہ',
    cancel: 'منسوخ',
    verifiedDone: 'تصدیق شدہ ✅',
    donor: 'عطیہ دہندہ',
    emptyRequests: 'کوئی فعال اعضاء کی درخواست نہیں',
    emptyOffers: 'کوئی فعال اعضاء کی پیشکش نہیں',
    emptyMyPosts: 'ابھی تک کوئی پوسٹ نہیں',
    emptyCompleted: 'کوئی مکمل عطیہ نہیں',
    loading: 'لوڈ ہو رہا ہے...',
    bottomNote: 'اعضاء کے عطیہ کے لیے ایڈمن کی تصدیق درکار ہے۔ عہد کرتے وقت ڈاکٹر کی رپورٹ جمع کریں۔',
    offerFab: 'پیشکش',
    requestFab: 'درخواست',
    justNow: 'ابھی',
    needOrgan: '🩺 عضو کی ضرورت',
    patientName: 'مریض کا نام *',
    patientNamePh: 'مریض کا نام',
    organCategory: 'عضو کی قسم *',
    organNeeded: 'مطلوبہ عضو *',
    urgencyLabel: 'ضرورت *',
    hospitalName: 'ہسپتال کا نام *',
    hospitalNamePh: 'ہسپتال کا نام',
    hospitalAddress: 'ہسپتال کا پتہ',
    optional: 'اختیاری',
    contactName: 'رابطہ نام *',
    yourName: 'آپ کا نام',
    contactPhone: 'رابطہ فون *',
    phonePh: '03XX-XXXXXXX',
    doctorRef: 'ڈاکٹر کا حوالہ',
    medicalNotes: 'طبی نوٹس',
    medicalNotesPh: 'طبی تفصیلات...',
    postRequest: 'اعضاء کی درخواست پوسٹ کریں',
    requestNote: 'ایڈمن عطیہ دہندگان کی رپورٹس کا جائزہ لے گا۔',
    offerDonate: '🎁 عطیہ کی پیشکش',
    donationType: 'عطیہ کی قسم *',
    organToDonate: 'عطیہ کرنے کا عضو *',
    compensation: 'معاوضہ *',
    amount: 'رقم (روپے) *',
    amountPh: 'مثلاً 500000',
    describe: 'بیان کریں *',
    yourTerms: 'آپ کی شرائط...',
    medicalNotesOffer: 'طبی نوٹس',
    healthInfo: 'صحت کی معلومات...',
    postOffer: 'پیشکش پوسٹ کریں',
    offerNote: 'ایڈمن کو عطیہ سے پہلے اہلیت کی تصدیق کرنی ہوگی۔',
    pledgeTitle: '🩺 عطیہ کا عہد',
    pledgeSubtitle: 'آگے بڑھنے کے لیے ڈاکٹر کی رپورٹ اپ لوڈ کریں',
    doctorReportRequired: 'ڈاکٹر کی رپورٹ درکار',
    doctorReportDesc: 'ایک رجسٹرڈ ڈاکٹر کی دستخط شدہ رپورٹ اپ لوڈ کریں جو آپ کی اہلیت کی تصدیق کرے۔',
    uploadReport: 'ڈاکٹر کی رپورٹ اپ لوڈ کریں',
    takePhoto: 'تصویر لیں',
    chooseGallery: 'گیلری سے منتخب کریں',
    reportUploaded: 'رپورٹ اپ لوڈ ✓',
    changeReport: 'رپورٹ تبدیل کریں',
    messageOptional: 'پیغام (اختیاری)',
    anyMessage: 'مریض کے لیے کوئی پیغام...',
    submitPledge: 'عہد جمع کریں',
    pledgeSubmitted: '✅ عہد جمع ہو گیا!',
    pledgeSubmittedMsg: 'آپ کا عہد اور ڈاکٹر کی رپورٹ ایڈمن کو جائزے کے لیے بھیجی گئی ہے۔',
    showInterest: '👤 دلچسپی ظاہر کریں',
    showInterestDesc: 'عطیہ دہندہ کو مطلع کیا جائے گا۔',
    pledge: 'عہد',
    contactBtn: 'رابطہ',
    proofTitle: '📋 عطیہ کا ثبوت اپ لوڈ کریں',
    proofSubtitle: 'ڈاکٹر کی دستاویز یا عطیہ کی تصویر',
    camera: 'کیمرہ',
    gallery: 'گیلری',
    notesOptional: 'نوٹس (اختیاری)',
    additionalNotes: 'اضافی نوٹس...',
    submit: 'جمع کریں',
    error: 'خرابی',
    errPatientName: 'مریض کا نام درکار ہے',
    errOrgan: 'براہ کرم عضو منتخب کریں',
    errHospital: 'ہسپتال کا نام درکار ہے',
    errContactName: 'رابطہ نام درکار ہے',
    errContactPhone: 'رابطہ فون درکار ہے',
    errAmount: 'رقم بتائیں',
    errProof: 'براہ کرم تصویر منتخب کریں۔',
    errDoctorReport: 'آگے بڑھنے کے لیے ڈاکٹر کی رپورٹ اپ لوڈ کریں۔',
    permissionRequired: 'اجازت درکار',
    requestCreated: '✅ درخواست بن گئی!',
    requestCreatedMsg: 'موزوں عطیہ دہندگان کو مطلع کیا جائے گا۔',
    offerPosted: '✅ پیشکش پوسٹ ہو گئی!',
    offerPostedMsg: 'آپ کی پیشکش اب نظر آ رہی ہے۔ 🙏',
    pledgesSaved: '🎉 عہد محفوظ ہو گئے!',
    thankYou: '🙏 شکریہ!',
    proofUploaded: '✅ ثبوت اپ لوڈ ہو گیا!',
    proofAwait: 'ایڈمن کی تصدیق کا انتظار ہے۔',
    cancelTitle: 'منسوخ کریں',
    cancelMsg: 'کیا آپ یقین رکھتے ہیں؟',
    no: 'نہیں',
    yes: 'ہاں',
    cancelledTitle: 'منسوخ ہو گیا',
    pledgeMsg1: 'اعضاء',
    pledgeMsg1Suffix: 'زندگیاں بچا سکتے ہیں! 💚',
    pledgeMsg1Prefix: 'آپ کا',
    pledgeMsg2: 'ایک عضو عطیہ دہندہ 75 سے زائد لوگوں کی جان بچا سکتا ہے۔ 🌟',
    pledgeMsg3: 'آپ نے زندگی کا تحفہ دینے کا انتخاب کیا ہے۔ 🙏',
    pledgeMsg4: 'آپ کا آج کا بے غرض فیصلہ کل خاندانوں کو بدل سکتا ہے۔ جزاک اللہ! ☪️',
  },
};

const getLivingOrgans = (t) => [
  { id: 'one_kidney', nameKey: 'oneKidney', descKey: 'oneKidneyDesc', icon: '🫘', color: '#8b5cf6' },
  { id: 'partial_liver', nameKey: 'partialLiver', descKey: 'partialLiverDesc', icon: '🫁', color: '#f59e0b' },
  { id: 'bone_marrow', nameKey: 'boneMarrow', descKey: 'boneMarrowDesc', icon: '🦴', color: '#0d9488' },
];

const getAfterDeathOrgans = (t) => [
  { id: 'heart', nameKey: 'heart', icon: '❤️', color: '#ef4444', bgColor: '#fef2f2' },
  { id: 'both_kidneys', nameKey: 'bothKidneys', icon: '🫘', color: '#8b5cf6', bgColor: '#f5f3ff' },
  { id: 'lungs', nameKey: 'lungs', icon: '🫁', color: '#3b82f6', bgColor: '#eff6ff' },
  { id: 'corneas', nameKey: 'corneas', icon: '👁️', color: '#6b7280', bgColor: '#f9fafb' },
  { id: 'liver', nameKey: 'liver', icon: '🟤', color: '#f59e0b', bgColor: '#fffbeb' },
  { id: 'pancreas', nameKey: 'pancreas', icon: '🔬', color: '#0d9488', bgColor: '#f0fdfa' },
];

const THEME = {
  primary: '#0d9488',
  primaryLight: '#f0fdfa',
  primaryBorder: '#99f6e4',
  organColor: '#8b5cf6',
  organLight: '#f5f3ff',
  accent: '#ef4444',
  bg: '#f8fafc',
  card: '#ffffff',
  text: '#1e293b',
  textSecondary: '#64748b',
  textMuted: '#94a3b8',
  border: '#e2e8f0',
};

const OrganDonationScreen = ({ navigation, route }) => {
  const {
    user,
    organPledges,
    organDonationStats,
    saveOrganPledges,
    getOrganPledges,
    createOrganRequest,
    createOrganOffer,
    getActiveOrganRequests,
    getActiveOrganOffers,
    getMyOrganEntries,
    respondToOrganEntry,
    pledgeOrganWithProof,
    uploadOrganDonationProof,
    cancelOrganEntry,
    getCompletedOrganEntries,
    refreshUser,
    unreadNotifications,
  } = useAuth();

  const fromHome = route.params?.fromHome || false;

  const [language, setLanguage] = useState('en');
  const t = translations[language];
  const toggleLanguage = () => setLanguage((p) => (p === 'en' ? 'ur' : 'en'));

  const LIVING_ORGANS = getLivingOrgans(t);
  const AFTER_DEATH_ORGANS = getAfterDeathOrgans(t);
  const ALL_ORGANS_LIST = [...LIVING_ORGANS, ...AFTER_DEATH_ORGANS];

  const URGENCY_LEVELS = [
    { id: 'urgent', label: t.urgencyUrgent, color: '#f59e0b', icon: 'alert-circle-outline' },
    { id: 'critical', label: t.urgencyCritical, color: '#ef4444', icon: 'warning-outline' },
    { id: 'emergency', label: t.urgencyEmergency, color: '#dc2626', icon: 'flash-outline' },
  ];

  const COMPENSATION_TYPES = [
    { id: 'free', label: t.free, description: t.freeDesc },
    { id: 'monetary', label: t.monetary, description: t.monetaryDesc },
    { id: 'other', label: t.other, description: t.otherDesc },
  ];

  const STATUS_CONFIG = {
    active: { color: '#22c55e', label: t.active, icon: 'radio-button-on' },
    matched: { color: '#3b82f6', label: t.matched, icon: 'people' },
    doctor_review: { color: '#f59e0b', label: t.doctorReview, icon: 'time' },
    doctor_approved: { color: '#0d9488', label: t.doctorApproved, icon: 'checkmark-circle' },
    doctor_rejected: { color: '#ef4444', label: t.doctorRejected, icon: 'close-circle' },
    donation_complete: { color: '#8b5cf6', label: t.awaitingVerification, icon: 'hourglass' },
    verified: { color: '#059669', label: t.verified, icon: 'shield-checkmark' },
    cancelled: { color: '#6b7280', label: t.cancelled, icon: 'ban' },
    expired: { color: '#9ca3af', label: t.expired, icon: 'time' },
  };

  const [activeTab, setActiveTab] = useState('pledges');
  const [selectedLiving, setSelectedLiving] = useState(organPledges?.living || []);
  const [selectedAfterDeath, setSelectedAfterDeath] = useState(organPledges?.afterDeath || []);
  const [savingPledges, setSavingPledges] = useState(false);
  const [pledgesChanged, setPledgesChanged] = useState(false);

  const [organRequests, setOrganRequests] = useState([]);
  const [organOffers, setOrganOffers] = useState([]);
  const [myEntries, setMyEntries] = useState({ requests: [], offers: [] });
  const [completedEntries, setCompletedEntries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Request Modal
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [creatingRequest, setCreatingRequest] = useState(false);
  const [reqPatientName, setReqPatientName] = useState('');
  const [reqOrgan, setReqOrgan] = useState('');
  const [reqOrganCategory, setReqOrganCategory] = useState('living');
  const [reqHospitalName, setReqHospitalName] = useState('');
  const [reqHospitalAddress, setReqHospitalAddress] = useState('');
  const [reqContactName, setReqContactName] = useState(user?.name || '');
  const [reqContactPhone, setReqContactPhone] = useState(user?.phone || '');
  const [reqUrgency, setReqUrgency] = useState('urgent');
  const [reqMedicalNotes, setReqMedicalNotes] = useState('');
  const [reqDoctorReference, setReqDoctorReference] = useState('');

  // Offer Modal
  const [showOfferModal, setShowOfferModal] = useState(false);
  const [creatingOffer, setCreatingOffer] = useState(false);
  const [offerOrgan, setOfferOrgan] = useState('');
  const [offerOrganCategory, setOfferOrganCategory] = useState('living');
  const [offerContactName, setOfferContactName] = useState(user?.name || '');
  const [offerContactPhone, setOfferContactPhone] = useState(user?.phone || '');
  const [offerMedicalNotes, setOfferMedicalNotes] = useState('');
  const [offerCompType, setOfferCompType] = useState('free');
  const [offerCompAmount, setOfferCompAmount] = useState('');
  const [offerCompDescription, setOfferCompDescription] = useState('');

  // ⭐ NEW: Pledge with Doctor Report Modal
  const [showPledgeModal, setShowPledgeModal] = useState(false);
  const [pledgeEntryId, setPledgeEntryId] = useState(null);
  const [pledgeEntryType, setPledgeEntryType] = useState('request');
  const [pledgeReportImage, setPledgeReportImage] = useState(null);
  const [pledgeMessage, setPledgeMessage] = useState('');
  const [submittingPledge, setSubmittingPledge] = useState(false);

  // Interest Modal (for offers - no report needed)
  const [showInterestModal, setShowInterestModal] = useState(false);
  const [interestEntryId, setInterestEntryId] = useState(null);
  const [interestMessage, setInterestMessage] = useState('');
  const [submittingInterest, setSubmittingInterest] = useState(false);

  // Proof Modal (for after doctor_approved)
  const [showProofModal, setShowProofModal] = useState(false);
  const [proofEntryId, setProofEntryId] = useState(null);
  const [proofImage, setProofImage] = useState(null);
  const [proofNotes, setProofNotes] = useState('');
  const [uploading, setUploading] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;

  const handleBack = useCallback(() => {
    if (fromHome) navigation.navigate('HomeTab');
    else navigation.goBack();
  }, [fromHome, navigation]);

  useFocusEffect(useCallback(() => {
    const onBackPress = () => {
      if (fromHome) { navigation.navigate('HomeTab'); return true; }
      return false;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [fromHome, navigation]));

  const loadData = async () => {
    setLoading(true);
    try {
      const [rData, oData, myData, cData, pData] = await Promise.all([
        getActiveOrganRequests(),
        getActiveOrganOffers(),
        getMyOrganEntries(),
        getCompletedOrganEntries(),
        getOrganPledges(),
      ]);
      if (rData) setOrganRequests(rData.requests || []);
      if (oData) setOrganOffers(oData.offers || []);
      if (myData) setMyEntries({ requests: myData.requests || [], offers: myData.offers || [] });
      if (cData) setCompletedEntries(cData.entries || []);
      if (pData) {
        setSelectedLiving(pData.organPledges?.living || []);
        setSelectedAfterDeath(pData.organPledges?.afterDeath || []);
      }
    } catch (e) {
      console.log('Load organ data error:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);
  useFocusEffect(useCallback(() => { loadData(); }, []));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    await refreshUser();
    setRefreshing(false);
  };

  useEffect(() => {
    const pulse = Animated.loop(Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 1.03, duration: 600, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]));
    pulse.start();
    return () => pulse.stop();
  }, []);

  const getOrganName = (id) => {
    const organ = ALL_ORGANS_LIST.find((o) => o.id === id);
    return organ ? t[organ.nameKey] || organ.nameKey : id;
  };
  const getOrganIcon = (id) => ALL_ORGANS_LIST.find((o) => o.id === id)?.icon || '🫀';
  const getOrganColor = (id) => ALL_ORGANS_LIST.find((o) => o.id === id)?.color || THEME.organColor;

  const formatTimeAgo = (ds) => {
    if (!ds) return '';
    const diff = Date.now() - new Date(ds).getTime();
    const m = Math.floor(diff / 60000), h = Math.floor(diff / 3600000), d = Math.floor(diff / 86400000);
    if (m < 1) return t.justNow;
    if (language === 'ur') {
      if (m < 60) return `${m} منٹ پہلے`;
      if (h < 24) return `${h} گھنٹے پہلے`;
      return `${d} دن پہلے`;
    }
    if (m < 60) return `${m}m ago`;
    if (h < 24) return `${h}h ago`;
    return `${d}d ago`;
  };

  const getUrgencyStyle = (u) => {
    if (u === 'emergency') return { bg: '#fef2f2', color: '#dc2626', label: t.emergency };
    if (u === 'critical') return { bg: '#fef2f2', color: '#ef4444', label: t.critical };
    return { bg: '#fffbeb', color: '#f59e0b', label: t.urgent };
  };

  const getCompensationLabel = (c) => {
    if (!c || c.type === 'free') return t.free;
    if (c.type === 'monetary') return `💰 PKR ${c.amount || t.tbd}`;
    return `🤝 ${c.description || t.negotiable}`;
  };

  const getOrgansForCategory = (cat) => cat === 'living' ? LIVING_ORGANS : AFTER_DEATH_ORGANS;

  // Pledge tab
  const toggleLiving = (id) => { setPledgesChanged(true); setSelectedLiving((p) => p.includes(id) ? p.filter((x) => x !== id) : [...p, id]); };
  const toggleAfterDeath = (id) => { setPledgesChanged(true); setSelectedAfterDeath((p) => p.includes(id) ? p.filter((x) => x !== id) : [...p, id]); };

  const handleSavePledges = async () => {
    setSavingPledges(true);
    const result = await saveOrganPledges(selectedLiving, selectedAfterDeath);
    setSavingPledges(false);
    if (result.success) {
      setPledgesChanged(false);
      const total = selectedLiving.length + selectedAfterDeath.length;
      const msgs = [t.pledgeMsg2, t.pledgeMsg3, t.pledgeMsg4];
      Alert.alert(t.pledgesSaved, msgs[Math.floor(Math.random() * msgs.length)]);
    } else {
      Alert.alert(t.error, result.error);
    }
  };

  const handleCreateRequest = async () => {
    if (!reqPatientName.trim()) return Alert.alert(t.error, t.errPatientName);
    if (!reqOrgan) return Alert.alert(t.error, t.errOrgan);
    if (!reqHospitalName.trim()) return Alert.alert(t.error, t.errHospital);
    if (!reqContactName.trim()) return Alert.alert(t.error, t.errContactName);
    if (!reqContactPhone.trim()) return Alert.alert(t.error, t.errContactPhone);

    setCreatingRequest(true);
    const result = await createOrganRequest({
      patientName: reqPatientName.trim(),
      organ: reqOrgan,
      organCategory: reqOrganCategory,
      hospitalName: reqHospitalName.trim(),
      hospitalAddress: reqHospitalAddress.trim(),
      contactName: reqContactName.trim(),
      contactPhone: reqContactPhone.trim(),
      urgency: reqUrgency,
      medicalNotes: reqMedicalNotes.trim(),
      doctorReference: reqDoctorReference.trim(),
    });
    setCreatingRequest(false);
    if (result.success) {
      setShowRequestModal(false);
      setReqPatientName(''); setReqOrgan(''); setReqOrganCategory('living');
      setReqHospitalName(''); setReqHospitalAddress('');
      setReqContactName(user?.name || ''); setReqContactPhone(user?.phone || '');
      setReqUrgency('urgent'); setReqMedicalNotes(''); setReqDoctorReference('');
      Alert.alert(t.requestCreated, t.requestCreatedMsg);
      loadData();
    } else {
      Alert.alert(t.error, result.error);
    }
  };

  const handleCreateOffer = async () => {
    if (!offerOrgan) return Alert.alert(t.error, t.errOrgan);
    if (!offerContactName.trim()) return Alert.alert(t.error, t.errContactName);
    if (!offerContactPhone.trim()) return Alert.alert(t.error, t.errContactPhone);
    if (offerCompType === 'monetary' && !offerCompAmount.trim()) return Alert.alert(t.error, t.errAmount);

    setCreatingOffer(true);
    const result = await createOrganOffer({
      organ: offerOrgan,
      organCategory: offerOrganCategory,
      contactName: offerContactName.trim(),
      contactPhone: offerContactPhone.trim(),
      medicalNotes: offerMedicalNotes.trim(),
      compensationType: offerCompType,
      compensationAmount: offerCompType === 'monetary' ? offerCompAmount.trim() : '',
      compensationDescription: offerCompType === 'other' ? offerCompDescription.trim() : '',
    });
    setCreatingOffer(false);
    if (result.success) {
      setShowOfferModal(false);
      setOfferOrgan(''); setOfferOrganCategory('living');
      setOfferContactName(user?.name || ''); setOfferContactPhone(user?.phone || '');
      setOfferMedicalNotes(''); setOfferCompType('free');
      setOfferCompAmount(''); setOfferCompDescription('');
      Alert.alert(t.offerPosted, t.offerPostedMsg);
      loadData();
    } else {
      Alert.alert(t.error, result.error);
    }
  };

  // ⭐ Open Pledge Modal (for requests - needs doctor report)
  const openPledgeModal = (entryId) => {
    setPledgeEntryId(entryId);
    setPledgeReportImage(null);
    setPledgeMessage('');
    setShowPledgeModal(true);
  };

  // ⭐ Open Interest Modal (for offers - no report needed)
  const openInterestModal = (entryId) => {
    setInterestEntryId(entryId);
    setInterestMessage('');
    setShowInterestModal(true);
  };

  // ⭐ Pick image for pledge report
  const pickPledgeReportFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t.permissionRequired, 'Gallery permission is needed.');
      return;
    }
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });
    if (!r.canceled && r.assets[0]) {
      setPledgeReportImage(`data:image/jpeg;base64,${r.assets[0].base64}`);
    }
  };

  const takePledgeReportPhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t.permissionRequired, 'Camera permission is needed.');
      return;
    }
    const r = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });
    if (!r.canceled && r.assets[0]) {
      setPledgeReportImage(`data:image/jpeg;base64,${r.assets[0].base64}`);
    }
  };

  // ⭐ Submit Pledge with Doctor Report
  const handleSubmitPledge = async () => {
    if (!pledgeReportImage) {
      Alert.alert(t.error, t.errDoctorReport);
      return;
    }
    setSubmittingPledge(true);
    const result = await pledgeOrganWithProof(pledgeEntryId, pledgeReportImage, pledgeMessage);
    setSubmittingPledge(false);
    if (result.success) {
      setShowPledgeModal(false);
      setPledgeReportImage(null);
      setPledgeMessage('');
      Alert.alert(t.pledgeSubmitted, t.pledgeSubmittedMsg);
      loadData();
    } else {
      Alert.alert(t.error, result.error);
    }
  };

  // ⭐ Submit Interest (for offers)
  const handleSubmitInterest = async () => {
    setSubmittingInterest(true);
    const result = await respondToOrganEntry(interestEntryId, interestMessage);
    setSubmittingInterest(false);
    if (result.success) {
      setShowInterestModal(false);
      setInterestMessage('');
      Alert.alert(t.thankYou, result.message);
      loadData();
    } else {
      Alert.alert(t.error, result.error);
    }
  };

  // Proof (for after_death after doctor_approved)
  const openProofModal = (id) => {
    setProofEntryId(id);
    setProofImage(null);
    setProofNotes('');
    setShowProofModal(true);
  };

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert(t.permissionRequired); return; }
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });
    if (!r.canceled && r.assets[0]) setProofImage(`data:image/jpeg;base64,${r.assets[0].base64}`);
  };

  const handleTakePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') { Alert.alert(t.permissionRequired); return; }
    const r = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });
    if (!r.canceled && r.assets[0]) setProofImage(`data:image/jpeg;base64,${r.assets[0].base64}`);
  };

  const handleSubmitProof = async () => {
    if (!proofImage) { Alert.alert(t.error, t.errProof); return; }
    setUploading(true);
    const r = await uploadOrganDonationProof(proofEntryId, proofImage, proofNotes);
    setUploading(false);
    if (r.success) {
      setShowProofModal(false);
      setProofImage(null);
      setProofNotes('');
      Alert.alert(t.proofUploaded, t.proofAwait);
      loadData();
    } else {
      Alert.alert(t.error, r.error);
    }
  };

  const handleCancel = (id, type) => {
    Alert.alert(
      `${t.cancelTitle} ${type === 'request' ? t.request : t.offer}?`,
      t.cancelMsg,
      [
        { text: t.no, style: 'cancel' },
        {
          text: t.yes, style: 'destructive', onPress: async () => {
            const r = await cancelOrganEntry(id);
            if (r.success) { Alert.alert(t.cancelledTitle); loadData(); }
            else Alert.alert(t.error, r.error);
          },
        },
      ]
    );
  };

  // ===== RENDER: STATUS CARD =====
  const renderStatusCard = () => (
    <View style={s.statusCard}>
      <View style={s.statusCardHeader}>
        <View style={s.statusCardIcon}>
          <Ionicons name="body" size={20} color={THEME.organColor} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.statusCardTitle}>{t.myProfile}</Text>
          <Text style={s.statusCardSubtitle}>{t.profileSubtitle}</Text>
        </View>
      </View>
      <View style={s.statsRow}>
        <View style={s.statItem}>
          <Text style={[s.statValue, { color: THEME.organColor }]}>
            {(selectedLiving.length || 0) + (selectedAfterDeath.length || 0)}
          </Text>
          <Text style={s.statLabel}>{t.pledged}</Text>
        </View>
        <View style={s.statSep} />
        <View style={s.statItem}>
          <Text style={[s.statValue, { color: '#3b82f6' }]}>{organDonationStats?.organsOffered || 0}</Text>
          <Text style={s.statLabel}>{t.offered}</Text>
        </View>
        <View style={s.statSep} />
        <View style={s.statItem}>
          <Text style={[s.statValue, { color: '#059669' }]}>{organDonationStats?.totalOrgansDonated || 0}</Text>
          <Text style={s.statLabel}>{t.donated}</Text>
        </View>
      </View>
    </View>
  );

  // ===== RENDER: TABS =====
  const renderTabs = () => (
    <View style={s.tabRow}>
      {[
        { id: 'pledges', label: t.tabPledges, icon: 'heart-outline' },
        { id: 'requests', label: t.tabRequests, icon: 'pulse-outline', count: organRequests.length },
        { id: 'offers', label: t.tabOffers, icon: 'gift-outline', count: organOffers.length },
        { id: 'myEntries', label: t.tabMyPosts, icon: 'person-outline', count: (myEntries.requests?.length || 0) + (myEntries.offers?.length || 0) },
        { id: 'completed', label: t.tabDone, icon: 'checkmark-done-outline', count: completedEntries.length },
      ].map((tab) => (
        <TouchableOpacity
          key={tab.id}
          style={[s.tabItem, activeTab === tab.id && s.tabItemActive]}
          onPress={() => setActiveTab(tab.id)}
          activeOpacity={0.7}
        >
          <Ionicons name={tab.icon} size={15} color={activeTab === tab.id ? THEME.primary : THEME.textMuted} />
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

  // ===== RENDER: PLEDGES TAB =====
  const renderPledgesTab = () => (
    <View>
      <View style={s.card}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <Ionicons name="heart" size={18} color={THEME.organColor} />
          <Text style={{ fontSize: 17, fontWeight: '700', color: THEME.text }}>{t.livingDonation}</Text>
        </View>
        <Text style={{ fontSize: 13, color: THEME.textMuted, marginBottom: 16 }}>{t.livingSubtitle}</Text>
        {LIVING_ORGANS.map((organ) => {
          const sel = selectedLiving.includes(organ.id);
          return (
            <TouchableOpacity
              key={organ.id}
              style={[s.livingItem, sel && s.livingItemActive]}
              onPress={() => toggleLiving(organ.id)}
              activeOpacity={0.7}
            >
              <Text style={{ fontSize: 20, marginRight: 12 }}>{organ.icon}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[s.livingName, sel && { color: '#fff' }]}>{t[organ.nameKey]}</Text>
                <Text style={[{ fontSize: 11, color: THEME.textMuted, marginTop: 2 }, sel && { color: 'rgba(255,255,255,0.8)' }]}>
                  {t[organ.descKey]}
                </Text>
              </View>
              {sel && <Ionicons name="checkmark-circle" size={22} color="#fff" />}
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={s.card}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <Ionicons name="ribbon" size={18} color={THEME.organColor} />
          <Text style={{ fontSize: 17, fontWeight: '700', color: THEME.text }}>{t.afterDeathDonation}</Text>
        </View>
        <Text style={{ fontSize: 13, color: THEME.textMuted, marginBottom: 16 }}>{t.afterDeathSubtitle}</Text>
        <View style={s.afterDeathGrid}>
          {AFTER_DEATH_ORGANS.map((organ) => {
            const sel = selectedAfterDeath.includes(organ.id);
            return (
              <TouchableOpacity
                key={organ.id}
                style={[s.afterDeathItem, { backgroundColor: sel ? THEME.organColor : organ.bgColor }]}
                onPress={() => toggleAfterDeath(organ.id)}
                activeOpacity={0.7}
              >
                <Text style={{ fontSize: 28, marginBottom: 8 }}>{organ.icon}</Text>
                <Text style={[{ fontSize: 13, fontWeight: '600' }, { color: sel ? '#fff' : organ.color }]}>
                  {t[organ.nameKey]}
                </Text>
                {sel && (
                  <View style={s.adCheck}>
                    <Ionicons name="checkmark" size={14} color="#fff" />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <TouchableOpacity
        style={[s.saveBtn, !pledgesChanged && s.saveBtnDisabled]}
        onPress={handleSavePledges}
        disabled={savingPledges || !pledgesChanged}
        activeOpacity={0.7}
      >
        {savingPledges ? <ActivityIndicator color="#fff" /> : (
          <>
            <Ionicons name="save" size={18} color="#fff" />
            <Text style={s.saveBtnText}>
              {pledgesChanged ? `${t.savePledges} (${selectedLiving.length + selectedAfterDeath.length} ${t.organs})` : t.noChanges}
            </Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );

  // ===== RENDER: ENTRY CARD =====
  const renderEntryCard = (entry, showActions = true) => {
    const urg = getUrgencyStyle(entry.urgency);
    const isEmergency = entry.urgency === 'emergency';
    const stCfg = STATUS_CONFIG[entry.status] || STATUS_CONFIG.active;
    const Wrapper = isEmergency ? Animated.View : View;
    const wp = isEmergency
      ? { style: [s.card, { borderWidth: 1.5, borderColor: '#fecaca' }, { transform: [{ scale: pulseAnim }] }] }
      : { style: s.card };

    return (
      <Wrapper key={entry.id} {...wp}>
        <View style={[s.cardBadgeRow, { backgroundColor: urg.bg }]}>
          <Text style={[s.cardBadgeText, { color: urg.color }]}>{urg.label}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Ionicons
              name={entry.type === 'offer' ? 'gift' : 'pulse'}
              size={12}
              color={entry.type === 'offer' ? THEME.organColor : '#ef4444'}
            />
            <Text style={{ fontSize: 11, fontWeight: '700', color: entry.type === 'offer' ? THEME.organColor : '#ef4444' }}>
              {entry.type === 'offer' ? t.offer : t.request}
            </Text>
          </View>
          <Text style={s.cardTime}>{formatTimeAgo(entry.createdAt)}</Text>
        </View>

        <View style={s.cardMainRow}>
          <View style={[s.cardIconCircle, { borderColor: getOrganColor(entry.organ) }]}>
            <Text style={{ fontSize: 22 }}>{getOrganIcon(entry.organ)}</Text>
          </View>
          <View style={s.cardInfo}>
            <Text style={s.cardTitle}>{getOrganName(entry.organ)}</Text>
            {entry.patientName && <Text style={s.cardSubtitle}>{t.patient}: {entry.patientName}</Text>}
            {entry.hospitalName && (
              <View style={s.cardLocationRow}>
                <Ionicons name="business-outline" size={13} color={THEME.textMuted} />
                <Text style={s.cardSubtitle}>{entry.hospitalName}</Text>
              </View>
            )}
            {entry.area ? (
              <View style={s.cardLocationRow}>
                <Ionicons name="location-outline" size={13} color={THEME.textMuted} />
                <Text style={s.cardSubtitleSmall}>{entry.area}</Text>
              </View>
            ) : null}
          </View>
        </View>

        <View style={s.tagsRow}>
          <View style={s.tag}>
            <Text style={s.tagText}>{entry.organCategory === 'living' ? t.living : t.afterDeath}</Text>
          </View>
          {entry.type === 'offer' && (
            <View style={[s.tag, { backgroundColor: '#fffbeb' }]}>
              <Text style={[s.tagText, { color: '#f59e0b' }]}>{getCompensationLabel(entry.compensation)}</Text>
            </View>
          )}
          <View style={s.tag}>
            <Ionicons name="people-outline" size={11} color={THEME.textSecondary} />
            <Text style={s.tagText}>{entry.respondentsCount} {t.responded}</Text>
          </View>
        </View>

        <View style={[s.statusBadge, { backgroundColor: stCfg.color + '15' }]}>
          <Ionicons name={stCfg.icon} size={14} color={stCfg.color} />
          <Text style={[s.statusBadgeText, { color: stCfg.color }]}>{stCfg.label}</Text>
        </View>

        {/* ⭐ ACTION BUTTONS - Different for request vs offer */}
        {showActions && !entry.isMyEntry && !entry.hasResponded && (
          entry.type === 'request' ? (
            // For requests: Pledge button → opens pledge modal with doctor report
            <TouchableOpacity
              style={[s.actionBtn, { backgroundColor: '#ef4444' }]}
              onPress={() => openPledgeModal(entry.id)}
              activeOpacity={0.7}
            >
              <Ionicons name="heart" size={16} color="#fff" />
              <Text style={s.actionBtnText}>{t.pledgeToDonate}</Text>
            </TouchableOpacity>
          ) : (
            // For offers: Show Interest button → simple modal no report
            <TouchableOpacity
              style={[s.actionBtn, { backgroundColor: THEME.organColor }]}
              onPress={() => openInterestModal(entry.id)}
              activeOpacity={0.7}
            >
              <Ionicons name="hand-left" size={16} color="#fff" />
              <Text style={s.actionBtnText}>{t.iNeedOrgan}</Text>
            </TouchableOpacity>
          )
        )}

        {entry.hasResponded && (
          <View style={s.pledgedRow}>
            <View style={s.pledgedBadge}>
              <Ionicons name="checkmark-circle" size={15} color={THEME.organColor} />
              <Text style={s.pledgedText}>{t.youveResponded}</Text>
            </View>
            {entry.myResponseStatus === 'doctor_approved' && (
              <TouchableOpacity style={s.proofBtn} onPress={() => openProofModal(entry.id)}>
                <Ionicons name="camera" size={13} color="#fff" />
                <Text style={s.proofBtnText}>{t.uploadProof}</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {entry.myResponseStatus && !['pledged'].includes(entry.myResponseStatus) && (
          <View style={[s.statusBadge, {
            backgroundColor: (STATUS_CONFIG[entry.myResponseStatus]?.color || '#888') + '15',
            marginTop: 8,
          }]}>
            <Ionicons
              name={STATUS_CONFIG[entry.myResponseStatus]?.icon || 'information-circle'}
              size={14}
              color={STATUS_CONFIG[entry.myResponseStatus]?.color || '#888'}
            />
            <Text style={[s.statusBadgeText, { color: STATUS_CONFIG[entry.myResponseStatus]?.color || '#888' }]}>
              {t.yourStatus}: {STATUS_CONFIG[entry.myResponseStatus]?.label || entry.myResponseStatus}
            </Text>
          </View>
        )}

        {entry.isMyEntry && (
          <View style={s.myBadge}>
            <Ionicons name="person-circle" size={15} color={THEME.organColor} />
            <Text style={s.myBadgeText}>{entry.type === 'offer' ? t.yourOffer : t.yourRequest}</Text>
          </View>
        )}

        {entry.contactPhone && (
          <TouchableOpacity
            style={s.contactBtn}
            onPress={() => Linking.openURL(`tel:${entry.contactPhone}`)}
          >
            <Ionicons name="call-outline" size={14} color={THEME.organColor} />
            <Text style={s.contactBtnText}>{t.callContact} {entry.contactName || t.contact}</Text>
          </TouchableOpacity>
        )}
      </Wrapper>
    );
  };

  // ===== RENDER: MY ENTRY CARD =====
  const renderMyEntryCard = (entry) => {
    const stCfg = STATUS_CONFIG[entry.status] || STATUS_CONFIG.active;
    return (
      <View key={entry.id} style={s.card}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 6 }}>
          <View style={[{ width: 8, height: 8, borderRadius: 4 }, { backgroundColor: stCfg.color }]} />
          <Text style={{ fontSize: 13, fontWeight: '700', color: stCfg.color, flex: 1 }}>{stCfg.label}</Text>
          <View style={s.tag}>
            <Text style={s.tagText}>{entry.type === 'offer' ? `🎁 ${t.offer}` : `🩺 ${t.request}`}</Text>
          </View>
          <Text style={s.cardTime}>{formatTimeAgo(entry.createdAt)}</Text>
        </View>
        <View style={s.cardMainRow}>
          <View style={[s.cardIconCircle, { borderColor: getOrganColor(entry.organ) }]}>
            <Text style={{ fontSize: 22 }}>{getOrganIcon(entry.organ)}</Text>
          </View>
          <View style={s.cardInfo}>
            <Text style={s.cardTitle}>{getOrganName(entry.organ)}</Text>
            {entry.patientName && <Text style={s.cardSubtitle}>{entry.patientName}</Text>}
            {entry.hospitalName && <Text style={s.cardSubtitle}>{entry.hospitalName}</Text>}
          </View>
        </View>
        <View style={s.tagsRow}>
          <View style={s.tag}>
            <Text style={s.tagText}>{entry.organCategory === 'living' ? t.living : t.afterDeath}</Text>
          </View>
          <View style={s.tag}>
            <Ionicons name="people-outline" size={11} color={THEME.textSecondary} />
            <Text style={s.tagText}>{entry.respondentsCount} {t.responded}</Text>
          </View>
        </View>
        {['active', 'matched'].includes(entry.status) && (
          <TouchableOpacity style={s.cancelBtn} onPress={() => handleCancel(entry.id, entry.type)}>
            <Ionicons name="close-circle-outline" size={16} color="#ef4444" />
            <Text style={s.cancelBtnText}>{t.cancel}</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderCompletedCard = (entry) => (
    <View key={entry.id} style={[s.card, { borderLeftWidth: 3, borderLeftColor: '#059669' }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 }}>
        <Ionicons name="shield-checkmark" size={18} color="#059669" />
        <Text style={{ fontSize: 13, fontWeight: '700', color: '#059669', flex: 1 }}>{t.verifiedDone}</Text>
        <Text style={s.cardTime}>{formatTimeAgo(entry.fulfilledAt)}</Text>
      </View>
      <View style={s.cardMainRow}>
        <View style={[s.cardIconCircle, { borderColor: '#059669' }]}>
          <Text style={{ fontSize: 22 }}>{getOrganIcon(entry.organ)}</Text>
        </View>
        <View style={s.cardInfo}>
          <Text style={s.cardTitle}>{getOrganName(entry.organ)}</Text>
          {entry.patientName && <Text style={s.cardSubtitle}>{entry.patientName}</Text>}
          {entry.fulfilledBy && (
            <Text style={{ fontSize: 12, color: '#059669', fontWeight: '500', marginTop: 4 }}>
              {t.donor}: {entry.fulfilledBy.name}
            </Text>
          )}
        </View>
      </View>
    </View>
  );

  const renderEmptyState = (msg, icon) => (
    <View style={s.emptyState}>
      <Ionicons name={icon || 'body-outline'} size={48} color="#cbd5e1" />
      <Text style={s.emptyText}>{msg}</Text>
    </View>
  );

  // ===== RENDER: REQUEST MODAL =====
  const renderRequestModal = () => (
    <Modal visible={showRequestModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowRequestModal(false)}>
      <View style={s.modalContainer}>
        <View style={s.modalHeader}>
          <TouchableOpacity onPress={() => setShowRequestModal(false)}>
            <Ionicons name="close" size={28} color={THEME.text} />
          </TouchableOpacity>
          <Text style={s.modalTitle}>{t.needOrgan}</Text>
          <View style={{ width: 28 }} />
        </View>
        <ScrollView contentContainerStyle={s.modalScroll} showsVerticalScrollIndicator={false}>
          <Text style={s.inputLabel}>{t.patientName}</Text>
          <TextInput style={s.input} value={reqPatientName} onChangeText={setReqPatientName} placeholder={t.patientNamePh} placeholderTextColor={THEME.textMuted} maxLength={100} />

          <Text style={s.inputLabel}>{t.organCategory}</Text>
          <View style={s.catRow}>
            {['living', 'after_death'].map((c) => (
              <TouchableOpacity
                key={c}
                style={[s.catBtn, reqOrganCategory === c && s.catBtnActive]}
                onPress={() => { setReqOrganCategory(c); setReqOrgan(''); }}
              >
                <Text style={[s.catBtnText, reqOrganCategory === c && { color: '#fff' }]}>
                  {c === 'living' ? t.living : t.afterDeath}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={s.inputLabel}>{t.organNeeded}</Text>
          <View style={s.organGrid}>
            {getOrgansForCategory(reqOrganCategory).map((o) => (
              <TouchableOpacity
                key={o.id}
                style={[s.organBtn, reqOrgan === o.id && s.organBtnActive]}
                onPress={() => setReqOrgan(o.id)}
              >
                <Text style={{ fontSize: 18 }}>{o.icon}</Text>
                <Text style={[s.organBtnText, reqOrgan === o.id && { color: '#fff' }]}>{t[o.nameKey]}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={s.inputLabel}>{t.urgencyLabel}</Text>
          <View style={s.urgRow}>
            {URGENCY_LEVELS.map((l) => (
              <TouchableOpacity
                key={l.id}
                style={[s.urgBtn, reqUrgency === l.id && { backgroundColor: l.color, borderColor: l.color }]}
                onPress={() => setReqUrgency(l.id)}
              >
                <Ionicons name={l.icon} size={15} color={reqUrgency === l.id ? '#fff' : l.color} />
                <Text style={[s.urgBtnText, reqUrgency === l.id && { color: '#fff' }]}>{l.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={s.inputLabel}>{t.hospitalName}</Text>
          <TextInput style={s.input} value={reqHospitalName} onChangeText={setReqHospitalName} placeholder={t.hospitalNamePh} placeholderTextColor={THEME.textMuted} maxLength={200} />
          <Text style={s.inputLabel}>{t.hospitalAddress}</Text>
          <TextInput style={s.input} value={reqHospitalAddress} onChangeText={setReqHospitalAddress} placeholder={t.optional} placeholderTextColor={THEME.textMuted} maxLength={200} />
          <Text style={s.inputLabel}>{t.contactName}</Text>
          <TextInput style={s.input} value={reqContactName} onChangeText={setReqContactName} placeholder={t.yourName} placeholderTextColor={THEME.textMuted} maxLength={100} />
          <Text style={s.inputLabel}>{t.contactPhone}</Text>
          <TextInput style={s.input} value={reqContactPhone} onChangeText={setReqContactPhone} placeholder={t.phonePh} keyboardType="phone-pad" placeholderTextColor={THEME.textMuted} maxLength={15} />
          <Text style={s.inputLabel}>{t.doctorRef}</Text>
          <TextInput style={s.input} value={reqDoctorReference} onChangeText={setReqDoctorReference} placeholder={t.optional} placeholderTextColor={THEME.textMuted} maxLength={200} />
          <Text style={s.inputLabel}>{t.medicalNotes}</Text>
          <TextInput style={[s.input, s.inputMulti]} value={reqMedicalNotes} onChangeText={setReqMedicalNotes} placeholder={t.medicalNotesPh} placeholderTextColor={THEME.textMuted} multiline numberOfLines={3} maxLength={1000} />

          <TouchableOpacity style={s.submitBtn} onPress={handleCreateRequest} disabled={creatingRequest} activeOpacity={0.7}>
            {creatingRequest ? <ActivityIndicator color="#fff" /> : (
              <>
                <Ionicons name="paper-plane" size={18} color="#fff" />
                <Text style={s.submitBtnText}>{t.postRequest}</Text>
              </>
            )}
          </TouchableOpacity>
          <View style={s.noteBox}>
            <Ionicons name="information-circle-outline" size={16} color={THEME.textMuted} />
            <Text style={s.noteText}>{t.requestNote}</Text>
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </Modal>
  );

  // ===== RENDER: OFFER MODAL =====
  const renderOfferModal = () => (
    <Modal visible={showOfferModal} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setShowOfferModal(false)}>
      <View style={s.modalContainer}>
        <View style={s.modalHeader}>
          <TouchableOpacity onPress={() => setShowOfferModal(false)}>
            <Ionicons name="close" size={28} color={THEME.text} />
          </TouchableOpacity>
          <Text style={s.modalTitle}>{t.offerDonate}</Text>
          <View style={{ width: 28 }} />
        </View>
        <ScrollView contentContainerStyle={s.modalScroll} showsVerticalScrollIndicator={false}>
          <Text style={s.inputLabel}>{t.donationType}</Text>
          <View style={s.catRow}>
            {['living', 'after_death'].map((c) => (
              <TouchableOpacity
                key={c}
                style={[s.catBtn, offerOrganCategory === c && s.catBtnActive]}
                onPress={() => { setOfferOrganCategory(c); setOfferOrgan(''); }}
              >
                <Text style={[s.catBtnText, offerOrganCategory === c && { color: '#fff' }]}>
                  {c === 'living' ? t.living : t.afterDeath}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={s.inputLabel}>{t.organToDonate}</Text>
          <View style={s.organGrid}>
            {getOrgansForCategory(offerOrganCategory).map((o) => (
              <TouchableOpacity
                key={o.id}
                style={[s.organBtn, offerOrgan === o.id && s.organBtnActive]}
                onPress={() => setOfferOrgan(o.id)}
              >
                <Text style={{ fontSize: 18 }}>{o.icon}</Text>
                <Text style={[s.organBtnText, offerOrgan === o.id && { color: '#fff' }]}>{t[o.nameKey]}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={s.inputLabel}>{t.compensation}</Text>
          {COMPENSATION_TYPES.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={[s.compOpt, offerCompType === c.id && s.compOptActive]}
              onPress={() => setOfferCompType(c.id)}
            >
              <Text style={[s.compOptLabel, offerCompType === c.id && { color: '#fff' }]}>{c.label}</Text>
              <Text style={[s.compOptDesc, offerCompType === c.id && { color: 'rgba(255,255,255,0.8)' }]}>{c.description}</Text>
              {offerCompType === c.id && <Ionicons name="checkmark-circle" size={20} color="#fff" />}
            </TouchableOpacity>
          ))}
          {offerCompType === 'monetary' && (
            <>
              <Text style={s.inputLabel}>{t.amount}</Text>
              <TextInput style={s.input} value={offerCompAmount} onChangeText={setOfferCompAmount} placeholder={t.amountPh} keyboardType="number-pad" placeholderTextColor={THEME.textMuted} maxLength={10} />
            </>
          )}
          {offerCompType === 'other' && (
            <>
              <Text style={s.inputLabel}>{t.describe}</Text>
              <TextInput style={[s.input, s.inputMulti]} value={offerCompDescription} onChangeText={setOfferCompDescription} placeholder={t.yourTerms} placeholderTextColor={THEME.textMuted} multiline numberOfLines={3} maxLength={500} />
            </>
          )}

          <Text style={s.inputLabel}>{t.contactName}</Text>
          <TextInput style={s.input} value={offerContactName} onChangeText={setOfferContactName} placeholder={t.yourName} placeholderTextColor={THEME.textMuted} maxLength={100} />
          <Text style={s.inputLabel}>{t.contactPhone}</Text>
          <TextInput style={s.input} value={offerContactPhone} onChangeText={setOfferContactPhone} placeholder={t.phonePh} keyboardType="phone-pad" placeholderTextColor={THEME.textMuted} maxLength={15} />
          <Text style={s.inputLabel}>{t.medicalNotesOffer}</Text>
          <TextInput style={[s.input, s.inputMulti]} value={offerMedicalNotes} onChangeText={setOfferMedicalNotes} placeholder={t.healthInfo} placeholderTextColor={THEME.textMuted} multiline numberOfLines={3} maxLength={1000} />

          <TouchableOpacity style={[s.submitBtn, { backgroundColor: THEME.organColor }]} onPress={handleCreateOffer} disabled={creatingOffer} activeOpacity={0.7}>
            {creatingOffer ? <ActivityIndicator color="#fff" /> : (
              <>
                <Ionicons name="gift" size={18} color="#fff" />
                <Text style={s.submitBtnText}>{t.postOffer}</Text>
              </>
            )}
          </TouchableOpacity>
          <View style={s.noteBox}>
            <Ionicons name="information-circle-outline" size={16} color={THEME.textMuted} />
            <Text style={s.noteText}>{t.offerNote}</Text>
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </Modal>
  );

  // ===== ⭐ RENDER: PLEDGE WITH DOCTOR REPORT MODAL =====
  const renderPledgeModal = () => (
    <Modal visible={showPledgeModal} transparent animationType="slide" onRequestClose={() => setShowPledgeModal(false)}>
      <View style={s.overlay}>
        <View style={[s.overlayCard, { maxHeight: '90%' }]}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={s.overlayTitle}>{t.pledgeTitle}</Text>
            <Text style={s.overlaySubtitle}>{t.pledgeSubtitle}</Text>

            {/* Doctor Report Info Box */}
            <View style={s.reportInfoBox}>
              <Ionicons name="document-text" size={22} color="#ef4444" />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={s.reportInfoTitle}>{t.doctorReportRequired}</Text>
                <Text style={s.reportInfoDesc}>{t.doctorReportDesc}</Text>
              </View>
            </View>

            {/* Image Upload */}
            {pledgeReportImage ? (
              <View style={s.previewWrap}>
                <Image source={{ uri: pledgeReportImage }} style={s.previewImg} />
                <TouchableOpacity style={s.previewRemove} onPress={() => setPledgeReportImage(null)}>
                  <Ionicons name="close-circle" size={28} color="#ef4444" />
                </TouchableOpacity>
                <View style={s.reportUploadedBadge}>
                  <Ionicons name="checkmark-circle" size={16} color="#059669" />
                  <Text style={s.reportUploadedText}>{t.reportUploaded}</Text>
                </View>
              </View>
            ) : (
              <View style={s.photoRow}>
                <TouchableOpacity style={[s.photoBtn, { borderColor: '#ef4444' }]} onPress={takePledgeReportPhoto}>
                  <Ionicons name="camera" size={26} color="#ef4444" />
                  <Text style={[s.photoBtnText, { color: '#ef4444' }]}>{t.takePhoto}</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[s.photoBtn, { borderColor: THEME.organColor }]} onPress={pickPledgeReportFromGallery}>
                  <Ionicons name="images" size={26} color={THEME.organColor} />
                  <Text style={[s.photoBtnText, { color: THEME.organColor }]}>{t.chooseGallery}</Text>
                </TouchableOpacity>
              </View>
            )}

            <Text style={[s.inputLabel, { marginTop: 12 }]}>{t.messageOptional}</Text>
            <TextInput
              style={[s.input, s.inputMulti]}
              value={pledgeMessage}
              onChangeText={setPledgeMessage}
              placeholder={t.anyMessage}
              placeholderTextColor={THEME.textMuted}
              multiline
              numberOfLines={3}
              maxLength={500}
            />

            <View style={s.overlayActions}>
              <TouchableOpacity
                style={s.overlayCancelBtn}
                onPress={() => { setShowPledgeModal(false); setPledgeReportImage(null); }}
              >
                <Text style={s.overlayCancelText}>{t.cancel}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.overlaySubmitBtn, { backgroundColor: '#ef4444' }, !pledgeReportImage && s.overlaySubmitDisabled]}
                onPress={handleSubmitPledge}
                disabled={!pledgeReportImage || submittingPledge}
              >
                {submittingPledge ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={s.overlaySubmitText}>{t.submitPledge}</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  // ===== RENDER: INTEREST MODAL (for offers) =====
  const renderInterestModal = () => (
    <Modal visible={showInterestModal} transparent animationType="fade" onRequestClose={() => setShowInterestModal(false)}>
      <View style={s.overlay}>
        <View style={s.overlayCard}>
          <Text style={s.overlayTitle}>{t.showInterest}</Text>
          <Text style={s.overlaySubtitle}>{t.showInterestDesc}</Text>
          <Text style={s.inputLabel}>{t.messageOptional}</Text>
          <TextInput
            style={[s.input, s.inputMulti]}
            value={interestMessage}
            onChangeText={setInterestMessage}
            placeholder={t.anyMessage}
            placeholderTextColor={THEME.textMuted}
            multiline
            numberOfLines={3}
            maxLength={500}
          />
          <View style={s.overlayActions}>
            <TouchableOpacity style={s.overlayCancelBtn} onPress={() => setShowInterestModal(false)}>
              <Text style={s.overlayCancelText}>{t.cancel}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={s.overlaySubmitBtn} onPress={handleSubmitInterest} disabled={submittingInterest}>
              {submittingInterest ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={s.overlaySubmitText}>{t.contactBtn}</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  // ===== RENDER: PROOF MODAL =====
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
                <Ionicons name="camera" size={26} color={THEME.organColor} />
                <Text style={s.photoBtnText}>{t.camera}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.photoBtn} onPress={handlePickImage}>
                <Ionicons name="images" size={26} color={THEME.organColor} />
                <Text style={s.photoBtnText}>{t.gallery}</Text>
              </TouchableOpacity>
            </View>
          )}
          <Text style={[s.inputLabel, { marginTop: 10 }]}>{t.notesOptional}</Text>
          <TextInput style={s.input} value={proofNotes} onChangeText={setProofNotes} placeholder={t.additionalNotes} placeholderTextColor={THEME.textMuted} maxLength={500} />
          <View style={s.overlayActions}>
            <TouchableOpacity style={s.overlayCancelBtn} onPress={() => { setShowProofModal(false); setProofImage(null); setProofNotes(''); }}>
              <Text style={s.overlayCancelText}>{t.cancel}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[s.overlaySubmitBtn, !proofImage && s.overlaySubmitDisabled]}
              onPress={handleSubmitProof}
              disabled={!proofImage || uploading}
            >
              {uploading ? <ActivityIndicator color="#fff" size="small" /> : <Text style={s.overlaySubmitText}>{t.submit}</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  // ===== MAIN RENDER =====
  return (
    <View style={s.container}>
      <StatusBar barStyle="light-content" backgroundColor={THEME.primary} />

      <View style={s.header}>
        <View style={s.headerLeft}>
          <View style={s.headerLogo}>
            <Text style={s.headerLogoText}>L</Text>
          </View>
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

        {loading && activeTab !== 'pledges' ? (
          <View style={s.loadingWrap}>
            <ActivityIndicator size="large" color={THEME.primary} />
            <Text style={s.loadingText}>{t.loading}</Text>
          </View>
        ) : (
          <>
            {activeTab === 'pledges' && renderPledgesTab()}
            {activeTab === 'requests' && (organRequests.length > 0 ? organRequests.map((r) => renderEntryCard(r)) : renderEmptyState(t.emptyRequests, 'pulse-outline'))}
            {activeTab === 'offers' && (organOffers.length > 0 ? organOffers.map((o) => renderEntryCard(o)) : renderEmptyState(t.emptyOffers, 'gift-outline'))}
            {activeTab === 'myEntries' && (
              [...(myEntries.requests || []), ...(myEntries.offers || [])].length > 0
                ? [...(myEntries.requests || []), ...(myEntries.offers || [])].map(renderMyEntryCard)
                : renderEmptyState(t.emptyMyPosts, 'document-outline')
            )}
            {activeTab === 'completed' && (completedEntries.length > 0 ? completedEntries.map(renderCompletedCard) : renderEmptyState(t.emptyCompleted, 'checkmark-done-outline'))}
          </>
        )}

        <View style={s.noteBox}>
          <Ionicons name="information-circle-outline" size={18} color={THEME.textMuted} />
          <Text style={s.noteText}>{t.bottomNote}</Text>
        </View>
        <View style={{ height: 120 }} />
      </ScrollView>

      {activeTab !== 'pledges' && (
        <View style={s.fabContainer}>
          <TouchableOpacity style={[s.fab, { backgroundColor: THEME.organColor }]} onPress={() => setShowOfferModal(true)} activeOpacity={0.8}>
            <Ionicons name="gift" size={20} color="#fff" />
            <Text style={s.fabLabel}>{t.offerFab}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.fab, { backgroundColor: THEME.accent }]} onPress={() => setShowRequestModal(true)} activeOpacity={0.8}>
            <Ionicons name="add" size={24} color="#fff" />
            <Text style={s.fabLabel}>{t.requestFab}</Text>
          </TouchableOpacity>
        </View>
      )}

      {renderRequestModal()}
      {renderOfferModal()}
      {renderPledgeModal()}
      {renderInterestModal()}
      {renderProofModal()}
    </View>
  );
};

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: THEME.bg },
  header: { backgroundColor: THEME.primary, paddingTop: Platform.OS === 'ios' ? 56 : 44, paddingBottom: 16, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerLogo: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  headerLogoText: { fontSize: 18, fontWeight: '800', color: '#fff' },
  headerTitle: { fontSize: 18, fontWeight: '800', color: '#fff', letterSpacing: 1.5 },
  headerLocRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  headerLoc: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginLeft: 3 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  langButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.18)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14, gap: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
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
  statusCardIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: THEME.organLight, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  statusCardTitle: { fontSize: 16, fontWeight: '700', color: THEME.text },
  statusCardSubtitle: { fontSize: 12, color: THEME.textMuted, marginTop: 1 },
  statsRow: { flexDirection: 'row', backgroundColor: THEME.bg, borderRadius: 14, padding: 14 },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { fontSize: 22, fontWeight: '700', marginBottom: 3 },
  statLabel: { fontSize: 11, color: THEME.textMuted, textAlign: 'center' },
  statSep: { width: 1, backgroundColor: THEME.border, marginHorizontal: 6 },
  tabRow: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 16, padding: 4, marginBottom: 14, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 6, elevation: 1 },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 9, borderRadius: 12, gap: 2 },
  tabItemActive: { backgroundColor: THEME.primaryLight },
  tabLabel: { fontSize: 9, fontWeight: '600', color: THEME.textMuted },
  tabLabelActive: { color: THEME.primary },
  tabCount: { backgroundColor: '#e2e8f0', minWidth: 18, height: 18, borderRadius: 9, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 },
  tabCountActive: { backgroundColor: THEME.primary },
  tabCountText: { fontSize: 9, fontWeight: 'bold', color: THEME.textSecondary },
  tabCountTextActive: { color: '#fff' },
  card: { backgroundColor: '#fff', borderRadius: 20, padding: 18, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.06, shadowRadius: 10, elevation: 2 },
  cardBadgeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, marginBottom: 14 },
  cardBadgeText: { fontSize: 12, fontWeight: '700' },
  cardTime: { fontSize: 11, color: THEME.textMuted },
  cardMainRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  cardIconCircle: { width: 50, height: 50, borderRadius: 25, borderWidth: 2.5, justifyContent: 'center', alignItems: 'center', marginRight: 14, backgroundColor: '#fff' },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: THEME.text, marginBottom: 3 },
  cardLocationRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  cardSubtitle: { fontSize: 13, color: THEME.textSecondary },
  cardSubtitleSmall: { fontSize: 12, color: THEME.textMuted },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#f1f5f9', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  tagText: { fontSize: 11, fontWeight: '600', color: THEME.textSecondary },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, marginBottom: 10 },
  statusBadgeText: { fontSize: 12, fontWeight: '600' },
  actionBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 13, borderRadius: 14, gap: 8 },
  actionBtnText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  pledgedRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: THEME.organLight, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
  pledgedBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pledgedText: { fontSize: 13, fontWeight: '600', color: THEME.organColor },
  proofBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: THEME.organColor, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, gap: 5 },
  proofBtnText: { fontSize: 12, fontWeight: '600', color: '#fff' },
  myBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: THEME.organLight, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12 },
  myBadgeText: { fontSize: 13, fontWeight: '600', color: THEME.organColor },
  contactBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#f1f5f9' },
  contactBtnText: { fontSize: 13, color: THEME.organColor, fontWeight: '500' },
  cancelBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 11, borderRadius: 12, borderWidth: 1.5, borderColor: '#fecaca', marginTop: 6 },
  cancelBtnText: { fontSize: 13, fontWeight: '600', color: '#ef4444' },
  livingItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderRadius: 14, backgroundColor: THEME.bg, marginBottom: 8, borderWidth: 1.5, borderColor: THEME.border },
  livingItemActive: { backgroundColor: THEME.organColor, borderColor: THEME.organColor },
  livingName: { fontSize: 15, fontWeight: '600', color: THEME.text },
  afterDeathGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  afterDeathItem: { width: '48%', paddingVertical: 20, borderRadius: 16, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  adCheck: { position: 'absolute', top: 8, right: 8, width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(255,255,255,0.3)', justifyContent: 'center', alignItems: 'center' },
  saveBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: THEME.organColor, borderRadius: 16, paddingVertical: 16, gap: 8, shadowColor: THEME.organColor, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  saveBtnDisabled: { backgroundColor: '#cbd5e1', shadowColor: '#cbd5e1' },
  saveBtnText: { fontSize: 16, fontWeight: '800', color: '#fff' },
  emptyState: { alignItems: 'center', paddingVertical: 44 },
  emptyText: { fontSize: 14, color: THEME.textMuted, marginTop: 12, textAlign: 'center' },
  loadingWrap: { alignItems: 'center', paddingVertical: 44 },
  loadingText: { fontSize: 14, color: THEME.textMuted, marginTop: 12 },
  noteBox: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#f8fafc', borderRadius: 14, padding: 16, gap: 10, marginTop: 8 },
  noteText: { flex: 1, fontSize: 12, color: THEME.textMuted, lineHeight: 18 },
  fabContainer: { position: 'absolute', bottom: 90, right: 16, gap: 12 },
  fab: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, paddingVertical: 14, borderRadius: 28, gap: 6, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 8 },
  fabLabel: { fontSize: 13, fontWeight: '700', color: '#fff' },
  modalContainer: { flex: 1, backgroundColor: '#fff' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 60 : 20, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: THEME.border },
  modalTitle: { fontSize: 18, fontWeight: '800', color: THEME.text },
  modalScroll: { padding: 20 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: THEME.textSecondary, marginBottom: 6, marginTop: 16 },
  input: { backgroundColor: THEME.bg, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14, fontSize: 15, borderWidth: 1, borderColor: THEME.border, color: THEME.text },
  inputMulti: { height: 80, textAlignVertical: 'top' },
  catRow: { flexDirection: 'row', gap: 10 },
  catBtn: { flex: 1, paddingVertical: 13, borderRadius: 14, borderWidth: 1.5, borderColor: THEME.border, alignItems: 'center', backgroundColor: '#fff' },
  catBtnActive: { borderColor: THEME.organColor, backgroundColor: THEME.organColor },
  catBtnText: { fontSize: 13, fontWeight: '600', color: THEME.textSecondary },
  organGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  organBtn: { width: '48%', flexDirection: 'row', alignItems: 'center', paddingVertical: 13, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5, borderColor: THEME.border, backgroundColor: '#fff', gap: 8 },
  organBtnActive: { borderColor: THEME.organColor, backgroundColor: THEME.organColor },
  organBtnText: { fontSize: 13, fontWeight: '600', color: THEME.text },
  urgRow: { flexDirection: 'row', gap: 8 },
  urgBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 11, borderRadius: 14, borderWidth: 1.5, borderColor: THEME.border, gap: 4 },
  urgBtnText: { fontSize: 11, fontWeight: '600', color: THEME.textSecondary },
  compOpt: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1.5, borderColor: THEME.border, marginBottom: 8, backgroundColor: '#fff' },
  compOptActive: { borderColor: THEME.organColor, backgroundColor: THEME.organColor },
  compOptLabel: { fontSize: 15, fontWeight: '600', color: THEME.text, marginRight: 10 },
  compOptDesc: { fontSize: 12, color: THEME.textMuted, flex: 1 },
  submitBtn: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: THEME.accent, borderRadius: 16, paddingVertical: 16, marginTop: 24, gap: 8 },
  submitBtnText: { fontSize: 16, fontWeight: '800', color: '#fff' },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  overlayCard: { backgroundColor: '#fff', borderRadius: 24, padding: 24, width: '100%', maxWidth: 360 },
  overlayTitle: { fontSize: 18, fontWeight: '800', color: THEME.text, textAlign: 'center', marginBottom: 6 },
  overlaySubtitle: { fontSize: 13, color: THEME.textMuted, textAlign: 'center', marginBottom: 20 },
  photoRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  photoBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 22, borderRadius: 16, borderWidth: 1.5, borderColor: THEME.border, gap: 8 },
  photoBtnText: { fontSize: 12, fontWeight: '600', color: THEME.textSecondary },
  previewWrap: { alignItems: 'center', marginBottom: 16 },
  previewImg: { width: '100%', height: 160, borderRadius: 16 },
  previewRemove: { position: 'absolute', top: -10, right: -10 },
  overlayActions: { flexDirection: 'row', gap: 12, marginTop: 16 },
  overlayCancelBtn: { flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 14, borderWidth: 1.5, borderColor: THEME.border },
  overlayCancelText: { fontSize: 15, fontWeight: '600', color: THEME.textSecondary },
  overlaySubmitBtn: { flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: 14, backgroundColor: THEME.organColor },
  overlaySubmitDisabled: { backgroundColor: '#cbd5e1' },
  overlaySubmitText: { fontSize: 15, fontWeight: '700', color: '#fff' },
  // ⭐ New styles for pledge modal
  reportInfoBox: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#fef2f2', borderRadius: 14, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: '#fecaca' },
  reportInfoTitle: { fontSize: 14, fontWeight: '700', color: '#ef4444', marginBottom: 4 },
  reportInfoDesc: { fontSize: 12, color: '#64748b', lineHeight: 18 },
  reportUploadedBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8, backgroundColor: '#f0fdf4', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  reportUploadedText: { fontSize: 12, fontWeight: '600', color: '#059669' },
});

export default OrganDonationScreen;