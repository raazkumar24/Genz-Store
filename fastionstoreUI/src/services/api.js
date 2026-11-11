// Centralized API Base URL
// VITE_API_BASE_URL overrides the default public backend (e.g. for local development).
const DEFAULT_API_URL = "https://genz-store-x36t.onrender.com/api";
const rawUrl = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_URL).trim().replace(/\/+$/, "");

// Ensure URL ends with /api exactly once
export const API_URL = rawUrl.endsWith("/api") ? rawUrl : `${rawUrl}/api`;

export default API_URL;
