'use client';

import React from 'react';
import { Check } from 'lucide-react';

interface RequestStepperProps {
  activeStep: 1 | 2 | 3;
}

const STEPS = [
  { num: 1, label: 'Select Document & Upload' },
  { num: 2, label: 'Confirm Details' },
  { num: 3, label: 'Track Request' },
] as const;

export function RequestStepper({ activeStep }: RequestStepperProps) {
  return (
    <nav
      aria-label="Request progress"
      className="bg-surface-container-lowest rounded-lg px-space-md py-space-sm border border-outline-variant/40 flex flex-wrap sm:flex-nowrap items-center justify-between gap-space-sm sm:gap-space-md"
    >
      {STEPS.map((step, index) => {
        const isDone = step.num < activeStep;
        const isCurrent = step.num === activeStep;
        return (
          <React.Fragment key={step.num}>
            <div className="flex items-center gap-space-sm shrink-0">
              {isDone ? (
                <span className="w-7 h-7 rounded-md bg-success-container text-on-success-container flex items-center justify-center">
                  <Check className="w-4 h-4" aria-hidden="true" />
                </span>
              ) : isCurrent ? (
                <span className="w-7 h-7 rounded-md maroon-glass text-on-primary flex items-center justify-center font-label text-label-md tabular-nums">
                  {step.num}
                </span>
              ) : (
                <span className="w-7 h-7 rounded-md bg-surface-container text-on-surface-variant flex items-center justify-center font-label text-label-md tabular-nums">
                  {step.num}
                </span>
              )}
              <span
                className={`font-label text-label-md whitespace-nowrap ${
                  isCurrent ? 'text-primary' : 'text-on-surface-variant'
                }`}
              >
                {step.label}
              </span>
            </div>
            {index < STEPS.length - 1 && (
              <div
                className={`hidden sm:block flex-1 h-px ${
                  step.num < activeStep ? 'bg-primary/40' : 'bg-outline-variant/50'
                }`}
              />
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
