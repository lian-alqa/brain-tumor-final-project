import { Link } from 'react-router-dom';
import { useAnalysis } from '../hooks/useAnalysis';
import { models } from '../config/modelRegistry';
import type { Task } from '../types/analysis';

export default function ImageAnalysis() {
  const a = useAnalysis();
  const toggle = <T,>(list: T[], v: T) => list.includes(v) ? list.filter(x => x !== v) : [...list, v];
  const shown = models.filter(m => a.tasks.includes(m.task));
  const members = [...new Set(shown.map(m => m.member))];
  return <div className="space-y-4">
    <h1 className="text-2xl font-semibold">Image analysis</h1>
    <label className="card block cursor-pointer border-dashed text-center"
      onDragOver={e => e.preventDefault()}
      onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f && !a.loading) a.chooseFile(f); }}>
      {a.file ? 'Drop or click to replace the MRI image' : 'Drop an MRI image here, or click to browse'}
      <input type="file" accept="image/png,image/jpeg" className="sr-only" disabled={a.loading}
        onChange={e => { const f = e.target.files?.[0]; if (f) a.chooseFile(f); e.target.value = ''; }} />
    </label>
    {a.preview && <div><img src={a.preview} alt="Selected MRI" className="max-h-64" />
      <button className="underline" disabled={a.loading} onClick={() => a.chooseFile(null)}>Remove image</button></div>}
    <fieldset className="card flex flex-wrap gap-4"><legend>Tasks</legend>
      {(['classification', 'detection', 'segmentation'] as Task[]).map(t => <label key={t} className="capitalize">
        <input type="checkbox" checked={a.tasks.includes(t)} onChange={() => a.setTasks(toggle(a.tasks, t))} /> {t}</label>)}
    </fieldset>
    {a.modelError && <p role="alert" className="card text-red-700">{a.modelError} <button className="underline" onClick={a.refreshModels}>Retry</button></p>}
    <div className="flex gap-4">
      <button className="underline" onClick={() => a.setSelected(a.usable.map(m => m.id))}>Select all</button>
      <button className="underline" onClick={() => a.setSelected([])}>Clear</button>
      <span>{a.chosen.length} selected</span>
    </div>
    <div className="grid gap-3 md:grid-cols-2">{members.map(name => <details key={name} className="card">
      <summary>{name}</summary>
      {shown.filter(m => m.member === name).map(m => <label key={m.id} className="block">
        <input type="checkbox" disabled={!a.usable.includes(m)} checked={a.selected.includes(m.id)} onChange={() => a.setSelected(toggle(a.selected, m.id))} /> A{m.assignment}: {m.name} ({m.task}){!a.usable.includes(m) && ', unavailable'}</label>)}
    </details>)}</div>
    <button className="btn" disabled={!a.file || !a.chosen.length || a.loading} onClick={() => a.analyze()}>{a.loading ? 'Analyzing…' : 'Analyze image'}</button>
    {a.error && <p role="alert" className="card border-red-500 text-red-700">{a.error}</p>}
    {a.results.length > 0 && <p>Analysis finished. View <Link className="underline" to="/classification">classification</Link>, <Link className="underline" to="/detection">detection</Link> or <Link className="underline" to="/segmentation">segmentation</Link> results.</p>}
  </div>;
}
