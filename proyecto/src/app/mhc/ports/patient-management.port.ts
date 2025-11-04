// patient-management.port.ts
// INTERFAZ REQUIERE: patientManagement
// Puerto para operaciones de gestión y control de pacientes/episodios
// (equivalente conceptual a "sensorManagement" en Sommerville fig. 17.2)

import { InjectionToken } from '@angular/core';

/**
 * PUERTO: PatientManagementPort
 * 
 * INTERFAZ REQUIERE - Servicios de gestión que el componente necesita:
 * - Apertura de episodios (openEpisode)
 * - Cierre de episodios (closeEpisode)
 * - Validación de permisos (validatePermissions)
 * - Registro de auditoría (auditAction)
 * 
 * Separa las operaciones de gestión/control de las operaciones de datos.
 */
export interface PatientManagementPort {
  /**
   * Abre un nuevo episodio de atención para un paciente
   * @param patientId - ID del paciente
   * @returns Promise con el ID del nuevo episodio
   * @throws Error si el paciente ya tiene un episodio abierto
   */
  openEpisode(patientId: string): Promise<{ episodeId: string }>;

  /**
   * Cierra un episodio existente
   * @param episodeId - ID del episodio a cerrar
   * @param summary - Resumen opcional del episodio
   * @returns Promise con confirmación
   */
  closeEpisode(episodeId: string, summary?: string): Promise<{ ok: boolean }>;

  /**
   * Valida si el usuario actual tiene permisos para una acción
   * @param action - Acción a validar ('edit', 'open-episode', 'view-sensitive', etc.)
   * @param resourceId - ID del recurso (patientId, episodeId, etc.)
   * @returns Promise con resultado de la validación
   */
  validatePermissions(action: string, resourceId: string): Promise<{ allowed: boolean; reason?: string }>;

  /**
   * Registra una acción de auditoría
   * @param event - Datos del evento a auditar
   */
  auditAction(event: {
    who: string;
    action: string;
    subjectId: string;
    meta?: any;
  }): Promise<void>;
}

/**
 * InjectionToken para DI
 */
export const PATIENT_MANAGEMENT = new InjectionToken<PatientManagementPort>('PATIENT_MANAGEMENT');
