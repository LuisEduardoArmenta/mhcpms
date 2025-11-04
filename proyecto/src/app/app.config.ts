import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';

import { routes } from './app.routes';
import { PATIENT_DATA } from './mhc/ports/patient-data.port';
import { PATIENT_MANAGEMENT } from './mhc/ports/patient-management.port';
import { PatientApiAdapter, PatientManagementAdapter } from './mhc/adapters/patient-api.adapter';

// ========== CONFIGURACIÓN DE LA APLICACIÓN ==========

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(),
    
    // ===== INTERFAZ REQUIERE: Proveedores de puertos =====
    // Usamos factory functions para evitar dependencias circulares
    
    // patientData: operaciones CRUD
    { 
      provide: PATIENT_DATA, 
      useFactory: () => new PatientApiAdapter()
    },
    
    // patientManagement: operaciones de gestión
    { 
      provide: PATIENT_MANAGEMENT, 
      useFactory: () => new PatientManagementAdapter()
    },
  ]
};
