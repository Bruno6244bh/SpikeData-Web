import axios from "axios";

// Em Next.js com BFF same-origin, o navegador sempre chama caminhos relativos ("")
// e a X-API-Key é injetada exclusivamente no servidor (app/api/[...path]/route.ts).
const API_BASE = "";

function readCsrfCookie(): string | null {
  if (typeof document === "undefined") return null;
  const cookies = document.cookie ? document.cookie.split("; ") : [];
  for (const name of ["__Host-sd_csrf", "sd_csrf"]) {
    const prefix = `${name}=`;
    const match = cookies.find((c) => c.startsWith(prefix));
    if (match) {
      return decodeURIComponent(match.slice(prefix.length));
    }
  }
  return null;
}

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  const method = (config.method || "get").toLowerCase();
  if (method === "post" || method === "put" || method === "patch" || method === "delete") {
    const csrf = readCsrfCookie();
    if (csrf) {
      config.headers = config.headers ?? {};
      config.headers["X-CSRF-Token"] = csrf;
    }
  }
  return config;
});

/** Para quem não usa o axios (o stream do chat usa fetch). */
export const CHAT_ENDPOINT: { url: string; headers: Record<string, string> } = {
  url: `${API_BASE}/api/v1/chat`,
  headers: {},
};

export default api;
