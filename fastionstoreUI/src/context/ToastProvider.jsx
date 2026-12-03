import React, { useState, useCallback, useMemo, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  AlertTriangle,
  Check,
  Copy,
  Heart,
  HeartOff,
  Info,
  Package,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { ToastContext } from "./ToastContext";
import { optimiseImage } from "../components/drop/adapt";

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

// Icon chip per toast kind, in the store palette (ink card, soft pastel chips).
const KINDS = {
  cart: { Icon: ShoppingBag, chip: "bg-butter text-ink" },
  heart: { Icon: Heart, chip: "bg-blush text-brand", fill: true },
  "heart-off": { Icon: HeartOff, chip: "bg-white/10 text-white" },
  success: { Icon: Check, chip: "bg-mint text-ink" },
  error: { Icon: AlertCircle, chip: "bg-brand text-white" },
  warning: { Icon: AlertTriangle, chip: "bg-marigold text-white" },
  copy: { Icon: Copy, chip: "bg-lilac text-ink" },
  trash: { Icon: Trash2, chip: "bg-white/10 text-white" },
  package: { Icon: Package, chip: "bg-cloud text-ink" },
  info: { Icon: Info, chip: "bg-white/10 text-white" },
};

const kindOf = (toast) => {
  if (KINDS[toast.icon]) return toast.icon;
  if (toast.icon === "bag") return "cart";
  if (KINDS[toast.type]) return toast.type;
  return "info";
};

// Single toast: swipe sideways (or tap X) to dismiss.
const ToastItem = React.memo(({ toast, onRemove }) => {
  const { Icon, chip, fill } = KINDS[kindOf(toast)];
  const urgent = toast.type === "error" || toast.type === "warning";

  return (
    <motion.div
      layout
      role={urgent ? "alert" : "status"}
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.16 } }}
      transition={{ type: "spring", damping: 26, stiffness: 340 }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.6}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 80 || Math.abs(info.velocity.x) > 500) onRemove(toast.id);
      }}
      className="pointer-events-auto relative flex touch-pan-y items-center gap-3 overflow-hidden rounded-[20px] bg-ink p-2.5 pr-2 font-outfit text-white shadow-[0_24px_48px_-18px_rgba(0,0,0,0.55)] ring-1 ring-white/5"
    >
      {toast.image ? (
        <span className="relative h-14 w-11 shrink-0 overflow-hidden rounded-xl bg-white/10">
          <img src={optimiseImage(toast.image, 120)} alt="" className="size-full object-cover" draggable={false} />
          <span className={`absolute -bottom-0.5 -right-0.5 grid size-5 place-items-center rounded-full ring-2 ring-ink ${chip}`}>
            <Icon size={11} strokeWidth={2.5} className={fill ? "fill-current" : ""} />
          </span>
        </span>
      ) : (
        <span className={`grid size-10 shrink-0 place-items-center rounded-full ${chip}`}>
          <Icon size={17} strokeWidth={2.2} className={fill ? "fill-current" : ""} />
        </span>
      )}

      <div className="min-w-0 flex-1 py-0.5">
        {toast.headline ? (
          <>
            <p className="text-sm font-semibold leading-tight">{toast.headline}</p>
            <p className="mt-0.5 truncate text-xs text-white/60">{toast.message}</p>
          </>
        ) : (
          <p className="text-[13px] font-medium leading-snug">{toast.message}</p>
        )}
      </div>

      {toast.action?.to && (
        <Link
          to={toast.action.to}
          onClick={() => onRemove(toast.id)}
          className="shrink-0 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-ink transition-transform hover:scale-105 active:scale-95"
        >
          {toast.action.label}
        </Link>
      )}
      <button
        type="button"
        onClick={() => onRemove(toast.id)}
        className="grid size-8 shrink-0 place-items-center rounded-full text-white/45 transition-colors hover:bg-white/10 hover:text-white"
        aria-label="Dismiss notification"
      >
        <X size={15} />
      </button>

      {/* Time left: scaleX keeps it on the compositor */}
      <motion.span
        aria-hidden
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0 }}
        transition={{ duration: toast.duration / 1000, ease: "linear" }}
        className="absolute inset-x-4 bottom-0 h-[2px] origin-left rounded-full bg-white/25"
      />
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
      let image = "";
      let action = null;

      if (typeof optionsOrIcon === "string") {
        icon = optionsOrIcon;
      } else if (optionsOrIcon && typeof optionsOrIcon === "object") {
        duration = optionsOrIcon.duration || duration;
        title = optionsOrIcon.title || "";
        icon = optionsOrIcon.icon || null;
        image = optionsOrIcon.image || "";
        action = optionsOrIcon.action || null;
      }
      // Only explicit titles are shown on the toast; auto titles below just label the admin feed.
      const headline = sanitizeText(title);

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
        headline,
        image,
        action,
        duration,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setToasts((prev) => [newToast, ...prev.filter((t) => t.message !== cleanMessage)].slice(0, 3));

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

      {/* Toast stack: bottom-centre on phones (thumb reach), bottom-right on larger screens; newest nearest the edge */}
      <div
        className="pointer-events-none fixed inset-x-3 bottom-3 z-[999999] flex flex-col gap-2 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[380px]"
        aria-live="polite"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {[...toasts].reverse().map((toast) => (
            <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};