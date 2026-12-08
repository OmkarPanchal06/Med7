'use client';

import type { RiskLevel } from '@/lib/types';
import { cn } from '@/lib/utils';

const styles: Record<RiskLevel, string> = {
  Low: 'bg-success/10 text-success border-success/20',
  Medium: 'bg-warning/10 text-warning border-warning/20',
  High: 'bg-destructive/10 text-destructive border-destructive/20',
};

export function RiskBadge({ level, className }: { level: RiskLevel; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        styles[level],
        className
      )}
    >
      {level} Risk
    </span>
  );
}

export function PredictionBadge({ prediction }: { prediction: 'Diabetic' | 'Non-Diabetic' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        prediction === 'Diabetic'
          ? 'bg-destructive/10 text-destructive border-destructive/20'
          : 'bg-success/10 text-success border-success/20'
      )}
    >
      {prediction}
    </span>
  );
}
