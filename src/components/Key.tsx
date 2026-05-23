import { motion } from 'motion/react';
import { ReactNode } from 'react';

interface KeyProps {
  id: string;
  onClick: () => void;
  type: 'number' | 'operator' | 'function' | 'equals';
  children: ReactNode;
}

export function Key({ id, onClick, type, children }: KeyProps) {
  const getKeyStyles = () => {
    switch (type) {
      case 'operator':
        return 'bg-[#8a8a6b] dark:bg-[#7c7c5f] hover:bg-[#7a7a5b] dark:hover:bg-[#68684f] text-white font-bold shadow-xs border border-[#8a8a6b]/10';
      case 'function':
        return 'bg-[#f2f0eb] dark:bg-neutral-800 text-stone-600 dark:text-stone-300 hover:bg-[#e9e6df] dark:hover:bg-neutral-700 border border-stone-200/30 dark:border-neutral-700/30';
      case 'equals':
        return 'bg-[#c49b6d] dark:bg-[#b58c5f] hover:bg-[#b38a5c] dark:hover:bg-[#a0794e] text-white font-bold shadow-sm border border-[#c49b6d]/10';
      case 'number':
      default:
        return 'bg-[#faf9f6] dark:bg-neutral-900 hover:bg-stone-100 dark:hover:bg-neutral-800 text-stone-700 dark:text-stone-200 border border-stone-200/40 dark:border-neutral-800/80 shadow-xs';
    }
  };

  return (
    <motion.button
      id={id}
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
      className={`
        ${getKeyStyles()}
        h-14 sm:h-16 rounded-2xl flex items-center justify-center font-sans text-base sm:text-lg font-medium select-none cursor-pointer transition-colors focus:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8a8a6b] duration-100 active:outline-hidden
      `}
    >
      {children}
    </motion.button>
  );
}

