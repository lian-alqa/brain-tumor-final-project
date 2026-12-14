import { useEffect, useRef, useState } from 'react';
import type { Box } from '../types/analysis';
const colors: Record<string, string> = { Glioma: '#ef4444', Meningioma: '#f59e0b', Pituitary: '#3b82f6', 'No Tumor': '#22c55e' };

export function BoundingBoxes({ src, boxes }: { src: string; boxes: Box[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const img = new Image();
    let active = true;
    img.onload = () => {
      const c = ref.current;
      if (!c || !active) return;
      c.width = img.naturalWidth; c.height = img.naturalHeight;
      const g = c.getContext('2d')!;
      g.drawImage(img, 0, 0);
      const font = Math.max(10, c.width / 35);
      g.font = `${font}px sans-serif`; g.lineWidth = Math.max(2, c.width / 250);
      for (const b of boxes) {
        g.strokeStyle = g.fillStyle = colors[b.label] ?? '#fff';
        g.strokeRect(b.x_min, b.y_min, b.x_max - b.x_min, b.y_max - b.y_min);
        g.fillText(`${b.label} ${(b.confidence * 100).toFixed(1)}%`, b.x_min, Math.max(font, b.y_min - 4));
      }
    };
    img.src = src;
    return () => { active = false; };
  }, [src, boxes]);
  return <canvas ref={ref} className="w-full max-w-lg" aria-label="MRI with detected boxes" />;
}

/** The mask should be a transparent PNG matching the MRI dimensions. */
export function MaskOverlay({ src, mask }: { src: string; mask: string }) {
  const [view, setView] = useState<'original' | 'mask' | 'overlay'>('overlay');
  return <div className="max-w-lg space-y-2">
    <div className="flex gap-2">{(['original', 'mask', 'overlay'] as const).map(v =>
      <button key={v} className={`card capitalize ${view === v ? 'border-teal-700' : ''}`} onClick={() => setView(v)}>{v}</button>)}</div>
    <div className="relative bg-black">
      <img src={src} alt="Original MRI" className={`w-full ${view === 'mask' ? 'invisible' : ''}`} />
      {view !== 'original' && <img src={mask} alt="Predicted mask" className={`absolute inset-0 h-full w-full ${view === 'overlay' ? 'opacity-50' : ''}`} />}
    </div>
  </div>;
}
