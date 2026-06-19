import React, { useEffect, useRef } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  View,
  Text,
  Animated,
  Dimensions,
  StyleSheet,
  StatusBar,
  Platform,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import SignUpScreen from '../screens/SignUpScreen';
import VerificationScreen from '../screens/VerificationScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';
import EmergencyContactsScreen from '../screens/EmergencyContactsScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import TabNavigator from './TabNavigator';
import DonateScreen from '../screens/DonateScreen';
import MoneyDonationScreen from '../screens/MoneyDonationScreen';
import PatientCaseDetailScreen from '../screens/PatientCaseDetailScreen';
import DonationDetailsScreen from '../screens/DonationDetailsScreen';
import AllActiveCasesScreen from '../screens/AllActiveCasesScreen';
import MyDonationsScreen from '../screens/MyDonationsScreen';
import ApprovedMoneyDonationScreen from '../screens/AdminDonationApprovalScreen';
import BlogsScreen from '../screens/BlogsScreen';
import BlogDetailScreen from '../screens/BlogDetailScreen';

const Stack = createNativeStackNavigator();
const { width, height } = Dimensions.get('window');

const AuthStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      contentStyle: { backgroundColor: '#f0f4ff' },
    }}
  >
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="SignUp" component={SignUpScreen} />
  </Stack.Navigator>
);

const VerificationStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      contentStyle: { backgroundColor: '#f0f4ff' },
    }}
  >
    <Stack.Screen name="Verification" component={VerificationScreen} />
  </Stack.Navigator>
);

const LoadingScreen = () => {
  const logoScale = useRef(new Animated.Value(0.3)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textSlide = useRef(new Animated.Value(20)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const ring1Scale = useRef(new Animated.Value(0.8)).current;
  const ring1Opacity = useRef(new Animated.Value(0)).current;
  const ring2Scale = useRef(new Animated.Value(0.8)).current;
  const ring2Opacity = useRef(new Animated.Value(0)).current;
  const ring3Scale = useRef(new Animated.Value(0.8)).current;
  const ring3Opacity = useRef(new Animated.Value(0)).current;
  const loadingWidth = useRef(new Animated.Value(0)).current;
  const loadingOpacity = useRef(new Animated.Value(0)).current;
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;
  const glowScale = useRef(new Animated.Value(0.5)).current;
  const heartbeat = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(glowOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(glowScale, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
    ]).start();

    setTimeout(() => {
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 80,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start();
    }, 200);

    setTimeout(() => {
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(textSlide, {
          toValue: 0,
          tension: 60,
          friction: 10,
          useNativeDriver: true,
        }),
      ]).start();
    }, 600);

    setTimeout(() => {
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }, 900);

    setTimeout(() => {
      Animated.timing(loadingOpacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
      Animated.loop(
        Animated.sequence([
          Animated.timing(loadingWidth, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: false,
          }),
          Animated.timing(loadingWidth, {
            toValue: 0,
            duration: 0,
            useNativeDriver: false,
          }),
        ])
      ).start();
    }, 1100);

    const createPulse = (scaleAnim, opacityAnim, delay) => {
      setTimeout(() => {
        Animated.loop(
          Animated.parallel([
            Animated.sequence([
              Animated.timing(scaleAnim, {
                toValue: 2.2,
                duration: 2000,
                useNativeDriver: true,
              }),
              Animated.timing(scaleAnim, {
                toValue: 0.8,
                duration: 0,
                useNativeDriver: true,
              }),
            ]),
            Animated.sequence([
              Animated.timing(opacityAnim, {
                toValue: 0.6,
                duration: 200,
                useNativeDriver: true,
              }),
              Animated.timing(opacityAnim, {
                toValue: 0,
                duration: 1800,
                useNativeDriver: true,
              }),
            ]),
          ])
        ).start();
      }, delay);
    };

    createPulse(ring1Scale, ring1Opacity, 500);
    createPulse(ring2Scale, ring2Opacity, 1200);
    createPulse(ring3Scale, ring3Opacity, 1900);

    setTimeout(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(heartbeat, {
            toValue: 1.08,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(heartbeat, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(heartbeat, {
            toValue: 1.05,
            duration: 250,
            useNativeDriver: true,
          }),
          Animated.timing(heartbeat, {
            toValue: 1,
            duration: 250,
            useNativeDriver: true,
          }),
          Animated.delay(1200),
        ])
      ).start();
    }, 1200);

    const animateDot = (dot, delay) => {
      setTimeout(() => {
        Animated.loop(
          Animated.sequence([
            Animated.timing(dot, {
              toValue: -8,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.timing(dot, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.delay(300),
          ])
        ).start();
      }, delay);
    };

    animateDot(dot1, 1200);
    animateDot(dot2, 1350);
    animateDot(dot3, 1500);
  }, []);

  const loadingBarWidth = loadingWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={loadingStyles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#064E3B" />
      <LinearGradient
        colors={['#064E3B', '#065F46', '#047857', '#065F46', '#064E3B']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={loadingStyles.patternOverlay} />
      <Animated.View
        style={[
          loadingStyles.backgroundGlow,
          {
            opacity: glowOpacity,
            transform: [{ scale: glowScale }],
          },
        ]}
      />
      <Animated.View
        style={[
          loadingStyles.secondaryGlow,
          {
            opacity: Animated.multiply(glowOpacity, 0.5),
            transform: [{ scale: glowScale }],
          },
        ]}
      />
      <View style={loadingStyles.centerContent}>
        <View style={loadingStyles.ringContainer}>
          <Animated.View
            style={[
              loadingStyles.pulseRing,
              {
                transform: [{ scale: ring1Scale }],
                opacity: ring1Opacity,
              },
            ]}
          />
          <Animated.View
            style={[
              loadingStyles.pulseRing,
              loadingStyles.pulseRing2,
              {
                transform: [{ scale: ring2Scale }],
                opacity: ring2Opacity,
              },
            ]}
          />
          <Animated.View
            style={[
              loadingStyles.pulseRing,
              loadingStyles.pulseRing3,
              {
                transform: [{ scale: ring3Scale }],
                opacity: ring3Opacity,
              },
            ]}
          />
          <Animated.View
            style={[
              loadingStyles.logoContainer,
              {
                transform: [
                  { scale: Animated.multiply(logoScale, heartbeat) },
                ],
                opacity: logoOpacity,
              },
            ]}
          >
            <LinearGradient
              colors={['#10B981', '#34D399', '#6EE7B7']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={loadingStyles.logoGradient}
            >
              <View style={loadingStyles.logoInner}>
                <Image
                  source={require('../assets/Logo.png')}
                  style={loadingStyles.logoImage}
                  resizeMode="contain"
                />
              </View>
            </LinearGradient>
            <View style={loadingStyles.logoShine} />
          </Animated.View>
        </View>

        <Animated.View
          style={{
            opacity: textOpacity,
            transform: [{ translateY: textSlide }],
          }}
        >
          <Text style={loadingStyles.brandName}>LHR Sehat</Text>
        </Animated.View>

        <Animated.View style={{ opacity: taglineOpacity }}>
          <Text style={loadingStyles.tagline}>Your Health, Our Priority</Text>
        </Animated.View>

        <Animated.View
          style={[
            loadingStyles.loadingSection,
            { opacity: loadingOpacity },
          ]}
        >
          <View style={loadingStyles.loadingBarTrack}>
            <Animated.View
              style={[
                loadingStyles.loadingBarFill,
                { width: loadingBarWidth },
              ]}
            >
              <LinearGradient
                colors={['#10B981', '#34D399', '#6EE7B7', '#34D399']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          </View>
          <View style={loadingStyles.dotsContainer}>
            <Animated.View
              style={[
                loadingStyles.dot,
                { transform: [{ translateY: dot1 }] },
              ]}
            />
            <Animated.View
              style={[
                loadingStyles.dot,
                loadingStyles.dotMiddle,
                { transform: [{ translateY: dot2 }] },
              ]}
            />
            <Animated.View
              style={[
                loadingStyles.dot,
                { transform: [{ translateY: dot3 }] },
              ]}
            />
          </View>
          <Text style={loadingStyles.loadingText}>
            Setting things up for you
          </Text>
        </Animated.View>
      </View>

      <View style={loadingStyles.bottomSection}>
        <View style={loadingStyles.bottomLine} />
        <Text style={loadingStyles.bottomText}>
          Lahore's Health Ecosystem
        </Text>
        <Text style={loadingStyles.versionText}>v1.0.0</Text>
      </View>

      <View style={loadingStyles.cornerTopLeft} />
      <View style={loadingStyles.cornerTopRight} />
      <View style={loadingStyles.cornerBottomLeft} />
      <View style={loadingStyles.cornerBottomRight} />
    </View>
  );
};

const loadingStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#064E3B',
  },
  patternOverlay: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.03,
    backgroundColor: 'transparent',
  },
  backgroundGlow: {
    position: 'absolute',
    top: height * 0.25,
    left: width * 0.1,
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: width * 0.4,
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
  },
  secondaryGlow: {
    position: 'absolute',
    top: height * 0.3,
    left: width * 0.2,
    width: width * 0.6,
    height: width * 0.6,
    borderRadius: width * 0.3,
    backgroundColor: 'rgba(52, 211, 153, 0.1)',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 60,
  },
  ringContainer: {
    width: 160,
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  pulseRing: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: '#10B981',
  },
  pulseRing2: {
    borderColor: '#34D399',
    borderWidth: 1.5,
  },
  pulseRing3: {
    borderColor: '#6EE7B7',
    borderWidth: 1,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 30,
    overflow: 'hidden',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 20,
  },
  logoGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 3,
  },
  logoInner: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoImage: {
    width: 65,
    height: 65,
    borderRadius: 10,
  },
  logoShine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
  },
  brandName: {
    fontSize: 36,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: -0.5,
    marginBottom: 8,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  tagline: {
    fontSize: 15,
    color: 'rgba(167, 243, 208, 0.8)',
    fontWeight: '500',
    letterSpacing: 1,
    marginBottom: 48,
  },
  loadingSection: {
    alignItems: 'center',
    width: width * 0.6,
  },
  loadingBarTrack: {
    width: '100%',
    height: 3,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 20,
  },
  loadingBarFill: {
    height: '100%',
    borderRadius: 2,
    overflow: 'hidden',
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    height: 20,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#34D399',
    marginHorizontal: 4,
  },
  dotMiddle: {
    backgroundColor: '#10B981',
  },
  loadingText: {
    fontSize: 13,
    color: 'rgba(167, 243, 208, 0.6)',
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  bottomSection: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 50 : 36,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  bottomLine: {
    width: 40,
    height: 2,
    backgroundColor: 'rgba(167, 243, 208, 0.2)',
    borderRadius: 1,
    marginBottom: 12,
  },
  bottomText: {
    fontSize: 12,
    color: 'rgba(167, 243, 208, 0.4)',
    fontWeight: '600',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  versionText: {
    fontSize: 10,
    color: 'rgba(167, 243, 208, 0.25)',
    fontWeight: '500',
  },
  cornerTopLeft: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    left: 24,
    width: 20,
    height: 20,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: 'rgba(167, 243, 208, 0.15)',
    borderTopLeftRadius: 4,
  },
  cornerTopRight: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    right: 24,
    width: 20,
    height: 20,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: 'rgba(167, 243, 208, 0.15)',
    borderTopRightRadius: 4,
  },
  cornerBottomLeft: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 100 : 80,
    left: 24,
    width: 20,
    height: 20,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
    borderColor: 'rgba(167, 243, 208, 0.15)',
    borderBottomLeftRadius: 4,
  },
  cornerBottomRight: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 100 : 80,
    right: 24,
    width: 20,
    height: 20,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: 'rgba(167, 243, 208, 0.15)',
    borderBottomRightRadius: 4,
  },
});

const MainStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="MainTabs" component={TabNavigator} />
    <Stack.Screen name="EditProfile" component={EditProfileScreen} />
    <Stack.Screen name="DonateMain" component={DonateScreen} />
    <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
    <Stack.Screen name="EmergencyContacts" component={EmergencyContactsScreen} />
    <Stack.Screen name="Notifications" component={NotificationsScreen} />
    <Stack.Screen name="PatientCaseDetails" component={PatientCaseDetailScreen} />
    <Stack.Screen name="MyDonations" component={MyDonationsScreen} />
    <Stack.Screen name="DonationDetails" component={DonationDetailsScreen} />
    <Stack.Screen name="AllActiveCases" component={AllActiveCasesScreen} />
    <Stack.Screen name="MoneyDonation" component={MoneyDonationScreen} />
    <Stack.Screen name="ApprovedMoneyDonation" component={ApprovedMoneyDonationScreen} />
    <Stack.Screen name="Blogs" component={BlogsScreen} />
    <Stack.Screen name="BlogDetail" component={BlogDetailScreen} />
  </Stack.Navigator>
);

const AppNavigator = () => {
  const { isAuthenticated, isVerified, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      {!isAuthenticated ? (
        <AuthStack />
      ) : !isVerified ? (
        <VerificationStack />
      ) : (
        <MainStack />
      )}
    </NavigationContainer>
  );
};

export default AppNavigator;