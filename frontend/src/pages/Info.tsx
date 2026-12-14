import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { models } from '../config/modelRegistry';
import { getHealth } from '../services/metricsService';
import { useAnalysis } from '../hooks/useAnalysis';
import { errorMessage } from '../services/api';
const members = ['Shada Ahmed Alshomrani', 'Ayah Abdullah Fallatah', 'Retaj Mohammed Alsulami', 'Layan Majed Qadi'];
const count = (t: string) => models.filter(m => m.task === t).length;

export function Dashboard() {
  const [health, setHealth] = useState('Checking backend…');
  const { history } = useAnalysis();
  useEffect(() => { getHealth().then(setHealth).catch(e => setHealth(errorMessage(e))); }, []);
  return <div className="space-y-4">
    <h1 className="text-2xl font-semibold">Brain Tumor Analysis Using Computer Vision</h1>
    <p>Classification, detection, segmentation and fusion on MRI images.</p>
    <p className="card">{health}</p>
    <div className="grid gap-3 md:grid-cols-3">{['classification', 'detection', 'segmentation'].map(t =>
      <div key={t} className="card"><p className="text-3xl">{count(t)}</p><p>{t} models</p></div>)}</div>
    <ul className="card">{members.map(m => <li key={m}>{m}</li>)}</ul>
    <section className="card"><h2 className="font-medium">Recent analyses on this browser</h2>
      {history.length ? history.map((r, i) => <p key={i}>{r.time}: {r.file}, {r.models} models{r.demo && ' (DEMO DATA)'}</p>) : <p>None yet.</p>}</section>
    <Link className="btn inline-block" to="/analysis">Analyze an image</Link>
  </div>;
}

export function About() {
  return <div className="space-y-4">
    <h1 className="text-2xl font-semibold">About the project</h1>
    <p>Brain Tumor Analysis Using Computer Vision. CPCS-432 Artificial Intelligence II, King Abdulaziz University.</p>
    <p>Group: {members.join(', ')}.</p>
    <p>Datasets: details to be added by the group.</p>
    <p>Methodology: Assignment 1 pairs handcrafted features with classical classifiers and trains CNNs. Assignment 2 applies transfer learning, detection and segmentation.</p>
    <p>Tasks: classification labels an image Tumor or No Tumor, detection locates regions with boxes, and segmentation marks them pixel by pixel.</p>
    <ul className="card columns-1 md:columns-2">{models.map(m => <li key={m.id}>{m.member}, A{m.assignment}: {m.name}</li>)}</ul>
  </div>;
}
