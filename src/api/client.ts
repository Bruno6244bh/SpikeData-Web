import axios from "axios";

// Quando VITE_API_URL não está definida, usa caminho relativo "" para usar o proxy Same-Origin
const API_BASE = import.meta.env.VITE_API_URL || "";
const API_KEY = import.meta.env.VITE_API_KEY || "";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: API_KEY ? { "X-API-Key": API_KEY } : undefined,
});

export default api;
