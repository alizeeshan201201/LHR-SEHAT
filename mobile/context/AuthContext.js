import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://192.168.100.10:5000/api/auth';
const NOTIFICATIONS_URL = 'http://192.168.100.10:5000/api/notifications';
const BLOOD_URL = 'http://192.168.100.10:5000/api/blood';
const ORGAN_URL = 'http://192.168.100.10:5000/api/organs';
const MONEY_URL = 'http://192.168.100.10:5000/api/money';
const PUBLIC_URL = 'http://192.168.100.10:5000/api/public';
const SYMPTOMS_URL = 'http://192.168.100.10:5000/api/symptoms';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [moneyDonations, setMoneyDonations] = useState([]);

  useEffect(() => {
    checkLoginStatus();
  }, []);

  const saveUser = async (userData, tokenData = null) => {
    try {
      if (userData) {
        await AsyncStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
      }
      if (tokenData) {
        await AsyncStorage.setItem('token', tokenData);
        setToken(tokenData);
      }
    } catch (err) {
      console.error('Failed to save user data:', err);
    }
  };

  const authFetch = async (endpoint, options = {}, baseUrl = API_URL) => {
    const currentToken = token || (await AsyncStorage.getItem('token'));

    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(currentToken && { Authorization: `Bearer ${currentToken}` }),
        ...options.headers,
      },
    };

    const response = await fetch(`${baseUrl}${endpoint}`, config);
    const data = await response.json();

    if (response.status === 401) {
      await logout();
      throw new Error('Session expired. Please login again.');
    }

    return { response, data };
  };

  const checkLoginStatus = async () => {
    try {
      const storedToken = await AsyncStorage.getItem('token');
      const storedUser = await AsyncStorage.getItem('user');
      const storedDonations = await AsyncStorage.getItem('moneyDonations');

      if (storedDonations) {
        try {
          setMoneyDonations(JSON.parse(storedDonations));
        } catch (e) {
          console.log('Parse stored donations failed');
        }
      }

      if (storedToken && storedUser) {
        setToken(storedToken);

        const response = await fetch(`${API_URL}/verify`, {
          headers: { Authorization: `Bearer ${storedToken}` },
        });

        if (response.ok) {
          const data = await response.json();
          await saveUser(data.user, storedToken);
          fetchUnreadCount(storedToken);
        } else {
          await AsyncStorage.multiRemove(['token', 'user']);
          setToken(null);
          setUser(null);
        }
      }
    } catch (err) {
      console.log('Check login error:', err);
      try {
        const storedUser = await AsyncStorage.getItem('user');
        const storedToken = await AsyncStorage.getItem('token');
        if (storedUser && storedToken) {
          setUser(JSON.parse(storedUser));
          setToken(storedToken);
        }
      } catch (parseErr) {
        console.log('Fallback parse error:', parseErr);
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async (tokenOverride = null) => {
    try {
      const currentToken =
        tokenOverride || token || (await AsyncStorage.getItem('token'));
      if (!currentToken) return;

      const response = await fetch(`${NOTIFICATIONS_URL}/unread-count`, {
        headers: { Authorization: `Bearer ${currentToken}` },
      });

      if (response.ok) {
        const data = await response.json();
        setUnreadNotifications(data.unreadCount);
      }
    } catch (err) {
      console.log('Fetch unread count error:', err);
    }
  };

  const getNotifications = async (page = 1) => {
    try {
      const { response, data } = await authFetch(
        `?page=${page}&limit=20`,
        {},
        NOTIFICATIONS_URL
      );

      if (response.ok) {
        setUnreadNotifications(data.unreadCount);
        return data;
      }
      return null;
    } catch (err) {
      console.log('Get notifications error:', err);
      return null;
    }
  };

  const markNotificationRead = async (notificationId) => {
    try {
      const { response } = await authFetch(
        `/${notificationId}/read`,
        { method: 'PUT' },
        NOTIFICATIONS_URL
      );

      if (response.ok) {
        setUnreadNotifications((prev) => Math.max(0, prev - 1));
        return true;
      }
      return false;
    } catch (err) {
      return false;
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      const { response } = await authFetch(
        '/read-all',
        { method: 'PUT' },
        NOTIFICATIONS_URL
      );

      if (response.ok) {
        setUnreadNotifications(0);
        return true;
      }
      return false;
    } catch (err) {
      return false;
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      const { response } = await authFetch(
        `/${notificationId}`,
        { method: 'DELETE' },
        NOTIFICATIONS_URL
      );
      return response.ok;
    } catch (err) {
      return false;
    }
  };

  const signUp = async (name, email, password, role = 'user', extras = {}) => {
    try {
      setError(null);
      setLoading(true);

      const body = {
        name,
        email,
        password,
        role,
        ...(extras.phone && { phone: extras.phone }),
        ...(extras.bloodGroup && { bloodGroup: extras.bloodGroup }),
        ...(extras.area && { area: extras.area }),
      };

      const response = await fetch(`${API_URL}/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Sign up failed');
      }

      await saveUser(data.user, data.token);

      return { success: true, emailSent: data.emailSent };
    } catch (err) {
      const errorMessage = err.message || 'Something went wrong';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setError(null);
      setLoading(true);

      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      await saveUser(data.user, data.token);

      return { success: true };
    } catch (err) {
      const errorMessage = err.message || 'Something went wrong';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  const verifyEmail = async (code) => {
    try {
      setError(null);

      const { response, data } = await authFetch('/verify-email', {
        method: 'POST',
        body: JSON.stringify({ code }),
      });

      if (!response.ok) {
        throw new Error(data.message || 'Verification failed');
      }

      await saveUser(data.user);

      return { success: true };
    } catch (err) {
      const errorMessage = err.message || 'Verification failed';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const resendCode = async () => {
    try {
      setError(null);

      const { response, data } = await authFetch('/resend-code', {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error(data.message || 'Failed to resend code');
      }

      return { success: true, message: data.message };
    } catch (err) {
      const errorMessage = err.message || 'Failed to resend code';
      return { success: false, error: errorMessage };
    }
  };

  const updateEmail = async (newEmail) => {
    try {
      setError(null);

      const { response, data } = await authFetch('/update-email', {
        method: 'POST',
        body: JSON.stringify({ newEmail }),
      });

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update email');
      }

      await saveUser(data.user);

      return { success: true, message: data.message };
    } catch (err) {
      const errorMessage = err.message || 'Failed to update email';
      return { success: false, error: errorMessage };
    }
  };

  const updateProfile = async (updates) => {
    try {
      setError(null);

      const { response, data } = await authFetch('/profile', {
        method: 'PUT',
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update profile');
      }

      await saveUser(data.user);

      return { success: true, message: data.message, user: data.user };
    } catch (err) {
      const errorMessage = err.message || 'Failed to update profile';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const uploadProfileImage = async (base64Image) => {
    try {
      setError(null);

      const { response, data } = await authFetch('/profile-image', {
        method: 'PUT',
        body: JSON.stringify({ profileImage: base64Image }),
      });

      if (!response.ok) {
        throw new Error(data.message || 'Failed to upload image');
      }

      await saveUser(data.user);

      return { success: true, message: data.message };
    } catch (err) {
      return { success: false, error: err.message || 'Failed to upload image' };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      setError(null);

      const { response, data } = await authFetch('/change-password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (!response.ok) {
        throw new Error(data.message || 'Failed to change password');
      }

      return { success: true, message: data.message };
    } catch (err) {
      return {
        success: false,
        error: err.message || 'Failed to change password',
      };
    }
  };

  const updateEmergencyContacts = async (contacts) => {
    try {
      setError(null);

      const { response, data } = await authFetch('/emergency-contacts', {
        method: 'PUT',
        body: JSON.stringify({ emergencyContacts: contacts }),
      });

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update contacts');
      }

      await saveUser(data.user);

      return { success: true, message: data.message };
    } catch (err) {
      return {
        success: false,
        error: err.message || 'Failed to update contacts',
      };
    }
  };

  const refreshUser = async () => {
    try {
      const { response, data } = await authFetch('/profile');

      if (response.ok) {
        await saveUser(data.user);
        fetchUnreadCount();
        return data.user;
      }
      return null;
    } catch (err) {
      console.log('Refresh user error:', err);
      return null;
    }
  };

  const getProfile = async () => {
    try {
      const { response, data } = await authFetch('/profile');

      if (response.ok) {
        await saveUser(data.user);
        return data.user;
      }
      return null;
    } catch (err) {
      console.log('Get profile error:', err);
      return null;
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.multiRemove(['token', 'user', 'moneyDonations']);
      setToken(null);
      setUser(null);
      setError(null);
      setUnreadNotifications(0);
      setMoneyDonations([]);
    } catch (err) {
      console.log('Logout error:', err);
      setToken(null);
      setUser(null);
      setError(null);
      setUnreadNotifications(0);
      setMoneyDonations([]);
    }
  };

  const clearError = () => setError(null);

  const createBloodRequest = async (requestData) => {
    try {
      const { response, data } = await authFetch(
        '/request',
        {
          method: 'POST',
          body: JSON.stringify(requestData),
        },
        BLOOD_URL
      );

      if (!response.ok)
        throw new Error(data.message || 'Failed to create request');
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const getActiveBloodRequests = async (bloodGroup = null, page = 1) => {
    try {
      const query = bloodGroup
        ? `?bloodGroup=${bloodGroup}&page=${page}`
        : `?page=${page}`;
      const { response, data } = await authFetch(
        `/active${query}`,
        {},
        BLOOD_URL
      );
      if (response.ok) return data;
      return null;
    } catch (err) {
      console.log('Get active requests error:', err);
      return null;
    }
  };

  const getMyBloodRequests = async () => {
    try {
      const { response, data } = await authFetch(
        '/my-requests',
        {},
        BLOOD_URL
      );
      if (response.ok) return data;
      return null;
    } catch (err) {
      console.log('Get my requests error:', err);
      return null;
    }
  };

  const getCompletedBloodRequests = async () => {
    try {
      const { response, data } = await authFetch(
        '/completed',
        {},
        BLOOD_URL
      );
      if (response.ok) return data;
      return null;
    } catch (err) {
      console.log('Get completed requests error:', err);
      return null;
    }
  };

  const pledgeBloodDonation = async (requestId) => {
    try {
      const { response, data } = await authFetch(
        `/pledge/${requestId}`,
        {
          method: 'POST',
        },
        BLOOD_URL
      );
      if (!response.ok) throw new Error(data.message || 'Failed to pledge');
      return { success: true, message: data.message };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const uploadDonationProof = async (requestId, proofImage) => {
    try {
      const { response, data } = await authFetch(
        `/upload-proof/${requestId}`,
        {
          method: 'PUT',
          body: JSON.stringify({ proofImage }),
        },
        BLOOD_URL
      );

      if (!response.ok) {
        throw new Error(data.message || 'Failed to upload proof');
      }
      return { success: true, message: data.message };
    } catch (err) {
      console.log('uploadDonationProof error:', err.message);
      return { success: false, error: err.message };
    }
  };

  const cancelBloodRequest = async (requestId) => {
    try {
      const { response, data } = await authFetch(
        `/cancel/${requestId}`,
        {
          method: 'PUT',
        },
        BLOOD_URL
      );
      if (!response.ok) throw new Error(data.message || 'Failed to cancel');
      return { success: true, message: data.message };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const getBloodRequestDetails = async (requestId) => {
    try {
      const { response, data } = await authFetch(
        `/request/${requestId}`,
        {},
        BLOOD_URL
      );
      if (response.ok) return data;
      return null;
    } catch (err) {
      console.log('Get request details error:', err);
      return null;
    }
  };

  const getCommunityStats = async () => {
    try {
      const { response, data } = await authFetch('/stats', {}, PUBLIC_URL);
      if (response.ok) return data.stats;
      return null;
    } catch (err) {
      console.log('Get community stats error:', err);
      return null;
    }
  };

  const getUrgentBloodRequests = async () => {
    try {
      const { response, data } = await authFetch('/urgent-blood', {}, PUBLIC_URL);
      if (response.ok) return data.requests;
      return [];
    } catch (err) {
      console.log('Get urgent blood error:', err);
      return [];
    }
  };

  const getBlogs = async (category = 'all', search = '', page = 1) => {
    try {
      let qs = `?page=${page}&limit=20`;
      if (category && category !== 'all') qs += `&category=${category}`;
      if (search) qs += `&search=${encodeURIComponent(search)}`;
      const { response, data } = await authFetch(`/blogs${qs}`, {}, PUBLIC_URL);
      if (response.ok) return data;
      return { blogs: [], total: 0 };
    } catch (err) {
      console.log('Get blogs error:', err);
      return { blogs: [], total: 0 };
    }
  };

  const getBlogById = async (id) => {
    try {
      const { response, data } = await authFetch(`/blogs/${id}`, {}, PUBLIC_URL);
      if (response.ok) return data.blog;
      return null;
    } catch (err) {
      console.log('Get blog error:', err);
      return null;
    }
  };

  const getHealthAlerts = async () => {
    try {
      const { response, data } = await authFetch('/health-alerts', {}, PUBLIC_URL);
      if (response.ok) return data.alerts;
      return [];
    } catch (err) {
      console.log('Get alerts error:', err);
      return [];
    }
  };

  const saveOrganPledges = async (living = [], afterDeath = []) => {
    try {
      const { response, data } = await authFetch(
        '/pledges',
        {
          method: 'PUT',
          body: JSON.stringify({ living, afterDeath }),
        },
        ORGAN_URL
      );
      if (!response.ok)
        throw new Error(data.message || 'Failed to save pledges');
      if (data.organPledges) {
        const updatedUser = { ...user, organPledges: data.organPledges };
        await saveUser(updatedUser);
      }
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const getOrganPledges = async () => {
    try {
      const { response, data } = await authFetch('/pledges', {}, ORGAN_URL);
      if (response.ok) return data;
      return null;
    } catch (err) {
      console.log('Get organ pledges error:', err);
      return null;
    }
  };

  const createOrganRequest = async (requestData) => {
    try {
      const { response, data } = await authFetch(
        '/request',
        {
          method: 'POST',
          body: JSON.stringify(requestData),
        },
        ORGAN_URL
      );
      if (!response.ok)
        throw new Error(data.message || 'Failed to create organ request');
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const createOrganOffer = async (offerData) => {
    try {
      const { response, data } = await authFetch(
        '/offer',
        {
          method: 'POST',
          body: JSON.stringify(offerData),
        },
        ORGAN_URL
      );
      if (!response.ok)
        throw new Error(data.message || 'Failed to create organ offer');
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const getActiveOrganRequests = async (organ = null, category = null, page = 1) => {
    try {
      let query = `?page=${page}`;
      if (organ) query += `&organ=${organ}`;
      if (category) query += `&category=${category}`;
      const { response, data } = await authFetch(
        `/requests/active${query}`,
        {},
        ORGAN_URL
      );
      if (response.ok) return data;
      return null;
    } catch (err) {
      console.log('Get active organ requests error:', err);
      return null;
    }
  };

  const getActiveOrganOffers = async (organ = null, category = null, page = 1) => {
    try {
      let query = `?page=${page}`;
      if (organ) query += `&organ=${organ}`;
      if (category) query += `&category=${category}`;
      const { response, data } = await authFetch(
        `/offers/active${query}`,
        {},
        ORGAN_URL
      );
      if (response.ok) return data;
      return null;
    } catch (err) {
      console.log('Get active organ offers error:', err);
      return null;
    }
  };

  const getMyOrganEntries = async () => {
    try {
      const { response, data } = await authFetch(
        '/my-entries',
        {},
        ORGAN_URL
      );
      if (response.ok) return data;
      return null;
    } catch (err) {
      console.log('Get my organ entries error:', err);
      return null;
    }
  };

  const respondToOrganEntry = async (entryId, message = '') => {
    try {
      const { response, data } = await authFetch(
        `/respond/${entryId}`,
        {
          method: 'POST',
          body: JSON.stringify({ message }),
        },
        ORGAN_URL
      );
      if (!response.ok) throw new Error(data.message || 'Failed to respond');
      return { success: true, message: data.message };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const uploadOrganDonationProof = async (entryId, proofImage, proofNotes = '') => {
    try {
      const { response, data } = await authFetch(
        `/upload-proof/${entryId}`,
        {
          method: 'PUT',
          body: JSON.stringify({ proofImage, proofNotes }),
        },
        ORGAN_URL
      );
      if (!response.ok)
        throw new Error(data.message || 'Failed to upload proof');
      return { success: true, message: data.message };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const cancelOrganEntry = async (entryId) => {
    try {
      const { response, data } = await authFetch(
        `/cancel/${entryId}`,
        {
          method: 'PUT',
        },
        ORGAN_URL
      );
      if (!response.ok) throw new Error(data.message || 'Failed to cancel');
      return { success: true, message: data.message };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const getCompletedOrganEntries = async () => {
    try {
      const { response, data } = await authFetch(
        '/completed',
        {},
        ORGAN_URL
      );
      if (response.ok) return data;
      return null;
    } catch (err) {
      console.log('Get completed organ entries error:', err);
      return null;
    }
  };

  const getOrganEntryDetails = async (entryId) => {
    try {
      const { response, data } = await authFetch(
        `/entry/${entryId}`,
        {},
        ORGAN_URL
      );
      if (response.ok) return data;
      return null;
    } catch (err) {
      console.log('Get organ entry details error:', err);
      return null;
    }
  };

  const persistDonations = async (donations) => {
    try {
      await AsyncStorage.setItem('moneyDonations', JSON.stringify(donations));
    } catch (e) {
      console.log('Persist donations error:', e);
    }
  };

  const submitMoneyDonation = async ({ amount, transactionId, screenshot }) => {
    try {
      setError(null);

      try {
        const { response, data } = await authFetch(
          '/donate',
          {
            method: 'POST',
            body: JSON.stringify({
              amount,
              transactionId,
              screenshot,
            }),
          },
          MONEY_URL
        );

        if (response.ok) {
          await getMyMoneyDonations();
          return { success: true, data, message: data.message || 'Submitted for approval' };
        }
        throw new Error(data.message || 'Backend not available');
      } catch (backendErr) {
        console.log('Money backend not ready, using local fallback:', backendErr.message);
        const newDonation = {
          id: `DN${Date.now()}`,
          userId: user?._id || user?.id,
          userName: user?.name || 'User',
          userPhone: user?.phone || '',
          amount: parseInt(amount),
          transactionId: transactionId.trim(),
          screenshot,
          status: 'pending',
          submittedAt: new Date().toISOString(),
          approvedAt: null,
          patientHelped: null,
          billUrl: null,
        };
        const updated = [newDonation, ...moneyDonations];
        setMoneyDonations(updated);
        await persistDonations(updated);
        return { success: true, data: newDonation, message: 'Submitted for admin approval (offline)' };
      }
    } catch (err) {
      const errorMessage = err.message || 'Failed to submit donation';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const getMyMoneyDonations = async () => {
    try {
      const { response, data } = await authFetch('/my-donations', {}, MONEY_URL);
      if (response.ok) {
        setMoneyDonations(data.donations || []);
        await persistDonations(data.donations || []);
        return data;
      }
      return { donations: moneyDonations };
    } catch (err) {
      console.log('Get my money donations error (using cache):', err.message);
      return { donations: moneyDonations };
    }
  };

  const getMoneyDonationDetails = async (donationId) => {
    try {
      const { response, data } = await authFetch(`/donation/${donationId}`, {}, MONEY_URL);
      if (response.ok) return data;
      const local = moneyDonations.find((d) => d.id === donationId);
      return local ? { donation: local } : null;
    } catch (err) {
      const local = moneyDonations.find((d) => d.id === donationId);
      return local ? { donation: local } : null;
    }
  };

  const getActiveMoneyCases = async (page = 1) => {
    try {
      const { response, data } = await authFetch(
        `/cases/active?page=${page}`,
        {},
        MONEY_URL
      );
      if (response.ok) return data;
      return null;
    } catch (err) {
      console.log('Get active money cases error:', err);
      return null;
    }
  };

  const getMoneyCaseDetails = async (caseId) => {
    try {
      const { response, data } = await authFetch(`/case/${caseId}`, {}, MONEY_URL);
      if (response.ok) return data;
      return null;
    } catch (err) {
      console.log('Get money case details error:', err);
      return null;
    }
  };

  const cancelMoneyDonation = async (donationId) => {
    try {
      const { response, data } = await authFetch(
        `/cancel/${donationId}`,
        { method: 'PUT' },
        MONEY_URL
      );
      if (response.ok) {
        await getMyMoneyDonations();
        return { success: true, message: data.message };
      }
      const updated = moneyDonations.filter((d) => d.id !== donationId);
      setMoneyDonations(updated);
      await persistDonations(updated);
      return { success: true, message: 'Cancelled' };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const pledgeOrganWithProof = async (entryId, proofImage, message = '') => {
    try {
      const { response, data } = await authFetch(
        `/pledge-with-proof/${entryId}`,
        {
          method: 'POST',
          body: JSON.stringify({ proofImage, message }),
        },
        ORGAN_URL
      );
      if (!response.ok) throw new Error(data.message || 'Failed to submit pledge');
      return { success: true, message: data.message };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const getPendingMoneyDonations = async () => {
    try {
      const { response, data } = await authFetch('/admin/pending', {}, MONEY_URL);
      if (response.ok) return data;
      return { donations: moneyDonations.filter((d) => d.status === 'pending') };
    } catch (err) {
      return { donations: moneyDonations.filter((d) => d.status === 'pending') };
    }
  };

  const approveMoneyDonation = async (donationId, patientHelped = null) => {
    try {
      const { response, data } = await authFetch(
        `/admin/approve/${donationId}`,
        {
          method: 'PUT',
          body: JSON.stringify({ patientHelped }),
        },
        MONEY_URL
      );
      if (response.ok) {
        await getMyMoneyDonations();
        return { success: true, message: data.message };
      }
      const updated = moneyDonations.map((d) =>
        d.id === donationId
          ? { ...d, status: 'approved', approvedAt: new Date().toISOString(), patientHelped }
          : d
      );
      setMoneyDonations(updated);
      await persistDonations(updated);
      return { success: true, message: 'Approved (offline)' };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const rejectMoneyDonation = async (donationId, reason = '') => {
    try {
      const { response, data } = await authFetch(
        `/admin/reject/${donationId}`,
        {
          method: 'PUT',
          body: JSON.stringify({ reason }),
        },
        MONEY_URL
      );
      if (response.ok) {
        await getMyMoneyDonations();
        return { success: true, message: data.message };
      }
      const updated = moneyDonations.map((d) =>
        d.id === donationId ? { ...d, status: 'rejected', rejectionReason: reason } : d
      );
      setMoneyDonations(updated);
      await persistDonations(updated);
      return { success: true, message: 'Rejected (offline)' };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const uploadCaseBill = async (caseId, billImage, billNotes = '') => {
    try {
      const { response, data } = await authFetch(
        `/admin/upload-bill/${caseId}`,
        {
          method: 'POST',
          body: JSON.stringify({ billImage, billNotes }),
        },
        MONEY_URL
      );
      if (!response.ok) throw new Error(data.message || 'Failed to upload bill');
      return { success: true, message: data.message };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const saveSymptomHistory = async (historyData) => {
    try {
      const { response, data } = await authFetch(
        '/history',
        {
          method: 'POST',
          body: JSON.stringify(historyData),
        },
        SYMPTOMS_URL
      );
      if (!response.ok) throw new Error(data.message || 'Failed to save');
      return { success: true, historyId: data.historyId };
    } catch (err) {
      console.log('Save symptom history error:', err.message);
      return { success: false, error: err.message };
    }
  };

  const getSymptomHistory = async () => {
    try {
      const { response, data } = await authFetch('/history', {}, SYMPTOMS_URL);
      if (response.ok) return data;
      return { history: [] };
    } catch (err) {
      console.log('Get symptom history error:', err.message);
      return { history: [] };
    }
  };

  const deleteSymptomHistory = async (id) => {
    try {
      const { response, data } = await authFetch(
        `/history/${id}`,
        { method: 'DELETE' },
        SYMPTOMS_URL
      );
      if (!response.ok) throw new Error(data.message);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const clearAllSymptomHistory = async () => {
    try {
      const { response, data } = await authFetch(
        '/history',
        { method: 'DELETE' },
        SYMPTOMS_URL
      );
      if (!response.ok) throw new Error(data.message);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const submitModelFeedback = async (feedbackData) => {
    try {
      const { response, data } = await authFetch(
        '/feedback',
        {
          method: 'POST',
          body: JSON.stringify(feedbackData),
        },
        SYMPTOMS_URL
      );
      if (!response.ok) throw new Error(data.message || 'Failed to submit');
      return { success: true, message: data.message };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const computedMoneyStats = React.useMemo(() => {
    const approved = moneyDonations.filter((d) => d.status === 'approved');
    return {
      totalAmount: approved.reduce((sum, d) => sum + (d.amount || 0), 0),
      approvedCount: approved.length,
      pendingCount: moneyDonations.filter((d) => d.status === 'pending').length,
      rejectedCount: moneyDonations.filter((d) => d.status === 'rejected').length,
      livesSaved: approved.filter((d) => d.patientHelped).length,
      totalDonations: moneyDonations.length,
    };
  }, [moneyDonations]);

  const contextValue = {
    user,
    token,
    loading,
    error,
    signUp,
    login,
    logout,
    verifyEmail,
    resendCode,
    updateEmail,
    updateProfile,
    uploadProfileImage,
    changePassword,
    updateEmergencyContacts,
    refreshUser,
    getProfile,
    unreadNotifications,
    fetchUnreadCount,
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    createBloodRequest,
    getActiveBloodRequests,
    getMyBloodRequests,
    getCompletedBloodRequests,
    pledgeBloodDonation,
    uploadDonationProof,
    cancelBloodRequest,
    getBloodRequestDetails,
    saveOrganPledges,
    getOrganPledges,
    createOrganRequest,
    createOrganOffer,
    getActiveOrganRequests,
    getActiveOrganOffers,
    getMyOrganEntries,
    respondToOrganEntry,
    uploadOrganDonationProof,
    cancelOrganEntry,
    getCompletedOrganEntries,
    getOrganEntryDetails,
    pledgeOrganWithProof,
    moneyDonations,
    submitMoneyDonation,
    getMyMoneyDonations,
    getMoneyDonationDetails,
    getActiveMoneyCases,
    getMoneyCaseDetails,
    cancelMoneyDonation,
    moneyDonationStats: computedMoneyStats,
    getPendingMoneyDonations,
    approveMoneyDonation,
    rejectMoneyDonation,
    uploadCaseBill,
    getCommunityStats,
    getUrgentBloodRequests,
    getBlogs,
    getBlogById,
    getHealthAlerts,
    clearError,
    isAuthenticated: !!token,
    isVerified: user?.isEmailVerified === true,
    bloodGroup: user?.bloodGroup || null,
    area: user?.area || null,
    reliabilityScore: user?.reliabilityScore || 50,
    donationStats: user?.donationStats || {
      totalDonations: 0,
      lastDonationDate: null,
      nextEligibleDate: null,
      totalAmountDonated: 0,
      livesImpacted: 0,
    },
    pledgeStats: user?.pledgeStats || {
      totalPledges: 0,
      fulfilledPledges: 0,
      activePledges: 0,
      cancelledPledges: 0,
    },
    badges: user?.badges || [],
    canDonateBlood: user?.canDonateBlood || false,
    healthInfo: user?.healthInfo || {
      hasChronicDisease: false,
      isSmoker: false,
      lastHealthCheckup: null,
      allergies: [],
      medications: [],
      isEligibleForDonation: true,
    },
    organPledges: user?.organPledges || {
      living: [],
      afterDeath: [],
      pledgedAt: null,
      lastUpdatedAt: null,
    },
    organDonationStats: user?.organDonationStats || {
      totalOrgansDonated: 0,
      organsOffered: 0,
      organsDonatedList: [],
    },
    language: user?.language || 'en',
    fullAddress: user?.fullAddress || 'Lahore',
    emergencyContacts: user?.emergencyContacts || [],
    saveSymptomHistory,
    getSymptomHistory,
    deleteSymptomHistory,
    clearAllSymptomHistory,
    submitModelFeedback,
  };

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
}