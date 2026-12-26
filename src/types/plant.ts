export type HealthStatus = 'Healthy' | 'Diseased' | 'Uncertain';
export type DiseaseSeverity = 'None' | 'Low' | 'Moderate' | 'High' | 'Unknown';
export type AppPage = 'dashboard' | 'detect' | 'results' | 'library' | 'history' | 'about';

export interface PlantAnalysis {
  is_plant_leaf: boolean;
  plant_name: string;
  health_status: HealthStatus;
  disease_name: string;
  confidence: number | null;
  severity: DiseaseSeverity;
  visible_symptoms: string[];
  possible_causes: string[];
  treatment: string[];
  prevention: string[];
  additional_notes: string;
}

export interface DetectionRecord {
  id: string;
  createdAt: string;
  imageUrl: string;
  isSample: boolean;
  sourceLabel?: string;
  fileName?: string;
  modelUsed?: string;
  analysis: PlantAnalysis;
}

export type DiseaseCategory = 'Tomato' | 'Potato' | 'Apple' | 'Grape' | 'Corn' | 'General';

export type SpecimenPattern =
  | 'healthy'
  | 'concentric'
  | 'water_soaked'
  | 'mold'
  | 'scab'
  | 'rot'
  | 'rust'
  | 'powdery'
  | 'bacterial';

export interface DiseaseLibraryEntry {
  id: string;
  name: string;
  scientificCause: string;
  category: DiseaseCategory;
  affectedPlants: string[];
  healthType: 'Healthy' | 'Fungal' | 'Oomycete' | 'Bacterial' | 'General';
  severity: DiseaseSeverity;
  imageUrl?: string;
  specimenPattern: SpecimenPattern;
  summary: string;
  symptoms: string[];
  causes: string[];
  treatment: string[];
  prevention: string[];
}
