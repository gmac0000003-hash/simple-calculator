import { motion } from 'motion/react';

interface DisplayProps {
  expression: string;
  displayValue: string;
}

export function Display({ expression, displayValue }: DisplayProps) {
  // Replace expression operators for pretty look
  const formattedExpression = expression
    .replace(/\*/g, ' × ')
    .replace(/\//g, ' ÷ ')
    .replace(/\+/g, ' + ')
    .replace(/-/g, ' − ');

  // Shrink text size based on length of input to avoid clipping
  const getFontSizeClass = (value: string) => {
    if (value.length > 16) return 'text-2xl sm:text-3xl font-serif';
    if (value.length > 12) return 'text-3xl sm:text-4xl font-serif';
    if (value.length > 8) return 'text-4xl sm:text-5xl font-serif';
    return 'text-5xl sm:text-6xl font-serif';
  };

  return (
    <div 
      id="calc-display-container"
      className="bg-[#faf9f6] dark:bg-[#151413] border border-stone-200/60 dark:border-neutral-800/80 rounded-[24px] p-6 mb-6 flex flex-col justify-end items-end min-h-[140px] shadow-inner relative overflow-hidden select-none"
    >
      {/* Expression line */}
      <div 
        id="calc-expression"
        className="text-stone-400 dark:text-stone-500 font-serif italic text-sm sm:text-base mb-1.5 truncate max-w-full text-right h-6"
      >
        {formattedExpression || '\u00A0'}
      </div>

      {/* Main output value */}
      <motion.div 
        id="calc-value"
        key={displayValue}
        initial={{ y: 2, opacity: 0.8 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        className={`${getFontSizeClass(displayValue)} text-[#3e3e2e] dark:text-[#f2f0eb] tracking-tight max-w-full truncate text-right`}
      >
        {displayValue}
      </motion.div>
    </div>
  );
}

