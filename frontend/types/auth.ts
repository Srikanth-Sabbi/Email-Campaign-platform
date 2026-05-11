export type UserRole = "SUPER_ADMIN" | "CAMPAIGN_MANAGER" | "VIEWER";

export type AuthUser = {
  id: string;
  orgId: string;
  email: string;
  role: UserRole;
};
