export const GATE_ARCHIVE_PDF_URL =
  './assets/aistudio/GATE_CS_2016_to_2026_All_17_Papers_6237a4e4.pdf';

export const GATE_ARCHIVE_TOTAL_PAGES = 658;
export const GATE_ARCHIVE_TOTAL_PAPERS = 17;

export interface GateArchivePaper {
  id: string;
  year: number;
  label: string;
  session: string;
  institute: string;
  hasOfficialKey: boolean;
  dividerPage: number;
  startPage: number;
  endPage: number;
}

export const GATE_ARCHIVE_PAPERS: GateArchivePaper[] = [
  {
    id: '2016-s1',
    year: 2016,
    label: 'GATE CS 2016 Set-1',
    session: 'Set 1',
    institute: 'IISc Bengaluru',
    hasOfficialKey: true,
    dividerPage: 3,
    startPage: 4,
    endPage: 25,
  },
  {
    id: '2016-s2',
    year: 2016,
    label: 'GATE CS 2016 Set-2',
    session: 'Set 2',
    institute: 'IISc Bengaluru',
    hasOfficialKey: true,
    dividerPage: 26,
    startPage: 27,
    endPage: 49,
  },
  {
    id: '2017-s1',
    year: 2017,
    label: 'GATE CS 2017 Session 1',
    session: 'Session 1',
    institute: 'IIT Roorkee',
    hasOfficialKey: false,
    dividerPage: 50,
    startPage: 51,
    endPage: 77,
  },
  {
    id: '2017-s2',
    year: 2017,
    label: 'GATE CS 2017 Session 2',
    session: 'Session 2',
    institute: 'IIT Roorkee',
    hasOfficialKey: true,
    dividerPage: 78,
    startPage: 79,
    endPage: 105,
  },
  {
    id: '2018',
    year: 2018,
    label: 'GATE CS 2018',
    session: 'Single Set',
    institute: 'IIT Guwahati',
    hasOfficialKey: true,
    dividerPage: 106,
    startPage: 107,
    endPage: 132,
  },
  {
    id: '2019',
    year: 2019,
    label: 'GATE CS 2019',
    session: 'Single Set',
    institute: 'IIT Madras',
    hasOfficialKey: true,
    dividerPage: 133,
    startPage: 134,
    endPage: 152,
  },
  {
    id: '2020',
    year: 2020,
    label: 'GATE CS 2020',
    session: 'Single Set',
    institute: 'IIT Delhi',
    hasOfficialKey: true,
    dividerPage: 153,
    startPage: 154,
    endPage: 171,
  },
  {
    id: '2021-s1',
    year: 2021,
    label: 'GATE CS 2021 Session 1',
    session: 'Session 1',
    institute: 'IIT Bombay',
    hasOfficialKey: true,
    dividerPage: 172,
    startPage: 173,
    endPage: 216,
  },
  {
    id: '2021-s2',
    year: 2021,
    label: 'GATE CS 2021 Session 2',
    session: 'Session 2',
    institute: 'IIT Bombay',
    hasOfficialKey: true,
    dividerPage: 217,
    startPage: 218,
    endPage: 264,
  },
  {
    id: '2022',
    year: 2022,
    label: 'GATE CS 2022',
    session: 'Single Set',
    institute: 'IIT Kharagpur',
    hasOfficialKey: false,
    dividerPage: 265,
    startPage: 266,
    endPage: 306,
  },
  {
    id: '2023',
    year: 2023,
    label: 'GATE CS 2023',
    session: 'Single Set',
    institute: 'IIT Kanpur',
    hasOfficialKey: false,
    dividerPage: 307,
    startPage: 308,
    endPage: 376,
  },
  {
    id: '2024-cs1',
    year: 2024,
    label: 'GATE CS 2024 Set 1 (CS1)',
    session: 'CS1',
    institute: 'IISc Bengaluru',
    hasOfficialKey: false,
    dividerPage: 377,
    startPage: 378,
    endPage: 413,
  },
  {
    id: '2024-cs2',
    year: 2024,
    label: 'GATE CS 2024 Set 2 (CS2)',
    session: 'CS2',
    institute: 'IISc Bengaluru',
    hasOfficialKey: false,
    dividerPage: 414,
    startPage: 415,
    endPage: 454,
  },
  {
    id: '2025-cs1',
    year: 2025,
    label: 'GATE CS 2025 Set 1 (CS1)',
    session: 'CS1',
    institute: 'IIT Roorkee',
    hasOfficialKey: false,
    dividerPage: 455,
    startPage: 456,
    endPage: 519,
  },
  {
    id: '2025-cs2',
    year: 2025,
    label: 'GATE CS 2025 Set 2 (CS2)',
    session: 'CS2',
    institute: 'IIT Roorkee',
    hasOfficialKey: false,
    dividerPage: 520,
    startPage: 521,
    endPage: 568,
  },
  {
    id: '2026-cs1',
    year: 2026,
    label: 'GATE CS 2026 Set 1 (CS1)',
    session: 'CS1',
    institute: 'IIT Guwahati',
    hasOfficialKey: false,
    dividerPage: 569,
    startPage: 570,
    endPage: 615,
  },
  {
    id: '2026-cs2',
    year: 2026,
    label: 'GATE CS 2026 Set 2 (CS2)',
    session: 'CS2',
    institute: 'IIT Guwahati',
    hasOfficialKey: false,
    dividerPage: 616,
    startPage: 617,
    endPage: 658,
  },
];

export function getArchivePageUrl(page: number): string {
  const safePage = Math.max(1, Math.min(GATE_ARCHIVE_TOTAL_PAGES, Math.round(page)));
  return `${GATE_ARCHIVE_PDF_URL}#page=${safePage}`;
}
