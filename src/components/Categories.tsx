import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Landmark,
} from 'lucide-react';
import {
  CATEGORIES,
  type CategoryItem,
  type CategoryTheme,
} from '../data/homepageData';

interface CategoriesProps {
  onSelectCategory: (category: CategoryItem) => void;
}

const themeClasses: Record<
  CategoryTheme,
  {
    iconBg: string;
    iconText: string;
    hoverBorder: string;
    actionText: string;
  }
> = {
  purple: {
    iconBg: 'bg-[#F4EAFF]',
    iconText: 'text-[#6418C8]',
    hoverBorder: 'hover:border-[#D3B7F6]',
    actionText: 'text-[#6418C8]',
  },
  pink: {
    iconBg: 'bg-[#FDECF9]',
    iconText: 'text-[#C22B9D]',
    hoverBorder: 'hover:border-[#F5B9E7]',
    actionText: 'text-[#B42390]',
  },
  blue: {
    iconBg: 'bg-[#EAF3FE]',
    iconText: 'text-[#2877DF]',
    hoverBorder: 'hover:border-[#B9D6FA]',
    actionText: 'text-[#1F64BE]',
  },
  lavender: {
    iconBg: 'bg-[#F4EAFF]',
    iconText: 'text-[#301064]',
    hoverBorder: 'hover:border-[#CBB0F2]',
    actionText: 'text-[#301064]',
  },
};

function CategoryIcon({
  icon,
  className,
}: {
  icon: CategoryItem['icon'];
  className: string;
}) {
  switch (icon) {
    case 'graduation-cap':
      return <GraduationCap className={className} aria-hidden="true" />;
    case 'book-open':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'university':
      return <Landmark className={className} aria-hidden="true" />;
    case 'check-circle':
      return <CheckCircle2 className={className} aria-hidden="true" />;
  }
}

export function Categories({ onSelectCategory }: CategoriesProps) {
  return (
    <section id="categories" className="bg-white py-18 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-[var(--font-display)] text-[clamp(1.85rem,3vw,2.5rem)] font-bold leading-tight tracking-[-0.025em] text-[#171426]">
            Choose Your Preparation
          </h2>
          <p className="mt-3.5 text-base leading-relaxed text-[#625D70] sm:text-lg">
            Find your course and start your journey today.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((category) => {
            const style = themeClasses[category.theme];
            return (
              <article
                key={category.id}
                className={`group flex h-full flex-col rounded-2xl border border-[#EEE5FB] bg-white p-6 transition-all duration-200 ${style.hoverBorder} hover:-translate-y-1 hover:shadow-[0_14px_34px_rgba(48,16,100,0.07)]`}
              >
                <div
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${style.iconBg} ${style.iconText}`}
                >
                  <CategoryIcon icon={category.icon} className="h-6 w-6" />
                </div>

                <h3 className="mt-5 font-[var(--font-display)] text-xl font-bold tracking-tight text-[#171426]">
                  {category.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-[#625D70]">
                  {category.description}
                </p>

                <p className="mt-4 text-xs font-medium text-[#625D70]/85">
                  {category.meta}
                </p>

                <div className="mt-auto pt-6">
                  <button
                    type="button"
                    onClick={() => onSelectCategory(category)}
                    className={`inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-sm font-semibold whitespace-nowrap transition-colors duration-200 ${style.actionText} hover:opacity-80`}
                  >
                    <span>Explore {category.title}</span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
