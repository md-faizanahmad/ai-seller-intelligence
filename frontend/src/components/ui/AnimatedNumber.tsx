'use client';

import NumberFlow from '@number-flow/react';

interface AnimatedNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
}

export default function AnimatedNumber({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  duration = 1000,
  className,
}: AnimatedNumberProps) {
  return (
    <NumberFlow
      value={value}
      className={className}
      prefix={prefix}
      suffix={suffix}
      format={{
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }}
      transformTiming={{
        duration,
        easing: 'ease-out',
      }}
    />
  );
}
