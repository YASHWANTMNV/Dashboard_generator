import type { DashboardResponse } from "../types/dashboard.types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8001";

export async function register(fullName: string, email: string, password: string): Promise<{ otp_required: boolean, otp?: string, email?: string }> {
  const response = await fetch(`${API_BASE_URL}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ full_name: fullName, email, password })
  });

  if (!response.ok) {
    const detail = await safeErrorDetail(response);
    throw new Error(detail ?? "Registration failed.");
  }

  return response.json();
}

export async function login(email: string, password: string): Promise<{ access_token?: string, otp_required: boolean, otp?: string, email?: string }> {
  const formData = new URLSearchParams();
  formData.append("username", email);
  formData.append("password", password);

  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formData
  });

  if (!response.ok) {
    const detail = await safeErrorDetail(response);
    throw new Error(detail ?? "Login failed.");
  }

  const data = await response.json();
  if (data.access_token) {
    localStorage.setItem("token", data.access_token);
  }
  return data;
}

export async function verifyOTP(email: string, code: string): Promise<string> {
  const response = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, code })
  });

  if (!response.ok) {
    const detail = await safeErrorDetail(response);
    throw new Error(detail ?? "OTP verification failed.");
  }

  const data = await response.json();
  localStorage.setItem("token", data.access_token);
  return data.access_token;
}

// Deprecated: keeping for compatibility if needed, but renamed to verifyOTP above
export async function verify2FA(email: string, code: string): Promise<string> {
  return verifyOTP(email, code);
}

export async function setup2FA(): Promise<{ secret: string, qr_code: string }> {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_BASE_URL}/auth/setup-2fa`, {
    headers: { "Authorization": `Bearer ${token}` }
  });

  if (!response.ok) {
    const detail = await safeErrorDetail(response);
    throw new Error(detail ?? "Setup 2FA failed.");
  }

  return response.json();
}

export async function enable2FA(code: string): Promise<void> {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_BASE_URL}/auth/enable-2fa?code=${code}`, {
    method: "POST",
    headers: { "Authorization": `Bearer ${token}` }
  });

  if (!response.ok) {
    const detail = await safeErrorDetail(response);
    throw new Error(detail ?? "Enabling 2FA failed.");
  }
}

export async function disable2FA(): Promise<void> {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_BASE_URL}/auth/disable-2fa`, {
    method: "POST",
    headers: { "Authorization": `Bearer ${token}` }
  });

  if (!response.ok) {
    const detail = await safeErrorDetail(response);
    throw new Error(detail ?? "Disabling 2FA failed.");
  }
}

export async function getMe(): Promise<any> {
  const token = localStorage.getItem("token");
  if (!token) return null;

  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: { "Authorization": `Bearer ${token}` }
  });

  if (!response.ok) return null;
  return response.json();
}

export function logout() {
  localStorage.removeItem("token");
}

export async function uploadDataset(file: File): Promise<number> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: "POST",
    body: formData
  });

  if (!response.ok) {
    const detail = await safeErrorDetail(response);
    throw new Error(detail ?? "Failed to upload dataset.");
  }

  const json = (await response.json()) as { dataset_id: number };
  return json.dataset_id;
}

export async function fetchDashboard(datasetId: string | number): Promise<DashboardResponse> {
  const response = await fetch(`${API_BASE_URL}/dashboard/${datasetId}`);

  if (!response.ok) {
    const detail = await safeErrorDetail(response);
    throw new Error(detail ?? "Failed to load dashboard.");
  }

  return (await response.json()) as DashboardResponse;
}

async function safeErrorDetail(response: Response): Promise<string | null> {
  try {
    const data = (await response.json()) as { detail?: string };
    return data.detail ?? null;
  } catch {
    return null;
  }
}

