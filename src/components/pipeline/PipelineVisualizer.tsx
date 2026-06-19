'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Inbox, FileSearch, Fingerprint, BadgeCheck, FileText, Check 
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface PipelineVisualizerProps {
  currentStep: number; // 1 to 5
}

export function PipelineVisualizer({ currentStep }: PipelineVisualizerProps) {
  const steps = [
    { id: 1, label: 'Ingestion', desc: 'Message Ingested', icon: Inbox },
    { id: 2, label: 'NLP Parse', desc: 'Parsing Syntactic Data', icon: FileSearch },
    { id: 3, label: 'NER Entity', desc: 'Isolating Variables', icon: Fingerprint },
    { id: 4, label: 'Normalize', desc: 'Mapping Codes & Units', icon: BadgeCheck },
    { id: 5, label: 'Quote Ready', desc: 'Generating ERP Draft', icon: FileText }
  ];

  const [durations, setDurations] = useState<number[]>([0, 0, 0, 0, 0]);

  // Track mock timings per step for display
  useEffect(() => {
    if (currentStep === 1) {
      setDurations([Date.now(), 0, 0, 0, 0]);
    } else if (currentStep > 1 && currentStep <= 5) {
      setDurations(prev => {
        const next = [...prev];
        next[currentStep - 1] = Date.now();
        return next;
      });
    }
  }, [currentStep]);

  const getStepDurationStr = (index: number) => {
    if (durations[index] === 0) return '';
    const end = durations[index + 1] || Date.now();
    const start = durations[index];
    if (currentStep <= index + 1 && !durations[index + 1]) return 'Running...';
    return `${((end - start) / 1000).toFixed(2)}s`;
  };

  return (
    <div className="w-full flex flex-col items-center justify-center p-8 rounded-xl glass border border-glass bg-glass/10 min-h-[350px]">
      <div className="mb-8 text-center">
        <h3 className="text-sm font-bold uppercase tracking-wider text-accent-violet dark:text-accent-cyan flex items-center justify-center gap-1.5 animate-pulse">
          <motion.span 
            animate={{ rotate: 360 }} 
            transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
          >
            ⚙️
          </motion.span>
          AI Extraction Engine Active
        </h3>
        <p className="text-xs text-text-secondary mt-1">Executing natural language processing and entity normalization</p>
      </div>

      {/* Horizontal Pipeline Steps */}
      <div className="relative flex items-center justify-between w-full max-w-2xl px-4 mt-4">
        {/* Connection progress line */}
        <div className="absolute top-6 left-10 right-10 h-1 bg-glass -z-10 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-gradient-to-r from-accent-blue via-accent-cyan to-accent-violet"
            initial={{ width: '0%' }}
            animate={{ width: `${((currentStep - 1) / 4) * 100}%` }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
          />
        </div>

        {/* Steps Loop */}
        {steps.map((step, index) => {
          const StepIcon = step.icon;
          const isActive = currentStep === step.id;
          const isCompleted = currentStep > step.id;
          
          return (
            <div key={step.id} className="flex flex-col items-center flex-1 relative">
              {/* Node Circle */}
              <motion.div 
                className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300 relative z-10",
                  isCompleted 
                    ? "bg-gradient-to-br from-accent-blue to-accent-cyan border-transparent text-white" 
                    : isActive
                      ? "bg-navy-800 border-accent-cyan text-accent-cyan shadow-[0_0_20px_rgba(6,182,212,0.4)]"
                      : "bg-navy-900 border-glass text-text-secondary"
                )}
                animate={isActive ? { scale: [1, 1.1, 1] } : { scale: 1 }}
                transition={{ repeat: isActive ? Infinity : 0, duration: 1.5 }}
              >
                {isCompleted ? (
                  <Check className="h-5 w-5 stroke-[3]" />
                ) : (
                  <StepIcon className="h-5 w-5" />
                )}
                
                {/* Glow ring around active step */}
                {isActive && (
                  <span className="absolute -inset-1 rounded-full border border-accent-cyan/50 animate-ping opacity-75" />
                )}
              </motion.div>

              {/* Step Label */}
              <span className={cn(
                "text-[10px] font-bold mt-3 transition-colors",
                isActive ? "text-accent-cyan font-extrabold" : isCompleted ? "text-text-primary" : "text-text-secondary"
              )}>
                {step.label}
              </span>

              {/* Status helper / elapsed timing */}
              <span className="text-[8px] text-text-secondary mt-0.5 h-3">
                {isActive ? 'Processing...' : isCompleted ? getStepDurationStr(index) : ''}
              </span>
            </div>
          );
        })}
      </div>
      
      {/* Current Step Detailed Logger */}
      <div className="mt-10 p-3 w-full max-w-md rounded-lg bg-glass border border-glass text-left flex items-start gap-3">
        <span className="text-xl">💡</span>
        <div className="text-[11px] leading-relaxed">
          <p className="font-bold text-text-primary">Pipeline Step {currentStep}: {steps[currentStep - 1]?.label}</p>
          <p className="text-text-secondary mt-0.5">{steps[currentStep - 1]?.desc}...</p>
        </div>
      </div>
    </div>
  );
}
