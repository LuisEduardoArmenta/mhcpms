// legacy-ports.ts
// Puertos legacy mantenidos para compatibilidad

import { InjectionToken } from '@angular/core';

export interface IdentityPort {
  currentUser(): Promise<{ id: string; roles: string[] }>;
  hasRole(role: string): Promise<boolean>;
}

export interface AuditPort {
  record(event: { who: string; action: string; subjectId: string; meta?: any }): Promise<void>;
}

export interface FeatureTogglePort {
  isEnabled(flag: string): boolean;
}

export const IDENTITY_PORT = new InjectionToken<IdentityPort>('IDENTITY_PORT');
export const AUDIT_PORT = new InjectionToken<AuditPort>('AUDIT_PORT');
export const FEATURE_TOGGLE = new InjectionToken<FeatureTogglePort>('FEATURE_TOGGLE');
