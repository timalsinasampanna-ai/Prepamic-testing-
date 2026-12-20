import { ArrowRight } from 'lucide-react';

interface CTASectionProps {
  onGetStarted: () => void;
}

export function CTASection({ onGetStarted }: CTASectionProps) {
  return (
    <section className="bg-white py-16 sm:py-22">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="prepamic-cta-backdrop relative overflow-hidden rounded-3xl px-6 py-14 text-center shadow-[0_24px_56px_rgba(48,16,100,0.18)] sm:px-12 sm:py-18">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-white/10 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#301064]/35 blur-2xl"
          />

          <div className="relative mx-auto max-w-2xl">
            <h2 className="font-[var(--font-display)] text-[clamp(1.9rem,3.6vw,2.85rem)] font-extrabold leading-[1.12] tracking-[-0.025em] text-white">
              Start Your Preparation Today!
            </h2>
            <p className="mt-4 text-base leading-relaxed text-white/90 sm:text-lg">
              Practice consistently. Improve confidently. Reach your goals.
            </p>

            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={onGetStarted}
                className="group inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-8 py-3 text-[0.95rem] font-bold text-[#301064] whitespace-nowrap shadow-[0_10px_24px_rgba(23,20,38,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F4EAFF]"
              >
                <span>Get Started Free</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
