import type { AdminActivityEntry, SampleStudentRecord } from '../types/admin';

/**
 * Sample student records strictly for Phase 4 frontend demonstration.
 * Clearly separated from real local quiz attempts stored in browser storage.
 */
export const SAMPLE_STUDENTS: SampleStudentRecord[] = [
  {
    id: 'STU-SAMPLE-001',
    name: 'Aarav Shrestha',
    email: 'aarav.sample@example.com',
    categoryId: 'ioe-entrance',
    categoryName: 'IOE Entrance',
    attemptsCount: 14,
    averageScore: 81,
    status: 'Active',
    joinedDate: 'Oct 12, 2026',
    isSample: true,
    recentAttempts: [
      {
        id: 'SMP-ATT-101',
        quizName: 'Limits, Continuity & Derivatives',
        subject: 'Mathematics',
        scoreLabel: '9 / 10',
        percentage: 90,
        date: 'Dec 17, 2026',
        status: 'Submitted',
      },
      {
        id: 'SMP-ATT-098',
        quizName: 'Vectors & 3D Geometry',
        subject: 'Mathematics',
        scoreLabel: '7 / 10',
        percentage: 70,
        date: 'Dec 13, 2026',
        status: 'Submitted',
      },
    ],
  },
  {
    id: 'STU-SAMPLE-002',
    name: 'Srijana Adhikari',
    email: 'srijana.sample@example.com',
    categoryId: 'cee-entrance',
    categoryName: 'CEE Entrance',
    attemptsCount: 18,
    averageScore: 86,
    status: 'Active',
    joinedDate: 'Sep 28, 2026',
    isSample: true,
    recentAttempts: [
      {
        id: 'SMP-ATT-205',
        quizName: 'Cell Biology & Biomolecules',
        subject: 'Biology',
        scoreLabel: '11 / 12',
        percentage: 92,
        date: 'Dec 16, 2026',
        status: 'Submitted',
      },
      {
        id: 'SMP-ATT-199',
        quizName: 'Genetics & Molecular Inheritance',
        subject: 'Biology',
        scoreLabel: '8 / 10',
        percentage: 80,
        date: 'Dec 10, 2026',
        status: 'Timed Out',
      },
    ],
  },
  {
    id: 'STU-SAMPLE-003',
    name: 'Bibek Gurung',
    email: 'bibek.sample@example.com',
    categoryId: 'class-11',
    categoryName: 'Class 11',
    attemptsCount: 9,
    averageScore: 68,
    status: 'Active',
    joinedDate: 'Nov 03, 2026',
    isSample: true,
    recentAttempts: [
      {
        id: 'SMP-ATT-304',
        quizName: 'Physical Quantities & Dimensions',
        subject: 'Physics',
        scoreLabel: '4 / 6',
        percentage: 67,
        date: 'Dec 15, 2026',
        status: 'Submitted',
      },
    ],
  },
  {
    id: 'STU-SAMPLE-004',
    name: 'Pratiksha Karki',
    email: 'pratiksha.sample@example.com',
    categoryId: 'class-12',
    categoryName: 'Class 12',
    attemptsCount: 6,
    averageScore: 74,
    status: 'Inactive',
    joinedDate: 'Aug 21, 2026',
    isSample: true,
    recentAttempts: [
      {
        id: 'SMP-ATT-402',
        quizName: 'Rotational Dynamics',
        subject: 'Physics',
        scoreLabel: '8 / 11',
        percentage: 73,
        date: 'Dec 08, 2026',
        status: 'Submitted',
      },
    ],
  },
  {
    id: 'STU-SAMPLE-005',
    name: 'Nischal Tamang',
    email: 'nischal.sample@example.com',
    categoryId: 'class-11',
    categoryName: 'Class 11',
    attemptsCount: 11,
    averageScore: 77,
    status: 'Active',
    joinedDate: 'Oct 30, 2026',
    isSample: true,
    recentAttempts: [
      {
        id: 'SMP-ATT-511',
        quizName: 'Foundation & Mole Concept',
        subject: 'Chemistry',
        scoreLabel: '8 / 10',
        percentage: 80,
        date: 'Dec 14, 2026',
        status: 'Submitted',
      },
    ],
  },
];

/**
 * Sample baseline activity shown only when real local activity logs are empty.
 */
export const SAMPLE_ADMIN_ACTIVITY: AdminActivityEntry[] = [
  {
    id: 'sample-act-1',
    type: 'question',
    title: 'Sample bank seeded with verified Class 11–12, IOE & CEE MCQs',
    meta: 'Initial seed · Local storage demo',
    timestamp: 'Dec 19, 2026',
    source: 'sample',
  },
  {
    id: 'sample-act-2',
    type: 'chapter',
    title: 'Class 11 Physics chapters aligned with NEB syllabus order',
    meta: 'Sample record · 9 chapters',
    timestamp: 'Dec 18, 2026',
    source: 'sample',
  },
  {
    id: 'sample-act-3',
    type: 'settings',
    title: 'Default marking scheme set to +1 correct / 0 incorrect',
    meta: 'Sample record · Quiz settings',
    timestamp: 'Dec 17, 2026',
    source: 'sample',
  },
];
