import { api } from './api';
import { appConfig } from '../config/appConfig';
import { models } from '../config/modelRegistry';
import type { ModelMetrics } from '../types/analysis';
/** GET /api/model-metrics returns { metrics: ModelMetrics[] }. */
export async function getModelMetrics(): Promise<ModelMetrics[]> {
  if (appConfig.useMock) return models.map(m => ({ model_id: m.id, ...(m.task === 'classification'
    ? { accuracy: .5, precision: .5, recall: .5, f1: .5, cv_mean: .5, cv_std: 0, test_accuracy: .5 }
    : m.task === 'detection' ? { map: .5 } : { iou: .5, dice: .5 }) }));
  return (await api.get<{ metrics: ModelMetrics[] }>('/api/model-metrics')).data.metrics;
}
export async function getHealth(): Promise<string> {
  if (appConfig.useMock) return 'Mock mode, no backend contacted';
  await api.get('/api/health');
  return 'Backend is reachable';
}
