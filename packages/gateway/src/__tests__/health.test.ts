// ===========================================
// RecoveryConnect AI — WebSocket & API Tests
// ===========================================

import request from 'supertest';
import { app } from '../index';

// =============================================
// Health Endpoint (Task 1 regression)
// =============================================

describe('GET /health', () => {
  it('should return 200 with health status', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body).toHaveProperty('timestamp');
    expect(res.body).toHaveProperty('uptime');
    expect(res.body.services.gateway).toBe('healthy');
  });
});

// =============================================
// User Routes (Task 4)
// =============================================

describe('POST /api/v1/users', () => {
  it('should create a user with valid role', async () => {
    const res = await request(app)
      .post('/api/v1/users')
      .send({ role: 'INDIVIDUAL', displayName: 'Test User' });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.role).toBe('INDIVIDUAL');
    expect(res.body.displayName).toBe('Test User');
    expect(res.body.consentGiven).toBe(false);
  });

  it('should reject invalid role', async () => {
    const res = await request(app)
      .post('/api/v1/users')
      .send({ role: 'INVALID', displayName: 'Test' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('invalid_role');
  });
});

describe('PATCH /api/v1/users/:id/consent', () => {
  it('should grant consent', async () => {
    // Create user first
    const createRes = await request(app)
      .post('/api/v1/users')
      .send({ role: 'CAREGIVER', displayName: 'Caregiver User' });

    const userId = createRes.body.id;

    const res = await request(app)
      .patch(`/api/v1/users/${userId}/consent`)
      .send({ consentGiven: true });

    expect(res.status).toBe(200);
    expect(res.body.consentGiven).toBe(true);
    expect(res.body.consentDate).toBeTruthy();
  });
});

// =============================================
// Session Routes (Task 4)
// =============================================

describe('POST /api/v1/sessions', () => {
  it('should reject session creation without consent', async () => {
    const res = await request(app)
      .post('/api/v1/sessions')
      .send({ userId: 'user-1', personaType: 'INDIVIDUAL' });

    expect(res.status).toBe(403);
    expect(res.body.error).toBe('consent_required');
  });

  it('should create session with consent header', async () => {
    const res = await request(app)
      .post('/api/v1/sessions')
      .set('x-user-consent', 'true')
      .send({ userId: 'user-1', personaType: 'INDIVIDUAL' });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.status).toBe('ACTIVE');
    expect(res.body.personaType).toBe('INDIVIDUAL');
    expect(res.body.crisisLevel).toBe(0);
  });

  it('should reject invalid persona type', async () => {
    const res = await request(app)
      .post('/api/v1/sessions')
      .set('x-user-consent', 'true')
      .send({ userId: 'user-1', personaType: 'INVALID' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('invalid_persona_type');
  });
});

describe('PATCH /api/v1/sessions/:id', () => {
  it('should update session status', async () => {
    // Create session
    const createRes = await request(app)
      .post('/api/v1/sessions')
      .set('x-user-consent', 'true')
      .send({ userId: 'user-2', personaType: 'CAREGIVER' });

    const sessionId = createRes.body.id;

    const res = await request(app)
      .patch(`/api/v1/sessions/${sessionId}`)
      .send({ status: 'ENDED' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ENDED');
    expect(res.body.endedAt).toBeTruthy();
  });
});
