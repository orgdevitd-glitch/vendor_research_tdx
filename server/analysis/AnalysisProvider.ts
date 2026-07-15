import type { ResearchResult } from '../../shared/types/index.js';
import type { ResearchRecord } from '../repositories/ResearchRepository.js';
import type { ClassifiedSource } from '../search/SourceClassifier.js';

export interface AnalysisInput {
  record: ResearchRecord;
  sources: ClassifiedSource[];
}

export interface AnalysisProvider {
  analyze(input: AnalysisInput): Promise<ResearchResult>;
}
