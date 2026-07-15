export type ResearchFormStep = 'vendor' | 'scope' | 'initiator' | 'review';

export type TransitionType = 'forward' | 'back' | 'replace' | 'reveal';

export interface AppRouteDefinition {
  id: string;
  path: string;
  title: string;
  section: string;
  showHeader: boolean;
  showBackButton: boolean;
  transitionType: TransitionType;
}

export const FORM_STEPS: ResearchFormStep[] = ['vendor', 'scope', 'initiator', 'review'];

export const FORM_STEP_LABELS: Record<ResearchFormStep, string> = {
  vendor: 'Вендор',
  scope: 'Область исследования',
  initiator: 'Инициатор',
  review: 'Проверка и запуск',
};

export const FORM_STEP_INDEX: Record<ResearchFormStep, number> = {
  vendor: 0,
  scope: 1,
  initiator: 2,
  review: 3,
};

export function stepFromIndex(index: number): ResearchFormStep {
  return FORM_STEPS[Math.max(0, Math.min(FORM_STEPS.length - 1, index))] ?? 'vendor';
}

export function indexFromStep(step: ResearchFormStep): number {
  return FORM_STEP_INDEX[step] ?? 0;
}

export function parseFormStep(raw: string | null | undefined): ResearchFormStep {
  if (raw === 'vendor' || raw === 'scope' || raw === 'initiator' || raw === 'review') {
    return raw;
  }
  // legacy numeric
  const n = Number(raw);
  if (!Number.isNaN(n)) return stepFromIndex(n);
  return 'vendor';
}

export const routes = {
  login: '/login',
  home: '/',
  researchNew: '/research/new',
  researchStatus: (token: string) => `/research/${token}/status`,
  researchResult: (token: string) => `/research/${token}/result`,
  /** @deprecated use researchStatus — legacy `/research/:token` */
  researchProcessingLegacy: (token: string) => `/research/${token}`,
  /** @deprecated use researchResult — legacy `/research/result/:token` */
  researchResultLegacy: (token: string) => `/research/result/${token}`,
  notFound: '/404',
  formStep: (step: ResearchFormStep) => `/research/new?step=${step}`,
} as const;

export const APP_ROUTE_DEFS: AppRouteDefinition[] = [
  {
    id: 'login',
    path: '/login',
    title: 'Вход',
    section: 'auth',
    showHeader: false,
    showBackButton: false,
    transitionType: 'replace',
  },
  {
    id: 'home',
    path: '/',
    title: 'Главная',
    section: 'home',
    showHeader: true,
    showBackButton: false,
    transitionType: 'replace',
  },
  {
    id: 'research-new',
    path: '/research/new',
    title: 'Новый анализ',
    section: 'create',
    showHeader: true,
    showBackButton: true,
    transitionType: 'forward',
  },
  {
    id: 'research-processing',
    path: '/research/:publicToken/status',
    title: 'Обработка исследования',
    section: 'processing',
    showHeader: true,
    showBackButton: true,
    transitionType: 'forward',
  },
  {
    id: 'research-result',
    path: '/research/:publicToken/result',
    title: 'Результат исследования',
    section: 'result',
    showHeader: true,
    showBackButton: true,
    transitionType: 'reveal',
  },
  {
    id: 'not-found',
    path: '/404',
    title: 'Страница не найдена',
    section: 'system',
    showHeader: false,
    showBackButton: true,
    transitionType: 'replace',
  },
];

export function matchRouteMeta(pathname: string): AppRouteDefinition {
  if (pathname === '/login') return APP_ROUTE_DEFS[0]!;
  if (pathname === '/') return APP_ROUTE_DEFS[1]!;
  if (pathname.startsWith('/research/new')) return APP_ROUTE_DEFS[2]!;
  if (/\/research\/[^/]+\/result\/?$/.test(pathname)) return APP_ROUTE_DEFS[4]!;
  if (pathname.startsWith('/research/result/')) return APP_ROUTE_DEFS[4]!;
  if (/\/research\/[^/]+\/status\/?$/.test(pathname)) return APP_ROUTE_DEFS[3]!;
  if (/^\/research\/[^/]+$/.test(pathname) && pathname !== '/research/new') {
    return APP_ROUTE_DEFS[3]!;
  }
  if (pathname === '/404') return APP_ROUTE_DEFS[5]!;
  return APP_ROUTE_DEFS[5]!;
}

export function breadcrumbFor(pathname: string, step?: ResearchFormStep): string {
  if (pathname === '/') return 'Главная';
  if (pathname.startsWith('/research/new')) {
    const idx = step ? indexFromStep(step) + 1 : 1;
    return `Главная / Новый анализ · Этап ${idx} из 4`;
  }
  if (/\/research\/[^/]+\/result\/?$/.test(pathname)) return 'Результат исследования';
  if (pathname.startsWith('/research/result/')) return 'Результат исследования';
  if (/\/research\/[^/]+\/status\/?$/.test(pathname)) return 'Обработка исследования';
  if (/^\/research\/[^/]+$/.test(pathname) && pathname !== '/research/new') {
    return 'Обработка исследования';
  }
  return 'Vendor Scope';
}

/** User-facing process map (not technical pipeline stage codes). */
export const PROCESS_MAP_STEPS = [
  {
    id: '01',
    title: 'Данные о вендоре',
    explanation: 'Название, сайт, страна и регион анализа.',
  },
  {
    id: '02',
    title: 'Область исследования',
    explanation: 'Категории, бренды, источники и цель.',
  },
  {
    id: '03',
    title: 'Проверка запроса',
    explanation: 'Сверка введённых данных перед запуском.',
  },
  {
    id: '04',
    title: 'Сбор информации',
    explanation: 'Поиск и проверка открытых источников.',
  },
  {
    id: '05',
    title: 'Анализ',
    explanation: 'Структурирование выводов и оценок.',
  },
  {
    id: '06',
    title: 'Формирование результата',
    explanation: 'Краткий отчёт в приложении и полный отчёт администратору.',
  },
] as const;
