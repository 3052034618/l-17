import { useState, useEffect } from 'react';
import { useAssetStore } from '@/store/useAssetStore';
import { StatCard } from '@/components/StatCard';
import { StatusBadge } from '@/components/StatusBadge';
import {
  CheckCircle2,
  AlertTriangle,
  PlusCircle,
  MapPin,
  UserX,
  Layers,
  ChevronDown,
  ChevronRight,
  Search,
  RefreshCw,
  ArrowRight,
  ArrowLeft,
  GitCompare,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { MatchType } from '@/types';
import { formatCurrency, formatNumber } from '@/utils/matcher';
import { cn } from '@/lib/utils';

const tabs: { type: MatchType | 'all'; label: string; icon: React.ElementType; color: string }[] = [
  { type: 'all', label: '全部', icon: Layers, color: 'slate' },
  { type: 'consistent', label: '账实一致', icon: CheckCircle2, color: 'emerald' },
  { type: 'missing', label: '有账无物', icon: AlertTriangle, color: 'rose' },
  { type: 'excess', label: '有物无账', icon: PlusCircle, color: 'amber' },
  { type: 'location_changed', label: '位置变更', icon: MapPin, color: 'sky' },
  { type: 'person_mismatch', label: '责任人不一致', icon: UserX, color: 'violet' },
];

export default function MatchPage() {
  const navigate = useNavigate();
  const { matchResults, isMatched, runMatching, getSummary } = useAssetStore();

  const [activeTab, setActiveTab] = useState<MatchType | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);

  const summary = getSummary();

  useEffect(() => {
    if (!isMatched && matchResults.length === 0) {
      handleRunMatch();
    }
  }, []);

  const handleRunMatch = () => {
    setIsRunning(true);
    setTimeout(() => {
      runMatching();
      setIsRunning(false);
    }, 1000);
  };

  const filteredResults = matchResults.filter((r) => {
    const matchesType = activeTab === 'all' || r.matchType === activeTab;
    const matchesSearch =
      searchTerm === '' ||
      r.assetId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.asset?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.asset?.responsiblePerson.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesSearch;
  });

  const getCount = (type: MatchType | 'all') => {
    if (type === 'all') return matchResults.length;
    return matchResults.filter((r) => r.matchType === type).length;
  };

  const statCards = [
    { title: '账实一致', value: formatNumber(summary.matchedCount), icon: CheckCircle2, color: 'emerald' as const },
    { title: '有账无物', value: formatNumber(summary.missingCount), icon: AlertTriangle, color: 'rose' as const },
    { title: '有物无账', value: formatNumber(summary.excessCount), icon: PlusCircle, color: 'amber' as const },
    { title: '位置变更', value: formatNumber(summary.locationChangedCount), icon: MapPin, color: 'sky' as const },
    { title: '责任人不一致', value: formatNumber(summary.personMismatchCount), icon: UserX, color: 'violet' as const },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">盘点匹配</h2>
          <p className="text-slate-500 mt-1">自动识别资产账实差异，分类展示匹配结果</p>
        </div>
        <button
          onClick={handleRunMatch}
          disabled={isRunning}
          className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-50"
        >
          <RefreshCw className={cn('w-4 h-4', isRunning && 'animate-spin')} />
          重新匹配
        </button>
      </div>

      {isRunning ? (
        <div className="bg-white rounded-xl border border-slate-200 p-16 flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-sky-50 flex items-center justify-center mb-4">
            <GitCompare className="w-8 h-8 text-sky-500 animate-pulse" />
          </div>
          <p className="text-lg font-semibold text-slate-700">正在执行匹配...</p>
          <p className="text-sm text-slate-500 mt-1">根据配置规则对比资产台账与盘点记录</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
            {statCards.map((card) => (
              <StatCard key={card.title} {...card} />
            ))}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.type;
                  return (
                    <button
                      key={tab.type}
                      onClick={() => setActiveTab(tab.type)}
                      className={cn(
                        'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors',
                        isActive
                          ? 'bg-sky-50 text-sky-700'
                          : 'text-slate-600 hover:bg-slate-100',
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      {tab.label}
                      <span
                        className={cn(
                          'px-1.5 py-0.5 text-xs rounded-full',
                          isActive ? 'bg-sky-100 text-sky-700' : 'bg-slate-100 text-slate-500',
                        )}
                      >
                        {getCount(tab.type)}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="搜索资产编号或名称..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent w-60"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="w-10 px-4 py-3"></th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      资产编号
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      资产名称
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      位置
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      责任人
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      账面原值
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      匹配状态
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredResults.map((result) => {
                    const isExpanded = expandedId === result.assetId;
                    return (
                      <>
                        <tr
                          key={result.assetId}
                          onClick={() => setExpandedId(isExpanded ? null : result.assetId)}
                          className="hover:bg-slate-50 cursor-pointer transition-colors"
                        >
                          <td className="px-4 py-3">
                            {isExpanded ? (
                              <ChevronDown className="w-4 h-4 text-slate-400" />
                            ) : (
                              <ChevronRight className="w-4 h-4 text-slate-400" />
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm font-mono text-slate-700">{result.assetId}</td>
                          <td className="px-4 py-3 text-sm text-slate-800 font-medium">
                            {result.asset?.name || result.scanRecord?.assetId || '未知'}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-600">
                            {result.locationDiff ? (
                              <div>
                                <span className="text-rose-500 line-through">{result.locationDiff.ledger}</span>
                                <span className="mx-1 text-slate-400">→</span>
                                <span className="text-emerald-600">{result.locationDiff.actual}</span>
                              </div>
                            ) : (
                              result.asset?.location || result.scanRecord?.scanLocation || '-'
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-600">
                            {result.personDiff ? (
                              <div>
                                <span className="text-rose-500 line-through">{result.personDiff.ledger}</span>
                                <span className="mx-1 text-slate-400">→</span>
                                <span className="text-emerald-600">{result.personDiff.actual}</span>
                              </div>
                            ) : (
                              result.asset?.responsiblePerson || '-'
                            )}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-800 font-medium">
                            {result.asset ? formatCurrency(result.asset.originalValue) : '-'}
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge type="match" status={result.matchType} size="sm" />
                          </td>
                        </tr>
                        {isExpanded && (
                          <tr className="bg-slate-50">
                            <td colSpan={7} className="px-8 py-4">
                              <div className="grid grid-cols-2 gap-6">
                                <div className="bg-white rounded-lg border border-slate-200 p-4">
                                  <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-sky-500"></span>
                                    台账信息
                                  </h4>
                                  {result.asset ? (
                                    <div className="space-y-2 text-sm">
                                      <div className="flex justify-between">
                                        <span className="text-slate-500">资产编号</span>
                                        <span className="font-mono text-slate-700">{result.asset.id}</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-slate-500">资产名称</span>
                                        <span className="text-slate-700">{result.asset.name}</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-slate-500">所在位置</span>
                                        <span className="text-slate-700">{result.asset.location}</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-slate-500">责任人</span>
                                        <span className="text-slate-700">{result.asset.responsiblePerson}</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-slate-500">所属部门</span>
                                        <span className="text-slate-700">{result.asset.department}</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-slate-500">账面原值</span>
                                        <span className="text-slate-700">{formatCurrency(result.asset.originalValue)}</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-slate-500">累计折旧</span>
                                        <span className="text-slate-700">{formatCurrency(result.asset.accumulatedDepreciation)}</span>
                                      </div>
                                    </div>
                                  ) : (
                                    <p className="text-sm text-rose-500">台账中无此资产记录</p>
                                  )}
                                </div>
                                <div className="bg-white rounded-lg border border-slate-200 p-4">
                                  <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                                    盘点记录
                                  </h4>
                                  {result.scanRecord ? (
                                    <div className="space-y-2 text-sm">
                                      <div className="flex justify-between">
                                        <span className="text-slate-500">资产编号</span>
                                        <span className="font-mono text-slate-700">{result.scanRecord.assetId}</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-slate-500">扫码位置</span>
                                        <span className="text-slate-700">{result.scanRecord.scanLocation}</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-slate-500">扫码时间</span>
                                        <span className="text-slate-700">{result.scanRecord.scanTime}</span>
                                      </div>
                                      <div className="flex justify-between">
                                        <span className="text-slate-500">扫码人</span>
                                        <span className="text-slate-700">{result.scanRecord.scanner}</span>
                                      </div>
                                    </div>
                                  ) : (
                                    <p className="text-sm text-rose-500">盘点记录中无此资产</p>
                                  )}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {filteredResults.length === 0 && (
              <div className="py-16 text-center">
                <Search className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500">暂无匹配结果</p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-between mt-8">
            <button
              onClick={() => navigate('/rules')}
              className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 rounded-lg font-medium flex items-center gap-2 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              上一步
            </button>
            <button
              onClick={() => navigate('/discrepancy')}
              className="px-6 py-2.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white rounded-lg font-medium flex items-center gap-2 shadow-md hover:shadow-lg transition-all"
            >
              下一步：差异处理
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
