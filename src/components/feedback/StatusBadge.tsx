import type { ResearchStatus } from '@shared/schemas/research';
import { getResearchStatusLabel } from '@shared/types/research-status';
import { Badge } from '@/components/ui/Badge';

const variantByStatus: Record<
  ResearchStatus,
  'default' | 'success' | 'warning' | 'danger' | 'accent' | 'processing'
> = {
  queued: 'default',
  processing: 'processing',
  review_required: 'warning',
  completed: 'success',
  failed: 'danger',
  cancelled: 'default',
};

export function StatusBadge({ status }: { status: ResearchStatus }) {
  return (
    <Badge variant={variantByStatus[status]}>{getResearchStatusLabel(status)}</Badge>
  );
}
