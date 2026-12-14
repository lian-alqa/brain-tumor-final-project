import { api } from './api';
import { mockAnalyze } from './mockAdapter';
import { appConfig } from '../config/appConfig';
import type { AnalysisRequest, AnalysisResponse } from '../types/analysis';
/** POST /api/analyze as multipart: "image" (file) and "request" (JSON string). */
export async function analyzeImage(file: File, req: AnalysisRequest, size: { width: number; height: number }): Promise<AnalysisResponse> {
  if (appConfig.useMock) return mockAnalyze(req, size.width, size.height);
  const form = new FormData();
  form.append('image', file);
  form.append('request', JSON.stringify(req));
  const { data } = await api.post<AnalysisResponse>('/api/analyze', form);
  if (!Array.isArray(data?.results)) throw new Error('Unexpected response: "results" array is missing.');
  return data;
}
/** GET /api/models returns { models: [{ id, available }] }. null means mock mode. */
export async function getAvailableModels(): Promise<string[] | null> {
  if (appConfig.useMock) return null;
  const { data } = await api.get<{ models: { id: string; available: boolean }[] }>('/api/models');
  return data.models.filter(m => m.available).map(m => m.id);
}
