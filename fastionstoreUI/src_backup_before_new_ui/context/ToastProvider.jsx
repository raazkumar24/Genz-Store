import React, { useState, useCallback, useMemo, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Info,
  X,
  Copy,
  Heart,
  ShoppingCart,
  Package,
  Trash2,
} from "lucide-react";
import { ToastContext } from "./ToastContext";

// Play subtle, soft audio chime for notifications
function playToastChime(type) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === "error") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(160, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.18);
    } else {
      osc.type = "sine";
      const startFreq = type === "success" || type === "cart" ? 587.33 : 523.25;
      const endFreq = type === "success" || type === "cart" ? 880.0 : 659.25;
      osc.frequency.setValueAtTime(startFreq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(endFreq, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.22);
    }
  } catch (_e) {
    // Audio autoplay restrictions or offline, fail gracefully
  }
}

// Strip all emoji characters to ensure clean Lucide iconography
function sanitizeText(str) {
  if (!str) return "";
  return String(str)
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

// Dedicated single toast component to prevent re-render jitter
const ToastItem = React.memo(({ toast, onRemove }) => {
  const isCart =
    toast.type === "cart" ||
    toast.icon === "cart" ||
    toast.icon === "bag" ||
    toast.message?.toLowerCase().includes("cart") ||
    toast.message?.toLowerCase().includes("bag");

  const isPackage =
    toast.type === "package" ||
    toast.icon === "package" ||
    toast.title?.toLowerCase().includes("drop") ||
    toast.title?.toLowerCase().includes("product");

  const isCopy = toast.type === "copy" || toast.icon === "copy";
  const isHeart = toast.type === "heart" || toast.icon === "heart";
  const isTrash = toast.type === "trash" || toast.icon === "trash" || toast.message?.toLowerCase().includes("deleted");
  const isError = toast.type === "error";
  const isWarning = toast.type === "warning";
  const isSuccess = toast.type === "success" || isCart || isPackage;

  // Ink toast with a single accent: volt = positive, cinnabar = error, amber = warning.
  let Icon = Info;
  let accent = "text-white/70";
  let bar = "bg-white/40";
  if (isCart) Icon = ShoppingCart;
  else if (isPackage) Icon = Package;
  else if (isTrash) Icon = Trash2;
  else if (isError) Icon = AlertCircle;
  else if (isWarning) Icon = AlertTriangle;
  else if (isCopy) Icon = Copy;
  else if (isHeart) Icon = Heart;
  else if (isSuccess) Icon = CheckCircle2;

  if (isError) {
    accent = "text-[var(--color-primary)]";
    bar = "bg-[var(--color-primary)]";
  } else if (isWarning) {
    accent = "text-amber-400";
    bar = "bg-amber-400";
  } else if (isSuccess || isHeart) {
    accent = "text-[var(--color-volt)]";
    bar = "bg-[var(--color-volt)]";
  }
  const iconComp = <Icon size={16} strokeWidth={2} className={`${accent} ${isHeart ? "fill-current" : ""}`} />;

  const cleanTitle = sanitizeText(toast.title);
  const cleanMessage = sanitizeText(toast.message);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40, transition: { duration: 0.2 } }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="pointer-events-auto relative overflow-hidden bg-[var(--color-text)] text-white px-4 py-3.5 shadow-[4px_4px_0_0_rgba(0,0,0,0.18)] sm:w-[360px]"
      style={{ willChange: "transform, opacity" }}
    >
      <div className="flex items-start gap-3">
        {/* Status Badge with Pure Lucide Icon (Zero Emojis) */}
        <div className="flex h-5 shrink-0 items-center">{iconComp}</div>

        {/* Body Content */}
        <div className="flex-1 min-w-0 pr-1">
          <div className="flex items-center justify-between mb-0.5">
            <span className="text-[13px] font-semibold text-white">
              {cleanTitle}
            </span>
            <span className="font-mono text-[10px] text-white/40">
              {toast.timestamp}
            </span>
          </div>
          <p className="text-[12px] text-white/70 leading-snug break-words">
            {cleanMessage}
          </p>
        </div>

        {/* Dismiss Button */}
        <button
          type="button"
          onClick={() => onRemove(toast.id)}
          className="flex h-6 w-6 shrink-0 items-center justify-center text-white/50 hover:text-white transition-colors cursor-pointer"
          aria-label="Close notification"
        >
          <X size={14} strokeWidth={2.5} />
        </button>
      </div>

      {/* Hardware-accelerated Progress Bar (Smooth, zero repaint flicker) */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white/10 overflow-hidden">
        <motion.div
          initial={{ width: "100%" }}
          animate={{ width: "0%" }}
          transition={{ duration: toast.duration / 1000, ease: "linear" }}
          className={`h-full ${bar}`}
        />
      </div>
    </motion.div>
  );
});

ToastItem.displayName = "ToastItem";

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem("fastion_notifications");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const timeoutsRef = useRef(new Map());

  const removeToast = useCallback((id) => {
    if (timeoutsRef.current.has(id)) {
      clearTimeout(timeoutsRef.current.get(id));
      timeoutsRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = "info", optionsOrIcon = null) => {
      const id = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      let duration = 4000;
      let title = "";
      let icon = null;

      if (typeof optionsOrIcon === "string") {
        icon = optionsOrIcon;
      } else if (optionsOrIcon && typeof optionsOrIcon === "object") {
        duration = optionsOrIcon.duration || duration;
        title = optionsOrIcon.title || "";
        icon = optionsOrIcon.icon || null;
      }

      const msgLower = String(message || "").toLowerCase();

      if (!title) {
        if (type === "cart" || icon === "cart" || icon === "bag" || msgLower.includes("cart") || msgLower.includes("bag")) {
          title = "Cart Updated";
          if (!icon) icon = "cart";
        } else if (type === "package" || icon === "package" || msgLower.includes("drop") || msgLower.includes("product")) {
          title = "Catalog";
          if (!icon) icon = "package";
        } else if (type === "success") {
          title = "Success";
        } else if (type === "error") {
          title = "Error";
        } else if (type === "warning") {
          title = "Attention";
        } else if (type === "copy" || icon === "copy") {
          title = "Copied";
        } else if (type === "heart" || icon === "heart") {
          title = "Wishlist";
        } else {
          title = "Notification";
        }
      }

      const cleanMessage = sanitizeText(message);
      const cleanTitle = sanitizeText(title);

      const newToast = {
        id,
        message: cleanMessage,
        type,
        icon,
        title: cleanTitle,
        duration,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setToasts((prev) => [newToast, ...prev.filter((t) => t.message !== cleanMessage)].slice(0, 4));

      setNotifications((prev) => {
        const updated = [newToast, ...prev].slice(0, 30);
        try {
          localStorage.setItem("fastion_notifications", JSON.stringify(updated));
        } catch {}
        return updated;
      });

      playToastChime(type);

      const timer = setTimeout(() => {
        removeToast(id);
      }, duration);
      timeoutsRef.current.set(id, timer);
    },
    [removeToast]
  );

  const clearNotifications = useCallback(() => {
    setNotifications([]);
    try {
      localStorage.removeItem("fastion_notifications");
    } catch {}
  }, []);

  const contextValue = useMemo(
    () => ({ addToast, removeToast, toasts, notifications, clearNotifications }),
    [addToast, removeToast, toasts, notifications, clearNotifications]
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}

      {/* Floating Streetwear Toast Container (Zero Emojis, Pure Lucide SVGs, Mobile Responsive) */}
      <div
        className="fixed top-3 inset-x-3 sm:inset-x-auto sm:top-5 sm:right-5 z-[999999] flex flex-col gap-2 sm:max-w-md pointer-events-none"
        aria-live="polite"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};