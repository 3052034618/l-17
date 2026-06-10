export type MatchType =
  | 'consistent'
  | 'missing'
  | 'excess'
  | 'location_changed'
  | 'person_mismatch'
  | 'multiple_mismatch';

export type HandleStatus =
  | 'pending'
  | 'confirmed'
  | 'verifying'
  | 'scrapped'
  | 'recorded'
  | 'transferred';

export type PersonMatchMode = 'exact' | 'fuzzy' | 'department';

export interface Asset {
  id: string;
  name: string;
  category: string;
  location: string;
  responsiblePerson: string;
  department: string;
  originalValue: number;
  accumulatedDepreciation: number;
  purchaseDate: string;
  status: string;
  specification?: string;
}

export interface ScanRecord {
  id: string;
  assetId: string;
  scanLocation: string;
  scanTime: string;
  scanner: string;
}

export interface Department {
  code: string;
  name: string;
  parentCode: string | null;
  manager: string;
  members: string[];
}

export interface MatchResult {
  assetId: string;
  asset?: Asset;
  scanRecord?: ScanRecord;
  matchType: MatchType;
  remark: string;
  reviewer: string;
  handleStatus: HandleStatus;
  handleTime: string | null;
  locationDiff?: {
    ledger: string;
    actual: string;
  };
  personDiff?: {
    ledger: string;
    actual: string;
  };
}

export interface MatchRules {
  caseInsensitive: boolean;
  trimSpaces: boolean;
  ignorePrefixes: string[];
  ignoreSuffixes: string[];
  locationAliases: Record<string, string>;
  personMatchMode: PersonMatchMode;
  depreciationYears: number;
  salvageRate: number;
}

export interface ImportStatus {
  assets: boolean;
  scanRecords: boolean;
  departments: boolean;
}

export interface ReportSummary {
  totalAssets: number;
  totalValue: number;
  matchedCount: number;
  missingCount: number;
  excessCount: number;
  locationChangedCount: number;
  personMismatchCount: number;
  multipleMismatchCount: number;
  matchRate: number;
  handledCount: number;
  pendingCount: number;
}

export interface DepartmentStat {
  department: string;
  totalAssets: number;
  totalValue: number;
  consistentCount: number;
  missingCount: number;
  excessCount: number;
  discrepancyCount: number;
}
