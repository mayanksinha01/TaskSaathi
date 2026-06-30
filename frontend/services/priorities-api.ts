import { apiClient } from '@/services/api-client';


const BASE = '/api/priorities';

export interface TaskPriority {
  id: string;
  title: string;
  priority: string;
  status: string;
  progress: number;
  dueDate?: string | null;
  aiPriorityScore: number;
  riskScore: number;
  momentumScore: number;
  estimatedCompletionProbability: number;
  workloadScore: number;
  recommendationReason?: string | null;
  lastPriorityCalculation?: string | null;
}

export interface RiskReport {
  high: TaskPriority[];
  medium: TaskPriority[];
  low: TaskPriority[];
}

export interface MomentumReport {
  momentumScore: number;
  productivityScore: number;
  streak: number;
}

export interface FocusRecommendation {
  taskId: string;
  taskTitle: string;
  reason: string;
  priorityScore: number;
  riskScore: number;
}

export interface RecommendationsReport {
  rescueModeActive: boolean;
  rescueActions: string[];
  recommendations: FocusRecommendation[];
}

export const prioritiesApi = {
  list: () => apiClient.get<TaskPriority[]>(BASE),
  risk: () => apiClient.get<RiskReport>(`${BASE}/risk`),
  momentum: () => apiClient.get<MomentumReport>(`${BASE}/momentum`),
  recommendations: () => apiClient.get<RecommendationsReport>(`${BASE}/recommendations`),
  recalculate: () => apiClient.post<{ status: string; message: string }>(`${BASE}/recalculate`),
};
