import React from 'react';
import { AnalysisResult, Classification } from '../types';
import { AlertCircle, CheckCircle, Clock } from 'lucide-react';

interface HistoryListProps {
  history: AnalysisResult[];
}

const HistoryList: React.FC<HistoryListProps> = ({ history }) => {
  if (history.length === 0) {
    return (
        <div className="text-center py-10 px-4">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-slate-100 mb-3">
                <Clock className="w-6 h-6 text-slate-400" />
            </div>
            <p className="text-slate-500 text-sm">No analysis history yet.</p>
        </div>
    );
  }

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wide px-1">Recent Analyses</h2>
      <div className="space-y-2">
        {history.map((item) => {
           const isADR = item.classification === Classification.ADR_DETECTED;
           return (
            <div key={item.id} className="group bg-white p-3 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors shadow-sm">
                <div className="flex items-start justify-between mb-1">
                     <div className={`flex items-center text-xs font-bold ${isADR ? 'text-red-600' : 'text-emerald-600'}`}>
                        {isADR ? <AlertCircle className="w-3 h-3 mr-1" /> : <CheckCircle className="w-3 h-3 mr-1" />}
                        {isADR ? 'ADR Detected' : 'Safe'}
                     </div>
                     <span className="text-[10px] text-slate-400">{new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <p className="text-xs text-slate-600 line-clamp-2">
                    {item.originalText}
                </p>
            </div>
           );
        })}
      </div>
    </div>
  );
};

export default HistoryList;
