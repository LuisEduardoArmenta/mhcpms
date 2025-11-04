// patient-data.port.ts
// INTERFAZ REQUIERE: patientData
// Puerto para operaciones de datos CRUD sobre pacientes y episodios
// (equivalente conceptual a "sensorData" en Sommerville fig. 17.2)

import { InjectionToken } from '@angular/core';
import { Patient, SaveResult } from '../models';

/**
 * Episode - representa un episodio de atención médica
 */
export interface Episode {
  id: string;
  patientId: string;
  openedAt: string;
  closedAt?: string;
  status: 'open' | 'closed';
  summary?: string;
}

/**
 * PatientReport - resumen/reporte de un paciente
 */
export interface PatientReport {
  patientId: string;
  name: string;
  totalEpisodes: number;
  openEpisodes: number;
  lastVisit?: string;
  riskLevel?: 'low' | 'moderate' | 'high';
  summary: string;
}

/**
 * PUERTO: PatientDataPort
 * 
 * INTERFAZ REQUIERE - Servicios de datos que el componente necesita:
 * - Consulta de pacientes (getPatient)
 * - Persistencia (savePatient)
 * - Listado de episodios (listEpisodes)
 * - Generación de reportes (reportPatientSummary)
 * 
 * El componente NO conoce la implementación (HTTP, IndexedDB, Mock, etc.)
 * Solo conoce este contrato.
 */
export interface PatientDataPort {
  /**
   * Obtiene los datos completos de un paciente
   * @param id - Identificador único del paciente
   * @returns Promise con los datos del paciente
   * @throws Error si el paciente no existe o hay problemas de red
   */
  getPatient(id: string): Promise<Patient>;

  /**
   * Persiste cambios en un paciente
   * @param patient - Datos del paciente a guardar
   * @returns Promise con resultado de la operación
   */
  savePatient(patient: Patient): Promise<SaveResult>;

  /**
   * Lista todos los episodios de un paciente
   * @param patientId - ID del paciente
   * @returns Promise con array de episodios
   */
  listEpisodes(patientId: string): Promise<Episode[]>;

  /**
   * Genera un reporte/resumen de un paciente
   * @param patientId - ID del paciente
   * @returns Promise con reporte estructurado
   */
  reportPatientSummary(patientId: string): Promise<PatientReport>;
}

/**
 * InjectionToken para DI
 * Permite inyectar implementaciones concretas del puerto
 */
export const PATIENT_DATA = new InjectionToken<PatientDataPort>('PATIENT_DATA');

