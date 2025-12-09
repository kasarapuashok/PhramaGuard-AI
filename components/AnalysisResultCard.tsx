import React from 'react';
import { AnalysisResult, Classification } from '../types';
import { AlertCircle, CheckCircle, Activity, FileText } from 'lucide-react';

interface AnalysisResultCardProps {
  result: AnalysisResult;
}

const AnalysisResultCard: React.FC<AnalysisResultCardProps> = ({ result }) => {
  const isADR = result.classification === Classification.ADR_DETECTED;

  return (
    <div className={`rounded-xl border-l-4 shadow-sm overflow-hidden bg-white ${isADR ? 'border-l-red-500' : 'border-l-emerald-500'}`}>
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-2">
                {isADR ? (
                    <AlertCircle className="w-6 h-6 text-red-500" />
                ) : (
                    <CheckCircle className="w-6 h-6 text-emerald-500" />
                )}
                <h3 className={`text-lg font-bold ${isADR ? 'text-red-700' : 'text-emerald-700'}`}>
                    {result.classification}
                </h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">
                {new Date(result.timestamp).toLocaleTimeString()}
            </span>
        </div>

        <div className="space-y-4">
            <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1 flex items-center">
                    <FileText className="w-3 h-3 mr-1" /> Original Text
                </h4>
                <p className="text-slate-800 text-sm italic bg-slate-50 p-3 rounded-md border border-slate-100">
                    "{result.originalText}"
                </p>
            </div>

            <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Explanation</h4>
                <p className="text-slate-700 leading-relaxed text-sm">
                    {result.explanation}
                </p>
            </div>

            {isADR && result.sideEffects.length > 0 && (
                <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2 flex items-center">
                        <Activity className="w-3 h-3 mr-1" /> Detected Side Effects
                    </h4>
                    <div className="flex flex-wrap gap-2">
                        {result.sideEffects.map((effect, idx) => (
                            <span key={idx} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 border border-red-200">
                                {effect}
                            </span>
                        ))}
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default AnalysisResultCard;
