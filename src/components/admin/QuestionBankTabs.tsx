import { Link, useLocation } from 'react-router-dom';
import { FileSpreadsheet, List, Plus } from 'lucide-react';

const QUESTION_BANK_TABS = [
  {
    label: 'All Questions',
    to: '/admin/questions',
    icon: List,
    match: (pathname: string) =>
      pathname === '/admin/questions' ||
      (pathname.startsWith('/admin/questions/') &&
        !pathname.startsWith('/admin/questions/new') &&
        !pathname.startsWith('/admin/questions/import')),
  },
  {
    label: 'Add Question',
    to: '/admin/questions/new',
    icon: Plus,
    match: (pathname: string) => pathname.startsWith('/admin/questions/new'),
  },
  {
    label: 'Import CSV',
    to: '/admin/questions/import',
    icon: FileSpreadsheet,
    match: (pathname: string) => pathname.startsWith('/admin/questions/import'),
  },
] as const;

export function QuestionBankTabs() {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Question Bank sections"
      className="flex flex-wrap items-center gap-1 border-b border-[#EEE5FB]"
    >
      {QUESTION_BANK_TABS.map((tab) => {
        const Icon = tab.icon;
        const active = tab.match(pathname);
        return (
          <Link
            key={tab.to}
            to={tab.to}
            className={`inline-flex min-h-[42px] items-center gap-2 border-b-2 px-4 text-xs font-semibold whitespace-nowrap transition-colors ${
              active
                ? 'border-[#6418C8] text-[#6418C8]'
                : 'border-transparent text-[#625D70] hover:border-[#D4BEF6] hover:text-[#171426]'
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
