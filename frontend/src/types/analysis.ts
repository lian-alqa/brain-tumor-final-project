export type Task = 'classification' | 'detection' | 'segmentation';
export interface ModelInfo { id: string; name: string; member: string; assignment: 1 | 2; task: Task }
export interface Box { x_min: number; y_min: number; x_max: number; y_max: number; label: string; confidence: number }
/** One entry per requested model. Box coordinates are pixels of the uploaded image. */
export interface ModelResult {
  model_id: string;
  status: 'success' | 'failed' | 'unavailable';
  inference_ms?: number;
  error?: string;
  classification?: { label: 'Tumor' | 'No Tumor'; confidence: number };
  boxes?: Box[];
  segmentation?: { mask_url: string; iou?: number; dice?: number }; // data: URL or http URL
}
export interface AnalysisResponse { results: ModelResult[]; fusion?: FusionResult[] }
export interface AnalysisRequest { tasks: Task[]; models: string[]; fusion?: FusionConfig }
export type FusionMethod = 'feature_level' | 'score_level';
export interface FusionConfig {
  enabled: boolean; methods: FusionMethod[];
  score_strategy?: 'average' | 'weighted' | 'stacking';
  feature?: { handcrafted: string; cnn: string; classifier: string };
}
export interface FusionResult {
  method: FusionMethod; status: 'success' | 'failed' | 'unavailable'; error?: string;
  label?: 'Tumor' | 'No Tumor'; confidence?: number; metrics?: Record<string, number>;
}
export interface ModelMetrics { model_id: string; accuracy?: number; precision?: number; recall?: number; f1?: number; cv_mean?: number; cv_std?: number; test_accuracy?: number; map?: number; iou?: number; dice?: number }
