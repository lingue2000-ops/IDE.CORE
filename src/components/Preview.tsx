import { useState, useEffect } from 'react';
import { PlaygroundState } from '../types';
import { Terminal } from 'lucide-react';

interface PreviewProps {
  state: PlaygroundState;
}

interface LogEntry {
  type: 'log' | 'error' | 'warn';
  message: string;
  timestamp: string;
}

export default function Preview({ state }: PreviewProps) {
  const [srcDoc, setSrcDoc] = useState('');

  useEffect(() => {
    const timeout = setTimeout(() => {
      const escape = (str: string) => (str || '')
        .replace(/\\/g, '\\\\')
        .replace(/`/g, '\\`')
        .replace(/\$/g, '\\$');

      const content = `
        <!DOCTYPE html>
        <html lang="en">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <script src="https://unpkg.com/@tailwindcss/browser@4"></script>
            <style>
              ${escape(state.css)}
              body { margin: 0; padding: 0; min-height: 100vh; font-family: sans-serif; background: white; color: black; }
            </style>
            <script>
              (function() {
                const originalConsole = { ...console };
                const sendLog = (type, args) => {
                  window.parent.postMessage({
                    type: "PLAYGROUND_LOG",
                    logType: type,
                    message: args.map(arg => {
                      try {
                        if (arg instanceof Error) return arg.stack || arg.message;
                        return typeof arg === "object" ? JSON.stringify(arg) : String(arg);
                      } catch(e) { return "[Unserializable]"; }
                    }).join(" ")
                  }, "*");
                };
                console.log = (...args) => { originalConsole.log(...args); sendLog("log", args); };
                console.error = (...args) => { originalConsole.error(...args); sendLog("error", args); };
                console.warn = (...args) => { originalConsole.warn(...args); sendLog("warn", args); };
                
                window.onerror = (message, source, lineno, colno, error) => {
                  if (typeof message === 'string' && (
                      message.includes('ResizeObserver') || 
                      message.includes('Script error')
                  )) return true;
                  const details = error ? (error.stack || error.message) : message;
                  sendLog("error", [details + (lineno ? " (line " + lineno + ")" : "")]);
                };
              })();
            </script>
          </head>
          <body>
            <div id="root">${escape(state.html)}</div>
            <script type="text/javascript">
              (function() {
                try {
                  const rawData = ${JSON.stringify(state.data || 'null')};
                  try { 
                    window.data = JSON.parse(rawData); 
                  } catch(e) { 
                    window.data = rawData; 
                  }
                } catch (e) { 
                  window.data = null; 
                }

                try {
                  ${escape(state.js)}
                } catch (err) {
                  console.error("Runtime Error:", err.stack || err.message);
                }
              })();
            </script>
          </body>
        </html>
      `;
      
      setSrcDoc(content);
    }, 500);

    return () => clearTimeout(timeout);
  }, [state]);

  return (
    <div id="preview-container" className="flex-1 bg-white relative h-full">
      <iframe
        id="preview-iframe"
        title="preview"
        className="w-full h-full border-none"
        srcDoc={srcDoc}
        sandbox="allow-scripts"
      />
    </div>
  );
}
