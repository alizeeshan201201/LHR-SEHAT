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
  Animated,
  Dimensions,
  StatusBar,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/AuthContext';

const { width, height } = Dimensions.get('window');

// ── Translations ──
const translations = {
  en: {
    appName: 'LHR Sehat',
    createAccount: 'Create Account',
    subtitle: "Join Lahore's Health Ecosystem",
    fullName: 'Full Name',
    email: 'Email',
    password: 'Password (min 6 characters)',
    confirmPassword: 'Confirm Password',
    passwordsNoMatch: 'Passwords do not match',
    createAccountBtn: 'Create Account',
    termsPart1: 'By signing up, you agree to our ',
    termsService: 'Terms of Service',
    termsPart2: ' and ',
    privacyPolicy: 'Privacy Policy',
    alreadyHave: 'Already have an account? ',
    logIn: 'Log In',

    // Password strength
    weak: 'Weak',
    fair: 'Fair',
    good: 'Good',
    strong: 'Strong',

    // Alerts
    error: 'Error',
    errName: 'Please enter your name',
    errEmail: 'Please enter your email',
    errPassword: 'Please enter a password',
    errPasswordLength: 'Password must be at least 6 characters',
    errPasswordMatch: 'Passwords do not match',
    signupFailed: 'Sign Up Failed',
  },
  ur: {
    appName: 'لاہور صحت',
    createAccount: 'اکاؤنٹ بنائیں',
    subtitle: 'لاہور کے صحت کے نظام میں شامل ہوں',
    fullName: 'پورا نام',
    email: 'ای میل',
    password: 'پاس ورڈ (کم از کم 6 حروف)',
    confirmPassword: 'پاس ورڈ کی تصدیق',
    passwordsNoMatch: 'پاس ورڈ مماثل نہیں ہیں',
    createAccountBtn: 'اکاؤنٹ بنائیں',
    termsPart1: 'سائن اپ کرکے، آپ ہماری ',
    termsService: 'سروس کی شرائط',
    termsPart2: ' اور ',
    privacyPolicy: 'پرائیویسی پالیسی',
    alreadyHave: 'پہلے سے اکاؤنٹ ہے؟ ',
    logIn: 'لاگ ان',

    // Password strength
    weak: 'کمزور',
    fair: 'درمیانی',
    good: 'اچھا',
    strong: 'مضبوط',

    // Alerts
    error: 'خرابی',
    errName: 'اپنا نام درج کریں',
    errEmail: 'اپنا ای میل درج کریں',
    errPassword: 'پاس ورڈ درج کریں',
    errPasswordLength: 'پاس ورڈ کم از کم 6 حروف کا ہونا چاہیے',
    errPasswordMatch: 'پاس ورڈ مماثل نہیں ہیں',
    signupFailed: 'سائن اپ ناکام',
  },
};

const SignUpScreen = ({ navigation }) => {
  // ── Language ──
  const [language, setLanguage] = useState('en');
  const t = translations[language];
  const toggleLanguage = () => setLanguage((p) => (p === 'en' ? 'ur' : 'en'));

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [nameFocused, setNameFocused] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [confirmFocused, setConfirmFocused] = useState(false);
  const { signUp, clearError } = useAuth();

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const logoScale = useRef(new Animated.Value(0.5)).current;
  const circleAnim1 = useRef(new Animated.Value(0)).current;
  const circleAnim2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(logoScale, {
      toValue: 1,
      friction: 4,
      tension: 40,
      useNativeDriver: true,
    }).start();

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(circleAnim1, {
          toValue: 1,
          duration: 4000,
          useNativeDriver: true,
        }),
        Animated.timing(circleAnim1, {
          toValue: 0,
          duration: 4000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(circleAnim2, {
          toValue: 1,
          duration: 3000,
          useNativeDriver: true,
        }),
        Animated.timing(circleAnim2, {
          toValue: 0,
          duration: 3000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const handleSignUp = async () => {
    if (!name.trim()) {
      Alert.alert(t.error, t.errName);
      return;
    }
    if (!email.trim()) {
      Alert.alert(t.error, t.errEmail);
      return;
    }
    if (!password) {
      Alert.alert(t.error, t.errPassword);
      return;
    }
    if (password.length < 6) {
      Alert.alert(t.error, t.errPasswordLength);
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert(t.error, t.errPasswordMatch);
      return;
    }

    setIsSubmitting(true);
    clearError();

    // ⭐ Always user role (doctor removed)
    const result = await signUp(name.trim(), email.trim().toLowerCase(), password, 'user');

    if (!result.success) {
      Alert.alert(t.signupFailed, result.error);
    }

    setIsSubmitting(false);
  };

  const circle1TranslateY = circleAnim1.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20],
  });

  const circle2TranslateX = circleAnim2.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 15],
  });

  // Password strength indicator
  const getPasswordStrength = () => {
    if (!password) return { level: 0, text: '', color: '' };
    if (password.length < 6) return { level: 1, text: t.weak, color: '#ef4444' };
    if (password.length < 8) return { level: 2, text: t.fair, color: '#f59e0b' };
    if (password.length < 10) return { level: 3, text: t.good, color: '#10b981' };
    return { level: 4, text: t.strong, color: '#059669' };
  };

  const passwordStrength = getPasswordStrength();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d9488" />

      {/* Background Gradient */}
      <LinearGradient
        colors={['#0d9488', '#10b981', '#34d399', '#6ee7b7']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      />

      {/* Decorative Floating Circles */}
      <Animated.View
        style={[
          styles.decorCircle1,
          { transform: [{ translateY: circle1TranslateY }] },
        ]}
      />
      <Animated.View
        style={[
          styles.decorCircle2,
          { transform: [{ translateX: circle2TranslateX }] },
        ]}
      />
      <View style={styles.decorCircle3} />
      <View style={styles.decorCircle4} />

      {/* ⭐ Language Toggle Button (floating top-right) */}
      <TouchableOpacity
        style={styles.langButton}
        onPress={toggleLanguage}
        activeOpacity={0.7}
      >
        <Ionicons name="language" size={14} color="#fff" />
        <Text style={styles.langButtonText}>
          {language === 'en' ? 'اردو' : 'EN'}
        </Text>
      </TouchableOpacity>

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ===== LOGO ===== */}
          <Animated.View
            style={[
              styles.logoSection,
              { transform: [{ scale: logoScale }] },
            ]}
          >
            <View style={styles.logoContainer}>
              <Image
                source={require('../assets/Logo.png')}
                style={styles.logoImage}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.appName}>{t.appName}</Text>
          </Animated.View>

          {/* ===== WELCOME TEXT ===== */}
          <Animated.View
            style={[
              styles.welcomeSection,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <Text style={styles.welcomeTitle}>{t.createAccount}</Text>
            <Text style={styles.welcomeSubtitle}>{t.subtitle}</Text>
          </Animated.View>

          {/* ===== GLASS FORM CARD ===== */}
          <Animated.View
            style={[
              styles.formCard,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            {/* ⭐ Role section REMOVED — only user signup now */}

            {/* Name Input */}
            <View style={styles.inputContainer}>
              <View
                style={[
                  styles.inputWrapper,
                  nameFocused && styles.inputWrapperFocused,
                ]}
              >
                <Ionicons
                  name="person-outline"
                  size={20}
                  color={nameFocused ? '#fff' : 'rgba(255,255,255,0.6)'}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder={t.fullName}
                  placeholderTextColor="rgba(255,255,255,0.5)"
                  value={name}
                  onChangeText={setName}
                  autoCapitalize="words"
                  editable={!isSubmitting}
                  onFocus={() => setNameFocused(true)}
                  onBlur={() => setNameFocused(false)}
                />
                {name.length > 0 && (
                  <TouchableOpacity onPress={() => setName('')}>
                    <Ionicons name="close-circle" size={18} color="rgba(255,255,255,0.5)" />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Email Input */}
            <View style={styles.inputContainer}>
              <View
                style={[
                  styles.inputWrapper,
                  emailFocused && styles.inputWrapperFocused,
                ]}
              >
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color={emailFocused ? '#fff' : 'rgba(255,255,255,0.6)'}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder={t.email}
                  placeholderTextColor="rgba(255,255,255,0.5)"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isSubmitting}
                  onFocus={() => setEmailFocused(true)}
                  onBlur={() => setEmailFocused(false)}
                />
                {email.length > 0 && (
                  <TouchableOpacity onPress={() => setEmail('')}>
                    <Ionicons name="close-circle" size={18} color="rgba(255,255,255,0.5)" />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <View
                style={[
                  styles.inputWrapper,
                  passwordFocused && styles.inputWrapperFocused,
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color={passwordFocused ? '#fff' : 'rgba(255,255,255,0.6)'}
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder={t.password}
                  placeholderTextColor="rgba(255,255,255,0.5)"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  editable={!isSubmitting}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeButton}
                >
                  <Ionicons
                    name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                    size={20}
                    color="rgba(255,255,255,0.6)"
                  />
                </TouchableOpacity>
              </View>

              {/* Password Strength Bar */}
              {password.length > 0 && (
                <View style={styles.strengthSection}>
                  <View style={styles.strengthBarContainer}>
                    {[1, 2, 3, 4].map((level) => (
                      <View
                        key={level}
                        style={[
                          styles.strengthBar,
                          {
                            backgroundColor:
                              level <= passwordStrength.level
                                ? passwordStrength.color
                                : 'rgba(255,255,255,0.2)',
                          },
                        ]}
                      />
                    ))}
                  </View>
                  <Text style={[styles.strengthText, { color: passwordStrength.color }]}>
                    {passwordStrength.text}
                  </Text>
                </View>
              )}
            </View>

            {/* Confirm Password Input */}
            <View style={styles.inputContainer}>
              <View
                style={[
                  styles.inputWrapper,
                  confirmFocused && styles.inputWrapperFocused,
                  confirmPassword.length > 0 && password === confirmPassword && styles.inputWrapperSuccess,
                  confirmPassword.length > 0 && password !== confirmPassword && styles.inputWrapperError,
                ]}
              >
                <Ionicons
                  name="shield-checkmark-outline"
                  size={20}
                  color={
                    confirmPassword.length > 0 && password === confirmPassword
                      ? '#22c55e'
                      : confirmPassword.length > 0 && password !== confirmPassword
                      ? '#ef4444'
                      : confirmFocused
                      ? '#fff'
                      : 'rgba(255,255,255,0.6)'
                  }
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder={t.confirmPassword}
                  placeholderTextColor="rgba(255,255,255,0.5)"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  editable={!isSubmitting}
                  onFocus={() => setConfirmFocused(true)}
                  onBlur={() => setConfirmFocused(false)}
                />
                {confirmPassword.length > 0 && (
                  <Ionicons
                    name={password === confirmPassword ? 'checkmark-circle' : 'close-circle'}
                    size={20}
                    color={password === confirmPassword ? '#22c55e' : '#ef4444'}
                  />
                )}
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={styles.eyeButton}
                >
                  <Ionicons
                    name={showConfirmPassword ? 'eye-outline' : 'eye-off-outline'}
                    size={20}
                    color="rgba(255,255,255,0.6)"
                  />
                </TouchableOpacity>
              </View>
              {confirmPassword.length > 0 && password !== confirmPassword && (
                <Text style={styles.errorText}>{t.passwordsNoMatch}</Text>
              )}
            </View>

            {/* Sign Up Button */}
            <TouchableOpacity
              style={[styles.signupButton, isSubmitting && styles.signupButtonDisabled]}
              onPress={handleSignUp}
              disabled={isSubmitting}
              activeOpacity={0.8}
            >
              <LinearGradient
                colors={isSubmitting ? ['#999', '#888'] : ['#0d9488', '#10b981']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.signupButtonGradient}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <>
                    <Text style={styles.signupButtonText}>{t.createAccountBtn}</Text>
                    <Ionicons name="arrow-forward" size={20} color="#fff" />
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>

            {/* Terms */}
            <Text style={styles.termsText}>
              {t.termsPart1}
              <Text style={styles.termsLink}>{t.termsService}</Text>
              {t.termsPart2}
              <Text style={styles.termsLink}>{t.privacyPolicy}</Text>
            </Text>
          </Animated.View>

          {/* ===== LOGIN LINK ===== */}
          <Animated.View
            style={[
              styles.loginSection,
              { opacity: fadeAnim },
            ]}
          >
            <Text style={styles.loginText}>{t.alreadyHave}</Text>
            <TouchableOpacity
              onPress={() => {
                clearError();
                navigation.navigate('Login');
              }}
            >
              <Text style={styles.loginLink}>{t.logIn}</Text>
            </TouchableOpacity>
          </Animated.View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },

  // ===== Language Button (floating top-right) =====
  langButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 50,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    gap: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.35)',
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  langButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },

  // ===== DECORATIVE CIRCLES =====
  decorCircle1: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  decorCircle2: {
    position: 'absolute',
    top: 80,
    right: -20,
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  decorCircle3: {
    position: 'absolute',
    bottom: 120,
    left: -50,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  decorCircle4: {
    position: 'absolute',
    bottom: -30,
    right: 60,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },

  // ===== LOGO =====
  logoSection: {
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 20,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    overflow: 'hidden',
  },
  logoImage: {
    width: 55,
    height: 55,
  },
  appName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 1,
    textShadowColor: 'rgba(0,0,0,0.1)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },

  // ===== WELCOME =====
  welcomeSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  welcomeTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.1)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },

  // ===== GLASS FORM CARD =====
  formCard: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    marginBottom: 20,
    shadowColor: 'rgba(0,0,0,0.1)',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 5,
  },

  // ===== INPUT =====
  inputContainer: {
    marginBottom: 14,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 14,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
    height: 54,
  },
  inputWrapperFocused: {
    borderColor: 'rgba(255,255,255,0.5)',
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  inputWrapperSuccess: {
    borderColor: 'rgba(34,197,94,0.5)',
    backgroundColor: 'rgba(34,197,94,0.1)',
  },
  inputWrapperError: {
    borderColor: 'rgba(239,68,68,0.5)',
    backgroundColor: 'rgba(239,68,68,0.1)',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#fff',
    height: '100%',
  },
  eyeButton: {
    padding: 4,
    marginLeft: 4,
  },

  // ===== PASSWORD STRENGTH =====
  strengthSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 10,
  },
  strengthBarContainer: {
    flex: 1,
    flexDirection: 'row',
    gap: 4,
  },
  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  strengthText: {
    fontSize: 12,
    fontWeight: '600',
  },

  // ===== ERROR TEXT =====
  errorText: {
    fontSize: 12,
    color: '#fca5a5',
    marginTop: 6,
    marginLeft: 4,
  },

  // ===== SIGN UP BUTTON =====
  signupButton: {
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 6,
    shadowColor: '#0d9488',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  signupButtonDisabled: {
    opacity: 0.7,
  },
  signupButtonGradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  signupButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 0.5,
  },

  // ===== TERMS =====
  termsText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 18,
  },
  termsLink: {
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
    textDecorationLine: 'underline',
  },

  // ===== LOGIN LINK =====
  loginSection: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  loginText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  loginLink: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    textDecorationLine: 'underline',
  },
});

export default SignUpScreen;