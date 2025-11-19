import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';

interface Props {
  logs: LogEntry[];
}

export const LogConsole: React.FC<Props> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="bg-black/80 border border-slate-700 rounded-lg p-4 h-64 overflow-y-auto font-mono text-sm shadow-inner flex flex-col gap-2">
      <div className="sticky top-0 bg-black/90 pb-2 border-b border-slate-800 mb-2 z-10">
        <span className="text-cyan-500 font-bold blink">>> A.I.D.A. SYSTEM LOG</span>
      </div>
      {logs.map((log) => (
        <div key={log.id} className="flex gap-3 opacity-90 hover:opacity-100 transition-opacity">
          <span className="text-slate-500 shrink-0">[{log.timestamp}]</span>
          <span className={`
            ${log.type === 'WARNING' ? 'text-red-400' : ''}
            ${log.type === 'SUCCESS' ? 'text-green-400' : ''}
            ${log.type === 'NARRATIVE' ? 'text-cyan-300 italic' : ''}
            ${log.type === 'SYSTEM' ? 'text-slate-300' : ''}
          `}>
            {log.content}
          </span>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
};
