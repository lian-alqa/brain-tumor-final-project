import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { analyzeImage, getAvailableModels } from '../services/analysisService';
import { errorMessage } from '../services/api';
import { models } from '../config/modelRegistry';
import { appConfig } from '../config/appConfig';
import type { FusionConfig, FusionResult, ModelResult, Task } from '../types/analysis';

export interface HistoryRecord { time: string; file: string; models: number; demo: boolean }
function loadHistory(): HistoryRecord[] {
  try { return JSON.parse(localStorage.getItem('history') ?? '[]'); } catch { return []; }
}

function useAnalysisState() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [tasks, setTasks] = useState<Task[]>(['classification']);
  const [selected, setSelected] = useState<string[]>([]);
  const [results, setResults] = useState<ModelResult[]>([]);
  const [fusion, setFusion] = useState<FusionResult[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [available, setAvailable] = useState<string[] | null>(null);

  const [history, setHistory] = useState<HistoryRecord[]>(loadHistory);
  const [modelError, setModelError] = useState('');
  const refreshModels = () => { setModelError(''); getAvailableModels().then(setAvailable).catch(e => { setAvailable([]); setModelError(errorMessage(e)); }); };
  useEffect(refreshModels, []);

  async function chooseFile(f: File | null) {
    setError(''); setResults([]); setFusion([]);
    if (f && (!appConfig.accepted.includes(f.type) || f.size > appConfig.maxFileMb * 1048576))
      return setError(`Use a PNG or JPEG up to ${appConfig.maxFileMb} MB.`);
    if (!f) { setFile(null); setPreview(''); return; }
    const url = URL.createObjectURL(f);
    const img = new Image();
    img.src = url;
    try { await img.decode(); } catch { return setError('This image could not be read.'); }
    setSize({ width: img.naturalWidth, height: img.naturalHeight });
    setFile(f); setPreview(url);
  }
  const usable = models.filter(m => tasks.includes(m.task) && (available === null || available.includes(m.id)));
  const chosen = selected.filter(id => usable.some(m => m.id === id));
  async function analyze(config?: FusionConfig, ids: string[] = chosen) {
    if (!file) return;
    setLoading(true); setError(''); setResults([]); setFusion([]);
    try {
      const used = [...new Set(models.filter(m => ids.includes(m.id)).map(m => m.task))];
      const res = await analyzeImage(file, { tasks: used, models: ids, fusion: config }, size);
      setResults(res.results); setFusion(res.fusion ?? []);
      const next = [{ time: new Date().toLocaleString(), file: file.name, models: ids.length, demo: appConfig.useMock }, ...history].slice(0, 10);
      setHistory(next);
      try { localStorage.setItem('history', JSON.stringify(next)); } catch { /* storage unavailable */ }
    } catch (e) { setError(errorMessage(e)); }
    finally { setLoading(false); }
  }
  return { file, preview, size, tasks, setTasks, selected, setSelected, chosen, usable, results, fusion, available, history, modelError, refreshModels, error, loading, chooseFile, analyze };
}
const Ctx = createContext<ReturnType<typeof useAnalysisState> | null>(null);
export const AnalysisProvider = ({ children }: { children: ReactNode }) => <Ctx.Provider value={useAnalysisState()}>{children}</Ctx.Provider>;
export const useAnalysis = () => useContext(Ctx)!;
