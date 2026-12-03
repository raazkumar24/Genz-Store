import React, { useState } from "react";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import Logo from "./Logo";

export const Field = ({ label, error, type = "text", icon: Icon, ...props }) => {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-bold">{label}</span>
      <span
        className={`flex h-13 items-center gap-3 rounded-2xl border bg-white px-4 transition focus-within:border-ink ${
          error ? "border-brand" : "border-line"
        }`}
      >
        {Icon && <Icon size={18} className="shrink-0 text-muted" />}
        <input
          type={isPassword && show ? "text" : type}
          aria-invalid={Boolean(error)}
          className="h-12 min-w-0 flex-1 bg-transparent text-[15px] font-medium outline-none placeholder:text-muted/60"
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            aria-label={show ? "Hide password" : "Show password"}
            className="text-muted hover:text-ink"
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </span>
      {error && <span className="mt-1.5 block text-xs font-semibold text-brand">{error}</span>}
    </label>
  );
};

export const FormAlert = ({ children, tone = "error" }) =>
  children ? (
    <div
      role="alert"
      className={`flex items-start gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold ${
        tone === "error" ? "bg-blush text-ink" : "bg-mint text-green-900"
      }`}
    >
      <AlertCircle size={17} className="mt-0.5 shrink-0" />
      {children}
    </div>
  ) : null;

const AuthLayout = ({ title, accent, subtitle, image, tone = "bg-cloud", children, footer }) => (
  <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-4 sm:px-6 lg:grid-cols-2 lg:px-8">
    <div className={`relative hidden overflow-hidden rounded-[36px] ${tone} lg:block`}>
      <div className="stagger-in relative z-10 p-10">
        <Logo />
        <p className="mt-10 max-w-sm font-display text-5xl font-extrabold leading-[0.92] tracking-[-0.045em]">
          Your fits, your bag, your <span className="text-outline-primary">wishlist</span> —
          everywhere.
        </p>
      </div>
      <img
        src={image}
        alt=""
        aria-hidden="true"
        className="absolute bottom-0 right-0 h-[52%] w-auto max-w-none animate-float-in object-contain object-bottom [animation-delay:200ms]"
      />
    </div>
    <div className="flex items-center justify-center rounded-[36px] bg-white px-5 py-10 sm:px-10 lg:min-h-[720px]">
      <div className="stagger-in w-full max-w-md">
        <h1 className="font-display text-5xl font-extrabold tracking-[-0.045em]">
          {title} <span className="text-outline-primary">{accent}</span>
        </h1>
        <p className="mt-2 text-muted">{subtitle}</p>
        <div className="mt-8">{children}</div>
        {footer && <div className="mt-8 text-center text-sm text-muted">{footer}</div>}
      </div>
    </div>
  </div>
);

export default AuthLayout;
