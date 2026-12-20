import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
} from 'lucide-react';
import { useStudent } from '../../context/StudentContext';
import { getCategoryById } from '../../data/categories';
import { BrandLogo } from '../BrandLogo';

interface StudentHeaderProps {
  pageTitle: string;
  onOpenMobileMenu: () => void;
}

export function StudentHeader({
  pageTitle,
  onOpenMobileMenu,
}: StudentHeaderProps) {
  const { profile, showToast } = useStudent();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const notifRef = useRef<HTMLDivElement | null>(null);

  const selectedCategory = getCategoryById(profile.categoryId);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
      if (
        notifRef.current &&
        !notifRef.current.contains(event.target as Node)
      ) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = searchQuery.trim().toLowerCase();
    if (!trimmed) {
      navigate('/student/categories');
      return;
    }

    if (trimmed.includes('11')) {
      navigate('/student/categories/class-11/subjects');
    } else if (trimmed.includes('12')) {
      navigate('/student/categories/class-12/subjects');
    } else if (trimmed.includes('ioe')) {
      navigate('/student/categories/ioe-entrance/subjects');
    } else if (trimmed.includes('cee') || trimmed.includes('bio')) {
      navigate('/student/categories/cee-entrance/subjects');
    } else if (trimmed.includes('hist')) {
      navigate('/student/history');
    } else if (trimmed.includes('perf')) {
      navigate('/student/performance');
    } else if (trimmed.includes('quiz')) {
      navigate('/student/quiz/setup');
    } else {
      navigate(
        `/student/categories/class-11/subjects/physics/chapters?q=${encodeURIComponent(searchQuery.trim())}`
      );
    }
    setSearchQuery('');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#EEE5FB] bg-white/95 backdrop-blur-md">
      <div className="flex h-[70px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#EEE5FB] text-[#301064] transition-colors hover:bg-[#F4EAFF] lg:hidden"
            aria-label="Open student menu"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <Link to="/" className="lg:hidden">
            <BrandLogo />
          </Link>

          <div className="hidden lg:block min-w-0">
            <h1 className="font-[var(--font-display)] truncate text-lg font-bold tracking-tight text-[#171426]">
              {pageTitle}
            </h1>
          </div>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="hidden md:flex relative w-full max-w-xs items-center"
        >
          <Search
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#625D70]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Jump to course, subject, or chapter..."
            className="h-10 w-full rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] pl-10 pr-4 text-sm text-[#171426] placeholder:text-[#625D70]/75 transition-colors focus:border-[#6418C8] focus:bg-white focus:outline-none"
            aria-label="Quick navigation search"
          />
        </form>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileMenuOpen(false);
              }}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#EEE5FB] text-[#625D70] transition-colors hover:bg-[#F4EAFF] hover:text-[#6418C8]"
              aria-label="Notifications placeholder"
              aria-expanded={notifOpen}
            >
              <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[#EEE5FB] bg-white p-4 shadow-[0_16px_40px_rgba(48,16,100,0.12)]">
                <div className="flex items-center justify-between border-b border-[#EEE5FB] pb-2.5">
                  <p className="font-[var(--font-display)] text-sm font-bold text-[#171426]">
                    Notifications
                  </p>
                  <span className="text-xs text-[#625D70]">Preview</span>
                </div>
                <div className="py-3 space-y-3 text-sm">
                  <div>
                    <p className="font-medium text-[#171426]">
                      Sample Study Reminder
                    </p>
                    <p className="mt-0.5 text-xs text-[#625D70]">
                      Continue Kinematics &amp; Projectile Motion when you are
                      ready.
                    </p>
                  </div>
                  <div className="border-t border-[#EEE5FB] pt-2.5">
                    <p className="font-medium text-[#171426]">
                      Real alerts coming later
                    </p>
                    <p className="mt-0.5 text-xs text-[#625D70]">
                      Notification sync will be connected in a future backend
                      phase.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              className="flex h-10 cursor-pointer items-center gap-2.5 rounded-xl border border-[#EEE5FB] bg-white pl-1.5 pr-2.5 transition-colors hover:border-[#D4BEF6] hover:bg-[#FBF9FF]"
              aria-expanded={profileMenuOpen}
              aria-label="Open student profile menu"
            >
              <span
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-white"
                style={{ backgroundColor: profile.avatarColor }}
              >
                {profile.avatarInitials}
              </span>
              <span className="hidden sm:inline text-sm font-semibold text-[#171426] whitespace-nowrap">
                {profile.fullName}
              </span>
              <ChevronDown
                className="hidden sm:inline h-4 w-4 text-[#625D70]"
                aria-hidden="true"
              />
            </button>

            {profileMenuOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-[#EEE5FB] bg-white p-2 shadow-[0_16px_40px_rgba(48,16,100,0.12)]">
                <div className="border-b border-[#EEE5FB] px-3 py-2.5">
                  <p className="truncate text-sm font-bold text-[#171426]">
                    {profile.fullName}
                  </p>
                  <p className="truncate text-xs text-[#625D70]">
                    {selectedCategory?.name ?? 'Student Track'} · Sample Profile
                  </p>
                </div>

                <div className="py-1.5 space-y-0.5">
                  <Link
                    to="/student/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#171426] transition-colors hover:bg-[#F4EAFF] hover:text-[#6418C8]"
                  >
                    <User className="h-4 w-4" aria-hidden="true" />
                    <span>Profile</span>
                  </Link>
                  <Link
                    to="/student/settings"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#171426] transition-colors hover:bg-[#F4EAFF] hover:text-[#6418C8]"
                  >
                    <Settings className="h-4 w-4" aria-hidden="true" />
                    <span>Settings</span>
                  </Link>
                </div>

                <div className="border-t border-[#EEE5FB] pt-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      showToast(
                        'Logout is a frontend placeholder in Phase 2. Returning to homepage.'
                      );
                      navigate('/');
                    }}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#625D70] transition-colors hover:bg-[#FDECF9] hover:text-[#B42390]"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    <span>Exit to Homepage</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
