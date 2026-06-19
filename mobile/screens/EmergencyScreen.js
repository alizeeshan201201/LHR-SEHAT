import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Animated,
  Linking,
  Alert,
  StatusBar,
  Dimensions,
  ActivityIndicator,
  Platform,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useAuth } from '../context/AuthContext';

const { width, height } = Dimensions.get('window');

const EMERGENCY_TYPES = [
  {
    id: 'accident',
    title: 'Accident',
    titleUrdu: 'حادثہ',
    icon: 'car',
    color: '#fff',
    instructions: [
      'Do NOT move the injured person unless in danger',
      'Apply pressure to stop bleeding',
      'Keep the person warm with a blanket',
      'Do NOT give food or water',
      'Stay with the person until help arrives',
    ],
    instructionsUrdu: [
      'زخمی شخص کو حرکت نہ دیں جب تک خطرہ نہ ہو',
      'خون بند کرنے کے لیے دبائیں',
      'شخص کو کمبل سے گرم رکھیں',
      'کھانا یا پانی نہ دیں',
      'مدد آنے تک شخص کے ساتھ رہیں',
    ],
  },
  {
    id: 'heart',
    title: 'Heart Attack',
    titleUrdu: 'دل کا دورہ',
    icon: 'heart',
    color: '#fff',
    instructions: [
      'Call 1122 immediately',
      'Make the person sit up and rest',
      'Loosen any tight clothing',
      'Give aspirin if available and not allergic',
      'Be ready to perform CPR if needed',
      'Do NOT leave the person alone',
    ],
    instructionsUrdu: [
      'فوری طور پر 1122 کال کریں',
      'مریض کو بٹھائیں اور آرام دیں',
      'تنگ کپڑے ڈھیلے کریں',
      'اگر ایسپرین دستیاب ہو اور الرجی نہ ہو تو دیں',
      'CPR کے لیے تیار رہیں',
      'مریض کو اکیلا نہ چھوڑیں',
    ],
  },
  {
    id: 'breathing',
    title: 'Breathing Problem',
    titleUrdu: 'سانس کی تکلیف',
    icon: 'fitness',
    color: '#fff',
    instructions: [
      'Help the person sit upright',
      'Loosen any tight clothing around neck/chest',
      'If person has inhaler, help them use it',
      'Keep the area well ventilated',
      'Stay calm and reassure the person',
      'Call 1122 if breathing does not improve',
    ],
    instructionsUrdu: [
      'مریض کو سیدھا بٹھائیں',
      'گردن/سینے کے کپڑے ڈھیلے کریں',
      'اگر انہیلر ہو تو استعمال کروائیں',
      'جگہ ہوادار رکھیں',
      'پرسکون رہیں اور مریض کو تسلی دیں',
      'اگر سانس بہتر نہ ہو تو 1122 کال کریں',
    ],
  },
  {
    id: 'blood',
    title: 'Need Blood',
    titleUrdu: 'خون کی ضرورت',
    icon: 'water',
    color: '#fff',
    instructions: [
      'Note the required blood group',
      'Contact nearest blood bank',
      'Share request on LhrSehat app',
      'Keep patient hydrated if possible',
      'Note hospital name and ward number',
    ],
    instructionsUrdu: [
      'ضروری بلڈ گروپ نوٹ کریں',
      'قریبی بلڈ بینک سے رابطہ کریں',
      'LhrSehat ایپ پر درخواست شیئر کریں',
      'مریض کو پانی دیں اگر ممکن ہو',
      'ہسپتال کا نام اور وارڈ نمبر نوٹ کریں',
    ],
    redirectTo: 'BloodDonation',
  },
  {
    id: 'burn',
    title: 'Burn Injury',
    titleUrdu: 'جلنے کی چوٹ',
    icon: 'flame',
    color: '#fff',
    instructions: [
      'Cool the burn with running water for 10-20 minutes',
      'Do NOT apply ice, butter, or toothpaste',
      'Remove jewelry/tight items near the burn',
      'Cover with clean, non-stick bandage',
      'Do NOT pop blisters',
      'Give pain reliever if needed',
    ],
    instructionsUrdu: [
      'جلی ہوئی جگہ پر 10-20 منٹ ٹھنڈا پانی ڈالیں',
      'برف، مکھن یا ٹوتھ پیسٹ نہ لگائیں',
      'جلی جگہ کے قریب زیورات اتاریں',
      'صاف پٹی سے ڈھانپیں',
      'چھالوں کو نہ پھوڑیں',
      'درد کی دوا دیں اگر ضرورت ہو',
    ],
  },
  {
    id: 'other',
    title: 'Other Emergency',
    titleUrdu: 'دیگر ایمرجنسی',
    icon: 'alert-circle',
    color: '#fff',
    instructions: [
      'Stay calm and assess the situation',
      'Call 1122 for Rescue services',
      'Call 115 for Edhi ambulance',
      'Share your location with emergency contacts',
      'Do NOT panic - help is on the way',
    ],
    instructionsUrdu: [
      'پرسکون رہیں اور صورتحال کا جائزہ لیں',
      'ریسکیو کے لیے 1122 کال کریں',
      'ایدھی ایمبولینس کے لیے 115 کال کریں',
      'اپنا مقام ایمرجنسی رابطوں کو بھیجیں',
      'گھبرائیں نہیں - مدد آ رہی ہے',
    ],
  },
];

const LAHORE_EMERGENCY_HOSPITALS = [
  { id: '1', name: 'Services Hospital Lahore', phone: '042-99203402', hasEmergency: true, coordinates: { lat: 31.5409, lng: 74.3323 } },
  { id: '2', name: 'Mayo Hospital Lahore', phone: '042-99211137', hasEmergency: true, coordinates: { lat: 31.572, lng: 74.329 } },
  { id: '3', name: 'Jinnah Hospital Lahore', phone: '042-99231401', hasEmergency: true, coordinates: { lat: 31.5127, lng: 74.352 } },
  { id: '4', name: 'Punjab Institute of Cardiology', phone: '042-99203051', hasEmergency: true, coordinates: { lat: 31.5401, lng: 74.335 } },
  { id: '5', name: 'Shaukat Khanum Hospital', phone: '042-35905000', hasEmergency: true, coordinates: { lat: 31.4697, lng: 74.2728 } },
  { id: '6', name: 'Doctors Hospital Lahore', phone: '042-35761999', hasEmergency: true, coordinates: { lat: 31.4804, lng: 74.2763 } },
  { id: '7', name: 'Hameed Latif Hospital', phone: '042-35752000', hasEmergency: true, coordinates: { lat: 31.518, lng: 74.341 } },
  { id: '8', name: 'Ittefaq Hospital', phone: '042-35761061', hasEmergency: true, coordinates: { lat: 31.4835, lng: 74.3155 } },
  { id: '9', name: 'Sheikh Zayed Hospital', phone: '042-35862067', hasEmergency: true, coordinates: { lat: 31.4947, lng: 74.306 } },
  { id: '10', name: 'Gangaram Hospital', phone: '042-99211142', hasEmergency: true, coordinates: { lat: 31.5615, lng: 74.3265 } },
  { id: '11', name: 'National Hospital Lahore', phone: '042-35691571', hasEmergency: true, coordinates: { lat: 31.5165, lng: 74.3398 } },
  { id: '12', name: 'Fatima Memorial Hospital', phone: '042-35748881', hasEmergency: true, coordinates: { lat: 31.5355, lng: 74.334 } },
];

function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c * 1.45;
}

function formatDistance(km) {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

function estimateTime(distanceKm) {
  let avgSpeed;
  if (distanceKm < 3) avgSpeed = 18;
  else if (distanceKm < 8) avgSpeed = 22;
  else avgSpeed = 28;
  const minutes = Math.round((distanceKm / avgSpeed) * 60);
  if (minutes < 1) return '< 1 min';
  if (minutes >= 60) {
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hrs} hr ${mins} min` : `${hrs} hr`;
  }
  return `${minutes} min`;
}

function formatPhoneForWhatsApp(phone) {
  const cleaned = phone.replace(/[^0-9+]/g, '');
  if (cleaned.startsWith('+92')) return cleaned.replace('+', '');
  if (cleaned.startsWith('92')) return cleaned;
  if (cleaned.startsWith('0')) return '92' + cleaned.substring(1);
  return '92' + cleaned;
}

const EmergencyScreen = ({ visible, onClose, navigation }) => {
  const { user, emergencyContacts: dbEmergencyContacts, updateEmergencyContacts } = useAuth();

  const [step, setStep] = useState('initial');
  const [selectedType, setSelectedType] = useState(null);
  const [location, setLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationShared, setLocationShared] = useState(false);
  const [liveTrackingActive, setLiveTrackingActive] = useState(false);
  const [language, setLanguage] = useState('en');
  const [userLat, setUserLat] = useState(null);
  const [userLng, setUserLng] = useState(null);
  const [hospitalLocationLoading, setHospitalLocationLoading] = useState(true);
  const [fetchingContactLocation, setFetchingContactLocation] = useState(false);

  const locationWatcherRef = useRef(null);
  const mapsUrlRef = useRef(null);

  const [showAddContact, setShowAddContact] = useState(false);
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [addingContact, setAddingContact] = useState(false);

  const [showShareModal, setShowShareModal] = useState(false);
  const [shareTarget, setShareTarget] = useState(null);
  const [shareMode, setShareMode] = useState(null);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const liveBlinkAnim = useRef(new Animated.Value(1)).current;

  const emergencyContacts = useMemo(() => {
    if (!dbEmergencyContacts || dbEmergencyContacts.length === 0) return [];
    return dbEmergencyContacts.map((c, index) => ({
      id: c.id || `ec_${index}`,
      name: c.name || 'Unknown',
      phone: c.phone || '',
    }));
  }, [dbEmergencyContacts]);

  const fetchHospitalLocation = useCallback(async () => {
    try {
      setHospitalLocationLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setHospitalLocationLoading(false);
        return;
      }
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setUserLat(loc.coords.latitude);
      setUserLng(loc.coords.longitude);
    } catch (error) {
      console.log('Emergency Location Error:', error);
    } finally {
      setHospitalLocationLoading(false);
    }
  }, []);

  const nearestHospitals = useMemo(() => {
    const hasLocation = userLat !== null && userLng !== null;
    const hospitalsWithDist = LAHORE_EMERGENCY_HOSPITALS.map((hospital) => {
      if (hasLocation) {
        const distKm = getDistanceFromLatLonInKm(
          userLat, userLng,
          hospital.coordinates.lat, hospital.coordinates.lng
        );
        return { ...hospital, distanceKm: distKm, distance: formatDistance(distKm), time: estimateTime(distKm) };
      }
      return { ...hospital, distanceKm: 999999, distance: '—', time: '—' };
    });
    hospitalsWithDist.sort((a, b) => a.distanceKm - b.distanceKm);
    return hospitalsWithDist.slice(0, 3);
  }, [userLat, userLng]);

  useEffect(() => {
    if (visible) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();

      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.2, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
        ])
      );
      pulse.start();

      fetchHospitalLocation();

      return () => pulse.stop();
    } else {
      setStep('initial');
      setSelectedType(null);
      setLocationShared(false);
      setLiveTrackingActive(false);
      setLocation(null);
      setFetchingContactLocation(false);
      fadeAnim.setValue(0);
      stopLiveTracking();
    }
  }, [visible, fetchHospitalLocation]);

  useEffect(() => {
    if (liveTrackingActive) {
      const blink = Animated.loop(
        Animated.sequence([
          Animated.timing(liveBlinkAnim, { toValue: 0.3, duration: 600, useNativeDriver: true }),
          Animated.timing(liveBlinkAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      );
      blink.start();
      return () => blink.stop();
    }
  }, [liveTrackingActive]);

  const ensureLocation = async () => {
    if (location) return location;

    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Denied',
        'Location permission is needed to share your location.',
        [{ text: 'OK' }]
      );
      return null;
    }

    const loc = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    const coords = loc.coords;
    setLocation(coords);
    setLocationShared(true);
    mapsUrlRef.current = `https://www.google.com/maps?q=${coords.latitude},${coords.longitude}`;

    if (userLat === null) {
      setUserLat(coords.latitude);
      setUserLng(coords.longitude);
    }

    return coords;
  };

  const startLiveTracking = async () => {
    setLocationLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is needed to share your location.');
        setLocationLoading(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const coords = loc.coords;

      setLocation(coords);
      setLocationShared(true);
      setLiveTrackingActive(true);

      if (userLat === null) {
        setUserLat(coords.latitude);
        setUserLng(coords.longitude);
      }

      mapsUrlRef.current = `https://www.google.com/maps?q=${coords.latitude},${coords.longitude}`;

      locationWatcherRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          distanceInterval: 10,
          timeInterval: 5000,
        },
        (newLoc) => {
          setLocation(newLoc.coords);
          mapsUrlRef.current = `https://www.google.com/maps?q=${newLoc.coords.latitude},${newLoc.coords.longitude}`;
        }
      );

      setLocationLoading(false);

      if (emergencyContacts.length > 0) {
        setTimeout(() => {
          Alert.alert(
            '📍 Live Location Active',
            'Your location is being tracked. Share with emergency contacts now?',
            [
              {
                text: 'Share with All',
                onPress: () => {
                  setShareMode('all');
                  setShowShareModal(true);
                },
              },
              { text: 'Later', style: 'cancel' },
            ]
          );
        }, 500);
      } else {
        setTimeout(() => {
          Alert.alert(
            '📍 Live Location Active',
            'Your location is being tracked. Add emergency contacts from your Profile to share with them.',
            [{ text: 'OK' }]
          );
        }, 500);
      }
    } catch (error) {
      setLocationLoading(false);
      Alert.alert('Error', 'Failed to start location sharing. Please try again.');
    }
  };

  const stopLiveTracking = () => {
    if (locationWatcherRef.current) {
      locationWatcherRef.current.remove();
      locationWatcherRef.current = null;
    }
  };

  const confirmStopTracking = () => {
    Alert.alert(
      'Stop Live Tracking?',
      'Your contacts will no longer be able to track your live location.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Stop',
          style: 'destructive',
          onPress: () => {
            stopLiveTracking();
            setLiveTrackingActive(false);
          },
        },
      ]
    );
  };

  const buildEmergencyMessage = (coords, forWhatsApp = false) => {
    const lat = coords?.latitude;
    const lng = coords?.longitude;
    const mapLink = lat && lng
      ? `https://www.google.com/maps?q=${lat},${lng}`
      : 'Location not available';

    const userName = user?.name || 'Someone';
    const emergencyType = selectedType?.title || 'General Emergency';

    if (forWhatsApp) {
      return (
        `🚨 *EMERGENCY ALERT!*\n\n` +
        `*${userName}* needs help!\n\n` +
        `🏥 *Emergency:* ${emergencyType}\n` +
        `📍 *Live Location:* ${mapLink}\n\n` +
        `⚠️ Please come to my location or call emergency services!\n` +
        `📞 Rescue: 1122 | Edhi: 115\n\n` +
        `_This location updates live. Open the link again for latest position._\n\n` +
        `_Sent via LhrSehat Emergency_`
      );
    }

    return (
      `🚨 EMERGENCY! ${userName} needs help!\n` +
      `Emergency: ${emergencyType}\n` +
      `Location: ${mapLink}\n` +
      `Call 1122 for Rescue!\n` +
      `- Sent via LhrSehat`
    );
  };

  const shareViaWhatsApp = (contact, coords) => {
    const useCoords = coords || location;
    if (!useCoords) {
      Alert.alert('Error', 'Location not available. Please try again.');
      return;
    }

    const phone = formatPhoneForWhatsApp(contact.phone);
    const message = buildEmergencyMessage(useCoords, true);
    const url = `whatsapp://send?phone=${phone}&text=${encodeURIComponent(message)}`;

    Linking.canOpenURL(url)
      .then((supported) => {
        if (supported) {
          Linking.openURL(url);
        } else {
          Alert.alert(
            'WhatsApp Not Available',
            'WhatsApp is not installed. Sending via SMS instead.',
            [{ text: 'OK', onPress: () => shareViaSMS(contact, useCoords) }]
          );
        }
      })
      .catch(() => shareViaSMS(contact, useCoords));
  };

  const shareViaSMS = (contact, coords) => {
    const useCoords = coords || location;
    if (!useCoords) {
      Alert.alert('Error', 'Location not available. Please try again.');
      return;
    }

    const message = buildEmergencyMessage(useCoords, false);
    const separator = Platform.OS === 'ios' ? '&' : '?';
    Linking.openURL(`sms:${contact.phone}${separator}body=${encodeURIComponent(message)}`);
  };

  const shareWithAllVia = (method) => {
    setShowShareModal(false);
    if (emergencyContacts.length === 0) {
      Alert.alert('No Contacts', 'Please add emergency contacts first.');
      return;
    }

    const coords = location;

    if (method === 'whatsapp') {
      let index = 0;
      const shareNext = () => {
        if (index < emergencyContacts.length) {
          shareViaWhatsApp(emergencyContacts[index], coords);
          index++;
          if (index < emergencyContacts.length) {
            setTimeout(() => {
              Alert.alert(
                'Next Contact',
                `Share with ${emergencyContacts[index].name}?`,
                [
                  { text: 'Skip', onPress: () => { index++; shareNext(); } },
                  { text: 'Share', onPress: shareNext },
                ]
              );
            }, 1000);
          }
        }
      };
      shareNext();
    } else {
      emergencyContacts.forEach((contact) => {
        shareViaSMS(contact, coords);
      });
    }
  };

  const shareWithSingleVia = (method) => {
    setShowShareModal(false);
    if (!shareTarget) return;

    const coords = location;

    if (method === 'whatsapp') {
      shareViaWhatsApp(shareTarget, coords);
    } else {
      shareViaSMS(shareTarget, coords);
    }
  };

  const showShareOptionsForContact = async (contact) => {
    if (location) {
      setShareTarget(contact);
      setShareMode('single');
      setShowShareModal(true);
      return;
    }

    try {
      setFetchingContactLocation(true);

      const coords = await ensureLocation();

      setFetchingContactLocation(false);

      if (coords) {
        setTimeout(() => {
          setShareTarget(contact);
          setShareMode('single');
          setShowShareModal(true);
        }, 300);
      }
    } catch (error) {
      setFetchingContactLocation(false);
      Alert.alert('Error', 'Failed to get your location. Please try again.');
    }
  };

  const showShareAllOptions = async () => {
    if (emergencyContacts.length === 0) {
      Alert.alert('No Contacts', 'Add emergency contacts from Profile > Emergency Contacts.');
      return;
    }

    if (location) {
      setShareMode('all');
      setShowShareModal(true);
      return;
    }

    try {
      setFetchingContactLocation(true);

      const coords = await ensureLocation();

      setFetchingContactLocation(false);

      if (coords) {
        setTimeout(() => {
          setShareMode('all');
          setShowShareModal(true);
        }, 300);
      }
    } catch (error) {
      setFetchingContactLocation(false);
      Alert.alert('Error', 'Failed to get your location. Please try again.');
    }
  };

  const handleAddContact = async () => {
    if (!newContactName.trim()) {
      Alert.alert('Error', 'Please enter contact name.');
      return;
    }
    if (!newContactPhone.trim()) {
      Alert.alert('Error', 'Please enter phone number.');
      return;
    }
    if (!/^(\+92|0)?[0-9]{10,11}$/.test(newContactPhone.replace(/[-\s]/g, ''))) {
      Alert.alert('Error', 'Please enter a valid phone number.');
      return;
    }
    if (emergencyContacts.length >= 3) {
      Alert.alert('Limit Reached', 'Maximum 3 emergency contacts allowed. Manage them in Profile > Emergency Contacts.');
      return;
    }

    setAddingContact(true);
    const newContacts = [
      ...emergencyContacts.map((c) => ({ name: c.name, phone: c.phone })),
      { name: newContactName.trim(), phone: newContactPhone.trim() },
    ];

    const result = await updateEmergencyContacts(newContacts);
    setAddingContact(false);

    if (result.success) {
      setNewContactName('');
      setNewContactPhone('');
      setShowAddContact(false);
      Alert.alert('✅ Contact Added', `${newContactName.trim()} has been added to your emergency contacts.`);
    } else {
      Alert.alert('Error', result.error || 'Failed to add contact.');
    }
  };

  const callNumber = (number) => {
    Linking.openURL(`tel:${number}`);
  };

  const handleSelectType = (type) => {
    setSelectedType(type);
    setStep('instructions');
  };

  // ===== REDIRECT TO DONATION =====
  const handleRedirectDonation = () => {
    onClose();
    if (selectedType?.redirectTo === 'BloodDonation') {
      navigation.navigate('DonateTab', {
        screen: 'BloodDonation',
        params: { fromHome: true },
      });
    }
  };

  // ===== OPEN HOSPITAL MAP =====
  const openHospitalMap = (hospital) => {
    let url;
    if (userLat !== null && userLng !== null) {
      url = `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${hospital.coordinates.lat},${hospital.coordinates.lng}&travelmode=driving`;
    } else if (location) {
      url = `https://www.google.com/maps/dir/?api=1&origin=${location.latitude},${location.longitude}&destination=${hospital.coordinates.lat},${hospital.coordinates.lng}&travelmode=driving`;
    } else {
      url = `https://www.google.com/maps/dir/?api=1&destination=${hospital.coordinates.lat},${hospital.coordinates.lng}&travelmode=driving`;
    }
    Linking.openURL(url).catch(() => Alert.alert('Error', 'Could not open Google Maps'));
  };

  // ===== RENDER SHARE METHOD MODAL =====
  const renderShareModal = () => (
    <Modal
      visible={showShareModal}
      transparent
      animationType="fade"
      onRequestClose={() => setShowShareModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.shareModalCard}>
          <Text style={styles.shareModalTitle}>
            {shareMode === 'all'
              ? language === 'en' ? 'Share with All Contacts' : 'تمام رابطوں کو بھیجیں'
              : language === 'en' ? `Share with ${shareTarget?.name}` : `${shareTarget?.name} کو بھیجیں`}
          </Text>
          <Text style={styles.shareModalSubtitle}>
            {language === 'en'
              ? 'Choose how to share your live location'
              : 'اپنا لائیو مقام بھیجنے کا طریقہ چنیں'}
          </Text>

          <TouchableOpacity
            style={styles.shareOptionWhatsApp}
            onPress={() => shareMode === 'all' ? shareWithAllVia('whatsapp') : shareWithSingleVia('whatsapp')}
            activeOpacity={0.8}
          >
            <Ionicons name="logo-whatsapp" size={24} color="#fff" />
            <View style={styles.shareOptionTextContainer}>
              <Text style={styles.shareOptionTitle}>WhatsApp</Text>
              <Text style={styles.shareOptionDesc}>
                {language === 'en' ? 'Send with formatted message' : 'فارمیٹ شدہ پیغام بھیجیں'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.6)" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.shareOptionSMS}
            onPress={() => shareMode === 'all' ? shareWithAllVia('sms') : shareWithSingleVia('sms')}
            activeOpacity={0.8}
          >
            <Ionicons name="chatbubble" size={24} color="#fff" />
            <View style={styles.shareOptionTextContainer}>
              <Text style={styles.shareOptionTitle}>SMS Message</Text>
              <Text style={styles.shareOptionDesc}>
                {language === 'en' ? 'Send via text message' : 'ٹیکسٹ میسج سے بھیجیں'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.6)" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.shareModalCancel}
            onPress={() => setShowShareModal(false)}
          >
            <Text style={styles.shareModalCancelText}>
              {language === 'en' ? 'Cancel' : 'منسوخ'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  // ===== RENDER ADD CONTACT MODAL =====
  const renderAddContactModal = () => (
    <Modal
      visible={showAddContact}
      transparent
      animationType="fade"
      onRequestClose={() => setShowAddContact(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.addContactCard}>
          <Text style={styles.addContactTitle}>
            {language === 'en' ? 'Add Emergency Contact' : 'ایمرجنسی رابطہ شامل کریں'}
          </Text>

          <Text style={styles.addContactLabel}>
            {language === 'en' ? 'Name' : 'نام'}
          </Text>
          <TextInput
            style={styles.addContactInput}
            value={newContactName}
            onChangeText={setNewContactName}
            placeholder={language === 'en' ? 'Contact name' : 'رابطے کا نام'}
            placeholderTextColor="rgba(255,255,255,0.4)"
            maxLength={50}
          />

          <Text style={styles.addContactLabel}>
            {language === 'en' ? 'Phone Number' : 'فون نمبر'}
          </Text>
          <TextInput
            style={styles.addContactInput}
            value={newContactPhone}
            onChangeText={setNewContactPhone}
            placeholder="03XX-XXXXXXX"
            placeholderTextColor="rgba(255,255,255,0.4)"
            keyboardType="phone-pad"
            maxLength={15}
          />

          <View style={styles.addContactButtons}>
            <TouchableOpacity
              style={styles.addContactCancelBtn}
              onPress={() => {
                setShowAddContact(false);
                setNewContactName('');
                setNewContactPhone('');
              }}
            >
              <Text style={styles.addContactCancelText}>
                {language === 'en' ? 'Cancel' : 'منسوخ'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.addContactSaveBtn}
              onPress={handleAddContact}
              disabled={addingContact}
            >
              {addingContact ? (
                <ActivityIndicator color="#ef4444" size="small" />
              ) : (
                <Text style={styles.addContactSaveText}>
                  {language === 'en' ? 'Save' : 'محفوظ کریں'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  // ===== RENDER FETCHING LOCATION OVERLAY =====
  const renderFetchingLocationOverlay = () => {
    if (!fetchingContactLocation) return null;
    return (
      <Modal visible={true} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.fetchingLocationCard}>
            <ActivityIndicator size="large" color="#ef4444" />
            <Text style={styles.fetchingLocationText}>
              {language === 'en' ? 'Getting your location...' : 'آپ کا مقام حاصل ہو رہا ہے...'}
            </Text>
            <Text style={styles.fetchingLocationSubtext}>
              {language === 'en' ? 'This will only take a moment' : 'اس میں صرف ایک لمحہ لگے گا'}
            </Text>
          </View>
        </View>
      </Modal>
    );
  };

  // ===== RENDER EMERGENCY CONTACTS SECTION =====
  const renderEmergencyContactsSection = () => (
    <View style={styles.contactsSection}>
      <View style={styles.contactsSectionHeader}>
        <View style={styles.contactsSectionLeft}>
          <Ionicons name="people" size={18} color="#fff" />
          <Text style={styles.contactsSectionTitle}>
            {language === 'en' ? 'Emergency Contacts' : 'ایمرجنسی رابطے'}
          </Text>
        </View>
        {emergencyContacts.length > 0 && (
          <TouchableOpacity
            style={styles.shareAllButton}
            onPress={showShareAllOptions}
            activeOpacity={0.7}
          >
            <Ionicons name="share" size={14} color="#fff" />
            <Text style={styles.shareAllText}>
              {language === 'en' ? 'Share All' : 'سب کو بھیجیں'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* No contacts message */}
      {emergencyContacts.length === 0 && (
        <View style={styles.noContactsBox}>
          <Ionicons name="person-add-outline" size={28} color="rgba(255,255,255,0.5)" />
          <Text style={styles.noContactsText}>
            {language === 'en'
              ? 'No emergency contacts added yet'
              : 'ابھی تک کوئی ایمرجنسی رابطہ شامل نہیں'}
          </Text>
          <Text style={styles.noContactsSubtext}>
            {language === 'en'
              ? 'Add contacts to quickly share your location during emergencies'
              : 'ایمرجنسی میں فوری طور پر مقام شیئر کرنے کے لیے رابطے شامل کریں'}
          </Text>
        </View>
      )}

      {/* Contact cards */}
      {emergencyContacts.map((contact) => (
        <View key={contact.id} style={styles.contactCard}>
          <View style={styles.contactAvatar}>
            <Text style={styles.contactAvatarText}>
              {contact.name.charAt(0).toUpperCase()}
            </Text>
          </View>
          <View style={styles.contactInfo}>
            <Text style={styles.contactName}>{contact.name}</Text>
            <Text style={styles.contactPhone}>{contact.phone}</Text>
          </View>
          <View style={styles.contactActions}>
            <TouchableOpacity
              style={styles.contactCallBtn}
              onPress={() => callNumber(contact.phone)}
            >
              <Ionicons name="call" size={14} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.contactShareBtn}
              onPress={() => showShareOptionsForContact(contact)}
            >
              <Ionicons name="location" size={14} color="#ef4444" />
            </TouchableOpacity>
          </View>
        </View>
      ))}

      {/* Add contact button */}
      {emergencyContacts.length < 3 && (
        <TouchableOpacity
          style={styles.addContactButton}
          onPress={() => setShowAddContact(true)}
          activeOpacity={0.7}
        >
          <Ionicons name="add-circle-outline" size={18} color="rgba(255,255,255,0.7)" />
          <Text style={styles.addContactButtonText}>
            {language === 'en' ? 'Add Emergency Contact' : 'ایمرجنسی رابطہ شامل کریں'}
          </Text>
        </TouchableOpacity>
      )}

      {/* Manage contacts link */}
      {emergencyContacts.length > 0 && (
        <TouchableOpacity
          style={styles.manageContactsLink}
          onPress={() => {
            onClose();
            setTimeout(() => navigation.navigate('EmergencyContacts'), 300);
          }}
          activeOpacity={0.7}
        >
          <Ionicons name="settings-outline" size={14} color="rgba(255,255,255,0.5)" />
          <Text style={styles.manageContactsText}>
            {language === 'en' ? 'Manage contacts in Profile' : 'پروفائل میں رابطے منظم کریں'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

  // ===== RENDER INITIAL SCREEN =====
  const renderInitialScreen = () => (
    <View style={styles.centerContent}>
      <Animated.View style={[styles.warningIconContainer, { transform: [{ scale: pulseAnim }] }]}>
        <Ionicons name="warning" size={60} color="#fff" />
      </Animated.View>

      <Text style={styles.emergencyTitle}>Emergency</Text>
      <Text style={styles.emergencySubtitle}>
        {language === 'en' ? 'Pre-Care Instructions' : 'ابتدائی ہدایات'}
      </Text>

      <TouchableOpacity
        style={styles.callButton}
        onPress={() => callNumber('1122')}
        activeOpacity={0.8}
      >
        <Ionicons name="call" size={20} color="#ef4444" />
        <Text style={styles.callButtonText}>Call 1122</Text>
      </TouchableOpacity>

      {/* ===== LIVE LOCATION BUTTON ===== */}
      {!liveTrackingActive ? (
        <TouchableOpacity
          style={[styles.shareLocationButton, locationShared && styles.shareLocationButtonDone]}
          onPress={startLiveTracking}
          activeOpacity={0.8}
          disabled={locationLoading}
        >
          {locationLoading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Ionicons
                name={locationShared ? 'checkmark-circle' : 'location'}
                size={20}
                color="#fff"
              />
              <Text style={styles.shareLocationText}>
                {locationShared
                  ? language === 'en' ? 'Location Shared ✓' : 'مقام شیئر ہو گیا ✓'
                  : language === 'en' ? 'Share Live Location' : 'لائیو مقام شیئر کریں'}
              </Text>
            </>
          )}
        </TouchableOpacity>
      ) : (
        <View style={styles.liveTrackingContainer}>
          <View style={styles.liveTrackingInfo}>
            <Animated.View style={[styles.liveDot, { opacity: liveBlinkAnim }]} />
            <Text style={styles.liveTrackingText}>
              {language === 'en' ? 'Live Tracking Active' : 'لائیو ٹریکنگ فعال'}
            </Text>
          </View>
          <View style={styles.liveTrackingActions}>
            <TouchableOpacity
              style={styles.liveShareBtn}
              onPress={showShareAllOptions}
              activeOpacity={0.7}
            >
              <Ionicons name="share" size={16} color="#fff" />
              <Text style={styles.liveShareText}>
                {language === 'en' ? 'Share' : 'بھیجیں'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.liveStopBtn}
              onPress={confirmStopTracking}
              activeOpacity={0.7}
            >
              <Ionicons name="stop-circle" size={16} color="#fff" />
              <Text style={styles.liveStopText}>
                {language === 'en' ? 'Stop' : 'بند'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <TouchableOpacity
        style={styles.selectTypeButton}
        onPress={() => setStep('type_select')}
        activeOpacity={0.8}
      >
        <Ionicons name="medkit" size={20} color="#ef4444" />
        <Text style={styles.selectTypeText}>
          {language === 'en' ? 'What type of emergency?' : 'ایمرجنسی کی قسم؟'}
        </Text>
        <Ionicons name="chevron-forward" size={18} color="#ef4444" />
      </TouchableOpacity>

      <View style={styles.quickNumbersRow}>
        <TouchableOpacity style={styles.quickNumberItem} onPress={() => callNumber('1122')}>
          <View style={styles.quickNumberIcon}>
            <Ionicons name="car" size={16} color="#fff" />
          </View>
          <Text style={styles.quickNumberLabel}>Rescue</Text>
          <Text style={styles.quickNumberValue}>1122</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickNumberItem} onPress={() => callNumber('115')}>
          <View style={styles.quickNumberIcon}>
            <Ionicons name="medkit" size={16} color="#fff" />
          </View>
          <Text style={styles.quickNumberLabel}>Edhi</Text>
          <Text style={styles.quickNumberValue}>115</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickNumberItem} onPress={() => callNumber('15')}>
          <View style={styles.quickNumberIcon}>
            <Ionicons name="shield" size={16} color="#fff" />
          </View>
          <Text style={styles.quickNumberLabel}>Police</Text>
          <Text style={styles.quickNumberValue}>15</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickNumberItem} onPress={() => callNumber('16')}>
          <View style={styles.quickNumberIcon}>
            <Ionicons name="flame" size={16} color="#fff" />
          </View>
          <Text style={styles.quickNumberLabel}>Fire</Text>
          <Text style={styles.quickNumberValue}>16</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.disclaimer}>
        {language === 'en'
          ? 'This is not a substitute for professional medical advice.'
          : 'یہ پیشہ ورانہ طبی مشورے کا متبادل نہیں ہے۔'}
      </Text>
    </View>
  );

  // ===== RENDER TYPE SELECTION =====
  const renderTypeSelection = () => (
    <ScrollView contentContainerStyle={styles.typeScrollContent} showsVerticalScrollIndicator={false}>
      <TouchableOpacity style={styles.backRow} onPress={() => setStep('initial')}>
        <Ionicons name="chevron-back" size={24} color="#fff" />
        <Text style={styles.backText}>{language === 'en' ? 'Back' : 'واپس'}</Text>
      </TouchableOpacity>

      <Text style={styles.typeTitle}>
        {language === 'en' ? 'What type of emergency?' : 'ایمرجنسی کی قسم کیا ہے؟'}
      </Text>
      <Text style={styles.typeSubtitle}>
        {language === 'en' ? 'Select to get pre-care instructions' : 'ابتدائی ہدایات کے لیے منتخب کریں'}
      </Text>

      <View style={styles.typeGrid}>
        {EMERGENCY_TYPES.map((type) => (
          <TouchableOpacity
            key={type.id}
            style={styles.typeCard}
            onPress={() => handleSelectType(type)}
            activeOpacity={0.7}
          >
            <View style={styles.typeIconCircle}>
              <Ionicons name={type.icon} size={28} color="#ef4444" />
            </View>
            <Text style={styles.typeCardTitle}>{type.title}</Text>
            <Text style={styles.typeCardTitleUrdu}>{type.titleUrdu}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );

  // ===== RENDER INSTRUCTIONS =====
  const renderInstructions = () => {
    if (!selectedType) return null;
    const instructions = language === 'en' ? selectedType.instructions : selectedType.instructionsUrdu;

    return (
      <ScrollView contentContainerStyle={styles.instructionScrollContent} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.backRow} onPress={() => setStep('type_select')}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
          <Text style={styles.backText}>{language === 'en' ? 'Back' : 'واپس'}</Text>
        </TouchableOpacity>

        <View style={styles.instructionHeader}>
          <View style={styles.instructionIconCircle}>
            <Ionicons name={selectedType.icon} size={32} color="#ef4444" />
          </View>
          <Text style={styles.instructionTitle}>{selectedType.title}</Text>
          <Text style={styles.instructionTitleUrdu}>{selectedType.titleUrdu}</Text>
        </View>

        {/* Live tracking indicator */}
        {liveTrackingActive && (
          <View style={styles.liveIndicatorBar}>
            <Animated.View style={[styles.liveDotSmall, { opacity: liveBlinkAnim }]} />
            <Text style={styles.liveIndicatorText}>
              {language === 'en' ? 'Live location sharing active' : 'لائیو مقام شیئرنگ فعال'}
            </Text>
            <TouchableOpacity onPress={showShareAllOptions}>
              <Ionicons name="share-outline" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={styles.callButton}
          onPress={() => callNumber('1122')}
          activeOpacity={0.8}
        >
          <Ionicons name="call" size={20} color="#ef4444" />
          <Text style={styles.callButtonText}>Call 1122 Now</Text>
        </TouchableOpacity>

        {/* Instructions card */}
        <View style={styles.instructionsCard}>
          <View style={styles.instructionsCardHeader}>
            <Ionicons name="document-text" size={18} color="#ef4444" />
            <Text style={styles.instructionsCardTitle}>
              {language === 'en' ? 'Pre-Care Instructions' : 'ابتدائی ہدایات'}
            </Text>
          </View>
          {instructions.map((instruction, index) => (
            <View key={index} style={styles.instructionItem}>
              <View style={styles.instructionNumber}>
                <Text style={styles.instructionNumberText}>{index + 1}</Text>
              </View>
              <Text style={[styles.instructionText, language === 'ur' && styles.urduText]}>
                {instruction}
              </Text>
            </View>
          ))}
        </View>

        {/* Redirect button for blood */}
        {selectedType.redirectTo && (
          <TouchableOpacity
            style={styles.redirectButton}
            onPress={handleRedirectDonation}
            activeOpacity={0.8}
          >
            <Ionicons name="water" size={20} color="#fff" />
            <Text style={styles.redirectButtonText}>
              {language === 'en' ? 'Go to Blood Donation Section' : 'بلڈ ڈونیشن سیکشن میں جائیں'}
            </Text>
            <Ionicons name="arrow-forward" size={18} color="#fff" />
          </TouchableOpacity>
        )}

        {/* Nearest Hospitals */}
        <View style={styles.hospitalsSection}>
          <View style={styles.hospitalsSectionHeader}>
            <Ionicons name="business" size={18} color="#fff" />
            <Text style={styles.hospitalsSectionTitle}>
              {language === 'en' ? 'Nearest Hospitals' : 'قریب ترین ہسپتال'}
            </Text>
          </View>

          {hospitalLocationLoading && (
            <View style={styles.hospitalLoadingContainer}>
              <ActivityIndicator size="small" color="#fff" />
              <Text style={styles.hospitalLoadingText}>
                {language === 'en' ? 'Finding nearest hospitals...' : 'قریب ترین ہسپتال تلاش ہو رہے ہیں...'}
              </Text>
            </View>
          )}

          {!hospitalLocationLoading && nearestHospitals.map((hospital, index) => (
            <View key={hospital.id} style={styles.hospitalCard}>
              <View style={styles.hospitalInfo}>
                <View style={styles.hospitalNameRow}>
                  {userLat !== null && (
                    <View style={styles.hospitalRankBadge}>
                      <Text style={styles.hospitalRankText}>#{index + 1}</Text>
                    </View>
                  )}
                  <Text style={styles.hospitalName}>{hospital.name}</Text>
                </View>
                <View style={styles.hospitalMeta}>
                  <Ionicons name="location" size={12} color="rgba(255,255,255,0.6)" />
                  <Text style={styles.hospitalMetaText}>{hospital.distance}</Text>
                  <Ionicons name="time" size={12} color="rgba(255,255,255,0.6)" style={{ marginLeft: 10 }} />
                  <Text style={styles.hospitalMetaText}>{hospital.time}</Text>
                  {hospital.hasEmergency && (
                    <>
                      <View style={styles.emergencyDot} />
                      <Text style={styles.hospitalEmergencyText}>Emergency</Text>
                    </>
                  )}
                </View>
              </View>
              <View style={styles.hospitalActions}>
                <TouchableOpacity style={styles.hospitalCallButton} onPress={() => callNumber(hospital.phone)}>
                  <Ionicons name="call" size={16} color="#ef4444" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.hospitalMapButton} onPress={() => openHospitalMap(hospital)}>
                  <Ionicons name="navigate" size={16} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>
          ))}

          {!hospitalLocationLoading && userLat === null && (
            <TouchableOpacity style={styles.enableLocationBtn} onPress={fetchHospitalLocation} activeOpacity={0.8}>
              <Ionicons name="location-outline" size={16} color="#fff" />
              <Text style={styles.enableLocationText}>
                {language === 'en' ? 'Enable location for accurate distances' : 'درست فاصلوں کے لیے لوکیشن آن کریں'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* ===== EMERGENCY CONTACTS FROM DATABASE ===== */}
        {renderEmergencyContactsSection()}

        {/* Disclaimer */}
        <View style={styles.disclaimerBox}>
          <Ionicons name="information-circle" size={16} color="rgba(255,255,255,0.5)" />
          <Text style={styles.disclaimerBoxText}>
            {language === 'en'
              ? 'This is not a substitute for professional medical advice. Always call emergency services first. Distances are approximate based on your GPS location.'
              : 'یہ پیشہ ورانہ طبی مشورے کا متبادل نہیں ہے۔ ہمیشہ پہلے ایمرجنسی سروسز کو کال کریں۔ فاصلے آپ کے GPS مقام پر مبنی تخمینی ہیں۔'}
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <StatusBar barStyle="light-content" backgroundColor="#dc2626" />
      <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
        {/* TOP BAR */}
        <View style={styles.topBar}>
          <View style={styles.topBarLeft}>
            {liveTrackingActive && (
              <View style={styles.topBarLiveBadge}>
                <Animated.View style={[styles.topBarLiveDot, { opacity: liveBlinkAnim }]} />
                <Text style={styles.topBarLiveText}>LIVE</Text>
              </View>
            )}
          </View>
          <View style={styles.topBarRight}>
            <TouchableOpacity
              style={styles.langToggle}
              onPress={() => setLanguage(language === 'en' ? 'ur' : 'en')}
            >
              <Text style={styles.langToggleText}>
                {language === 'en' ? 'اردو' : 'English'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <Ionicons name="close" size={28} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Content */}
        {step === 'initial' && renderInitialScreen()}
        {step === 'type_select' && renderTypeSelection()}
        {step === 'instructions' && renderInstructions()}
      </Animated.View>

      {/* Modals */}
      {renderShareModal()}
      {renderAddContactModal()}
      {renderFetchingLocationOverlay()}
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#dc2626',
    paddingTop: Platform.OS === 'ios' ? 50 : 40,
  },

  // ===== TOP BAR =====
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 10 : 10,
    paddingBottom: 4,
    zIndex: 100,
  },
  topBarLeft: { flex: 1 },
  topBarRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  topBarLiveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 6,
  },
  topBarLiveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4ade80',
  },
  topBarLiveText: {
    color: '#4ade80',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },

  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  langToggle: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.2)',
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  langToggleText: { color: '#fff', fontSize: 14, fontWeight: '600' },

  // ===== CENTER CONTENT =====
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
  },
  warningIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(0,0,0,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emergencyTitle: { fontSize: 32, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  emergencySubtitle: { fontSize: 16, color: 'rgba(255,255,255,0.8)', marginBottom: 30 },

  // ===== CALL BUTTON =====
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 30,
    paddingVertical: 14,
    paddingHorizontal: 40,
    gap: 10,
    marginBottom: 12,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  callButtonText: { fontSize: 18, fontWeight: 'bold', color: '#ef4444' },

  // ===== SHARE LOCATION =====
  shareLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 30,
    paddingVertical: 14,
    paddingHorizontal: 40,
    gap: 10,
    marginBottom: 20,
    width: '100%',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  shareLocationButtonDone: {
    backgroundColor: 'rgba(34,197,94,0.3)',
    borderColor: 'rgba(34,197,94,0.6)',
  },
  shareLocationText: { fontSize: 16, fontWeight: '600', color: '#fff' },

  // ===== LIVE TRACKING CONTAINER =====
  liveTrackingContainer: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 20,
    padding: 14,
    marginBottom: 20,
    width: '100%',
    borderWidth: 2,
    borderColor: 'rgba(74,222,128,0.4)',
  },
  liveTrackingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    gap: 8,
  },
  liveDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#4ade80',
  },
  liveDotSmall: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4ade80',
  },
  liveTrackingText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#4ade80',
  },
  liveTrackingActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
  },
  liveShareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 14,
    gap: 6,
  },
  liveShareText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  liveStopBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(239,68,68,0.3)',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.5)',
  },
  liveStopText: { color: '#fca5a5', fontSize: 14, fontWeight: '600' },

  // ===== LIVE INDICATOR BAR =====
  liveIndicatorBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginBottom: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(74,222,128,0.3)',
  },
  liveIndicatorText: {
    flex: 1,
    color: '#4ade80',
    fontSize: 13,
    fontWeight: '600',
  },

  // ===== SELECT TYPE BUTTON =====
  selectTypeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 24,
    width: '100%',
  },
  selectTypeText: { flex: 1, fontSize: 15, fontWeight: '600', color: '#ef4444' },

  // ===== QUICK NUMBERS =====
  quickNumbersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
  },
  quickNumberItem: { alignItems: 'center', width: '23%' },
  quickNumberIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  quickNumberLabel: { fontSize: 11, color: 'rgba(255,255,255,0.7)', marginBottom: 2 },
  quickNumberValue: { fontSize: 16, fontWeight: 'bold', color: '#fff' },

  disclaimer: { fontSize: 12, color: 'rgba(255,255,255,0.5)', textAlign: 'center', marginTop: 8 },

  // ===== TYPE SELECTION =====
  typeScrollContent: { padding: 20, paddingTop: 10 },
  backRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 6 },
  backText: { fontSize: 16, color: '#fff', fontWeight: '600' },
  typeTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 4 },
  typeSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginBottom: 24 },
  typeGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12 },
  typeCard: {
    width: '48%',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  typeIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  typeCardTitle: { fontSize: 14, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginBottom: 2 },
  typeCardTitleUrdu: { fontSize: 13, color: 'rgba(255,255,255,0.7)', textAlign: 'center' },

  // ===== INSTRUCTIONS =====
  instructionScrollContent: { padding: 20, paddingTop: 10 },
  instructionHeader: { alignItems: 'center', marginBottom: 20 },
  instructionIconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  instructionTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 2 },
  instructionTitleUrdu: { fontSize: 16, color: 'rgba(255,255,255,0.7)' },

  instructionsCard: {
    backgroundColor: 'rgba(0,0,0,0.15)',
    borderRadius: 16,
    padding: 18,
    marginTop: 16,
    marginBottom: 16,
  },
  instructionsCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },
  instructionsCardTitle: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  instructionItem: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12, gap: 12 },
  instructionNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  instructionNumberText: { fontSize: 12, fontWeight: 'bold', color: '#fff' },
  instructionText: { flex: 1, fontSize: 14, color: 'rgba(255,255,255,0.9)', lineHeight: 20 },
  urduText: { textAlign: 'right', fontFamily: Platform.OS === 'ios' ? undefined : 'sans-serif' },

  redirectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  redirectButtonText: { flex: 1, fontSize: 14, fontWeight: '600', color: '#fff' },

  // ===== HOSPITALS =====
  hospitalsSection: { marginBottom: 20 },
  hospitalsSectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  hospitalsSectionTitle: { fontSize: 17, fontWeight: 'bold', color: '#fff' },
  hospitalLoadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.15)',
    borderRadius: 14,
    padding: 16,
    gap: 10,
    marginBottom: 8,
  },
  hospitalLoadingText: { fontSize: 13, color: 'rgba(255,255,255,0.7)', fontWeight: '500' },
  hospitalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(0,0,0,0.15)',
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
  },
  hospitalInfo: { flex: 1 },
  hospitalNameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  hospitalRankBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  hospitalRankText: { fontSize: 10, fontWeight: '800', color: '#fff' },
  hospitalName: { fontSize: 15, fontWeight: '600', color: '#fff', flex: 1 },
  hospitalMeta: { flexDirection: 'row', alignItems: 'center' },
  hospitalMetaText: { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginLeft: 4 },
  emergencyDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#fbbf24', marginLeft: 10, marginRight: 4 },
  hospitalEmergencyText: { fontSize: 11, color: '#fbbf24', fontWeight: '600' },
  hospitalActions: { flexDirection: 'row', gap: 8 },
  hospitalCallButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  hospitalMapButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  enableLocationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  enableLocationText: { fontSize: 13, color: 'rgba(255,255,255,0.8)', fontWeight: '500' },

  // ===== CONTACTS SECTION =====
  contactsSection: { marginBottom: 20 },
  contactsSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  contactsSectionLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  contactsSectionTitle: { fontSize: 17, fontWeight: 'bold', color: '#fff' },
  shareAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 4,
  },
  shareAllText: { color: '#fff', fontSize: 12, fontWeight: '600' },

  noContactsBox: {
    backgroundColor: 'rgba(0,0,0,0.15)',
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    marginBottom: 10,
  },
  noContactsText: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 10,
    textAlign: 'center',
  },
  noContactsSubtext: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 18,
  },

  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.15)',
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
  },
  contactAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  contactAvatarText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
  contactInfo: { flex: 1 },
  contactName: { fontSize: 14, fontWeight: '600', color: '#fff', marginBottom: 2 },
  contactPhone: { fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  contactActions: { flexDirection: 'row', gap: 8 },
  contactCallBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  contactShareBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },

  addContactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    paddingVertical: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    borderStyle: 'dashed',
    marginBottom: 8,
  },
  addContactButtonText: { color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: '500' },

  manageContactsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    gap: 6,
  },
  manageContactsText: { color: 'rgba(255,255,255,0.5)', fontSize: 12, fontWeight: '500' },

  // ===== DISCLAIMER BOX =====
  disclaimerBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  disclaimerBoxText: { flex: 1, fontSize: 12, color: 'rgba(255,255,255,0.5)', lineHeight: 18 },

  // ===== SHARE MODAL =====
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  shareModalCard: {
    backgroundColor: '#b91c1c',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 340,
  },
  shareModalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 4,
  },
  shareModalSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    marginBottom: 20,
  },
  shareOptionWhatsApp: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#25D366',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    gap: 14,
  },
  shareOptionSMS: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    gap: 14,
  },
  shareOptionTextContainer: { flex: 1 },
  shareOptionTitle: { fontSize: 16, fontWeight: '700', color: '#fff' },
  shareOptionDesc: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  shareModalCancel: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  shareModalCancelText: { color: 'rgba(255,255,255,0.6)', fontSize: 15, fontWeight: '600' },

  // ===== ADD CONTACT MODAL =====
  addContactCard: {
    backgroundColor: '#b91c1c',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 340,
  },
  addContactTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
  },
  addContactLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 6,
    marginTop: 10,
  },
  addContactInput: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: '#fff',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  addContactButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    gap: 12,
  },
  addContactCancelBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  addContactCancelText: { color: 'rgba(255,255,255,0.7)', fontSize: 15, fontWeight: '600' },
  addContactSaveBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  addContactSaveText: { color: '#ef4444', fontSize: 15, fontWeight: '700' },

  // ===== FETCHING LOCATION OVERLAY =====
  fetchingLocationCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    width: '100%',
    maxWidth: 300,
  },
  fetchingLocationText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a2e',
    marginTop: 16,
    textAlign: 'center',
  },
  fetchingLocationSubtext: {
    fontSize: 13,
    color: '#888',
    marginTop: 6,
    textAlign: 'center',
  },
});

export default EmergencyScreen;