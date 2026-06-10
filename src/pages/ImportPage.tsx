import { useState, useEffect } from 'react';
import { FileUpload } from '@/components/FileUpload';
import { useAssetStore } from '@/store/useAssetStore';
import { mockAssets, mockScanRecords, mockDepartments } from '@/utils/mockData';
import { Database, Table, Users, Play, ArrowRight, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatNumber } from '@/utils/matcher';

export default function ImportPage() {
  const navigate = useNavigate();
  const {
    assets,
    scanRecords,
    departments,
    setAssets,
    setScanRecords,
    setDepartments,
    loadMockData,
  } = useAssetStore();

  const [assetFileName, setAssetFileName] = useState('');
  const [scanFileName, setScanFileName] = useState('');
  const [deptFileName, setDeptFileName] = useState('');

  const hasAllData = assets.length > 0 && scanRecords.length > 0 && departments.length > 0;

  const handleAssetUpload = (file: File) => {
    setAssetFileName(file.name);
    setTimeout(() => {
      setAssets(mockAssets);
    }, 500);
  };

  const handleScanUpload = (file: File) => {
    setScanFileName(file.name);
    setTimeout(() => {
      setScanRecords(mockScanRecords);
    }, 500);
  };

  const handleDeptUpload = (file: File) => {
    setDeptFileName(file.name);
    setTimeout(() => {
      setDepartments(mockDepartments);
    }, 500);
  };

  const handleClearAssets = () => {
    setAssets([]);
    setAssetFileName('');
  };

  const handleClearScan = () => {
    setScanRecords([]);
    setScanFileName('');
  };

  const handleClearDept = () => {
    setDepartments([]);
    setDeptFileName('');
  };

  const handleLoadDemo = () => {
    loadMockData();
    setAssetFileName('固定资产台账_202606.xlsx');
    setScanFileName('扫码盘点记录_20260609.xlsx');
    setDeptFileName('部门人员名单.xlsx');
  };

  const handleNext = () => {
    navigate('/rules');
  };

  useEffect(() => {
    if (assets.length > 0 && !assetFileName) {
      setAssetFileName('固定资产台账_202606.xlsx');
    }
    if (scanRecords.length > 0 && !scanFileName) {
      setScanFileName('扫码盘点记录_20260609.xlsx');
    }
    if (departments.length > 0 && !deptFileName) {
      setDeptFileName('部门人员名单.xlsx');
    }
  }, [assets, scanRecords, departments, assetFileName, scanFileName, deptFileName]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">文件导入</h2>
        <p className="text-slate-500 mt-1">导入资产台账、扫码盘点记录和部门名单，开始资产盘点工作</p>
      </div>

      {!hasAllData && (
        <div className="mb-6 p-4 bg-sky-50 border border-sky-100 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-sky-100 flex items-center justify-center">
              <Database className="w-5 h-5 text-sky-600" />
            </div>
            <div>
              <p className="font-medium text-sky-800">快速体验</p>
              <p className="text-sm text-sky-600">加载演示数据，快速体验完整盘点流程</p>
            </div>
          </div>
          <button
            onClick={handleLoadDemo}
            className="px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            <Play className="w-4 h-4" />
            加载演示数据
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <FileUpload
          label="资产台账"
          description="包含资产编号、名称、位置、责任人等信息"
          hasData={assets.length > 0}
          fileName={assetFileName}
          onFileUpload={handleAssetUpload}
          onClear={handleClearAssets}
        />
        <FileUpload
          label="扫码盘点记录"
          description="扫码设备导出的盘点记录"
          hasData={scanRecords.length > 0}
          fileName={scanFileName}
          onFileUpload={handleScanUpload}
          onClear={handleClearScan}
        />
        <FileUpload
          label="部门名单"
          description="部门组织架构及人员列表"
          hasData={departments.length > 0}
          fileName={deptFileName}
          onFileUpload={handleDeptUpload}
          onClear={handleClearDept}
        />
      </div>

      {hasAllData && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg bg-sky-50 flex items-center justify-center">
                  <Table className="w-5 h-5 text-sky-600" />
                </div>
                <h3 className="font-semibold text-slate-800">资产台账</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">资产总数</span>
                  <span className="font-semibold text-slate-800">{formatNumber(assets.length)} 条</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">账面原值</span>
                  <span className="font-semibold text-slate-800">
                    ¥{formatNumber(Math.round(assets.reduce((s, a) => s + a.originalValue, 0)))}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">涉及部门</span>
                  <span className="font-semibold text-slate-800">
                    {new Set(assets.map((a) => a.department)).size} 个
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 flex items-center justify-center">
                  <Database className="w-5 h-5 text-emerald-600" />
                </div>
                <h3 className="font-semibold text-slate-800">盘点记录</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">扫码记录数</span>
                  <span className="font-semibold text-slate-800">{formatNumber(scanRecords.length)} 条</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">扫码日期</span>
                  <span className="font-semibold text-slate-800">2026-06-09</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">盘点人员</span>
                  <span className="font-semibold text-slate-800">2 人</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-lg bg-violet-50 flex items-center justify-center">
                  <Users className="w-5 h-5 text-violet-600" />
                </div>
                <h3 className="font-semibold text-slate-800">部门名单</h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">部门数量</span>
                  <span className="font-semibold text-slate-800">{departments.length} 个</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">人员总数</span>
                  <span className="font-semibold text-slate-800">
                    {departments.reduce((s, d) => s + d.members.length, 0)} 人
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">组织层级</span>
                  <span className="font-semibold text-slate-800">2 级</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden mb-8">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-semibold text-slate-800">资产台账预览</h3>
              <span className="text-xs text-slate-500">显示前 5 条</span>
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
                      类别
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      位置
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      责任人
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      原值
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      状态
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {assets.slice(0, 5).map((asset) => (
                    <tr key={asset.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-mono text-slate-700">{asset.id}</td>
                      <td className="px-6 py-4 text-sm text-slate-800 font-medium">{asset.name}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{asset.category}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{asset.location}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{asset.responsiblePerson}</td>
                      <td className="px-6 py-4 text-sm text-slate-800 text-right font-medium">
                        ¥{asset.originalValue.toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-full bg-emerald-50 text-emerald-700">
                          {asset.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <div className="flex items-center justify-between">
        <button
          onClick={handleLoadDemo}
          className="text-slate-500 hover:text-slate-700 text-sm flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          重新加载演示数据
        </button>
        <button
          onClick={handleNext}
          disabled={!hasAllData}
          className={`px-6 py-2.5 rounded-lg font-medium flex items-center gap-2 transition-all ${
            hasAllData
              ? 'bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white shadow-md hover:shadow-lg'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          下一步：规则配置
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
