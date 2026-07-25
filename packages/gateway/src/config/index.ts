// ===========================================
// RecoveryConnect AI — Gateway Configuration
// ===========================================
// Centralized configuration from environment variables.

import { config as dotenvConfig } from 'dotenv';
import path from 'path';

// Load .env from project root
dotenvConfig({ path: path.resolve(__dirname, '../../../.env') });

export interface AppConfig {
  port: number;
  nodeEnv: string;
  corsOrigins: string[];
  database: {
    url: string;
  };
  aiService: {
    url: string;
    timeoutMs: number;
    retries: number;
  };
}

function requireEnv(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

export const appConfig: AppConfig = {
  port: parseInt(process.env.GATEWAY_PORT ?? '3000', 10),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:3000,http://localhost:19006')
    .split(',')
    .map((s) => s.trim()),
  database: {
    url: requireEnv(
      'DATABASE_URL',
      'postgresql://recovery_user:recovery_pass_dev@localhost:5432/recovery_connect'
    ),
  },
  aiService: {
    url: requireEnv('AI_SERVICE_URL', 'http://localhost:8000'),
    timeoutMs: 10_000,
    retries: 3,
  },
};
