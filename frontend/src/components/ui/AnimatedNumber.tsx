'use client';

import { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
  locale?: string;
}

type EasingFunction = (progress: number) => number;

const easeOutCubic: EasingFunction = (progress) =>
  1 - Math.pow(1 - progress, 3);

export default function AnimatedNumber({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  duration = 1800,
  className,
  locale = 'en-IN',
}: AnimatedNumberProps) {
  const [displayValue, setDisplayValue] = useState(0);

  const currentValueRef = useRef(0);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const targetValue = Number(value);

    if (!Number.isFinite(targetValue)) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
    }

    const startValue = currentValueRef.current;
    const distance = targetValue - startValue;

    if (prefersReducedMotion || duration <= 0 || distance === 0) {
      frameRef.current = requestAnimationFrame(() => {
        currentValueRef.current = targetValue;
        setDisplayValue(targetValue);
        frameRef.current = null;
      });

      return () => {
        if (frameRef.current !== null) {
          cancelAnimationFrame(frameRef.current);
        }
      };
    }

    let startTime: number | null = null;

    const animate = (timestamp: number) => {
      startTime ??= timestamp;

      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutCubic(progress);

      const nextValue = startValue + distance * easedProgress;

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
  }, [value, duration]);

  const formattedValue = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(displayValue);

  return (
    <span className={className}>
      {prefix}
      {formattedValue}
      {suffix}
    </span>
  );
}
