import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAnalysis } from '../hooks/useAnalysis';
import { models } from '../config/modelRegistry';
import type { FusionConfig } from '../types/analysis';

export default function Fusion() {
  const a = useAnalysis();
  const [strategy, setStrategy] = useState<NonNullable<FusionConfig['score_strategy']>>('average');
  const [f, setF] = useState({ handcrafted: 'HOG', cnn: 'ResNet50', classifier: 'SVM' });
  const [ids, setIds] = useState<string[]>([]);
  const list = models.filter(m => m.task === 'classification' && (a.available === null || a.available.includes(m.id)));
  const options = { handcrafted: ['HOG', 'Gabor', 'LBP', 'ORB', 'SIFT'], cnn: ['EfficientNetB0', 'DenseNet121', 'MobileNetV2', 'ResNet50'], classifier: ['ANN', 'SVM', 'KNN'] };
  return <div className="space-y-4">
    <h1 className="text-2xl font-semibold">Fusion analysis</h1>
    {!a.file && <p>Upload an image on the <Link className="underline" to="/analysis">analysis page</Link> first.</p>}
    <section className="card space-y-2"><h2 className="font-medium">Feature-level fusion</h2>
      <p>Handcrafted and CNN features are concatenated, then classified.</p>
      {(Object.keys(options) as (keyof typeof options)[]).map(k => <label key={k} className="mr-4 capitalize">{k} <select value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })}>{options[k].map(o => <option key={o}>{o}</option>)}</select></label>)}
      <button className="btn block" disabled={!a.file || a.loading} onClick={() => a.analyze({ enabled: true, methods: ['feature_level'], feature: f }, [])}>Run feature fusion</button>
    </section>
    <section className="card space-y-2"><h2 className="font-medium">Score-level fusion</h2>
      <label>Method <select value={strategy} onChange={e => setStrategy(e.target.value as typeof strategy)}>{['average', 'weighted', 'stacking'].map(o => <option key={o}>{o}</option>)}</select></label>
      <div className="max-h-48 overflow-auto">{list.map(m => <label key={m.id} className="block"><input type="checkbox" checked={ids.includes(m.id)} onChange={() => setIds(ids.includes(m.id) ? ids.filter(x => x !== m.id) : [...ids, m.id])} /> {m.member}: {m.name}</label>)}</div>
      <button className="btn" disabled={!a.file || ids.length < 2 || a.loading} onClick={() => a.analyze({ enabled: true, methods: ['score_level'], score_strategy: strategy }, ids)}>Run score fusion ({ids.length})</button>
    </section>
    {a.loading && <p>Analyzing…</p>}
    {a.error && <p role="alert" className="card text-red-700">{a.error}</p>}
    {a.fusion.map(r => <article key={r.method} className="card">
      <h2 className="font-medium">{r.method.replace('_', ' ')}: {r.status}</h2>
      {r.label && <p>{r.label}{r.confidence !== undefined && `, ${(r.confidence * 100).toFixed(1)}%`}</p>}
      {r.error && <p>{r.error}</p>}
      {Object.entries(r.metrics ?? {}).map(([k, v]) => <p key={k}>{k}: {v}</p>)}
      {a.results.map(x => <p key={x.model_id} className="text-sm">{models.find(m => m.id === x.model_id)?.name}: {x.classification ? `${x.classification.label}, ${(x.classification.confidence * 100).toFixed(1)}%` : x.status}</p>)}
    </article>)}
  </div>;
}
