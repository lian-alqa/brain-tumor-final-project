import type { ModelInfo, Task } from '../types/analysis';
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/_$/, '');
const make = (member: string, assignment: 1 | 2, task: Task, names: string[]): ModelInfo[] =>
  names.map(name => ({ id: `${slug(member)}_${assignment === 1 ? 'a1_' : ''}${slug(name)}`, name, member, assignment, task }));
const classical = (member: string, features: string[]) =>
  make(member, 1, 'classification', [
    ...features.flatMap(f => ['ANN', 'SVM', 'KNN'].map(c => `${f} + ${c}`)),
    'CNN without Dropout', 'CNN with Dropout',
  ]);
export const models: ModelInfo[] = [
  ...classical('Shada', ['HOG', 'Gabor']),
  ...classical('Ayah', ['LBP', 'ORB']),
  ...classical('Retaj', ['LBP', 'ORB']),
  ...classical('Layan', ['HOG', 'SIFT']),
  ...make('Shada', 2, 'classification', ['EfficientNetB0']),
  ...make('Ayah', 2, 'classification', ['DenseNet121']),
  ...make('Retaj', 2, 'classification', ['MobileNetV2']),
  ...make('Layan', 2, 'classification', ['ResNet50 Transfer', 'ResNet50 Fine-Tuned']),
  ...make('Shada', 2, 'detection', ['YOLO']),
  ...make('Ayah', 2, 'detection', ['SSD300-VGG16']),
  ...make('Retaj', 2, 'detection', ['RetinaNet']),
  ...make('Layan', 2, 'detection', ['Faster R-CNN']),
  ...make('Shada', 2, 'segmentation', ['U-Net']),
  ...make('Ayah', 2, 'segmentation', ['YOLOv8n-seg']),
  ...make('Retaj', 2, 'segmentation', ['DeepLabV3+']),
  ...make('Layan', 2, 'segmentation', ['FCN-ResNet50']),
];
