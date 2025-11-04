// models.ts - Domain models (entities)

/**
 * Patient entity - representa un paciente del sistema MHC-PMS
 */
export interface Patient {
  id: string;
  nhc?: string;             // # Historia Clínica
  name: string;
  birthDate?: string;       // ISO format
  sex?: 'M' | 'F' | 'O';
  riskLevel?: 'low' | 'moderate' | 'high';
  diagnoses?: Array<{ code: string; label: string }>;
  contacts?: Array<{ name: string; phone?: string; relation?: string }>;
  episodes?: Array<{ id: string; openedAt: string; status: 'open' | 'closed' }>;
}

/**
 * Result type para operaciones de persistencia
 */
export interface SaveResult {
  ok: boolean;
  message?: string;
}
