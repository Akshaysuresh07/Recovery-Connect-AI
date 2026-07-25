// ===========================================
// RecoveryConnect AI — Session Routes
// ===========================================
// REST endpoints for session lifecycle management.

import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { requireConsent } from '../middleware/consent';

const router = Router();

// In-memory session store for demo/testing
interface SessionRecord {
  id: string;
  userId: string;
  personaType: 'INDIVIDUAL' | 'CAREGIVER';
  status: 'ACTIVE' | 'PAUSED' | 'ENDED' | 'EMERGENCY';
  crisisLevel: number;
  startedAt: string;
  endedAt: string | null;
  messages: MessageRecord[];
}

interface MessageRecord {
  id: string;
  role: 'USER' | 'ASSISTANT' | 'SYSTEM' | 'EMERGENCY';
  content: string;
  safetyFlag: 'CLEAR' | 'FLAGGED' | 'BLOCKED' | 'EMERGENCY';
  latencyMs: number | null;
  createdAt: string;
}

const sessions = new Map<string, SessionRecord>();

/**
 * POST /api/v1/sessions
 * Create a new chat session (requires consent).
 */
router.post('/sessions', requireConsent, (req: Request, res: Response) => {
  const { userId, personaType } = req.body;

  if (!userId) {
    res.status(400).json({ error: 'user_id_required' });
    return;
  }

  if (!personaType || !['INDIVIDUAL', 'CAREGIVER'].includes(personaType)) {
    res.status(400).json({
      error: 'invalid_persona_type',
      message: 'personaType must be INDIVIDUAL or CAREGIVER.',
    });
    return;
  }

  const session: SessionRecord = {
    id: uuidv4(),
    userId,
    personaType,
    status: 'ACTIVE',
    crisisLevel: 0,
    startedAt: new Date().toISOString(),
    endedAt: null,
    messages: [],
  };

  sessions.set(session.id, session);

  res.status(201).json({
    id: session.id,
    userId: session.userId,
    personaType: session.personaType,
    status: session.status,
    crisisLevel: session.crisisLevel,
    startedAt: session.startedAt,
  });
});

/**
 * GET /api/v1/sessions/:id
 * Get session with messages.
 */
router.get('/sessions/:id', (req: Request, res: Response) => {
  const session = sessions.get(req.params.id);
  if (!session) {
    res.status(404).json({ error: 'session_not_found' });
    return;
  }
  res.status(200).json(session);
});

/**
 * PATCH /api/v1/sessions/:id
 * Update session status or crisis level.
 */
router.patch('/sessions/:id', (req: Request, res: Response) => {
  const session = sessions.get(req.params.id);
  if (!session) {
    res.status(404).json({ error: 'session_not_found' });
    return;
  }

  const { status, crisisLevel } = req.body;

  if (status) {
    if (!['ACTIVE', 'PAUSED', 'ENDED', 'EMERGENCY'].includes(status)) {
      res.status(400).json({ error: 'invalid_status' });
      return;
    }
    session.status = status;
    if (status === 'ENDED') {
      session.endedAt = new Date().toISOString();
    }
  }

  if (crisisLevel !== undefined) {
    if (typeof crisisLevel !== 'number' || crisisLevel < 0 || crisisLevel > 10) {
      res.status(400).json({ error: 'invalid_crisis_level' });
      return;
    }
    session.crisisLevel = crisisLevel;
  }

  sessions.set(session.id, session);
  res.status(200).json(session);
});

export { sessions };
export default router;
