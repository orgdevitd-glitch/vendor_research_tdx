import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'pressable relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium disabled:pointer-events-none',
  {
    variants: {
      variant: {
        black:
          'bg-black text-white hover:bg-black/90 disabled:bg-black-12 disabled:text-black-40',
        yellow:
          'bg-yellow text-black hover:bg-yellow/90 disabled:bg-yellow-12 disabled:text-black-40',
        secondary:
          'border border-black-12 bg-white text-black hover:border-black-18 hover:bg-black-2 disabled:border-black-8 disabled:text-black-40',
        ghost: 'text-black hover:bg-black-3 disabled:text-black-40',
        danger: 'bg-danger text-white hover:opacity-90 disabled:opacity-50',
      },
      size: {
        default: 'h-11 px-4',
        sm: 'h-9 px-3 text-xs',
        lg: 'h-12 px-6 text-base',
        icon: 'h-11 w-11',
      },
    },
    defaultVariants: {
      variant: 'black',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  marker?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      asChild = false,
      type = 'button',
      marker,
      children,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot : 'button';
    const showMarker = variant === 'black' && marker && !asChild;

    if (asChild) {
      return (
        <Comp
          className={cn(buttonVariants({ variant, size }), className)}
          ref={ref}
          {...props}
        >
          {children}
        </Comp>
      );
    }

    return (
      <Comp
        className={cn(buttonVariants({ variant, size }), showMarker && 'pl-5', className)}
        ref={ref}
        type={type}
        {...props}
      >
        {showMarker ? (
          <span
            className="absolute left-2.5 top-1/2 h-1 w-1 -translate-y-1/2 rounded-full bg-yellow"
            aria-hidden
          />
        ) : null}
        {children}
      </Comp>
    );
  },
);
Button.displayName = 'Button';
