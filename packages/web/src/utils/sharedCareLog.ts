export interface CareLogEntry {
  id: string;
  senderRole: 'caregiver' | 'patient';
  senderName: string;
  type: 'message' | 'script' | 'grounding' | 'checkin';
  title: string;
  content: string;
  timestamp: string;
}

const STORAGE_KEY = 'rc_shared_care_log_v1';

export function getSharedCareLog(): CareLogEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return [];
}

export function addSharedCareLogEntry(entry: Omit<CareLogEntry, 'id' | 'timestamp'>): CareLogEntry {
  const current = getSharedCareLog();
  const newEntry: CareLogEntry = {
    ...entry,
    id: `log-${Date.now()}`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };
  const updated = [newEntry, ...current];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  window.dispatchEvent(new Event('careLogUpdated'));
  return newEntry;
}
