export enum Classification {
  ADR_DETECTED = "ADR Detected",
  NO_ADR_DETECTED = "No ADR Detected",
}

export interface AnalysisResult {
  id: string;
  timestamp: number;
  originalText: string;
  classification: Classification;
  explanation: string;
  sideEffects: string[];
}

export interface AnalysisState {
  isLoading: boolean;
  error: string | null;
  currentResult: AnalysisResult | null;
  history: AnalysisResult[];
}
