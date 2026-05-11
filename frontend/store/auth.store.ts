import { create } from "zustand";
import { authService } from "@/services/auth.service";
import type { AuthUser } from "@/types/auth";

type AuthState = {
  accessToken: string | null;
  user: AuthUser | null;
  setSession: (accessToken: string, user: AuthUser) => void;
  bootstrap: () => Promise<void>;
  clearSession: () => void;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  accessToken: null,
  user: null,
  setSession: (accessToken, user) => set({ accessToken, user }),
  clearSession: () => set({ accessToken: null, user: null }),
  bootstrap: async () => {
    try {
      const { accessToken } = await authService.refresh();
      const user = await authService.me(accessToken);
      set({ accessToken, user });
    } catch {
      get().clearSession();
    }
  }
}));
