import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Keyboard, 
  Trash2, 
  HelpCircle, 
  CornerDownLeft, 
  Globe, 
  User,
  Activity,
  Delete,
  Check,
  Undo
} from 'lucide-react';
import { HistoryItem } from './types';
import { Display } from './components/Display';
import { Key } from './components/Key';
import { HistoryPanel } from './components/HistoryPanel';
import { evaluateExpression } from './utils';

export default function App() {
  const [displayValue, setDisplayValue] = useState<string>('0');
  const [expression, setExpression] = useState<string>('');
  const [isComplete, setIsComplete] = useState<boolean>(false);
  const [overwrite, setOverwrite] = useState<boolean>(false);
  const [showShortcuts, setShowShortcuts] = useState<boolean>(false);
  
  // Local storage cache for history
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const stored = localStorage.getItem('simple_calculator_history');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Keep localstorage synced
  useEffect(() => {
    localStorage.setItem('simple_calculator_history', JSON.stringify(history));
  }, [history]);

  // Actions
  const handleDigit = useCallback((digit: string) => {
    if (isComplete) {
      setDisplayValue(digit === '.' ? '0.' : digit);
      setExpression('');
      setIsComplete(false);
      setOverwrite(false);
      return;
    }

    if (overwrite) {
      setDisplayValue(digit === '.' ? '0.' : digit);
      setOverwrite(false);
      return;
    }

    if (digit === '.') {
      if (displayValue.includes('.')) return; // Prevent multiple decimals
      setDisplayValue(prev => prev + '.');
    } else {
      setDisplayValue(prev => (prev === '0' ? digit : prev + digit));
    }
  }, [displayValue, isComplete, overwrite]);

  const handleOperator = useCallback((operator: string) => {
    // Standardize operators for internal math parsing
    const opToken = operator === '×' ? '*' : operator === '÷' ? '/' : operator;

    if (isComplete) {
      setExpression(displayValue + opToken);
      setIsComplete(false);
      setOverwrite(true);
      return;
    }

    if (overwrite && expression) {
      // Replace last operator in the expression
      const updatedExpr = expression.slice(0, -1) + opToken;
      setExpression(updatedExpr);
      return;
    }

    // Otherwise, append display to expression and set token
    setExpression(prev => prev + displayValue + opToken);
    setOverwrite(true);
  }, [displayValue, expression, isComplete, overwrite]);

  const handleClear = useCallback(() => {
    setDisplayValue('0');
    setExpression('');
    setIsComplete(false);
    setOverwrite(false);
  }, []);

  const handleBackspace = useCallback(() => {
    if (isComplete) {
      handleClear();
      return;
    }
    if (displayValue === 'Error' || displayValue === 'Infinity' || displayValue === '-Infinity') {
      setDisplayValue('0');
      return;
    }
    if (displayValue.length <= 1) {
      setDisplayValue('0');
    } else {
      setDisplayValue(prev => prev.slice(0, -1));
    }
  }, [displayValue, isComplete, handleClear]);

  const handleSignToggle = useCallback(() => {
    if (displayValue === '0' || displayValue === 'Error') return;
    setDisplayValue(prev => (prev.startsWith('-') ? prev.slice(1) : '-' + prev));
  }, [displayValue]);

  const handlePercentage = useCallback(() => {
    if (displayValue === 'Error') return;
    try {
      const val = parseFloat(displayValue);
      const res = val / 100;
      setDisplayValue(String(Number(res.toFixed(10))));
    } catch {
      setDisplayValue('Error');
    }
  }, [displayValue]);

  const handleEvaluate = useCallback(() => {
    if (!expression || isComplete) return;

    const fullExpressionToEvaluate = expression + displayValue;
    const result = evaluateExpression(fullExpressionToEvaluate);

    // Save success calculations to logs
    if (result !== 'Error' && result !== 'NaN') {
      const newHistoryItem: HistoryItem = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
        expression: fullExpressionToEvaluate,
        result,
        timestamp: new Date().toISOString()
      };
      setHistory(prev => [newHistoryItem, ...prev].slice(0, 50)); // Keep a max of 50 items
    }

    setDisplayValue(result);
    setExpression(fullExpressionToEvaluate);
    setIsComplete(true);
    setOverwrite(true);
  }, [expression, displayValue, isComplete]);

  // Load from history selection
  const handleSelectHistory = useCallback((item: HistoryItem) => {
    setDisplayValue(item.result);
    setExpression('');
    setIsComplete(true);
    setOverwrite(true);
  }, []);

  // Clear log
  const handleClearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  // Set up Keyboard physical captures
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Avoid interference if focused on input elements (none right now, but safe practice)
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') {
        return;
      }

      const key = e.key;

      if (/[0-9]/.test(key)) {
        e.preventDefault();
        handleDigit(key);
      } else if (key === '.') {
        e.preventDefault();
        handleDigit('.');
      } else if (key === '+') {
        e.preventDefault();
        handleOperator('+');
      } else if (key === '-') {
        e.preventDefault();
        handleOperator('-');
      } else if (key === '*' || key.toLowerCase() === 'x') {
        e.preventDefault();
        handleOperator('×');
      } else if (key === '/') {
        e.preventDefault();
        handleOperator('÷');
      } else if (key === 'Enter' || key === '=') {
        e.preventDefault();
        handleEvaluate();
      } else if (key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (key === 'Escape' || key.toLowerCase() === 'c') {
        e.preventDefault();
        handleClear();
      } else if (key === '%') {
        e.preventDefault();
        handlePercentage();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleDigit, handleOperator, handleEvaluate, handleBackspace, handleClear, handlePercentage]);

  // Determine key label for clear: AC/C
  const clearLabel = useMemo(() => {
    return (displayValue !== '0' || expression) ? 'C' : 'AC';
  }, [displayValue, expression]);

  return (
    <div className="min-h-screen bg-[#f7f5f2] dark:bg-[#0f0e0d] text-[#3e3e2e] dark:text-[#f2f0eb] font-sans flex flex-col justify-between transition-colors duration-300 antialiased selection:bg-stone-200">
      
      {/* Visual Navigation Bar */}
      <header className="border-b border-stone-200/50 dark:border-neutral-900 bg-white/50 dark:bg-neutral-950/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#8a8a6b] dark:bg-[#7c7c5f] flex items-center justify-center shadow-xs">
              <span className="text-white font-serif italic text-sm">c</span>
            </div>
            <div>
              <h1 className="text-xl font-serif italic text-[#5a5a40] dark:text-[#a2a284] tracking-tight leading-none">
                Calculist
              </h1>
              <p className="text-[9px] text-stone-400 dark:text-stone-500 uppercase tracking-widest mt-1">
                Organic Computation
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="shortcuts-toggle-btn"
              onClick={() => setShowShortcuts(prev => !prev)}
              className="text-stone-500 hover:text-[#5a5a40] dark:text-stone-400 dark:hover:text-[#a2a284] p-2 rounded-xl hover:bg-neutral-200/50 dark:hover:bg-[#0f0e0d]/50 transition-colors flex items-center gap-1.5 text-xs font-serif italic cursor-pointer"
              title="Keyboard Shortcuts"
            >
              <Keyboard className="w-4 h-4 text-stone-400" />
              <span className="hidden sm:inline">Shortcuts</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Single-Screen Arena */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Grid: Keyboard Assistant Panel (Desktop friendly) */}
        <AnimatePresence>
          {showShortcuts && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:col-span-12 bg-[#8a8a6b]/5 dark:bg-[#8a8a6b]/15 border border-[#8a8a6b]/20 rounded-2xl p-4 text-xs text-[#5a5a40] dark:text-[#a2a284] mb-2 relative overflow-hidden font-serif italic"
            >
              <div className="flex items-start gap-2.5">
                <HelpCircle className="w-4 h-4 shrink-0 mt-0.5 text-stone-400" />
                <div>
                  <h4 className="font-semibold mb-1 text-[#3e3e2e] dark:text-[#f2f0eb] not-italic">Interactive Keyboard Map</h4>
                  <p className="leading-relaxed opacity-95 text-stone-600 dark:text-stone-400">
                    Use your physical numeric keypad or standard keys. Supports digits <kbd className="px-1 py-0.5 bg-stone-200/50 dark:bg-neutral-800 rounded mx-0.5 font-sans not-italic">0-9</kbd>, operators <kbd className="px-1 py-0.5 bg-stone-200/50 dark:bg-neutral-800 rounded mx-0.5 font-sans not-italic">+</kbd> <kbd className="px-1 py-0.5 bg-stone-200/50 dark:bg-neutral-800 rounded mx-0.5 font-sans not-italic">-</kbd> <kbd className="px-1 py-0.5 bg-stone-200/50 dark:bg-neutral-800 rounded mx-0.5 font-sans not-italic">*</kbd> <kbd className="px-1 py-0.5 bg-stone-200/50 dark:bg-neutral-800 rounded mx-0.5 font-sans not-italic">/</kbd>, decimal <kbd className="px-1 py-0.5 bg-stone-200/50 dark:bg-neutral-800 rounded mx-0.5 font-sans not-italic">.</kbd>, evaluation <kbd className="px-1 py-0.5 bg-stone-200/50 dark:bg-neutral-800 rounded mx-0.5 font-sans not-italic">Enter</kbd>, deletion <kbd className="px-1 py-0.5 bg-stone-200/50 dark:bg-neutral-800 rounded mx-0.5 font-sans not-italic">Backspace</kbd>, and clear <kbd className="px-1 py-0.5 bg-stone-200/50 dark:bg-neutral-800 rounded mx-0.5 font-sans not-italic">Escape</kbd>.
                  </p>
                </div>
              </div>
              <button 
                className="absolute top-2 right-2 text-[#5a5a40] dark:text-stone-500 hover:text-stone-900 cursor-pointer font-bold text-sm px-1.5"
                onClick={() => setShowShortcuts(false)}
              >
                ×
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Layout Column: Calculator Display & Engine */}
        <div id="calculator-arena-container" className="col-span-1 lg:col-span-7 flex justify-center">
          <div className="w-full max-w-md bg-white dark:bg-[#121211] border border-stone-100 dark:border-neutral-800/80 rounded-[36px] p-6 sm:p-7 shadow-xl hover:shadow-2xl hover:shadow-stone-200/30 dark:hover:shadow-none transition-shadow duration-300 relative">
            
            {/* Top Display */}
            <Display expression={expression} displayValue={displayValue} />

            {/* Tactile Keypad */}
            <div id="calculator-keypad" className="grid grid-cols-4 gap-3 sm:gap-4.5">
              
              {/* Row 1 */}
              <Key id="key-ac" onClick={handleClear} type="function">
                {clearLabel}
              </Key>
              <Key id="key-plusminus" onClick={handleSignToggle} type="function">
                ±
              </Key>
              <Key id="key-percent" onClick={handlePercentage} type="function">
                %
              </Key>
              <Key id="key-divide" onClick={() => handleOperator('÷')} type="operator">
                ÷
              </Key>

              {/* Row 2 */}
              <Key id="key-7" onClick={() => handleDigit('7')} type="number">7</Key>
              <Key id="key-8" onClick={() => handleDigit('8')} type="number">8</Key>
              <Key id="key-9" onClick={() => handleDigit('9')} type="number">9</Key>
              <Key id="key-multiply" onClick={() => handleOperator('×')} type="operator">
                ×
              </Key>

              {/* Row 3 */}
              <Key id="key-4" onClick={() => handleDigit('4')} type="number">4</Key>
              <Key id="key-5" onClick={() => handleDigit('5')} type="number">5</Key>
              <Key id="key-6" onClick={() => handleDigit('6')} type="number">6</Key>
              <Key id="key-subtract" onClick={() => handleOperator('-')} type="operator">
                −
              </Key>

              {/* Row 4 */}
              <Key id="key-1" onClick={() => handleDigit('1')} type="number">1</Key>
              <Key id="key-2" onClick={() => handleDigit('2')} type="number">2</Key>
              <Key id="key-3" onClick={() => handleDigit('3')} type="number">3</Key>
              <Key id="key-add" onClick={() => handleOperator('+')} type="operator">
                +
              </Key>

              {/* Row 5 */}
              <Key id="key-0" onClick={() => handleDigit('0')} type="number">0</Key>
              <Key id="key-dot" onClick={() => handleDigit('.')} type="number">.</Key>
              <Key id="key-backspace" onClick={handleBackspace} type="number" data-testid="backspace-btn">
                <span className="text-stone-500 font-sans text-sm">⌫</span>
              </Key>
              <Key id="key-evaluate" onClick={handleEvaluate} type="equals">
                =
              </Key>

            </div>
          </div>
        </div>

        {/* Layout Column: Side Calculation Logs */}
        <div id="side-history-col" className="col-span-1 lg:col-span-5">
          <HistoryPanel 
            history={history}
            onSelectHistory={handleSelectHistory}
            onClearHistory={handleClearHistory}
          />
        </div>

      </main>

      {/* Footer Area */}
      <footer className="py-6 border-t border-stone-200/50 dark:border-neutral-900/60 bg-white/30 dark:bg-[#0f0e0d]/30 text-[#5a5a40] dark:text-[#a2a284] text-center text-xs">
        <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 font-serif italic text-stone-500 dark:text-stone-400">
            <Globe className="w-3.5 h-3.5 text-stone-300 dark:text-stone-700" />
            <span>Tactile Interface • Studio Natura</span>
          </div>
          <div className="font-mono text-[9px] tracking-wider uppercase">
            v1.0.4 • Organic precision
          </div>
        </div>
      </footer>
    </div>
  );
}
