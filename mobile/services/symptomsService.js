import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'http://192.168.100.10:5000/api';

const getToken = async () => {
  try {
    const token = await AsyncStorage.getItem('token');
    return token;
  } catch (error) {
    console.error('Token error:', error);
    return null;
  }
};

export const analyzeSymptoms = async (symptoms) => {
  try {
    const token = await getToken();

    const response = await fetch(`${API_BASE_URL}/symptoms/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: JSON.stringify({ symptoms }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Analysis failed');
    }

    return data;
  } catch (error) {
    console.error('❌ analyzeSymptoms:', error);
    throw error;
  }
};

export const saveSymptomHistory = async (payload) => {
  try {
    const token = await getToken();

    if (!token) {
      console.log('⚠️ No token - skip save');
      return { success: false };
    }

    const response = await fetch(`${API_BASE_URL}/symptoms/history`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.message };
    }

    return {
      success: true,
      historyId: data.history?._id || data._id,
    };
  } catch (error) {
    console.error('❌ saveSymptomHistory:', error);
    return { success: false, error: error.message };
  }
};

export const getSymptomHistory = async () => {
  try {
    const token = await getToken();

    if (!token) {
      return { history: [] };
    }

    const response = await fetch(`${API_BASE_URL}/symptoms/history`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return { history: [] };
    }

    return { history: data.history || [] };
  } catch (error) {
    console.error('❌ getSymptomHistory:', error);
    return { history: [] };
  }
};

export const deleteSymptomHistory = async (historyId) => {
  try {
    const token = await getToken();

    const response = await fetch(
      `${API_BASE_URL}/symptoms/history/${historyId}`,
      {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.message };
    }

    return { success: true };
  } catch (error) {
    console.error('❌ deleteSymptomHistory:', error);
    return { success: false, error: error.message };
  }
};

export const clearAllSymptomHistory = async () => {
  try {
    const token = await getToken();

    const response = await fetch(`${API_BASE_URL}/symptoms/history/all`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.message };
    }

    return { success: true };
  } catch (error) {
    console.error('❌ clearAllSymptomHistory:', error);
    return { success: false, error: error.message };
  }
};

export const submitModelFeedback = async (feedbackData) => {
  try {
    const token = await getToken();

    const response = await fetch(`${API_BASE_URL}/symptoms/feedback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(feedbackData),
    });

    const data = await response.json();

    if (!response.ok) {
      return { success: false, error: data.message || 'Failed' };
    }

    return { success: true, message: data.message || 'Feedback submitted!' };
  } catch (error) {
    console.error('❌ submitModelFeedback:', error);
    return { success: false, error: error.message };
  }
};

export const submitFeedback = async (historyId, feedback) => {
  return submitModelFeedback({ historyId, feedback });
};

const symptomsService = {
  analyzeSymptoms,
  saveSymptomHistory,
  getSymptomHistory,
  deleteSymptomHistory,
  clearAllSymptomHistory,
  submitModelFeedback,
  submitFeedback,
};

export default symptomsService;