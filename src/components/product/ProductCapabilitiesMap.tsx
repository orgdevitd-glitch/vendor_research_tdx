import { cn } from '@/lib/utils';

const CAPABILITIES = [
  { id: 'company', label: 'Компания', hint: 'Юрлицо, структура, публичный профиль' },
  { id: 'brands', label: 'Бренды', hint: 'Портфель и позиционирование' },
  { id: 'categories', label: 'Категории', hint: 'Ассортимент и сегменты' },
  { id: 'geo', label: 'География', hint: 'Регионы присутствия' },
  { id: 'channels', label: 'Каналы продаж', hint: 'Розница, опт, e-commerce' },
  { id: 'competitors', label: 'Конкуренты', hint: 'Сравнение с известными игроками' },
  { id: 'price', label: 'Ценовой сегмент', hint: 'Premium, mid, value' },
  { id: 'reputation', label: 'Репутационные сигналы', hint: 'Отзывы, упоминания, инциденты' },
  { id: 'gaps', label: 'Недостающая информация', hint: 'Пробелы и вопросы для проверки' },
];

export function ProductCapabilitiesMap({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'grid gap-px border border-black-8 bg-black-8 sm:grid-cols-2 lg:grid-cols-4',
        className,
      )}
    >
      {CAPABILITIES.map((item, index) => (
        <div
          key={item.id}
          className={cn(
            'group bg-white p-5 transition-transform duration-[var(--motion-base)] ease-[var(--ease-product)] hover:-translate-y-0.5',
            index === 0 && 'sm:col-span-2 sm:row-span-2 sm:p-8',
            index === 4 && 'lg:col-span-2',
          )}
        >
          <span className="mb-3 inline-block h-1 w-4 bg-transparent transition-colors group-hover:bg-yellow" />
          <h3 className="text-sm font-semibold text-black">{item.label}</h3>
          <p className="mt-2 text-xs leading-relaxed text-black-58 opacity-0 transition-opacity duration-[var(--motion-base)] group-hover:opacity-100 group-focus-within:opacity-100">
            {item.hint}
          </p>
        </div>
      ))}
    </div>
  );
}
