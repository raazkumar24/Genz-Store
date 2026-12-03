import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowRight, Loader2, Lock, Mail, User } from "lucide-react";
import { API_URL } from "../services/api";
import AuthLayout, { Field, FormAlert } from "../components/AuthLayout";

const REGISTER_API_URL = `${API_URL}/auth/register`;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const initial = { name: "", email: "", password: "", confirmPassword: "" };

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: "" }));
    setApiError("");
  };

  const validate = () => {
    const er = {};
    if (!form.name.trim()) er.name = "Full name is required.";
    if (!form.email.trim()) er.email = "Email is required.";
    else if (!EMAIL.test(form.email)) er.email = "Enter a valid email address.";
    if (!form.password) er.password = "Password is required.";
    else if (form.password.length < 6) er.password = "Use at least 6 characters.";
    if (!form.confirmPassword) er.confirmPassword = "Confirm your password.";
    else if (form.confirmPassword !== form.password) er.confirmPassword = "Passwords don’t match.";
    return er;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSuccess("");
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    try {
      await axios.post(REGISTER_API_URL, {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
      });
      setSuccess("Account created! Taking you to sign in…");
      setForm(initial);
      setTimeout(() => navigate("/login"), 1200);
    } catch (err) {
      setApiError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const strength = Math.min(
    4,
    [/.{6,}/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(form.password)).length,
  );

  return (
    <AuthLayout
      title="Join the"
      accent="crew."
      subtitle="Create an account to save your wishlist and check out faster."
      tone="bg-lilac"
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-ink underline-offset-4 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <FormAlert>{apiError}</FormAlert>
        <FormAlert tone="success">{success}</FormAlert>
        <Field
          label="Full name"
          name="name"
          icon={User}
          autoComplete="name"
          placeholder="Your name"
          value={form.name}
          onChange={onChange}
          error={errors.name}
        />
        <Field
          label="Email"
          name="email"
          type="email"
          icon={Mail}
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={onChange}
          error={errors.email}
        />
        <div>
          <Field
            label="Password"
            name="password"
            type="password"
            icon={Lock}
            autoComplete="new-password"
            placeholder="At least 6 characters"
            value={form.password}
            onChange={onChange}
            error={errors.password}
          />
          {form.password && (
            <div className="mt-2 flex gap-1" aria-label={`Password strength ${strength} of 4`}>
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`h-1.5 flex-1 rounded-full ${i < strength ? (strength > 2 ? "bg-green-600" : "bg-brand") : "bg-line"}`}
                />
              ))}
            </div>
          )}
        </div>
        <Field
          label="Confirm password"
          name="confirmPassword"
          type="password"
          icon={Lock}
          autoComplete="new-password"
          placeholder="Repeat password"
          value={form.confirmPassword}
          onChange={onChange}
          error={errors.confirmPassword}
        />
        <button
          type="submit"
          disabled={loading}
          className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink text-sm font-medium text-white transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60"
        >
          {loading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <>
              Create account <ArrowRight size={17} />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Register;
