import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSpreadsheet,
  Info,
  Loader2,
  RefreshCw,
  Upload,
  X,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { QuestionBankTabs } from '../../components/admin/QuestionBankTabs';
import { CSV_IMPORT_CONFIG } from '../../config/quizConfig';
import { useAdmin } from '../../context/AdminContext';
import {
  downloadCSVFile,
  executeBatchedImport,
  generateCSVTemplateContent,
  generateErrorReportCSV,
  normalizeTaxonomyKey,
  parseQuestionsCSV,
  validateAndMapRows,
} from '../../services/csvImportService';
import type {
  CSVQuestionRawRow,
  CSVTaxonomyOverrides,
  DuplicateHandlingMode,
  ImportBatchResult,
  ImportProgressState,
  ParsedCSVQuestionRow,
} from '../../types/admin';
import type { CategoryId } from '../../types/student';

type PreviewFilterTab = 'all' | 'valid' | 'invalid' | 'duplicate';

const EMPTY_OVERRIDES: CSVTaxonomyOverrides = {
  categories: {},
  subjects: {},
  chapters: {},
};

const INITIAL_PROGRESS: ImportProgressState = {
  phase: 'idle',
  total: 0,
  processed: 0,
  imported: 0,
  skippedDuplicates: 0,
  invalidSkipped: 0,
  failed: 0,
  percentage: 0,
  currentBatch: 0,
  totalBatches: 0,
};

function PreviewImageIndicator({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span
        className="text-[10px] font-medium text-[#B45309]"
        title="Image URL could not be loaded"
      >
        Image unreachable
      </span>
    );
  }
  return (
    <img
      src={url}
      alt="Question thumbnail"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="mt-1.5 h-9 w-12 rounded border border-[#EEE5FB] bg-[#FBF9FF] object-contain"
    />
  );
}

export function AdminQuestionImport() {
  const {
    categories,
    subjects,
    chapters,
    questions,
    importQuestionsBatch,
    showToast,
  } = useAdmin();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileSizeLabel, setFileSizeLabel] = useState<string | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [parseWarnings, setParseWarnings] = useState<string[]>([]);

  const [rawEntries, setRawEntries] = useState<
    { rowNumber: number; data: CSVQuestionRawRow }[]
  >([]);
  const [emptyRowsSkipped, setEmptyRowsSkipped] = useState(0);
  const [overrides, setOverrides] =
    useState<CSVTaxonomyOverrides>(EMPTY_OVERRIDES);

  const [filterTab, setFilterTab] = useState<PreviewFilterTab>('all');
  const [page, setPage] = useState(1);

  const [duplicateMode, setDuplicateMode] =
    useState<DuplicateHandlingMode>('skip');
  const [confirmDuplicateOverride, setConfirmDuplicateOverride] =
    useState(false);
  const [batchSize, setBatchSize] = useState<number>(
    CSV_IMPORT_CONFIG.defaultBatchSize
  );

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [progress, setProgress] =
    useState<ImportProgressState>(INITIAL_PROGRESS);
  const [importResult, setImportResult] = useState<ImportBatchResult | null>(
    null
  );
  const [showFailedModal, setShowFailedModal] = useState(false);

  // Re-validate reactively whenever rawEntries or taxonomy mapping overrides change
  const validation = useMemo(() => {
    if (rawEntries.length === 0) return null;
    return validateAndMapRows(
      rawEntries,
      {
        categories,
        subjects,
        chapters,
        existingQuestions: questions,
        overrides,
      },
      emptyRowsSkipped
    );
  }, [rawEntries, categories, subjects, chapters, questions, overrides, emptyRowsSkipped]);

  const rows: ParsedCSVQuestionRow[] = validation?.rows ?? [];
  const summary = validation?.summary;

  const importableCount = useMemo(() => {
    if (!summary) return 0;
    return duplicateMode === 'import_all'
      ? summary.validRows + summary.duplicateRows
      : summary.validRows;
  }, [summary, duplicateMode]);

  const filteredRows = useMemo(() => {
    if (filterTab === 'all') return rows;
    return rows.filter((r) => r.status === filterTab);
  }, [rows, filterTab]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRows.length / CSV_IMPORT_CONFIG.previewPageSize)
  );
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * CSV_IMPORT_CONFIG.previewPageSize;
    return filteredRows.slice(start, start + CSV_IMPORT_CONFIG.previewPageSize);
  }, [filteredRows, safePage]);

  const hasMissingTaxonomy = Boolean(
    summary &&
      (summary.missingTaxonomy.categories.length > 0 ||
        summary.missingTaxonomy.subjects.length > 0 ||
        summary.missingTaxonomy.chapters.length > 0)
  );

  const resetAll = () => {
    setFileName(null);
    setFileSizeLabel(null);
    setParseError(null);
    setParseWarnings([]);
    setRawEntries([]);
    setEmptyRowsSkipped(0);
    setOverrides(EMPTY_OVERRIDES);
    setFilterTab('all');
    setPage(1);
    setDuplicateMode('skip');
    setConfirmDuplicateOverride(false);
    setShowConfirmModal(false);
    setProgress(INITIAL_PROGRESS);
    setImportResult(null);
    setShowFailedModal(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDownloadTemplate = () => {
    const content = generateCSVTemplateContent(categories, subjects, chapters);
    downloadCSVFile('prepamic_question_import_template.csv', content);
    showToast('CSV template downloaded. Replace sample rows before uploading.');
  };

  const handleFileSelected = async (file?: File) => {
    if (!file) return;
    setParseError(null);
    setParseWarnings([]);
    setImportResult(null);
    setProgress(INITIAL_PROGRESS);
    setOverrides(EMPTY_OVERRIDES);
    setFilterTab('all');
    setPage(1);
    setConfirmDuplicateOverride(false);

    setIsParsing(true);
    const result = await parseQuestionsCSV(file);
    setIsParsing(false);

    setFileName(file.name);
    setFileSizeLabel(
      file.size < 1024 * 1024
        ? `${Math.max(1, Math.round(file.size / 1024))} KB`
        : `${(file.size / (1024 * 1024)).toFixed(2)} MB`
    );

    if (!result.ok) {
      setRawEntries([]);
      setEmptyRowsSkipped(0);
      setParseError(result.error ?? 'Failed to parse CSV file.');
      return;
    }

    setRawEntries(result.rawRows);
    setEmptyRowsSkipped(result.emptyRowsSkipped);
    setParseWarnings(result.parseWarnings);
    showToast(`Parsed ${result.rawRows.length} row(s) from "${file.name}".`);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    void handleFileSelected(file);
  };

  const handleDownloadValidationReport = () => {
    if (rows.length === 0) return;
    const csv = generateErrorReportCSV(rows);
    downloadCSVFile('prepamic_csv_validation_report.csv', csv);
    showToast('Validation error report downloaded.');
  };

  const handleDownloadFailedReport = () => {
    if (!importResult || importResult.failedRows.length === 0) return;
    const csv = generateErrorReportCSV([], importResult.failedRows);
    downloadCSVFile('prepamic_csv_failed_rows.csv', csv);
    showToast('Failed rows CSV report downloaded.');
  };

  const handleStartImport = async () => {
    setShowConfirmModal(false);
    if (rows.length === 0 || progress.phase === 'importing') return;

    const result = await executeBatchedImport({
      rows,
      duplicateMode,
      batchSize,
      existingQuestions: questions,
      insertBatch: importQuestionsBatch,
      onProgress: (nextProgress) => setProgress(nextProgress),
    });

    setImportResult(result);
    showToast(
      `Import complete: ${result.importedCount} question(s) added to the Question Bank.`
    );
  };

  const canProceedToConfirm =
    Boolean(summary) &&
    importableCount > 0 &&
    progress.phase === 'idle' &&
    (duplicateMode === 'skip' || confirmDuplicateOverride);

  return (
    <AdminLayout
      breadcrumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Question Bank', to: '/admin/questions' },
        { label: 'Import CSV' },
      ]}
    >
      <div className="space-y-6">
        <QuestionBankTabs />

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-[var(--font-display)] text-2xl font-extrabold tracking-tight text-[#171426]">
              Bulk Import Questions (CSV)
            </h1>
            <p className="mt-1 text-sm text-[#625D70]">
              Upload a validated CSV spreadsheet to add multiple MCQs into the
              same Question Bank alongside manual entries.
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex min-h-[42px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#D4BEF6] bg-white px-4 py-2 text-sm font-semibold text-[#6418C8] whitespace-nowrap transition-colors hover:bg-[#F4EAFF]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Download CSV Template</span>
          </button>
        </div>

        {/* Storage transparency banner */}
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#EEE5FB] bg-[#F4EAFF]/45 px-4 py-3 text-xs text-[#301064]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#6418C8]" aria-hidden="true" />
          <p className="leading-relaxed">
            <strong>Active Storage:</strong> Imported questions save immediately
            to your browser&apos;s unified local Question Bank and appear live
            in the Student Quiz Engine. Production Supabase schema migration and
            Edge Function files are included in{' '}
            <code className="rounded bg-white/70 px-1 font-mono text-[11px]">
              /supabase/
            </code>{' '}
            for PostgreSQL deployment once Phase 5 credentials are connected.
          </p>
        </div>

        {/* RESULT SUMMARY (shown after completion) */}
        {importResult && progress.phase === 'complete' && (
          <section className="rounded-2xl border border-[#86EFAC] bg-[#F0FDF4]/75 p-6 space-y-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-6 w-6 shrink-0 text-[#15803D]"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-[var(--font-display)] text-lg font-bold text-[#14532D]">
                    Import Completed
                  </h2>
                  <p className="text-xs text-[#166534]">
                    Successfully saved{' '}
                    <strong className="tabular-nums">
                      {importResult.importedCount}
                    </strong>{' '}
                    new question(s) into the unified Question Bank.
                  </p>
                </div>
              </div>
              <span className="font-mono text-xs font-semibold text-[#15803D] tabular-nums">
                100% Complete
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div className="rounded-xl border border-[#BBF7D0] bg-white p-3.5">
                <p className="text-[11px] font-medium text-[#625D70]">
                  Total Rows
                </p>
                <p className="mt-1 font-[var(--font-display)] text-xl font-extrabold text-[#171426] tabular-nums">
                  {importResult.totalRows}
                </p>
              </div>
              <div className="rounded-xl border border-[#BBF7D0] bg-white p-3.5">
                <p className="text-[11px] font-medium text-[#15803D]">
                  Imported
                </p>
                <p className="mt-1 font-[var(--font-display)] text-xl font-extrabold text-[#15803D] tabular-nums">
                  {importResult.importedCount}
                </p>
              </div>
              <div className="rounded-xl border border-[#EEE5FB] bg-white p-3.5">
                <p className="text-[11px] font-medium text-[#625D70]">
                  Skipped Duplicates
                </p>
                <p className="mt-1 font-[var(--font-display)] text-xl font-extrabold text-[#B45309] tabular-nums">
                  {importResult.skippedDuplicatesCount}
                </p>
              </div>
              <div className="rounded-xl border border-[#EEE5FB] bg-white p-3.5">
                <p className="text-[11px] font-medium text-[#625D70]">
                  Invalid Skipped
                </p>
                <p className="mt-1 font-[var(--font-display)] text-xl font-extrabold text-[#B91C1C] tabular-nums">
                  {importResult.invalidSkippedCount}
                </p>
              </div>
              <div className="rounded-xl border border-[#EEE5FB] bg-white p-3.5">
                <p className="text-[11px] font-medium text-[#625D70]">
                  Failed Inserts
                </p>
                <p className="mt-1 font-[var(--font-display)] text-xl font-extrabold text-[#171426] tabular-nums">
                  {importResult.failedCount}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/admin/questions"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#6418C8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#301064]"
              >
                <span>View Imported Questions</span>
              </Link>
              {importResult.failedRows.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowFailedModal(true)}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#FCA5A5] bg-white px-4 py-2 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2]"
                  >
                    <span>View Failed Rows ({importResult.failedRows.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadFailedReport}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#EEE5FB] bg-white px-4 py-2 text-xs font-semibold text-[#301064] hover:bg-[#F4EAFF]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Download Failed Report</span>
                  </button>
                </>
              )}
              {(importResult.invalidSkippedCount > 0 ||
                importResult.skippedDuplicatesCount > 0) && (
                <button
                  type="button"
                  onClick={handleDownloadValidationReport}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#EEE5FB] bg-white px-4 py-2 text-xs font-semibold text-[#301064] hover:bg-[#F4EAFF]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download Error Report</span>
                </button>
              )}
              <button
                type="button"
                onClick={resetAll}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#EEE5FB] bg-white px-4 py-2 text-xs font-semibold text-[#625D70] hover:bg-[#FBF9FF]"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Import Another CSV</span>
              </button>
              <Link
                to="/admin/questions"
                className="inline-flex min-h-[40px] items-center rounded-xl px-3 py-2 text-xs font-semibold text-[#301064] hover:underline"
              >
                Return to Question Bank
              </Link>
            </div>
          </section>
        )}

        {/* LIVE IMPORT PROGRESS */}
        {progress.phase === 'importing' && (
          <section className="rounded-2xl border border-[#D4BEF6] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Loader2
                  className="h-5 w-5 animate-spin text-[#6418C8]"
                  aria-hidden="true"
                />
                <div>
                  <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
                    Importing Questions...
                  </h2>
                  <p className="text-xs text-[#625D70] tabular-nums">
                    Batch {progress.currentBatch} of {progress.totalBatches} (size{' '}
                    {batchSize})
                  </p>
                </div>
              </div>
              <span className="font-[var(--font-display)] text-xl font-extrabold text-[#6418C8] tabular-nums">
                {progress.percentage}%
              </span>
            </div>

            <div className="h-3 w-full overflow-hidden rounded-full bg-[#F4EAFF]">
              <div
                className="h-full rounded-full bg-[#6418C8] transition-all duration-150"
                style={{ width: `${progress.percentage}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-5">
              <div>
                <span className="text-[#625D70]">Total</span>
                <p className="font-bold text-[#171426] tabular-nums">
                  {progress.total}
                </p>
              </div>
              <div>
                <span className="text-[#625D70]">Processed</span>
                <p className="font-bold text-[#171426] tabular-nums">
                  {progress.processed}
                </p>
              </div>
              <div>
                <span className="text-[#625D70]">Imported</span>
                <p className="font-bold text-[#15803D] tabular-nums">
                  {progress.imported}
                </p>
              </div>
              <div>
                <span className="text-[#625D70]">Failed</span>
                <p className="font-bold text-[#B91C1C] tabular-nums">
                  {progress.failed}
                </p>
              </div>
              <div>
                <span className="text-[#625D70]">Remaining</span>
                <p className="font-bold text-[#301064] tabular-nums">
                  {Math.max(0, progress.total - progress.processed)}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* UPLOAD SECTION */}
        {!importResult && progress.phase === 'idle' && (
          <section className="rounded-2xl border border-[#EEE5FB] bg-white p-6 space-y-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
                  1. Upload CSV File
                </h2>
                <p className="text-xs text-[#625D70]">
                  UTF-8 encoded .csv file · Supports Nepali &amp; English text,
                  quoted commas, and multi-line prompts · Max{' '}
                  {CSV_IMPORT_CONFIG.maxFileSizeLabel} /{' '}
                  {CSV_IMPORT_CONFIG.maxRowsPerFile} rows.
                </p>
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-[#625D70]">
                <span>Batch size:</span>
                <select
                  value={batchSize}
                  onChange={(e) => setBatchSize(Number(e.target.value))}
                  aria-label="Import batch size"
                  className="h-9 rounded-lg border border-[#EEE5FB] bg-[#FBF9FF] px-2.5 text-xs font-semibold text-[#171426] focus:border-[#6418C8] focus:outline-none"
                >
                  {CSV_IMPORT_CONFIG.batchSizeOptions.map((size) => (
                    <option key={size} value={size}>
                      {size} rows
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                isDragging
                  ? 'border-[#6418C8] bg-[#F4EAFF]/60'
                  : 'border-[#D4BEF6] bg-[#FBF9FF]'
              }`}
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F4EAFF] text-[#6418C8]">
                {isParsing ? (
                  <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
                ) : (
                  <FileSpreadsheet className="h-6 w-6" aria-hidden="true" />
                )}
              </span>

              {fileName && rawEntries.length > 0 ? (
                <div className="mt-3 space-y-1">
                  <p className="text-sm font-bold text-[#171426]">{fileName}</p>
                  <p className="text-xs text-[#625D70] tabular-nums">
                    {fileSizeLabel} · {rawEntries.length} non-empty row(s) loaded
                    {emptyRowsSkipped > 0
                      ? ` · ${emptyRowsSkipped} blank row(s) skipped`
                      : ''}
                  </p>
                </div>
              ) : (
                <div className="mt-3 space-y-1">
                  <p className="text-sm font-semibold text-[#171426]">
                    Drag and drop your CSV file here
                  </p>
                  <p className="text-xs text-[#625D70]">
                    or browse from your device (.csv only)
                  </p>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl bg-[#6418C8] px-5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#301064]">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{fileName ? 'Replace CSV File' : 'Choose CSV File'}</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,text/csv"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      void handleFileSelected(file);
                    }}
                  />
                </label>

                {fileName && (
                  <button
                    type="button"
                    onClick={resetAll}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#EEE5FB] bg-white px-4 py-2 text-xs font-semibold text-[#625D70] hover:bg-[#F4EAFF]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>

            {parseError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-xs font-medium text-[#991B1B]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{parseError}</span>
              </div>
            )}

            {parseWarnings.length > 0 && (
              <div className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3 text-xs text-[#92400E] space-y-1">
                <p className="font-semibold">
                  Formatting warning(s) detected during CSV parsing:
                </p>
                <ul className="list-disc pl-5 space-y-0.5">
                  {parseWarnings.slice(0, 5).map((warn, idx) => (
                    <li key={idx}>{warn}</li>
                  ))}
                  {parseWarnings.length > 5 && (
                    <li>...and {parseWarnings.length - 5} more warning(s).</li>
                  )}
                </ul>
              </div>
            )}

            {/* Required column reference */}
            <div className="border-t border-[#EEE5FB] pt-4">
              <p className="text-[11px] font-semibold text-[#625D70]">
                Expected CSV Column Headers:
              </p>
              <p className="mt-1 font-mono text-[11px] leading-relaxed text-[#301064] break-words">
                {CSV_IMPORT_CONFIG.supportedColumns.join(', ')}
              </p>
            </div>
          </section>
        )}

        {/* TAXONOMY MAPPING HELPER (only if missing taxonomy detected) */}
        {!importResult && progress.phase === 'idle' && summary && hasMissingTaxonomy && (
          <section className="rounded-2xl border border-[#FCD34D] bg-[#FFFBEB]/70 p-6 space-y-4">
            <div className="flex items-start gap-2.5">
              <AlertTriangle
                className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]"
                aria-hidden="true"
              />
              <div>
                <h2 className="font-[var(--font-display)] text-base font-bold text-[#78350F]">
                  Unmatched Categories, Subjects, or Chapters
                </h2>
                <p className="text-xs text-[#92400E]">
                  PREPAMIC never auto-creates unexpected records during import.
                  Map the unrecognized CSV labels below to existing records, or
                  create them first in Categories / Subjects / Chapters.
                </p>
              </div>
            </div>

            {summary.missingTaxonomy.categories.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#78350F]">
                  Map Category Names:
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {summary.missingTaxonomy.categories.map((rawName) => {
                    const key = normalizeTaxonomyKey(rawName);
                    return (
                      <div
                        key={key}
                        className="flex items-center gap-2 rounded-xl border border-[#FDE68A] bg-white p-2.5 text-xs"
                      >
                        <span className="min-w-0 flex-1 truncate font-medium text-[#171426]">
                          &ldquo;{rawName}&rdquo;
                        </span>
                        <select
                          value={overrides.categories[key] ?? ''}
                          onChange={(e) => {
                            const val = e.target.value as CategoryId;
                            setOverrides((prev) => {
                              const nextCategories = { ...prev.categories };
                              if (val) {
                                nextCategories[key] = val;
                              } else {
                                delete nextCategories[key];
                              }
                              return { ...prev, categories: nextCategories };
                            });
                            setPage(1);
                          }}
                          className="h-9 rounded-lg border border-[#EEE5FB] bg-[#FBF9FF] px-2 text-xs text-[#171426]"
                        >
                          <option value="">Select category...</option>
                          {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {summary.missingTaxonomy.subjects.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#78350F]">
                  Map Subject Names:
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {summary.missingTaxonomy.subjects.map((item) => {
                    const catSubjects = subjects.filter(
                      (s) => s.categoryId === item.categoryId
                    );
                    return (
                      <div
                        key={item.key}
                        className="flex items-center gap-2 rounded-xl border border-[#FDE68A] bg-white p-2.5 text-xs"
                      >
                        <span className="min-w-0 flex-1 truncate font-medium text-[#171426]">
                          &ldquo;{item.rawName}&rdquo; ({item.categoryName})
                        </span>
                        <select
                          value={overrides.subjects[item.key] ?? ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setOverrides((prev) => {
                              const nextSubjects = { ...prev.subjects };
                              if (val) {
                                nextSubjects[item.key] = val;
                              } else {
                                delete nextSubjects[item.key];
                              }
                              return { ...prev, subjects: nextSubjects };
                            });
                            setPage(1);
                          }}
                          className="h-9 rounded-lg border border-[#EEE5FB] bg-[#FBF9FF] px-2 text-xs text-[#171426]"
                        >
                          <option value="">Select subject...</option>
                          {catSubjects.map((sub) => (
                            <option key={sub.id} value={sub.id}>
                              {sub.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {summary.missingTaxonomy.chapters.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold text-[#78350F]">
                  Map Chapter Names:
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {summary.missingTaxonomy.chapters.map((item) => {
                    const scopedChapters = chapters.filter(
                      (ch) =>
                        ch.categoryId === item.categoryId &&
                        ch.subjectId === item.subjectId
                    );
                    return (
                      <div
                        key={item.key}
                        className="flex items-center gap-2 rounded-xl border border-[#FDE68A] bg-white p-2.5 text-xs"
                      >
                        <span className="min-w-0 flex-1 truncate font-medium text-[#171426]">
                          &ldquo;{item.rawName}&rdquo; ({item.subjectName})
                        </span>
                        <select
                          value={overrides.chapters[item.key] ?? ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setOverrides((prev) => {
                              const nextChapters = { ...prev.chapters };
                              if (val) {
                                nextChapters[item.key] = val;
                              } else {
                                delete nextChapters[item.key];
                              }
                              return { ...prev, chapters: nextChapters };
                            });
                            setPage(1);
                          }}
                          className="h-9 rounded-lg border border-[#EEE5FB] bg-[#FBF9FF] px-2 text-xs text-[#171426]"
                        >
                          <option value="">Select chapter...</option>
                          {scopedChapters.map((ch) => (
                            <option key={ch.id} value={ch.id}>
                              {ch.chapterNumber}. {ch.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        )}

        {/* VALIDATION REPORT & PREVIEW TABLE */}
        {!importResult && progress.phase === 'idle' && summary && (
          <section className="space-y-5">
            {/* Summary Metrics */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <div className="rounded-2xl border border-[#EEE5FB] bg-white p-4">
                <p className="text-[11px] font-medium text-[#625D70]">
                  Total Rows
                </p>
                <p className="mt-1 font-[var(--font-display)] text-2xl font-extrabold text-[#171426] tabular-nums">
                  {summary.totalRows}
                </p>
              </div>
              <div className="rounded-2xl border border-[#EEE5FB] bg-white p-4">
                <p className="text-[11px] font-medium text-[#15803D]">Valid</p>
                <p className="mt-1 font-[var(--font-display)] text-2xl font-extrabold text-[#15803D] tabular-nums">
                  {summary.validRows}
                </p>
              </div>
              <div className="rounded-2xl border border-[#EEE5FB] bg-white p-4">
                <p className="text-[11px] font-medium text-[#B91C1C]">Invalid</p>
                <p className="mt-1 font-[var(--font-display)] text-2xl font-extrabold text-[#B91C1C] tabular-nums">
                  {summary.invalidRows}
                </p>
              </div>
              <div className="rounded-2xl border border-[#EEE5FB] bg-white p-4">
                <p className="text-[11px] font-medium text-[#B45309]">
                  Duplicates
                </p>
                <p className="mt-1 font-[var(--font-display)] text-2xl font-extrabold text-[#B45309] tabular-nums">
                  {summary.duplicateRows}
                </p>
              </div>
              <div className="rounded-2xl border border-[#D4BEF6] bg-[#F4EAFF]/55 p-4 col-span-2 sm:col-span-1">
                <p className="text-[11px] font-semibold text-[#6418C8]">
                  Ready to Import
                </p>
                <p className="mt-1 font-[var(--font-display)] text-2xl font-extrabold text-[#6418C8] tabular-nums">
                  {importableCount}
                </p>
              </div>
            </div>

            {/* Duplicate handling & Actions */}
            <div className="rounded-2xl border border-[#EEE5FB] bg-white p-5 space-y-4">
              <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                <div className="space-y-2">
                  <p className="text-xs font-bold text-[#171426]">
                    Duplicate Question Handling
                  </p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#171426]">
                    <label className="inline-flex cursor-pointer items-center gap-2">
                      <input
                        type="radio"
                        name="duplicate-mode"
                        checked={duplicateMode === 'skip'}
                        onChange={() => {
                          setDuplicateMode('skip');
                          setConfirmDuplicateOverride(false);
                        }}
                        className="h-4 w-4 accent-[#6418C8]"
                      />
                      <span>Skip Duplicates (Recommended)</span>
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-2">
                      <input
                        type="radio"
                        name="duplicate-mode"
                        checked={duplicateMode === 'import_all'}
                        onChange={() => setDuplicateMode('import_all')}
                        className="h-4 w-4 accent-[#6418C8]"
                      />
                      <span>Import All Including Duplicates</span>
                    </label>
                  </div>
                  {duplicateMode === 'import_all' && (
                    <label className="inline-flex cursor-pointer items-center gap-2 pt-1 text-xs font-medium text-[#B45309]">
                      <input
                        type="checkbox"
                        checked={confirmDuplicateOverride}
                        onChange={(e) =>
                          setConfirmDuplicateOverride(e.target.checked)
                        }
                        className="h-4 w-4 accent-[#B45309]"
                      />
                      <span>
                        I confirm I want to import {summary.duplicateRows}{' '}
                        potential duplicate row(s).
                      </span>
                    </label>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {(summary.invalidRows > 0 || summary.duplicateRows > 0) && (
                    <button
                      type="button"
                      onClick={handleDownloadValidationReport}
                      className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-4 py-2 text-xs font-semibold text-[#301064] hover:bg-[#F4EAFF]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Download Error Report</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!canProceedToConfirm}
                    onClick={() => setShowConfirmModal(true)}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl bg-[#6418C8] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#301064] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span>
                      {summary.invalidRows > 0
                        ? `Import ${importableCount} Valid Row${importableCount === 1 ? '' : 's'}`
                        : `Proceed to Import (${importableCount})`}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Preview Table with Filter Tabs */}
            <div className="overflow-hidden rounded-2xl border border-[#EEE5FB] bg-white">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEE5FB] px-5 py-3">
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      { id: 'all', label: `All (${summary.totalRows})` },
                      { id: 'valid', label: `Valid (${summary.validRows})` },
                      {
                        id: 'invalid',
                        label: `Invalid (${summary.invalidRows})`,
                      },
                      {
                        id: 'duplicate',
                        label: `Duplicates (${summary.duplicateRows})`,
                      },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setFilterTab(tab.id);
                        setPage(1);
                      }}
                      className={`min-h-[34px] cursor-pointer rounded-lg px-3 text-xs font-semibold tabular-nums transition-colors ${
                        filterTab === tab.id
                          ? 'bg-[#F4EAFF] text-[#6418C8]'
                          : 'text-[#625D70] hover:bg-[#FBF9FF]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-[#625D70] tabular-nums">
                  Page {safePage} of {totalPages}
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[920px] text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#EEE5FB] bg-[#FBF9FF] text-[#625D70]">
                      <th className="py-2.5 pl-5 pr-2 font-semibold">Row</th>
                      <th className="py-2.5 px-2 font-semibold">Status</th>
                      <th className="py-2.5 px-2 font-semibold">Taxonomy</th>
                      <th className="py-2.5 px-2 font-semibold">Question</th>
                      <th className="py-2.5 px-2 font-semibold">Answer</th>
                      <th className="py-2.5 px-2 font-semibold">Marks</th>
                      <th className="py-2.5 pl-2 pr-5 font-semibold">
                        Validation Notes
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EEE5FB]">
                    {paginatedRows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-5 py-10 text-center text-sm text-[#625D70]"
                        >
                          No rows in this filter category.
                        </td>
                      </tr>
                    ) : (
                      paginatedRows.map((row) => (
                        <tr key={row.rowNumber} className="align-top hover:bg-[#FBF9FF]">
                          <td className="py-3 pl-5 pr-2 font-mono text-[11px] text-[#625D70] tabular-nums">
                            {row.rowNumber}
                          </td>
                          <td className="py-3 px-2 whitespace-nowrap">
                            {row.status === 'valid' && (
                              <span className="text-[11px] font-semibold text-[#15803D]">
                                Valid
                              </span>
                            )}
                            {row.status === 'invalid' && (
                              <span className="text-[11px] font-semibold text-[#B91C1C]">
                                Invalid
                              </span>
                            )}
                            {row.status === 'duplicate' && (
                              <span className="text-[11px] font-semibold text-[#B45309]">
                                Duplicate
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-2 max-w-[170px]">
                            <p className="truncate font-semibold text-[#301064]">
                              {row.categoryName || '—'} ·{' '}
                              {row.subjectName || '—'}
                            </p>
                            <p className="truncate text-[11px] text-[#625D70]">
                              {row.chapterName || '—'}
                            </p>
                          </td>
                          <td className="py-3 px-2 max-w-[260px]">
                            <p className="line-clamp-2 font-medium text-[#171426]">
                              {row.questionText || '—'}
                            </p>
                            {row.questionImageUrl && (
                              <PreviewImageIndicator url={row.questionImageUrl} />
                            )}
                          </td>
                          <td className="py-3 px-2 whitespace-nowrap text-[#171426] font-semibold">
                            {row.correctAnswer ?? '—'}
                            <span className="block text-[10px] font-normal capitalize text-[#625D70]">
                              {row.difficulty ?? 'medium'} ·{' '}
                              {row.isActive ? 'Active' : 'Draft'}
                            </span>
                          </td>
                          <td className="py-3 px-2 whitespace-nowrap font-mono text-[11px] text-[#625D70] tabular-nums">
                            +{row.marks}
                            {row.negativeMarks > 0 ? ` / -${row.negativeMarks}` : ''}
                          </td>
                          <td className="py-3 pl-2 pr-5 max-w-[240px]">
                            {row.status === 'valid' && (
                              <span className="text-[11px] text-[#15803D]">
                                Ready to import
                              </span>
                            )}
                            {row.status === 'duplicate' && (
                              <span className="text-[11px] text-[#B45309]">
                                {row.duplicateDetail}
                              </span>
                            )}
                            {row.status === 'invalid' && (
                              <ul className="space-y-0.5 text-[11px] text-[#B91C1C]">
                                {row.errors.map((err, i) => (
                                  <li key={i}>{err}</li>
                                ))}
                              </ul>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between border-t border-[#EEE5FB] px-5 py-3">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-[#EEE5FB] px-3 text-xs font-semibold text-[#301064] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Previous</span>
                  </button>
                  <span className="text-xs text-[#625D70] tabular-nums">
                    Showing {(safePage - 1) * CSV_IMPORT_CONFIG.previewPageSize + 1}
                    –
                    {Math.min(
                      filteredRows.length,
                      safePage * CSV_IMPORT_CONFIG.previewPageSize
                    )}{' '}
                    of {filteredRows.length}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-[#EEE5FB] px-3 text-xs font-semibold text-[#301064] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </section>
        )}
      </div>

      {/* IMPORT CONFIRMATION MODAL */}
      {showConfirmModal && summary && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171426]/50 p-4 backdrop-blur-xs"
          onClick={() => setShowConfirmModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Confirm CSV import"
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#EEE5FB] bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-[var(--font-display)] text-lg font-bold text-[#171426]">
              Confirm Bulk Question Import
            </h2>
            <p className="text-xs text-[#625D70]">
              Please review the import summary before adding questions to the
              Question Bank.
            </p>
            <dl className="divide-y divide-[#EEE5FB] rounded-xl border border-[#EEE5FB] bg-[#FBF9FF] px-4 py-1 text-xs">
              <div className="flex justify-between py-2.5">
                <dt className="text-[#625D70]">Total CSV Rows</dt>
                <dd className="font-bold text-[#171426] tabular-nums">
                  {summary.totalRows}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#15803D]">Will Be Imported</dt>
                <dd className="font-bold text-[#15803D] tabular-nums">
                  {importableCount}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#B45309]">Duplicates Skipped</dt>
                <dd className="font-bold text-[#B45309] tabular-nums">
                  {duplicateMode === 'skip' ? summary.duplicateRows : 0}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#B91C1C]">Invalid Skipped</dt>
                <dd className="font-bold text-[#B91C1C] tabular-nums">
                  {summary.invalidRows}
                </dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#625D70]">Batch Size</dt>
                <dd className="font-semibold text-[#171426] tabular-nums">
                  {batchSize} rows / batch
                </dd>
              </div>
            </dl>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="min-h-[40px] cursor-pointer rounded-xl border border-[#EEE5FB] px-4 text-xs font-semibold text-[#625D70] hover:bg-[#FBF9FF]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleStartImport()}
                className="min-h-[40px] cursor-pointer rounded-xl bg-[#6418C8] px-5 text-xs font-semibold text-white hover:bg-[#301064]"
              >
                Start Import
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FAILED ROWS MODAL */}
      {showFailedModal && importResult && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171426]/50 p-4 backdrop-blur-xs"
          onClick={() => setShowFailedModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Failed import rows"
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#EEE5FB] bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-[var(--font-display)] text-base font-bold text-[#171426]">
                Failed Import Rows ({importResult.failedRows.length})
              </h2>
              <button
                type="button"
                onClick={() => setShowFailedModal(false)}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#625D70] hover:bg-[#FBF9FF]"
                aria-label="Close failed rows modal"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <ul className="divide-y divide-[#EEE5FB] rounded-xl border border-[#EEE5FB]">
              {importResult.failedRows.map((item, idx) => (
                <li key={`${item.rowNumber}-${idx}`} className="p-3.5 text-xs">
                  <p className="font-semibold text-[#171426]">
                    Row {item.rowNumber}: {item.questionText || 'Untitled'}
                  </p>
                  <p className="mt-1 text-[#B91C1C]">{item.reason}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
