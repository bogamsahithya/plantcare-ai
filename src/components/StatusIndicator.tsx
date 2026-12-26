import { CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';
import type { HealthStatus } from '../types/plant';

interface StatusIndicatorProps {
  status: HealthStatus;
  compact?: boolean;
}

export function StatusIndicator({ status, compact = false }: StatusIndicatorProps) {
  if (status === 'Healthy') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-medium text-[#15803d] whitespace-nowrap shrink-0 ${
          compact ? 'text-xs' : 'text-sm'
        }`}
      >
        <CheckCircle2 className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} strokeWidth={2} />
        Healthy
      </span>
    );
  }

  if (status === 'Diseased') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-medium text-[#b91c1c] whitespace-nowrap shrink-0 ${
          compact ? 'text-xs' : 'text-sm'
        }`}
      >
        <AlertTriangle className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} strokeWidth={2} />
        Diseased
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium text-[#b45309] whitespace-nowrap shrink-0 ${
        compact ? 'text-xs' : 'text-sm'
      }`}
    >
      <HelpCircle className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} strokeWidth={2} />
      Uncertain
    </span>
  );
}
