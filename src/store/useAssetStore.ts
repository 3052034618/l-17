import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Asset,
  ScanRecord,
  Department,
  MatchRules,
  MatchResult,
  HandleStatus,
  ReportSummary,
  DepartmentStat,
} from '@/types';
import { mockAssets, mockScanRecords, mockDepartments, defaultRules } from '@/utils/mockData';
import { performMatching } from '@/utils/matcher';

interface AssetState {
  assets: Asset[];
  scanRecords: ScanRecord[];
  departments: Department[];
  rules: MatchRules;
  matchResults: MatchResult[];
  isMatched: boolean;
  currentStep: number;

  setAssets: (assets: Asset[]) => void;
  setScanRecords: (records: ScanRecord[]) => void;
  setDepartments: (depts: Department[]) => void;
  setRules: (rules: MatchRules) => void;
  setCurrentStep: (step: number) => void;

  runMatching: () => void;

  updateRemark: (assetId: string, remark: string) => void;
  updateReviewer: (assetIds: string[], reviewer: string) => void;
  updateHandleStatus: (assetIds: string[], status: HandleStatus) => void;
  batchUpdateRemarks: (assetIds: string[], remark: string) => void;

  getSummary: () => ReportSummary;
  getDepartmentStats: () => DepartmentStat[];
  getPendingItems: () => MatchResult[];

  loadMockData: () => void;
  resetAll: () => void;
}

export const useAssetStore = create<AssetState>()(
  persist(
    (set, get) => ({
      assets: [],
      scanRecords: [],
      departments: [],
      rules: defaultRules,
      matchResults: [],
      isMatched: false,
      currentStep: 0,

      setAssets: (assets) => set({ assets, isMatched: false }),
      setScanRecords: (scanRecords) => set({ scanRecords, isMatched: false }),
      setDepartments: (departments) => set({ departments, isMatched: false }),
      setRules: (rules) => set({ rules, isMatched: false }),
      setCurrentStep: (currentStep) => set({ currentStep }),

      runMatching: () => {
        const { assets, scanRecords, rules, departments } = get();

        const deptMembers: Record<string, string[]> = {};
        for (const dept of departments) {
          deptMembers[dept.name] = dept.members;
        }

        const results = performMatching(assets, scanRecords, rules, deptMembers);
        set({ matchResults: results, isMatched: true });
      },

      updateRemark: (assetId, remark) =>
        set((state) => ({
          matchResults: state.matchResults.map((r) =>
            r.assetId === assetId ? { ...r, remark } : r,
          ),
        })),

      updateReviewer: (assetIds, reviewer) =>
        set((state) => ({
          matchResults: state.matchResults.map((r) =>
            assetIds.includes(r.assetId) ? { ...r, reviewer } : r,
          ),
        })),

      updateHandleStatus: (assetIds, status) =>
        set((state) => ({
          matchResults: state.matchResults.map((r) =>
            assetIds.includes(r.assetId)
              ? { ...r, handleStatus: status, handleTime: new Date().toISOString() }
              : r,
          ),
        })),

      batchUpdateRemarks: (assetIds, remark) =>
        set((state) => ({
          matchResults: state.matchResults.map((r) =>
            assetIds.includes(r.assetId) ? { ...r, remark } : r,
          ),
        })),

      getSummary: () => {
        const { matchResults, assets } = get();

        const totalAssets = assets.length;
        const totalValue = assets.reduce((sum, a) => sum + a.originalValue, 0);

        let matchedCount = 0;
        let missingCount = 0;
        let excessCount = 0;
        let locationChangedCount = 0;
        let personMismatchCount = 0;
        let multipleMismatchCount = 0;
        let handledCount = 0;
        let pendingCount = 0;

        for (const r of matchResults) {
          switch (r.matchType) {
            case 'consistent':
              matchedCount++;
              break;
            case 'missing':
              missingCount++;
              break;
            case 'excess':
              excessCount++;
              break;
            case 'location_changed':
              locationChangedCount++;
              break;
            case 'person_mismatch':
              personMismatchCount++;
              break;
            case 'multiple_mismatch':
              multipleMismatchCount++;
              break;
          }

          if (r.handleStatus === 'pending') {
            pendingCount++;
          } else {
            handledCount++;
          }
        }

        const matchRate = totalAssets > 0 ? (matchedCount / totalAssets) * 100 : 0;

        return {
          totalAssets,
          totalValue,
          matchedCount,
          missingCount,
          excessCount,
          locationChangedCount,
          personMismatchCount,
          multipleMismatchCount,
          matchRate,
          handledCount,
          pendingCount,
        };
      },

      getDepartmentStats: () => {
        const { matchResults } = get();
        const statsMap = new Map<string, DepartmentStat>();

        for (const r of matchResults) {
          const dept = r.asset?.department || '未知部门';
          if (!statsMap.has(dept)) {
            statsMap.set(dept, {
              department: dept,
              totalAssets: 0,
              totalValue: 0,
              consistentCount: 0,
              missingCount: 0,
              excessCount: 0,
              discrepancyCount: 0,
            });
          }

          const stat = statsMap.get(dept)!;
          stat.totalAssets++;
          if (r.asset) {
            stat.totalValue += r.asset.originalValue;
          }

          switch (r.matchType) {
            case 'consistent':
              stat.consistentCount++;
              break;
            case 'missing':
              stat.missingCount++;
              stat.discrepancyCount++;
              break;
            case 'excess':
              stat.excessCount++;
              stat.discrepancyCount++;
              break;
            case 'location_changed':
            case 'person_mismatch':
            case 'multiple_mismatch':
              stat.discrepancyCount++;
              break;
          }
        }

        return Array.from(statsMap.values()).sort((a, b) => b.totalAssets - a.totalAssets);
      },

      getPendingItems: () => {
        const { matchResults } = get();
        return matchResults.filter((r) => r.handleStatus === 'pending');
      },

      loadMockData: () => {
        set({
          assets: mockAssets,
          scanRecords: mockScanRecords,
          departments: mockDepartments,
          rules: defaultRules,
          isMatched: false,
        });
      },

      resetAll: () => {
        set({
          assets: [],
          scanRecords: [],
          departments: [],
          rules: defaultRules,
          matchResults: [],
          isMatched: false,
          currentStep: 0,
        });
      },
    }),
    {
      name: 'asset-inventory-store',
    },
  ),
);
