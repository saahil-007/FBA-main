import { API_URL } from "@/config";

const TOKEN_KEY = "fba_token";
const USER_KEY = "fba_user";

export interface AuthUser {
  id: string;
  email: string;
  full_name?: string;
  role?: string;
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): AuthUser | null {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setAuth(token: string, user: AuthUser) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function apiFetch<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> | undefined),
  };

  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errData = await res.json();
      if (typeof errData.detail === "string") {
        message = errData.detail;
      } else if (errData.detail?.message) {
        message = errData.detail.message;
      } else if (errData.message) {
        message = errData.message;
      }
    } catch {
      // ignore JSON parse error
    }
    throw new Error(message);
  }

  return res.json();
}

export const authApi = {
  async login(email: string, password: string) {
    const data = await apiFetch<{ user: AuthUser; access_token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setAuth(data.access_token, data.user);
    return data;
  },

  async signup(email: string, password: string, full_name: string) {
    const data = await apiFetch<{ user: AuthUser; access_token: string }>("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password, full_name }),
    });
    setAuth(data.access_token, data.user);
    return data;
  },

  async resetPassword(email: string, new_password: string) {
    return apiFetch<{ success: boolean; message: string }>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({ email, new_password }),
    });
  },

  async me() {
    const data = await apiFetch<{ user: AuthUser }>("/auth/me");
    return data.user;
  },

  logout() {
    clearAuth();
  },
};
