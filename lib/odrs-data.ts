export type RequesterCategory = 'student' | 'alumni' | 'rep';

export type RequestStatus = 'processing' | 'ready' | 'claimed';

export type ClaimMethod = 'pickup' | 'courier';

export interface DocumentCatalogItem {
  id: string;
  name: string;
  shortName: string;
  price: number;
  eta: string;
  etaDays: number;
  category: string;
}

export interface DraftDocumentItem {
  id: string;
  catalogId: string;
  name: string;
  price: number;
  eta: string;
  copies: number;
  purpose: string;
}

export interface UploadedRequirement {
  id: string;
  name: string;
  sizeBytes: number;
  sizeLabel: string;
  progress: number;
  status: 'uploading' | 'completed';
  fileType: 'pdf' | 'image';
}

export interface OdrsUser {
  id: string;
  studentNumber: string;
  firstName: string;
  lastName: string;
  fullName: string;
  legalName: string;
  email: string;
  mobile: string;
  campus: string;
  program: string;
  role: RequesterCategory;
  password: string;
}

export interface DocumentRequestRecord {
  id: string;
  referenceNo: string;
  orNumber: string;
  items: DraftDocumentItem[];
  attachments: UploadedRequirement[];
  claimMethod: ClaimMethod;
  courierAddress?: string;
  claimingLocation: string;
  dateFiled: string;
  estRelease: string;
  documentFee: number;
  stampTax: number;
  processingFee: number;
  courierFee: number;
  totalFee: number;
  status: RequestStatus;
  currentStage: 1 | 2 | 3 | 4 | 5; // 1=Submitted, 2=Paid, 3=Verifying, 4=Dry Seal, 5=Release
  stageDates: {
    submitted: string;
    paid: string;
    verifying: string;
    drySeal: string;
    release: string;
  };
  justSubmitted?: boolean;
}

export const PUP_CAMPUSES = [
  'Sta. Mesa, Manila (Main)',
  'Taguig Campus',
  'Quezon City Campus',
  'San Juan Campus',
  'Biñan Campus',
] as const;

export const DOCUMENT_PURPOSES = [
  'Employment',
  'Board Examination',
  'Graduate Studies',
  'Scholarship',
  'Scholarship Renewal',
  'DOST Requirement',
  'Bank Account Opening',
  'Transfer / Credentials',
] as const;

export const DOCUMENT_CATALOG: DocumentCatalogItem[] = [
  {
    id: 'tor',
    name: 'Transcript of Records (TOR)',
    shortName: 'Transcript of Records',
    price: 150,
    eta: '5–7 working days',
    etaDays: 7,
    category: 'Academic Record',
  },
  {
    id: 'cog',
    name: 'Certificate of Grades (COG)',
    shortName: 'Certificate of Grades',
    price: 100,
    eta: '2–3 working days',
    etaDays: 3,
    category: 'Certification',
  },
  {
    id: 'cgmc',
    name: 'Certificate of Good Moral Character',
    shortName: 'Good Moral Character',
    price: 120,
    eta: '3–4 working days',
    etaDays: 4,
    category: 'Certification',
  },
  {
    id: 'coe',
    name: 'Certificate of Enrollment',
    shortName: 'Certificate of Enrollment',
    price: 100,
    eta: '2–3 working days',
    etaDays: 3,
    category: 'Certification',
  },
  {
    id: 'honorable-dismissal',
    name: 'Honorable Dismissal / Transfer Credentials',
    shortName: 'Honorable Dismissal',
    price: 200,
    eta: '7–10 working days',
    etaDays: 10,
    category: 'Transfer',
  },
  {
    id: 'diploma',
    name: 'Diploma Replacement (Certified Copy)',
    shortName: 'Diploma Replacement',
    price: 350,
    eta: '10–14 working days',
    etaDays: 14,
    category: 'Archival',
  },
];

export const DEFAULT_USER: OdrsUser = {
  id: 'usr-juan',
  studentNumber: '2022-04819-MN-0',
  firstName: 'Juan',
  lastName: 'Dela Cruz',
  fullName: 'Juan Dela Cruz',
  legalName: 'Juan Santos Dela Cruz',
  email: 'juan.delacruz@iskolarngbayan.pup.edu.ph',
  mobile: '0917 842 1930',
  campus: 'Sta. Mesa, Manila (Main)',
  program: 'BS Computer Science (CCIS)',
  role: 'student',
  password: 'pup2026iskolar',
};

export const INITIAL_REQUESTS: DocumentRequestRecord[] = [
  {
    id: 'req-0842',
    referenceNo: 'ODRS-2026-0842',
    orNumber: 'OR-2026-885105',
    items: [
      {
        id: 'item-tor-1',
        catalogId: 'tor',
        name: 'Transcript of Records (TOR)',
        price: 150,
        eta: '5–7 working days',
        copies: 2,
        purpose: 'Employment',
      },
    ],
    attachments: [
      {
        id: 'att-1',
        name: 'PUP_Student_ID_2022.pdf',
        sizeBytes: 1468006,
        sizeLabel: '1.4 MB',
        progress: 100,
        status: 'completed',
        fileType: 'pdf',
      },
    ],
    claimMethod: 'pickup',
    claimingLocation: 'South Wing Window 4 • PUP Sta. Mesa',
    dateFiled: 'Nov 27, 2026',
    estRelease: 'Dec 9, 2026',
    documentFee: 300,
    stampTax: 30,
    processingFee: 20,
    courierFee: 0,
    totalFee: 350,
    status: 'processing',
    currentStage: 3,
    stageDates: {
      submitted: 'Nov 27, 2026',
      paid: 'OR Verified',
      verifying: 'In Progress',
      drySeal: 'Pending',
      release: 'Est. Dec 9',
    },
  },
  {
    id: 'req-0791',
    referenceNo: 'ODRS-2026-0791',
    orNumber: 'OR-2026-881420',
    items: [
      {
        id: 'item-cgmc-1',
        catalogId: 'cgmc',
        name: 'Certificate of Good Moral Character',
        price: 120,
        eta: '3–4 working days',
        copies: 1,
        purpose: 'Scholarship Renewal',
      },
    ],
    attachments: [
      {
        id: 'att-2',
        name: 'PUP_Student_ID_2022.pdf',
        sizeBytes: 1468006,
        sizeLabel: '1.4 MB',
        progress: 100,
        status: 'completed',
        fileType: 'pdf',
      },
    ],
    claimMethod: 'pickup',
    claimingLocation: 'South Wing Window 4 • PUP Sta. Mesa',
    dateFiled: 'Nov 21, 2026',
    estRelease: 'Nov 26, 2026',
    documentFee: 120,
    stampTax: 0,
    processingFee: 0,
    courierFee: 0,
    totalFee: 120,
    status: 'ready',
    currentStage: 5,
    stageDates: {
      submitted: 'Nov 21, 2026',
      paid: 'OR Verified',
      verifying: 'Nov 22, 2026',
      drySeal: 'Nov 24, 2026',
      release: 'Ready at Window 4',
    },
  },
  {
    id: 'req-0755',
    referenceNo: 'ODRS-2026-0755',
    orNumber: 'OR-2026-879302',
    items: [
      {
        id: 'item-cog-1',
        catalogId: 'cog',
        name: 'Certificate of Grades (COG)',
        price: 100,
        eta: '2–3 working days',
        copies: 1,
        purpose: 'DOST Requirement',
      },
    ],
    attachments: [
      {
        id: 'att-3',
        name: 'DOST_Endorsement_Form.pdf',
        sizeBytes: 942080,
        sizeLabel: '0.9 MB',
        progress: 100,
        status: 'completed',
        fileType: 'pdf',
      },
    ],
    claimMethod: 'pickup',
    claimingLocation: 'South Wing Window 4 • PUP Sta. Mesa',
    dateFiled: 'Nov 18, 2026',
    estRelease: 'Dec 7, 2026',
    documentFee: 100,
    stampTax: 0,
    processingFee: 0,
    courierFee: 0,
    totalFee: 100,
    status: 'processing',
    currentStage: 2,
    stageDates: {
      submitted: 'Nov 18, 2026',
      paid: 'Awaiting Confirmation',
      verifying: 'Queued',
      drySeal: 'Pending',
      release: 'Est. Dec 7',
    },
  },
  {
    id: 'req-0610',
    referenceNo: 'ODRS-2026-0610',
    orNumber: 'OR-2026-862114',
    items: [
      {
        id: 'item-coe-1',
        catalogId: 'coe',
        name: 'Certificate of Enrollment',
        price: 100,
        eta: '2–3 working days',
        copies: 1,
        purpose: 'Bank Account Opening',
      },
    ],
    attachments: [
      {
        id: 'att-4',
        name: 'Registration_Card_AY2526.pdf',
        sizeBytes: 1153433,
        sizeLabel: '1.1 MB',
        progress: 100,
        status: 'completed',
        fileType: 'pdf',
      },
    ],
    claimMethod: 'pickup',
    claimingLocation: 'South Wing Window 4 • PUP Sta. Mesa',
    dateFiled: 'Oct 14, 2026',
    estRelease: 'Oct 17, 2026',
    documentFee: 100,
    stampTax: 0,
    processingFee: 0,
    courierFee: 0,
    totalFee: 100,
    status: 'claimed',
    currentStage: 5,
    stageDates: {
      submitted: 'Oct 14, 2026',
      paid: 'OR Verified',
      verifying: 'Oct 15, 2026',
      drySeal: 'Oct 16, 2026',
      release: 'Claimed Oct 18',
    },
  },
  {
    id: 'req-0504',
    referenceNo: 'ODRS-2026-0504',
    orNumber: 'OR-2026-841092',
    items: [
      {
        id: 'item-cog-2',
        catalogId: 'cog',
        name: 'Certificate of Grades (COG)',
        price: 100,
        eta: '2–3 working days',
        copies: 1,
        purpose: 'Scholarship',
      },
    ],
    attachments: [
      {
        id: 'att-5',
        name: 'PUP_Student_ID_2022.pdf',
        sizeBytes: 1468006,
        sizeLabel: '1.4 MB',
        progress: 100,
        status: 'completed',
        fileType: 'pdf',
      },
    ],
    claimMethod: 'pickup',
    claimingLocation: 'South Wing Window 4 • PUP Sta. Mesa',
    dateFiled: 'Aug 22, 2026',
    estRelease: 'Aug 25, 2026',
    documentFee: 100,
    stampTax: 0,
    processingFee: 0,
    courierFee: 0,
    totalFee: 100,
    status: 'claimed',
    currentStage: 5,
    stageDates: {
      submitted: 'Aug 22, 2026',
      paid: 'OR Verified',
      verifying: 'Aug 23, 2026',
      drySeal: 'Aug 24, 2026',
      release: 'Claimed Aug 26',
    },
  },
  {
    id: 'req-0412',
    referenceNo: 'ODRS-2026-0412',
    orNumber: 'OR-2026-820341',
    items: [
      {
        id: 'item-coe-2',
        catalogId: 'coe',
        name: 'Certificate of Enrollment',
        price: 100,
        eta: '2–3 working days',
        copies: 1,
        purpose: 'Scholarship',
      },
    ],
    attachments: [
      {
        id: 'att-6',
        name: 'PUP_Student_ID_2022.pdf',
        sizeBytes: 1468006,
        sizeLabel: '1.4 MB',
        progress: 100,
        status: 'completed',
        fileType: 'pdf',
      },
    ],
    claimMethod: 'pickup',
    claimingLocation: 'South Wing Window 4 • PUP Sta. Mesa',
    dateFiled: 'Jun 10, 2026',
    estRelease: 'Jun 13, 2026',
    documentFee: 100,
    stampTax: 0,
    processingFee: 0,
    courierFee: 0,
    totalFee: 100,
    status: 'claimed',
    currentStage: 5,
    stageDates: {
      submitted: 'Jun 10, 2026',
      paid: 'OR Verified',
      verifying: 'Jun 11, 2026',
      drySeal: 'Jun 12, 2026',
      release: 'Claimed Jun 14',
    },
  },
  {
    id: 'req-0298',
    referenceNo: 'ODRS-2026-0298',
    orNumber: 'OR-2026-795018',
    items: [
      {
        id: 'item-cgmc-2',
        catalogId: 'cgmc',
        name: 'Certificate of Good Moral Character',
        price: 120,
        eta: '3–4 working days',
        copies: 1,
        purpose: 'Employment',
      },
    ],
    attachments: [
      {
        id: 'att-7',
        name: 'PUP_Student_ID_2022.pdf',
        sizeBytes: 1468006,
        sizeLabel: '1.4 MB',
        progress: 100,
        status: 'completed',
        fileType: 'pdf',
      },
    ],
    claimMethod: 'pickup',
    claimingLocation: 'South Wing Window 4 • PUP Sta. Mesa',
    dateFiled: 'Mar 19, 2026',
    estRelease: 'Mar 23, 2026',
    documentFee: 120,
    stampTax: 0,
    processingFee: 0,
    courierFee: 0,
    totalFee: 120,
    status: 'claimed',
    currentStage: 5,
    stageDates: {
      submitted: 'Mar 19, 2026',
      paid: 'OR Verified',
      verifying: 'Mar 20, 2026',
      drySeal: 'Mar 21, 2026',
      release: 'Claimed Mar 24',
    },
  },
];

export const INITIAL_DRAFT_ITEMS: DraftDocumentItem[] = [
  {
    id: 'draft-tor-1',
    catalogId: 'tor',
    name: 'Transcript of Records (TOR)',
    price: 150,
    eta: '5–7 working days',
    copies: 2,
    purpose: 'Employment',
  },
];

export const INITIAL_DRAFT_FILES: UploadedRequirement[] = [
  {
    id: 'draft-file-1',
    name: 'PUP_Student_ID_2022.pdf',
    sizeBytes: 1468006,
    sizeLabel: '1.4 MB',
    progress: 100,
    status: 'completed',
    fileType: 'pdf',
  },
];

export const STAMP_TAX_FEE = 30;
export const ONLINE_PROCESSING_FEE = 20;
export const COURIER_DELIVERY_FEE = 180;

export function formatPeso(amount: number): string {
  return `₱${amount.toFixed(2)}`;
}
