import axios from "axios";

// Quando VITE_API_URL não está definida, usa caminho relativo "" para usar o proxy Same-Origin
const API_BASE = import.meta.env.VITE_API_URL || "";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
});

export default api;
