import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://192.168.100.10:5000';
export const API_BASE_URL = 'http://192.168.100.10:5000';

const getToken = async () => {
  return await AsyncStorage.getItem('token');
};

export const fetchActiveCases = async () => {
  try {
    const res = await fetch(`${API_BASE_URL}/api/money-donations/active-cases`);
    const data = await res.json();

    if (!data.success) return [];

    return data.cases.map((c) => ({
      id: c._id,
      name: c.patientName,
      condition: c.category || c.disease || '',
      hospital: c.hospital || '',
      raised: c.raisedAmount || 0,
      goal: c.targetAmount || 1,
      description: c.description || '',
      contact: c.contactNumber || '',
    }));
  } catch (err) {
    console.log(err);
    return [];
  }
};

export const fetchCaseById = async (id) => {
  try {
    const res = await fetch(`${API_BASE_URL}/api/money-donations/active-cases/${id}`);
    const data = await res.json();
    return data.success ? data.case : null;
  } catch (err) {
    console.log('fetchCaseById error:', err.message);
    return null;
  }
};

export const fetchApprovedDonations = async () => {
  try {
    const token = await getToken();

    const res = await fetch(`${API_BASE_URL}/api/money-donations/approved`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    return data.success ? data.donations : [];
  } catch (err) {
    console.log('fetchApprovedDonations error:', err.message);
    return [];
  }
};

export const fetchMyDonations = async () => {
  try {
    const token = await getToken();

    const res = await fetch(`${API_BASE_URL}/api/money-donations/my`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await res.json();
    return data.success ? data.donations : [];
  } catch (err) {
    console.log('fetchMyDonations error:', err.message);
    return [];
  }
};

export const submitDonation = async ({
  donationType,
  caseId,
  amount,
  transactionId,
  screenshot,
  patientName,
}) => {
  try {
    const token = await getToken();

    const formData = new FormData();
    formData.append('donationType', donationType);

    if (caseId) formData.append('caseId', caseId);
    if (patientName) formData.append('patientName', patientName);

    formData.append('amount', String(amount));
    formData.append('transactionId', transactionId);

    if (screenshot) {
      formData.append('screenshot', {
        uri: screenshot.uri,
        name: 'proof.jpg',
        type: 'image/jpeg',
      });
    }

    const res = await fetch(`${API_BASE_URL}/api/money-donations`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
      body: formData,
    });

    return await res.json();
  } catch (err) {
    return {
      success: false,
      message: err.message,
    };
  }
};