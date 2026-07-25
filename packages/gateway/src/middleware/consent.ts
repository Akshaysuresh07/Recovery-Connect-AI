// ===========================================
// RecoveryConnect AI — Consent Middleware
// ===========================================
// Verifies user consent before allowing WebSocket
// connections and API interactions.

import { Request, Response, NextFunction } from 'express';
import { Socket } from 'socket.io';

/**
 * Express middleware: Verify consent for REST API routes.
 * Checks for x-user-consent header or consent in request body.
 */
export function requireConsent(req: Request, res: Response, next: NextFunction): void {
  const consentHeader = req.headers['x-user-consent'];
  const consentBody = req.body?.consentGiven;

  if (consentHeader === 'true' || consentBody === true) {
    next();
    return;
  }

  res.status(403).json({
    error: 'consent_required',
    message:
      'User consent is required before accessing RecoveryConnect services. ' +
      'Please acknowledge the terms of use and privacy policy.',
    required_action: 'Provide consent via x-user-consent header or consentGiven in body.',
  });
}

/**
 * Socket.io middleware: Verify consent before WebSocket connection.
 * Checks the auth handshake for consent flag.
 */
export function requireSocketConsent(socket: Socket, next: (err?: Error) => void): void {
  const consent = socket.handshake.auth?.consentGiven;

  if (consent === true || consent === 'true') {
    console.log(`[WS Consent] Verified for socket ${socket.id}`);
    next();
    return;
  }

  console.warn(`[WS Consent] Rejected socket ${socket.id} — no consent`);
  next(new Error('consent_required: User consent must be provided before connecting.'));
}
