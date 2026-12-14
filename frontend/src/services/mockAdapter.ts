import { models } from '../config/modelRegistry';
import type { AnalysisRequest, AnalysisResponse } from '../types/analysis';
/** DEMO DATA only: fixed placeholder values that ignore the image content. */
export async function mockAnalyze(req: AnalysisRequest, width: number, height: number): Promise<AnalysisResponse> {
  await new Promise(r => setTimeout(r, 800));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><ellipse cx="${width * .5}" cy="${height * .5}" rx="${width * .15}" ry="${height * .12}" fill="red"/></svg>`;
  return { fusion: req.fusion?.methods.map(method => ({ method, status: 'success' as const, label: 'Tumor' as const, confidence: .5 })), results: req.models.map(id => {
    const task = models.find(m => m.id === id)!.task;
    const base = { model_id: id, status: 'success' as const, inference_ms: 100 };
    if (task === 'classification') return { ...base, classification: { label: 'Tumor' as const, confidence: .5 } };
    if (task === 'detection') return { ...base, boxes: [{ x_min: width * .35, y_min: height * .38, x_max: width * .65, y_max: height * .62, label: 'Glioma', confidence: .5 }] };
    return { ...base, segmentation: { mask_url: `data:image/svg+xml,${encodeURIComponent(svg)}` } };
  }) };
}
