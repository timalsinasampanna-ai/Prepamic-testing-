interface QuestionPaletteProps {
  totalQuestions: number;
  currentIndex: number;
  answers: Record<string, string>;
  markedIds: string[];
  questionIds: string[];
  onJump: (index: number) => void;
}

export function QuestionPalette({
  totalQuestions,
  currentIndex,
  answers,
  markedIds,
  questionIds,
  onJump,
}: QuestionPaletteProps) {
  const answeredCount = questionIds.filter((id) => Boolean(answers[id])).length;
  const markedCount = markedIds.length;
  const answeredAndMarkedCount = questionIds.filter(
    (id) => Boolean(answers[id]) && markedIds.includes(id)
  ).length;
  const unansweredCount = Math.max(0, totalQuestions - answeredCount);

  return (
    <div className="rounded-2xl border border-[#EEE5FB] bg-white p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-[var(--font-display)] text-sm font-bold text-[#171426]">
          Question Palette
        </h3>
        <span className="text-xs text-[#625D70] tabular-nums">
          {answeredCount}/{totalQuestions} answered
        </span>
      </div>

      <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-4">
        {questionIds.map((id, index) => {
          const isCurrent = index === currentIndex;
          const isAnswered = Boolean(answers[id]);
          const isMarked = markedIds.includes(id);

          let btnClass =
            'border-[#EEE5FB] bg-[#FBF9FF] text-[#625D70] hover:border-[#D4BEF6]';
          let stateLabel = 'Unanswered';

          if (isAnswered && isMarked) {
            btnClass =
              'border-[#6418C8] bg-[#F4EAFF] text-[#301064] ring-2 ring-[#F59E0B]';
            stateLabel = 'Answered and marked for review';
          } else if (isMarked) {
            btnClass = 'border-[#F59E0B] bg-[#FEF3C7] text-[#92400E]';
            stateLabel = 'Marked for review';
          } else if (isAnswered) {
            btnClass = 'border-[#6418C8] bg-[#F4EAFF] text-[#6418C8]';
            stateLabel = 'Answered';
          }

          if (isCurrent) {
            btnClass =
              isMarked && isAnswered
                ? 'border-[#301064] bg-[#6418C8] text-white ring-2 ring-[#F59E0B]'
                : 'border-[#301064] bg-[#6418C8] text-white ring-2 ring-[#D4BEF6]';
            stateLabel = `Current, ${stateLabel.toLowerCase()}`;
          }

          return (
            <button
              key={id}
              type="button"
              onClick={() => onJump(index)}
              className={`relative flex h-10 w-full cursor-pointer items-center justify-center rounded-xl border text-xs font-bold tabular-nums transition-colors ${btnClass}`}
              aria-label={`Question ${index + 1}: ${stateLabel}`}
              aria-current={isCurrent ? 'step' : undefined}
              title={`Q${index + 1} · ${stateLabel}`}
            >
              {index + 1}
              {isAnswered && isMarked && (
                <span
                  aria-hidden="true"
                  className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-[#F59E0B] ring-2 ring-white"
                />
              )}
            </button>
          );
        })}
      </div>

      <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-[#EEE5FB] pt-4 text-center text-[11px]">
        <div>
          <dt className="text-[#625D70]">Answered</dt>
          <dd className="mt-0.5 font-[var(--font-display)] text-sm font-bold text-[#6418C8] tabular-nums">
            {answeredCount}
          </dd>
        </div>
        <div>
          <dt className="text-[#625D70]">Marked</dt>
          <dd className="mt-0.5 font-[var(--font-display)] text-sm font-bold text-[#B45309] tabular-nums">
            {markedCount}
          </dd>
        </div>
        <div>
          <dt className="text-[#625D70]">Remaining</dt>
          <dd className="mt-0.5 font-[var(--font-display)] text-sm font-bold text-[#171426] tabular-nums">
            {unansweredCount}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-t border-[#EEE5FB] pt-3 text-[11px] text-[#625D70]">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-sm bg-[#6418C8]"
            aria-hidden="true"
          />
          Current
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-sm border border-[#6418C8] bg-[#F4EAFF]"
            aria-hidden="true"
          />
          Answered
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-sm border border-[#EEE5FB] bg-[#FBF9FF]"
            aria-hidden="true"
          />
          Unanswered
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-sm border border-[#F59E0B] bg-[#FEF3C7]"
            aria-hidden="true"
          />
          Marked
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-sm bg-[#F4EAFF] ring-2 ring-[#F59E0B]"
            aria-hidden="true"
          />
          Ans. &amp; Marked ({answeredAndMarkedCount})
        </span>
      </div>
    </div>
  );
}
