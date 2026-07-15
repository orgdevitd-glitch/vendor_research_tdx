import * as React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useReducedMotion } from '@/components/motion/ReducedMotionProvider';
import { cn } from '@/lib/utils';

type FunnelItem = {
  id: string;
  label: string;
  hint: string;
};

type FunnelLevel = {
  id: string;
  title: string;
  caption: string;
  items: FunnelItem[];
  width: string;
};

const LEVELS: FunnelLevel[] = [
  {
    id: 'l1',
    title: 'Уровень 1 — входные данные',
    caption: 'Широкий контекст: кто компания и в каком поле действует',
    width: '100%',
    items: [
      { id: 'company', label: 'Компания', hint: 'Профиль, структура, публичные сигналы' },
      { id: 'market', label: 'Рынок', hint: 'Динамика категории и контекст спроса' },
      { id: 'competitors', label: 'Конкуренты', hint: 'Сравнение с известными игроками' },
    ],
  },
  {
    id: 'l2',
    title: 'Уровень 2 — структура присутствия',
    caption: 'Сужение: как вендор представлен на рынке',
    width: '82%',
    items: [
      { id: 'brands', label: 'Бренды', hint: 'Портфель и позиционирование' },
      { id: 'categories', label: 'Категории', hint: 'Ассортимент и сегменты' },
      { id: 'channels', label: 'Каналы продаж', hint: 'Розница, опт, e-commerce' },
      { id: 'geo', label: 'География', hint: 'Регионы и масштаб присутствия' },
    ],
  },
  {
    id: 'l3',
    title: 'Уровень 3 — сигналы и риски',
    caption: 'Проверка качества данных и зон неопределённости',
    width: '64%',
    items: [
      { id: 'price', label: 'Ценовой сегмент', hint: 'Premium, mid, value — по открытым признакам' },
      { id: 'reputation', label: 'Репутационные сигналы', hint: 'Отзывы, упоминания, инциденты' },
      { id: 'risks', label: 'Риски', hint: 'Противоречия, слабые источники, красные флаги' },
      { id: 'gaps', label: 'Недостающая информация', hint: 'Пробелы и вопросы для проверки' },
    ],
  },
  {
    id: 'l4',
    title: 'Финальный уровень — вывод',
    caption: 'Структурированный материал для управленческого решения',
    width: '46%',
    items: [
      { id: 'structured', label: 'Структурированный вывод', hint: 'Сводка по направлениям анализа' },
      { id: 'recommendation', label: 'Предварительная рекомендация', hint: 'Go / no-go с обоснованием' },
      { id: 'report', label: 'Полный отчёт', hint: 'Детальный документ со ссылками на источники' },
    ],
  },
];

export function ProductAnalysisFunnel({ className }: { className?: string }) {
  const reduced = useReducedMotion();
  const [activeLevel, setActiveLevel] = React.useState(0);
  const [activeItem, setActiveItem] = React.useState<string | null>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [inView, setInView] = React.useState(reduced);

  React.useEffect(() => {
    if (reduced) return;
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setInView(true);
      },
      { threshold: 0.12 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reduced]);

  const hint =
    activeItem != null
      ? LEVELS.flatMap((l) => l.items).find((i) => i.id === activeItem)?.hint
      : LEVELS[activeLevel]?.caption;

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <p className="mb-8 max-w-xl text-sm leading-relaxed text-black-58">
        Система последовательно сужает исследование: от общего контекста к конкретным
        сигналам и управленческому выводу. Каждый уровень опирается на предыдущий.
      </p>

      <div className="flex flex-col items-center gap-0">
        {LEVELS.map((level, levelIndex) => (
          <motion.div
            key={level.id}
            className="relative w-full"
            initial={false}
            animate={
              inView
                ? { opacity: 1, y: 0 }
                : reduced
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 16 }
            }
            transition={{
              duration: reduced ? 0 : 0.32,
              delay: reduced ? 0 : levelIndex * 0.1,
              ease: [0.23, 1, 0.32, 1],
            }}
            onMouseEnter={() => setActiveLevel(levelIndex)}
            onFocus={() => setActiveLevel(levelIndex)}
          >
            {levelIndex > 0 ? (
              <FunnelConnector reduced={reduced} inView={inView} delay={levelIndex * 0.1 + 0.05} />
            ) : null}

            <div className="mx-auto" style={{ width: level.width, maxWidth: '100%' }}>
              <div
                className={cn(
                  'border border-black-8 bg-white px-4 py-5 transition-colors duration-[var(--motion-base)] sm:px-6 sm:py-6',
                  activeLevel === levelIndex && 'border-black-18 bg-yellow-8',
                )}
              >
                <p className="text-meta mb-1">{level.title}</p>
                <p className="mb-4 text-xs text-black-58">{level.caption}</p>
                <ul
                  className="flex flex-wrap gap-2"
                  role="list"
                  aria-label={level.title}
                >
                  {level.items.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        className={cn(
                          'pressable rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                          activeItem === item.id
                            ? 'border-yellow bg-yellow-12 text-black'
                            : 'border-black-12 text-black-72 hover:border-black-18 hover:bg-black-2',
                        )}
                        onMouseEnter={() => {
                          setActiveLevel(levelIndex);
                          setActiveItem(item.id);
                        }}
                        onMouseLeave={() => setActiveItem(null)}
                        onFocus={() => {
                          setActiveLevel(levelIndex);
                          setActiveItem(item.id);
                        }}
                        onBlur={() => setActiveItem(null)}
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={hint ?? 'default'}
          className="mx-auto mt-6 min-h-[2.5rem] max-w-md text-center text-xs leading-relaxed text-black-58"
          initial={reduced ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: reduced ? 0.1 : 0.18 }}
          aria-live="polite"
        >
          {hint}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

function FunnelConnector({
  reduced,
  inView,
  delay,
}: {
  reduced: boolean;
  inView: boolean;
  delay: number;
}) {
  return (
    <div className="mx-auto flex h-8 w-px items-center justify-center sm:h-10" aria-hidden>
      <motion.span
        className="block h-full w-px origin-top bg-black-12"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: inView || reduced ? 1 : 0 }}
        transition={{ duration: reduced ? 0 : 0.28, delay: reduced ? 0 : delay }}
      />
    </div>
  );
}
