export interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: string;
}

export interface CalculatorState {
  displayValue: string;
  expression: string;
  isComplete: boolean;
  overwrite: boolean;
}
