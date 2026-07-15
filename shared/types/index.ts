export type {
  AppError,
  ApiSuccess,
  ApiFailure,
  ApiResponse,
} from '../schemas/api.js';

export type { LoginInput } from '../schemas/auth.js';

export type {
  ResearchStatus,
  ResearchStage,
  Recommendation,
  ResearchDepth,
  ResearchScores,
  ResearchResult,
  CreateResearchInput,
  CreateResearchRequest,
  ResearchRecord,
  ResearchPublicView,
  StatusLabelKey,
  StageLabelKey,
} from '../schemas/research.js';

export {
  RESEARCH_STATUS_LABELS,
  RESEARCH_STAGE_LABELS,
  RECOMMENDATION_LABELS,
  SCORE_LABELS,
  CreateResearchSchema,
  ResearchResultSchema,
  ResearchPublicViewSchema,
} from '../schemas/research.js';

export {
  researchStatusLabels,
  researchStageLabels,
  getResearchStatusLabel,
  getResearchStageLabel,
  getRecommendationLabel,
  getScoreLabel,
} from './research-status.js';
