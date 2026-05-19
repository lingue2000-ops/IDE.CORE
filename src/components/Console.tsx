import { Terminal } from 'lucide-react';

interface LogEntry {
  type: 'log' | 'error' | 'warn';
  message: string;
  timestamp: string;
}

interface ConsoleProps {
  logs: LogEntry[];
  onClear: () => void;
}

export default function Console({ logs, onClear }: ConsoleProps) {
  return (
    <div id="virtual-console" className="h-40 shrink-0 bg-[#0A0A0A] border-t-2 border-black flex flex-col overflow-hidden">
      <div className="bg-black/90 px-6 py-1.5 border-b border-white/5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
          <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white/30">SYSTEM_DIAGNOSTICS_LOG</span>
        </div>
        <button 
          onClick={onClear}
          className="text-[8px] font-bold uppercase text-white/20 hover:text-white/60 transition-colors border border-white/5 px-2 py-0.5 hover:border-white/10"
        >
          Clear_Buffer
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 font-mono text-[10px] space-y-0.5 bg-[radial-gradient(circle_at_center,_#0a0a0a_0%,_#000_100%)]">
        {logs.length === 0 ? (
          <div className="text-white/10 italic">Initializing runtime monitors... Standing by.</div>
        ) : (
          logs.map((log, i) => (
            <div key={`${log.timestamp}-${i}`} className={`flex gap-4 py-0.5 border-b border-white/[0.02] ${log.type === 'error' ? 'text-red-400' : log.type === 'warn' ? 'text-yellow-400' : 'text-emerald-400/70'}`}>
              <span className="opacity-10 shrink-0 w-20 text-[9px]">[{log.timestamp}]</span>
              <span className="opacity-30 shrink-0 w-12 font-black uppercase text-[9px]">{log.type}</span>
              <span className="break-all whitespace-pre-wrap">{log.message}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
