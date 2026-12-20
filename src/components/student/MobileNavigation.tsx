import { Link, useLocation } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  Home,
  LayoutDashboard,
  Target,
  X,
} from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { STUDENT_NAV_ITEMS } from './StudentSidebar';

interface MobileNavigationProps {
  drawerOpen: boolean;
  onCloseDrawer: () => void;
}

const BOTTOM_NAV_ITEMS = [
  {
    label: 'Dashboard',
    to: '/student/dashboard',
    icon: LayoutDashboard,
    prefix: '/student/dashboard',
  },
  {
    label: 'Categories',
    to: '/student/categories',
    icon: BookOpen,
    prefix: '/student/categories',
  },
  {
    label: 'Practice',
    to: '/student/practice',
    icon: Target,
    prefix: '/student/practice',
  },
  {
    label: 'Stats',
    to: '/student/performance',
    icon: BarChart3,
    prefix: '/student/performance',
  },
];

export function MobileNavigation({
  drawerOpen,
  onCloseDrawer,
}: MobileNavigationProps) {
  const { pathname } = useLocation();

  return (
    <>
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Student navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#171426]/45 backdrop-blur-xs"
            onClick={onCloseDrawer}
            aria-hidden="true"
          />

          <div className="relative z-10 flex h-full w-72 max-w-[82vw] flex-col border-r border-[#EEE5FB] bg-white shadow-2xl">
            <div className="flex h-[70px] items-center justify-between border-b border-[#EEE5FB] px-4">
              <Link to="/" onClick={onCloseDrawer}>
                <BrandLogo />
              </Link>
              <button
                type="button"
                onClick={onCloseDrawer}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-[#625D70] hover:bg-[#F4EAFF] hover:text-[#301064]"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {STUDENT_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = item.matchPrefix.some((prefix) =>
                  pathname.startsWith(prefix)
                );

                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={onCloseDrawer}
                    className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#F4EAFF] text-[#6418C8] font-semibold'
                        : 'text-[#625D70] hover:bg-[#FBF9FF] hover:text-[#171426]'
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-[#EEE5FB] p-3">
              <Link
                to="/"
                onClick={onCloseDrawer}
                className="flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 text-sm font-medium text-[#625D70] hover:bg-[#FBF9FF] hover:text-[#171426]"
              >
                <Home className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Back to Homepage</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="Mobile bottom navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex h-[60px] items-center justify-around border-t border-[#EEE5FB] bg-white/95 backdrop-blur-md px-2 lg:hidden"
      >
        {BOTTOM_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname.startsWith(item.prefix);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex min-h-[44px] min-w-[64px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-[11px] font-medium transition-colors ${
                isActive ? 'text-[#6418C8] font-semibold' : 'text-[#625D70]'
              }`}
            >
              <Icon className="h-[19px] w-[19px]" aria-hidden="true" />
              <span className="whitespace-nowrap">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
