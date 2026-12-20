import { Link, useLocation } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FolderKanban,
  GraduationCap,
  HelpCircle,
  Home,
  LayoutDashboard,
  Layers,
  SlidersHorizontal,
  UserCog,
  Users,
} from 'lucide-react';

export interface AdminNavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
  matchPrefix: string[];
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  {
    label: 'Dashboard',
    to: '/admin/dashboard',
    icon: LayoutDashboard,
    matchPrefix: ['/admin/dashboard'],
  },
  {
    label: 'Categories',
    to: '/admin/categories',
    icon: FolderKanban,
    matchPrefix: ['/admin/categories'],
  },
  {
    label: 'Subjects',
    to: '/admin/subjects',
    icon: BookOpen,
    matchPrefix: ['/admin/subjects'],
  },
  {
    label: 'Chapters',
    to: '/admin/chapters',
    icon: Layers,
    matchPrefix: ['/admin/chapters'],
  },
  {
    label: 'Question Bank',
    to: '/admin/questions',
    icon: HelpCircle,
    matchPrefix: ['/admin/questions'],
  },
  {
    label: 'Quiz Settings',
    to: '/admin/quiz-settings',
    icon: SlidersHorizontal,
    matchPrefix: ['/admin/quiz-settings'],
  },
  {
    label: 'Students',
    to: '/admin/students',
    icon: Users,
    matchPrefix: ['/admin/students'],
  },
  {
    label: 'Quiz Attempts',
    to: '/admin/attempts',
    icon: ClipboardList,
    matchPrefix: ['/admin/attempts'],
  },
  {
    label: 'Analytics',
    to: '/admin/analytics',
    icon: BarChart3,
    matchPrefix: ['/admin/analytics'],
  },
  {
    label: 'Admin Profile',
    to: '/admin/profile',
    icon: UserCog,
    matchPrefix: ['/admin/profile'],
  },
];

interface AdminSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function AdminSidebar({
  collapsed,
  onToggleCollapse,
}: AdminSidebarProps) {
  const { pathname } = useLocation();

  return (
    <aside
      className={`hidden lg:flex lg:flex-col lg:shrink-0 border-r border-[#2B1254]/15 bg-[#171426] text-white transition-[width] duration-200 ease-out sticky top-0 h-screen ${
        collapsed ? 'lg:w-[76px]' : 'lg:w-[256px]'
      }`}
    >
      {/* Brand Header */}
      <div className="flex h-[70px] items-center border-b border-white/10 px-4">
        <Link
          to="/admin/dashboard"
          className={`flex items-center gap-2.5 overflow-hidden rounded-lg py-1 ${
            collapsed ? 'w-full justify-center' : ''
          }`}
          aria-label="PREPAMIC Admin Dashboard"
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl prepamic-gradient-bg text-white shadow-sm">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </span>
          {!collapsed && (
            <span className="font-[var(--font-display)] text-base font-extrabold tracking-tight text-white whitespace-nowrap">
              PREPAMIC
            </span>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Admin sidebar navigation"
        className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
      >
        {ADMIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.matchPrefix.some((prefix) =>
            pathname.startsWith(prefix)
          );

          return (
            <div key={item.to} className="space-y-1">
              <Link
                to={item.to}
                title={collapsed ? item.label : undefined}
                className={`group flex min-h-[40px] items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#6418C8] text-white font-semibold'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                } ${collapsed ? 'justify-center px-0' : ''}`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 ${
                    isActive ? 'text-white' : 'text-white/70 group-hover:text-white'
                  }`}
                  aria-hidden="true"
                />
                {!collapsed && (
                  <span className="truncate whitespace-nowrap">{item.label}</span>
                )}
              </Link>
              {!collapsed && item.to === '/admin/questions' && isActive && (
                <div className="ml-8 space-y-0.5 pb-1">
                  <Link
                    to="/admin/questions"
                    className={`block rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                      pathname === '/admin/questions'
                        ? 'font-semibold text-white bg-white/10'
                        : 'text-white/65 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    All Questions
                  </Link>
                  <Link
                    to="/admin/questions/new"
                    className={`block rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                      pathname.startsWith('/admin/questions/new')
                        ? 'font-semibold text-white bg-white/10'
                        : 'text-white/65 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    Add Question
                  </Link>
                  <Link
                    to="/admin/questions/import"
                    className={`block rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                      pathname.startsWith('/admin/questions/import')
                        ? 'font-semibold text-white bg-white/10'
                        : 'text-white/65 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    Import CSV
                  </Link>
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Footer Links */}
      <div className="border-t border-white/10 p-3 space-y-1">
        <Link
          to="/student/dashboard"
          title={collapsed ? 'Student Panel' : undefined}
          className={`flex min-h-[38px] items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white ${
            collapsed ? 'justify-center px-0' : ''
          }`}
        >
          <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!collapsed && (
            <span className="truncate whitespace-nowrap">Student Panel</span>
          )}
        </Link>

        <Link
          to="/"
          title={collapsed ? 'Public Homepage' : undefined}
          className={`flex min-h-[38px] items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white ${
            collapsed ? 'justify-center px-0' : ''
          }`}
        >
          <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!collapsed && (
            <span className="truncate whitespace-nowrap">Public Site</span>
          )}
        </Link>

        <button
          type="button"
          onClick={onToggleCollapse}
          className={`flex min-h-[38px] w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-white/70 transition-colors hover:bg-white/10 hover:text-white ${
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
