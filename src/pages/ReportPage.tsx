import { useState } from 'react';
import { useAssetStore } from '@/store/useAssetStore';
import { StatCard } from '@/components/StatCard';
import { StatusBadge } from '@/components/StatusBadge';
import {
  BarChart3,
  PieChart,
  ListTodo,
  Download,
  FileText,
  Building2,
  Clock,
  TrendingUp,
  ChevronDown,
  ChevronRight,
  ArrowLeft,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatCurrency, formatNumber } from '@/utils/matcher';
import { cn } from '@/lib/utils';

type ReportTab = 'summary' | 'department' | 'pending';

export default function ReportPage() {
  const navigate = useNavigate();
  const { getSummary, getDepartmentStats, getPendingItems, matchResults } = useAssetStore();

  const [activeTab, setActiveTab] = useState<ReportTab>('summary');
  const [expandedDept, setExpandedDept] = useState<string | null>(null);

  const summary = getSummary();
  const deptStats = getDepartmentStats();
  const pendingItems = getPendingItems();

  const tabs = [
    { id: 'summary' as const, label: '盘点汇总', icon: BarChart3 },
    { id: 'department' as const, label: '部门差异表', icon: Building2 },
    { id: 'pending' as const, label: '待追踪清单', icon: ListTodo },
  ];

  const handleExport = () => {
    alert('导出功能：在实际项目中会生成 Excel 文件下载');
  };

  const matchRatePercent = summary.matchRate.toFixed(1);

  const chartData = [
    { label: '账实一致', value: summary.matchedCount, color: 'bg-emerald-500' },
    { label: '有账无物', value: summary.missingCount, color: 'bg-rose-500' },
    { label: '有物无账', value: summary.excessCount, color: 'bg-amber-500' },
    { label: '位置变更', value: summary.locationChangedCount, color: 'bg-sky-500' },
    { label: '责任人不一致', value: summary.personMismatchCount, color: 'bg-violet-500' },
  ];

  const totalChartValue = chartData.reduce((s, d) => s + d.value, 0) || 1;

  const statCards = [
    { title: '资产总数', value: formatNumber(summary.totalAssets), icon: FileText, color: 'sky' as const },
    {
      title: '账面原值',
      value: formatCurrency(summary.totalValue),
      icon: TrendingUp,
      color: 'violet' as const,
    },
    { title: '账实一致', value: formatNumber(summary.matchedCount), icon: CheckCircle2, color: 'emerald' as const },
    { title: '差异项数', value: formatNumber(summary.totalAssets - summary.matchedCount + summary.excessCount), icon: AlertTriangle, color: 'amber' as const },
    { title: '匹配率', value: `${matchRatePercent}%`, icon: PieChart, color: 'sky' as const },
    { title: '待处理', value: formatNumber(summary.pendingCount), icon: Clock, color: 'rose' as const },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">结果输出</h2>
          <p className="text-slate-500 mt-1">生成盘点报告，按部门统计差异，导出待追踪清单</p>
        </div>
        <button
          onClick={handleExport}
          className="px-5 py-2.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white rounded-lg font-medium flex items-center gap-2 shadow-md hover:shadow-lg transition-all"
        >
          <Download className="w-4 h-4" />
          导出报告
        </button>
      </div>

      <div className="flex items-center gap-2 mb-6 border-b border-slate-200">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 -mb-px transition-colors',
                isActive
                  ? 'border-sky-500 text-sky-700'
                  : 'border-transparent text-slate-500 hover:text-slate-700',
              )}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'summary' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {statCards.map((card) => (
              <StatCard key={card.title} {...card} />
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <h3 className="font-semibold text-slate-800 mb-6 flex items-center gap-2">
                <PieChart className="w-5 h-5 text-sky-500" />
                差异分布
              </h3>

              <div className="flex items-center gap-8">
                <div className="relative w-40 h-40">
                  <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                    {(() => {
                      let cumulativePercent = 0;
                      const colors = ['#10b981', '#ef4444', '#f59e0b', '#0ea5e9', '#8b5cf6'];
                      return chartData.map((item, index) => {
                        const percent = (item.value / totalChartValue) * 100;
                        const strokeDasharray = `${percent} ${100 - percent}`;
                        const strokeDashoffset = -cumulativePercent;
                        cumulativePercent += percent;
                        return (
                          <circle
                            key={item.label}
                            cx="18"
                            cy="18"
                            r="15.9155"
                            fill="transparent"
                            stroke={colors[index]}
                            strokeWidth="3.5"
                            strokeDasharray={strokeDasharray}
                            strokeDashoffset={strokeDashoffset}
                          />
                        );
                      });
                    })()}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <p className="text-2xl font-bold text-slate-800">{matchRatePercent}%</p>
                    <p className="text-xs text-slate-500">匹配率</p>
                  </div>
                </div>

                <div className="flex-1 space-y-3">
                  {chartData.map((item) => (
                    <div key={item.label} className="flex items-center gap-3">
                      <div className={cn('w-3 h-3 rounded-full', item.color)} />
                      <span className="text-sm text-slate-600 flex-1">{item.label}</span>
                      <span className="text-sm font-semibold text-slate-800">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <h3 className="font-semibold text-slate-800 mb-6 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-sky-500" />
                处理进度
              </h3>

              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600">已处理</span>
                    <span className="font-semibold text-emerald-600">
                      {summary.handledCount} 项
                    </span>
                  </div>
                  <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full transition-all duration-500"
                      style={{
                        width: `${matchResults.length > 0 ? (summary.handledCount / matchResults.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600">待处理</span>
                    <span className="font-semibold text-amber-600">
                      {summary.pendingCount} 项
                    </span>
                  </div>
                  <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 to-amber-600 rounded-full transition-all duration-500"
                      style={{
                        width: `${matchResults.length > 0 ? (summary.pendingCount / matchResults.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-slate-800">{summary.totalAssets}</p>
                  <p className="text-xs text-slate-500">台账资产</p>
                </div>
                <div className="text-center border-x border-slate-100">
                  <p className="text-2xl font-bold text-emerald-600">{summary.matchedCount}</p>
                  <p className="text-xs text-slate-500">账实一致</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-rose-500">{summary.missingCount}</p>
                  <p className="text-xs text-slate-500">有账无物</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h3 className="font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-sky-500" />
              盘点报告摘要
            </h3>
            <div className="bg-slate-50 rounded-lg p-5 text-sm text-slate-600 space-y-2">
              <p>
                <span className="font-medium text-slate-700">盘点日期：</span>
                2026年6月9日
              </p>
              <p>
                <span className="font-medium text-slate-700">盘点范围：</span>
                全公司固定资产
              </p>
              <p>
                <span className="font-medium text-slate-700">账面资产总数：</span>
                {summary.totalAssets} 项，账面原值合计 {formatCurrency(summary.totalValue)}
              </p>
              <p>
                <span className="font-medium text-slate-700">盘点结果：</span>
                账实一致 {summary.matchedCount} 项，差异{' '}
                {summary.totalAssets - summary.matchedCount + summary.excessCount} 项，
                匹配率 {matchRatePercent}%
              </p>
              <p>
                <span className="font-medium text-slate-700">差异详情：</span>
                有账无物 {summary.missingCount} 项，有物无账 {summary.excessCount} 项，
                位置变更 {summary.locationChangedCount} 项，责任人不一致{' '}
                {summary.personMismatchCount} 项
              </p>
              <p>
                <span className="font-medium text-slate-700">处理进度：</span>
                已处理 {summary.handledCount} 项，待处理 {summary.pendingCount} 项
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'department' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800">部门差异统计表</h3>
            <p className="text-sm text-slate-500 mt-1">按部门维度汇总资产盘点差异情况</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="w-10 px-6 py-3"></th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    部门名称
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    资产数量
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    资产总值
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    一致
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    缺失
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    盘盈
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    差异数
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    差异率
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {deptStats.map((stat) => {
                  const isExpanded = expandedDept === stat.department;
                  const diffRate = stat.totalAssets > 0
                    ? ((stat.discrepancyCount / stat.totalAssets) * 100).toFixed(1)
                    : '0';
                  return (
                    <tr
                      key={stat.department}
                      className="hover:bg-slate-50 cursor-pointer"
                      onClick={() => setExpandedDept(isExpanded ? null : stat.department)}
                    >
                      <td className="px-6 py-3">
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        )}
                      </td>
                      <td className="px-6 py-3 text-sm font-medium text-slate-800">
                        {stat.department}
                      </td>
                      <td className="px-6 py-3 text-sm text-slate-700 text-right">
                        {stat.totalAssets}
                      </td>
                      <td className="px-6 py-3 text-sm text-slate-700 text-right font-medium">
                        {formatCurrency(stat.totalValue)}
                      </td>
                      <td className="px-6 py-3 text-sm text-emerald-600 text-right font-medium">
                        {stat.consistentCount}
                      </td>
                      <td className="px-6 py-3 text-sm text-rose-600 text-right font-medium">
                        {stat.missingCount}
                      </td>
                      <td className="px-6 py-3 text-sm text-amber-600 text-right font-medium">
                        {stat.excessCount}
                      </td>
                      <td className="px-6 py-3 text-sm text-slate-700 text-right font-medium">
                        {stat.discrepancyCount}
                      </td>
                      <td className="px-6 py-3 text-sm text-right">
                        <span
                          className={cn(
                            'px-2 py-1 rounded text-xs font-medium',
                            Number(diffRate) > 20
                              ? 'bg-rose-50 text-rose-700'
                              : Number(diffRate) > 10
                                ? 'bg-amber-50 text-amber-700'
                                : 'bg-emerald-50 text-emerald-700',
                          )}
                        >
                          {diffRate}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'pending' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-slate-800">待追踪清单</h3>
              <p className="text-sm text-slate-500 mt-1">
                共 {pendingItems.length} 项待处理差异，需重点追踪跟进
              </p>
            </div>
            <button
              onClick={handleExport}
              className="px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              导出清单
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    资产编号
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    资产名称
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    部门
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    差异类型
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    复核人
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    备注
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    状态
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingItems.map((item) => (
                  <tr key={item.assetId} className="hover:bg-slate-50">
                    <td className="px-6 py-3 text-sm font-mono text-slate-700">
                      {item.assetId}
                    </td>
                    <td className="px-6 py-3 text-sm text-slate-800 font-medium">
                      {item.asset?.name || item.scanRecord?.assetId || '未知'}
                    </td>
                    <td className="px-6 py-3 text-sm text-slate-600">
                      {item.asset?.department || '-'}
                    </td>
                    <td className="px-6 py-3">
                      <StatusBadge type="match" status={item.matchType} size="sm" />
                    </td>
                    <td className="px-6 py-3 text-sm text-slate-600">
                      {item.reviewer || <span className="text-slate-400">未分派</span>}
                    </td>
                    <td className="px-6 py-3 text-sm text-slate-600 max-w-xs truncate">
                      {item.remark || <span className="text-slate-400">-</span>}
                    </td>
                    <td className="px-6 py-3">
                      <StatusBadge type="handle" status={item.handleStatus} size="sm" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pendingItems.length === 0 && (
            <div className="py-16 text-center">
              <CheckCircle2 className="w-12 h-12 text-emerald-300 mx-auto mb-3" />
              <p className="text-slate-500">太棒了！所有差异都已处理完成</p>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-between mt-8">
        <button
          onClick={() => navigate('/discrepancy')}
          className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 rounded-lg font-medium flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          上一步
        </button>
        <button
          onClick={() => navigate('/import')}
          className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 rounded-lg font-medium flex items-center gap-2 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          重新盘点
        </button>
      </div>
    </div>
  );
}
