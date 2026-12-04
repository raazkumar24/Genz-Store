const CHANNEL_NAME = "genz_app_sync_v1";

let sharedChannel = null;

const getChannel = () => {
  if (typeof BroadcastChannel === "undefined") return null;
  if (!sharedChannel) {
    try {
      sharedChannel = new BroadcastChannel(CHANNEL_NAME);
    } catch {
      return null;
    }
  }
  return sharedChannel;
};

/**
 * Broadcasts an app event to all OTHER open tabs on the same origin.
 */
export const emitTabEvent = (type, payload) => {
  const ch = getChannel();
  if (!ch) return;
  try {
    ch.postMessage({ type, payload, ts: Date.now() });
  } catch {
    // Ignore serialization or closed-channel errors
  }
};

/**
 * Subscribes to cross-tab BroadcastChannel events and optional storage / focus fallbacks.
 * Returns an unsubscribe cleanup function.
 */
export const subscribeTabEvents = (handlers, { storageKeys, onFocus } = {}) => {
  const ch = getChannel();

  const onMessage = (event) => {
    const msg = event?.data;
    if (!msg || typeof msg.type !== "string") return;
    const handler = handlers?.[msg.type];
    if (typeof handler === "function") handler(msg.payload, msg);
  };

  ch?.addEventListener("message", onMessage);

  const onStorage = (e) => {
    if (!Array.isArray(storageKeys) || storageKeys.length === 0) return;
    // e.key === null happens on localStorage.clear()
    if (e.key === null || storageKeys.includes(e.key)) {
      const fn = handlers?.STORAGE;
      if (typeof fn === "function") fn(e);
    }
  };

  const onVisibility = () => {
    if (document.visibilityState === "visible" && typeof onFocus === "function") {
      onFocus();
    }
  };

  if (Array.isArray(storageKeys) && storageKeys.length > 0) {
    window.addEventListener("storage", onStorage);
  }
  if (typeof onFocus === "function") {
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("focus", onFocus);
  }

  return () => {
    ch?.removeEventListener("message", onMessage);
    if (Array.isArray(storageKeys) && storageKeys.length > 0) {
      window.removeEventListener("storage", onStorage);
    }
    if (typeof onFocus === "function") {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("focus", onFocus);
    }
  };
};
