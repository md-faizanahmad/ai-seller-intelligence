'use client';

import { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: LucideIcon;
  animated?: boolean;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
}

export default function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  animated = true,
  prefix = '',
  suffix = '',
  decimals = 0,
  duration = 1800,
}: MetricCardProps) {
  const targetValue = typeof value === 'number' ? value : Number(value);

  const isNumeric = Number.isFinite(targetValue);

  const [displayValue, setDisplayValue] = useState(
    animated && isNumeric ? 0 : isNumeric ? targetValue : 0,
  );

  const previousValueRef = useRef(0);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!isNumeric) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (!animated || prefersReducedMotion) {
      previousValueRef.current = targetValue;
      initializedRef.current = true;
      return;
    }

    let frameId = 0;
    let startTime: number | null = null;

    const startValue = initializedRef.current ? previousValueRef.current : 0;

    const animate = (timestamp: number) => {
      if (startTime === null) {
        startTime = timestamp;
      }

      const progress = Math.min((timestamp - startTime) / duration, 1);

      // Smooth ease-out cubic animation
      const easedProgress = 1 - Math.pow(1 - progress, 3);

      const currentValue =
        startValue + (targetValue - startValue) * easedProgress;

      setDisplayValue(currentValue);

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      } else {
        previousValueRef.current = targetValue;
        initializedRef.current = true;
      }
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [targetValue, animated, duration, isNumeric]);

  const formattedValue = isNumeric
    ? new Intl.NumberFormat('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }).format(displayValue)
    : String(value);

  return (
    <div className="rounded-xl border bg-white p-5 shadow-sm transition-shadow duration-300 hover:shadow-md dark:bg-gray-900">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
          {title}
        </p>

        {Icon && (
          <div className="rounded-lg bg-gray-100 p-2 dark:bg-gray-800">
            <Icon className="size-4 text-gray-500 dark:text-gray-400" />
          </div>
        )}
      </div>

      <p className="mt-4 text-2xl font-semibold tracking-tight tabular-nums text-gray-900 dark:text-white">
        {prefix}
        {formattedValue}
        {suffix}
      </p>

      {description && (
        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          {description}
        </p>
      )}
    </div>
  );
}
