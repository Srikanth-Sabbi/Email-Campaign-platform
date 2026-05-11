import type { Request, Response } from "express";
import { env } from "../config/env";
import { AuthService } from "../services/auth.service";

const authService = new AuthService();

const buildRefreshCookieOptions = () => ({
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: `${env.API_BASE_PATH}/auth`,
  maxAge: 7 * 24 * 60 * 60 * 1000
});

export class AuthController {
  async login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body as { email: string; password: string };
    const session = await authService.login(email, password);

    res.cookie(env.REFRESH_COOKIE_NAME, session.refreshToken, buildRefreshCookieOptions());
    res.status(200).json({
      accessToken: session.accessToken,
      user: session.user
    });
  }

  async refresh(req: Request, res: Response): Promise<void> {
    const refreshToken = req.cookies[env.REFRESH_COOKIE_NAME] as string | undefined;
    if (!refreshToken) {
      res.status(401).json({ message: "Refresh token missing" });
      return;
    }

    const session = await authService.refresh(refreshToken);
    res.cookie(env.REFRESH_COOKIE_NAME, session.refreshToken, buildRefreshCookieOptions());
    res.status(200).json({ accessToken: session.accessToken });
  }

  async logout(req: Request, res: Response): Promise<void> {
    if (req.user) {
      await authService.logout(req.user.id);
    }
    res.clearCookie(env.REFRESH_COOKIE_NAME, buildRefreshCookieOptions());
    res.status(204).send();
  }

  async me(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const profile = await authService.me(req.user.id);
    res.status(200).json(profile);
  }

  async forgotPassword(req: Request, res: Response): Promise<void> {
    const { email } = req.body as { email: string };
    const result = await authService.forgotPassword(email);
    res.status(200).json({
      message: "If the account exists, a reset link has been issued.",
      debugResetToken: env.NODE_ENV === "development" ? result.resetToken : undefined
    });
  }

  async resetPassword(req: Request, res: Response): Promise<void> {
    const { token, newPassword } = req.body as { token: string; newPassword: string };
    await authService.resetPassword(token, newPassword);
    res.status(204).send();
  }

  async updateProfile(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    await authService.updateProfile(req.user.id, req.body);
    res.status(204).send();
  }
}

export const authController = new AuthController();
