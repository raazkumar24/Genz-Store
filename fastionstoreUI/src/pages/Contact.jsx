import React, { useState } from "react";
import {
  ArrowRight,
  Check,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  Send,
} from "lucide-react";
import { useToast } from "../context/ToastContext";

const TOPICS = [
  "Order Tracking & Dispatch",
  "14-Day Size Exchange",
  "Product Fit & GSM Advice",
  "Payment & COD Query",
  "Wholesale & Collaborations",
];

const CHANNELS = [
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "+91 98765 43210",
    note: "Fastest — under 5 min",
    href: "https://wa.me/919876543210",
    tone: "bg-mint",
  },
  {
    icon: Mail,
    label: "Email",
    value: "support@genzstore.com",
    note: "Replies within 2 hours",
    href: "mailto:support@genzstore.com",
    tone: "bg-cloud",
  },
  {
    icon: MapPin,
    label: "Studio",
    value: "Bandra West, Mumbai",
    note: "Linking Road, 400050",
    tone: "bg-butter",
  },
  {
    icon: RotateCcw,
    label: "Exchanges",
    value: "14-day doorstep pickup",
    note: "Zero restocking fees",
    tone: "bg-blush",
  },
];

const HOURS = [
  ["Monday – Saturday", "10:00 AM – 9:00 PM"],
  ["Sunday", "11:00 AM – 6:00 PM"],
  ["Same-day dispatch cutoff", "2:00 PM"],
];

const field =
  "w-full rounded-2xl border border-line bg-canvas px-4 py-3 text-sm font-semibold placeholder:font-medium placeholder:text-muted/80 focus:border-ink focus:bg-white focus:outline-none";

const faqs = [
  {
    q: "How fast will my order dispatch from the warehouse?",
    a: "All in-stock drop orders placed before 2:00 PM IST dispatch the same business day. Delivery across major Indian metros takes 24 to 48 hours, and 3 to 4 business days for all other tier-2/3 pincodes.",
  },
  {
    q: "How does the 14-day reverse doorstep exchange work?",
    a: "If the size or silhouette isn't exactly how you like it, simply contact our concierge team or WhatsApp with your Order ID. We arrange an automated free doorstep reverse pickup and dispatch your replacement size simultaneously.",
  },
  {
    q: "Are all garments true 280+ GSM heavyweight cotton?",
    a: "Yes. Every tee and hoodie in our archive is crafted from 280 to 400 GSM 100% combed ring-spun organic cotton. Pre-shrunk and bio-enzyme washed so that the fabric maintains its sharp, structured boxy drape.",
  },
  {
    q: "Do you offer Cash on Delivery (COD) across India?",
    a: "Yes, COD is active across 26,000+ Indian pincodes. You can also pay seamlessly online via UPI, Credit/Debit Cards, and Net Banking.",
  },
  {
    q: "What are the recommended care instructions for high-density prints?",
    a: "Wash inside-out in cold water using gentle cycle detergent. Do not bleach or tumble dry on high heat. Iron on reverse side of prints to preserve archival pigment crispness.",
  },
];

const Contact = () => {
  const { addToast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    orderId: "",
    subject: "Order Tracking & Dispatch",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      addToast("Message sent — we’ll reply within 2 business hours.", "success");
      setFormData({
        name: "",
        email: "",
        orderId: "",
        subject: "Order Tracking & Dispatch",
        message: "",
      });
    }, 700);
  };

  return (
    <div className="pb-8">
      {/* Header */}
      <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[36px] bg-mint px-6 py-12 sm:px-10 sm:py-16">
          <span className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-white/40" />
          <span className="pointer-events-none absolute -bottom-32 right-48 hidden h-64 w-64 rounded-full bg-white/30 md:block" />
          <div className="stagger-in relative max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-bold backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-green-600" />
              </span>
              Crew online now
            </span>
            <h1 className="mt-5 font-display text-5xl font-extrabold leading-[0.92] tracking-[-0.045em] sm:text-7xl">
              Get in <span className="text-outline-primary">touch</span>
            </h1>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-ink/70 sm:text-base">
              Questions about a drop, sizing or an exchange? Our Mumbai crew replies fast — usually
              within a couple of hours.
            </p>
          </div>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {CHANNELS.map(({ icon: Icon, label, value, note, href, tone }) => {
            const inner = (
              <>
                <div className="flex items-center justify-between">
                  <span className={`grid h-12 w-12 place-items-center rounded-full ${tone}`}>
                    <Icon size={20} />
                  </span>
                  {href && (
                    <ArrowRight
                      size={18}
                      className="-rotate-45 text-muted transition group-hover:rotate-0 group-hover:text-ink"
                    />
                  )}
                </div>
                <p className="mt-6 text-xs font-bold uppercase tracking-[0.14em] text-muted">
                  {label}
                </p>
                <p className="mt-1 truncate font-display text-lg font-extrabold tracking-[-0.02em]">
                  {value}
                </p>
                <p className="text-sm text-muted">{note}</p>
              </>
            );
            return href ? (
              <a
                key={label}
                href={href}
                target={href.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className="group rounded-[28px] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_-20px_rgba(20,20,20,0.25)]"
              >
                {inner}
              </a>
            ) : (
              <div key={label} className="rounded-[28px] bg-white p-5">
                {inner}
              </div>
            );
          })}
        </div>
      </section>

      {/* Form + info */}
      <section className="mx-auto grid max-w-7xl items-start gap-3 px-4 pt-3 sm:px-6 lg:grid-cols-[1.5fr_1fr] lg:px-8">
        <div className="rounded-[32px] bg-white p-6 sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Write to us</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.04em] sm:text-4xl">
            Send a message
          </h2>
          <p className="mt-1 text-sm text-muted">Add your order ID if it’s about an order.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-bold">Name *</span>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Kabir Sen"
                  className={field}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-bold">Email *</span>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="kabir@example.com"
                  className={field}
                />
              </label>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-sm font-bold">
                Order ID <span className="font-medium text-muted">(optional)</span>
              </span>
              <input
                type="text"
                name="orderId"
                value={formData.orderId}
                onChange={handleChange}
                placeholder="e.g. GNZ-89240"
                className={field}
              />
            </label>

            <fieldset>
              <legend className="mb-2 text-sm font-bold">What’s it about?</legend>
              <div className="flex flex-wrap gap-2">
                {TOPICS.map((t) => {
                  const on = formData.subject === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setFormData({ ...formData, subject: t })}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                        on
                          ? "border-ink bg-ink text-white"
                          : "border-line bg-white hover:border-ink/40"
                      }`}
                    >
                      {on && <Check size={14} />}
                      {t}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <label className="block">
              <span className="mb-1.5 block text-sm font-bold">Message *</span>
              <textarea
                name="message"
                required
                rows={5}
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell us what you need — sizes, colours, order details…"
                className={`${field} resize-none`}
              />
            </label>

            <button
              type="submit"
              disabled={loading}
              className="group inline-flex w-full items-center justify-center gap-3 rounded-full bg-ink py-2 pl-6 pr-2 text-sm font-bold text-white transition hover:bg-brand disabled:opacity-60 sm:w-auto"
            >
              {loading ? "Sending…" : "Send message"}
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink">
                <Send size={15} />
              </span>
            </button>
          </form>
        </div>

        <div className="space-y-3">
          <div className="rounded-[32px] bg-ink p-6 text-white sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 font-display text-xl font-extrabold tracking-[-0.02em]">
                <Clock size={18} className="text-brand" /> Studio hours
              </p>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold">
                IST
              </span>
            </div>
            <dl className="mt-6 space-y-3 text-sm">
              {HOURS.map(([d, h]) => (
                <div
                  key={d}
                  className="flex items-center justify-between gap-3 border-b border-white/10 pb-3 last:border-0 last:pb-0"
                >
                  <dt className="text-white/60">{d}</dt>
                  <dd className="font-bold">{h}</dd>
                </div>
              ))}
            </dl>
            <ul className="mt-6 space-y-2 rounded-[20px] bg-white/[0.06] p-4 text-sm text-white/75">
              {[
                "Same-day dispatch on in-stock drops",
                "Doorstep pickup across 26,000+ pincodes",
                "Free size swaps, no restocking fee",
              ].map((t) => (
                <li key={t} className="flex items-center gap-2.5">
                  <Check size={14} className="shrink-0 text-brand" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <a
            href="https://wa.me/919876543210"
            target="_blank"
            rel="noreferrer"
            className="group flex items-center gap-4 rounded-[32px] bg-butter p-6 transition hover:-translate-y-0.5"
          >
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-ink text-white">
              <MessageCircle size={22} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-xl font-extrabold tracking-[-0.02em]">
                Need help right now?
              </span>
              <span className="block text-sm text-ink/70">
                WhatsApp us for sizing or tracking — replies in minutes.
              </span>
            </span>
            <ArrowRight size={20} className="shrink-0 transition group-hover:translate-x-1" />
          </a>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1fr_1.6fr] lg:px-8">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">FAQ</p>
          <h2 className="mt-2 font-display text-4xl font-extrabold leading-[0.95] tracking-[-0.04em] sm:text-5xl">
            Quick <span className="text-outline-primary">answers</span>
          </h2>
          <p className="mt-3 max-w-sm text-sm text-muted">
            Dispatch, fabric, exchanges and care — the stuff people ask us most.
          </p>
        </div>
        <div className="space-y-2">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="rounded-[24px] bg-white">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 p-5 text-left"
                >
                  <span className="text-[15px] font-bold leading-snug">{faq.q}</span>
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition ${
                      isOpen ? "bg-brand text-white" : "bg-canvas"
                    }`}
                  >
                    {isOpen ? <Minus size={15} /> : <Plus size={15} />}
                  </span>
                </button>
                {isOpen && (
                  <p className="-mt-1 px-5 pb-5 pr-14 text-sm leading-relaxed text-muted">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default Contact;
