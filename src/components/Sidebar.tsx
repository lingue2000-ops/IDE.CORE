import { Exercise } from '../types';
import { Upload, FileCode, CheckCircle2, Info } from 'lucide-react';
import { motion } from 'motion/react';
import { ChangeEvent } from 'react';

interface SidebarProps {
  exercises: Exercise[];
  currentId: string;
  onSelect: (exercise: Exercise) => void;
  onUpload: (exercises: Exercise[]) => void;
}

export default function Sidebar({ exercises, currentId, onSelect, onUpload }: SidebarProps) {
  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    // ... (logic remains same, just need to make sure imports are there)
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        
        const processItem = (item: any, fileName?: string): Exercise => {
          // Default state - Always generate a fresh ID for processed items to avoid collisions
          const exercise: Exercise = {
            id: Math.random().toString(36).substr(2, 9),
            title: item.title || fileName?.replace('.json', '') || 'Imported Module',
            description: item.description || 'Module loaded from JSON',
            html: '',
            css: '',
            js: '',
            data: JSON.stringify(item, null, 2)
          };

          const keys = Object.keys(item);
          
          // First pass: identify explicit roles but verify content
          keys.forEach(key => {
            const lowerKey = key.toLowerCase();
            const val = item[key];
            if (typeof val !== 'string') return;
            const trimmed = val.trim();
            if (!trimmed) return;

            const looksLikeHtml = trimmed.startsWith('<') && trimmed.includes('>') && (trimmed.includes('</') || trimmed.includes('/>') || trimmed.length > 10);
            const looksLikeJs = (trimmed.includes('function') || trimmed.includes('=>') || trimmed.includes('console.') || trimmed.includes('document.') || trimmed.includes('window.') || trimmed.includes('let ') || trimmed.includes('const '));

            // Core roles
            const isHtmlKey = ['html', 'struttura', 'interfaccia', 'template', 'view', 'ui', 'render', 'markup'].some(k => lowerKey.includes(k));
            const isJsKey = ['js', 'javascript', 'script', 'codice', 'esercizio', 'logic', 'code', 'solution'].some(k => lowerKey.includes(k));
            const isCssKey = ['css', 'stili', 'grafica', 'style', 'stylesheet', 'design', 'look'].some(k => lowerKey.includes(k));
            const isTailwindKey = lowerKey === 'tailwind' || lowerKey.includes('class');

            // Logic:
            // 1. If it looks like HTML, it MUST be HTML
            if (looksLikeHtml) {
              if (!exercise.html || isHtmlKey) exercise.html = val;
              return;
            }

            // 2. If it is a JS key, ONLY assign if it actually looks like JS or if we have no better place
            if (isJsKey) {
              if (looksLikeJs) {
                exercise.js = val;
                return;
              }
              // If it's an ambiguous key but doesn't look like code, it might be a class list
              const looksLikeTailwindClass = /^[a-z0-9\s:\[\]\/\.-]+$/.test(trimmed) && !trimmed.includes(';') && !trimmed.includes('(') && !trimmed.includes('{');
              
              if (looksLikeTailwindClass && (trimmed.includes(' ') || isTailwindKey)) {
                if (!exercise.html) {
                  exercise.html = `<div class="${trimmed}">\n  <!-- Generated from ${key} class list -->\n  <div id="content">Module Content</div>\n</div>`;
                  return;
                }
              }
              // Fallback for JS keys that might be valid code but didn't trigger looksLikeJs
              if (!exercise.js && !looksLikeHtml && !looksLikeTailwindClass) exercise.js = val;
              return;
            }

            // 3. If it is a CSS key
            if (isCssKey) {
              if (!exercise.css || lowerKey === 'css') exercise.css = val;
              return;
            }

            // 4. Handle class strings (Tailwind) explicitly
            if (isTailwindKey) {
               if (!exercise.html) {
                 exercise.html = `<div class="${trimmed}">\n  <!-- Generated from ${key} -->\n  <p class="font-bold">Content Wrapper</p>\n</div>`;
               }
               return;
            }
          });

          // Second pass: catch-all for anything missed
          if (!exercise.html || !exercise.js) {
            keys.forEach(key => {
              if (exercise.html && exercise.js) return;
              const val = item[key];
              if (typeof val !== 'string' || val.length < 5) return;
              const trimmed = val.trim();
              
              const looksLikeHtml = trimmed.startsWith('<') && trimmed.includes('>');
              const looksLikeJs = (trimmed.includes('function') || trimmed.includes('=>') || trimmed.includes('console.'));

              if (!exercise.html && looksLikeHtml) exercise.html = val;
              else if (!exercise.js && looksLikeJs) exercise.js = val;
            });
          }

          // Final Fallback: If still empty, provide a generic interactive viewer
          if (!exercise.html && !exercise.js) {
             exercise.html = `<div id="app" class="p-8">\n  <h1 class="text-3xl font-black uppercase mb-4">${exercise.title}</h1>\n  <div id="content" class="space-y-4"></div>\n</div>`;
             exercise.js = `// Data available in window.data\nconst content = document.getElementById("content");\n\nif (typeof window.data === 'object' && window.data !== null) {\n  Object.keys(window.data).forEach(key => {\n    const div = document.createElement("div");\n    div.className = "p-4 border-2 border-black";\n    div.innerHTML = \`<span class="text-emerald-500 font-mono">\${key}:</span> \${JSON.stringify(window.data[key])}\`;\n    content.appendChild(div);\n  });\n} else {\n  content.innerText = "Value: " + window.data;\n}`;
          }

          return exercise;
        };

        let newExercises: Exercise[] = [];
        if (Array.isArray(json)) {
          // If it's a list of exercises or a list of items to work with
          newExercises = json.map((item, idx) => processItem(item, idx === 0 ? file.name : undefined));
        } else {
          // Single exercise or generic object
          newExercises = [processItem(json, file.name)];
        }
        
        onUpload(newExercises);
      } catch (err) {
        alert('Could not parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div id="module-bar" className="bg-[#050505] border border-white/5 rounded-sm p-1.5 flex items-center gap-4 overflow-x-auto whitespace-nowrap min-h-[48px]">
      <div className="px-3 border-r border-white/10 flex items-center gap-2 shrink-0">
        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
        <span className="text-[9px] font-black uppercase tracking-widest text-white/40">Modules</span>
      </div>

      <div className="flex gap-1 shrink-0">
        {exercises.map((ex, index) => (
          <button
            key={ex.id}
            onClick={() => onSelect(ex)}
            className={`px-3 py-1.5 transition-all border-b-2 font-bold uppercase text-[9px] tracking-wide ${
              currentId === ex.id 
                ? 'bg-emerald-500/10 border-emerald-500 text-white' 
                : 'text-white/20 border-transparent hover:text-white/50'
            }`}
          >
            <span className="font-mono text-[8px] opacity-20 mr-1.5">{(index + 1).toString().padStart(2, '0')}</span>
            {(ex.title || 'untitled').replace(/\s+/g, '_')}
          </button>
        ))}
      </div>

      <div className="ml-auto flex items-center gap-3 pr-2 shrink-0">
        <label className="flex items-center gap-2 px-3 py-1 border border-white/5 rounded-sm hover:bg-white/5 cursor-pointer transition-all">
          <Upload className="w-2.5 h-2.5 text-emerald-400" />
          <span className="text-[8px] font-black uppercase tracking-widest text-white/40">Upload_JSON</span>
          <input type="file" accept=".json" className="hidden" onChange={handleFileUpload} />
        </label>
      </div>
    </div>
  );
}
