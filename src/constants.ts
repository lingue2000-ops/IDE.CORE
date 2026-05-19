import { Exercise } from './types';

export const DEFAULT_EXERCISES: Exercise[] = [
  {
    id: '1',
    title: 'Welcome to Playground',
    description: 'A simple example showing HTML, CSS and Tailwind integration.',
    html: `<div class="min-h-screen bg-linear-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center p-4">
  <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-8 shadow-2xl border border-white/20 max-w-md w-full text-white">
    <h1 id="main-title" class="text-4xl font-bold bg-clip-text text-transparent bg-linear-to-r from-white to-white/60 mb-4">
      Editor Pro
    </h1>
    <p class="text-white/80 mb-6 leading-relaxed">
      Experiment with HTML, CSS, and Tailwind directly in your browser. Changes are reflected in real-time.
    </p>
    <button id="action-btn" class="w-full py-3 px-6 bg-white text-purple-600 rounded-xl font-bold hover:scale-105 transition-transform active:scale-95 shadow-lg">
      Click Me
    </button>
  </div>
</div>`,
    css: `/* You can add custom CSS here */
#main-title {
  animation: shine 3s infinite;
}

@keyframes shine {
  0% { opacity: 0.8; }
  50% { opacity: 1; }
  100% { opacity: 0.8; }
}`,
    js: `// JavaScript interactive code
const button = document.getElementById('action-btn');
const title = document.getElementById('main-title');

button.addEventListener('click', () => {
  const colors = ['#fff', '#6366f1', '#a855f7', '#ec4899'];
  const randomColor = colors[Math.floor(Math.random() * colors.length)];
  
  title.style.color = randomColor;
  button.textContent = "Color Changed!";
  
  setTimeout(() => {
    button.textContent = "Click Me";
  }, 1000);
});`,
    data: JSON.stringify({ version: "2.4.0", status: "stable", environment: "web" }, null, 2)
  },
  {
    id: '2',
    title: 'Tailwind Cards',
    description: 'Bento grid layout using Tailwind CSS utility classes.',
    html: `<div class="p-8 bg-zinc-950 min-h-screen text-white">
  <div class="grid grid-cols-1 md:grid-cols-4 gap-4 max-w-6xl mx-auto">
    <div class="md:col-span-2 md:row-span-2 bg-zinc-900 border border-zinc-800 rounded-3xl p-8 hover:border-zinc-700 transition-colors">
      <h2 class="text-3xl font-bold mb-4">Main Feature</h2>
      <p class="text-zinc-400">Large feature description goes here. Perfect for highlighting your biggest strength.</p>
    </div>
    <div class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
      <h3 class="font-bold mb-2">Stat 1</h3>
      <p class="text-2xl text-indigo-500">99.9%</p>
    </div>
    <div class="bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
      <h3 class="font-bold mb-2">Stat 2</h3>
      <p class="text-2xl text-emerald-500">24/7</p>
    </div>
    <div class="md:col-span-2 bg-zinc-900 border border-zinc-800 rounded-3xl p-6">
      <h3 class="font-bold mb-2">Secondary Row</h3>
      <p class="text-zinc-400">A wide card for metrics or simple descriptions.</p>
    </div>
  </div>
</div>`,
    css: '',
    js: ''
  }
];
