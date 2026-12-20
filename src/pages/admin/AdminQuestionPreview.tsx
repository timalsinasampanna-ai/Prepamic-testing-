import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Copy, Edit3 } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { QuestionPreviewCard } from '../../components/admin/QuestionPreviewCard';
import { useAdmin } from '../../context/AdminContext';

export function AdminQuestionPreview() {
  const { questionId } = useParams<{ questionId: string }>();
  const navigate = useNavigate();
  const { categories, subjects, chapters, questions, duplicateQuestion, showToast } =
    useAdmin();

  const question = questions.find((q) => q.id === questionId);

  if (!question) {
    return (
      <AdminLayout
        breadcrumbs={[
          { label: 'Admin', to: '/admin/dashboard' },
          { label: 'Question Bank', to: '/admin/questions' },
          { label: 'Preview Not Found' },
        ]}
      >
        <div className="mx-auto max-w-lg rounded-2xl border border-[#EEE5FB] bg-white p-8 text-center">
          <h1 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
            Question Not Found
          </h1>
          <Link
            to="/admin/questions"
            className="mt-5 inline-flex min-h-[40px] items-center rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white"
          >
            Back to Question Bank
          </Link>
        </div>
      </AdminLayout>
    );
  }

  const categoryName =
    categories.find((c) => c.id === question.categoryId)?.name ??
    question.categoryId;
  const subjectName =
    subjects.find(
      (s) => s.categoryId === question.categoryId && s.id === question.subjectId
    )?.name ?? question.subjectId;
  const chapterName =
    chapters.find((ch) => ch.id === question.chapterId)?.name ??
    question.chapterId;

  const handleDuplicate = () => {
    const result = duplicateQuestion(question.id);
    if (!result.ok || !result.data) {
      showToast(result.message ?? 'Could not duplicate question.');
      return;
    }
    showToast(`Duplicated as "${result.data.id}" (Draft).`);
    navigate(`/admin/questions/${encodeURIComponent(result.data.id)}/edit`);
  };

  return (
    <AdminLayout
      breadcrumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Question Bank', to: '/admin/questions' },
        { label: question.id },
      ]}
    >
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
              Question Preview
            </h1>
            <p className="mt-1 text-sm text-[#625D70]">
              Read-only preview showing how this MCQ appears inside the quiz engine.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDuplicate}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#EEE5FB] bg-white px-4 text-xs font-semibold text-[#2877DF] hover:bg-[#E8F1FD]"
            >
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>Duplicate</span>
            </button>
            <Link
              to={`/admin/questions/${encodeURIComponent(question.id)}/edit`}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#6418C8] px-4 text-xs font-semibold text-white hover:bg-[#301064]"
            >
              <Edit3 className="h-4 w-4" aria-hidden="true" />
              <span>Edit Question</span>
            </Link>
          </div>
        </div>

        <QuestionPreviewCard
          question={question}
          categoryName={categoryName}
          subjectName={subjectName}
          chapterName={chapterName}
        />

        <Link
          to="/admin/questions"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6418C8] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Question Bank</span>
        </Link>
      </div>
    </AdminLayout>
  );
}
