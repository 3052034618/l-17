import { useState } from 'react';
import { useAssetStore } from '@/store/useAssetStore';
import { StatusBadge } from '@/components/StatusBadge';
import type { HandleStatus } from '@/types';
import {
  Search,
  CheckSquare,
  Square,
  UserPlus,
  MessageSquare,
  Flag,
  ArrowRight,
  ArrowLeft,
  Filter,
  X,
  Users,
  StickyNote,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

const handleStatusOptions: { value: HandleStatus; label: string; color: string }[] = [
  { value: 'pending', label: '待处理', color: 'bg-slate-100 text-slate-600' },
  { value: 'confirmed', label: '已确认', color: 'bg-emerald-50 text-emerald-700' },
  { value: 'verifying', label: '核实中', color: 'bg-sky-50 text-sky-700' },
  { value: 'scrapped', label: '已报废', color: 'bg-rose-50 text-rose-700' },
  { value: 'recorded', label: '已入账', color: 'bg-emerald-50 text-emerald-700' },
  { value: 'transferred', label: '已调拨', color: 'bg-violet-50 text-violet-700' },
];

const reviewers = ['张伟', '李娜', '王强', '刘芳', '陈明', '周杰'];

export default function DiscrepancyPage() {
  const navigate = useNavigate();
  const { matchResults, updateRemark, updateReviewer, updateHandleStatus, batchUpdateRemarks } =
    useAssetStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<HandleStatus | 'all'>('all');
  const [showBatchModal, setShowBatchModal] = useState<'remark' | 'reviewer' | 'status' | null>(null);
  const [batchRemark, setBatchRemark] = useState('');
  const [batchReviewer, setBatchReviewer] = useState('');
  const [batchStatus, setBatchStatus] = useState<HandleStatus>('pending');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRemark, setEditRemark] = useState('');

  const discrepancyResults = matchResults.filter((r) => r.matchType !== 'consistent');

  const filteredResults = discrepancyResults.filter((r) => {
    const matchesSearch =
      searchTerm === '' ||
      r.assetId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.asset?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.reviewer.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || r.handleStatus === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const allSelected =
    filteredResults.length > 0 && filteredResults.every((r) => selectedIds.includes(r.assetId));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredResults.map((r) => r.assetId));
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const handleBatchRemark = () => {
    if (selectedIds.length > 0 && batchRemark.trim()) {
      batchUpdateRemarks(selectedIds, batchRemark);
      setBatchRemark('');
      setShowBatchModal(null);
    }
  };

  const handleBatchReviewer = () => {
    if (selectedIds.length > 0 && batchReviewer) {
      updateReviewer(selectedIds, batchReviewer);
      setBatchReviewer('');
      setShowBatchModal(null);
    }
  };

  const handleBatchStatus = () => {
    if (selectedIds.length > 0) {
      updateHandleStatus(selectedIds, batchStatus);
      setShowBatchModal(null);
    }
  };

  const startEditRemark = (id: string, currentRemark: string) => {
    setEditingId(id);
    setEditRemark(currentRemark);
  };

  const saveEditRemark = (id: string) => {
    updateRemark(id, editRemark);
    setEditingId(null);
    setEditRemark('');
  };

  const statusCounts = handleStatusOptions.reduce((acc, opt) => {
    acc[opt.value] = discrepancyResults.filter((r) => r.handleStatus === opt.value).length;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">差异处理</h2>
        <p className="text-slate-500 mt-1">批量处理差异项，添加备注、分派复核人、标记处理状态</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="搜索资产编号、名称或复核人..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent w-72"
              />
            </div>

            <div className="flex items-center gap-1">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as HandleStatus | 'all')}
                className="text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
              >
                <option value="all">全部状态 ({discrepancyResults.length})</option>
                {handleStatusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label} ({statusCounts[opt.value] || 0})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-500">
              已选 <span className="font-semibold text-slate-700">{selectedIds.length}</span> 项
            </span>
            <button
              onClick={() => setShowBatchModal('remark')}
              disabled={selectedIds.length === 0}
              className={cn(
                'px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors',
                selectedIds.length > 0
                  ? 'bg-sky-50 text-sky-700 hover:bg-sky-100'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed',
              )}
            >
              <StickyNote className="w-4 h-4" />
              批量备注
            </button>
            <button
              onClick={() => setShowBatchModal('reviewer')}
              disabled={selectedIds.length === 0}
              className={cn(
                'px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors',
                selectedIds.length > 0
                  ? 'bg-violet-50 text-violet-700 hover:bg-violet-100'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed',
              )}
            >
              <Users className="w-4 h-4" />
              分派复核
            </button>
            <button
              onClick={() => setShowBatchModal('status')}
              disabled={selectedIds.length === 0}
              className={cn(
                'px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-1.5 transition-colors',
                selectedIds.length > 0
                  ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed',
              )}
            >
              <Flag className="w-4 h-4" />
              标记状态
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                <th className="w-12 px-4 py-3">
                  <button onClick={toggleSelectAll}>
                    {allSelected ? (
                      <CheckSquare className="w-5 h-5 text-sky-500" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-300" />
                    )}
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  资产编号
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  资产名称
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  差异类型
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  所属部门
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  复核人
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  处理状态
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  备注
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredResults.map((result) => {
                const isSelected = selectedIds.includes(result.assetId);
                const isEditing = editingId === result.assetId;

                return (
                  <tr
                    key={result.assetId}
                    className={cn('hover:bg-slate-50 transition-colors', isSelected && 'bg-sky-50')}
                  >
                    <td className="px-4 py-3">
                      <button onClick={() => toggleSelect(result.assetId)}>
                        {isSelected ? (
                          <CheckSquare className="w-5 h-5 text-sky-500" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-300" />
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-sm font-mono text-slate-700">{result.assetId}</td>
                    <td className="px-4 py-3 text-sm text-slate-800 font-medium">
                      {result.asset?.name || result.scanRecord?.assetId || '未知'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge type="match" status={result.matchType} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {result.asset?.department || '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {result.reviewer || (
                        <span className="text-slate-400">未分派</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge type="handle" status={result.handleStatus} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            value={editRemark}
                            onChange={(e) => setEditRemark(e.target.value)}
                            className="flex-1 px-2 py-1 text-sm border border-sky-300 rounded focus:outline-none focus:ring-1 focus:ring-sky-500"
                            autoFocus
                            onKeyDown={(e) => e.key === 'Enter' && saveEditRemark(result.assetId)}
                          />
                          <button
                            onClick={() => saveEditRemark(result.assetId)}
                            className="text-sky-600 hover:text-sky-700 p-1"
                          >
                            ✓
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="text-slate-400 hover:text-slate-600 p-1"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div
                          onClick={() => startEditRemark(result.assetId, result.remark)}
                          className="cursor-pointer group"
                        >
                          {result.remark ? (
                            <span className="text-slate-600">{result.remark}</span>
                          ) : (
                            <span className="text-slate-400 flex items-center gap-1 group-hover:text-sky-500">
                              <MessageSquare className="w-3.5 h-3.5" />
                              点击添加
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredResults.length === 0 && (
          <div className="py-16 text-center">
            <Search className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">暂无差异项</p>
          </div>
        )}
      </div>

      {showBatchModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">
                {showBatchModal === 'remark' && '批量添加备注'}
                {showBatchModal === 'reviewer' && '批量分派复核人'}
                {showBatchModal === 'status' && '批量标记状态'}
              </h3>
              <button
                onClick={() => setShowBatchModal(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-slate-500 mb-4">
              将对 <span className="font-semibold text-slate-700">{selectedIds.length}</span> 项差异执行此操作
            </p>

            {showBatchModal === 'remark' && (
              <div className="mb-6">
                <label className="text-sm font-medium text-slate-700 block mb-2">备注内容</label>
                <textarea
                  value={batchRemark}
                  onChange={(e) => setBatchRemark(e.target.value)}
                  placeholder="输入备注内容..."
                  rows={4}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent resize-none"
                />
              </div>
            )}

            {showBatchModal === 'reviewer' && (
              <div className="mb-6">
                <label className="text-sm font-medium text-slate-700 block mb-2">选择复核人</label>
                <div className="grid grid-cols-3 gap-2">
                  {reviewers.map((person) => (
                    <button
                      key={person}
                      onClick={() => setBatchReviewer(person)}
                      className={cn(
                        'px-3 py-2 rounded-lg text-sm font-medium transition-colors border',
                        batchReviewer === person
                          ? 'bg-sky-50 border-sky-500 text-sky-700'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50',
                      )}
                    >
                      {person}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {showBatchModal === 'status' && (
              <div className="mb-6">
                <label className="text-sm font-medium text-slate-700 block mb-2">选择处理状态</label>
                <div className="grid grid-cols-2 gap-2">
                  {handleStatusOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setBatchStatus(opt.value)}
                      className={cn(
                        'px-3 py-2 rounded-lg text-sm font-medium transition-colors border',
                        batchStatus === opt.value
                          ? 'border-sky-500 ' + opt.color
                          : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50',
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowBatchModal(null)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium transition-colors"
              >
                取消
              </button>
              <button
                onClick={
                  showBatchModal === 'remark'
                    ? handleBatchRemark
                    : showBatchModal === 'reviewer'
                      ? handleBatchReviewer
                      : handleBatchStatus
                }
                className="px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-lg text-sm font-medium transition-colors"
              >
                确认
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mt-8">
        <button
          onClick={() => navigate('/match')}
          className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 rounded-lg font-medium flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          上一步
        </button>
        <button
          onClick={() => navigate('/report')}
          className="px-6 py-2.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white rounded-lg font-medium flex items-center gap-2 shadow-md hover:shadow-lg transition-all"
        >
          下一步：结果输出
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
