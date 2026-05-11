import { apiClient } from "@/lib/axios";
import type { AuthUser } from "@/types/auth";

export const authService = {
  async login(payload: { email: string; password: string }): Promise<{ accessToken: string; user: AuthUser }> {
    const { data } = await apiClient.post("/auth/login", payload);
    return data;
  },
  async register(payload: { email: string; password: string }): Promise<{ accessToken: string; user: AuthUser }> {
    const { data } = await apiClient.post("/auth/register", payload);
    return data;
  },
  async refresh(): Promise<{ accessToken: string }> {
    const { data } = await apiClient.post("/auth/refresh");
    return data;
  },
  async me(token: string): Promise<AuthUser> {
    const { data } = await apiClient.get("/auth/me", {
      headers: { Authorization: `Bearer ${token}` }
    });
    return data;
  },
  async logout(token: string): Promise<void> {
    await apiClient.post(
      "/auth/logout",
      {},
      {
        headers: { Authorization: `Bearer ${token}` }
      }
    );
  }
};
