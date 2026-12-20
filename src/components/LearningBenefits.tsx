import { Layers, Target, Zap } from 'lucide-react';
import { LEARNING_BENEFITS, type BenefitItem } from '../data/homepageData';

function BenefitIcon({ icon }: { icon: BenefitItem['icon'] }) {
  switch (icon) {
    case 'target':
      return <Target className="h-6 w-6 text-[#6418C8]" aria-hidden="true" />;
    case 'zap':
      return <Zap className="h-6 w-6 text-[#C22B9D]" aria-hidden="true" />;
    case 'layers':
      return <Layers className="h-6 w-6 text-[#2877DF]" aria-hidden="true" />;
  }
}

const iconSurfaceMap: Record<BenefitItem['icon'], string> = {
  target: 'bg-[#F4EAFF]',
  zap: 'bg-[#FDECF9]',
  layers: 'bg-[#EAF3FE]',
};

export function LearningBenefits() {
  return (
    <section id="features" className="bg-white py-18 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-[var(--font-display)] text-[clamp(1.85rem,3vw,2.5rem)] font-bold leading-tight tracking-[-0.025em] text-[#171426]">
            Everything You Need to Prepare Better
          </h2>
          <p className="mt-3.5 text-base leading-relaxed text-[#625D70] sm:text-lg">
            Purpose-built study essentials designed to keep every revision session
            focused and productive.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {LEARNING_BENEFITS.map((benefit) => (
            <article
              key={benefit.id}
              className="group flex h-full flex-col rounded-2xl border border-[#EEE5FB] bg-[#FBF9FF] p-7 transition-all duration-200 hover:-translate-y-1 hover:border-[#D4BEF6] hover:bg-white hover:shadow-[0_14px_34px_rgba(48,16,100,0.06)]"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${iconSurfaceMap[benefit.icon]}`}
                >
                  <BenefitIcon icon={benefit.icon} />
                </span>
                <span className="font-[var(--font-display)] text-sm font-semibold text-[#625D70]/60 tabular-nums">
                  {benefit.number}
                </span>
              </div>

              <h3 className="mt-6 font-[var(--font-display)] text-xl font-bold tracking-tight text-[#171426]">
                {benefit.title}
              </h3>

              <p className="mt-2.5 text-[0.95rem] leading-relaxed text-[#625D70]">
                {benefit.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
