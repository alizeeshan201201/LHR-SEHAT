// screens/DonationDetailsScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  TextInput,
  Alert,
  Image,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Clipboard from 'expo-clipboard';
import { submitDonation } from '../api/moneyDonationApi';

const PRESET_AMOUNTS = [500, 1000, 2500, 5000, 10000, 25000];

const JAZZCASH_ACCOUNT = {
  number: '03071356557',
  name: 'Ali Zeeshan',
};

const DonationDetailsScreen = ({ navigation, route }) => {
  const {
    caseData,
    caseId,
    donationType = 'case',
    language: initialLang = 'en',
  } = route.params || {};

  const [language, setLanguage] = useState(initialLang);
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedAmount, setSelectedAmount] = useState(null);
  const [customAmount, setCustomAmount] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [screenshot, setScreenshot] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const t = {
    en: {
      title: donationType === 'charity' ? 'Charity Donation' : 'Donate',
      step1: 'Amount', step2: 'Payment', step3: 'Submit Proof',
      selectAmount: 'Select Donation Amount',
      orEnter: 'Or enter custom amount',
      customPlaceholder: 'Enter amount in PKR',
      next: 'Next',
      paymentMethod: 'Payment Method',
      jazzcashInfo: 'Please send the donation amount to the JazzCash account below:',
      accountName: 'Account Name',
      accountNumber: 'Account Number',
      copy: 'Copy',
      copied: 'Copied to clipboard!',
      amountToPay: 'Amount to Send',
      instructions: 'Instructions',
      ins1: '1. Open your JazzCash app',
      ins2: '2. Send money to the above number',
      ins3: '3. Save the Transaction ID (TID)',
      ins4: '4. Take a screenshot of success',
      ins5: '5. Come back and submit proof below',
      iHavePaid: 'I Have Paid - Submit Proof',
      submitProof: 'Submit Payment Proof',
      transactionId: 'Transaction ID (TID)',
      tidPlaceholder: 'Enter Transaction ID',
      uploadScreenshot: 'Upload Payment Screenshot',
      tapToUpload: 'Tap to select from gallery',
      changeImage: 'Change Image',
      submit: 'Submit Donation',
      success: 'Success!',
      successMsg: 'Your donation has been submitted. Admin will verify it shortly. Thank you! ❤️',
      ok: 'OK',
      error: 'Error',
      enterAmount: 'Please select or enter a donation amount',
      enterTid: 'Please enter Transaction ID',
      uploadImg: 'Please upload payment screenshot',
      permissionDenied: 'Permission to access gallery is required',
      donatingTo: 'Donating to',
      charityName: 'LhrSehat Charity',
    },
    ur: {
      title: donationType === 'charity' ? 'چیریٹی عطیہ' : 'عطیہ کریں',
      step1: 'رقم', step2: 'ادائیگی', step3: 'ثبوت',
      selectAmount: 'عطیہ کی رقم منتخب کریں',
      orEnter: 'یا اپنی رقم درج کریں',
      customPlaceholder: 'PKR میں رقم درج کریں',
      next: 'اگلا',
      paymentMethod: 'ادائیگی کا طریقہ',
      jazzcashInfo: 'براہ کرم رقم درج ذیل جاز کیش اکاؤنٹ پر بھیجیں:',
      accountName: 'اکاؤنٹ کا نام',
      accountNumber: 'اکاؤنٹ نمبر',
      copy: 'کاپی',
      copied: 'کاپی ہو گیا!',
      amountToPay: 'بھیجنے کی رقم',
      instructions: 'ہدایات',
      ins1: '1. جاز کیش ایپ کھولیں',
      ins2: '2. اوپر دیے نمبر پر رقم بھیجیں',
      ins3: '3. ٹرانزیکشن ID (TID) محفوظ کریں',
      ins4: '4. کامیابی کا اسکرین شاٹ لیں',
      ins5: '5. واپس آکر ثبوت جمع کریں',
      iHavePaid: 'میں نے ادائیگی کر دی - ثبوت جمع کریں',
      submitProof: 'ادائیگی کا ثبوت جمع کریں',
      transactionId: 'ٹرانزیکشن ID (TID)',
      tidPlaceholder: 'ٹرانزیکشن ID درج کریں',
      uploadScreenshot: 'ادائیگی کا اسکرین شاٹ اپلوڈ کریں',
      tapToUpload: 'گیلری سے منتخب کریں',
      changeImage: 'تصویر تبدیل کریں',
      submit: 'عطیہ جمع کریں',
      success: 'کامیابی!',
      successMsg: 'آپ کا عطیہ جمع کر دیا گیا ہے۔ ایڈمن جلد تصدیق کرے گا۔ شکریہ! ❤️',
      ok: 'ٹھیک ہے',
      error: 'خرابی',
      enterAmount: 'عطیہ کی رقم منتخب کریں',
      enterTid: 'ٹرانزیکشن ID درج کریں',
      uploadImg: 'اسکرین شاٹ اپلوڈ کریں',
      permissionDenied: 'گیلری تک رسائی کی اجازت درکار ہے',
      donatingTo: 'عطیہ برائے',
      charityName: 'LhrSehat چیریٹی',
    },
  };

  const tr = t[language];
  const toggleLanguage = () => setLanguage((p) => (p === 'en' ? 'ur' : 'en'));

  const getFinalAmount = () => {
    if (customAmount && parseInt(customAmount) > 0) return parseInt(customAmount);
    return selectedAmount;
  };

  const handleAmountSelect = (amount) => {
    setSelectedAmount(amount);
    setCustomAmount('');
  };

  const handleNextFromAmount = () => {
    if (!getFinalAmount() || getFinalAmount() <= 0) {
      Alert.alert(tr.error, tr.enterAmount);
      return;
    }
    setCurrentStep(2);
  };

  const handleCopy = async (text) => {
    await Clipboard.setStringAsync(text);
    Alert.alert('✓', tr.copied);
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(tr.error, tr.permissionDenied);
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
    });
    if (!result.canceled) setScreenshot(result.assets[0]);
  };

  const handleSubmit = async () => {
    if (!transactionId.trim()) return Alert.alert(tr.error, tr.enterTid);
    if (!screenshot) return Alert.alert(tr.error, tr.uploadImg);

    setSubmitting(true);
    const result = await submitDonation({
      donationType,
      caseId: caseId || caseData?._id || caseData?.id,
      amount: getFinalAmount(),
      transactionId: transactionId.trim(),
      screenshot,
      patientName:
        donationType === 'charity'
          ? 'LhrSehat Charity'
          : caseData?.patientName || caseData?.name,
    });
    setSubmitting(false);

    if (result.success) {
      Alert.alert(tr.success, tr.successMsg, [
        { text: tr.ok, onPress: () => navigation.navigate('MyDonations', { language }) },
      ]);
    } else {
      Alert.alert(tr.error, result.message || 'Submission failed');
    }
  };

  const renderStepIndicator = () => (
    <View style={styles.stepsContainer}>
      {[1, 2, 3].map((step, idx) => (
        <React.Fragment key={step}>
          <View style={styles.stepItem}>
            <View style={[styles.stepCircle, currentStep >= step && styles.stepCircleActive]}>
              {currentStep > step ? (
                <Ionicons name="checkmark" size={18} color="#fff" />
              ) : (
                <Text style={styles.stepNumber}>{step}</Text>
              )}
            </View>
            <Text style={[styles.stepLabel, currentStep >= step && styles.stepLabelActive]}>
              {step === 1 ? tr.step1 : step === 2 ? tr.step2 : tr.step3}
            </Text>
          </View>
          {idx < 2 && (
            <View style={[styles.stepLine, currentStep > step && styles.stepLineActive]} />
          )}
        </React.Fragment>
      ))}
    </View>
  );

  const recipientName =
    donationType === 'charity'
      ? tr.charityName
      : language === 'en'
      ? caseData?.patientName || caseData?.name
      : caseData?.patientNameUrdu || caseData?.nameUrdu || caseData?.patientName;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor="#0d9488" />

      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => (currentStep > 1 ? setCurrentStep(currentStep - 1) : navigation.goBack())}
        >
          <Ionicons name="arrow-back" size={26} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{tr.title}</Text>
        <TouchableOpacity style={styles.langToggle} onPress={toggleLanguage}>
          <Text style={styles.langToggleText}>
            {language === 'en' ? 'اردو' : 'English'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.patientBar}>
          <Text style={styles.patientBarLabel}>{tr.donatingTo}:</Text>
          <Text style={styles.patientBarName}>{recipientName}</Text>
        </View>

        {renderStepIndicator()}

        {/* STEP 1 */}
        {currentStep === 1 && (
          <View style={styles.stepContent}>
            <Text style={styles.sectionHeading}>{tr.selectAmount}</Text>
            <View style={styles.amountsGrid}>
              {PRESET_AMOUNTS.map((amt) => (
                <TouchableOpacity
                  key={amt}
                  style={[
                    styles.amountChip,
                    selectedAmount === amt && !customAmount && styles.amountChipActive,
                  ]}
                  onPress={() => handleAmountSelect(amt)}
                >
                  <Text
                    style={[
                      styles.amountChipText,
                      selectedAmount === amt && !customAmount && styles.amountChipTextActive,
                    ]}
                  >
                    PKR {amt.toLocaleString()}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.orText}>{tr.orEnter}</Text>
            <TextInput
              style={styles.customInput}
              placeholder={tr.customPlaceholder}
              keyboardType="numeric"
              value={customAmount}
              onChangeText={(v) => {
                setCustomAmount(v.replace(/[^0-9]/g, ''));
                setSelectedAmount(null);
              }}
              placeholderTextColor="#9ca3af"
            />

            <TouchableOpacity style={styles.primaryBtn} onPress={handleNextFromAmount}>
              <Text style={styles.primaryBtnText}>{tr.next}</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        )}

        {/* STEP 2 */}
        {currentStep === 2 && (
          <View style={styles.stepContent}>
            <Text style={styles.sectionHeading}>{tr.paymentMethod}</Text>

            <View style={styles.jazzCard}>
              <View style={styles.jazzHeader}>
                <View style={styles.jazzLogo}>
                  <Text style={styles.jazzLogoText}>JC</Text>
                </View>
                <Text style={styles.jazzTitle}>JazzCash</Text>
              </View>

              <Text style={styles.jazzInfo}>{tr.jazzcashInfo}</Text>

              <View style={styles.jazzRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.jazzLabel}>{tr.accountName}</Text>
                  <Text style={styles.jazzValue}>{JAZZCASH_ACCOUNT.name}</Text>
                </View>
              </View>

              <View style={styles.jazzRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.jazzLabel}>{tr.accountNumber}</Text>
                  <Text style={styles.jazzValueBig}>{JAZZCASH_ACCOUNT.number}</Text>
                </View>
                <TouchableOpacity
                  style={styles.copyBtn}
                  onPress={() => handleCopy(JAZZCASH_ACCOUNT.number)}
                >
                  <Ionicons name="copy-outline" size={16} color="#fff" />
                  <Text style={styles.copyBtnText}>{tr.copy}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.amountBox}>
                <Text style={styles.amountBoxLabel}>{tr.amountToPay}</Text>
                <Text style={styles.amountBoxValue}>
                  PKR {getFinalAmount()?.toLocaleString()}
                </Text>
              </View>
            </View>

            <View style={styles.instructionsBox}>
              <Text style={styles.instructionsTitle}>📋 {tr.instructions}</Text>
              <Text style={styles.instructionLine}>{tr.ins1}</Text>
              <Text style={styles.instructionLine}>{tr.ins2}</Text>
              <Text style={styles.instructionLine}>{tr.ins3}</Text>
              <Text style={styles.instructionLine}>{tr.ins4}</Text>
              <Text style={styles.instructionLine}>{tr.ins5}</Text>
            </View>

            <TouchableOpacity style={styles.primaryBtn} onPress={() => setCurrentStep(3)}>
              <Text style={styles.primaryBtnText}>{tr.iHavePaid}</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        )}

        {/* STEP 3 */}
        {currentStep === 3 && (
          <View style={styles.stepContent}>
            <Text style={styles.sectionHeading}>{tr.submitProof}</Text>

            <Text style={styles.inputLabel}>{tr.transactionId}</Text>
            <TextInput
              style={styles.customInput}
              placeholder={tr.tidPlaceholder}
              value={transactionId}
              onChangeText={setTransactionId}
              placeholderTextColor="#9ca3af"
              autoCapitalize="characters"
            />

            <Text style={styles.inputLabel}>{tr.uploadScreenshot}</Text>
            <TouchableOpacity style={styles.uploadBox} onPress={pickImage}>
              {screenshot ? (
                <>
                  <Image source={{ uri: screenshot.uri }} style={styles.uploadedImg} />
                  <Text style={styles.changeImgText}>{tr.changeImage}</Text>
                </>
              ) : (
                <>
                  <Ionicons name="cloud-upload-outline" size={42} color="#0d9488" />
                  <Text style={styles.uploadText}>{tr.tapToUpload}</Text>
                </>
              )}
            </TouchableOpacity>

            <View style={styles.summaryBox}>
              <Text style={styles.summaryLine}>
                {tr.amountToPay}:{' '}
                <Text style={styles.summaryValue}>
                  PKR {getFinalAmount()?.toLocaleString()}
                </Text>
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.primaryBtn, submitting && { opacity: 0.6 }]}
              onPress={handleSubmit}
              disabled={submitting}
            >
              <Text style={styles.primaryBtnText}>{submitting ? '...' : tr.submit}</Text>
              {!submitting && <Ionicons name="checkmark-circle" size={20} color="#fff" />}
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: {
    backgroundColor: '#0d9488',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 14,
  },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  langToggle: {
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  langToggleText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  scrollContent: { flex: 1 },
  patientBar: {
    flexDirection: 'row', gap: 8,
    backgroundColor: '#f0fdfa',
    paddingHorizontal: 16, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: '#ccfbf1',
  },
  patientBarLabel: { color: '#6b7280', fontSize: 13 },
  patientBarName: { color: '#0d9488', fontSize: 13, fontWeight: '700' },
  stepsContainer: {
    flexDirection: 'row', alignItems: 'flex-start',
    paddingHorizontal: 24, paddingVertical: 20,
    borderBottomWidth: 1, borderBottomColor: '#e5e7eb',
  },
  stepItem: { alignItems: 'center', width: 80 },
  stepCircle: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#d1d5db',
    justifyContent: 'center', alignItems: 'center',
    marginBottom: 6,
  },
  stepCircleActive: { backgroundColor: '#0d9488' },
  stepNumber: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  stepLabel: { fontSize: 11, color: '#9ca3af', fontWeight: '500', textAlign: 'center' },
  stepLabelActive: { color: '#0d9488', fontWeight: '700' },
  stepLine: { flex: 1, height: 2, backgroundColor: '#d1d5db', marginTop: 17 },
  stepLineActive: { backgroundColor: '#0d9488' },
  stepContent: { padding: 16 },
  sectionHeading: { fontSize: 18, fontWeight: 'bold', color: '#1a1a2e', marginBottom: 14 },
  amountsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  amountChip: {
    width: '47%',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  amountChipActive: { backgroundColor: '#0d9488', borderColor: '#0d9488' },
  amountChipText: { fontSize: 15, fontWeight: '700', color: '#1a1a2e' },
  amountChipTextActive: { color: '#fff' },
  orText: { color: '#6b7280', fontSize: 13, marginVertical: 10, textAlign: 'center' },
  customInput: {
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#1a1a2e',
    backgroundColor: '#fff',
    marginBottom: 14,
  },
  inputLabel: { fontSize: 14, fontWeight: '600', color: '#1a1a2e', marginBottom: 6, marginTop: 4 },
  primaryBtn: {
    backgroundColor: '#0d9488',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 24,
    marginTop: 16,
  },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  jazzCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: '#0d9488',
    marginBottom: 16,
  },
  jazzHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  jazzLogo: {
    width: 40, height: 40, borderRadius: 8,
    backgroundColor: '#dc2626',
    justifyContent: 'center', alignItems: 'center',
  },
  jazzLogoText: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  jazzTitle: { fontSize: 18, fontWeight: 'bold', color: '#1a1a2e' },
  jazzInfo: { fontSize: 13, color: '#6b7280', marginBottom: 14, lineHeight: 19 },
  jazzRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  jazzLabel: { fontSize: 12, color: '#6b7280', marginBottom: 2 },
  jazzValue: { fontSize: 15, fontWeight: '600', color: '#1a1a2e' },
  jazzValueBig: { fontSize: 18, fontWeight: 'bold', color: '#0d9488', letterSpacing: 1 },
  copyBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: '#0d9488',
    paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 8,
  },
  copyBtnText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  amountBox: {
    backgroundColor: '#f0fdfa',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 6,
  },
  amountBoxLabel: { fontSize: 12, color: '#6b7280', marginBottom: 4 },
  amountBoxValue: { fontSize: 24, fontWeight: 'bold', color: '#0d9488' },
  instructionsBox: {
    backgroundColor: '#fffbeb',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fde68a',
    marginBottom: 8,
  },
  instructionsTitle: { fontSize: 14, fontWeight: 'bold', color: '#92400e', marginBottom: 8 },
  instructionLine: { fontSize: 13, color: '#78350f', marginBottom: 4, lineHeight: 19 },
  uploadBox: {
    borderWidth: 2,
    borderColor: '#0d9488',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    backgroundColor: '#f0fdfa',
    marginBottom: 14,
  },
  uploadText: { color: '#0d9488', fontSize: 14, fontWeight: '600', marginTop: 8 },
  uploadedImg: { width: '100%', height: 200, borderRadius: 8, marginBottom: 8 },
  changeImgText: { color: '#0d9488', fontSize: 14, fontWeight: '600' },
  summaryBox: { backgroundColor: '#f0fdfa', padding: 14, borderRadius: 12, marginTop: 8 },
  summaryLine: { fontSize: 14, color: '#1a1a2e' },
  summaryValue: { fontWeight: 'bold', color: '#0d9488' },
});

export default DonationDetailsScreen;