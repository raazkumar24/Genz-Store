import React, { useState } from "react";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { Wordmark } from "./Navbar";
import CardStack from "./ui/CardStack";
import { useProducts } from "../context/ProductContext";

export const Field = ({ label, error, type = "text", icon: Icon, ...props }) => {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em]">{label}</span>
      <span
        className={`flex h-12 items-center gap-3 rounded-full bg-canvas px-5 ring-1 transition focus-within:bg-white focus-within:ring-ink/30 ${
          error ? "ring-brand" : "ring-transparent"
        }`}
      >
        {Icon && <Icon size={18} className="shrink-0 text-muted" />}
        <input
          type={isPassword && show ? "text" : type}
          aria-invalid={Boolean(error)}
          className="h-11 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted/60"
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
      {error && <span className="mt-1.5 block pl-5 text-xs font-medium text-brand">{error}</span>}
    </label>
  );
};

export const FormAlert = ({ children, tone = "error" }) =>
  children ? (
    <div
      role="alert"
      className={`flex animate-rise items-start gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium ${
        tone === "error" ? "bg-blush text-ink" : "bg-mint text-green-900"
      }`}
    >
      <AlertCircle size={17} className="mt-0.5 shrink-0" />
      {children}
    </div>
  ) : null;

const AuthLayout = ({ title, accent, subtitle, tone = "bg-cloud", children, footer }) => {
  const { products } = useProducts();
  return (
    <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-4 px-5 py-6 font-outfit sm:px-6 lg:grid-cols-2 lg:px-8">
      <div className={`relative hidden flex-col justify-between overflow-hidden rounded-[28px] ${tone} p-10 lg:flex`}>
        <div className="stagger-in">
          <Wordmark />
          <p className="mt-10 text-4xl font-light leading-tight tracking-tight">Your fits, your bag,</p>
          <p className="text-6xl font-bold uppercase leading-[0.9] tracking-[-0.035em]">Everywhere</p>
        </div>
        <div className="flex justify-center pb-6">
          <CardStack products={products} count={4} offset={7} size={150} linked={false} />
        </div>
        <p className="text-sm text-ink/60">New pieces every Friday, 6pm.</p>
      </div>
      <div className="flex items-center justify-center rounded-[28px] bg-white px-5 py-12 sm:px-10 lg:min-h-[720px]">
        <div className="stagger-in w-full max-w-md">
          <h1>
            <span className="block text-3xl font-light tracking-tight md:text-4xl">{title}</span>
            <span className="block text-5xl font-bold uppercase leading-[0.9] tracking-[-0.035em] md:text-6xl">
              {String(accent || "").replace(/\.$/, "")}
            </span>
          </h1>
          <p className="mt-3 text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-center text-sm text-muted">{footer}</div>}
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
