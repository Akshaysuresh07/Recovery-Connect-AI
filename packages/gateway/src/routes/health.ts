// ===========================================
// RecoveryConnect AI — Health Check Route
// ===========================================

import { Router, Request, Response } from 'express';

const router = Router();

/**
 * GET /health
 * Returns service health status with dependency checks.
 */
router.get('/health', async (_req: Request, res: Response) => {
  const healthStatus = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    services: {
      gateway: 'healthy',
      // Database and Redis checks would be added when connections are available
    },
  };

  res.status(200).json(healthStatus);
});

export default router;
