// ports.ts - Interfaces de puertos (REQUIERE) y sus InjectionTokens

import { InjectionToken } from '@angular/core';
import { Patient, SaveResult } from './models';

/**
 * PUERTO: PatientStorePort
 * Abstracción para persistencia y operaciones sobre pacientes.
 * El componente REQUIERE este puerto pero NO conoce su implementación.
 */
export interface PatientStorePort {
  getPatient(id: string): Promise<Patient>;
  savePatient(patient: Patient): Promise<SaveResult>;
  openEpisode(patientId: string): Promise<{ episodeId: string }>;
}

/**
 * PUERTO: IdentityPort
 * Abstracción para identidad y autorización del usuario actual.
 */
export interface IdentityPort {
  currentUser(): Promise<{ id: string; roles: string[] }>;
  hasRole(role: string): Promise<boolean>;
}

/**
 * PUERTO: AuditPort
 * Abstracción para auditoría de eventos del sistema.
 */
export interface AuditPort {
  record(event: {
    who: string;
    action: string;
    subjectId: string;
    meta?: any;
  }): Promise<void>;
}

/**
 * PUERTO: FeatureTogglePort
 * Abstracción para feature flags (habilitar/deshabilitar funcionalidades).
 */
export interface FeatureTogglePort {
  isEnabled(flag: string): boolean;
}

// InjectionTokens para DI (Dependency Injection)
export const PATIENT_STORE = new InjectionToken<PatientStorePort>('PATIENT_STORE');
export const IDENTITY_PORT = new InjectionToken<IdentityPort>('IDENTITY_PORT');
export const AUDIT_PORT = new InjectionToken<AuditPort>('AUDIT_PORT');
export const FEATURE_TOGGLE = new InjectionToken<FeatureTogglePort>('FEATURE_TOGGLE');
