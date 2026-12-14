import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import ImageAnalysis from './pages/ImageAnalysis';
import Results from './pages/Results';
import { Dashboard, About } from './pages/Info';
import Fusion from './pages/Fusion';
import Comparison from './pages/Comparison';
import { Brain } from 'lucide-react';
import { appConfig } from './config/appConfig';
import type { Task } from './types/analysis';
const tasks: Task[] = ['classification', 'detection', 'segmentation'];

export default function App() {
  return <div className="md:flex min-h-screen">
    <nav className="flex flex-wrap gap-3 bg-slate-900 p-4 text-white md:w-52 md:flex-col">
      <strong><Brain className="mr-2 inline" size={18} />Brain Tumor Analysis</strong>
      {['dashboard', 'analysis', ...tasks, 'fusion', 'comparison', 'about'].map(p => <NavLink key={p} to={`/${p}`} className={({ isActive }) => `capitalize ${isActive ? 'underline' : ''}`}>{p}</NavLink>)}
    </nav>
    <main className="flex-1 space-y-4 p-4 md:p-8">
      {appConfig.useMock && <p className="card border-amber-500 bg-amber-100 font-semibold">DEMO DATA: results are placeholders, not model predictions.</p>}
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/fusion" element={<Fusion />} />
        <Route path="/comparison" element={<Comparison />} />
        <Route path="/about" element={<About />} />
        <Route path="/analysis" element={<ImageAnalysis />} />
        {tasks.map(t => <Route key={t} path={`/${t}`} element={<Results key={t} task={t} />} />)}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      <footer className="text-sm text-slate-500">This application is developed for educational and research purposes only. It is not intended to provide medical diagnoses or replace professional medical advice.</footer>
    </main>
  </div>;
}
