import { Router } from "express";
import { authController } from "../controllers/auth.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { validateBody } from "../middlewares/validate.middleware";
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
  updateProfileSchema
} from "../validators/auth.validators";

export const authRouter = Router();

authRouter.post("/login", validateBody(loginSchema), (req, res) => authController.login(req, res));
authRouter.post("/refresh", (req, res) => authController.refresh(req, res));
authRouter.post("/logout", requireAuth, (req, res) => authController.logout(req, res));
authRouter.get("/me", requireAuth, (req, res) => authController.me(req, res));
authRouter.post("/forgot-password", validateBody(forgotPasswordSchema), (req, res) =>
  authController.forgotPassword(req, res)
);
authRouter.post("/reset-password", validateBody(resetPasswordSchema), (req, res) =>
  authController.resetPassword(req, res)
);
authRouter.patch("/profile", requireAuth, validateBody(updateProfileSchema), (req, res) =>
  authController.updateProfile(req, res)
);
