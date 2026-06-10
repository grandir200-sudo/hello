const STORAGE_KEYS = {
  works: 'ai-creator-works',
  dailyTasks: 'ai-creator-daily-tasks',
  roadmapPhases: 'ai-creator-roadmap',
  roadmapStartDate: 'ai-creator-roadmap-start',
  competitorResearch: 'ai-creator-competitors',
  salesLogs: 'ai-creator-sales',
  templateOutputs: 'ai-creator-templates',
} as const;

export function loadFromStorage<T>(key: keyof typeof STORAGE_KEYS, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS[key]);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: keyof typeof STORAGE_KEYS, data: T): void {
  try {
    localStorage.setItem(STORAGE_KEYS[key], JSON.stringify(data));
  } catch {
    console.error('localStorage への保存に失敗しました:', key);
  }
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
