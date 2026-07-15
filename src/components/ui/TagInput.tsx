import { AnimatePresence, motion } from 'motion/react';
import * as React from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';

export interface TagInputProps {
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  maxTags?: number;
  disabled?: boolean;
  className?: string;
  'aria-invalid'?: boolean;
  id?: string;
}

export function TagInput({
  value,
  onChange,
  placeholder = 'Введите и нажмите Enter',
  maxTags,
  disabled,
  className,
  id,
  'aria-invalid': ariaInvalid,
}: TagInputProps) {
  const [draft, setDraft] = React.useState('');
  const reduced = useReducedMotion();
  const atLimit = maxTags !== undefined && value.length >= maxTags;

  const commit = (raw: string) => {
    const tag = raw.trim();
    if (!tag || disabled || atLimit) return;
    if (value.some((item) => item.toLowerCase() === tag.toLowerCase())) {
      setDraft('');
      return;
    }
    onChange([...value, tag]);
    setDraft('');
  };

  const removeAt = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div
      className={cn(
        'flex min-h-[3.25rem] w-full flex-wrap items-center gap-2 rounded-md border border-black-12 bg-white px-3 py-2',
        'focus-within:border-black focus-within:shadow-[var(--focus-ring)]',
        ariaInvalid && 'border-danger',
        disabled && 'opacity-50',
        className,
      )}
    >
      <AnimatePresence initial={false}>
        {value.map((tag, index) => (
          <motion.span
            key={`${tag}-${index}`}
            layout={!reduced}
            initial={false}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
            transition={{
              duration: reduced ? 0.1 : 0.18,
              ease: [0.23, 1, 0.32, 1],
            }}
            className="inline-flex items-center gap-1 rounded-[10px] border border-black-12 bg-black-2 px-2.5 py-1 text-xs font-medium text-black"
          >
            {tag}
            {!disabled && (
              <button
                type="button"
                className="pressable rounded p-0.5 text-black-58 hover:text-black"
                onClick={() => removeAt(index)}
                aria-label={`Удалить ${tag}`}
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </motion.span>
        ))}
      </AnimatePresence>
      <input
        id={id}
        value={draft}
        disabled={disabled || atLimit}
        placeholder={atLimit ? `Максимум ${maxTags}` : placeholder}
        className="min-w-[120px] flex-1 border-0 bg-transparent py-1.5 text-sm outline-none placeholder:text-black-40"
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit(draft);
          } else if (e.key === 'Backspace' && !draft && value.length > 0) {
            removeAt(value.length - 1);
          }
        }}
        onBlur={() => {
          if (draft.trim()) commit(draft);
        }}
      />
    </div>
  );
}
