// ===========================================
// RecoveryConnect AI — AI Service Client
// ===========================================
// HTTP client for the gateway to call the Python AI microservice.
// Includes retry logic, timeout, and deterministic fallback.

import { appConfig } from '../config';

interface DeEscalateRequest {
  user_id: string;
  message: string;
  session_id?: string;
  crisis_context?: Record<string, unknown>;
}

interface ScriptRequest {
  caregiver_id: string;
  situation: string;
  individual_crisis_level: number;
  relationship?: string;
}

interface AIResponse {
  content: string;
  crisis_assessment: {
    crisis_level: number;
    detected_keywords: string[];
    requires_emergency: boolean;
  };
  safety_status: string;
  model_used: string;
  latency_ms: number;
  is_emergency: boolean;
}

interface ScriptResponse {
  script: string;
  crisis_assessment: {
    crisis_level: number;
    detected_keywords: string[];
    requires_emergency: boolean;
  };
  safety_status: string;
  model_used: string;
  latency_ms: number;
  is_emergency: boolean;
  call_911: boolean;
}

// Deterministic fallback when AI service is unreachable
const FALLBACK_RESPONSE: AIResponse = {
  content:
    'I hear you, and your feelings matter. Let\'s try a grounding exercise:\n\n' +
    '🖐 Name 5 things you can see right now.\n' +
    'Take your time — I\'m here with you.\n\n' +
    'If you need immediate help, please call 988 (Suicide & Crisis Lifeline).',
  crisis_assessment: {
    crisis_level: 0,
    detected_keywords: [],
    requires_emergency: false,
  },
  safety_status: 'clear',
  model_used: 'gateway-fallback',
  latency_ms: 0,
  is_emergency: false,
};

const FALLBACK_SCRIPT: ScriptResponse = {
  script:
    '**Caregiver Quick Guide:**\n\n' +
    '1. Say: "I\'m here with you. You\'re not alone."\n' +
    '2. Listen without judgment.\n' +
    '3. Offer to do a breathing exercise together.\n' +
    '4. If in danger, call 911 immediately.\n' +
    '5. SAMHSA Helpline: 1-800-662-4357',
  crisis_assessment: {
    crisis_level: 0,
    detected_keywords: [],
    requires_emergency: false,
  },
  safety_status: 'clear',
  model_used: 'gateway-fallback',
  latency_ms: 0,
  is_emergency: false,
  call_911: false,
};

/**
 * Call the AI microservice with retry and fallback.
 */
async function fetchWithRetry(
  url: string,
  body: unknown,
  retries: number = appConfig.aiService.retries
): Promise<Response> {
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(
        () => controller.abort(),
        appConfig.aiService.timeoutMs
      );

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      clearTimeout(timeout);

      if (response.ok) return response;

      // Don't retry 4xx client errors
      if (response.status >= 400 && response.status < 500) {
        throw new Error(`Client error: ${response.status}`);
      }

      lastError = new Error(`Server error: ${response.status}`);
    } catch (err) {
      lastError = err instanceof Error ? err : new Error(String(err));
      // Exponential backoff
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, Math.pow(2, attempt) * 100));
      }
    }
  }

  throw lastError ?? new Error('All retries exhausted');
}

/**
 * Send a de-escalation request to the AI microservice.
 */
export async function deEscalate(request: DeEscalateRequest): Promise<AIResponse> {
  try {
    const response = await fetchWithRetry(
      `${appConfig.aiService.url}/ai/individual/de-escalate`,
      request
    );
    return (await response.json()) as AIResponse;
  } catch (error) {
    console.error('[AI Client] De-escalate failed, using fallback:', error);
    return { ...FALLBACK_RESPONSE };
  }
}

/**
 * Request a caregiver script from the AI microservice.
 */
export async function getCaregiverScript(
  request: ScriptRequest
): Promise<ScriptResponse> {
  try {
    const response = await fetchWithRetry(
      `${appConfig.aiService.url}/ai/caregiver/script`,
      request
    );
    return (await response.json()) as ScriptResponse;
  } catch (error) {
    console.error('[AI Client] Caregiver script failed, using fallback:', error);
    return { ...FALLBACK_SCRIPT };
  }
}
