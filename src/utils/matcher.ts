import type { Asset, ScanRecord, MatchResult, MatchRules, MatchType } from '@/types';

export function normalizeAssetId(id: string, rules: MatchRules): string {
  let normalized = id;

  if (rules.trimSpaces) {
    normalized = normalized.replace(/\s+/g, '');
  }

  if (rules.caseInsensitive) {
    normalized = normalized.toUpperCase();
  }

  for (const prefix of rules.ignorePrefixes) {
    if (normalized.startsWith(prefix.toUpperCase())) {
      normalized = normalized.slice(prefix.length);
      break;
    }
  }

  for (const suffix of rules.ignoreSuffixes) {
    if (normalized.endsWith(suffix.toUpperCase())) {
      normalized = normalized.slice(0, -suffix.length);
      break;
    }
  }

  return normalized;
}

export function normalizeLocation(location: string, rules: MatchRules): string {
  let normalized = location.trim();

  if (rules.caseInsensitive) {
    normalized = normalized.toUpperCase();
  }

  for (const [alias, standard] of Object.entries(rules.locationAliases)) {
    const aliasUpper = alias.toUpperCase();
    if (normalized.includes(aliasUpper)) {
      normalized = normalized.replace(aliasUpper, standard.toUpperCase());
    }
  }

  return normalized;
}

function matchesPerson(
  ledgerPerson: string,
  scanPerson: string,
  departmentMembers: string[],
  mode: string,
): boolean {
  if (!ledgerPerson || !scanPerson) return false;

  const ledger = ledgerPerson.trim();
  const actual = scanPerson.trim();

  switch (mode) {
    case 'exact':
      return ledger === actual;
    case 'fuzzy':
      return ledger.includes(actual) || actual.includes(ledger);
    case 'department':
      return departmentMembers.some(
        (m) => m.trim() === ledger || m.trim() === actual,
      );
    default:
      return ledger === actual;
  }
}

export function performMatching(
  assets: Asset[],
  scanRecords: ScanRecord[],
  rules: MatchRules,
  departmentMembers: Record<string, string[]> = {},
): MatchResult[] {
  const results: MatchResult[] = [];

  const assetMap = new Map<string, Asset>();
  for (const asset of assets) {
    const normalizedId = normalizeAssetId(asset.id, rules);
    assetMap.set(normalizedId, asset);
  }

  const scannedMap = new Map<string, ScanRecord>();
  for (const record of scanRecords) {
    const normalizedId = normalizeAssetId(record.assetId, rules);
    scannedMap.set(normalizedId, record);
  }

  const allIds = new Set([...assetMap.keys(), ...scannedMap.keys()]);

  for (const normalizedId of allIds) {
    const asset = assetMap.get(normalizedId);
    const scanRecord = scannedMap.get(normalizedId);

    let matchType: MatchType;
    let locationDiff: MatchResult['locationDiff'] | undefined;
    let personDiff: MatchResult['personDiff'] | undefined;

    if (asset && scanRecord) {
      const locLedger = normalizeLocation(asset.location, rules);
      const locActual = normalizeLocation(scanRecord.scanLocation, rules);
      const locationMatch = locLedger === locActual;

      const members = departmentMembers[asset.department] || [];
      const personMatch = matchesPerson(
        asset.responsiblePerson,
        scanRecord.scanner,
        members,
        rules.personMatchMode,
      );

      if (locationMatch && personMatch) {
        matchType = 'consistent';
      } else if (!locationMatch && !personMatch) {
        matchType = 'multiple_mismatch';
        locationDiff = { ledger: asset.location, actual: scanRecord.scanLocation };
        personDiff = { ledger: asset.responsiblePerson, actual: scanRecord.scanner };
      } else if (!locationMatch) {
        matchType = 'location_changed';
        locationDiff = { ledger: asset.location, actual: scanRecord.scanLocation };
      } else {
        matchType = 'person_mismatch';
        personDiff = { ledger: asset.responsiblePerson, actual: scanRecord.scanner };
      }
    } else if (asset && !scanRecord) {
      matchType = 'missing';
    } else {
      matchType = 'excess';
    }

    results.push({
      assetId: asset?.id || scanRecord?.assetId || normalizedId,
      asset,
      scanRecord,
      matchType,
      remark: '',
      reviewer: '',
      handleStatus: 'pending',
      handleTime: null,
      locationDiff,
      personDiff,
    });
  }

  return results;
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 2,
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('zh-CN').format(value);
}
