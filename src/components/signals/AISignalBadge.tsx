'use client';
import { SignalType } from '@/lib/types';
import { getSignalClass, getSignalLabel } from '@/lib/aiEngine';

interface AISignalBadgeProps {
  signal: SignalType;
  size?: 'sm' | 'md' | 'lg';
}

export function AISignalBadge({ signal, size = 'md' }: AISignalBadgeProps) {
  const className = getSignalClass(signal);
  const label = getSignalLabel(signal);
  const sizeClass = size === 'sm' ? 'text-[10px] px-1.5 py-0.5' : size === 'lg' ? 'text-sm px-4 py-1.5' : '';

  return (
    <span className={`${className} ${sizeClass} inline-flex items-center whitespace-nowrap`}>
      {label}
    </span>
  );
}
