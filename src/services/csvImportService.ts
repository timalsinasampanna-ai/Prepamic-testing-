import Papa from 'papaparse';
import { CSV_IMPORT_CONFIG, CSV_TEMPLATE_COLUMNS } from '../config/quizConfig';
import type {
  AdminCategory,
  AdminChapter,
  AdminQuestion,
  AdminSubject,
  CSVQuestionRawRow,
  CSVTaxonomyOverrides,
  CSVValidationSummary,
  DuplicateHandlingMode,
  ImportBatchResult,
  ImportFailedRowRecord,
  ImportProgressState,
  ParsedCSVQuestionRow,
} from '../types/admin';
import type { QuestionDifficulty } from '../types/quiz';
import type { CategoryId } from '../types/student';
import { generateUniqueQuestionId } from './adminStorageService';

export interface CSVParseResult {
  ok: boolean;
  error?: string;
  headers: string[];
  missingHeaders: string[];
  rawRows: { rowNumber: number; data: CSVQuestionRawRow }[];
  emptyRowsSkipped: number;
  parseWarnings: string[];
}

export interface CSVValidationContext {
  categories: AdminCategory[];
  subjects: AdminSubject[];
  chapters: AdminChapter[];
  existingQuestions: AdminQuestion[];
  overrides?: CSVTaxonomyOverrides;
}

/**
 * Normalizes a taxonomy name for tolerant matching while preserving word boundaries.
 */
export function normalizeTaxonomyKey(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Normalizes question text for duplicate comparison without stripping math/scientific symbols.
 */
export function normalizeQuestionTextForMatch(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Builds a deterministic fingerprint for duplicate detection across CSV rows and DB records.
 */
export function buildQuestionFingerprint(
  categoryKey: string,
  subjectKey: string,
  chapterKey: string,
  questionText: string
): string {
  return [
    normalizeTaxonomyKey(categoryKey),
    normalizeTaxonomyKey(subjectKey),
    normalizeTaxonomyKey(chapterKey),
    normalizeQuestionTextForMatch(questionText),
  ].join('||');
}

/**
 * Validates that an external image URL uses http:// or https:// only.
 * Explicitly blocks javascript:, vbscript:, data:, and malformed URLs from CSV input.
 */
export function isValidHttpImageUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return true;
  if (trimmed.length > 2048) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Neutralizes spreadsheet formula injection when exporting CSV files.
 * Numeric values (like negative marks) are preserved verbatim.
 */
function sanitizeCSVExportCell(value: string | number | boolean | undefined): string {
  if (value === undefined || value === null) return '';
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  const str = String(value);
  if (str.length === 0) return '';
  const firstChar = str[0];
  if (
    firstChar === '=' ||
    firstChar === '+' ||
    firstChar === '@' ||
    firstChar === '\t' ||
    firstChar === '\r' ||
    (firstChar === '-' && !/^-\d+(\.\d+)?$/.test(str.trim()))
  ) {
    return `'${str}`;
  }
  return str;
}

/**
 * Converts a header key to canonical snake_case matching CSV_TEMPLATE_COLUMNS.
 */
function normalizeHeaderKey(header: string): string {
  return header
    .replace(/^\uFEFF/, '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_');
}

/**
 * Parses A/B/C/D or Option A/Option B/Option C/Option D into canonical option ID.
 */
export function normalizeCorrectAnswer(raw?: string): 'A' | 'B' | 'C' | 'D' | undefined {
  if (!raw) return undefined;
  const cleaned = raw.trim().replace(/\s+/g, ' ').toUpperCase();
  if (cleaned === 'A' || cleaned === 'B' || cleaned === 'C' || cleaned === 'D') {
    return cleaned;
  }
  const match = cleaned.match(/^OPTION[\s_-]*([ABCD])$/);
  if (match) {
    return match[1] as 'A' | 'B' | 'C' | 'D';
  }
  return undefined;
}

/**
 * Normalizes difficulty text into easy | medium | hard. Defaults to medium when blank.
 */
export function normalizeDifficulty(
  raw?: string
): { value?: QuestionDifficulty; error?: string } {
  const cleaned = (raw ?? '').trim().toLowerCase();
  if (!cleaned) return { value: 'medium' };
  if (cleaned === 'easy' || cleaned === 'medium' || cleaned === 'hard') {
    return { value: cleaned };
  }
  return {
    error: `Invalid difficulty "${raw?.trim()}". Use easy, medium, or hard.`,
  };
}

/**
 * Normalizes active status values. Defaults to true when omitted.
 */
export function normalizeBooleanActive(
  raw?: string
): { value: boolean; error?: string } {
  const cleaned = (raw ?? '').trim().toLowerCase();
  if (!cleaned) return { value: true };
  if (['true', '1', 'yes', 'y', 'active', 'published'].includes(cleaned)) {
    return { value: true };
  }
  if (['false', '0', 'no', 'n', 'inactive', 'draft'].includes(cleaned)) {
    return { value: false };
  }
  return {
    value: true,
    error: `Invalid is_active value "${raw?.trim()}". Use true or false.`,
  };
}

/**
 * Parses a numeric CSV field with safe fallback and range validation.
 */
function parseNumericField(
  raw: string | undefined,
  fieldLabel: string,
  defaultValue: number,
  options: { allowZero: boolean; min: number; max?: number }
): { value: number; error?: string } {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) return { value: defaultValue };
  const num = Number(trimmed);
  if (!Number.isFinite(num)) {
    return {
      value: defaultValue,
      error: `${fieldLabel} must be a valid number (received "${trimmed}").`,
    };
  }
  if (options.allowZero ? num < options.min : num <= options.min) {
    return {
      value: defaultValue,
      error: options.allowZero
        ? `${fieldLabel} cannot be negative (minimum ${options.min}).`
        : `${fieldLabel} must be greater than ${options.min}.`,
    };
  }
  if (options.max !== undefined && num > options.max) {
    return {
      value: defaultValue,
      error: `${fieldLabel} cannot exceed ${options.max}.`,
    };
  }
  return { value: num };
}

/**
 * Builds the downloadable PREPAMIC CSV template with exact required columns
 * and clearly labeled sample rows (never auto-inserted into the Question Bank).
 */
export function generateCSVTemplateContent(
  categories: AdminCategory[] = [],
  subjects: AdminSubject[] = [],
  chapters: AdminChapter[] = []
): string {
  const pickSample = (catId: string, preferredSubject?: string) => {
    const cat = categories.find((c) => c.id === catId) ?? categories[0];
    if (!cat) return null;
    const sub =
      subjects.find(
        (s) =>
          s.categoryId === cat.id &&
          (!preferredSubject || s.id === preferredSubject)
      ) ?? subjects.find((s) => s.categoryId === cat.id);
    if (!sub) return null;
    const ch = chapters.find(
      (c) => c.categoryId === cat.id && c.subjectId === sub.id
    );
    if (!ch) return null;
    return { category: cat.name, subject: sub.name, chapter: ch.name };
  };

  const s1 = pickSample('class-11', 'physics') ?? {
    category: 'Class 11',
    subject: 'Physics',
    chapter: 'Units, Dimensions & Measurement',
  };
  const s2 = pickSample('ioe', 'mathematics') ??
    pickSample('class-12', 'mathematics') ?? {
      category: 'IOE Engineering',
      subject: 'Mathematics',
      chapter: 'Calculus',
    };
  const s3 = pickSample('cee', 'biology') ??
    pickSample('class-11', 'chemistry') ?? {
      category: 'CEE Medical',
      subject: 'Biology',
      chapter: 'Cell Biology',
    };

  const sampleRows: string[][] = [
    [
      s1.category,
      s1.subject,
      s1.chapter,
      '[SAMPLE] What is the SI unit of electric charge? (Delete sample rows before importing)',
      '',
      'Ampere',
      'Coulomb',
      'Volt',
      'Ohm',
      'B',
      'Electric charge is measured in Coulombs (C), where 1 C = 1 A·s.',
      'easy',
      '1',
      '0',
      'true',
    ],
    [
      s2.category,
      s2.subject,
      s2.chapter,
      '[SAMPLE] If f(x) = x², what is the derivative f′(x) with respect to x?',
      '',
      'x',
      '2x',
      'x²',
      '2',
      'Option B',
      'By the power rule, d/dx(xⁿ) = n·xⁿ⁻¹, so d/dx(x²) = 2x.',
      'medium',
      '2',
      '0.25',
      'true',
    ],
    [
      s3.category,
      s3.subject,
      s3.chapter,
      '[SAMPLE] Which cell organelle is known as the powerhouse of the cell? (उदाहरण प्रश्न)',
      '',
      'Ribosome',
      'Golgi apparatus',
      'Mitochondria',
      'Lysosome',
      'C',
      'Mitochondria synthesize ATP through cellular respiration.',
      'easy',
      '1',
      '0',
      'false',
    ],
  ];

  const rows = [
    Array.from(CSV_TEMPLATE_COLUMNS),
    ...sampleRows.map((row) => row.map((cell) => sanitizeCSVExportCell(cell))),
  ];

  return '\uFEFF' + Papa.unparse(rows, { newline: '\r\n' });
}

/**
 * Triggers a browser CSV file download with UTF-8 BOM for proper Excel/Nepali Unicode display.
 */
export function downloadCSVFile(filename: string, csvContent: string): void {
  const safeContent = csvContent.startsWith('\uFEFF') ? csvContent : `\uFEFF${csvContent}`;
  const blob = new Blob([safeContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Parses an uploaded CSV file safely with Papa Parse (UTF-8, quoted commas, multiline fields, CRLF/LF).
 */
export function parseQuestionsCSV(file: File): Promise<CSVParseResult> {
  return new Promise((resolve) => {
    const fileName = file.name.toLowerCase();
    const isCsvExt = fileName.endsWith('.csv');
    if (!isCsvExt) {
      resolve({
        ok: false,
        error: 'Only .csv files are supported. Please upload a valid CSV file.',
        headers: [],
        missingHeaders: [],
        rawRows: [],
        emptyRowsSkipped: 0,
        parseWarnings: [],
      });
      return;
    }

    if (file.size === 0) {
      resolve({
        ok: false,
        error: 'The selected CSV file is empty.',
        headers: [],
        missingHeaders: [],
        rawRows: [],
        emptyRowsSkipped: 0,
        parseWarnings: [],
      });
      return;
    }

    if (file.size > CSV_IMPORT_CONFIG.maxFileSizeBytes) {
      resolve({
        ok: false,
        error: `File size exceeds the ${CSV_IMPORT_CONFIG.maxFileSizeLabel} limit. Split large banks into smaller CSV files.`,
        headers: [],
        missingHeaders: [],
        rawRows: [],
        emptyRowsSkipped: 0,
        parseWarnings: [],
      });
      return;
    }

    Papa.parse<Record<string, string>>(file, {
      header: true,
      encoding: 'UTF-8',
      skipEmptyLines: false,
      transformHeader: (header) => normalizeHeaderKey(header),
      complete: (results) => {
        const headers = (results.meta.fields ?? []).filter(Boolean);
        if (headers.length === 0) {
          resolve({
            ok: false,
            error: 'No CSV header row was detected. Please use the downloadable PREPAMIC template.',
            headers: [],
            missingHeaders: Array.from(CSV_IMPORT_CONFIG.requiredColumns),
            rawRows: [],
            emptyRowsSkipped: 0,
            parseWarnings: [],
          });
          return;
        }

        const missingHeaders = CSV_IMPORT_CONFIG.requiredColumns.filter(
          (col) => !headers.includes(col)
        );

        const parseWarnings: string[] = [];
        for (const err of results.errors) {
          if (err.code === 'TooFewFields' || err.code === 'TooManyFields') {
            parseWarnings.push(
              `Row ${(err.row ?? 0) + 2}: ${err.message}`
            );
          } else if (err.type === 'Quotes') {
            parseWarnings.push(
              `Row ${(err.row ?? 0) + 2}: Quoted text formatting warning (${err.message}).`
            );
          }
        }

        const rawRows: { rowNumber: number; data: CSVQuestionRawRow }[] = [];
        let emptyRowsSkipped = 0;

        results.data.forEach((rowObj, idx) => {
          const values = Object.values(rowObj ?? {});
          const isCompletelyEmpty = values.every(
            (v) => v === undefined || v === null || String(v).trim() === ''
          );
          if (isCompletelyEmpty) {
            emptyRowsSkipped += 1;
            return;
          }
          const cleaned: CSVQuestionRawRow = {};
          for (const col of CSV_TEMPLATE_COLUMNS) {
            const rawVal = rowObj[col];
            cleaned[col] = rawVal !== undefined && rawVal !== null ? String(rawVal) : '';
          }
          rawRows.push({
            rowNumber: idx + 2, // +1 for 0-index, +1 for header row
            data: cleaned,
          });
        });

        if (rawRows.length > CSV_IMPORT_CONFIG.maxRowsPerFile) {
          resolve({
            ok: false,
            error: `This file contains ${rawRows.length} rows, exceeding the maximum ${CSV_IMPORT_CONFIG.maxRowsPerFile} rows per import.`,
            headers,
            missingHeaders,
            rawRows: [],
            emptyRowsSkipped,
            parseWarnings,
          });
          return;
        }

        if (missingHeaders.length > 0) {
          resolve({
            ok: false,
            error: `Missing required CSV column(s): ${missingHeaders.join(', ')}. Download the PREPAMIC template for the exact format.`,
            headers,
            missingHeaders,
            rawRows: [],
            emptyRowsSkipped,
            parseWarnings,
          });
          return;
        }

        if (rawRows.length === 0) {
          resolve({
            ok: false,
            error: 'The CSV file has headers but no question rows to import.',
            headers,
            missingHeaders: [],
            rawRows: [],
            emptyRowsSkipped,
            parseWarnings,
          });
          return;
        }

        resolve({
          ok: true,
          headers,
          missingHeaders: [],
          rawRows,
          emptyRowsSkipped,
          parseWarnings,
        });
      },
      error: (err) => {
        resolve({
          ok: false,
          error: `Could not read CSV file: ${err.message}`,
          headers: [],
          missingHeaders: [],
          rawRows: [],
          emptyRowsSkipped: 0,
          parseWarnings: [],
        });
      },
    });
  });
}

function findCategory(
  rawName: string,
  categories: AdminCategory[],
  overrides?: CSVTaxonomyOverrides
): AdminCategory | undefined {
  const norm = normalizeTaxonomyKey(rawName);
  if (!norm) return undefined;
  const overrideId = overrides?.categories[norm];
  if (overrideId) {
    return categories.find((c) => c.id === overrideId);
  }
  return categories.find(
    (c) =>
      normalizeTaxonomyKey(c.name) === norm ||
      normalizeTaxonomyKey(c.id) === norm ||
      normalizeTaxonomyKey(c.shortLabel) === norm
  );
}

function findSubject(
  categoryId: CategoryId,
  rawName: string,
  subjects: AdminSubject[],
  overrides?: CSVTaxonomyOverrides
): AdminSubject | undefined {
  const norm = normalizeTaxonomyKey(rawName);
  if (!norm) return undefined;
  const overrideKey = `${categoryId}__${norm}`;
  const overrideId = overrides?.subjects[overrideKey];
  if (overrideId) {
    return subjects.find(
      (s) => s.categoryId === categoryId && s.id === overrideId
    );
  }
  return subjects.find(
    (s) =>
      s.categoryId === categoryId &&
      (normalizeTaxonomyKey(s.name) === norm ||
        normalizeTaxonomyKey(s.id) === norm)
  );
}

function findChapter(
  categoryId: CategoryId,
  subjectId: string,
  rawName: string,
  chapters: AdminChapter[],
  overrides?: CSVTaxonomyOverrides
): AdminChapter | undefined {
  const norm = normalizeTaxonomyKey(rawName);
  if (!norm) return undefined;
  const overrideKey = `${categoryId}__${subjectId}__${norm}`;
  const overrideId = overrides?.chapters[overrideKey];
  if (overrideId) {
    return chapters.find(
      (ch) =>
        ch.categoryId === categoryId &&
        ch.subjectId === subjectId &&
        ch.id === overrideId
    );
  }
  return chapters.find(
    (ch) =>
      ch.categoryId === categoryId &&
      ch.subjectId === subjectId &&
      (normalizeTaxonomyKey(ch.name) === norm ||
        normalizeTaxonomyKey(ch.id) === norm)
  );
}

/**
 * Validates every parsed CSV row against taxonomy records, required fields, types,
 * safe image URLs, intra-CSV duplicates, and existing question bank duplicates.
 */
export function validateAndMapRows(
  rawEntries: { rowNumber: number; data: CSVQuestionRawRow }[],
  context: CSVValidationContext,
  emptyRowsSkipped = 0
): { rows: ParsedCSVQuestionRow[]; summary: CSVValidationSummary } {
  const { categories, subjects, chapters, existingQuestions, overrides } = context;

  // Build fingerprint index of existing questions in the database/store
  const dbFingerprintMap = new Map<string, string>();
  for (const q of existingQuestions) {
    const fp = buildQuestionFingerprint(
      q.categoryId,
      q.subjectId,
      q.chapterId,
      q.questionText
    );
    dbFingerprintMap.set(fp, q.id);
  }

  const seenCsvFingerprints = new Map<string, number>();

  const missingCatSet = new Set<string>();
  const missingSubMap = new Map<
    string,
    { key: string; categoryId: CategoryId; categoryName: string; rawName: string }
  >();
  const missingChMap = new Map<
    string,
    {
      key: string;
      categoryId: CategoryId;
      categoryName: string;
      subjectId: string;
      subjectName: string;
      rawName: string;
    }
  >();

  const parsedRows: ParsedCSVQuestionRow[] = rawEntries.map(({ rowNumber, data }) => {
    const errors: string[] = [];
    const categoryName = (data.category ?? '').trim();
    const subjectName = (data.subject ?? '').trim();
    const chapterName = (data.chapter ?? '').trim();
    const questionText = (data.question_text ?? '').trim();
    const rawImageUrl = (data.question_image_url ?? '').trim();
    const optA = (data.option_a ?? '').trim();
    const optB = (data.option_b ?? '').trim();
    const optC = (data.option_c ?? '').trim();
    const optD = (data.option_d ?? '').trim();
    const explanation = (data.explanation ?? '').trim() || undefined;

    // 1. Taxonomy resolution (never auto-creates missing records)
    let matchedCategory: AdminCategory | undefined;
    let matchedSubject: AdminSubject | undefined;
    let matchedChapter: AdminChapter | undefined;

    if (!categoryName) {
      errors.push('Category is required.');
    } else {
      matchedCategory = findCategory(categoryName, categories, overrides);
      if (!matchedCategory) {
        errors.push(`Category "${categoryName}" does not match any existing category.`);
        missingCatSet.add(categoryName);
      }
    }

    if (!subjectName) {
      errors.push('Subject is required.');
    } else if (matchedCategory) {
      matchedSubject = findSubject(
        matchedCategory.id,
        subjectName,
        subjects,
        overrides
      );
      if (!matchedSubject) {
        errors.push(
          `Subject "${subjectName}" does not exist under "${matchedCategory.name}".`
        );
        const key = `${matchedCategory.id}__${normalizeTaxonomyKey(subjectName)}`;
        missingSubMap.set(key, {
          key,
          categoryId: matchedCategory.id,
          categoryName: matchedCategory.name,
          rawName: subjectName,
        });
      }
    }

    if (!chapterName) {
      errors.push('Chapter is required.');
    } else if (matchedCategory && matchedSubject) {
      matchedChapter = findChapter(
        matchedCategory.id,
        matchedSubject.id,
        chapterName,
        chapters,
        overrides
      );
      if (!matchedChapter) {
        errors.push(
          `Chapter "${chapterName}" does not exist under "${matchedCategory.name} / ${matchedSubject.name}".`
        );
        const key = `${matchedCategory.id}__${matchedSubject.id}__${normalizeTaxonomyKey(chapterName)}`;
        missingChMap.set(key, {
          key,
          categoryId: matchedCategory.id,
          categoryName: matchedCategory.name,
          subjectId: matchedSubject.id,
          subjectName: matchedSubject.name,
          rawName: chapterName,
        });
      }
    }

    // 2. Question text & optional image URL
    if (!questionText) {
      errors.push('Question text is required.');
    }

    let questionImageUrl: string | undefined;
    if (rawImageUrl) {
      if (!isValidHttpImageUrl(rawImageUrl)) {
        errors.push(
          'question_image_url must be a valid http:// or https:// URL (javascript/data URLs are blocked).'
        );
      } else {
        questionImageUrl = rawImageUrl;
      }
    }

    // 3. Options validation
    if (!optA) errors.push('Option A is required.');
    if (!optB) errors.push('Option B is required.');
    if (!optC) errors.push('Option C is required.');
    if (!optD) errors.push('Option D is required.');

    // 4. Correct answer normalization
    const correctAnswer = normalizeCorrectAnswer(data.correct_answer);
    if (!correctAnswer) {
      errors.push(
        `Invalid correct_answer "${(data.correct_answer ?? '').trim()}". Use A, B, C, D or Option A–D.`
      );
    }

    // 5. Difficulty normalization
    const difficultyResult = normalizeDifficulty(data.difficulty);
    if (difficultyResult.error) {
      errors.push(difficultyResult.error);
    }

    // 6. Numeric marks & negative marks
    const marksResult = parseNumericField(data.marks, 'marks', 1, {
      allowZero: false,
      min: 0,
      max: 100,
    });
    if (marksResult.error) errors.push(marksResult.error);

    const negativeResult = parseNumericField(
      data.negative_marks,
      'negative_marks',
      0,
      { allowZero: true, min: 0, max: 100 }
    );
    if (negativeResult.error) errors.push(negativeResult.error);

    // 7. Boolean is_active normalization
    const activeResult = normalizeBooleanActive(data.is_active);
    if (activeResult.error) errors.push(activeResult.error);

    // 8. Duplicate fingerprint (uses resolved IDs when available, else raw text)
    const fingerprint = buildQuestionFingerprint(
      matchedCategory?.id ?? categoryName,
      matchedSubject?.id ?? subjectName,
      matchedChapter?.id ?? chapterName,
      questionText
    );

    let isDuplicate = false;
    let duplicateSource: 'csv' | 'database' | undefined;
    let duplicateDetail: string | undefined;

    if (questionText && matchedCategory && matchedSubject && matchedChapter) {
      const existingDbId = dbFingerprintMap.get(fingerprint);
      if (existingDbId) {
        isDuplicate = true;
        duplicateSource = 'database';
        duplicateDetail = `Matches existing Question ID "${existingDbId}"`;
      } else if (seenCsvFingerprints.has(fingerprint)) {
        isDuplicate = true;
        duplicateSource = 'csv';
        duplicateDetail = `Duplicate of CSV row ${seenCsvFingerprints.get(fingerprint)}`;
      } else {
        seenCsvFingerprints.set(fingerprint, rowNumber);
      }
    }

    let status: ParsedCSVQuestionRow['status'] = 'valid';
    if (errors.length > 0) {
      status = 'invalid';
    } else if (isDuplicate) {
      status = 'duplicate';
    }

    return {
      rowNumber,
      raw: data,
      categoryName,
      subjectName,
      chapterName,
      resolvedCategoryId: matchedCategory?.id,
      resolvedSubjectId: matchedSubject?.id,
      resolvedChapterId: matchedChapter?.id,
      questionText,
      questionImageUrl,
      options: [
        { id: 'A', text: optA },
        { id: 'B', text: optB },
        { id: 'C', text: optC },
        { id: 'D', text: optD },
      ],
      correctAnswer,
      explanation,
      difficulty: difficultyResult.value ?? 'medium',
      marks: marksResult.value,
      negativeMarks: negativeResult.value,
      isActive: activeResult.value,
      fingerprint,
      errors,
      duplicateSource,
      duplicateDetail,
      isDuplicate,
      status,
    };
  });

  const validRows = parsedRows.filter((r) => r.status === 'valid').length;
  const invalidRows = parsedRows.filter((r) => r.status === 'invalid').length;
  const duplicateRows = parsedRows.filter((r) => r.status === 'duplicate').length;

  return {
    rows: parsedRows,
    summary: {
      totalRows: parsedRows.length,
      validRows,
      invalidRows,
      duplicateRows,
      emptyRowsSkipped,
      importableRows: validRows,
      missingTaxonomy: {
        categories: Array.from(missingCatSet),
        subjects: Array.from(missingSubMap.values()),
        chapters: Array.from(missingChMap.values()),
      },
    },
  };
}

/**
 * Generates a formula-safe downloadable CSV error report for invalid/duplicate/failed rows.
 */
export function generateErrorReportCSV(
  rows: ParsedCSVQuestionRow[],
  failedOverrides?: ImportFailedRowRecord[]
): string {
  const header = [
    'row_number',
    'status',
    'reason',
    ...CSV_TEMPLATE_COLUMNS,
  ];

  const dataRows: string[][] = [];

  if (failedOverrides && failedOverrides.length > 0) {
    for (const item of failedOverrides) {
      dataRows.push([
        String(item.rowNumber),
        'failed',
        sanitizeCSVExportCell(item.reason),
        ...CSV_TEMPLATE_COLUMNS.map((col) =>
          sanitizeCSVExportCell(item.raw[col] ?? '')
        ),
      ]);
    }
  } else {
    for (const row of rows) {
      if (row.status === 'valid') continue;
      const reason =
        row.status === 'duplicate'
          ? row.duplicateDetail ?? 'Duplicate question detected'
          : row.errors.join(' | ');
      dataRows.push([
        String(row.rowNumber),
        row.status,
        sanitizeCSVExportCell(reason),
        ...CSV_TEMPLATE_COLUMNS.map((col) =>
          sanitizeCSVExportCell(row.raw[col] ?? '')
        ),
      ]);
    }
  }

  return '\uFEFF' + Papa.unparse([header, ...dataRows], { newline: '\r\n' });
}

/**
 * Executes a sequential batched import into the Admin question bank with live progress updates.
 * Prevents duplicate re-inserts by assigning deterministic IDs once and re-checking inside the batch setter.
 */
export async function executeBatchedImport(params: {
  rows: ParsedCSVQuestionRow[];
  duplicateMode: DuplicateHandlingMode;
  batchSize: number;
  existingQuestions: AdminQuestion[];
  insertBatch: (batch: AdminQuestion[]) => {
    insertedIds: string[];
    failed: { id: string; reason: string }[];
  };
  onProgress: (progress: ImportProgressState) => void;
}): Promise<ImportBatchResult> {
  const { rows, duplicateMode, batchSize, existingQuestions, insertBatch, onProgress } =
    params;

  const invalidRows = rows.filter((r) => r.status === 'invalid');
  const duplicateRows = rows.filter((r) => r.status === 'duplicate');
  const candidates =
    duplicateMode === 'import_all'
      ? rows.filter((r) => r.status === 'valid' || r.status === 'duplicate')
      : rows.filter((r) => r.status === 'valid');

  const skippedDuplicatesCount =
    duplicateMode === 'skip' ? duplicateRows.length : 0;
  const invalidSkippedCount = invalidRows.length;

  const totalToProcess = candidates.length;
  const safeBatchSize = Math.max(1, Math.min(250, Math.floor(batchSize)));
  const totalBatches = Math.max(1, Math.ceil(totalToProcess / safeBatchSize));

  const allocatedIds = new Set(existingQuestions.map((q) => q.id));
  const importedIds: string[] = [];
  const failedRows: ImportFailedRowRecord[] = [];
  const nowIso = new Date().toISOString();

  onProgress({
    phase: 'importing',
    total: totalToProcess,
    processed: 0,
    imported: 0,
    skippedDuplicates: skippedDuplicatesCount,
    invalidSkipped: invalidSkippedCount,
    failed: 0,
    percentage: totalToProcess === 0 ? 100 : 0,
    currentBatch: 0,
    totalBatches,
  });

  for (let batchIdx = 0; batchIdx < totalBatches; batchIdx += 1) {
    const start = batchIdx * safeBatchSize;
    const slice = candidates.slice(start, start + safeBatchSize);
    if (slice.length === 0) break;

    const idToRow = new Map<string, ParsedCSVQuestionRow>();
    const records: AdminQuestion[] = [];

    for (const row of slice) {
      if (
        !row.resolvedCategoryId ||
        !row.resolvedSubjectId ||
        !row.resolvedChapterId ||
        !row.correctAnswer
      ) {
        failedRows.push({
          rowNumber: row.rowNumber,
          questionText: row.questionText,
          reason: 'Missing validated taxonomy or correct answer.',
          raw: row.raw,
        });
        continue;
      }

      const id = generateUniqueQuestionId(row.resolvedChapterId, allocatedIds);
      allocatedIds.add(id);
      idToRow.set(id, row);

      records.push({
        id,
        categoryId: row.resolvedCategoryId,
        subjectId: row.resolvedSubjectId,
        chapterId: row.resolvedChapterId,
        questionText: row.questionText,
        questionImage: row.questionImageUrl || undefined,
        options: row.options.map((o) => ({ id: o.id, text: o.text })),
        correctAnswer: row.correctAnswer,
        explanation: row.explanation,
        difficulty: row.difficulty ?? 'medium',
        marks: row.marks,
        negativeMarks: row.negativeMarks,
        status: row.isActive ? 'active' : 'draft',
        questionType: 'MCQ',
        createdSource: 'csv',
        createdAt: nowIso,
        updatedAt: nowIso,
      });
    }

    if (records.length > 0) {
      const outcome = insertBatch(records);
      importedIds.push(...outcome.insertedIds);
      for (const fail of outcome.failed) {
        const matchedRow = idToRow.get(fail.id);
        failedRows.push({
          rowNumber: matchedRow?.rowNumber ?? 0,
          questionText: matchedRow?.questionText ?? fail.id,
          reason: fail.reason,
          raw: matchedRow?.raw ?? {},
        });
      }
    }

    const processed = Math.min(totalToProcess, start + slice.length);
    const pct = totalToProcess > 0 ? Math.round((processed / totalToProcess) * 100) : 100;

    onProgress({
      phase: 'importing',
      total: totalToProcess,
      processed,
      imported: importedIds.length,
      skippedDuplicates: skippedDuplicatesCount,
      invalidSkipped: invalidSkippedCount,
      failed: failedRows.length,
      percentage: pct,
      currentBatch: batchIdx + 1,
      totalBatches,
    });

    // Yield briefly to browser paint loop so the user sees genuine batch-by-batch progress
    await new Promise<void>((resolve) => window.setTimeout(resolve, 45));
  }

  onProgress({
    phase: 'complete',
    total: totalToProcess,
    processed: totalToProcess,
    imported: importedIds.length,
    skippedDuplicates: skippedDuplicatesCount,
    invalidSkipped: invalidSkippedCount,
    failed: failedRows.length,
    percentage: 100,
    currentBatch: totalBatches,
    totalBatches,
  });

  return {
    totalRows: rows.length,
    importedCount: importedIds.length,
    skippedDuplicatesCount,
    invalidSkippedCount,
    failedCount: failedRows.length,
    importedIds,
    failedRows,
    completedAt: new Date().toISOString(),
  };
}
