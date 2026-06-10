// ===== 作品管理 =====

export type WorkType =
  | 'single_image'
  | 'cg_collection'
  | 'cg_with_variants'
  | 'short_manga'
  | 'patreon_post';

export type Platform = 'fanza' | 'dlsite' | 'patreon';

export type WorkStatus =
  | 'planning'
  | 'generating'
  | 'selecting'
  | 'editing'
  | 'cover_creating'
  | 'description_writing'
  | 'applying'
  | 'on_sale'
  | 'improving';

export interface ComplianceChecklist {
  allCharactersAdult: boolean;
  noMinorAppearance: boolean;
  noRealPerson: boolean;
  noRealInstitutionNames: boolean;
  noImitation: boolean;
  aiDisclosed: boolean;
  qualityChecked: boolean;
  adultContentChecked: boolean;
  fanzaChecked: boolean;
  dlsiteChecked: boolean;
  patreonChecked: boolean;
}

export interface Work {
  id: string;
  title: string;
  seriesName: string;
  type: WorkType;
  theme: string;
  characterName: string;
  characterAge: number;
  platforms: Platform[];
  status: WorkStatus;
  plannedPrice: number;
  imageCount: number;
  description: string;
  warnings: string;
  notes: string;
  publishDate: string;
  salesMemo: string;
  compliance: ComplianceChecklist;
  createdAt: string;
  updatedAt: string;
}

// ===== 日次作業管理 =====

export type TaskType =
  | 'market_research'
  | 'image_generation'
  | 'editing'
  | 'commercialization'
  | 'posting'
  | 'recording';

export interface TaskItem {
  type: TaskType;
  plannedMinutes: number;
  actualMinutes: number;
  completed: boolean;
  memo: string;
}

export interface DailyTask {
  id: string;
  date: string;
  tasks: TaskItem[];
  totalMemo: string;
}

// ===== 90日ロードマップ =====

export interface RoadmapCheckItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface RoadmapPhase {
  id: string;
  phase: number;
  startDay: number;
  endDay: number;
  title: string;
  description: string;
  checklist: RoadmapCheckItem[];
  memo: string;
  startDate: string;
}

// ===== 競合調査 =====

export type CompetitorPlatform = 'fanza' | 'dlsite' | 'patreon' | 'other';

export interface CompetitorResearch {
  id: string;
  platform: CompetitorPlatform;
  title: string;
  url: string;
  price: number;
  imageCount: number;
  coverFeatures: string;
  titleFeatures: string;
  descriptionFeatures: string;
  reviewNotes: string;
  learnings: string;
  researchDate: string;
}

// ===== 売上ログ =====

export interface SalesLog {
  id: string;
  workId: string;
  date: string;
  platform: Platform;
  salesCount: number;
  revenue: number;
  clicks: number;
  favorites: number;
  reviews: number;
  snsPostCount: number;
  improvementNotes: string;
  nextWorkHypothesis: string;
}

// ===== テンプレート出力 =====

export interface TemplateOutput {
  id: string;
  workId: string;
  fanzaDescription: string;
  dlsiteDescription: string;
  patreonPost: string;
  snsPost: string;
  generatedAt: string;
}

// ===== ストア =====

export interface AppStore {
  works: Work[];
  dailyTasks: DailyTask[];
  roadmapPhases: RoadmapPhase[];
  competitorResearch: CompetitorResearch[];
  salesLogs: SalesLog[];
  templateOutputs: TemplateOutput[];
  roadmapStartDate: string;

  // Works CRUD
  addWork: (work: Omit<Work, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateWork: (id: string, updates: Partial<Work>) => void;
  deleteWork: (id: string) => void;

  // DailyTask CRUD
  addDailyTask: (task: Omit<DailyTask, 'id'>) => void;
  updateDailyTask: (id: string, updates: Partial<DailyTask>) => void;
  getTodayTask: () => DailyTask | undefined;

  // Roadmap
  updateRoadmapPhase: (id: string, updates: Partial<RoadmapPhase>) => void;
  setRoadmapStartDate: (date: string) => void;

  // Competitor
  addCompetitorResearch: (item: Omit<CompetitorResearch, 'id'>) => void;
  updateCompetitorResearch: (id: string, updates: Partial<CompetitorResearch>) => void;
  deleteCompetitorResearch: (id: string) => void;

  // SalesLog CRUD
  addSalesLog: (log: Omit<SalesLog, 'id'>) => void;
  updateSalesLog: (id: string, updates: Partial<SalesLog>) => void;
  deleteSalesLog: (id: string) => void;

  // Templates
  saveTemplateOutput: (output: Omit<TemplateOutput, 'id' | 'generatedAt'>) => void;
}

// ===== ラベルマップ =====

export const WORK_TYPE_LABELS: Record<WorkType, string> = {
  single_image: '単体画像',
  cg_collection: 'CG集',
  cg_with_variants: '差分付きCG集',
  short_manga: '短編マンガ',
  patreon_post: 'Patreon投稿',
};

export const PLATFORM_LABELS: Record<Platform, string> = {
  fanza: 'FANZA同人',
  dlsite: 'DLsite',
  patreon: 'Patreon',
};

export const WORK_STATUS_LABELS: Record<WorkStatus, string> = {
  planning: '企画',
  generating: '生成中',
  selecting: '選別中',
  editing: '修正中',
  cover_creating: '表紙作成中',
  description_writing: '説明文作成中',
  applying: '申請中',
  on_sale: '販売中',
  improving: '改善中',
};

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  market_research: '市場調査',
  image_generation: '画像生成・選別',
  editing: '修正・品質管理',
  commercialization: '商品化',
  posting: '投稿・告知',
  recording: '記録・改善',
};

export const TASK_PLANNED_MINUTES: Record<TaskType, number> = {
  market_research: 45,
  image_generation: 90,
  editing: 60,
  commercialization: 45,
  posting: 40,
  recording: 40,
};

export const COMPLIANCE_LABELS: Record<keyof ComplianceChecklist, string> = {
  allCharactersAdult: '登場人物は全員18歳以上として明記しているか',
  noMinorAppearance: '未成年に見える表現がないか',
  noRealPerson: '実在人物に似せていないか',
  noRealInstitutionNames: '実在の病院名、学校名、企業名、ロゴが入っていないか',
  noImitation: '特定作家、既存作品、既存キャラクターの模倣になっていないか',
  aiDisclosed: 'AI生成作品であることを販売先のルールに従って明記しているか',
  qualityChecked: '手指・目・背景文字・服装・身体構造の破綻を確認したか',
  adultContentChecked: '成人向けの場合、各販売先の修正基準を確認したか',
  fanzaChecked: 'FANZA同人向け注意事項を確認したか',
  dlsiteChecked: 'DLsite向け注意事項を確認したか',
  patreonChecked: 'Patreon向け注意事項を確認したか',
};
