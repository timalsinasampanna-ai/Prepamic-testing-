import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  ChevronRight,
  Menu,
  SlidersHorizontal,
  UserCog,
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

interface AdminHeaderProps {
  breadcrumbs: BreadcrumbItem[];
  onOpenMobileMenu: () => void;
}

export function AdminHeader({
  breadcrumbs,
  onOpenMobileMenu,
}: AdminHeaderProps) {
  const { adminProfile } = useAdmin();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-[70px] items-center justify-between gap-4 border-b border-[#EEE5FB] bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[#EEE5FB] bg-white text-[#171426] hover:bg-[#F4EAFF] lg:hidden"
          aria-label="Open admin menu"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-1.5 text-sm font-medium text-[#625D70]"
        >
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <span
                key={`${crumb.label}-${idx}`}
                className="flex min-w-0 items-center gap-1.5"
              >
                {idx > 0 && (
                  <ChevronRight
                    className="h-3.5 w-3.5 shrink-0 text-[#625D70]/60"
                    aria-hidden="true"
                  />
                )}
                {crumb.to && !isLast ? (
                  <Link
                    to={crumb.to}
                    className="truncate whitespace-nowrap hover:text-[#6418C8]"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span
                    className={`truncate whitespace-nowrap ${
                      isLast ? 'font-bold text-[#171426]' : ''
                    }`}
                  >
                    {crumb.label}
                  </span>
                )}
              </span>
            );
          })}
        </nav>
      </div>

      <div ref={containerRef} className="relative flex shrink-0 items-center gap-2.5">
        {/* Notifications Placeholder */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] text-[#625D70] transition-colors hover:bg-[#F4EAFF] hover:text-[#6418C8]"
            aria-label="Admin notifications"
            aria-expanded={notifOpen}
          >
            <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[#EEE5FB] bg-white p-4 shadow-xl">
              <p className="font-[var(--font-display)] text-sm font-bold text-[#171426]">
                Notifications
              </p>
              <p className="mt-2 text-xs leading-relaxed text-[#625D70]">
                No live server notifications. Changes you make here are saved
                locally in your browser until authentication and backend sync
                are added in Phase 5.
              </p>
            </div>
          )}
        </div>

        {/* Profile Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex min-h-[40px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#EEE5FB] bg-white pl-1.5 pr-3 py-1 transition-colors hover:bg-[#FBF9FF]"
            aria-expanded={profileOpen}
            aria-label="Admin profile menu"
          >
            {adminProfile.avatarImage ? (
              <img
                src={adminProfile.avatarImage}
                alt={adminProfile.fullName}
                referrerPolicy="no-referrer"
                className="h-7 w-7 rounded-lg object-cover"
              />
            ) : (
              <span
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-white"
                style={{ backgroundColor: adminProfile.avatarColor }}
              >
                {adminProfile.avatarInitials}
              </span>
            )}
            <span className="hidden max-w-[140px] truncate text-xs font-semibold text-[#171426] sm:block">
              {adminProfile.fullName}
            </span>
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#EEE5FB] bg-white p-2 shadow-xl">
              <div className="border-b border-[#EEE5FB] px-3 py-2.5">
                <p className="truncate text-xs font-bold text-[#171426]">
                  {adminProfile.fullName}
                </p>
                <p className="truncate text-[11px] text-[#625D70]">
                  {adminProfile.email}
                </p>
              </div>
              <div className="pt-1.5 space-y-0.5">
                <Link
                  to="/admin/profile"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#171426] hover:bg-[#F4EAFF] hover:text-[#6418C8]"
                >
                  <UserCog className="h-4 w-4" aria-hidden="true" />
                  <span>Admin Profile</span>
                </Link>
                <Link
                  to="/admin/quiz-settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#171426] hover:bg-[#F4EAFF] hover:text-[#6418C8]"
                >
                  <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                  <span>Quiz Settings</span>
                </Link>
                <Link
                  to="/student/dashboard"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#625D70] hover:bg-[#FBF9FF] hover:text-[#171426]"
                >
                  <span>Switch to Student Panel</span>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
