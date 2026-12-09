import { FlaskConical } from 'lucide-react';
import { ReactNode } from 'react';

interface DemoModeBannerProps {
  moduleName: string;
  storageInfo?: string;
  onReset?: () => void;
  children?: ReactNode;
}

export function DemoModeBanner({ moduleName, storageInfo, onReset, children }: DemoModeBannerProps) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-50 border border-amber-200">
      <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
        <FlaskConical className="w-4 h-4 text-amber-600" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold text-amber-800">DEMO MODE — {moduleName}</p>
        <p className="text-[11px] text-amber-700 mt-0.5">
          {storageInfo || 'Data is stored locally in your browser and not synced to the backend.'}
        </p>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        {children}
        {onReset && (
          <button
            onClick={onReset}
            className="px-3 py-1.5 text-[11px] font-semibold text-amber-700 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-lg transition-colors"
          >
            Reset Data
          </button>
        )}
      </div>
    </div>
  );
}

