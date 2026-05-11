import { UserRole } from "@prisma/client";
import { env } from "../config/env";
import { prisma } from "../lib/prisma";
import { UserRepository } from "../repositories/user.repository";
import { comparePassword, hashPassword } from "../utils/password";
import {
  createRandomToken,
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken
} from "../utils/tokens";

const userRepository = new UserRepository();

export class AuthService {
  async seedDefaultTenant(): Promise<void> {
    const existingOrg = await prisma.organisation.findFirst();
    if (existingOrg) return;

    const org = await prisma.organisation.create({
      data: {
        name: "Default Organisation"
      }
    });

    const passwordHash = await hashPassword("Admin@12345");

    await userRepository.createSeedUser({
      orgId: org.id,
      email: "admin@example.com",
      passwordHash,
      role: UserRole.SUPER_ADMIN
    });
  }

  async login(email: string, password: string) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw new Error("Invalid email or password");
    }

    if (user.lockUntil && user.lockUntil.getTime() > Date.now()) {
      throw new Error("Account temporarily locked due to failed logins");
    }

    const validPassword = await comparePassword(password, user.passwordHash);

    if (!validPassword) {
      const attempts = user.failedLoginAttempts + 1;
      const shouldLock = attempts >= env.MAX_LOGIN_ATTEMPTS;
      await userRepository.updateSecurityState(user.id, {
        failedLoginAttempts: shouldLock ? 0 : attempts,
        lockUntil: shouldLock
          ? new Date(Date.now() + env.LOGIN_LOCK_MINUTES * 60 * 1000)
          : null
      });
      throw new Error("Invalid email or password");
    }

    const refreshToken = signRefreshToken({
      sub: user.id,
      orgId: user.orgId,
      tokenVersion: user.updatedAt.getTime()
    });

    await userRepository.updateSecurityState(user.id, {
      failedLoginAttempts: 0,
      lockUntil: null,
      refreshTokenHash: hashToken(refreshToken)
    });

    const accessToken = signAccessToken({
      sub: user.id,
      orgId: user.orgId,
      role: user.role,
      email: user.email,
      tokenVersion: user.updatedAt.getTime()
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        orgId: user.orgId,
        email: user.email,
        role: user.role
      }
    };
  }

  async refresh(refreshToken: string) {
    const payload = verifyRefreshToken(refreshToken);
    const user = await userRepository.findById(payload.sub);
    if (!user || !user.refreshTokenHash) throw new Error("Unauthorized");

    if (user.refreshTokenHash !== hashToken(refreshToken)) {
      throw new Error("Unauthorized");
    }

    const nextRefreshToken = signRefreshToken({
      sub: user.id,
      orgId: user.orgId,
      tokenVersion: user.updatedAt.getTime()
    });

    await userRepository.updateSecurityState(user.id, {
      refreshTokenHash: hashToken(nextRefreshToken)
    });

    const accessToken = signAccessToken({
      sub: user.id,
      orgId: user.orgId,
      role: user.role,
      email: user.email,
      tokenVersion: user.updatedAt.getTime()
    });

    return {
      accessToken,
      refreshToken: nextRefreshToken
    };
  }

  async logout(userId: string) {
    await userRepository.updateSecurityState(userId, {
      refreshTokenHash: null
    });
  }

  async me(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) throw new Error("User not found");

    return {
      id: user.id,
      orgId: user.orgId,
      email: user.email,
      role: user.role
    };
  }

  async forgotPassword(email: string) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      return { resetToken: null };
    }

    const rawToken = createRandomToken();
    await userRepository.updateSecurityState(user.id, {
      resetTokenHash: hashToken(rawToken),
      resetTokenExpiresAt: new Date(Date.now() + 60 * 60 * 1000)
    });

    return { resetToken: rawToken };
  }

  async resetPassword(token: string, newPassword: string) {
    const tokenHash = hashToken(token);
    const user = await prisma.user.findFirst({
      where: {
        resetTokenHash: tokenHash,
        resetTokenExpiresAt: { gt: new Date() }
      }
    });
    if (!user) throw new Error("Invalid or expired reset token");

    const passwordHash = await hashPassword(newPassword);
    await userRepository.updateSecurityState(user.id, {
      resetTokenHash: null,
      resetTokenExpiresAt: null,
      refreshTokenHash: null
    });
    await userRepository.updateProfile(user.id, { passwordHash });
  }

  async updateProfile(userId: string, input: { email?: string; currentPassword?: string; newPassword?: string }) {
    const user = await userRepository.findById(userId);
    if (!user) throw new Error("User not found");

    if (input.newPassword) {
      if (!input.currentPassword) throw new Error("Current password is required");
      const valid = await comparePassword(input.currentPassword, user.passwordHash);
      if (!valid) throw new Error("Current password is invalid");
      const passwordHash = await hashPassword(input.newPassword);
      await userRepository.updateProfile(userId, {
        email: input.email,
        passwordHash
      });
      return;
    }

    if (input.email) {
      await userRepository.updateProfile(userId, { email: input.email });
    }
  }
}
