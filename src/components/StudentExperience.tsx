import { BookMarked, Compass, TrendingUp } from 'lucide-react';
import { EXPERIENCE_CARDS, type ExperienceCardItem } from '../data/homepageData';

function ExperienceIcon({ icon }: { icon: ExperienceCardItem['icon'] }) {
  switch (icon) {
    case 'book-marked':
      return <BookMarked className="h-5 w-5 text-[#6418C8]" aria-hidden="true" />;
    case 'compass':
      return <Compass className="h-5 w-5 text-[#2877DF]" aria-hidden="true" />;
    case 'trending-up':
      return <TrendingUp className="h-5 w-5 text-[#C22B9D]" aria-hidden="true" />;
  }
}

const avatarBgMap: Record<ExperienceCardItem['icon'], string> = {
  'book-marked': 'bg-[#F4EAFF]',
  compass: 'bg-[#EAF3FE]',
  'trending-up': 'bg-[#FDECF9]',
};

export function StudentExperience() {
  return (
    <section
      id="experience"
      className="border-t border-[#EEE5FB] bg-[#FBF9FF] py-18 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-[var(--font-display)] text-[clamp(1.85rem,3vw,2.5rem)] font-bold leading-tight tracking-[-0.025em] text-[#171426]">
            Made for Your Goals
          </h2>
          <p className="mt-3.5 text-base leading-relaxed text-[#625D70] sm:text-lg">
            Build confidence one question at a time.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {EXPERIENCE_CARDS.map((card) => (
            <article
              key={card.id}
              className="flex h-full flex-col rounded-2xl border border-[#EEE5FB] bg-white p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#D4BEF6] hover:shadow-[0_14px_34px_rgba(48,16,100,0.06)]"
            >
              <div className="flex items-center gap-3.5">
                <span
                  className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${avatarBgMap[card.icon]}`}
                >
                  <ExperienceIcon icon={card.icon} />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#6418C8]">
                    {card.sampleLabel}
                  </p>
                  <p className="truncate text-xs text-[#625D70]">
                    {card.track}
                  </p>
                </div>
              </div>

              <h3 className="mt-6 font-[var(--font-display)] text-lg font-bold tracking-tight text-[#171426]">
                {card.title}
              </h3>

              <p className="mt-2.5 text-[0.95rem] leading-relaxed text-[#625D70]">
                {card.description}
              </p>
            </article>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-[#625D70]/85">
          Illustrative sample experience cards representing intended learning
          benefits for Phase 1.
        </p>
      </div>
    </section>
  );
}
