'use client';

/**
 * タイムライン単位セレクター
 */

import * as React from 'react';
import { Calendar, CalendarDays, CalendarRange } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import type { TimelineUnit } from '@/types';

interface TimelineUnitSelectorProps {
  value: TimelineUnit;
  onChange: (unit: TimelineUnit) => void;
  className?: string;
}

const units: Array<{ value: TimelineUnit; label: string; icon: React.ReactNode }> = [
  { value: 'day', label: '日', icon: <Calendar className="h-4 w-4" /> },
  { value: 'week', label: '週', icon: <CalendarDays className="h-4 w-4" /> },
  { value: 'month', label: '月', icon: <CalendarRange className="h-4 w-4" /> },
];

export function TimelineUnitSelector({
  value,
  onChange,
  className,
}: TimelineUnitSelectorProps) {
  return (
    <div className={cn('inline-flex rounded-lg border p-1 bg-muted/30', className)}>
      {units.map((unit) => (
        <Button
          key={unit.value}
          variant={value === unit.value ? 'default' : 'ghost'}
          size="sm"
          onClick={() => onChange(unit.value)}
          aria-pressed={value === unit.value}
          className={cn(
            'gap-1',
            value === unit.value && 'shadow-sm'
          )}
        >
          {unit.icon}
          {unit.label}
        </Button>
      ))}
    </div>
  );
}
