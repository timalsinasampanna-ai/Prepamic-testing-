import { Link, useLocation } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Home,
  LayoutDashboard,
  Settings,
  ShieldCheck,
  Target,
  User,
} from 'lucide-react';
import { BrandLogo } from '../BrandLogo';

export interface SidebarItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
  matchPrefix: string[];
}

export const STUDENT_NAV_ITEMS: SidebarItem[] = [
  {
    label: 'Dashboard',
    to: '/student/dashboard',
    icon: LayoutDashboard,
    matchPrefix: ['/student/dashboard'],
  },
  {
    label: 'Categories',
    to: '/student/categories',
    icon: BookOpen,
    matchPrefix: ['/student/categories', '/student/quiz'],
  },
  {
    label: 'My Practice',
    to: '/student/practice',
    icon: Target,
    matchPrefix: ['/student/practice'],
  },
  {
    label: 'Quiz History',
    to: '/student/history',
    icon: Clock,
    matchPrefix: ['/student/history'],
  },
  {
    label: 'Performance',
    to: '/student/performance',
    icon: BarChart3,
    matchPrefix: ['/student/performance'],
  },
  {
    label: 'Profile',
    to: '/student/profile',
    icon: User,
    matchPrefix: ['/student/profile'],
  },
  {
    label: 'Settings',
    to: '/student/settings',
    icon: Settings,
    matchPrefix: ['/student/settings'],
  },
];

interface StudentSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function StudentSidebar({
  collapsed,
  onToggleCollapse,
}: StudentSidebarProps) {
  const { pathname } = useLocation();

  return (
    <aside
      className={`hidden lg:flex lg:flex-col lg:shrink-0 border-r border-[#EEE5FB] bg-white transition-[width] duration-200 ease-out sticky top-0 h-screen ${
        collapsed ? 'lg:w-[80px]' : 'lg:w-[252px]'
      }`}
    >
      <div className="flex h-[70px] items-center justify-between border-b border-[#EEE5FB] px-4">
        <Link
          to="/"
          className={`flex items-center overflow-hidden rounded-lg py-1 ${
            collapsed ? 'justify-center w-full' : ''
          }`}
          aria-label="PREPAMIC Home"
        >
          {collapsed ? (
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl prepamic-gradient-bg text-white font-display font-extrabold text-sm">
              P
            </span>
          ) : (
            <BrandLogo />
          )}
        </Link>
      </div>

      <nav
        aria-label="Student sidebar navigation"
        className="flex-1 overflow-y-auto px-3 py-5 space-y-1"
      >
        {STUDENT_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.matchPrefix.some((prefix) =>
            pathname.startsWith(prefix)
          );

          return (
            <Link
              key={item.to}
              to={item.to}
              title={collapsed ? item.label : undefined}
              className={`group flex min-h-[42px] items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-[#F4EAFF] text-[#6418C8] font-semibold'
                  : 'text-[#625D70] hover:bg-[#FBF9FF] hover:text-[#171426]'
              } ${collapsed ? 'justify-center px-0' : ''}`}
            >
              <Icon
                className={`h-[19px] w-[19px] shrink-0 transition-colors ${
                  isActive
                    ? 'text-[#6418C8]'
                    : 'text-[#625D70] group-hover:text-[#6418C8]'
                }`}
                aria-hidden="true"
              />
              {!collapsed && (
                <span className="whitespace-nowrap truncate">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[#EEE5FB] p-3 space-y-1">
        <Link
          to="/admin/dashboard"
          title={collapsed ? 'Admin Panel (Demo)' : undefined}
          className={`flex min-h-[40px] items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[#625D70] transition-colors hover:bg-[#F4EAFF]/60 hover:text-[#6418C8] ${
            collapsed ? 'justify-center px-0' : ''
          }`}
        >
          <ShieldCheck className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {!collapsed && (
            <span className="whitespace-nowrap truncate">Admin Panel</span>
          )}
        </Link>

        <Link
          to="/"
          title={collapsed ? 'Public Homepage' : undefined}
          className={`flex min-h-[40px] items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-[#625D70] transition-colors hover:bg-[#FBF9FF] hover:text-[#171426] ${
            collapsed ? 'justify-center px-0' : ''
          }`}
        >
          <Home className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {!collapsed && (
            <span className="whitespace-nowrap truncate">Back to Home</span>
          )}
        </Link>

        <button
          type="button"
          onClick={onToggleCollapse}
          className={`flex min-h-[38px] w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-[#625D70] transition-colors hover:bg-[#F4EAFF]/60 hover:text-[#301064] ${
            collapsed ? 'justify-center px-0' : ''
          }`}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">Collapse Menu</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
