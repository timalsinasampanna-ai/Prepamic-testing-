import { useState } from 'react';
import { BarChart3, Check, CheckCircle2, Laptop } from 'lucide-react';
import { SITE_ASSETS, WHY_PREPAMIC_FEATURES } from '../data/homepageData';

export function WhyPrepamic() {
  const [imageError, setImageError] = useState(false);

  return (
    <section
      id="about"
      className="border-y border-[#EEE5FB] bg-[#FBF9FF] py-18 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-[#EEE5FB] bg-[#F4EAFF] shadow-[0_22px_50px_rgba(48,16,100,0.08)]">
              {!imageError ? (
                <img
                  src={SITE_ASSETS.whyIllustration}
                  alt="Isometric laptop learning dashboard showing progress bars, quiz completion checks, science notebook, and PREPAMIC study accessories"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="aspect-[4/3] w-full object-cover object-center transition-transform duration-500 ease-out hover:scale-[1.015]"
                />
              ) : (
                <div className="flex aspect-[4/3] w-full flex-col justify-between bg-gradient-to-br from-[#F4EAFF] via-white to-[#FCEAF8] p-8 sm:p-10">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#6418C8] text-white">
                      <Laptop className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="font-[var(--font-display)] text-sm font-bold text-[#301064]">
                      PREPAMIC Workspace
                    </span>
                  </div>
                  <div className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#171426]">
                        Study Progress
                      </span>
                      <BarChart3 className="h-4 w-4 text-[#6418C8]" aria-hidden="true" />
                    </div>
                    <div className="space-y-3">
                      {['Physics Chapters', 'Chemistry Sets', 'Biology Review'].map(
                        (item, idx) => (
                          <div key={item} className="space-y-1">
                            <div className="flex items-center justify-between text-xs text-[#625D70]">
                              <span className="inline-flex items-center gap-1.5">
                                <CheckCircle2
                                  className="h-3.5 w-3.5 text-[#6418C8]"
                                  aria-hidden="true"
                                />
                                {item}
                              </span>
                              <span className="tabular-nums font-medium text-[#301064]">
                                {[82, 68, 74][idx]}%
                              </span>
                            </div>
                            <div className="h-2 w-full overflow-hidden rounded-full bg-[#F4EAFF]">
                              <div
                                className="h-full rounded-full prepamic-gradient-bg"
                                style={{ width: `${[82, 68, 74][idx]}%` }}
                              />
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-6">
            <p className="mb-4 inline-flex items-center gap-2.5 text-sm font-semibold tracking-wide text-[#6418C8]">
              <span
                aria-hidden="true"
                className="h-[2px] w-7 rounded-full bg-gradient-to-r from-[#6418C8] to-[#EC54C7]"
              />
              Why Choose PREPAMIC?
            </p>

            <h2 className="font-[var(--font-display)] text-[clamp(1.9rem,3.3vw,2.75rem)] font-extrabold leading-[1.12] tracking-[-0.025em] text-[#171426]">
              Your Success.
              <br />
              <span className="text-[#6418C8]">Our Mission.</span>
            </h2>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#625D70]">
              We provide a focused learning experience with chapter-wise MCQs,
              smart quizzes, and helpful performance insights to support your
              entrance exam preparation.
            </p>

            <ul className="mt-8 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              {WHY_PREPAMIC_FEATURES.map((feature) => (
                <li
                  key={feature}
                  className="flex items-center gap-3 text-[0.95rem] font-medium text-[#171426]"
                >
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F4EAFF] text-[#6418C8]">
                    <Check className="h-3.5 w-3.5 stroke-[2.6]" aria-hidden="true" />
                  </span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
