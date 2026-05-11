import cookieParser from "cookie-parser";
import cors from "cors";
import csurf from "csurf";
import express from "express";
import rateLimit from "express-rate-limit";
import mongoSanitize from "express-mongo-sanitize";
import helmet from "helmet";
import hpp from "hpp";
import morgan from "morgan";
import xss from "xss-clean";
import { env } from "./config/env";
import { errorHandler } from "./middlewares/error.middleware";
import { apiRouter } from "./routes";

export const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_ORIGIN,
    credentials: true
  })
);
app.use(morgan("dev"));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false
  })
);
app.use(hpp());
app.use(xss());
app.use(mongoSanitize());

app.use(
  csurf({
    cookie: {
      key: env.CSRF_COOKIE_NAME,
      httpOnly: false,
      secure: env.NODE_ENV === "production",
      sameSite: "strict"
    }
  })
);

app.get("/health", (_req, res) => {
  res.status(200).json({ ok: true });
});

app.use(env.API_BASE_PATH, apiRouter);

app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: string }).code === "EBADCSRFTOKEN"
  ) {
    res.status(403).json({ message: "Invalid CSRF token" });
    return;
  }
  next(err);
});

app.use(errorHandler);
