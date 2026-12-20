import { useState, type ReactNode } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useStudent } from '../../context/StudentContext';
import { MobileNavigation } from './MobileNavigation';
import { StudentHeader } from './StudentHeader';
import { StudentSidebar } from './StudentSidebar';

interface StudentLayoutProps {
  pageTitle: string;
  children: ReactNode;
  hideMobileBottomNav?: boolean;
}

export function StudentLayout({
  pageTitle,
  children,
  hideMobileBottomNav = false,
}: StudentLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { toastMessage, clearToast, preferences } = useStudent();

  const canvasBg =
    preferences.appearance === 'lavender' ? 'bg-[#F4EAFF]/45' : 'bg-[#FBF9FF]';

  return (
    <div className={`min-h-screen w-full overflow-x-clip flex ${canvasBg}`}>
      <StudentSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <StudentHeader
          pageTitle={pageTitle}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main
          className={`mx-auto w-full max-w-[1280px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 ${
            hideMobileBottomNav ? 'pb-10' : 'pb-24 lg:pb-10'
          }`}
        >
          {children}
        </main>
      </div>

      {!hideMobileBottomNav && (
        <MobileNavigation
          drawerOpen={mobileMenuOpen}
          onCloseDrawer={() => setMobileMenuOpen(false)}
        />
      )}

      {hideMobileBottomNav && mobileMenuOpen && (
        <MobileNavigation
          drawerOpen={mobileMenuOpen}
          onCloseDrawer={() => setMobileMenuOpen(false)}
        />
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 right-4 left-4 z-50 mx-auto flex max-w-md items-center gap-3 rounded-2xl border border-[#D4BEF6] bg-[#171426] px-4 py-3 text-sm text-white shadow-[0_16px_40px_rgba(23,20,38,0.28)] sm:left-auto sm:right-6 lg:bottom-6"
        >
          <CheckCircle2
            className="h-4 w-4 shrink-0 text-[#EC54C7]"
            aria-hidden="true"
          />
          <p className="flex-1 leading-snug">{toastMessage}</p>
          <button
            type="button"
            onClick={clearToast}
            className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-white/70 hover:bg-white/10 hover:text-white"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
