import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import AnalysisResultCard from './components/AnalysisResultCard';
import HistoryList from './components/HistoryList';
import { analyzeReview } from './services/geminiService';
import { AnalysisResult } from './types';
import { Sparkles, ArrowRight, RotateCcw, Stethoscope } from 'lucide-react';

const EXAMPLE_REVIEWS = [
    "I've been taking this for a week and I feel great, my energy levels are back to normal.",
    "After the second dose, I started feeling dizzy and developed a severe rash on my arms.",
    "The medication is effective but it gives me a really dry mouth in the mornings.",
    "No issues so far, works as intended.",
];

function App() {
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null);

  const handleAnalyze = useCallback(async () => {
    if (!inputText.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      const analysis = await analyzeReview(inputText);
      
      const newResult: AnalysisResult = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        originalText: inputText,
        ...analysis,
      };

      setCurrentResult(newResult);
      setHistory((prev) => [newResult, ...prev]);
    } catch (err: any) {
      setError(err.message || 'An error occurred during analysis.');
    } finally {
      setIsLoading(false);
    }
  }, [inputText]);

  const loadExample = (text: string) => {
    setInputText(text);
    setError(null);
    if(currentResult && currentResult.originalText !== text) {
        // Optional: clear current result if user switches input manually? 
        // Keeping it enables comparison mentally.
    }
  };

  const handleClear = () => {
      setInputText('');
      setError(null);
      setCurrentResult(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      <Header />

      <main className="flex-grow max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Input */}
            <div className="lg:col-span-7 space-y-6">
                
                <section className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold flex items-center">
                            <Stethoscope className="w-5 h-5 mr-2 text-blue-600" />
                            Patient Review Analysis
                        </h2>
                        <button 
                            onClick={handleClear}
                            className="text-sm text-slate-500 hover:text-slate-700 flex items-center transition-colors"
                            disabled={!inputText}
                        >
                            <RotateCcw className="w-3.5 h-3.5 mr-1" /> Clear
                        </button>
                    </div>

                    <div className="relative">
                        <textarea 
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder="Paste patient feedback or clinical notes here..."
                            className="w-full h-40 p-4 rounded-lg border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none resize-none text-slate-700 placeholder-slate-400 transition-all text-base"
                        />
                        <div className="absolute bottom-3 right-3 text-xs text-slate-400">
                            {inputText.length} chars
                        </div>
                    </div>

                    <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                         <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-hide">
                            <span className="text-xs text-slate-500 font-medium self-center mr-1 whitespace-nowrap">Try examples:</span>
                            {EXAMPLE_REVIEWS.map((ex, i) => (
                                <button 
                                    key={i} 
                                    onClick={() => loadExample(ex)}
                                    className="px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-medium transition-colors whitespace-nowrap border border-slate-200"
                                >
                                    Example {i + 1}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="mt-6">
                        <button
                            onClick={handleAnalyze}
                            disabled={isLoading || !inputText.trim()}
                            className={`w-full flex items-center justify-center py-3 px-6 rounded-lg font-semibold text-white shadow-md transition-all
                                ${isLoading || !inputText.trim() 
                                    ? 'bg-slate-300 cursor-not-allowed' 
                                    : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg active:transform active:scale-[0.98]'
                                }`}
                        >
                            {isLoading ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Analyzing Clinical Data...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="w-5 h-5 mr-2" />
                                    Analyze Review
                                </>
                            )}
                        </button>
                    </div>
                </section>

                 {error && (
                    <div className="p-4 rounded-lg bg-red-50 border border-red-200 flex items-start text-red-700 animate-fade-in">
                        <AlertCircle className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5" />
                        <div>
                            <h4 className="font-semibold text-sm">Analysis Failed</h4>
                            <p className="text-sm mt-1">{error}</p>
                        </div>
                    </div>
                )}

            </div>

            {/* Right Column: Results & History */}
            <div className="lg:col-span-5 space-y-6">
                
                {currentResult ? (
                    <div className="animate-slide-up">
                        <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
                            Result
                            <ArrowRight className="w-4 h-4 ml-2 text-slate-400" />
                        </h2>
                        <AnalysisResultCard result={currentResult} />
                    </div>
                ) : (
                    <div className="bg-slate-100 rounded-xl border-2 border-dashed border-slate-300 p-8 flex flex-col items-center justify-center text-center h-64">
                         <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mb-4">
                            <Sparkles className="w-8 h-8 text-slate-400" />
                         </div>
                         <h3 className="text-slate-500 font-medium">Ready to Analyze</h3>
                         <p className="text-slate-400 text-sm mt-1 max-w-xs">Enter patient feedback and click analyze to detect potential adverse drug reactions.</p>
                    </div>
                )}

                <div className="pt-4 border-t border-slate-200">
                    <HistoryList history={history} />
                </div>
            </div>

        </div>
      </main>
    </div>
  );
}

// Helper icons for components used inside App locally if needed, but imported mainly.
function AlertCircle(props: any) {
    return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
}

export default App;
