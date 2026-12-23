'use client';

import { useEffect, useRef, useState } from 'react';

interface UseCountUpOptions {
  enabled?: boolean;
  duration?: number;
}

const easeOutCubic = (progress: number): number =>
  1 - Math.pow(1 - progress, 3);

export function useCountUp(
  value: number,
  { enabled = true, duration = 1800 }: UseCountUpOptions = {},
): number {
  const [displayValue, setDisplayValue] = useState(enabled ? 0 : value);

  const currentValueRef = useRef(enabled ? 0 : value);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!Number.isFinite(value)) return;

    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }

    const startValue = currentValueRef.current;
    const targetValue = value;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const shouldAnimate =
      enabled &&
      !prefersReducedMotion &&
      Number.isFinite(duration) &&
      duration > 0 &&
      startValue !== targetValue;

    if (!shouldAnimate) {
      frameRef.current = requestAnimationFrame(() => {
        currentValueRef.current = targetValue;
        setDisplayValue(targetValue);
        frameRef.current = null;
      });

      return () => {
        if (frameRef.current !== null) {
          cancelAnimationFrame(frameRef.current);
          frameRef.current = null;
        }
      };
    }

    let startTime: number | null = null;

    const animate = (timestamp: number) => {
      startTime ??= timestamp;

      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const easedProgress = easeOutCubic(progress);

      const nextValue = startValue + (targetValue - startValue) * easedProgress;

      currentValueRef.current = nextValue;
      setDisplayValue(nextValue);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      } else {
        currentValueRef.current = targetValue;
        frameRef.current = null;
      }
    };

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [value, enabled, duration]);

  return displayValue;
}
