import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { NAV_LINKS } from '../data/homepageData';

interface NavbarProps {
  activeSection: string;
  onNavigate: (href: string) => void;
  onOpenAuthPreview: (mode: 'login' | 'signup') => void;
}

export function Navbar({
  activeSection,
  onNavigate,
  onOpenAuthPreview,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    onNavigate(href);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b transition-all duration-200 ${
        scrolled
          ? 'border-[#EEE5FB] bg-white/95 backdrop-blur-md shadow-[0_6px_24px_rgba(48,16,100,0.06)]'
          : 'border-[#EEE5FB]/80 bg-white'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleLinkClick('#home')}
          className="cursor-pointer rounded-lg py-1 focus-visible:outline-[#6418C8]"
          aria-label="PREPAMIC Home"
        >
          <BrandLogo />
        </button>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.href.replace('#', '');
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(event) => {
                  event.preventDefault();
                  handleLinkClick(link.href);
                }}
                className={`group relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 ${
                  isActive
                    ? 'text-[#6418C8]'
                    : 'text-[#625D70] hover:text-[#171426]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-[2px] rounded-full bg-[#6418C8] origin-left transition-transform duration-200 ${
                    isActive
                      ? 'scale-x-100'
                      : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onOpenAuthPreview('login')}
            className="min-h-[40px] cursor-pointer rounded-xl px-4 py-2 text-sm font-semibold text-[#301064] whitespace-nowrap shrink-0 transition-colors duration-200 hover:bg-[#F4EAFF]"
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => onOpenAuthPreview('signup')}
            className="min-h-[40px] cursor-pointer rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_6px_18px_rgba(100,24,200,0.22)] transition-all duration-200 hover:bg-[#301064] hover:-translate-y-0.5"
          >
            Sign Up
          </button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[#EEE5FB] text-[#301064] transition-colors duration-200 hover:bg-[#F4EAFF] md:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation-panel"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      <div
        id="mobile-navigation-panel"
        className={`md:hidden overflow-hidden border-t border-[#EEE5FB] bg-white transition-all duration-200 ease-out ${
          mobileOpen ? 'max-h-[420px] opacity-100' : 'max-h-0 opacity-0 border-t-0 pointer-events-none'
        }`}
      >
        <nav
          aria-label="Mobile navigation"
          className="flex flex-col gap-1 px-4 py-4 sm:px-6"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.href.replace('#', '');
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={(event) => {
                  event.preventDefault();
                  handleLinkClick(link.href);
                }}
                className={`flex min-h-[44px] items-center rounded-xl px-4 text-[0.95rem] font-medium transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#F4EAFF] text-[#6418C8]'
                    : 'text-[#171426] hover:bg-[#FBF9FF] hover:text-[#6418C8]'
                }`}
              >
                {link.label}
              </a>
            );
          })}

          <div className="mt-3 grid grid-cols-2 gap-3 border-t border-[#EEE5FB] pt-4">
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuthPreview('login');
              }}
              className="min-h-[44px] cursor-pointer rounded-xl border border-[#EEE5FB] bg-white px-4 py-2.5 text-sm font-semibold text-[#301064] transition-colors hover:bg-[#F4EAFF]"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAuthPreview('signup');
              }}
              className="min-h-[44px] cursor-pointer rounded-xl bg-[#6418C8] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#301064]"
            >
              Sign Up
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
