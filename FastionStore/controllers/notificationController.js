import AdminNotification from '../models/AdminNotification.js';

const MAX_NOTIFICATIONS = 40;
let inMemoryNotifications = [];

const formatTime = (dateVal) => {
  const d = dateVal ? new Date(dateVal) : new Date();
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
};

const serializeNotification = (doc) => ({
  id: String(doc._id || doc.id),
  title: doc.title,
  message: doc.message,
  type: doc.type || 'info',
  actorId: doc.actorId || '',
  createdAt: doc.createdAt || new Date().toISOString(),
  timestamp: formatTime(doc.createdAt),
});

/**
 * Shared server-side helper so every admin mutation (from mobile, desktop, or API)
 * logs a persistent notification visible across all signed-in admin devices.
 */
export const logAdminNotification = async ({ title, message, type = 'info', actorId = '' }) => {
  if (!title && !message) return null;

  const entry = {
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: String(title || 'Activity').trim(),
    message: String(message || '').trim(),
    type,
    actorId: actorId ? String(actorId) : '',
    createdAt: new Date(),
  };

  inMemoryNotifications = [entry, ...inMemoryNotifications].slice(0, MAX_NOTIFICATIONS);

  try {
    const saved = await AdminNotification.create({
      title: entry.title,
      message: entry.message,
      type: entry.type,
      actorId: entry.actorId,
      createdAt: entry.createdAt,
    });
    return serializeNotification(saved.toObject());
  } catch {
    return serializeNotification(entry);
  }
};

export const getAdminNotifications = async (req, res) => {
  try {
    const docs = await AdminNotification.find({})
      .sort({ createdAt: -1 })
      .limit(MAX_NOTIFICATIONS)
      .lean();

    if (Array.isArray(docs)) {
      return res.status(200).json({
        notifications: docs.map(serializeNotification),
      });
    }
  } catch {
    // Fallback to in-memory list when MongoDB is unavailable
  }

  return res.status(200).json({
    notifications: inMemoryNotifications.map(serializeNotification),
  });
};

export const createAdminNotification = async (req, res) => {
  try {
    const { title, message, type } = req.body || {};
    if (!message || !String(message).trim()) {
      return res.status(400).json({ message: 'Notification message is required.' });
    }
    const created = await logAdminNotification({
      title: title || 'Activity',
      message,
      type: ['success', 'info', 'warning', 'error'].includes(type) ? type : 'info',
      actorId: req.user?.id || '',
    });
    return res.status(201).json({ notification: created });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to create notification', error: error.message });
  }
};

export const clearAdminNotifications = async (req, res) => {
  inMemoryNotifications = [];
  try {
    await AdminNotification.deleteMany({});
  } catch {
    // Fallback cleared above
  }
  return res.status(200).json({ success: true, notifications: [] });
};
