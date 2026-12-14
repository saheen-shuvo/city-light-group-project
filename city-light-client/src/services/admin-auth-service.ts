import { apiClient, apiGet } from "@/services/api-client";
import { endpoints } from "@/services/endpoints";

export interface AdminProfile {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface ApiResponse<T> {
  data: T;
}

export async function loginAdmin(email: string, password: string) {
  await apiClient.post(endpoints.auth.login, { email, password });
}

export async function getCurrentAdmin(): Promise<AdminProfile> {
  const response = await apiGet<ApiResponse<AdminProfile>>(endpoints.auth.me);
  return response.data;
}

export async function logoutAdmin() {
  await apiClient.post(endpoints.auth.logout);
}
