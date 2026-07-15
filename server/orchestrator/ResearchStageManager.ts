import type { ResearchStage } from '../../shared/schemas/research.js';
import type { CheckpointState } from '../repositories/ResearchRepository.js';
import { STAGE_ORDER } from '../config/constants.js';

export class ResearchStageManager {
  isStageDone(stage: ResearchStage, checkpoints: CheckpointState): boolean {
    switch (stage) {
      case 'request_received':
        return true;
      case 'search_prepared':
        return Boolean(checkpoints.searchPrepared);
      case 'searching':
        return Boolean(checkpoints.searching);
      case 'sources_normalized':
        return Boolean(checkpoints.sourcesNormalized);
      case 'analyzing':
        return Boolean(checkpoints.analyzing);
      case 'validating':
        return Boolean(checkpoints.validating);
      case 'storing_artifacts':
        return Boolean(checkpoints.storingArtifacts);
      case 'generating_report':
        return Boolean(checkpoints.generatingReport);
      case 'writing_result':
        return Boolean(checkpoints.writingResult);
      case 'notifying':
        return Boolean(checkpoints.notifying);
      case 'completed':
        return Boolean(checkpoints.notifying && checkpoints.writingResult);
      default:
        return false;
    }
  }

  nextPendingStage(checkpoints: CheckpointState): ResearchStage | null {
    for (const stage of STAGE_ORDER) {
      if (stage === 'request_received' || stage === 'completed') continue;
      if (!this.isStageDone(stage, checkpoints)) return stage;
    }
    return null;
  }

  stages(): readonly ResearchStage[] {
    return STAGE_ORDER;
  }
}
