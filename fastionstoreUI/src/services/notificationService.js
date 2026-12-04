import axios from 'axios';
import { API_URL } from './api';
import { emitTabEvent } from '../utils/tabSync';

const CACHE_KEY = 'genz_admin_notifications_cache';

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
});

export const getCachedAdminNotifications = () => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeCache = (list) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage quota errors
  }
};

export const fetchAdminNotifications = async () => {
  try {
    const response = await axios.get(`${API_URL}/notifications`, {
      headers: getAuthHeaders(),
      timeout: 20000,
    });
    const list = Array.isArray(response.data?.notifications) ? response.data.notifications : [];
    writeCache(list);
    return { supported: true, notifications: list };
  } catch (error) {
    if (error?.response?.status === 404) {
      return { supported: false, notifications: null };
    }
    return { supported: null, notifications: null };
  }
};

export const clearAdminNotifications = async () => {
  writeCache([]);
  emitTabEvent('ADMIN_NOTIFS_UPDATED', []);
  try {
    await axios.delete(`${API_URL}/notifications`, {
      headers: getAuthHeaders(),
      timeout: 20000,
    });
    return true;
  } catch {
    return false;
  }
};
