import React, { ReactNode } from 'react';

interface Props {
  content: string;
  children: ReactNode;
  direction?: 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}

export const Tooltip: React.FC<Props> = ({ content, children, direction = 'top', className = '' }) => {
  const positionClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  return (
    <div className={`group relative flex ${className}`}>
      {children}
      <div className={`
        pointer-events-none absolute z-50 w-max max-w-[200px] p-2 text-xs text-center font-medium rounded 
        bg-slate-950 border border-slate-700 text-slate-200 shadow-xl shadow-black/50
        opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none
        ${positionClasses[direction]}
      `}>
        {content}
      </div>
    </div>
  );
};