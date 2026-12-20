import { Link } from 'react-router-dom';
import { Mail, MapPin } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import {
  CATEGORIES,
  FOOTER_QUICK_LINKS,
  type CategoryItem,
} from '../data/homepageData';

interface FooterProps {
  onNavigate: (href: string) => void;
  onSelectCategory: (category: CategoryItem) => void;
}

export function Footer({ onNavigate, onSelectCategory }: FooterProps) {
  return (
    <footer
      id="contact"
      className="border-t border-[#EEE5FB] bg-[#171426] text-white"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('#home')}
              className="cursor-pointer rounded-lg text-left focus-visible:outline-white"
              aria-label="PREPAMIC Home"
            >
              <BrandLogo inverted />
            </button>
            <p className="max-w-xs text-sm leading-relaxed text-white/75">
              Prepare Smart. Practice Better. Succeed Together.
            </p>
          </div>

          <div>
            <h3 className="font-[var(--font-display)] text-sm font-bold tracking-wide text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5">
              {FOOTER_QUICK_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={(event) => {
                      event.preventDefault();
                      onNavigate(link.href);
                    }}
                    className="inline-flex min-h-[28px] items-center text-sm text-white/75 transition-colors duration-150 hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-[var(--font-display)] text-sm font-bold tracking-wide text-white">
              Preparation
            </h3>
            <ul className="mt-4 space-y-2.5">
              {CATEGORIES.map((category) => (
                <li key={category.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCategory(category)}
                    className="inline-flex min-h-[28px] cursor-pointer items-center text-left text-sm text-white/75 transition-colors duration-150 hover:text-white"
                  >
                    {category.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-[var(--font-display)] text-sm font-bold tracking-wide text-white">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li>
                <a
                  href="mailto:support@prepamic.com"
                  className="inline-flex items-center gap-2.5 transition-colors duration-150 hover:text-white"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#EC54C7]" aria-hidden="true" />
                  <span>support@prepamic.com</span>
                </a>
              </li>
              <li className="inline-flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#EC54C7]" aria-hidden="true" />
                <span>Nepal</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-7 text-xs text-white/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 PREPAMIC. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <span>Made for students, built for progress.</span>
            <Link
              to="/admin/dashboard"
              className="text-white/75 underline-offset-4 hover:text-white hover:underline"
            >
              Admin Panel (Demo)
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
