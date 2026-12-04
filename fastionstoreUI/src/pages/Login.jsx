import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { ArrowRight, Loader2, Lock, Mail } from "lucide-react";
import { API_URL } from "../services/api";
import { isAdminUser, isLoggedIn, setAuth } from "../utils/auth";
import { subscribeTabEvents } from "../utils/tabSync";
import AuthLayout, { Field, FormAlert } from "../components/AuthLayout";

const LOGIN_API_URL = `${API_URL}/auth/login`;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Login = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  // If the user logs in from another tab while this tab sits on /login, follow through.
  useEffect(() => {
    const redirectIfLoggedIn = () => {
      if (isLoggedIn()) {
        navigate(isAdminUser() ? "/admin/products" : "/", { replace: true });
      }
    };
    return subscribeTabEvents(
      { AUTH_LOGIN: redirectIfLoggedIn, STORAGE: redirectIfLoggedIn },
      { storageKeys: ["token"], onFocus: redirectIfLoggedIn },
    );
  }, [navigate]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((er) => ({ ...er, [name]: "" }));
    setApiError("");
  };

  const validate = () => {
    const er = {};
    if (!form.email.trim()) er.email = "Email is required.";
    else if (!EMAIL.test(form.email)) er.email = "Enter a valid email address.";
    if (!form.password) er.password = "Password is required.";
    return er;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const er = validate();
    setErrors(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    try {
      const { data } = await axios.post(LOGIN_API_URL, {
        email: form.email.trim(),
        password: form.password,
      });
      const { token, user } = data;
      setAuth({ token, user });
      navigate(user.role === "admin" ? "/admin/products" : "/");
    } catch (err) {
      setApiError(err.response?.data?.message || "Login failed. Check your email and password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome"
      accent="back."
      subtitle="Sign in to pick up where you left off."
      footer={
        <>
          New here?{" "}
          <Link to="/register" className="font-medium text-ink underline-offset-4 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        <FormAlert>{apiError}</FormAlert>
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
        <Field
          label="Password"
          name="password"
          type="password"
          icon={Lock}
          autoComplete="current-password"
          placeholder="Your password"
          value={form.password}
          onChange={onChange}
          error={errors.password}
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink text-sm font-medium text-white transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60"
        >
          {loading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <>
              Sign in <ArrowRight size={17} />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
};

export default Login;
