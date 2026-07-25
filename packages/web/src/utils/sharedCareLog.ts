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
  return [
    {
      id: 'default-1',
      senderRole: 'caregiver',
      senderName: 'Sarah (Caregiver)',
      type: 'script',
      title: 'Support Words for Alex',
      content: '"I noticed you might be going through something. I am right here with you. Take a slow breath."',
      timestamp: 'Today at 10:15 AM',
    },
    {
      id: 'default-2',
      senderRole: 'patient',
      senderName: 'Alex (Patient)',
      type: 'grounding',
      title: 'Completed 5-4-3-2-1 Breathing',
      content: 'Alex completed a 5-minute sensory refocusing breathing exercise.',
      timestamp: 'Today at 10:30 AM',
    },
  ];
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
