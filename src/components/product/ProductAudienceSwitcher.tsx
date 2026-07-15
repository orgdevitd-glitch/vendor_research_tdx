import * as React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';
import { cn } from '@/lib/utils';

const AUDIENCES = [
  {
    id: 'sales',
    title: 'Менеджер по продажам',
    role: 'Отвечает за первый контакт и подготовку к переговорам',
    benefit: 'Экономит часы на ручном поиске и даёт структуру для разговора с клиентом.',
    value: 'Профиль компании, ключевые бренды и аргументы для первого касания — без хаотичного серфинга.',
    tasks: ['Профиль компании', 'Ключевые бренды', 'Точки входа в диалог'],
  },
  {
    id: 'category',
    title: 'Категорийный менеджер',
    role: 'Оценивает ассортимент, позиционирование и конкурентное окружение',
    benefit: 'Быстро понимает, как вендор вписывается в категорию и где есть риски.',
    value: 'Сопоставление брендов, каналов и географии — основа для решения о листинге или переговорах.',
    tasks: ['Категории и SKU', 'Конкуренты', 'География и каналы'],
  },
  {
    id: 'leadership',
    title: 'Руководитель',
    role: 'Принимает предварительное решение на основе сводных данных',
    benefit: 'Получает управленческое резюме вместо разрозненных ссылок и таблиц.',
    value: 'Оценки, риски и рекомендация go/no-go — материал для совещания, а не сырой поиск.',
    tasks: ['Управленческое резюме', 'Оценки и риски', 'Рекомендация go/no-go'],
  },
] as const;

export function ProductAudienceSwitcher({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  const [active, setActive] = React.useState(0);
  const current = AUDIENCES[active]!;

  return (
    <div className={cn('space-y-6', className)}>
      <p className="max-w-2xl text-sm leading-relaxed text-black-58">
        Инструмент один, но ценность разная: каждая роль получает свой срез данных и формат
        вывода — от тактической подготовки до управленческого решения.
      </p>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Аудитория">
        {AUDIENCES.map((a, i) => (
          <button
            key={a.id}
            type="button"
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={cn(
              'pressable relative rounded-full border px-4 py-2 text-sm transition-colors',
              i === active
                ? 'border-black bg-black text-white'
                : 'border-black-12 text-black-58 hover:border-black-18',
            )}
          >
            {a.title}
            {i === active ? (
              <motion.span
                layoutId="audience-tab-underline"
                className="absolute inset-x-3 -bottom-px h-0.5 bg-yellow"
                transition={{ duration: reduced ? 0 : 0.22, ease: [0.23, 1, 0.32, 1] }}
                aria-hidden
              />
            ) : null}
          </button>
        ))}
      </div>

      <div className="overflow-hidden border border-black-8 bg-black-2">
        <div className="grid sm:grid-cols-[4px_1fr]">
          <div className="hidden bg-yellow sm:block" aria-hidden />
          <div className="p-6 sm:p-8">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current.id}
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                transition={{ duration: reduced ? 0.1 : 0.22 }}
                role="tabpanel"
              >
                <div className="mb-4 flex items-start gap-3 sm:hidden">
                  <span className="mt-1 h-8 w-1 shrink-0 bg-yellow" aria-hidden />
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight">{current.title}</h3>
                  </div>
                </div>
                <h3 className="hidden text-xl font-semibold tracking-tight sm:block">
                  {current.title}
                </h3>
                <p className="text-meta mt-2">{current.role}</p>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-black-72">
                  {current.benefit}
                </p>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-black-58">
                  {current.value}
                </p>
                <p className="text-meta mt-6 mb-3">Особенно ценно</p>
                <ul className="space-y-2">
                  {current.tasks.map((task) => (
                    <li key={task} className="flex items-center gap-2 text-sm text-black-72">
                      <span className="h-1 w-1 shrink-0 rounded-full bg-yellow" aria-hidden />
                      {task}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
