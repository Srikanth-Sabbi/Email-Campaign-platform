import { app } from "./app";
import { env } from "./config/env";
import { AuthService } from "./services/auth.service";
import net from "node:net";
import type { Server } from "node:http";

const authService = new AuthService();

const isDatabaseReachable = async (databaseUrl: string): Promise<boolean> => {
  let parsed: URL;
  try {
    parsed = new URL(databaseUrl);
  } catch {
    return false;
  }

  const host = parsed.hostname;
  const port = Number(parsed.port || 5432);

  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(1500);

    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });

    socket.once("error", () => {
      socket.destroy();
      resolve(false);
    });

    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });

    socket.connect(port, host);
  });
};

const bootstrap = async (): Promise<void> => {
  const dbReachable = await isDatabaseReachable(env.DATABASE_URL);

  if (dbReachable) {
    try {
      await authService.seedDefaultTenant();
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Database reachable but seeding failed. Continuing startup.", error);
    }
  } else {
    // eslint-disable-next-line no-console
    console.warn("Database is unreachable. Skipping seed step and continuing startup.");
  }

  const startServer = (port: number): Server => {
    const server = app.listen(port, () => {
      // eslint-disable-next-line no-console
      console.log(`Backend running on port ${port}`);
    });

    server.on("error", (error: NodeJS.ErrnoException) => {
      if (error.code === "EADDRINUSE") {
        const nextPort = port + 1;
        // eslint-disable-next-line no-console
        console.warn(`Port ${port} is in use. Retrying on ${nextPort}.`);
        startServer(nextPort);
        return;
      }
      throw error;
    });

    return server;
  };

  startServer(env.PORT);
};

bootstrap().catch((error) => {
  // eslint-disable-next-line no-console
  console.error(error);
  process.exit(1);
});
