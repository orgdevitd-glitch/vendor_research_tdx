import * as React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', ...props }, ref) => (
    <input
      type={type}
      className={cn('vs-input', className)}
      ref={ref}
      {...props}
    />
  ),
);
Input.displayName = 'Input';

export function AccessCodeInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <Input
      {...props}
      className={cn('h-14 text-lg tracking-widest', props.className)}
    />
  );
}
