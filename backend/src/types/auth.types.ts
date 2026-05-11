import { UserRole } from "@prisma/client";

export type JwtAccessPayload = {
  sub: string;
  orgId: string;
  role: UserRole;
  email: string;
  tokenVersion: number;
};

export type JwtRefreshPayload = {
  sub: string;
  orgId: string;
  tokenVersion: number;
};

export type AuthUser = {
  id: string;
  orgId: string;
  role: UserRole;
  email: string;
};
