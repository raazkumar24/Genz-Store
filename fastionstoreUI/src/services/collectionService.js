import axios from 'axios';
import { API_URL } from './api';
import { emitTabEvent } from '../utils/tabSync';

const COLLECTIONS_CACHE_KEY = "genz_collections_cache";

const getAuthHeaders = () => ({
  Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
});

const notifyCollectionsUpdated = (list, { broadcast = false } = {}) => {
  if (Array.isArray(list)) {
    try {
      localStorage.setItem(COLLECTIONS_CACHE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new CustomEvent("collectionsUpdated", { detail: list }));
    if (broadcast) emitTabEvent("COLLECTIONS_UPDATED", list);
  }
};

export const getCachedCollections = () => {
  try {
    const raw = localStorage.getItem(COLLECTIONS_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore storage errors
  }
  return null;
};

export const DEFAULT_COLLECTIONS = [
  {
    _id: "default-1",
    name: "Oversized Tees",
    slug: "oversized-tees",
    subtitle: "Relaxed Fit",
    image: "/models/model1.png",
    link: "/collections/oversized-tees",
    bgColor: "bg-[#e0f2fe]",
    colSpan: "md:col-span-4",
    height: "h-[350px] md:h-[500px]",
    order: 1
  },
  {
    _id: "default-2",
    name: "Hoodies",
    slug: "hoodies",
    subtitle: "Cozy Essentials",
    image: "/models/model3.png",
    link: "/collections/hoodies",
    bgColor: "bg-[#ffedd5]",
    colSpan: "md:col-span-4",
    height: "h-[350px] md:h-[500px]",
    order: 2
  },
  {
    _id: "default-3",
    name: "Cargos",
    slug: "cargos",
    subtitle: "Relaxed Fit Cargos",
    image: "/collections/baggy_pants.png",
    link: "/collections/cargos",
    bgColor: "bg-[#f1f5f9]",
    colSpan: "md:col-span-8",
    height: "h-[350px] md:h-[500px]",
    order: 3
  },
  {
    _id: "default-4",
    name: "Menswear",
    slug: "men",
    subtitle: "Modern Tailoring",
    image: "/models/model4.png",
    link: "/collections/men",
    bgColor: "bg-[#f3e8ff]",
    colSpan: "md:col-span-6",
    height: "h-[300px] md:h-[400px]",
    order: 4
  },
  {
    _id: "default-5",
    name: "Womenswear",
    slug: "women",
    subtitle: "The New Elegance",
    image: "/models/model2.png",
    link: "/collections/women",
    bgColor: "bg-[#ffe4e6]",
    colSpan: "md:col-span-6",
    height: "h-[300px] md:h-[400px]",
    order: 5
  }
];

export const fetchAllCollections = async ({ broadcast = false } = {}) => {
  try {
    const response = await axios.get(`${API_URL}/collections`);
    if (Array.isArray(response.data)) {
      notifyCollectionsUpdated(response.data, { broadcast });
      return response.data;
    }
    return response.data;
  } catch (error) {
    console.warn("Failed to fetch collections from backend, using default collections fallback:", error.message);
    return getCachedCollections() || DEFAULT_COLLECTIONS;
  }
};

export const createCollection = async (collectionData) => {
  const isFormData = collectionData instanceof FormData;
  const response = await axios.post(`${API_URL}/collections/add`, collectionData, {
    headers: {
      ...getAuthHeaders(),
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    },
  });
  await fetchAllCollections({ broadcast: true });
  return response.data;
};

export const updateCollection = async (id, collectionData) => {
  const isFormData = collectionData instanceof FormData;
  const response = await axios.put(`${API_URL}/collections/${id}`, collectionData, {
    headers: {
      ...getAuthHeaders(),
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    },
  });
  await fetchAllCollections({ broadcast: true });
  return response.data;
};

export const deleteCollection = async (id) => {
  const response = await axios.delete(`${API_URL}/collections/${id}`, {
    headers: getAuthHeaders(),
  });
  await fetchAllCollections({ broadcast: true });
  return response.data;
};

export const resetDefaultCollections = async () => {
  const response = await axios.post(`${API_URL}/collections/reset`, {}, {
    headers: getAuthHeaders(),
  });
  await fetchAllCollections({ broadcast: true });
  return response.data;
};
