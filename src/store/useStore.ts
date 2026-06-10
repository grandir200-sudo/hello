import { create } from 'zustand';
import { format } from 'date-fns';
import type {
  AppStore,
  Work,
  DailyTask,
  RoadmapPhase,
  CompetitorResearch,
  SalesLog,
  TemplateOutput,
  TaskType,
} from '../types';
import { TASK_PLANNED_MINUTES } from '../types';
import { loadFromStorage, saveToStorage, generateId } from '../utils/storage';
import {
  sampleWorks,
  sampleRoadmapPhases,
  sampleCompetitorResearch,
  sampleSalesLogs,
} from '../utils/sampleData';

function createDefaultDailyTask(date: string): DailyTask {
  const taskTypes: TaskType[] = [
    'market_research',
    'image_generation',
    'editing',
    'commercialization',
    'posting',
    'recording',
  ];
  return {
    id: `task-${date}`,
    date,
    tasks: taskTypes.map((type) => ({
      type,
      plannedMinutes: TASK_PLANNED_MINUTES[type],
      actualMinutes: 0,
      completed: false,
      memo: '',
    })),
    totalMemo: '',
  };
}

const useStore = create<AppStore>((set, get) => ({
  works: loadFromStorage('works', sampleWorks),
  dailyTasks: loadFromStorage('dailyTasks', []),
  roadmapPhases: loadFromStorage('roadmapPhases', sampleRoadmapPhases),
  competitorResearch: loadFromStorage('competitorResearch', sampleCompetitorResearch),
  salesLogs: loadFromStorage('salesLogs', sampleSalesLogs),
  templateOutputs: loadFromStorage('templateOutputs', []),
  roadmapStartDate: loadFromStorage('roadmapStartDate', '2026-06-01'),

  // ===== Works =====
  addWork: (workData) => {
    const now = new Date().toISOString();
    const work: Work = {
      ...workData,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    };
    set((state) => {
      const works = [...state.works, work];
      saveToStorage('works', works);
      return { works };
    });
  },

  updateWork: (id, updates) => {
    set((state) => {
      const works = state.works.map((w) =>
        w.id === id ? { ...w, ...updates, updatedAt: new Date().toISOString() } : w
      );
      saveToStorage('works', works);
      return { works };
    });
  },

  deleteWork: (id) => {
    set((state) => {
      const works = state.works.filter((w) => w.id !== id);
      saveToStorage('works', works);
      return { works };
    });
  },

  // ===== DailyTasks =====
  addDailyTask: (taskData) => {
    const task: DailyTask = { ...taskData, id: generateId() };
    set((state) => {
      const dailyTasks = [...state.dailyTasks, task];
      saveToStorage('dailyTasks', dailyTasks);
      return { dailyTasks };
    });
  },

  updateDailyTask: (id, updates) => {
    set((state) => {
      const dailyTasks = state.dailyTasks.map((t) =>
        t.id === id ? { ...t, ...updates } : t
      );
      saveToStorage('dailyTasks', dailyTasks);
      return { dailyTasks };
    });
  },

  getTodayTask: () => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const state = get();
    const existing = state.dailyTasks.find((t) => t.date === today);
    if (existing) return existing;
    const newTask = createDefaultDailyTask(today);
    set((s) => {
      const dailyTasks = [...s.dailyTasks, newTask];
      saveToStorage('dailyTasks', dailyTasks);
      return { dailyTasks };
    });
    return newTask;
  },

  // ===== Roadmap =====
  updateRoadmapPhase: (id, updates) => {
    set((state) => {
      const roadmapPhases = state.roadmapPhases.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      );
      saveToStorage('roadmapPhases', roadmapPhases);
      return { roadmapPhases };
    });
  },

  setRoadmapStartDate: (date) => {
    saveToStorage('roadmapStartDate', date);
    set({ roadmapStartDate: date });
  },

  // ===== Competitor =====
  addCompetitorResearch: (itemData) => {
    const item: CompetitorResearch = { ...itemData, id: generateId() };
    set((state) => {
      const competitorResearch = [...state.competitorResearch, item];
      saveToStorage('competitorResearch', competitorResearch);
      return { competitorResearch };
    });
  },

  updateCompetitorResearch: (id, updates) => {
    set((state) => {
      const competitorResearch = state.competitorResearch.map((c) =>
        c.id === id ? { ...c, ...updates } : c
      );
      saveToStorage('competitorResearch', competitorResearch);
      return { competitorResearch };
    });
  },

  deleteCompetitorResearch: (id) => {
    set((state) => {
      const competitorResearch = state.competitorResearch.filter((c) => c.id !== id);
      saveToStorage('competitorResearch', competitorResearch);
      return { competitorResearch };
    });
  },

  // ===== SalesLog =====
  addSalesLog: (logData) => {
    const log: SalesLog = { ...logData, id: generateId() };
    set((state) => {
      const salesLogs = [...state.salesLogs, log];
      saveToStorage('salesLogs', salesLogs);
      return { salesLogs };
    });
  },

  updateSalesLog: (id, updates) => {
    set((state) => {
      const salesLogs = state.salesLogs.map((l) =>
        l.id === id ? { ...l, ...updates } : l
      );
      saveToStorage('salesLogs', salesLogs);
      return { salesLogs };
    });
  },

  deleteSalesLog: (id) => {
    set((state) => {
      const salesLogs = state.salesLogs.filter((l) => l.id !== id);
      saveToStorage('salesLogs', salesLogs);
      return { salesLogs };
    });
  },

  // ===== Templates =====
  saveTemplateOutput: (outputData) => {
    const output: TemplateOutput = {
      ...outputData,
      id: generateId(),
      generatedAt: new Date().toISOString(),
    };
    set((state) => {
      const existing = state.templateOutputs.find((t) => t.workId === outputData.workId);
      const templateOutputs = existing
        ? state.templateOutputs.map((t) => (t.workId === outputData.workId ? output : t))
        : [...state.templateOutputs, output];
      saveToStorage('templateOutputs', templateOutputs);
      return { templateOutputs };
    });
  },
}));

export default useStore;
