// ===========================================
// RecoveryConnect AI — User Routes
// ===========================================
// REST endpoints for user registration, guest access, and consent across all roles.

import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

export interface UserRecord {
  id: string;
  email?: string;
  role: 'INDIVIDUAL' | 'CAREGIVER' | 'GUEST';
  displayName: string;
  consentGiven: boolean;
  consentDate: string | null;
  createdAt: string;
}

const users = new Map<string, UserRecord>();

// Pre-seed default users for all 3 roles
const defaultUsers: UserRecord[] = [
  {
    id: 'user-patient-001',
    email: 'patient@recoveryconnect.ai',
    role: 'INDIVIDUAL',
    displayName: 'Alex (Individual Patient)',
    consentGiven: true,
    consentDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user-caregiver-001',
    email: 'caregiver@recoveryconnect.ai',
    role: 'CAREGIVER',
    displayName: 'Sarah (Family Caregiver)',
    consentGiven: true,
    consentDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user-guest-001',
    email: 'guest@recoveryconnect.ai',
    role: 'GUEST',
    displayName: 'Anonymous Guest User',
    consentGiven: true,
    consentDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
];

defaultUsers.forEach((u) => users.set(u.id, u));

/**
 * POST /api/v1/users
 * Register a user or create a guest user.
 */
router.post('/users', (req: Request, res: Response) => {
  const { role, displayName, email } = req.body;

  const validRole = role ?? 'GUEST';
  if (!['INDIVIDUAL', 'CAREGIVER', 'GUEST'].includes(validRole)) {
    res.status(400).json({
      error: 'invalid_role',
      message: 'Role must be INDIVIDUAL, CAREGIVER, or GUEST.',
    });
    return;
  }

  const name = displayName || (email ? email.split('@')[0] : 'Guest User');

  const user: UserRecord = {
    id: uuidv4(),
    email: email || undefined,
    role: validRole,
    displayName: name,
    consentGiven: req.body.consentGiven ?? false,
    consentDate: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };

  users.set(user.id, user);

  res.status(201).json(user);
});

/**
 * PATCH /api/v1/users/:id/consent
 * Grant or revoke user consent.
 */
router.patch('/users/:id/consent', (req: Request, res: Response) => {
  const { id } = req.params;
  const { consentGiven } = req.body;

  const user = users.get(id);
  if (!user) {
    res.status(404).json({ error: 'user_not_found' });
    return;
  }

  if (typeof consentGiven !== 'boolean') {
    res.status(400).json({
      error: 'invalid_consent',
      message: 'consentGiven must be a boolean.',
    });
    return;
  }

  user.consentGiven = consentGiven;
  user.consentDate = consentGiven ? new Date().toISOString() : null;
  users.set(id, user);

  res.status(200).json(user);
});

/**
 * GET /api/v1/users/:id
 * Get user by ID.
 */
router.get('/users/:id', (req: Request, res: Response) => {
  const user = users.get(req.params.id);
  if (!user) {
    res.status(404).json({ error: 'user_not_found' });
    return;
  }
  res.status(200).json(user);
});

/**
 * GET /api/v1/users
 * List pre-created test users for all roles.
 */
router.get('/users', (_req: Request, res: Response) => {
  res.status(200).json(Array.from(users.values()));
});

export { users };
export default router;
