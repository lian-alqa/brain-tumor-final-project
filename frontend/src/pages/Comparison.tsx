import { useEffect, useState } from 'react';
import { Bar, BarChart, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { models } from '../config/modelRegistry';
import { getModelMetrics } from '../services/metricsService';
import { errorMessage } from '../services/api';
import type { ModelMetrics, Task } from '../types/analysis';
const keys = { classification: ['accuracy', 'precision', 'recall', 'f1', 'cv_mean', 'cv_std', 'test_accuracy'], detection: ['map'], segmentation: ['iou', 'dice'] } as const;
const fill = ['#0f766e', '#f59e0b', '#3b82f6', '#ef4444', '#8b5cf6', '#64748b', '#22c55e'];

export default function Comparison() {
  const [data, setData] = useState<ModelMetrics[] | null>(null);
  const [error, setError] = useState('');
  const [task, setTask] = useState<Task>('classification');
  const [member, setMember] = useState('');
  const [assignment, setAssignment] = useState('');
  const [arch, setArch] = useState('');
  useEffect(() => { getModelMetrics().then(setData).catch(e => setError(errorMessage(e))); }, []);
  const rows = (data ?? []).flatMap(d => {
    const m = models.find(x => x.id === d.model_id);
    return m && m.task === task && (!member || m.member === member) && (!assignment || String(m.assignment) === assignment) && m.name.toLowerCase().includes(arch.toLowerCase())
      ? [{ ...d, name: `${m.member}: ${m.name}` }] : [];
  });
  return <div className="space-y-4">
    <h1 className="text-2xl font-semibold">Model comparison</h1>
    <div className="flex flex-wrap gap-2">
      <select className="card" aria-label="Task" value={task} onChange={e => setTask(e.target.value as Task)}>{Object.keys(keys).map(k => <option key={k}>{k}</option>)}</select>
      <select className="card" aria-label="Member" value={member} onChange={e => setMember(e.target.value)}><option value="">All members</option>{['Shada', 'Ayah', 'Retaj', 'Layan'].map(k => <option key={k}>{k}</option>)}</select>
      <select className="card" aria-label="Assignment" value={assignment} onChange={e => setAssignment(e.target.value)}><option value="">Both assignments</option><option value="1">Assignment 1</option><option value="2">Assignment 2</option></select>
      <input className="card" placeholder="Filter by architecture" value={arch} onChange={e => setArch(e.target.value)} />
    </div>
    {error && <p role="alert" className="card text-red-700">{error}</p>}
    {!data && !error && <p>Loading metrics…</p>}
    {data && !rows.length && <p>No metrics for these filters.</p>}
    {rows.length > 0 && <>
      <div className="overflow-x-auto"><div style={{ minWidth: rows.length * 60 }}><ResponsiveContainer height={320}>
        <BarChart data={rows}><XAxis dataKey="name" tick={{ fontSize: 10 }} /><YAxis domain={[0, 1]} /><Tooltip /><Legend />
          {keys[task].map((k, i) => <Bar key={k} dataKey={k} fill={fill[i]} />)}</BarChart>
      </ResponsiveContainer></div></div>
      <div className="card overflow-x-auto"><table className="w-full text-left text-sm">
        <thead><tr><th>Model</th>{keys[task].map(k => <th key={k}>{k}</th>)}</tr></thead>
        <tbody>{rows.map(r => <tr key={r.model_id}><td>{r.name}</td>{keys[task].map(k => <td key={k}>{r[k as keyof ModelMetrics] ?? 'n/a'}</td>)}</tr>)}</tbody>
      </table></div></>}
  </div>;
}
