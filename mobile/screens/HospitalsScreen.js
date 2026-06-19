import React, { useState, useMemo, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
  Alert,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useAuth } from '../context/AuthContext';

// ── Translations ──
const translations = {
  en: {
    appName: 'LHRSEHAT',
    defaultCity: 'Lahore',
    locationActive: 'Location active',
    pageTitle: 'Nearby Hospitals',
    detectingLocation: 'Detecting location...',
    sortedByDistance: 'Sorted by your distance',
    locationLoading: 'Getting your GPS location for accurate distances...',
    locationDenied: 'Location permission denied. Distances not available.',
    locationFailed: 'Could not get your location. Please try again.',
    retry: 'Retry',
    locationDetected: 'Location detected • Hospitals sorted by nearest',
    searchPlaceholder: 'Search hospitals, specialties...',
    hospitalsFound: 'hospital',
    hospitalsFoundPlural: 'hospitals',
    found: 'found',
    clearFilter: 'Clear filter',
    nearest: 'Nearest',
    secondNearest: '2nd Nearest',
    thirdNearest: '3rd Nearest',
    verified: 'Verified',
    specialties: 'Specialties:',
    getDirections: 'Get Directions',
    noHospitals: 'No hospitals found',
    tryChanging: 'Try changing your search or filter',
    clearAll: 'Clear all filters',
    disclaimer:
      'Distances are calculated from your current GPS location with road correction for Lahore city. Travel time estimated based on average Lahore traffic conditions. Tap "Get Directions" for exact Google Maps route.',
    emergencyTitle: '🚨 Medical Emergency',
    emergencyMsg:
      'If this is a life-threatening emergency:\n\n📞 Call Rescue 1122\n📞 Call Edhi 115\n\nNearest emergency hospital will be shown.',
    cancel: 'Cancel',
    call1122: 'Call 1122',
    error: 'Error',
    errMaps: 'Could not open Google Maps',
    errPhone: 'Could not open phone dialer',
    // Specialties
    all: 'All',
    emergency: 'Emergency',
    cardiology: 'Cardiology',
    neurology: 'Neurology',
    orthopedic: 'Orthopedic',
    oncology: 'Oncology',
    pediatrics: 'Pediatrics',
    gynecology: 'Gynecology',
    urology: 'Urology',
    ent: 'ENT',
    dermatology: 'Dermatology',
    psychiatry: 'Psychiatry',
    dental: 'Dental',
    eye: 'Eye',
    general: 'General',
    // Types
    government: 'Government',
    private: 'Private',
    trust: 'Trust',
    // Units
    min: 'min',
    hr: 'hr',
    lessThan1Min: '< 1 min',
  },
  ur: {
    appName: 'لاہور صحت',
    defaultCity: 'لاہور',
    locationActive: 'مقام فعال',
    pageTitle: 'قریبی ہسپتال',
    detectingLocation: 'مقام کا پتہ لگایا جا رہا ہے...',
    sortedByDistance: 'آپ کے فاصلے کے مطابق ترتیب',
    locationLoading: 'درست فاصلے کے لیے آپ کا GPS مقام حاصل کیا جا رہا ہے...',
    locationDenied: 'مقام کی اجازت مسترد۔ فاصلے دستیاب نہیں۔',
    locationFailed: 'آپ کا مقام حاصل نہیں ہو سکا۔ دوبارہ کوشش کریں۔',
    retry: 'دوبارہ کوشش',
    locationDetected: 'مقام مل گیا • ہسپتال قریب ترین کے مطابق ترتیب',
    searchPlaceholder: 'ہسپتال، خصوصیات تلاش کریں...',
    hospitalsFound: 'ہسپتال',
    hospitalsFoundPlural: 'ہسپتال',
    found: 'ملے',
    clearFilter: 'فلٹر صاف کریں',
    nearest: 'سب سے قریب',
    secondNearest: 'دوسرا قریب ترین',
    thirdNearest: 'تیسرا قریب ترین',
    verified: 'تصدیق شدہ',
    specialties: 'خصوصیات:',
    getDirections: 'سمت حاصل کریں',
    noHospitals: 'کوئی ہسپتال نہیں ملا',
    tryChanging: 'تلاش یا فلٹر تبدیل کریں',
    clearAll: 'تمام فلٹرز صاف کریں',
    disclaimer:
      'فاصلے آپ کے موجودہ GPS مقام سے لاہور شہر کے لیے روڈ کریکشن کے ساتھ شمار کیے جاتے ہیں۔ سفر کا وقت اوسط لاہور ٹریفک کے مطابق ہے۔ صحیح راستے کے لیے "سمت حاصل کریں" پر ٹیپ کریں۔',
    emergencyTitle: '🚨 طبی ایمرجنسی',
    emergencyMsg:
      'اگر یہ زندگی کا خطرہ ہے:\n\n📞 ریسکیو 1122 کو کال کریں\n📞 ایدھی 115 کو کال کریں\n\nقریب ترین ایمرجنسی ہسپتال دکھایا جائے گا۔',
    cancel: 'منسوخ',
    call1122: '1122 پر کال کریں',
    error: 'خرابی',
    errMaps: 'گوگل میپس نہیں کھل سکا',
    errPhone: 'فون ڈائلر نہیں کھل سکا',
    // Specialties
    all: 'تمام',
    emergency: 'ایمرجنسی',
    cardiology: 'امراض قلب',
    neurology: 'اعصابی امراض',
    orthopedic: 'ہڈیوں کے امراض',
    oncology: 'کینسر',
    pediatrics: 'اطفال',
    gynecology: 'خواتین',
    urology: 'یورالوجی',
    ent: 'ناک کان گلا',
    dermatology: 'جلدی امراض',
    psychiatry: 'نفسیات',
    dental: 'دانتوں کے',
    eye: 'آنکھیں',
    general: 'جنرل',
    // Types
    government: 'سرکاری',
    private: 'پرائیویٹ',
    trust: 'ٹرسٹ',
    // Units
    min: 'منٹ',
    hr: 'گھنٹہ',
    lessThan1Min: '< 1 منٹ',
  },
};

// Specialty key mapping (English ID → translation key)
const SPECIALTY_KEYS = [
  { id: 'All', key: 'all' },
  { id: 'Emergency', key: 'emergency' },
  { id: 'Cardiology', key: 'cardiology' },
  { id: 'Neurology', key: 'neurology' },
  { id: 'Orthopedic', key: 'orthopedic' },
  { id: 'Oncology', key: 'oncology' },
  { id: 'Pediatrics', key: 'pediatrics' },
  { id: 'Gynecology', key: 'gynecology' },
  { id: 'Urology', key: 'urology' },
  { id: 'ENT', key: 'ent' },
  { id: 'Dermatology', key: 'dermatology' },
  { id: 'Psychiatry', key: 'psychiatry' },
  { id: 'Dental', key: 'dental' },
  { id: 'Eye', key: 'eye' },
  { id: 'General', key: 'general' },
];

const TYPE_KEYS = {
  Government: 'government',
  Private: 'private',
  Trust: 'trust',
};

const LAHORE_HOSPITALS = [
  {
    id: '1',
    name: 'Services Hospital Lahore',
    urduName: 'سروسز ہسپتال لاہور',
    type: 'Government',
    rating: 4.5,
    is24x7: true,
    isVerified: true,
    phone: '042-99203402',
    address: 'Jail Road, Shadman, Lahore',
    urduAddress: 'جیل روڈ، شادمان، لاہور',
    area: 'Shadman',
    urduArea: 'شادمان',
    specialties: ['Emergency', 'Cardiology', 'Neurology', 'Orthopedic', 'General'],
    coordinates: { lat: 31.5409, lng: 74.3323 },
  },
  {
    id: '2',
    name: 'Mayo Hospital Lahore',
    urduName: 'میو ہسپتال لاہور',
    type: 'Government',
    rating: 4.3,
    is24x7: true,
    isVerified: true,
    phone: '042-99211137',
    address: 'Neela Gumbad, Anarkali, Lahore',
    urduAddress: 'نیلا گنبد، انارکلی، لاہور',
    area: 'Anarkali',
    urduArea: 'انارکلی',
    specialties: ['Emergency', 'General', 'Orthopedic', 'Pediatrics', 'Gynecology'],
    coordinates: { lat: 31.572, lng: 74.329 },
  },
  {
    id: '3',
    name: 'Jinnah Hospital Lahore',
    urduName: 'جناح ہسپتال لاہور',
    type: 'Government',
    rating: 4.2,
    is24x7: true,
    isVerified: true,
    phone: '042-99231401',
    address: 'Canal Road, Faisal Town, Lahore',
    urduAddress: 'کینال روڈ، فیصل ٹاؤن، لاہور',
    area: 'Faisal Town',
    urduArea: 'فیصل ٹاؤن',
    specialties: ['Emergency', 'Cardiology', 'Neurology', 'Urology', 'General'],
    coordinates: { lat: 31.5127, lng: 74.352 },
  },
  {
    id: '4',
    name: 'Punjab Institute of Cardiology',
    urduName: 'پنجاب انسٹیٹیوٹ آف کارڈیالوجی',
    type: 'Government',
    rating: 4.6,
    is24x7: true,
    isVerified: true,
    phone: '042-99203051',
    address: 'Jail Road, Lahore',
    urduAddress: 'جیل روڈ، لاہور',
    area: 'Jail Road',
    urduArea: 'جیل روڈ',
    specialties: ['Cardiology', 'Emergency'],
    coordinates: { lat: 31.5401, lng: 74.335 },
  },
  {
    id: '5',
    name: 'Shaukat Khanum Hospital',
    urduName: 'شوکت خانم ہسپتال',
    type: 'Private',
    rating: 4.8,
    is24x7: true,
    isVerified: true,
    phone: '042-35905000',
    address: '7A Block R-3, Johar Town, Lahore',
    urduAddress: '7A بلاک R-3، جوہر ٹاؤن، لاہور',
    area: 'Johar Town',
    urduArea: 'جوہر ٹاؤن',
    specialties: ['Oncology', 'Emergency', 'General'],
    coordinates: { lat: 31.4697, lng: 74.2728 },
  },
  {
    id: '6',
    name: 'Doctors Hospital Lahore',
    urduName: 'ڈاکٹرز ہسپتال لاہور',
    type: 'Private',
    rating: 4.7,
    is24x7: true,
    isVerified: true,
    phone: '042-35761999',
    address: '152-G/1, Canal Bank, Johar Town, Lahore',
    urduAddress: '152-G/1، کینال بینک، جوہر ٹاؤن، لاہور',
    area: 'Johar Town',
    urduArea: 'جوہر ٹاؤن',
    specialties: ['Emergency', 'Cardiology', 'Neurology', 'Orthopedic', 'Pediatrics', 'Gynecology'],
    coordinates: { lat: 31.4804, lng: 74.2763 },
  },
  {
    id: '7',
    name: 'Hameed Latif Hospital',
    urduName: 'حمید لطیف ہسپتال',
    type: 'Private',
    rating: 4.4,
    is24x7: true,
    isVerified: true,
    phone: '042-35752000',
    address: '14 Abubakar Block, Garden Town, Lahore',
    urduAddress: '14 ابوبکر بلاک، گارڈن ٹاؤن، لاہور',
    area: 'Garden Town',
    urduArea: 'گارڈن ٹاؤن',
    specialties: ['Emergency', 'General', 'Gynecology', 'Pediatrics', 'ENT'],
    coordinates: { lat: 31.518, lng: 74.341 },
  },
  {
    id: '8',
    name: 'Ittefaq Hospital',
    urduName: 'اتفاق ہسپتال',
    type: 'Trust',
    rating: 4.3,
    is24x7: true,
    isVerified: true,
    phone: '042-35761061',
    address: 'Model Town, Lahore',
    urduAddress: 'ماڈل ٹاؤن، لاہور',
    area: 'Model Town',
    urduArea: 'ماڈل ٹاؤن',
    specialties: ['Emergency', 'General', 'Orthopedic', 'Urology', 'Dental'],
    coordinates: { lat: 31.4835, lng: 74.3155 },
  },
  {
    id: '9',
    name: 'Sheikh Zayed Hospital',
    urduName: 'شیخ زید ہسپتال',
    type: 'Government',
    rating: 4.1,
    is24x7: true,
    isVerified: true,
    phone: '042-35862067',
    address: 'University Avenue, New Campus, Lahore',
    urduAddress: 'یونیورسٹی ایونیو، نیو کیمپس، لاہور',
    area: 'Canal Road',
    urduArea: 'کینال روڈ',
    specialties: ['Emergency', 'General', 'Neurology', 'Cardiology', 'Dermatology'],
    coordinates: { lat: 31.4947, lng: 74.306 },
  },
  {
    id: '10',
    name: 'Gangaram Hospital',
    urduName: 'گنگا رام ہسپتال',
    type: 'Trust',
    rating: 4.0,
    is24x7: true,
    isVerified: true,
    phone: '042-99211142',
    address: 'Queens Road, Lahore',
    urduAddress: 'کوئنز روڈ، لاہور',
    area: 'Mall Road',
    urduArea: 'مال روڈ',
    specialties: ['Emergency', 'General', 'Eye', 'ENT', 'Psychiatry'],
    coordinates: { lat: 31.5615, lng: 74.3265 },
  },
  {
    id: '11',
    name: 'National Hospital Lahore',
    urduName: 'نیشنل ہسپتال لاہور',
    type: 'Private',
    rating: 4.5,
    is24x7: true,
    isVerified: true,
    phone: '042-35691571',
    address: 'Civic Centre, Barkat Market, Garden Town, Lahore',
    urduAddress: 'سوک سینٹر، برکت مارکیٹ، گارڈن ٹاؤن، لاہور',
    area: 'Garden Town',
    urduArea: 'گارڈن ٹاؤن',
    specialties: ['Emergency', 'General', 'Cardiology', 'Pediatrics', 'Gynecology'],
    coordinates: { lat: 31.5165, lng: 74.3398 },
  },
  {
    id: '12',
    name: 'Fatima Memorial Hospital',
    urduName: 'فاطمہ میموریل ہسپتال',
    type: 'Trust',
    rating: 4.4,
    is24x7: true,
    isVerified: true,
    phone: '042-35748881',
    address: 'Shadman, Lahore',
    urduAddress: 'شادمان، لاہور',
    area: 'Shadman',
    urduArea: 'شادمان',
    specialties: ['Emergency', 'General', 'Gynecology', 'Pediatrics', 'Orthopedic'],
    coordinates: { lat: 31.5355, lng: 74.334 },
  },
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
  const straightLineKm = R * c;
  const ROAD_FACTOR = 1.45;
  return straightLineKm * ROAD_FACTOR;
}

function formatDistance(km) {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

const HospitalsScreen = ({ navigation }) => {
  const { user, unreadNotifications = 0 } = useAuth();
  const [language, setLanguage] = useState('en');
  const t = translations[language];
  const toggleLanguage = () => setLanguage((p) => (p === 'en' ? 'ur' : 'en'));

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [userLat, setUserLat] = useState(null);
  const [userLng, setUserLng] = useState(null);
  const [locationLoading, setLocationLoading] = useState(true);
  const [locationError, setLocationError] = useState(null);

  const estimateTime = useCallback(
    (distanceKm) => {
      let avgSpeed;
      if (distanceKm < 3) avgSpeed = 18;
      else if (distanceKm < 8) avgSpeed = 22;
      else avgSpeed = 28;

      const minutes = Math.round((distanceKm / avgSpeed) * 60);
      if (minutes < 1) return t.lessThan1Min;
      if (minutes >= 60) {
        const hrs = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return mins > 0 ? `${hrs} ${t.hr} ${mins} ${t.min}` : `${hrs} ${t.hr}`;
      }
      return `${minutes} ${t.min}`;
    },
    [t]
  );

  const fetchLocation = useCallback(async () => {
    try {
      setLocationLoading(true);
      setLocationError(null);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocationError(t.locationDenied);
        setLocationLoading(false);
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setUserLat(loc.coords.latitude);
      setUserLng(loc.coords.longitude);
    } catch (error) {
      console.log('❌ Location Error:', error);
      setLocationError(t.locationFailed);
    } finally {
      setLocationLoading(false);
    }
  }, [t]);

  useEffect(() => {
    fetchLocation();
  }, []);

  const sortedHospitals = useMemo(() => {
    const hasLocation = userLat !== null && userLng !== null;

    const hospitalsWithDist = LAHORE_HOSPITALS.map((hospital) => {
      if (hasLocation) {
        const distKm = getDistanceFromLatLonInKm(
          userLat,
          userLng,
          hospital.coordinates.lat,
          hospital.coordinates.lng
        );
        return {
          ...hospital,
          distanceKm: distKm,
          distanceDisplay: formatDistance(distKm),
          timeDisplay: estimateTime(distKm),
        };
      }
      return {
        ...hospital,
        distanceKm: 999999,
        distanceDisplay: '—',
        timeDisplay: '—',
      };
    });

    hospitalsWithDist.sort((a, b) => a.distanceKm - b.distanceKm);
    return hospitalsWithDist;
  }, [userLat, userLng, estimateTime]);

  const filteredHospitals = useMemo(() => {
    let results = sortedHospitals;

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      results = results.filter(
        (h) =>
          h.name.toLowerCase().includes(query) ||
          h.urduName.includes(query) ||
          h.area.toLowerCase().includes(query) ||
          h.specialties.some((s) => s.toLowerCase().includes(query))
      );
    }

    if (selectedSpecialty !== 'All') {
      results = results.filter((h) => h.specialties.includes(selectedSpecialty));
    }

    return results;
  }, [searchQuery, selectedSpecialty, sortedHospitals]);

  const openGoogleMaps = (hospital) => {
    let url;
    if (userLat !== null && userLng !== null) {
      url = `https://www.google.com/maps/dir/?api=1&origin=${userLat},${userLng}&destination=${hospital.coordinates.lat},${hospital.coordinates.lng}&travelmode=driving`;
    } else {
      url = `https://www.google.com/maps/dir/?api=1&destination=${hospital.coordinates.lat},${hospital.coordinates.lng}&travelmode=driving`;
    }
    Linking.openURL(url).catch(() => Alert.alert(t.error, t.errMaps));
  };

  const callHospital = (phone) => {
    Linking.openURL(`tel:${phone}`).catch(() => Alert.alert(t.error, t.errPhone));
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'Government': return '#3b82f6';
      case 'Private': return '#8b5cf6';
      case 'Trust': return '#f59e0b';
      default: return '#888';
    }
  };

  const getSpecialtyLabel = (specId) => {
    const found = SPECIALTY_KEYS.find((s) => s.id === specId);
    return found ? t[found.key] : specId;
  };

  const getTypeLabel = (type) => t[TYPE_KEYS[type]] || type;

  const getHospitalName = (h) => (language === 'en' ? h.name : h.urduName);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d9488" />

      {/* ===== HEADER (matches HomeScreen) ===== */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerLogo}>
            <Text style={styles.headerLogoText}>L</Text>
          </View>
          <View>
            <Text style={styles.headerTitle}>{t.appName}</Text>
            <View style={styles.headerLocationRow}>
              <Ionicons name="location-sharp" size={12} color="rgba(255,255,255,0.7)" />
              <Text style={styles.headerLocation}>
                {userLat !== null ? t.locationActive : (user?.area || t.defaultCity)}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.headerRight}>
          {/* Language Toggle (same as HomeScreen) */}
          <TouchableOpacity style={styles.langButton} onPress={toggleLanguage} activeOpacity={0.7}>
            <Ionicons name="language" size={14} color="#fff" />
            <Text style={styles.langButtonText}>
              {language === 'en' ? 'اردو' : 'EN'}
            </Text>
          </TouchableOpacity>

          {/* Notification Bell — working, real count */}
          <TouchableOpacity
            style={styles.headerIconButton}
            onPress={() => navigation.navigate('Notifications')}
          >
            <Ionicons name="notifications" size={20} color="#fff" />
            {unreadNotifications > 0 && (
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>
                  {unreadNotifications > 9 ? '9+' : unreadNotifications}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* ===== TITLE ===== */}
      <View style={styles.titleSection}>
        <Text style={styles.pageTitle}>{t.pageTitle}</Text>
        <View style={styles.titleLocationRow}>
          <Ionicons name="location" size={14} color="#0d9488" />
          <Text style={styles.titleLocation}>
            {locationLoading
              ? t.detectingLocation
              : userLat !== null
              ? t.sortedByDistance
              : t.defaultCity}
          </Text>
        </View>
      </View>

      {/* ===== LOCATION LOADING BANNER ===== */}
      {locationLoading && (
        <View style={styles.locationBanner}>
          <ActivityIndicator size="small" color="#0d9488" />
          <Text style={styles.locationBannerText}>{t.locationLoading}</Text>
        </View>
      )}

      {/* ===== LOCATION ERROR BANNER ===== */}
      {!locationLoading && locationError && (
        <View style={styles.locationErrorBanner}>
          <Ionicons name="warning-outline" size={16} color="#f59e0b" />
          <Text style={styles.locationErrorText}>{locationError}</Text>
          <TouchableOpacity onPress={fetchLocation}>
            <Text style={styles.retryText}>{t.retry}</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* ===== LOCATION SUCCESS BANNER ===== */}
      {!locationLoading && userLat !== null && (
        <View style={styles.locationSuccessBanner}>
          <Ionicons name="checkmark-circle" size={16} color="#0d9488" />
          <Text style={styles.locationSuccessText}>{t.locationDetected}</Text>
          <TouchableOpacity onPress={fetchLocation}>
            <Ionicons name="refresh" size={16} color="#0d9488" />
          </TouchableOpacity>
        </View>
      )}

      {/* ===== SEARCH + FILTER ===== */}
      <View style={styles.searchRow}>
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder={t.searchPlaceholder}
            placeholderTextColor="#aaa"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#ccc" />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[styles.filterButton, showFilters && styles.filterButtonActive]}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Ionicons name="options-outline" size={22} color={showFilters ? '#fff' : '#555'} />
        </TouchableOpacity>
      </View>

      {/* ===== SPECIALTY FILTERS ===== */}
      {showFilters && (
        <View style={styles.filtersContainer}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersScroll}
          >
            {SPECIALTY_KEYS.map((spec) => (
              <TouchableOpacity
                key={spec.id}
                style={[
                  styles.filterChip,
                  selectedSpecialty === spec.id && styles.filterChipActive,
                ]}
                onPress={() => setSelectedSpecialty(spec.id)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    selectedSpecialty === spec.id && styles.filterChipTextActive,
                  ]}
                >
                  {t[spec.key]}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* ===== RESULTS COUNT ===== */}
      <View style={styles.resultsBar}>
        <Text style={styles.resultsCount}>
          {filteredHospitals.length} {filteredHospitals.length !== 1 ? t.hospitalsFoundPlural : t.hospitalsFound} {t.found}
        </Text>
        {selectedSpecialty !== 'All' && (
          <TouchableOpacity onPress={() => setSelectedSpecialty('All')}>
            <Text style={styles.clearFilter}>{t.clearFilter}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* ===== HOSPITAL LIST ===== */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {filteredHospitals.map((hospital, index) => (
          <View key={hospital.id} style={styles.hospitalCard}>
            {/* Nearby Rank Badge */}
            {userLat !== null && index < 3 && (
              <View style={styles.nearbyRankBadge}>
                <Ionicons name="location" size={10} color="#fff" />
                <Text style={styles.nearbyRankText}>
                  {index === 0 ? t.nearest : index === 1 ? t.secondNearest : t.thirdNearest}
                </Text>
              </View>
            )}

            {/* Top Row */}
            <View style={styles.hospitalTopRow}>
              <View style={styles.hospitalNameRow}>
                <Text style={styles.hospitalName}>{getHospitalName(hospital)}</Text>
                {hospital.isVerified && (
                  <View style={styles.verifiedBadge}>
                    <Text style={styles.verifiedText}>{t.verified}</Text>
                  </View>
                )}
              </View>
              <View style={styles.distanceContainer}>
                <View style={styles.distanceRow}>
                  <Ionicons name="navigate-circle-outline" size={14} color="#0d9488" />
                  <Text style={styles.distanceText}>{hospital.distanceDisplay}</Text>
                </View>
                <View style={styles.distanceRow}>
                  <Ionicons name="time-outline" size={14} color="#888" />
                  <Text style={styles.timeText}>{hospital.timeDisplay}</Text>
                </View>
              </View>
            </View>

            {/* Rating + Type Row */}
            <View style={styles.ratingRow}>
              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={14} color="#f59e0b" />
                <Text style={styles.ratingText}>{hospital.rating}</Text>
              </View>
              {hospital.is24x7 && (
                <View style={styles.badge24x7}>
                  <Text style={styles.badge24x7Text}>24/7</Text>
                </View>
              )}
              <View style={[styles.typeBadge, { backgroundColor: getTypeColor(hospital.type) + '15' }]}>
                <Text style={[styles.typeBadgeText, { color: getTypeColor(hospital.type) }]}>
                  {getTypeLabel(hospital.type)}
                </Text>
              </View>
            </View>

            {/* Specialties */}
            <Text style={styles.specialtiesLabel}>{t.specialties}</Text>
            <View style={styles.specialtiesRow}>
              {hospital.specialties.slice(0, 4).map((spec) => (
                <View key={spec} style={styles.specialtyChip}>
                  <Text style={styles.specialtyChipText}>{getSpecialtyLabel(spec)}</Text>
                </View>
              ))}
              {hospital.specialties.length > 4 && (
                <View style={styles.specialtyChipMore}>
                  <Text style={styles.specialtyChipMoreText}>
                    +{hospital.specialties.length - 4}
                  </Text>
                </View>
              )}
            </View>

            {/* Actions */}
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.directionsButton}
                onPress={() => openGoogleMaps(hospital)}
                activeOpacity={0.7}
              >
                <Ionicons name="navigate" size={16} color="#fff" />
                <Text style={styles.directionsButtonText}>{t.getDirections}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.callButton}
                onPress={() => callHospital(hospital.phone)}
                activeOpacity={0.7}
              >
                <Ionicons name="call" size={18} color="#0d9488" />
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* No Results */}
        {filteredHospitals.length === 0 && (
          <View style={styles.noResults}>
            <Ionicons name="medical-outline" size={48} color="#ddd" />
            <Text style={styles.noResultsTitle}>{t.noHospitals}</Text>
            <Text style={styles.noResultsText}>{t.tryChanging}</Text>
            <TouchableOpacity
              onPress={() => {
                setSearchQuery('');
                setSelectedSpecialty('All');
              }}
            >
              <Text style={styles.noResultsClear}>{t.clearAll}</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Disclaimer */}
        <View style={styles.disclaimer}>
          <Ionicons name="information-circle-outline" size={18} color="#888" />
          <Text style={styles.disclaimerText}>{t.disclaimer}</Text>
        </View>

        <View style={{ height: 100 }} />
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
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerLogo: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
    marginRight: 10,
  },
  headerLogoText: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff', letterSpacing: 1 },
  headerLocationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  headerLocation: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginLeft: 3 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },

  // Language Button (same as HomeScreen)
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

  headerIconButton: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center', alignItems: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute', top: 2, right: 2,
    backgroundColor: '#ef4444',
    minWidth: 18, height: 18, borderRadius: 9,
    justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: 4,
  },
  notificationBadgeText: { color: '#fff', fontSize: 9, fontWeight: 'bold' },

  // ===== TITLE =====
  titleSection: {
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  pageTitle: { fontSize: 22, fontWeight: 'bold', color: '#1a1a2e', marginBottom: 4 },
  titleLocationRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  titleLocation: { fontSize: 13, color: '#0d9488', fontWeight: '500' },

  // ===== LOCATION BANNERS =====
  locationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0fdfa',
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#99f6e4',
  },
  locationBannerText: { fontSize: 13, color: '#0d9488', fontWeight: '500' },
  locationErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fffbeb',
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#fde68a',
  },
  locationErrorText: { flex: 1, fontSize: 12, color: '#92400e' },
  retryText: { fontSize: 13, color: '#0d9488', fontWeight: '700' },
  locationSuccessBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0fdfa',
    paddingVertical: 8,
    paddingHorizontal: 16,
    gap: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#99f6e4',
  },
  locationSuccessText: { flex: 1, fontSize: 12, color: '#0d9488', fontWeight: '500' },

  // ===== SEARCH =====
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
    backgroundColor: '#fff',
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  searchInput: { flex: 1, fontSize: 15, color: '#333' },
  filterButton: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 1, borderColor: '#e5e7eb',
  },
  filterButtonActive: { backgroundColor: '#0d9488', borderColor: '#0d9488' },

  // ===== FILTERS =====
  filtersContainer: {
    backgroundColor: '#fff',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  filtersScroll: { paddingHorizontal: 16, gap: 8 },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterChipActive: { backgroundColor: '#0d9488', borderColor: '#0d9488' },
  filterChipText: { fontSize: 13, fontWeight: '500', color: '#555' },
  filterChipTextActive: { color: '#fff', fontWeight: '600' },

  // ===== RESULTS BAR =====
  resultsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  resultsCount: { fontSize: 13, color: '#888' },
  clearFilter: { fontSize: 13, color: '#ef4444', fontWeight: '600' },

  scrollContent: { paddingHorizontal: 16 },

  // ===== HOSPITAL CARD =====
  hospitalCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  nearbyRankBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#0d9488',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    gap: 4,
    marginBottom: 8,
  },
  nearbyRankText: { fontSize: 10, fontWeight: '700', color: '#fff' },
  hospitalTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  hospitalNameRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginRight: 10,
  },
  hospitalName: { fontSize: 16, fontWeight: 'bold', color: '#1a1a2e' },
  verifiedBadge: {
    backgroundColor: '#f0fdfa',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#99f6e4',
  },
  verifiedText: { fontSize: 10, fontWeight: '700', color: '#0d9488' },
  distanceContainer: { alignItems: 'flex-end', gap: 2 },
  distanceRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  distanceText: { fontSize: 13, fontWeight: '600', color: '#0d9488' },
  timeText: { fontSize: 12, color: '#888' },

  // ===== RATING ROW =====
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  ratingContainer: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { fontSize: 14, fontWeight: '700', color: '#333' },
  badge24x7: {
    backgroundColor: '#fef2f2',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  badge24x7Text: { fontSize: 11, fontWeight: '700', color: '#ef4444' },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
  typeBadgeText: { fontSize: 11, fontWeight: '600' },

  // ===== SPECIALTIES =====
  specialtiesLabel: { fontSize: 12, color: '#888', marginBottom: 6 },
  specialtiesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14 },
  specialtyChip: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  specialtyChipText: { fontSize: 11, fontWeight: '500', color: '#555' },
  specialtyChipMore: {
    backgroundColor: '#e5e7eb',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  specialtyChipMoreText: { fontSize: 11, fontWeight: '600', color: '#888' },

  // ===== ACTIONS =====
  actionsRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  directionsButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0d9488',
    borderRadius: 12,
    paddingVertical: 12,
    gap: 8,
  },
  directionsButtonText: { fontSize: 14, fontWeight: 'bold', color: '#fff' },
  callButton: {
    width: 46,
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#0d9488',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0fdfa',
  },

  // ===== NO RESULTS =====
  noResults: { alignItems: 'center', paddingVertical: 50 },
  noResultsTitle: { fontSize: 18, fontWeight: 'bold', color: '#999', marginTop: 12 },
  noResultsText: { fontSize: 14, color: '#aaa', marginTop: 4, marginBottom: 12 },
  noResultsClear: { fontSize: 14, color: '#0d9488', fontWeight: '600' },

  // ===== DISCLAIMER =====
  disclaimer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 14,
    marginTop: 8,
    gap: 10,
  },
  disclaimerText: { flex: 1, fontSize: 12, color: '#888', lineHeight: 18 },

});

export default HospitalsScreen;