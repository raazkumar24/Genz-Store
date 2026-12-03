import React, { useState } from "react";
import {
  ArrowRight,
  Check,
  Clock,
  Mail,
  MapPin,
  RotateCcw,
  Send,
} from "lucide-react";
import { useToast } from "../context/ToastContext";
import PageHero from "../components/PageHero";
import FaqList from "../components/ui/FaqList";
import WhatsAppIcon from "../components/ui/WhatsAppIcon";

const TOPICS = [
  "Order Tracking & Dispatch",
  "14-Day Size Exchange",
  "Product Fit & GSM Advice",
  "Payment & COD Query",
  "Wholesale & Collaborations",
];

const CHANNELS = [
  {
    icon: WhatsAppIcon,
    label: "WhatsApp",
    value: "+91 98765 43210",
    note: "Fastest — under 5 min",
    href: "https://wa.me/919876543210",
    tone: "bg-[#25D366] text-white",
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
  "w-full rounded-2xl bg-canvas px-4 py-3 text-sm ring-1 ring-transparent transition placeholder:text-muted/70 focus:bg-white focus:outline-none focus:ring-ink/30";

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
    <div className="pb-8 font-outfit">
      <PageHero
        crumbs={["Contact"]}
        eyebrow="Crew online now"
        title="Get in"
        accent="Touch"
        description="Questions about a drop, sizing or an exchange? Our Mumbai crew replies fast — usually within a couple of hours."
        aside={
          <div className="grid grid-cols-2 gap-3">
            {CHANNELS.map(({ icon: Icon, label, value, note, href, tone }, i) => {
              const inner = (
                <>
                  <span className={`grid size-10 place-items-center rounded-full ${tone}`}>
                    <Icon size={18} />
                  </span>
                  <span className="mt-5 block text-[11px] uppercase tracking-[0.14em] text-muted">{label}</span>
                  <span className="mt-0.5 block truncate text-base font-semibold">{value}</span>
                  <span className="block text-xs text-muted">{note}</span>
                </>
              );
              const cls =
                "block rounded-[22px] bg-white p-4 shadow-[0_18px_36px_-26px_rgba(0,0,0,0.35)] transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]";
              const style = { transform: `rotate(${[-1.5, 1.2, 1, -1.2][i % 4]}deg)` };
              return href ? (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel="noreferrer"
                  className={`${cls} hover:!rotate-0 hover:-translate-y-1`}
                  style={style}
                >
                  {inner}
                </a>
              ) : (
                <div key={label} className={cls} style={style}>
                  {inner}
                </div>
              );
            })}
          </div>
        }
      />

      <section className="mx-auto grid max-w-7xl items-start gap-6 px-5 pt-10 sm:px-6 lg:grid-cols-[1.5fr_1fr] lg:px-8">
        <div className="rounded-[28px] bg-white p-6 sm:p-10">
          <h2>
            <span className="block text-2xl font-light tracking-tight">Write to us</span>
            <span className="block text-4xl font-bold uppercase leading-[0.9] tracking-[-0.03em] md:text-5xl">Send a message</span>
          </h2>
          <p className="mt-3 text-sm text-muted">Add your order ID if it’s about an order.</p>
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em]">Name *</span>
                <input type="text" name="name" required value={formData.name} onChange={handleChange} placeholder="Kabir Sen" className={field} />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em]">Email *</span>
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
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em]">
                Order ID <span className="font-normal normal-case tracking-normal text-muted">(optional)</span>
              </span>
              <input type="text" name="orderId" value={formData.orderId} onChange={handleChange} placeholder="e.g. GNZ-89240" className={field} />
            </label>
            <fieldset>
              <legend className="mb-2 text-[11px] font-semibold uppercase tracking-[0.12em]">What’s it about?</legend>
              <div className="flex flex-wrap gap-2">
                {TOPICS.map((t) => {
                  const on = formData.subject === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setFormData({ ...formData, subject: t })}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition ${
                        on ? "bg-ink text-white" : "bg-canvas hover:bg-ink/10"
                      }`}
                    >
                      {on && <Check size={13} />}
                      {t}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em]">Message *</span>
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
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink text-sm font-medium text-white transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60"
            >
              {loading ? "Sending…" : "Send message"} <Send size={15} />
            </button>
          </form>
        </div>

        <div className="space-y-4">
          <div className="rounded-[28px] bg-ink p-6 text-white sm:p-8">
            <div className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-xl font-semibold tracking-tight">
                <Clock size={18} className="text-brand" /> Studio hours
              </p>
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-medium">IST</span>
            </div>
            <dl className="mt-6 space-y-3 text-sm">
              {HOURS.map(([d, h]) => (
                <div key={d} className="flex items-center justify-between gap-3 border-b border-white/10 pb-3 last:border-0 last:pb-0">
                  <dt className="text-white/60">{d}</dt>
                  <dd className="font-medium">{h}</dd>
                </div>
              ))}
            </dl>
            <ul className="mt-6 space-y-2 rounded-[18px] bg-white/[0.06] p-4 text-sm text-white/75">
              {["Same-day dispatch on in-stock drops", "Doorstep pickup across 26,000+ pincodes", "Free size swaps, no restocking fee"].map(
                (t) => (
                  <li key={t} className="flex items-center gap-2.5">
                    <Check size={14} className="shrink-0 text-brand" />
                    {t}
                  </li>
                ),
              )}
            </ul>
          </div>
          <a
            href="https://wa.me/919876543210"
            target="_blank"
            rel="noreferrer"
            className="group flex items-center gap-4 rounded-[28px] bg-marigold p-6 text-white transition-transform duration-500 hover:-translate-y-1"
          >
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-white text-[#25D366]">
              <WhatsAppIcon size={26} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xl font-semibold tracking-tight">Need help right now?</span>
              <span className="block text-sm text-white/85">WhatsApp the crew — replies in under 5 minutes.</span>
            </span>
            <ArrowRight size={20} className="shrink-0 transition-transform group-hover:translate-x-1" />
          </a>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-6 sm:py-28 lg:grid-cols-[1fr_1.6fr] lg:px-8">
        <div>
          <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-muted">FAQ</p>
          <h2>
            <span className="block text-2xl font-light tracking-tight md:text-3xl">Quick</span>
            <span className="block text-4xl font-bold uppercase leading-[0.9] tracking-[-0.03em] md:text-6xl">Answers</span>
          </h2>
        </div>
        <FaqList items={faqs} open={openFaq} onToggle={setOpenFaq} />
      </section>
    </div>
  );
};

export default Contact;
