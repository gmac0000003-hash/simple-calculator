import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Trash2, Copy, History, Check } from 'lucide-react';
import { HistoryItem } from '../types';

interface HistoryPanelProps {
  history: HistoryItem[];
  onSelectHistory: (item: HistoryItem) => void;
  onClearHistory: () => void;
}

export function HistoryPanel({ history, onSelectHistory, onClearHistory }: HistoryPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (e: React.MouseEvent, text: string, id: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div 
      id="history-panel-root"
      className="bg-[#faf9f6] dark:bg-[#121211] border border-stone-200/50 dark:border-neutral-800/80 rounded-[32px] p-6 flex flex-col h-full shadow-lg shadow-stone-200/40 dark:shadow-none"
    >
      <div className="flex items-center justify-between mb-5 pb-3 border-b border-stone-200/40 dark:border-neutral-800">
        <div className="flex items-center gap-2 text-[#5a5a40] dark:text-[#a2a284] font-serif italic">
          <History className="w-4 h-4 text-stone-400 dark:text-stone-500" />
          <span className="text-lg font-medium">Recent Calculations</span>
        </div>
        {history.length > 0 && (
          <button
            id="clear-history-button"
            onClick={onClearHistory}
            className="text-stone-400 hover:text-red-500 hover:bg-stone-200/20 dark:hover:bg-neutral-800 p-1.5 rounded-lg transition-colors flex items-center gap-1 text-xs font-medium cursor-pointer"
            title="Clear all logs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto pr-1 space-y-3.5 max-h-[400px] sm:max-h-none scrollbar-thin">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 text-center px-4">
            <p className="text-sm text-stone-400 dark:text-stone-500 font-serif italic">
              No recent equations yet.
            </p>
            <p className="text-xs text-stone-300 dark:text-stone-600 mt-1.5 uppercase tracking-wider">
              Organic Computation Log
            </p>
          </div>
        ) : (
          history.map((item) => {
            const prettyExpr = item.expression
              .replace(/\*/g, ' × ')
              .replace(/\//g, ' ÷ ')
              .replace(/\+/g, ' + ')
              .replace(/-/g, ' − ');

            return (
              <motion.div
                id={`history-item-${item.id}`}
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => onSelectHistory(item)}
                className="group relative bg-white dark:bg-neutral-900 border border-stone-200/30 dark:border-neutral-800/60 hover:border-stone-200 dark:hover:border-neutral-700/80 p-4 rounded-2xl cursor-pointer transition-all duration-200 flex flex-col items-end justify-between shadow-xs hover:shadow-sm"
              >
                <div className="text-xs text-stone-400 dark:text-stone-500 font-serif italic text-right max-w-full truncate">
                  {prettyExpr}
                </div>
                <div className="text-[#3e3e2e] dark:text-[#f2f0eb] font-serif font-medium text-lg mt-1 text-right max-w-full truncate">
                  = {item.result}
                </div>
                
                {/* Float controls to copy or see action */}
                <div className="absolute left-3 bottom-3 font-sans opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 bg-[#fbfcfa] dark:bg-neutral-800 shadow-xs px-2 py-1 rounded-lg border border-stone-200/30 dark:border-neutral-700">
                  <button
                    id={`copy-history-${item.id}`}
                    onClick={(e) => handleCopy(e, item.result, item.id)}
                    className="text-stone-500 hover:text-[#5a5a40] dark:text-stone-400 dark:hover:text-stone-200 p-0.5 rounded transition-colors"
                    title="Copy result"
                  >
                    {copiedId === item.id ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <span className="text-[10px] text-stone-400 select-none font-serif italic">Tap to reuse</span>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}

