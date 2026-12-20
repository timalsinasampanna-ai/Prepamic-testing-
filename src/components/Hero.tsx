import { useState } from 'react';
import { ArrowRight, BookOpen, GraduationCap, TrendingUp } from 'lucide-react';
import { HERO_STATS, SITE_ASSETS } from '../data/homepageData';

interface HeroProps {
  onStartPracticing: () => void;
  onExploreCategories: () => void;
}

export function Hero({ onStartPracticing, onExploreCategories }: HeroProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="home"
      className="prepamic-hero-backdrop relative overflow-hidden border-b border-[#EEE5FB]"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <p className="mb-5 inline-flex items-center gap-2.5 text-sm font-semibold tracking-wide text-[#6418C8]">
              <span
                aria-hidden="true"
                className="h-[2px] w-7 rounded-full bg-gradient-to-r from-[#6418C8] to-[#EC54C7]"
              />
              Entrance Preparation Platform
            </p>

            <h1 className="font-[var(--font-display)] text-[clamp(2.35rem,4.6vw,3.9rem)] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#171426]">
              Prepare Smart.
              <br />
              Practice Better.
              <br />
              <span className="prepamic-gradient-text">Succeed Together.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#625D70] sm:text-lg">
              Your one-stop platform for Class 11/12, IOE &amp; CEE entrance
              preparation. Study, practice and excel with confidence.
            </p>

            <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={onStartPracticing}
                className="group inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#6418C8] px-7 py-3 text-[0.95rem] font-semibold text-white whitespace-nowrap shadow-[0_10px_28px_rgba(100,24,200,0.24)] transition-all duration-200 hover:bg-[#301064] hover:-translate-y-0.5"
              >
                <span>Start Practicing</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={onExploreCategories}
                className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-xl border border-[#EEE5FB] bg-white px-7 py-3 text-[0.95rem] font-semibold text-[#301064] whitespace-nowrap transition-all duration-200 hover:border-[#D4BEF6] hover:bg-[#F4EAFF]/60"
              >
                Explore Categories
              </button>
            </div>

            <div className="mt-11 border-t border-[#EEE5FB] pt-7">
              <div className="grid grid-cols-3 gap-4 sm:gap-8">
                {HERO_STATS.map((stat) => (
                  <div key={stat.label} className="min-w-0">
                    <div className="font-[var(--font-display)] text-xl font-extrabold tracking-tight text-[#171426] tabular-nums sm:text-2xl">
                      {stat.value}
                    </div>
                    <div className="mt-1 text-xs font-medium text-[#625D70] sm:text-sm">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-xs text-[#625D70]/80">
                Sample preview metrics displayed for Phase 1 design.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#EEE5FB] bg-[#FBF9FF] shadow-[0_24px_60px_rgba(48,16,100,0.09)]">
              {!imageError ? (
                <img
                  src={SITE_ASSETS.heroIllustration}
                  alt="Nepali student studying at a desk with textbooks, laptop, graduation cap, and academic growth chart for PREPAMIC entrance preparation"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="aspect-[4/3] w-full object-cover object-center transition-transform duration-500 ease-out hover:scale-[1.015]"
                />
              ) : (
                <div className="flex aspect-[4/3] w-full flex-col justify-between bg-gradient-to-br from-[#F4EAFF] via-[#FBF9FF] to-[#FCEAF8] p-8 sm:p-10">
                  <div className="flex items-center justify-between">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl prepamic-gradient-bg text-white">
                      <GraduationCap className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <span className="font-[var(--font-display)] text-sm font-bold tracking-tight text-[#301064]">
                      PREPAMIC
                    </span>
                  </div>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-white p-4 shadow-sm">
                        <BookOpen className="h-5 w-5 text-[#6418C8]" aria-hidden="true" />
                        <p className="mt-3 text-sm font-semibold text-[#171426]">
                          Class 11 &amp; 12
                        </p>
                        <p className="mt-0.5 text-xs text-[#625D70]">
                          Science foundations
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white p-4 shadow-sm">
                        <TrendingUp className="h-5 w-5 text-[#2877DF]" aria-hidden="true" />
                        <p className="mt-3 text-sm font-semibold text-[#171426]">
                          IOE &amp; CEE
                        </p>
                        <p className="mt-0.5 text-xs text-[#625D70]">
                          Entrance practice
                        </p>
                      </div>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white">
                      <div className="h-full w-3/4 rounded-full prepamic-gradient-bg" />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
