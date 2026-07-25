// ===========================================
// RecoveryConnect AI — API & WebSocket Service
// ===========================================
// Handles REST API calls and Socket.io connection
// to the gateway server.

import { io, Socket } from 'socket.io-client';

const GATEWAY_URL = process.env.EXPO_PUBLIC_GATEWAY_URL || 'http://localhost:3000';

// ---- Types ----

export interface CrisisAssessment {
  crisis_level: number;
  detected_keywords: string[];
  requires_emergency: boolean;
}

export interface DeEscalateResponse {
  content: string;
  crisisAssessment: CrisisAssessment;
  safetyStatus: 'clear' | 'flagged' | 'emergency';
  isEmergency: boolean;
  latencyMs: number;
  timestamp: string;
}

export interface ScriptResponse {
  content: string;
  crisisAssessment: CrisisAssessment;
  safetyStatus: string;
  isEmergency: boolean;
  call911: boolean;
  latencyMs: number;
  timestamp: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system' | 'emergency';
  content: string;
  safetyStatus?: string;
  crisisLevel?: number;
  timestamp: string;
}

// ---- Socket.io Connection Manager ----

let socket: Socket | null = null;

export function connectSocket(
  userId: string,
  personaType: 'INDIVIDUAL' | 'CAREGIVER',
  consentGiven: boolean = true
): Socket {
  if (socket?.connected) {
    socket.disconnect();
  }

  socket = io(GATEWAY_URL, {
    auth: {
      userId,
      personaType,
      consentGiven,
    },
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  socket.on('connect', () => {
    console.log('[Socket] Connected:', socket?.id);
  });

  socket.on('connect_error', (err) => {
    console.error('[Socket] Connection error:', err.message);
  });

  socket.on('disconnect', (reason) => {
    console.log('[Socket] Disconnected:', reason);
  });

  return socket;
}

export function disconnectSocket(): void {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function getSocket(): Socket | null {
  return socket;
}

// ---- REST API Calls (fallback when WebSocket unavailable) ----

export async function deEscalateREST(
  userId: string,
  message: string,
  sessionId?: string
): Promise<DeEscalateResponse> {
  const response = await fetch(`${GATEWAY_URL}/ai/individual/de-escalate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ user_id: userId, message, session_id: sessionId }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}

export async function getCaregiverScriptREST(
  caregiverId: string,
  situation: string,
  crisisLevel: number,
  relationship?: string
): Promise<ScriptResponse> {
  const response = await fetch(`${GATEWAY_URL}/ai/caregiver/script`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      caregiver_id: caregiverId,
      situation,
      individual_crisis_level: crisisLevel,
      relationship,
    }),
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  return response.json();
}
