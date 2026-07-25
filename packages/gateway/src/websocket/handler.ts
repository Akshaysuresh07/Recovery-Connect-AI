// ===========================================
// RecoveryConnect AI — WebSocket Handler
// ===========================================
// Socket.io event handlers for real-time communication.
// Handles message routing, crisis escalation, and session lifecycle.

import { Server as SocketIOServer, Socket } from 'socket.io';
import { requireSocketConsent } from '../middleware/consent';
import { deEscalate, getCaregiverScript } from '../services/ai-client';

// Track active connections
const activeConnections = new Map<string, {
  userId: string;
  personaType: string;
  sessionId: string | null;
}>();

/**
 * Initialize WebSocket handlers on the Socket.io server.
 */
export function setupWebSocketHandlers(io: SocketIOServer): void {
  // ---- Consent Middleware ----
  io.use(requireSocketConsent);

  // ---- Connection Handler ----
  io.on('connection', (socket: Socket) => {
    const userId = socket.handshake.auth?.userId ?? 'anonymous';
    const personaType = socket.handshake.auth?.personaType ?? 'INDIVIDUAL';

    console.log(`[WS] Connected: ${socket.id} (user=${userId}, persona=${personaType})`);

    // Track connection
    activeConnections.set(socket.id, {
      userId,
      personaType,
      sessionId: null,
    });

    // Join persona-specific room
    socket.join(`persona:${personaType}`);

    // Emit connection confirmation
    socket.emit('connection:ack', {
      socketId: socket.id,
      userId,
      personaType,
      timestamp: new Date().toISOString(),
    });

    // ---- Message Send ----
    socket.on('message:send', async (data: {
      message: string;
      sessionId?: string;
      crisisContext?: Record<string, unknown>;
    }) => {
      const connInfo = activeConnections.get(socket.id);
      if (!connInfo) return;

      console.log(`[WS] Message from ${socket.id}: ${data.message.substring(0, 50)}...`);

      try {
        let response;

        if (connInfo.personaType === 'INDIVIDUAL') {
          response = await deEscalate({
            user_id: connInfo.userId,
            message: data.message,
            session_id: data.sessionId,
            crisis_context: data.crisisContext,
          });

          socket.emit('message:receive', {
            content: response.content,
            crisisAssessment: response.crisis_assessment,
            safetyStatus: response.safety_status,
            isEmergency: response.is_emergency,
            latencyMs: response.latency_ms,
            timestamp: new Date().toISOString(),
          });

          // Auto-escalate if emergency
          if (response.is_emergency) {
            socket.emit('crisis:alert', {
              level: response.crisis_assessment.crisis_level,
              message: 'Emergency resources have been provided.',
              timestamp: new Date().toISOString(),
            });
          }
        } else {
          // Caregiver persona
          const scriptResponse = await getCaregiverScript({
            caregiver_id: connInfo.userId,
            situation: data.message,
            individual_crisis_level:
              (data.crisisContext?.crisisLevel as number) ?? 0,
            relationship: data.crisisContext?.relationship as string,
          });

          socket.emit('message:receive', {
            content: scriptResponse.script,
            crisisAssessment: scriptResponse.crisis_assessment,
            safetyStatus: scriptResponse.safety_status,
            isEmergency: scriptResponse.is_emergency,
            call911: scriptResponse.call_911,
            latencyMs: scriptResponse.latency_ms,
            timestamp: new Date().toISOString(),
          });
        }
      } catch (error) {
        console.error(`[WS] Error processing message:`, error);
        socket.emit('message:error', {
          error: 'processing_failed',
          message: 'We encountered an issue. If you are in crisis, please call 988.',
          timestamp: new Date().toISOString(),
        });
      }
    });

    // ---- Crisis Escalation ----
    socket.on('crisis:escalate', (data: { level: number; details?: string }) => {
      console.warn(`[WS] CRISIS ESCALATION from ${socket.id}: level=${data.level}`);

      // Emit emergency response immediately
      socket.emit('crisis:response', {
        message:
          'Emergency resources are being activated. ' +
          'Please call 988 (Suicide & Crisis Lifeline) or 911 if in immediate danger.',
        resources: [
          { name: '988 Suicide & Crisis Lifeline', contact: '988', type: 'phone' },
          { name: 'SAMHSA Helpline', contact: '1-800-662-4357', type: 'phone' },
          { name: 'Crisis Text Line', contact: 'Text HOME to 741741', type: 'text' },
        ],
        timestamp: new Date().toISOString(),
      });

      // Broadcast notification to Caregivers room
      io.to('persona:CAREGIVER').emit('crisis:notification', {
        userId: activeConnections.get(socket.id)?.userId,
        level: data.level,
        timestamp: new Date().toISOString(),
      });
    });

    // ---- Session End ----
    socket.on('session:end', () => {
      console.log(`[WS] Session ended by ${socket.id}`);
      activeConnections.delete(socket.id);
      socket.emit('session:ended', { timestamp: new Date().toISOString() });
    });

    // ---- Disconnect ----
    socket.on('disconnect', (reason) => {
      console.log(`[WS] Disconnected: ${socket.id} (${reason})`);
      activeConnections.delete(socket.id);
    });
  });
}

export { activeConnections };
