/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import CodeEditor from './components/CodeEditor';
import Preview from './components/Preview';
import Console from './components/Console';
import { Exercise, PlaygroundState } from './types';
import { DEFAULT_EXERCISES } from './constants';
import { Layout, Maximize2, Minimize2, Download, Code2, Palette, FileJson, Terminal } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LogEntry {
  type: 'log' | 'error' | 'warn';
  message: string;
  timestamp: string;
}

export default function App() {
  const [exercises, setExercises] = useState<Exercise[]>(DEFAULT_EXERCISES);
  const [currentExerciseId, setCurrentExerciseId] = useState<string>(DEFAULT_EXERCISES[0].id);
  const [state, setState] = useState<PlaygroundState>({
    html: DEFAULT_EXERCISES[0].html,
    css: DEFAULT_EXERCISES[0].css,
    js: DEFAULT_EXERCISES[0].js,
    data: DEFAULT_EXERCISES[0].data || '[]',
  });
  const [activeTab, setActiveTab] = useState<'html' | 'css' | 'js' | 'data'>('html');
  const [showPreview, setShowPreview] = useState(true);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showConsole, setShowConsole] = useState(true);
  const [logs, setLogs] = useState<LogEntry[]>([]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'PLAYGROUND_LOG') {
        const { logType, message } = event.data;
        setLogs(prev => [...prev, {
          type: logType,
          message: typeof message === 'object' ? JSON.stringify(message, null, 2) : String(message),
          timestamp: new Date().toLocaleTimeString()
        }].slice(-50));
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
    setLogs([]); // Clear logs on code change
  }, [state]);

  useEffect(() => {
    const exercise = exercises.find(ex => ex.id === currentExerciseId);
    if (exercise) {
      setState({
        html: exercise.html,
        css: exercise.css,
        js: exercise.js,
        data: exercise.data || '[]',
      });
    }
  }, [currentExerciseId, exercises]);

  const handleSelectExercise = (exercise: Exercise) => {
    setCurrentExerciseId(exercise.id);
  };

  const handleUploadExercises = (newExercises: Exercise[]) => {
    setExercises(prev => [...prev, ...newExercises]);
    if (newExercises.length > 0) {
      setCurrentExerciseId(newExercises[0].id);
    }
  };

  const handleDownload = () => {
    const current = exercises.find(ex => ex.id === currentExerciseId);
    const data = {
      ...current,
      html: state.html,
      css: state.css,
      js: state.js,
      data: state.data,
    };
    const blob = new Blob([JSON.stringify([data], null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${current?.title || 'exercise'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div id="playground-root" className="flex h-screen w-full bg-[#030303] font-sans text-[#F0F0F0] overflow-hidden flex-col">
      {/* Top Module Selection Bar (Compact) */}
      {!isFullScreen && (
        <div className="px-2 pt-2">
          <Sidebar
            exercises={exercises}
            currentId={currentExerciseId}
            onSelect={handleSelectExercise}
            onUpload={handleUploadExercises}
          />
        </div>
      )}

      <main className="flex-1 flex flex-col min-h-0 min-w-0 bg-[#0A0A0A] border border-white/5 rounded-t-lg mx-2 mt-2 overflow-hidden shadow-2xl">
        {/* Toolbar (Slimmer) */}
        <header className="flex justify-between items-center px-6 py-2 border-b border-white/5 bg-black/60 shrink-0">
          <div className="flex flex-col">
            <h1 className="text-3xl font-black tracking-tighter leading-none uppercase flex items-center gap-2">
              IDE<span className="text-emerald-500">.</span>CORE
              <span className="text-[10px] font-mono opacity-20 tracking-[0.2em] ml-2">V.2.4.0</span>
            </h1>
          </div>

          <div className="flex gap-6 items-center">
             <div className="hidden md:flex flex-col text-right">
                <span className="text-[8px] font-bold text-white/20 uppercase tracking-widest leading-none mb-1">Active_Objective</span>
                <span className="text-[10px] text-emerald-500/60 font-medium truncate max-w-[300px] italic">
                   {exercises.find(e => e.id === currentExerciseId)?.description || 'No objective specified.'}
                </span>
             </div>
             <div className="h-4 w-px bg-white/10" />
            <div className="flex items-center gap-2">
              <button 
                onClick={handleDownload}
                className="px-4 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 font-bold uppercase text-[9px] tracking-widest hover:bg-emerald-500/20 transition-all rounded-sm"
              >
                Dump_Source
              </button>
              <button 
                onClick={() => setIsFullScreen(!isFullScreen)}
                className="p-1.5 border border-white/10 rounded-sm text-white/40 hover:text-white transition-all hover:bg-white/5"
              >
                {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
              <button 
                onClick={() => setShowConsole(!showConsole)}
                className={`p-1.5 border rounded-sm transition-all ${showConsole ? 'bg-emerald-500/20 border-emerald-500 text-emerald-500' : 'border-white/10 text-white/40 hover:text-white hover:bg-white/5'}`}
                title="Toggle System Console"
              >
                <Terminal className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Workspace: Editors & Preview */}
        <div className="flex-1 flex flex-col min-h-0">
          {/* Internal Tab Bar */}
          <nav className="flex gap-px bg-[#050505] border-b border-white/5">
            {[
              { id: 'html', label: 'index.html', icon: Code2 },
              { id: 'css', label: 'styles.css', icon: Palette },
              { id: 'js', label: 'main.js', icon: FileJson },
              { id: 'data', label: 'source.json', icon: FileJson },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-6 py-3 text-[9px] font-black uppercase tracking-widest border-r border-white/5 transition-all ${
                  activeTab === tab.id 
                    ? 'bg-[#111] text-emerald-500 shadow-[inset_0_-2px_0_#10b981]' 
                    : 'bg-black/20 text-white/20 hover:text-white/40 hover:bg-black/40'
                }`}
              >
                {tab.label}
              </button>
            ))}
            <div className="flex-1" />
            <button 
                onClick={() => setShowPreview(!showPreview)}
                className={`px-6 flex items-center gap-2 text-[9px] font-black uppercase tracking-widest transition-all border-l border-white/5 ${
                showPreview ? 'bg-emerald-500 text-white' : 'text-white/20 hover:bg-white/5'
                }`}
            >
                <Layout className="w-3 h-3" />
                Live_Output
            </button>
          </nav>

          {/* Editors vs Preview Split */}
          <div className="flex-1 flex overflow-hidden">
            <div className={`flex-1 transition-all flex flex-col h-full bg-[#0F0F0F] ${showPreview ? 'w-1/2' : 'w-full'}`}>
              <AnimatePresence mode="wait">
                <motion.div 
                  key={activeTab}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.15 }}
                  className="flex-1 h-full"
                >
                  <CodeEditor 
                    language={activeTab === 'html' ? 'html' : activeTab === 'css' ? 'css' : 'javascript'} 
                    value={state[activeTab]} 
                    onChange={v => setState(s => ({ ...s, [activeTab]: v || '' }))}
                    title={`${activeTab.toUpperCase()}_BUFFER`}
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {showPreview && (
              <div id="preview-panel" className="w-1/2 border-l border-white/10 bg-[#050505] flex flex-col h-full">
                <Preview state={state} />
              </div>
            )}
          </div>
        </div>

        {/* Global Console at bottom */}
        {showConsole && <Console logs={logs} onClear={() => setLogs([])} />}
      </main>
    </div>
  );
}
