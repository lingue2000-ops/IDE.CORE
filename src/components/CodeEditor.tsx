import Editor from '@monaco-editor/react';

interface CodeEditorProps {
  language: 'html' | 'css' | 'javascript';
  value: string;
  onChange: (value: string | undefined) => void;
  title: string;
}

export default function CodeEditor({ language, value, onChange, title }: CodeEditorProps) {
  return (
    <div id={`editor-container-${language}`} className="flex flex-col h-full bg-[#111] border-r border-white/5">
      <div className="flex items-center justify-between px-4 py-2 bg-black/40 border-b border-white/10">
        <span className="text-[10px] font-black tracking-[0.2em] text-white/40 uppercase">{title}</span>
      </div>
      <div className="flex-1 overflow-hidden">
        <Editor
          height="100%"
          language={language}
          value={value}
          onChange={onChange}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            padding: { top: 16 },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            wordWrap: 'on',
          }}
        />
      </div>
    </div>
  );
}
