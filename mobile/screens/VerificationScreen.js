import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
  Modal,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

const { width, height } = Dimensions.get('window');
const CODE_LENGTH = 6;

const VerificationScreen = () => {
  const { user, verifyEmail, resendCode, updateEmail, logout, clearError } = useAuth();

  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(0);

  const [showEmailModal, setShowEmailModal] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [isUpdatingEmail, setIsUpdatingEmail] = useState(false);

  const inputRefs = useRef([]);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const iconScale = useRef(new Animated.Value(0)).current;
  const iconRotate = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const boxScaleAnims = useRef(code.map(() => new Animated.Value(1))).current;
  const glowAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 60,
        friction: 10,
        useNativeDriver: true,
      }),
      Animated.spring(iconScale, {
        toValue: 1,
        tension: 100,
        friction: 6,
        delay: 200,
        useNativeDriver: true,
      }),
    ]).start();

    const rotateLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(iconRotate, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(iconRotate, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    );
    rotateLoop.start();

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    pulseLoop.start();

    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 0.6,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(glowAnim, {
          toValue: 0.3,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    );
    glowLoop.start();

    return () => {
      rotateLoop.stop();
      pulseLoop.stop();
      glowLoop.stop();
    };
  }, []);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [countdown]);

  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };

  const bounceBox = (index) => {
    Animated.sequence([
      Animated.timing(boxScaleAnims[index], {
        toValue: 1.2,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(boxScaleAnims[index], {
        toValue: 1,
        tension: 300,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handleCodeChange = (text, index) => {
    const cleanText = text.replace(/[^0-9]/g, '');

    if (text.length >= 6 && /^\d{6}/.test(text)) {
      const digits = text.slice(0, 6).split('');
      setCode(digits);
      digits.forEach((_, i) => bounceBox(i));
      inputRefs.current[5]?.blur();
      return;
    }

    if (cleanText.length > 1) {
      const newCode = [...code];
      const chars = cleanText.split('');
      let nextIndex = index;
      chars.forEach((char, i) => {
        const targetIndex = index + i;
        if (targetIndex < CODE_LENGTH) {
          newCode[targetIndex] = char;
          bounceBox(targetIndex);
          nextIndex = targetIndex + 1;
        }
      });
      setCode(newCode);
      if (nextIndex < CODE_LENGTH) {
        setFocusedIndex(nextIndex);
        setTimeout(() => inputRefs.current[nextIndex]?.focus(), 50);
      }
      return;
    }

    const newCode = [...code];
    newCode[index] = cleanText;
    setCode(newCode);

    if (cleanText) {
      bounceBox(index);
      if (index < CODE_LENGTH - 1) {
        const nextIndex = index + 1;
        setFocusedIndex(nextIndex);
        setTimeout(() => {
          inputRefs.current[nextIndex]?.focus();
        }, 10);
      }
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace') {
      if (!code[index] && index > 0) {
        const newCode = [...code];
        newCode[index - 1] = '';
        setCode(newCode);
        setFocusedIndex(index - 1);
        setTimeout(() => {
          inputRefs.current[index - 1]?.focus();
        }, 10);
      } else if (code[index]) {
        const newCode = [...code];
        newCode[index] = '';
        setCode(newCode);
      }
    }
  };

  const handleBoxPress = (index) => {
    setFocusedIndex(index);
    setTimeout(() => {
      inputRefs.current[index]?.focus();
    }, 10);
  };

  const handleVerify = async () => {
    const fullCode = code.join('');

    if (fullCode.length !== 6) {
      triggerShake();
      Alert.alert('Incomplete Code', 'Please enter all 6 digits of the verification code.');
      return;
    }

    setIsSubmitting(true);
    clearError();

    const result = await verifyEmail(fullCode);

    if (!result.success) {
      triggerShake();
      Alert.alert('Verification Failed', result.error);
      setCode(['', '', '', '', '', '']);
      setFocusedIndex(0);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    }

    setIsSubmitting(false);
  };

  const handleResend = async () => {
    if (!canResend) return;

    setIsResending(true);

    const result = await resendCode();

    if (result.success) {
      Alert.alert('Code Sent! ✉️', 'A fresh verification code is on its way to your inbox.');
      setCountdown(60);
      setCanResend(false);
      setCode(['', '', '', '', '', '']);
      setFocusedIndex(0);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    } else {
      Alert.alert('Error', result.error);
    }

    setIsResending(false);
  };

  const handleUpdateEmail = async () => {
    if (!newEmail.trim()) {
      Alert.alert('Error', 'Please enter a new email');
      return;
    }

    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(newEmail.trim())) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    setIsUpdatingEmail(true);

    const result = await updateEmail(newEmail.trim().toLowerCase());

    if (result.success) {
      Alert.alert('Email Updated! ✅', 'A new verification code has been sent to your new email.');
      setShowEmailModal(false);
      setNewEmail('');
      setCountdown(60);
      setCanResend(false);
      setCode(['', '', '', '', '', '']);
      setFocusedIndex(0);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    } else {
      Alert.alert('Error', result.error);
    }

    setIsUpdatingEmail(false);
  };

  const getMaskedEmail = (email) => {
    if (!email) return '';
    const [username, domain] = email.split('@');
    if (username.length <= 3) return email;
    return `${username.slice(0, 3)}${'•'.repeat(username.length - 3)}@${domain}`;
  };

  const iconSpin = iconRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '10deg'],
  });

  const filledCount = code.filter((d) => d !== '').length;
  const progress = filledCount / 6;
  const BOX_SIZE = Math.min((width - 48 - 48 - 50) / 6, 52);

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#ECFDF5" />
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Background gradient */}
        <LinearGradient
          colors={['#ECFDF5', '#F0FDF9', '#F5FFFC', '#ECFDF5']}
          style={StyleSheet.absoluteFill}
        />

        {/* Background decorations */}
        <Animated.View style={[styles.bgCircle1, { opacity: glowAnim }]} />
        <Animated.View style={[styles.bgCircle2, { opacity: glowAnim }]} />
        <View style={styles.bgCircle3} />

        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top bar */}
          <Animated.View style={[styles.topBar, { opacity: fadeAnim }]}>
            <TouchableOpacity style={styles.backButton} onPress={logout}>
              <Ionicons name="log-out-outline" size={20} color="#059669" />
              <Text style={styles.backButtonText}>Sign Out</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Header */}
          <Animated.View
            style={[
              styles.headerContainer,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <Animated.View
              style={[
                styles.iconWrapper,
                {
                  transform: [{ scale: iconScale }, { rotate: iconSpin }],
                },
              ]}
            >
              <LinearGradient
                colors={['#10B981', '#34D399', '#6EE7B7']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.iconGradient}
              >
                <MaterialCommunityIcons name="email-check-outline" size={38} color="#fff" />
              </LinearGradient>
              <View style={styles.iconRing1} />
              <View style={styles.iconRing2} />
            </Animated.View>

            <Text style={styles.title}>Verify Your Email</Text>
            <Text style={styles.subtitle}>
              We've sent a 6-digit verification code to
            </Text>

            <View style={styles.emailBadge}>
              <View style={styles.emailIconCircle}>
                <Ionicons name="mail" size={14} color="#10B981" />
              </View>
              <Text style={styles.emailText}>{getMaskedEmail(user?.email)}</Text>
            </View>
          </Animated.View>

          {/* Code Card */}
          <Animated.View
            style={[
              styles.codeCard,
              {
                opacity: fadeAnim,
                transform: [{ translateX: shakeAnim }],
              },
            ]}
          >
            {/* Card header accent */}
            <LinearGradient
              colors={['#10B981', '#34D399', '#6EE7B7']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.cardAccent}
            />

            {/* Progress bar */}
            <View style={styles.progressBarContainer}>
              <View style={styles.progressBarBg}>
                <View style={[styles.progressBarFill, { width: `${progress * 100}%` }]}>
                  <LinearGradient
                    colors={['#10B981', '#34D399']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={StyleSheet.absoluteFill}
                  />
                </View>
              </View>
              <Text style={styles.progressText}>{filledCount}/6</Text>
            </View>

            {/* Code Inputs */}
            <View style={styles.codeInputRow}>
              {code.map((digit, index) => (
                <TouchableOpacity
                  key={index}
                  activeOpacity={0.8}
                  onPress={() => handleBoxPress(index)}
                >
                  <Animated.View
                    style={[
                      styles.codeInputWrapper,
                      {
                        width: BOX_SIZE,
                        height: BOX_SIZE + 8,
                        transform: [{ scale: boxScaleAnims[index] }],
                      },
                      digit ? styles.codeInputFilled : null,
                      focusedIndex === index && !digit ? styles.codeInputFocused : null,
                      isSubmitting ? styles.codeInputDisabled : null,
                    ]}
                  >
                    <TextInput
                      ref={(ref) => (inputRefs.current[index] = ref)}
                      style={[
                        styles.codeInput,
                        digit ? styles.codeInputTextFilled : null,
                      ]}
                      value={digit}
                      onChangeText={(text) => handleCodeChange(text, index)}
                      onKeyPress={(e) => handleKeyPress(e, index)}
                      onFocus={() => setFocusedIndex(index)}
                      keyboardType="number-pad"
                      maxLength={6}
                      editable={!isSubmitting}
                      selectTextOnFocus
                      caretHidden={true}
                    />
                  </Animated.View>
                  <View
                    style={[
                      styles.dotIndicator,
                      digit ? styles.dotFilled : null,
                    ]}
                  />
                </TouchableOpacity>
              ))}
            </View>

            {/* Timer */}
            <View style={styles.timerSection}>
              {!canResend ? (
                <View style={styles.timerRow}>
                  <Animated.View
                    style={[
                      styles.timerIconContainer,
                      { transform: [{ scale: pulseAnim }] },
                    ]}
                  >
                    <Ionicons name="time-outline" size={16} color="#10B981" />
                  </Animated.View>
                  <Text style={styles.timerText}>
                    Resend in{' '}
                    <Text style={styles.timerCount}>{countdown}s</Text>
                  </Text>
                </View>
              ) : (
                <View style={styles.timerRow}>
                  <View style={styles.timerReadyIcon}>
                    <Ionicons name="checkmark-circle" size={16} color="#10B981" />
                  </View>
                  <Text style={[styles.timerText, { color: '#10B981', fontWeight: '600' }]}>
                    Ready to resend!
                  </Text>
                </View>
              )}
            </View>
          </Animated.View>

          {/* Action Buttons */}
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
          >
            {/* Verify Button */}
            <TouchableOpacity
              onPress={handleVerify}
              disabled={isSubmitting}
              activeOpacity={0.85}
              style={styles.verifyButtonOuter}
            >
              <LinearGradient
                colors={
                  isSubmitting
                    ? ['#86EFAC', '#A7F3D0']
                    : ['#059669', '#10B981', '#34D399']
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.verifyButton}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <View style={styles.verifyButtonContent}>
                    <Ionicons name="shield-checkmark" size={22} color="#fff" />
                    <Text style={styles.verifyButtonText}>Verify Email</Text>
                    <Ionicons name="arrow-forward" size={20} color="rgba(255,255,255,0.7)" />
                  </View>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Resend Button */}
            <TouchableOpacity
              style={[
                styles.secondaryButton,
                (!canResend || isResending) && styles.secondaryButtonDisabled,
              ]}
              onPress={handleResend}
              disabled={!canResend || isResending}
              activeOpacity={0.7}
            >
              {isResending ? (
                <ActivityIndicator color="#10B981" size="small" />
              ) : (
                <View style={styles.secondaryButtonContent}>
                  <Ionicons
                    name="refresh-outline"
                    size={20}
                    color={canResend ? '#10B981' : '#B0B0B0'}
                  />
                  <Text
                    style={[
                      styles.secondaryButtonText,
                      !canResend && styles.secondaryButtonTextDisabled,
                    ]}
                  >
                    Resend Code
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Change Email Button */}
            <TouchableOpacity
              style={styles.tertiaryButton}
              onPress={() => {
                setNewEmail('');
                setShowEmailModal(true);
              }}
              activeOpacity={0.7}
            >
              <Feather name="edit-3" size={18} color="#D97706" />
              <Text style={styles.tertiaryButtonText}>Change Email Address</Text>
              <Ionicons name="chevron-forward" size={16} color="#D97706" />
            </TouchableOpacity>
          </Animated.View>

          {/* Help Card */}
          <Animated.View style={[styles.helpCard, { opacity: fadeAnim }]}>
            <View style={styles.helpHeader}>
              <LinearGradient
                colors={['#FEF3C7', '#FDE68A']}
                style={styles.helpIconContainer}
              >
                <Ionicons name="help-circle" size={18} color="#D97706" />
              </LinearGradient>
              <Text style={styles.helpTitle}>Didn't receive the code?</Text>
            </View>
            <View style={styles.helpDivider} />
            {[
              { icon: 'folder-outline', text: 'Check your spam or junk folder' },
              { icon: 'at-outline', text: 'Make sure the email address is correct' },
              { icon: 'hourglass-outline', text: 'Wait a few minutes and try resending' },
            ].map((item, index) => (
              <View key={index} style={styles.helpItem}>
                <View style={styles.helpBullet}>
                  <Ionicons name={item.icon} size={14} color="#10B981" />
                </View>
                <Text style={styles.helpText}>{item.text}</Text>
              </View>
            ))}
          </Animated.View>

          <View style={{ height: 40 }} />
        </ScrollView>

        {/* ==================== CHANGE EMAIL MODAL ==================== */}
        <Modal
          visible={showEmailModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowEmailModal(false)}
        >
          <View style={styles.modalOverlay}>
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={() => !isUpdatingEmail && setShowEmailModal(false)}
            />
            <View style={styles.modalContainer}>
              {/* Modal top accent */}
              <LinearGradient
                colors={['#10B981', '#34D399', '#6EE7B7']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.modalAccent}
              />

              {/* Modal Header */}
              <View style={styles.modalHeader}>
                <LinearGradient
                  colors={['#10B981', '#34D399']}
                  style={styles.modalIconContainer}
                >
                  <Feather name="edit-3" size={24} color="#fff" />
                </LinearGradient>
                <Text style={styles.modalTitle}>Update Email</Text>
                <Text style={styles.modalSubtitle}>
                  Enter your correct email. We'll send a new verification code.
                </Text>
              </View>

              {/* Current Email */}
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>CURRENT EMAIL</Text>
                <View style={styles.modalCurrentEmail}>
                  <View style={styles.modalEmailIcon}>
                    <Ionicons name="mail-outline" size={16} color="#9CA3AF" />
                  </View>
                  <Text style={styles.modalCurrentEmailText}>{user?.email}</Text>
                </View>
              </View>

              {/* New Email Input */}
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>NEW EMAIL</Text>
                <View style={styles.modalInputWrapper}>
                  <View style={styles.modalInputIcon}>
                    <Ionicons name="mail" size={16} color="#10B981" />
                  </View>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="yournewemail@example.com"
                    placeholderTextColor="#C4C4C4"
                    value={newEmail}
                    onChangeText={setNewEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    editable={!isUpdatingEmail}
                  />
                  {newEmail.length > 0 && (
                    <TouchableOpacity onPress={() => setNewEmail('')}>
                      <Ionicons name="close-circle" size={20} color="#D1D5DB" />
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              {/* Modal Buttons */}
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={styles.modalCancelButton}
                  onPress={() => setShowEmailModal(false)}
                  disabled={isUpdatingEmail}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleUpdateEmail}
                  disabled={isUpdatingEmail}
                  activeOpacity={0.85}
                  style={{ flex: 2 }}
                >
                  <LinearGradient
                    colors={
                      isUpdatingEmail
                        ? ['#86EFAC', '#A7F3D0']
                        : ['#059669', '#10B981']
                    }
                    style={styles.modalUpdateButton}
                  >
                    {isUpdatingEmail ? (
                      <ActivityIndicator color="#fff" size="small" />
                    ) : (
                      <View style={styles.modalUpdateContent}>
                        <Ionicons name="send" size={16} color="#fff" />
                        <Text style={styles.modalUpdateText}>Update & Send</Text>
                      </View>
                    )}
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ECFDF5',
  },

  // Background decorations
  bgCircle1: {
    position: 'absolute',
    top: -80,
    right: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
  },
  bgCircle2: {
    position: 'absolute',
    top: height * 0.35,
    left: -100,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
  },
  bgCircle3: {
    position: 'absolute',
    bottom: -50,
    right: -30,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(52, 211, 153, 0.08)',
  },

  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
  },

  // Top bar
  topBar: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: 20,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 12,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.15)',
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#059669',
  },

  // Header
  headerContainer: {
    alignItems: 'center',
    marginBottom: 28,
  },
  iconWrapper: {
    width: 92,
    height: 92,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  iconGradient: {
    width: 76,
    height: 76,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 12,
  },
  iconRing1: {
    position: 'absolute',
    width: 96,
    height: 96,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  iconRing2: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 36,
    borderWidth: 1.5,
    borderColor: 'rgba(16, 185, 129, 0.1)',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#064E3B',
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 22,
  },
  emailBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 22,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.15)',
  },
  emailIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emailText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#059669',
    letterSpacing: 0.3,
  },

  // Code Card
  codeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    paddingTop: 28,
    marginBottom: 24,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 24,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.08)',
    overflow: 'hidden',
  },
  cardAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },

  // Progress bar
  progressBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
  },
  progressBarBg: {
    flex: 1,
    height: 4,
    backgroundColor: '#ECFDF5',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressText: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '700',
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    overflow: 'hidden',
  },

  // Code Inputs
  codeInputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  codeInputWrapper: {
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    overflow: 'hidden',
  },
  codeInputFilled: {
    borderColor: '#10B981',
    backgroundColor: '#ECFDF5',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  codeInputFocused: {
    borderColor: '#6EE7B7',
    backgroundColor: '#F0FDF9',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 2,
  },
  codeInputDisabled: {
    opacity: 0.5,
  },
  codeInput: {
    width: '100%',
    height: '100%',
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '800',
    color: '#374151',
    padding: 0,
  },
  codeInputTextFilled: {
    color: '#059669',
  },
  dotIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E5E7EB',
    alignSelf: 'center',
    marginTop: 8,
  },
  dotFilled: {
    backgroundColor: '#10B981',
  },

  // Timer
  timerSection: {
    alignItems: 'center',
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timerIconContainer: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.15)',
  },
  timerReadyIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  timerCount: {
    fontWeight: '800',
    color: '#059669',
    fontSize: 15,
  },

  // Verify Button
  verifyButtonOuter: {
    marginBottom: 12,
    borderRadius: 16,
    shadowColor: '#059669',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  verifyButton: {
    height: 58,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  verifyButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // Secondary Button
  secondaryButton: {
    height: 52,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  secondaryButtonDisabled: {
    borderColor: '#E5E7EB',
    backgroundColor: '#FAFAFA',
  },
  secondaryButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  secondaryButtonText: {
    color: '#10B981',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButtonTextDisabled: {
    color: '#B0B0B0',
  },

  // Tertiary Button
  tertiaryButton: {
    flexDirection: 'row',
    height: 52,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    backgroundColor: 'rgba(245, 158, 11, 0.06)',
    borderWidth: 1.5,
    borderColor: 'rgba(245, 158, 11, 0.2)',
    gap: 8,
  },
  tertiaryButtonText: {
    color: '#D97706',
    fontSize: 15,
    fontWeight: '600',
  },

  // Help Card
  helpCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  helpHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  helpIconContainer: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  helpTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1F2937',
  },
  helpDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
    marginBottom: 14,
  },
  helpItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  helpBullet: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.1)',
  },
  helpText: {
    fontSize: 13,
    color: '#6B7280',
    flex: 1,
    lineHeight: 18,
  },

  // ==================== MODAL STYLES ====================
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    padding: 28,
    paddingTop: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.15,
    shadowRadius: 32,
    elevation: 20,
    overflow: 'hidden',
  },
  modalAccent: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  modalIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#064E3B',
    marginBottom: 6,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
  modalSection: {
    marginBottom: 18,
  },
  modalLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#9CA3AF',
    marginBottom: 8,
    letterSpacing: 1,
  },
  modalCurrentEmail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  modalEmailIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCurrentEmailText: {
    fontSize: 14,
    color: '#9CA3AF',
    flex: 1,
  },
  modalInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 2,
    borderColor: '#D1FAE5',
    borderRadius: 14,
    paddingHorizontal: 12,
    backgroundColor: '#F0FDF9',
  },
  modalInputIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalInput: {
    flex: 1,
    height: 52,
    fontSize: 15,
    color: '#1F2937',
    fontWeight: '500',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  modalCancelButton: {
    flex: 1,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  modalCancelText: {
    color: '#6B7280',
    fontSize: 15,
    fontWeight: '600',
  },
  modalUpdateButton: {
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 14,
  },
  modalUpdateContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalUpdateText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
});

export default VerificationScreen;