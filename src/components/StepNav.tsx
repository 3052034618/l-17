import { useNavigate, useLocation } from 'react-router-dom';
import { Upload, Settings, GitCompare, FileDiff, FileText, Check } from 'lucide-react';
import { useAssetStore } from '@/store/useAssetStore';
import { cn } from '@/lib/utils';

const steps = [
  { id: 0, path: '/import', label: '文件导入', icon: Upload },
  { id: 1, path: '/rules', label: '规则配置', icon: Settings },
  { id: 2, path: '/match', label: '盘点匹配', icon: GitCompare },
  { id: 3, path: '/discrepancy', label: '差异处理', icon: FileDiff },
  { id: 4, path: '/report', label: '结果输出', icon: FileText },
];

export function StepNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentStep, setCurrentStep } = useAssetStore();

  const currentIdx = steps.findIndex((s) => s.path === location.pathname);
  const activeIdx = currentIdx >= 0 ? currentIdx : 0;

  const handleStepClick = (stepId: number, path: string) => {
    setCurrentStep(stepId);
    navigate(path);
  };

  return (
    <div className="w-full bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-sky-500 to-blue-700 flex items-center justify-center">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800">资产盘点自动化工具</h1>
              <p className="text-xs text-slate-500">固定资产账实核对 · 财务月末盘点</p>
            </div>
          </div>

          <nav className="flex items-center">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = index === activeIdx;
              const isCompleted = index < activeIdx;
              const isClickable = true;

              return (
                <div key={step.path} className="flex items-center">
                  <button
                    onClick={() => handleStepClick(step.id, step.path)}
                    disabled={!isClickable}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200',
                      isActive
                        ? 'bg-sky-50 text-sky-700 font-medium'
                        : isCompleted
                          ? 'text-emerald-600 hover:bg-emerald-50'
                          : 'text-slate-400 hover:bg-slate-50',
                      isClickable && 'cursor-pointer',
                      !isClickable && 'cursor-not-allowed opacity-50',
                    )}
                  >
                    <span
                      className={cn(
                        'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold',
                        isActive
                          ? 'bg-sky-500 text-white'
                          : isCompleted
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-200 text-slate-500',
                      )}
                    >
                      {isCompleted ? <Check className="w-4 h-4" /> : index + 1}
                    </span>
                    <span className="text-sm hidden sm:inline">{step.label}</span>
                  </button>

                  {index < steps.length - 1 && (
                    <div
                      className={cn(
                        'w-8 h-0.5 mx-1',
                        index < activeIdx ? 'bg-emerald-400' : 'bg-slate-200',
                      )}
                    />
                  )}
                </div>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
