'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface ConfidenceRingProps {
  confidence: number; // 0 to 1
  size?: number;
  strokeWidth?: number;
}

export function ConfidenceRing({ confidence, size = 80, strokeWidth = 6 }: ConfidenceRingProps) {
  const percentage = Math.round(confidence * 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const [offset, setOffset] = useState(circumference);

  useEffect(() => {
    const progressOffset = circumference - (confidence * circumference);
    setOffset(progressOffset);
  }, [confidence, circumference]);

  const getColor = () => {
    if (confidence >= 0.8) return 'stroke-green-500';
    if (confidence >= 0.5) return 'stroke-amber-500';
    return 'stroke-red-500';
  };

  const getTextColor = () => {
    if (confidence >= 0.8) return 'text-green-500';
    if (confidence >= 0.5) return 'text-amber-500';
    return 'text-red-500';
  };

  return (
    <div className="flex flex-col items-center justify-center gap-1.5 shrink-0">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="w-full h-full transform -rotate-90">
          {/* Background circle */}
          <circle
            className="stroke-glass fill-none"
            strokeWidth={strokeWidth}
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          {/* Progress circle */}
          <motion.circle
            className={`fill-none transition-all duration-1000 ease-out ${getColor()}`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            r={radius}
            cx={size / 2}
            cy={size / 2}
            strokeLinecap="round"
          />
        </svg>
        {/* Percentage Label */}
        <div className={`absolute inset-0 flex items-center justify-center font-extrabold text-sm ${getTextColor()}`}>
          {percentage}%
        </div>
      </div>
      <span className="text-[9px] uppercase tracking-wider text-text-secondary font-bold">
        Confidence
      </span>
    </div>
  );
}
