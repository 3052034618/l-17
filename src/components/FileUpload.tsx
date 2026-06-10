import { useState, useRef } from 'react';
import { Upload, FileSpreadsheet, Check, X, File } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  label: string;
  description: string;
  acceptedFormats?: string;
  hasData?: boolean;
  fileName?: string;
  onFileUpload?: (file: File) => void;
  onClear?: () => void;
}

export function FileUpload({
  label,
  description,
  acceptedFormats = '.xlsx,.xls,.csv',
  hasData = false,
  fileName = '',
  onFileUpload,
  onClear,
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0 && onFileUpload) {
      onFileUpload(files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0 && onFileUpload) {
      onFileUpload(files[0]);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-sky-50 flex items-center justify-center">
            <FileSpreadsheet className="w-5 h-5 text-sky-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">{label}</h3>
            <p className="text-xs text-slate-500">{description}</p>
          </div>
        </div>
        {hasData && (
          <span className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
            <Check className="w-3 h-3" />
            已导入
          </span>
        )}
      </div>

      {hasData && fileName ? (
        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center">
              <File className="w-5 h-5 text-slate-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-700">{fileName}</p>
              <p className="text-xs text-slate-400">已成功解析</p>
            </div>
          </div>
          {onClear && (
            <button
              onClick={onClear}
              className="text-slate-400 hover:text-rose-500 transition-colors p-1"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      ) : (
        <div
          onClick={handleClick}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all duration-200',
            isDragging
              ? 'border-sky-400 bg-sky-50'
              : 'border-slate-200 hover:border-sky-300 hover:bg-slate-50',
          )}
        >
          <div className="flex flex-col items-center gap-2">
            <Upload
              className={cn(
                'w-8 h-8 mb-1',
                isDragging ? 'text-sky-500' : 'text-slate-400',
              )}
            />
            <p className="text-sm text-slate-600">
              拖拽文件到此处，或{' '}
              <span className="text-sky-600 font-medium">点击上传</span>
            </p>
            <p className="text-xs text-slate-400">支持 {acceptedFormats} 格式</p>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept={acceptedFormats}
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
      )}
    </div>
  );
}
