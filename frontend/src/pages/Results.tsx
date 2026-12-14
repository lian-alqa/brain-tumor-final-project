import { useState } from 'react';
import { useAnalysis } from '../hooks/useAnalysis';
import { models } from '../config/modelRegistry';
import { BoundingBoxes, MaskOverlay } from '../components/Overlays';
import type { Task } from '../types/analysis';

const pct = (n?: number) => n === undefined ? 'not returned' : `${(n * 100).toFixed(1)}%`;

export default function Results({ task }: { task: Task }) {
  const { results, preview } = useAnalysis();
  const [picked, setPicked] = useState('');
  const rows = results.flatMap(r => { const m = models.find(x => x.id === r.model_id); return m?.task === task ? [{ r, m }] : []; });
  // Classification lists every registered model; image tasks compare one model at a time.
  const list = task === 'classification'
    ? models.filter(m => m.task === task).map(m => ({ m, r: rows.find(x => x.m.id === m.id)?.r }))
    : rows.filter(x => x.r.model_id === (rows.some(y => y.r.model_id === picked) ? picked : rows[0]?.r.model_id));
  return <div className="space-y-4">
    <h1 className="text-2xl font-semibold capitalize">{task}</h1>
    {!rows.length && <p>No {task} results yet. Run an analysis first.</p>}
    {task !== 'classification' && rows.length > 0 && <select className="card" aria-label="Model" value={list[0]?.m.id} onChange={e => setPicked(e.target.value)}>
      {rows.map(x => <option key={x.m.id} value={x.m.id}>{x.m.member}: {x.m.name}</option>)}</select>}
    <div className={task === 'classification' ? 'grid gap-3 md:grid-cols-2 xl:grid-cols-3' : ''}>
      {(task === 'classification' ? [...new Set(list.map(x => `${x.m.member}, Assignment ${x.m.assignment}`))] : ['']).map(group =>
      <details key={group} open className="col-span-full"><summary className={group ? 'font-medium' : 'hidden'}>{group}</summary>
      <div className={group ? 'grid gap-3 md:grid-cols-2 xl:grid-cols-3' : ''}>
      {list.filter(x => !group || group === `${x.m.member}, Assignment ${x.m.assignment}`).map(({ m, r }) => <article key={m.id} className="card space-y-1">
        <h2 className="font-medium">{m.name}</h2>
        <p className="text-sm text-slate-500">{m.member}, Assignment {m.assignment}</p>
        {m.name.includes(' + ') && <p className="text-sm">Features: {m.name.split(' + ')[0]}. Classifier: {m.name.split(' + ')[1]}.</p>}
        <p>Status: {r?.status ?? 'not run'}{r?.inference_ms !== undefined && `, ${r.inference_ms} ms`}</p>
        {r?.error && <p className="text-red-700">{r.error}</p>}
        {r?.classification && <><p className="text-lg">{r.classification.label}: {pct(r.classification.confidence)}</p>
          <progress className="w-full" value={r.classification.confidence} max={1} /></>}
        {r?.status === 'success' && task === 'detection' && <>
          <BoundingBoxes src={preview} boxes={r.boxes ?? []} />
          {r.boxes?.length ? r.boxes.map((b, i) => <p key={i}>{b.label}: {pct(b.confidence)}</p>) : <p>No boxes returned.</p>}</>}
        {r?.segmentation && <><MaskOverlay src={preview} mask={r.segmentation.mask_url} />
          <p>IoU: {pct(r.segmentation.iou)}, Dice: {pct(r.segmentation.dice)}</p></>}
      </article>)}
      </div></details>)}
    </div>
  </div>;
}
