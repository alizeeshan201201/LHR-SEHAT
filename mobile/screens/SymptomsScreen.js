import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StatusBar,
  Alert,
  Modal,
  ActivityIndicator,
  Linking,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { predictDisease } from '../utils/diseaseApi';

import {
  saveSymptomHistory,
  getSymptomHistory,
  deleteSymptomHistory,
  clearAllSymptomHistory,
  submitModelFeedback,
} from '../services/symptomsService';

const SYMPTOM_CATEGORIES = [
  {
    id: 'head_neck',
    title: 'Head & Neck',
    icon: '🧠',
    symptoms: [
      { id: 'headache', name: 'Headache' },
      { id: 'dizziness', name: 'Dizziness' },
      { id: 'patches_in_throat', name: 'Throat Patches' },
      { id: 'throat_irritation', name: 'Throat Irritation' },
      { id: 'neck_pain', name: 'Neck Pain' },
      { id: 'blurred_and_distorted_vision', name: 'Blurred Vision' },
      { id: 'runny_nose', name: 'Runny Nose' },
      { id: 'sinus_pressure', name: 'Sinus Pressure' },
      { id: 'loss_of_smell', name: 'Loss of Smell' },
      { id: 'redness_of_eyes', name: 'Red Eyes' },
      { id: 'watering_from_eyes', name: 'Watery Eyes' },
      { id: 'stiff_neck', name: 'Stiff Neck' },
    ],
  },
  {
    id: 'chest_breathing',
    title: 'Chest & Breathing',
    icon: '🫁',
    symptoms: [
      { id: 'chest_pain', name: 'Chest Pain' },
      { id: 'breathlessness', name: 'Shortness of Breath' },
      { id: 'cough', name: 'Cough' },
      { id: 'phlegm', name: 'Phlegm' },
      { id: 'mucoid_sputum', name: 'Mucoid Sputum' },
      { id: 'rusty_sputum', name: 'Rusty Sputum' },
      { id: 'blood_in_sputum', name: 'Blood in Sputum' },
      { id: 'palpitations', name: 'Palpitations' },
      { id: 'fast_heart_rate', name: 'Rapid Heartbeat' },
      { id: 'congestion', name: 'Congestion' },
    ],
  },
  {
    id: 'stomach_digestion',
    title: 'Stomach & Digestion',
    icon: '🤢',
    symptoms: [
      { id: 'stomach_pain', name: 'Stomach Pain' },
      { id: 'abdominal_pain', name: 'Abdominal Pain' },
      { id: 'belly_pain', name: 'Belly Pain' },
      { id: 'nausea', name: 'Nausea' },
      { id: 'vomiting', name: 'Vomiting' },
      { id: 'diarrhoea', name: 'Diarrhea' },
      { id: 'constipation', name: 'Constipation' },
      { id: 'indigestion', name: 'Indigestion' },
      { id: 'loss_of_appetite', name: 'Loss of Appetite' },
      { id: 'acidity', name: 'Acid Reflux' },
      { id: 'stomach_bleeding', name: 'Stomach Bleeding' },
      { id: 'distention_of_abdomen', name: 'Abdominal Bloating' },
    ],
  },
  {
    id: 'general',
    title: 'General',
    icon: '🌡️',
    symptoms: [
      { id: 'high_fever', name: 'High Fever' },
      { id: 'mild_fever', name: 'Mild Fever' },
      { id: 'fatigue', name: 'Fatigue' },
      { id: 'lethargy', name: 'Lethargy' },
      { id: 'malaise', name: 'Body Aches / Malaise' },
      { id: 'muscle_weakness', name: 'Weakness' },
      { id: 'chills', name: 'Chills' },
      { id: 'sweating', name: 'Sweating' },
      { id: 'weight_loss', name: 'Weight Loss' },
      { id: 'weight_gain', name: 'Weight Gain' },
      { id: 'dehydration', name: 'Dehydration' },
      { id: 'shivering', name: 'Shivering' },
    ],
  },
  {
    id: 'skin',
    title: 'Skin & Allergies',
    icon: '🤧',
    symptoms: [
      { id: 'skin_rash', name: 'Rash' },
      { id: 'itching', name: 'Itching' },
      { id: 'nodal_skin_eruptions', name: 'Skin Eruptions' },
      { id: 'bruising', name: 'Bruising' },
      { id: 'continuous_sneezing', name: 'Sneezing' },
      { id: 'skin_peeling', name: 'Skin Peeling' },
      { id: 'blister', name: 'Blister' },
      { id: 'yellow_crust_ooze', name: 'Yellow Crust / Ooze' },
      { id: 'red_spots_over_body', name: 'Red Spots' },
      { id: 'dischromic_patches', name: 'Discolored Patches' },
      { id: 'pus_filled_pimples', name: 'Pus-filled Pimples' },
      { id: 'blackheads', name: 'Blackheads' },
    ],
  },
  {
    id: 'muscles_joints',
    title: 'Muscles & Joints',
    icon: '💪',
    symptoms: [
      { id: 'back_pain', name: 'Back Pain' },
      { id: 'joint_pain', name: 'Joint Pain' },
      { id: 'knee_pain', name: 'Knee Pain' },
      { id: 'hip_joint_pain', name: 'Hip Joint Pain' },
      { id: 'muscle_pain', name: 'Muscle Pain' },
      { id: 'cramps', name: 'Muscle Cramps' },
      { id: 'swelling_joints', name: 'Joint Swelling' },
      { id: 'movement_stiffness', name: 'Stiffness' },
      { id: 'painful_walking', name: 'Painful Walking' },
      { id: 'muscle_wasting', name: 'Muscle Wasting' },
    ],
  },
  {
    id: 'mental',
    title: 'Mental & Sleep',
    icon: '😰',
    symptoms: [
      { id: 'anxiety', name: 'Anxiety' },
      { id: 'depression', name: 'Depression' },
      { id: 'restlessness', name: 'Restlessness' },
      { id: 'lack_of_concentration', name: 'Poor Concentration' },
      { id: 'irritability', name: 'Irritability' },
      { id: 'mood_swings', name: 'Mood Swings' },
      { id: 'altered_sensorium', name: 'Confusion' },
      { id: 'visual_disturbances', name: 'Visual Disturbances' },
    ],
  },
  {
    id: 'urinary',
    title: 'Urinary & Other',
    icon: '💧',
    symptoms: [
      { id: 'burning_micturition', name: 'Burning Urination' },
      { id: 'bladder_discomfort', name: 'Bladder Discomfort' },
      { id: 'foul_smell_of_urine', name: 'Foul-Smelling Urine' },
      { id: 'continuous_feel_of_urine', name: 'Frequent Urge to Urinate' },
      { id: 'polyuria', name: 'Excessive Urination' },
      { id: 'dark_urine', name: 'Dark Urine' },
      { id: 'yellowish_skin', name: 'Yellowish Skin' },
      { id: 'yellowing_of_eyes', name: 'Yellow Eyes' },
      { id: 'swollen_legs', name: 'Swollen Legs' },
      { id: 'swelling_of_stomach', name: 'Stomach Swelling' },
    ],
  },
];

const SYMPTOM_NAME_MAP = {};
SYMPTOM_CATEGORIES.forEach((cat) => {
  cat.symptoms.forEach((s) => {
    SYMPTOM_NAME_MAP[s.id] = s.name;
  });
});
const getSymptomName = (id) => SYMPTOM_NAME_MAP[id] || id.replace(/_/g, ' ');

// ════════════════════════════════════════════════════════════
const SymptomsScreen = ({ navigation }) => {
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultModalVisible, setResultModalVisible] = useState(false);
  const [result, setResult] = useState(null);

  // History
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // History detail
  const [historyDetailVisible, setHistoryDetailVisible] = useState(false);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState(null);

  // ⭐ FEEDBACK - Select from history
  const [feedbackSelectVisible, setFeedbackSelectVisible] = useState(false);
  const [feedbackHistory, setFeedbackHistory] = useState([]);
  const [loadingFeedbackHistory, setLoadingFeedbackHistory] = useState(false);
  const [selectedFeedbackItem, setSelectedFeedbackItem] = useState(null);

  // Feedback form
  const [feedbackModalVisible, setFeedbackModalVisible] = useState(false);
  const [feedbackStep, setFeedbackStep] = useState('ask');
  const [actualDisease, setActualDisease] = useState('');
  const [reportImage, setReportImage] = useState(null);
  const [feedbackNotes, setFeedbackNotes] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  // ─── Helpers ────────────────────────────────────────────
  const toggleSymptom = useCallback((symptomId) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptomId)
        ? prev.filter((id) => id !== symptomId)
        : [...prev, symptomId]
    );
  }, []);

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return SYMPTOM_CATEGORIES;
    const query = searchQuery.toLowerCase().trim();
    return SYMPTOM_CATEGORIES.map((cat) => ({
      ...cat,
      symptoms: cat.symptoms.filter((s) =>
        s.name.toLowerCase().includes(query)
      ),
    })).filter((c) => c.symptoms.length > 0);
  }, [searchQuery]);

  const clearAll = () => {
    setSelectedSymptoms([]);
    setSearchQuery('');
  };

  const confidenceColor = (pct) => {
    if (pct >= 60) return '#16a34a';
    if (pct >= 35) return '#f59e0b';
    return '#ef4444';
  };

  const formatDate = (date) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-PK', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // ─── Analyze ────────────────────────────────────────────
  const handleAnalyze = () => {
    if (selectedSymptoms.length === 0) {
      Alert.alert('No Symptoms', 'Please select at least one symptom.');
      return;
    }
    if (selectedSymptoms.length < 2) {
      Alert.alert('More Symptoms Needed', 'Select at least 2 symptoms.', [
        { text: 'Add More', style: 'cancel' },
        { text: 'Analyze Anyway', onPress: runPrediction },
      ]);
      return;
    }
    runPrediction();
  };

  const runPrediction = async () => {
    setLoading(true);
    try {
      const data = await predictDisease(selectedSymptoms, 3);
      setResult(data);

      // Save history silently
      try {
        await saveSymptomHistory({
          symptoms: selectedSymptoms,
          predictions: data.predictions || [],
          isEmergency: data.emergency || false,
          emergencyMessage: data.message || '',
          matchedRedFlags: data.matched_red_flags || [],
          warning: data.warning || '',
          unknownSymptoms: data.unknown_symptoms || [],
        });
      } catch (e) {
        console.log('History save skipped:', e.message);
      }

      setResultModalVisible(true);
    } catch (err) {
      Alert.alert('Connection Error', err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  // ─── History ────────────────────────────────────────────
  const openHistory = async () => {
    setHistoryModalVisible(true);
    setLoadingHistory(true);
    try {
      const data = await getSymptomHistory();
      setHistory(data?.history || []);
    } catch {
      setHistory([]);
    }
    setLoadingHistory(false);
  };

  const handleDeleteHistory = (id) => {
    Alert.alert('Delete', 'Delete this history item?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteSymptomHistory(id);
          setHistory((prev) => prev.filter((h) => h._id !== id));
        },
      },
    ]);
  };

  const handleClearAllHistory = () => {
    Alert.alert('Clear All', 'Delete all history?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear All',
        style: 'destructive',
        onPress: async () => {
          await clearAllSymptomHistory();
          setHistory([]);
        },
      },
    ]);
  };

  const openHistoryDetail = (item) => {
    setSelectedHistoryItem(item);
    setHistoryDetailVisible(true);
  };

  // ─── ⭐ FEEDBACK FLOW ──────────────────────────────────
  const openFeedbackSelect = async () => {
    setFeedbackSelectVisible(true);
    setLoadingFeedbackHistory(true);
    try {
      const data = await getSymptomHistory();
      // Only show items WITHOUT feedback already given
      const items = (data?.history || []).filter((h) => !h.hasFeedback && !h.isEmergency);
      setFeedbackHistory(items);
    } catch {
      setFeedbackHistory([]);
    }
    setLoadingFeedbackHistory(false);
  };

  const selectFeedbackItem = (item) => {
    setSelectedFeedbackItem(item);
    setFeedbackSelectVisible(false);
    // Open feedback form
    setFeedbackStep('ask');
    setActualDisease('');
    setReportImage(null);
    setFeedbackNotes('');
    setFeedbackModalVisible(true);
  };

  const handleFeedbackCorrect = async () => {
    if (!selectedFeedbackItem) {
      Alert.alert('Error', 'No prediction selected.');
      return;
    }
    setSubmittingFeedback(true);
    const topPred = selectedFeedbackItem.predictions?.[0];
    const res = await submitModelFeedback({
      historyId: selectedFeedbackItem._id,
      symptoms: selectedFeedbackItem.symptoms,
      predictedDisease: topPred?.condition || '',
      predictedConfidence: topPred?.confidence_percent || 0,
      isCorrect: true,
    });
    setSubmittingFeedback(false);

    if (res?.success) {
      Alert.alert('Thank You! 🙏', res.message || 'Feedback submitted!');
      setFeedbackModalVisible(false);
      setSelectedFeedbackItem(null);
    } else {
      Alert.alert('Error', res?.error || 'Failed to submit');
    }
  };

  const handleFeedbackIncorrect = () => setFeedbackStep('incorrect');

  const pickReportImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Gallery permission needed.');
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
      setReportImage(`data:image/jpeg;base64,${r.assets[0].base64}`);
    }
  };

  const takeReportPhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Camera permission needed.');
      return;
    }
    const r = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
      base64: true,
    });
    if (!r.canceled && r.assets[0]) {
      setReportImage(`data:image/jpeg;base64,${r.assets[0].base64}`);
    }
  };

  const submitIncorrectFeedback = async () => {
    if (!actualDisease.trim()) {
      Alert.alert('Required', 'Please enter actual disease.');
      return;
    }
    if (!reportImage) {
      Alert.alert('Required', 'Please upload medical report image.');
      return;
    }
    if (!selectedFeedbackItem) {
      Alert.alert('Error', 'No prediction selected.');
      return;
    }
    setSubmittingFeedback(true);
    const topPred = selectedFeedbackItem.predictions?.[0];
    const res = await submitModelFeedback({
      historyId: selectedFeedbackItem._id,
      symptoms: selectedFeedbackItem.symptoms,
      predictedDisease: topPred?.condition || '',
      predictedConfidence: topPred?.confidence_percent || 0,
      isCorrect: false,
      actualDisease: actualDisease.trim(),
      medicalReportImage: reportImage,
      userNotes: feedbackNotes.trim(),
    });
    setSubmittingFeedback(false);

    if (res?.success) {
      Alert.alert('Thank You! 🙏', res.message || 'Feedback submitted!');
      setFeedbackModalVisible(false);
      setSelectedFeedbackItem(null);
    } else {
      Alert.alert('Error', res?.error || 'Failed to submit');
    }
  };

  // ════════════════════════════════════════════════════════
  // RENDER
  // ════════════════════════════════════════════════════════
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0d9488" />

      {/* ─── HEADER ─── */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerLogo}>
            <Text style={styles.headerLogoText}>L</Text>
          </View>
          <View>
            <Text style={styles.headerTitle}>LHRSEHAT</Text>
            <View style={styles.headerLocationRow}>
              <Ionicons name="location-sharp" size={12} color="rgba(255,255,255,0.7)" />
              <Text style={styles.headerLocation}>Lahore</Text>
            </View>
          </View>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.headerIconButton} onPress={openHistory}>
            <Ionicons name="time-outline" size={22} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation?.navigate('Notifications')}>
            <Ionicons name="notifications" size={20} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIconButton} onPress={() => navigation?.navigate('EditProfile')}>
            <Ionicons name="settings-sharp" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* ─── SCROLL CONTENT ─── */}
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.titleSection}>
          <View style={styles.titleIconCircle}>
            <Ionicons name="fitness" size={28} color="#fff" />
          </View>
          <Text style={styles.pageTitle}>Check Symptoms</Text>
          <Text style={styles.pageSubtitle}>Select Your Symptoms</Text>
        </View>

        {/* History + Feedback Buttons Row */}
        <View style={styles.actionButtonsRow}>
          <TouchableOpacity style={styles.historyButton} onPress={openHistory} activeOpacity={0.7}>
            <Ionicons name="time-outline" size={18} color="#0d9488" />
            <Text style={styles.historyButtonText}>History</Text>
          </TouchableOpacity>

          {/* ⭐ FEEDBACK BUTTON - ALWAYS VISIBLE */}
          <TouchableOpacity style={styles.giveFeedbackButton} onPress={openFeedbackSelect} activeOpacity={0.7}>
            <Ionicons name="chatbubble-ellipses-outline" size={18} color="#fff" />
            <Text style={styles.giveFeedbackText}>Give Feedback</Text>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search symptoms..."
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

        {selectedSymptoms.length > 0 && (
          <View style={styles.selectedBar}>
            <View style={styles.selectedBarLeft}>
              <Ionicons name="checkmark-circle" size={18} color="#0d9488" />
              <Text style={styles.selectedBarText}>
                {selectedSymptoms.length} symptom{selectedSymptoms.length > 1 ? 's' : ''} selected
              </Text>
            </View>
            <TouchableOpacity onPress={clearAll}>
              <Text style={styles.clearAllText}>Clear All</Text>
            </TouchableOpacity>
          </View>
        )}

        {filteredCategories.map((category) => (
          <View key={category.id} style={styles.categoryCard}>
            <View style={styles.categoryHeader}>
              <Text style={styles.categoryIcon}>{category.icon}</Text>
              <Text style={styles.categoryTitle}>{category.title}</Text>
            </View>
            <View style={styles.symptomsWrap}>
              {category.symptoms.map((symptom) => {
                const isSelected = selectedSymptoms.includes(symptom.id);
                return (
                  <TouchableOpacity
                    key={symptom.id}
                    style={[styles.symptomChip, isSelected && styles.symptomChipActive]}
                    onPress={() => toggleSymptom(symptom.id)}
                    activeOpacity={0.7}
                  >
                    {isSelected && <Ionicons name="checkmark" size={14} color="#fff" style={styles.chipCheck} />}
                    <Text style={[styles.symptomChipText, isSelected && styles.symptomChipTextActive]}>
                      {symptom.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}

        {filteredCategories.length === 0 && (
          <View style={styles.noResults}>
            <Ionicons name="search-outline" size={48} color="#ddd" />
            <Text style={styles.noResultsText}>No symptoms found for "{searchQuery}"</Text>
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.noResultsClear}>Clear search</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.disclaimer}>
          <Ionicons name="alert-circle-outline" size={18} color="#f59e0b" />
          <Text style={styles.disclaimerText}>
            This tool provides predictions based on a trained model. Always consult a qualified doctor.
          </Text>
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* ─── ANALYZE BUTTON ─── */}
      <View style={styles.analyzeBarContainer}>
        <TouchableOpacity
          style={[styles.analyzeButton, (selectedSymptoms.length === 0 || loading) && styles.analyzeButtonDisabled]}
          onPress={handleAnalyze}
          activeOpacity={0.7}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.analyzeButtonText}>
                {selectedSymptoms.length > 0
                  ? `Analyze (${selectedSymptoms.length} symptoms)`
                  : 'Select symptoms to analyze'}
              </Text>
              <Ionicons name="chevron-forward" size={20} color="#fff" />
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* ════════════ RESULTS MODAL ════════════ */}
      <Modal visible={resultModalVisible} animationType="slide" transparent onRequestClose={() => setResultModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <TouchableOpacity style={styles.modalClose} onPress={() => setResultModalVisible(false)}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
            <ScrollView showsVerticalScrollIndicator={false}>
              {result?.emergency ? (
                <View style={styles.emergencyBox}>
                  <Ionicons name="warning" size={42} color="#ef4444" />
                  <Text style={styles.emergencyTitle}>Urgent Attention Needed</Text>
                  <Text style={styles.emergencyMsg}>{result.message}</Text>
                  {result.matched_red_flags?.length > 0 && (
                    <View style={styles.redFlagWrap}>
                      {result.matched_red_flags.map((f) => (
                        <View key={f} style={styles.redFlagChip}>
                          <Text style={styles.redFlagText}>{f.replace(/_/g, ' ')}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                  <TouchableOpacity style={styles.emergencyCallBtn} onPress={() => Linking.openURL('tel:1122')}>
                    <Ionicons name="call" size={18} color="#fff" />
                    <Text style={styles.emergencyCallText}>Call 1122</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  <Text style={styles.modalTitle}>Possible Conditions</Text>
                  {result?.predictions?.length === 0 ? (
                    <View style={styles.warningBox}>
                      <Ionicons name="information-circle" size={22} color="#f59e0b" />
                      <Text style={styles.warningBoxText}>{result?.warning || 'No supported symptoms detected.'}</Text>
                    </View>
                  ) : (
                    result?.predictions?.map((p, index) => (
                      <View key={p.condition} style={styles.predictionCard}>
                        <View style={styles.predictionTopRow}>
                          <View style={styles.predictionRank}>
                            <Text style={styles.predictionRankText}>{index + 1}</Text>
                          </View>
                          <Text style={styles.predictionName}>{p.condition}</Text>
                          <Text style={[styles.predictionPct, { color: confidenceColor(p.confidence_percent) }]}>
                            {p.confidence_percent}%
                          </Text>
                        </View>
                        <View style={styles.progressTrack}>
                          <View
                            style={[styles.progressFill, {
                              width: `${Math.min(p.confidence_percent, 100)}%`,
                              backgroundColor: confidenceColor(p.confidence_percent),
                            }]}
                          />
                        </View>
                      </View>
                    ))
                  )}
                  {result?.warning && result?.predictions?.length > 0 && (
                    <View style={styles.warningBox}>
                      <Ionicons name="information-circle" size={20} color="#f59e0b" />
                      <Text style={styles.warningBoxText}>{result.warning}</Text>
                    </View>
                  )}
                  {result?.unknown_symptoms?.length > 0 && (
                    <Text style={styles.unknownText}>
                      Not recognized: {result.unknown_symptoms.join(', ').replace(/_/g, ' ')}
                    </Text>
                  )}
                </>
              )}
              {result?.disclaimer && <Text style={styles.modalDisclaimer}>{result.disclaimer}</Text>}
              <TouchableOpacity style={styles.modalDoneBtn} onPress={() => setResultModalVisible(false)}>
                <Text style={styles.modalDoneText}>Done</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ════════════ HISTORY MODAL ════════════ */}
      <Modal visible={historyModalVisible} animationType="slide" transparent onRequestClose={() => setHistoryModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <View style={styles.historyHeader}>
              <Text style={styles.modalTitle}>Prediction History</Text>
              <View style={styles.historyHeaderActions}>
                {history.length > 0 && (
                  <TouchableOpacity onPress={handleClearAllHistory} style={styles.clearAllBtn}>
                    <Ionicons name="trash-outline" size={18} color="#ef4444" />
                  </TouchableOpacity>
                )}
                <TouchableOpacity onPress={() => setHistoryModalVisible(false)}>
                  <Ionicons name="close" size={24} color="#666" />
                </TouchableOpacity>
              </View>
            </View>
            {loadingHistory ? (
              <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#0d9488" />
              </View>
            ) : history.length === 0 ? (
              <View style={styles.emptyHistory}>
                <Ionicons name="time-outline" size={56} color="#cbd5e1" />
                <Text style={styles.emptyHistoryText}>No predictions yet</Text>
                <Text style={styles.emptyHistorySub}>Your prediction history will appear here</Text>
              </View>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false}>
                {history.map((item) => (
                  <TouchableOpacity key={item._id} style={styles.historyCard} onPress={() => openHistoryDetail(item)} activeOpacity={0.7}>
                    <View style={styles.historyCardLeft}>
                      <View style={[styles.historyIconCircle, { backgroundColor: item.isEmergency ? '#fef2f2' : '#f0fdfa' }]}>
                        <Ionicons name={item.isEmergency ? 'warning' : 'pulse'} size={20} color={item.isEmergency ? '#ef4444' : '#0d9488'} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.historyCardTitle} numberOfLines={1}>
                          {item.isEmergency ? '🚨 Emergency' : item.topPrediction || 'Analysis'}
                        </Text>
                        <Text style={styles.historyCardSubtitle}>
                          {item.symptoms?.length || 0} symptoms
                          {item.topConfidence > 0 ? ` • ${item.topConfidence}%` : ''}
                        </Text>
                        <Text style={styles.historyCardDate}>{formatDate(item.createdAt)}</Text>
                      </View>
                    </View>
                    <TouchableOpacity onPress={() => handleDeleteHistory(item._id)} style={styles.historyDeleteBtn}>
                      <Ionicons name="trash-outline" size={18} color="#ef4444" />
                    </TouchableOpacity>
                  </TouchableOpacity>
                ))}
                <View style={{ height: 20 }} />
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* ════════════ HISTORY DETAIL MODAL ════════════ */}
      <Modal visible={historyDetailVisible} animationType="slide" transparent onRequestClose={() => setHistoryDetailVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <TouchableOpacity style={styles.modalClose} onPress={() => setHistoryDetailVisible(false)}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
            {selectedHistoryItem && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.modalTitle}>Prediction Details</Text>
                <Text style={styles.detailDate}>{formatDate(selectedHistoryItem.createdAt)}</Text>

                <Text style={styles.detailSectionTitle}>Symptoms Selected</Text>
                <View style={styles.detailSymptomsWrap}>
                  {selectedHistoryItem.symptoms?.map((s) => (
                    <View key={s} style={styles.detailSymptomChip}>
                      <Text style={styles.detailSymptomText}>{getSymptomName(s)}</Text>
                    </View>
                  ))}
                </View>

                {selectedHistoryItem.isEmergency ? (
                  <View style={styles.emergencyBox}>
                    <Ionicons name="warning" size={32} color="#ef4444" />
                    <Text style={styles.emergencyTitle}>Emergency Alert</Text>
                    <Text style={styles.emergencyMsg}>{selectedHistoryItem.emergencyMessage}</Text>
                  </View>
                ) : (
                  <>
                    <Text style={styles.detailSectionTitle}>Predictions</Text>
                    {selectedHistoryItem.predictions?.length > 0 ? (
                      selectedHistoryItem.predictions.map((p, i) => (
                        <View key={i} style={styles.predictionCard}>
                          <View style={styles.predictionTopRow}>
                            <View style={styles.predictionRank}>
                              <Text style={styles.predictionRankText}>{i + 1}</Text>
                            </View>
                            <Text style={styles.predictionName}>{p.condition}</Text>
                            <Text style={[styles.predictionPct, { color: confidenceColor(p.confidence_percent) }]}>
                              {p.confidence_percent}%
                            </Text>
                          </View>
                          <View style={styles.progressTrack}>
                            <View style={[styles.progressFill, {
                              width: `${Math.min(p.confidence_percent, 100)}%`,
                              backgroundColor: confidenceColor(p.confidence_percent),
                            }]} />
                          </View>
                        </View>
                      ))
                    ) : (
                      <Text style={styles.unknownText}>No predictions</Text>
                    )}
                  </>
                )}

                {selectedHistoryItem.hasFeedback && (
                  <View style={styles.feedbackGivenBox}>
                    <Ionicons name="checkmark-circle" size={18} color="#16a34a" />
                    <Text style={styles.feedbackGivenText}>Feedback submitted ✓</Text>
                  </View>
                )}

                <TouchableOpacity style={styles.modalDoneBtn} onPress={() => setHistoryDetailVisible(false)}>
                  <Text style={styles.modalDoneText}>Close</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* ════════════ ⭐ FEEDBACK SELECT MODAL ════════════ */}
      <Modal visible={feedbackSelectVisible} animationType="slide" transparent onRequestClose={() => setFeedbackSelectVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <TouchableOpacity style={styles.modalClose} onPress={() => setFeedbackSelectVisible(false)}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>

            <View style={styles.feedbackSelectHeader}>
              <Ionicons name="chatbubble-ellipses" size={32} color="#8b5cf6" />
              <Text style={styles.feedbackSelectTitle}>Give Feedback</Text>
              <Text style={styles.feedbackSelectSubtitle}>
                Select a prediction to give feedback on
              </Text>
            </View>

            {loadingFeedbackHistory ? (
              <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#8b5cf6" />
              </View>
            ) : feedbackHistory.length === 0 ? (
              <View style={styles.emptyHistory}>
                <Ionicons name="chatbubble-outline" size={56} color="#cbd5e1" />
                <Text style={styles.emptyHistoryText}>No predictions to review</Text>
                <Text style={styles.emptyHistorySub}>
                  Analyze your symptoms first, then come back to give feedback
                </Text>
              </View>
            ) : (
              <ScrollView showsVerticalScrollIndicator={false}>
                {feedbackHistory.map((item) => (
                  <TouchableOpacity
                    key={item._id}
                    style={styles.feedbackSelectCard}
                    onPress={() => selectFeedbackItem(item)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.feedbackSelectCardLeft}>
                      <View style={styles.feedbackSelectIcon}>
                        <Ionicons name="pulse" size={20} color="#8b5cf6" />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.feedbackSelectCardTitle} numberOfLines={1}>
                          {item.topPrediction || item.predictions?.[0]?.condition || 'Analysis'}
                        </Text>
                        <Text style={styles.feedbackSelectCardSub}>
                          {item.symptoms?.length || 0} symptoms •{' '}
                          {item.topConfidence || item.predictions?.[0]?.confidence_percent || 0}% confidence
                        </Text>
                        <Text style={styles.feedbackSelectCardDate}>{formatDate(item.createdAt)}</Text>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#8b5cf6" />
                  </TouchableOpacity>
                ))}
                <View style={{ height: 20 }} />
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* ════════════ ⭐ FEEDBACK FORM MODAL ════════════ */}
      <Modal visible={feedbackModalVisible} animationType="slide" transparent onRequestClose={() => setFeedbackModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <TouchableOpacity style={styles.modalClose} onPress={() => setFeedbackModalVisible(false)}>
              <Ionicons name="close" size={24} color="#666" />
            </TouchableOpacity>
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Show selected prediction info */}
              {selectedFeedbackItem && (
                <View style={styles.feedbackPredInfo}>
                  <Text style={styles.feedbackPredLabel}>Prediction:</Text>
                  <Text style={styles.feedbackPredName}>
                    {selectedFeedbackItem.topPrediction || selectedFeedbackItem.predictions?.[0]?.condition || 'Unknown'}
                  </Text>
                  <Text style={styles.feedbackPredDate}>{formatDate(selectedFeedbackItem.createdAt)}</Text>
                </View>
              )}

              {feedbackStep === 'ask' ? (
                <View style={{ paddingTop: 10 }}>
                  <Ionicons name="help-circle-outline" size={56} color="#8b5cf6" style={{ alignSelf: 'center' }} />
                  <Text style={styles.feedbackTitle}>Was This Prediction Correct?</Text>
                  <Text style={styles.feedbackSubtitle}>
                    Help us improve. Was{' '}
                    <Text style={{ fontWeight: 'bold', color: '#8b5cf6' }}>
                      "{selectedFeedbackItem?.topPrediction || selectedFeedbackItem?.predictions?.[0]?.condition}"
                    </Text>{' '}
                    the actual diagnosis?
                  </Text>
                  <View style={styles.feedbackBtnRow}>
                    <TouchableOpacity
                      style={[styles.feedbackChoiceBtn, { backgroundColor: '#ef4444' }]}
                      onPress={handleFeedbackIncorrect}
                      disabled={submittingFeedback}
                    >
                      <Ionicons name="close-circle" size={22} color="#fff" />
                      <Text style={styles.feedbackChoiceText}>No, Incorrect</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.feedbackChoiceBtn, { backgroundColor: '#16a34a' }]}
                      onPress={handleFeedbackCorrect}
                      disabled={submittingFeedback}
                    >
                      {submittingFeedback ? (
                        <ActivityIndicator color="#fff" />
                      ) : (
                        <>
                          <Ionicons name="checkmark-circle" size={22} color="#fff" />
                          <Text style={styles.feedbackChoiceText}>Yes, Correct</Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <View>
                  <Text style={styles.feedbackTitle}>Report Incorrect Prediction</Text>
                  <Text style={styles.feedbackSubtitle}>
                    Provide the actual diagnosis and upload your medical report.
                  </Text>

                  <View style={styles.reportRequiredBox}>
                    <Ionicons name="alert-circle" size={18} color="#ef4444" />
                    <Text style={styles.reportRequiredText}>Medical report image is mandatory.</Text>
                  </View>

                  <Text style={styles.inputLabel}>Actual Disease (from doctor) *</Text>
                  <TextInput
                    style={styles.feedbackInput}
                    value={actualDisease}
                    onChangeText={setActualDisease}
                    placeholder="e.g., Migraine, Typhoid, etc."
                    placeholderTextColor="#aaa"
                    maxLength={100}
                  />

                  <Text style={styles.inputLabel}>Medical Report *</Text>
                  {reportImage ? (
                    <View style={styles.reportPreviewWrap}>
                      <Image source={{ uri: reportImage }} style={styles.reportPreview} />
                      <TouchableOpacity style={styles.reportRemove} onPress={() => setReportImage(null)}>
                        <Ionicons name="close-circle" size={28} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={styles.reportBtnRow}>
                      <TouchableOpacity style={styles.reportBtn} onPress={takeReportPhoto}>
                        <Ionicons name="camera" size={22} color="#8b5cf6" />
                        <Text style={styles.reportBtnText}>Camera</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.reportBtn} onPress={pickReportImage}>
                        <Ionicons name="images" size={22} color="#8b5cf6" />
                        <Text style={styles.reportBtnText}>Gallery</Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  <Text style={styles.inputLabel}>Notes (Optional)</Text>
                  <TextInput
                    style={[styles.feedbackInput, { height: 80, textAlignVertical: 'top' }]}
                    value={feedbackNotes}
                    onChangeText={setFeedbackNotes}
                    placeholder="Any additional information..."
                    placeholderTextColor="#aaa"
                    multiline
                    maxLength={500}
                  />

                  <TouchableOpacity
                    style={[styles.submitFeedbackBtn, (!actualDisease.trim() || !reportImage) && styles.submitFeedbackBtnDisabled]}
                    onPress={submitIncorrectFeedback}
                    disabled={!actualDisease.trim() || !reportImage || submittingFeedback}
                  >
                    {submittingFeedback ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <>
                        <Ionicons name="send" size={18} color="#fff" />
                        <Text style={styles.submitFeedbackText}>Submit Feedback</Text>
                      </>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.feedbackBackBtn} onPress={() => setFeedbackStep('ask')}>
                    <Text style={styles.feedbackBackText}>← Back</Text>
                  </TouchableOpacity>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// ════════════════════════════════════════════════════════════
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#0d9488', paddingTop: 50, paddingBottom: 16, paddingHorizontal: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  headerLogo: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  headerLogoText: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff', letterSpacing: 1 },
  headerLocationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  headerLocation: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginLeft: 3 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerIconButton: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 16 },
  titleSection: { alignItems: 'center', marginBottom: 16, marginTop: 8 },
  titleIconCircle: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#0d9488', justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  pageTitle: { fontSize: 24, fontWeight: 'bold', color: '#1a1a2e', marginBottom: 4 },
  pageSubtitle: { fontSize: 14, color: '#888' },

  // ⭐ Action buttons row
  actionButtonsRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  historyButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0fdfa', paddingVertical: 12, borderRadius: 12, borderWidth: 1.5, borderColor: '#99f6e4', gap: 6 },
  historyButtonText: { fontSize: 14, fontWeight: '600', color: '#0d9488' },
  giveFeedbackButton: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#8b5cf6', paddingVertical: 12, borderRadius: 12, gap: 6, shadowColor: '#8b5cf6', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 4, elevation: 3 },
  giveFeedbackText: { fontSize: 14, fontWeight: '600', color: '#fff' },

  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, marginBottom: 14, borderWidth: 1.5, borderColor: '#e5e7eb', gap: 10 },
  searchInput: { flex: 1, fontSize: 15, color: '#333' },
  selectedBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f0fdfa', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, marginBottom: 14, borderWidth: 1, borderColor: '#99f6e4' },
  selectedBarLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  selectedBarText: { fontSize: 13, fontWeight: '600', color: '#0d9488' },
  clearAllText: { fontSize: 13, fontWeight: '600', color: '#ef4444' },
  categoryCard: { backgroundColor: '#fff', borderRadius: 16, padding: 18, marginBottom: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 2 },
  categoryHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 14, gap: 8 },
  categoryIcon: { fontSize: 18 },
  categoryTitle: { fontSize: 16, fontWeight: 'bold', color: '#1a1a2e' },
  symptomsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  symptomChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#f9fafb', borderWidth: 1.5, borderColor: '#e5e7eb' },
  symptomChipActive: { backgroundColor: '#0d9488', borderColor: '#0d9488' },
  chipCheck: { marginRight: 4 },
  symptomChipText: { fontSize: 13, fontWeight: '500', color: '#555' },
  symptomChipTextActive: { color: '#fff', fontWeight: '600' },
  noResults: { alignItems: 'center', paddingVertical: 40 },
  noResultsText: { fontSize: 15, color: '#999', marginTop: 12, marginBottom: 8 },
  noResultsClear: { fontSize: 14, color: '#0d9488', fontWeight: '600' },
  disclaimer: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#fffbeb', borderRadius: 12, padding: 14, marginTop: 8, gap: 10, borderWidth: 1, borderColor: '#fef3c7' },
  disclaimerText: { flex: 1, fontSize: 12, color: '#92400e', lineHeight: 18 },
  analyzeBarContainer: { position: 'absolute', bottom: 70, left: 16, right: 16 },
  analyzeButton: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', backgroundColor: '#0d9488', borderRadius: 14, paddingVertical: 16, gap: 8, shadowColor: '#0d9488', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  analyzeButtonDisabled: { backgroundColor: '#b0b0b0', shadowColor: '#b0b0b0' },
  analyzeButtonText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },

  // Modals
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, maxHeight: '85%' },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#ddd', alignSelf: 'center', marginBottom: 12 },
  modalClose: { position: 'absolute', top: 16, right: 16, zIndex: 10 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#1a1a2e', marginBottom: 16, marginTop: 4 },
  predictionCard: { backgroundColor: '#f9fafb', borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#eee' },
  predictionTopRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 10 },
  predictionRank: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#0d9488', justifyContent: 'center', alignItems: 'center' },
  predictionRankText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  predictionName: { flex: 1, fontSize: 15, fontWeight: '600', color: '#1a1a2e' },
  predictionPct: { fontSize: 15, fontWeight: 'bold' },
  progressTrack: { height: 8, backgroundColor: '#e5e7eb', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 4 },
  warningBox: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#fffbeb', borderRadius: 10, padding: 12, marginTop: 6, gap: 8, borderWidth: 1, borderColor: '#fef3c7' },
  warningBoxText: { flex: 1, fontSize: 13, color: '#92400e', lineHeight: 18 },
  unknownText: { fontSize: 12, color: '#999', marginTop: 12, fontStyle: 'italic' },
  modalDisclaimer: { fontSize: 11, color: '#aaa', marginTop: 16, textAlign: 'center', lineHeight: 16 },
  modalDoneBtn: { backgroundColor: '#0d9488', borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 18, marginBottom: 8 },
  modalDoneText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },

  // Emergency
  emergencyBox: { alignItems: 'center', paddingVertical: 10 },
  emergencyTitle: { fontSize: 20, fontWeight: 'bold', color: '#ef4444', marginTop: 12, marginBottom: 8 },
  emergencyMsg: { fontSize: 14, color: '#555', textAlign: 'center', lineHeight: 20, marginBottom: 14 },
  redFlagWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 16 },
  redFlagChip: { backgroundColor: '#fef2f2', borderColor: '#fecaca', borderWidth: 1, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
  redFlagText: { color: '#ef4444', fontSize: 12, fontWeight: '600' },
  emergencyCallBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ef4444', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 24, gap: 8 },
  emergencyCallText: { color: '#fff', fontSize: 15, fontWeight: 'bold' },

  // History
  historyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  historyHeaderActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  clearAllBtn: { padding: 6 },
  emptyHistory: { alignItems: 'center', paddingVertical: 50 },
  emptyHistoryText: { fontSize: 16, fontWeight: '600', color: '#666', marginTop: 12 },
  emptyHistorySub: { fontSize: 13, color: '#999', marginTop: 4, textAlign: 'center' },
  historyCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f9fafb', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: '#eee' },
  historyCardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 },
  historyIconCircle: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  historyCardTitle: { fontSize: 14, fontWeight: '700', color: '#1a1a2e' },
  historyCardSubtitle: { fontSize: 12, color: '#666', marginTop: 2 },
  historyCardDate: { fontSize: 11, color: '#999', marginTop: 4 },
  historyDeleteBtn: { padding: 8 },

  // History detail
  detailDate: { fontSize: 13, color: '#888', marginBottom: 16 },
  detailSectionTitle: { fontSize: 14, fontWeight: '700', color: '#444', marginTop: 12, marginBottom: 8 },
  detailSymptomsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  detailSymptomChip: { backgroundColor: '#f0fdfa', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: '#99f6e4' },
  detailSymptomText: { fontSize: 12, color: '#0d9488', fontWeight: '500' },
  feedbackGivenBox: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#f0fdf4', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, marginTop: 12, borderWidth: 1, borderColor: '#bbf7d0' },
  feedbackGivenText: { fontSize: 13, color: '#16a34a', fontWeight: '600' },

  // ⭐ Feedback select modal
  feedbackSelectHeader: { alignItems: 'center', marginBottom: 20, marginTop: 8 },
  feedbackSelectTitle: { fontSize: 22, fontWeight: 'bold', color: '#1a1a2e', marginTop: 10 },
  feedbackSelectSubtitle: { fontSize: 14, color: '#888', marginTop: 4, textAlign: 'center' },
  feedbackSelectCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#faf5ff', borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1.5, borderColor: '#e9d5ff' },
  feedbackSelectCardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 },
  feedbackSelectIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#ede9fe', justifyContent: 'center', alignItems: 'center' },
  feedbackSelectCardTitle: { fontSize: 15, fontWeight: '700', color: '#1a1a2e' },
  feedbackSelectCardSub: { fontSize: 12, color: '#666', marginTop: 2 },
  feedbackSelectCardDate: { fontSize: 11, color: '#999', marginTop: 4 },

  // Feedback prediction info
  feedbackPredInfo: { backgroundColor: '#faf5ff', borderRadius: 12, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#e9d5ff', alignItems: 'center' },
  feedbackPredLabel: { fontSize: 12, color: '#888' },
  feedbackPredName: { fontSize: 18, fontWeight: 'bold', color: '#8b5cf6', marginTop: 4 },
  feedbackPredDate: { fontSize: 11, color: '#999', marginTop: 4 },

  // Feedback form
  feedbackTitle: { fontSize: 20, fontWeight: 'bold', color: '#1a1a2e', marginTop: 14, marginBottom: 6, textAlign: 'center' },
  feedbackSubtitle: { fontSize: 14, color: '#666', textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  feedbackBtnRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  feedbackChoiceBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 12, gap: 8 },
  feedbackChoiceText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  reportRequiredBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fef2f2', padding: 12, borderRadius: 10, gap: 8, marginBottom: 16, borderWidth: 1, borderColor: '#fecaca' },
  reportRequiredText: { flex: 1, fontSize: 12, color: '#dc2626', fontWeight: '500' },
  inputLabel: { fontSize: 13, fontWeight: '600', color: '#444', marginBottom: 6, marginTop: 12 },
  feedbackInput: { backgroundColor: '#f9fafb', borderRadius: 12, padding: 14, fontSize: 14, color: '#333', borderWidth: 1, borderColor: '#e5e7eb' },
  reportBtnRow: { flexDirection: 'row', gap: 10 },
  reportBtn: { flex: 1, flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingVertical: 20, backgroundColor: '#faf5ff', borderRadius: 12, borderWidth: 1.5, borderColor: '#e9d5ff', gap: 6 },
  reportBtnText: { fontSize: 13, color: '#8b5cf6', fontWeight: '600' },
  reportPreviewWrap: { alignItems: 'center', marginVertical: 8 },
  reportPreview: { width: '100%', height: 180, borderRadius: 12 },
  reportRemove: { position: 'absolute', top: -8, right: -4 },
  submitFeedbackBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#8b5cf6', borderRadius: 12, paddingVertical: 14, marginTop: 20, gap: 8 },
  submitFeedbackBtnDisabled: { backgroundColor: '#cbd5e1' },
  submitFeedbackText: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  feedbackBackBtn: { alignItems: 'center', paddingVertical: 12, marginTop: 8 },
  feedbackBackText: { color: '#666', fontSize: 14, fontWeight: '600' },
});

export default SymptomsScreen;