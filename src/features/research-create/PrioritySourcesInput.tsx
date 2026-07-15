import * as React from 'react';
import { Globe, Trash2 } from '@/components/icons';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { normalizeUrl } from '@/lib/url';
import { cn } from '@/lib/utils';

function hostnameFromUrl(url: string): string {
  try {
    return new URL(normalizeUrl(url)).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function PrioritySourcesInput({
  value,
  onChange,
  max,
  disabled,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  max: number;
  disabled?: boolean;
}) {
  const [draft, setDraft] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const atLimit = value.length >= max;

  const add = () => {
    const raw = draft.trim();
    if (!raw || disabled || atLimit) return;
    try {
      const normalized = normalizeUrl(raw);
      if (value.some((u) => normalizeUrl(u) === normalized)) {
        setError('Источник уже добавлен');
        return;
      }
      onChange([...value, normalized]);
      setDraft('');
      setError(null);
    } catch {
      setError('Введите корректный URL');
    }
  };

  const remove = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4 rounded-lg border border-black-8 bg-black-2 p-4">
      <div className="space-y-1">
        <p className="text-sm font-medium text-black">Приоритетные источники</p>
        <p className="text-xs text-black-58">
          Анализируются в первую очередь, но не заменяют общий поиск
        </p>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setError(null);
          }}
          placeholder="https://example.com"
          disabled={disabled || atLimit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
          aria-invalid={Boolean(error)}
        />
        <Button
          type="button"
          variant="secondary"
          onClick={add}
          disabled={disabled || atLimit || !draft.trim()}
          className="shrink-0"
        >
          Добавить
        </Button>
      </div>
      {error ? <p className="text-xs text-danger">{error}</p> : null}

      {value.length > 0 ? (
        <ul className="divide-y divide-black-8 border border-black-8 bg-white">
          {value.map((url, index) => (
            <li
              key={url}
              className="flex items-center gap-3 px-3 py-2.5 text-sm"
            >
              <Globe className="h-4 w-4 shrink-0 text-black-40" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium tabular-nums text-black">
                  {hostnameFromUrl(url)}
                </p>
                <p className="truncate text-xs text-black-40">{url}</p>
                <span className="mt-1 inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-black-58">
                  <span className="h-1 w-1 rounded-full bg-yellow" aria-hidden />
                  Добавлен пользователем
                </span>
              </div>
              <button
                type="button"
                className="pressable shrink-0 p-2 text-black-58 hover:text-black"
                onClick={() => remove(index)}
                aria-label={`Удалить ${url}`}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      <p className={cn('text-xs text-black-40', atLimit && 'text-black-58')}>
        {value.length}/{max} источников
      </p>
    </div>
  );
}
