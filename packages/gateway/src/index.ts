// ===========================================
// RecoveryConnect AI — Express Gateway Server
// ===========================================
// Main entry point: Express + Socket.io server with
// CORS, security headers, and graceful shutdown.

import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import healthRouter from './routes/health';
import userRouter from './routes/users';
import sessionRouter from './routes/sessions';
import { appConfig } from './config';
import { setupWebSocketHandlers } from './websocket/handler';

// ---- Express App ----
const app = express();

// Security & parsing middleware
app.use(helmet());
app.use(cors({ origin: appConfig.corsOrigins, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging (skip in test)
if (appConfig.nodeEnv !== 'test') {
  app.use(morgan('short'));
}

// ---- Routes ----
app.use(healthRouter);
app.use('/api/v1', userRouter);
app.use('/api/v1', sessionRouter);

// ---- HTTP + Socket.io Server ----
const httpServer = createServer(app);

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: appConfig.corsOrigins,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  pingInterval: 30_000,
  pingTimeout: 10_000,
});

// WebSocket handlers with consent middleware and crisis escalation
setupWebSocketHandlers(io);

// ---- Server Start ----
const PORT = appConfig.port;

let server: ReturnType<typeof httpServer.listen> | null = null;

export function startServer(): Promise<void> {
  return new Promise((resolve) => {
    server = httpServer.listen(PORT, () => {
      console.log(`[Gateway] Running on port ${PORT} (${appConfig.nodeEnv})`);
      resolve();
    });
  });
}

export function stopServer(): Promise<void> {
  return new Promise((resolve) => {
    io.close();
    if (server) {
      server.close(() => resolve());
    } else {
      resolve();
    }
  });
}

// Start when run directly (not imported for tests)
if (require.main === module) {
  startServer();

  // Graceful shutdown
  const shutdown = async () => {
    console.log('\n[Gateway] Shutting down...');
    await stopServer();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

// Exports for testing
export { app, io, httpServer };
