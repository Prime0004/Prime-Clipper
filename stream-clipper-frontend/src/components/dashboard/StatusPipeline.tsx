import { CheckCircle, Loader2 } from 'lucide-react';

interface StatusPipelineProps {
  status: string;
}

const STEPS = [
  { key: 'PENDING', label: 'Initializing', width: '5%' },
  { key: 'DOWNLOADING', label: 'Proxy Download', width: '25%' },
  { key: 'EXTRACTING_FRAMES', label: 'AI Extraction', width: '50%' },
  { key: 'AI_ANALYZING', label: 'Gemini Analysis', width: '75%' },
  { key: 'EXPORTING_CLIPS', label: 'Lossless Export', width: '90%' },
  { key: 'COMPLETED', label: 'Done', width: '100%' },
];

export function StatusPipeline({ status }: StatusPipelineProps) {
  let currentIndex = STEPS.findIndex(s => s.key === status);
  if (currentIndex === -1) {
    if (status === 'FAILED') currentIndex = 0;
    else currentIndex = 0;
  }
  
  const currentWidth = status === 'FAILED' ? '100%' : STEPS[currentIndex].width;

  return (
    <div className="w-full">
      <div className="flex justify-between text-xs font-medium text-gray-400 mb-2">
        <span>Pipeline Progress</span>
        {status === 'FAILED' ? (
          <span className="text-red-400">Failed</span>
        ) : (
          <span className="text-cyan-400 animate-pulse">{STEPS[currentIndex]?.label || status}</span>
        )}
      </div>
      
      <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden relative">
        <div 
          className={`h-full transition-all duration-700 ease-out relative ${
            status === 'FAILED' ? 'bg-red-500' : 'bg-gradient-to-r from-purple-500 to-cyan-400'
          }`}
          style={{ width: currentWidth }}
        >
          {status !== 'COMPLETED' && status !== 'FAILED' && (
            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
          )}
        </div>
      </div>
      
      <div className="mt-4 space-y-3">
        {STEPS.map((step, idx) => {
          const isPast = idx < currentIndex;
          const isCurrent = idx === currentIndex && status !== 'FAILED' && status !== 'COMPLETED';
          const isFailed = status === 'FAILED' && idx === currentIndex;
          
          return (
            <div key={step.key} className="flex items-center gap-3">
              {isPast || status === 'COMPLETED' ? (
                <CheckCircle className="w-4 h-4 text-emerald-500" />
              ) : isCurrent ? (
                <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
              ) : isFailed ? (
                <div className="w-4 h-4 rounded-full bg-red-500/20 border border-red-500 flex items-center justify-center">
                  <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                </div>
              ) : (
                <div className="w-4 h-4 rounded-full border border-gray-600 bg-transparent" />
              )}
              
              <span className={`text-sm ${
                isPast || status === 'COMPLETED' ? 'text-gray-300' : 
                isCurrent ? 'text-white font-medium' : 
                isFailed ? 'text-red-400' : 'text-gray-500'
              }`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
