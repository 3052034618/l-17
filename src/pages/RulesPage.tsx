import { useState } from 'react';
import { useAssetStore } from '@/store/useAssetStore';
import type { MatchRules, PersonMatchMode } from '@/types';
import {
  Settings,
  Hash,
  MapPin,
  Calculator,
  UserCheck,
  Plus,
  X,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  ArrowLeft,
  ToggleLeft,
  ToggleRight,
  Tag,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface RuleSectionProps {
  title: string;
  description: string;
  icon: React.ElementType;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function RuleSection({ title, description, icon: Icon, children, defaultOpen = true }: RuleSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center">
            <Icon className="w-5 h-5 text-sky-600" />
          </div>
          <div className="text-left">
            <h3 className="font-semibold text-slate-800">{title}</h3>
            <p className="text-xs text-slate-500">{description}</p>
          </div>
        </div>
        {isOpen ? (
          <ChevronDown className="w-5 h-5 text-slate-400" />
        ) : (
          <ChevronRight className="w-5 h-5 text-slate-400" />
        )}
      </button>
      {isOpen && <div className="px-6 pb-6 border-t border-slate-100 pt-4">{children}</div>}
    </div>
  );
}

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      className={cn(
        'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
        enabled ? 'bg-sky-500' : 'bg-slate-300',
      )}
    >
      <span
        className={cn(
          'inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm',
          enabled ? 'translate-x-6' : 'translate-x-1',
        )}
      />
    </button>
  );
}

export default function RulesPage() {
  const navigate = useNavigate();
  const { rules, setRules } = useAssetStore();

  const [localRules, setLocalRules] = useState<MatchRules>(rules);
  const [newAliasKey, setNewAliasKey] = useState('');
  const [newAliasValue, setNewAliasValue] = useState('');
  const [newPrefix, setNewPrefix] = useState('');
  const [newSuffix, setNewSuffix] = useState('');

  const updateRule = <K extends keyof MatchRules>(key: K, value: MatchRules[K]) => {
    setLocalRules((prev) => ({ ...prev, [key]: value }));
  };

  const addAlias = () => {
    if (newAliasKey.trim() && newAliasValue.trim()) {
      updateRule('locationAliases', {
        ...localRules.locationAliases,
        [newAliasKey.trim()]: newAliasValue.trim(),
      });
      setNewAliasKey('');
      setNewAliasValue('');
    }
  };

  const removeAlias = (key: string) => {
    const newAliases = { ...localRules.locationAliases };
    delete newAliases[key];
    updateRule('locationAliases', newAliases);
  };

  const addPrefix = () => {
    if (newPrefix.trim() && !localRules.ignorePrefixes.includes(newPrefix.trim())) {
      updateRule('ignorePrefixes', [...localRules.ignorePrefixes, newPrefix.trim()]);
      setNewPrefix('');
    }
  };

  const removePrefix = (prefix: string) => {
    updateRule(
      'ignorePrefixes',
      localRules.ignorePrefixes.filter((p) => p !== prefix),
    );
  };

  const addSuffix = () => {
    if (newSuffix.trim() && !localRules.ignoreSuffixes.includes(newSuffix.trim())) {
      updateRule('ignoreSuffixes', [...localRules.ignoreSuffixes, newSuffix.trim()]);
      setNewSuffix('');
    }
  };

  const removeSuffix = (suffix: string) => {
    updateRule(
      'ignoreSuffixes',
      localRules.ignoreSuffixes.filter((s) => s !== suffix),
    );
  };

  const handleSave = () => {
    setRules(localRules);
    navigate('/match');
  };

  const handleBack = () => {
    navigate('/import');
  };

  const personMatchModes: { value: PersonMatchMode; label: string; desc: string }[] = [
    { value: 'exact', label: '精确匹配', desc: '责任人姓名必须完全一致' },
    { value: 'fuzzy', label: '模糊匹配', desc: '包含关系即视为匹配' },
    { value: 'department', label: '部门匹配', desc: '同一部门内视为责任人一致' },
  ];

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">规则配置</h2>
        <p className="text-slate-500 mt-1">配置盘点匹配规则，确保对账结果准确可靠</p>
      </div>

      <div className="space-y-4">
        <RuleSection
          title="编号容错规则"
          description="设置资产编号的容错处理规则"
          icon={Hash}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-slate-700">大小写不敏感</p>
                <p className="text-xs text-slate-500">匹配时忽略字母大小写差异</p>
              </div>
              <Toggle
                enabled={localRules.caseInsensitive}
                onChange={(v) => updateRule('caseInsensitive', v)}
              />
            </div>

            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-slate-700">忽略空格</p>
                <p className="text-xs text-slate-500">自动去除编号中的空格字符</p>
              </div>
              <Toggle
                enabled={localRules.trimSpaces}
                onChange={(v) => updateRule('trimSpaces', v)}
              />
            </div>

            <div className="pt-2">
              <p className="text-sm font-medium text-slate-700 mb-2">忽略前缀</p>
              <p className="text-xs text-slate-500 mb-3">匹配时自动去除以下前缀</p>
              <div className="flex flex-wrap gap-2 mb-3">
                {localRules.ignorePrefixes.map((prefix) => (
                  <span
                    key={prefix}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-medium"
                  >
                    {prefix}
                    <button onClick={() => removePrefix(prefix)} className="text-slate-400 hover:text-rose-500">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newPrefix}
                  onChange={(e) => setNewPrefix(e.target.value)}
                  placeholder="输入前缀，如 AST-"
                  className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                  onKeyDown={(e) => e.key === 'Enter' && addPrefix()}
                />
                <button
                  onClick={addPrefix}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  添加
                </button>
              </div>
            </div>

            <div className="pt-2">
              <p className="text-sm font-medium text-slate-700 mb-2">忽略后缀</p>
              <p className="text-xs text-slate-500 mb-3">匹配时自动去除以下后缀</p>
              <div className="flex flex-wrap gap-2 mb-3">
                {localRules.ignoreSuffixes.map((suffix) => (
                  <span
                    key={suffix}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-700 rounded-lg text-xs font-medium"
                  >
                    {suffix}
                    <button onClick={() => removeSuffix(suffix)} className="text-slate-400 hover:text-rose-500">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSuffix}
                  onChange={(e) => setNewSuffix(e.target.value)}
                  placeholder="输入后缀，如 -V1"
                  className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
                  onKeyDown={(e) => e.key === 'Enter' && addSuffix()}
                />
                <button
                  onClick={addSuffix}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  添加
                </button>
              </div>
            </div>
          </div>
        </RuleSection>

        <RuleSection
          title="位置别名管理"
          description="配置同一位置的不同名称映射关系"
          icon={MapPin}
        >
          <div className="space-y-4">
            <div className="overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-600">别名</th>
                    <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-600">标准名称</th>
                    <th className="px-4 py-2.5 text-right text-xs font-semibold text-slate-600">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {Object.entries(localRules.locationAliases).map(([alias, standard]) => (
                    <tr key={alias} className="hover:bg-slate-50">
                      <td className="px-4 py-2.5 text-sm text-slate-700">
                        <span className="inline-flex items-center gap-1">
                          <Tag className="w-3 h-3 text-slate-400" />
                          {alias}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-sm text-slate-800 font-medium">→ {standard}</td>
                      <td className="px-4 py-2.5 text-right">
                        <button
                          onClick={() => removeAlias(alias)}
                          className="text-slate-400 hover:text-rose-500 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={newAliasKey}
                onChange={(e) => setNewAliasKey(e.target.value)}
                placeholder="输入别名，如 研发中心"
                className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
              />
              <input
                type="text"
                value={newAliasValue}
                onChange={(e) => setNewAliasValue(e.target.value)}
                placeholder="输入标准名称，如 研发部"
                className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={addAlias}
              className="w-full px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              添加别名映射
            </button>
          </div>
        </RuleSection>

        <RuleSection
          title="责任人匹配方式"
          description="选择责任人的匹配策略"
          icon={UserCheck}
        >
          <div className="grid grid-cols-3 gap-3">
            {personMatchModes.map((mode) => (
              <button
                key={mode.value}
                onClick={() => updateRule('personMatchMode', mode.value)}
                className={cn(
                  'p-4 rounded-lg border-2 text-left transition-all',
                  localRules.personMatchMode === mode.value
                    ? 'border-sky-500 bg-sky-50'
                    : 'border-slate-200 hover:border-slate-300 bg-white',
                )}
              >
                <p
                  className={cn(
                    'font-semibold text-sm',
                    localRules.personMatchMode === mode.value ? 'text-sky-700' : 'text-slate-800',
                  )}
                >
                  {mode.label}
                </p>
                <p className="text-xs text-slate-500 mt-1">{mode.desc}</p>
              </button>
            ))}
          </div>
        </RuleSection>

        <RuleSection
          title="折旧状态规则"
          description="设置折旧计算相关参数"
          icon={Calculator}
        >
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-2">折旧年限（年）</label>
              <input
                type="number"
                value={localRules.depreciationYears}
                onChange={(e) => updateRule('depreciationYears', Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
              />
              <p className="text-xs text-slate-500 mt-1">电子设备通常为3-5年</p>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-2">残值率（%）</label>
              <input
                type="number"
                value={localRules.salvageRate}
                onChange={(e) => updateRule('salvageRate', Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent"
              />
              <p className="text-xs text-slate-500 mt-1">一般为3%-5%</p>
            </div>
          </div>
        </RuleSection>
      </div>

      <div className="flex items-center justify-between mt-8">
        <button
          onClick={handleBack}
          className="px-5 py-2.5 text-slate-600 hover:bg-slate-100 rounded-lg font-medium flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          上一步
        </button>
        <button
          onClick={handleSave}
          className="px-6 py-2.5 bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white rounded-lg font-medium flex items-center gap-2 shadow-md hover:shadow-lg transition-all"
        >
          保存并开始匹配
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
