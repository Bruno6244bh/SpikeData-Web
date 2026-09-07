import axios from "axios";

// Quando VITE_API_URL não está definida, usa caminho relativo "" para usar o proxy Same-Origin
const API_BASE = import.meta.env.VITE_API_URL || "";
const API_KEY = import.meta.env.VITE_API_KEY || "5sNHZXgmV9QWXDuncBT4";

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "X-API-Key": API_KEY,
  },
});

export default api;

