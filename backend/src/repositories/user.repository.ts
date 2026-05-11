import type { UserRole } from "@prisma/client";
import { prisma } from "../lib/prisma";

type UpdateSecurityInput = {
  failedLoginAttempts?: number;
  lockUntil?: Date | null;
  refreshTokenHash?: string | null;
  resetTokenHash?: string | null;
  resetTokenExpiresAt?: Date | null;
};

export class UserRepository {
  async findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });
  }

  async findById(id: string) {
    return prisma.user.findUnique({
      where: { id }
    });
  }

  async createSeedUser(input: {
    orgId: string;
    email: string;
    passwordHash: string;
    role: UserRole;
  }) {
    return prisma.user.create({
      data: {
        orgId: input.orgId,
        email: input.email.toLowerCase(),
        passwordHash: input.passwordHash,
        role: input.role
      }
    });
  }

  async updateSecurityState(userId: string, payload: UpdateSecurityInput) {
    return prisma.user.update({
      where: { id: userId },
      data: payload
    });
  }

  async updateProfile(userId: string, data: { email?: string; passwordHash?: string }) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        email: data.email?.toLowerCase(),
        passwordHash: data.passwordHash
      }
    });
  }
}
