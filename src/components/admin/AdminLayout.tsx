import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, GraduationCap, Home, X } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { AdminHeader, type BreadcrumbItem } from './AdminHeader';
import { ADMIN_NAV_ITEMS, AdminSidebar } from './AdminSidebar';

interface AdminLayoutProps {
  breadcrumbs: BreadcrumbItem[];
  children: ReactNode;
}

export function AdminLayout({ breadcrumbs, children }: AdminLayoutProps) {
  const { pathname } = useLocation();
  const { toastMessage, clearToast } = useAdmin();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#FBF9FF] flex">
      <AdminSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-[#171426]/50 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation menu"
        >
          <div
            className="flex h-full w-72 max-w-[85vw] flex-col bg-[#171426] text-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex h-[70px] items-center justify-between border-b border-white/10 px-4">
              <Link
                to="/admin/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl prepamic-gradient-bg text-white">
                  <GraduationCap className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-[var(--font-display)] text-base font-extrabold tracking-tight text-white">
                  PREPAMIC
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-white/75 hover:bg-white/10 hover:text-white"
                aria-label="Close admin menu"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {ADMIN_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = item.matchPrefix.some((prefix) =>
                  pathname.startsWith(prefix)
                );
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#6418C8] text-white font-semibold'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-white/10 p-3 space-y-1">
              <Link
                to="/student/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[42px] items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white"
              >
                <GraduationCap className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Student Panel</span>
              </Link>
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-[42px] items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white"
              >
                <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Public Site</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          breadcrumbs={breadcrumbs}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>

        <footer className="border-t border-[#EEE5FB] bg-white px-4 py-4 text-xs text-[#625D70] sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1320px] flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <span>PREPAMIC Admin Panel · Frontend local storage mode</span>
            <span>Role-based authentication is deferred to Phase 5 (no real auth active).</span>
          </div>
        </footer>
      </div>

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-2xl border border-[#D4BEF6] bg-[#171426] px-4 py-3 text-sm font-medium text-white shadow-2xl"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#EC54C7]" aria-hidden="true" />
          <span className="flex-1">{toastMessage}</span>
          <button
            type="button"
            onClick={clearToast}
            className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
