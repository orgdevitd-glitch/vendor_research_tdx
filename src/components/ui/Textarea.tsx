import * as React from 'react';
import { cn } from '@/lib/utils';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  showCount?: boolean;
  maxLength?: number;
  value?: string;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, showCount, maxLength, value, ...props }, ref) => {
    const len = typeof value === 'string' ? value.length : 0;
    const nearLimit = maxLength !== undefined && len > maxLength * 0.85;

    return (
      <div className="space-y-1.5">
        <textarea
          className={cn(
            'vs-input min-h-[8rem] resize-y py-3',
            className,
          )}
          ref={ref}
          maxLength={maxLength}
          value={value}
          {...props}
        />
        {showCount && maxLength !== undefined ? (
          <p
            className={cn(
              'text-right text-xs tabular-nums',
              nearLimit ? 'font-medium text-black' : 'text-black-58',
            )}
          >
            {len}/{maxLength}
          </p>
        ) : null}
      </div>
    );
  },
);
Textarea.displayName = 'Textarea';
