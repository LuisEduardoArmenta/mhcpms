// patient-card.demo.ts
// Archivo de demostración de uso del PatientCardComponent en diferentes escenarios

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PatientCardComponent } from './patient-card.component';
import { Patient } from './models';

/**
 * EJEMPLO 1: Uso básico en modo solo lectura
 * El componente muestra información del paciente sin permitir ediciones
 */
@Component({
  selector: 'demo-readonly',
  standalone: true,
  imports: [PatientCardComponent],
  template: `
    <mhc-patient-card 
      [patientId]="'P-00042'"
      [readOnly]="true"
    ></mhc-patient-card>
  `
})
export class DemoReadonlyComponent { }

/**
 * EJEMPLO 2: Modo edición con handlers completos
 * Permite editar y responde a todos los eventos
 */
@Component({
  selector: 'demo-full-featured',
  standalone: true,
  imports: [PatientCardComponent],
  template: `
    <mhc-patient-card 
      [patientId]="currentPatientId"
      [readOnly]="false"
      [showRiskBadge]="true"
      (openedEpisode)="handleEpisodeOpened($event)"
      (saved)="handlePatientSaved($event)"
      (error)="handleError($event)"
    ></mhc-patient-card>
  `
})
export class DemoFullFeaturedComponent {
  currentPatientId = 'P-12345';

  handleEpisodeOpened(episodeId: string): void {
    console.log('Nuevo episodio:', episodeId);
    // Aquí podrías navegar a la vista de episodio, refrescar listas, etc.
  }

  handlePatientSaved(patient: Patient): void {
    console.log('Paciente guardado:', patient);
    // Aquí podrías actualizar caché, mostrar notificación toast, etc.
  }

  handleError(error: Error): void {
    console.error('Error en PatientCard:', error);
    // Aquí podrías mostrar un modal de error, enviar telemetría, etc.
  }
}

/**
 * EJEMPLO 3: Lista de pacientes
 * Múltiples instancias del componente en una lista
 */
@Component({
  selector: 'demo-patient-list',
  standalone: true,
  imports: [PatientCardComponent],
  template: `
    <div class="patient-list">
      @for (patientId of patientIds; track patientId) {
        <div class="patient-item">
          <mhc-patient-card 
            [patientId]="patientId"
            [readOnly]="true"
            [showRiskBadge]="true"
            (openedEpisode)="onEpisodeOpened(patientId, $event)"
          ></mhc-patient-card>
        </div>
      }
    </div>
  `,
  styles: [`
    .patient-list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(600px, 1fr));
      gap: 20px;
      padding: 20px;
    }
    .patient-item {
      border: 1px solid #eee;
      border-radius: 8px;
      padding: 10px;
    }
  `]
})
export class DemoPatientListComponent {
  patientIds = ['P-00042', 'P-00099', 'P-00123', 'P-00456'];

  onEpisodeOpened(patientId: string, episodeId: string): void {
    console.log(`Episodio ${episodeId} abierto para paciente ${patientId}`);
  }
}

/**
 * EJEMPLO 4: Configuración dinámica
 * Cambio de configuración en tiempo real mediante controles
 */
@Component({
  selector: 'demo-dynamic-config',
  standalone: true,
  imports: [PatientCardComponent, CommonModule, FormsModule],
  template: `
    <div class="controls">
      <label>
        <input type="checkbox" [(ngModel)]="readOnly" />
        Solo lectura
      </label>
      <label>
        <input type="checkbox" [(ngModel)]="showRisk" />
        Mostrar badge riesgo
      </label>
      <button (click)="changePatient()">Cambiar paciente</button>
    </div>

    <mhc-patient-card 
      [patientId]="patientId"
      [readOnly]="readOnly"
      [showRiskBadge]="showRisk"
    ></mhc-patient-card>
  `
})
export class DemoDynamicConfigComponent {
  patientId = 'P-00042';
  readOnly = true;
  showRisk = true;

  private patientIds = ['P-00042', 'P-00099', 'P-00123'];
  private currentIndex = 0;

  changePatient(): void {
    this.currentIndex = (this.currentIndex + 1) % this.patientIds.length;
    this.patientId = this.patientIds[this.currentIndex];
  }
}

/**
 * EJEMPLO 5: Integración con routing
 * PatientCard recibe el ID desde route params
 */
@Component({
  selector: 'demo-with-routing',
  standalone: true,
  imports: [PatientCardComponent],
  template: `
    @if (patientId) {
      <mhc-patient-card 
        [patientId]="patientId"
        [readOnly]="false"
      ></mhc-patient-card>
    } @else {
      <p>Seleccione un paciente...</p>
    }
  `
})
export class DemoWithRoutingComponent {
  patientId: string | null = null;

  // En una app real, inyectarías ActivatedRoute:
  // constructor(private route: ActivatedRoute) {
  //   this.route.params.subscribe(params => {
  //     this.patientId = params['id'];
  //   });
  // }
}

/**
 * EJEMPLO 6: Uso en modal/dialog
 * El componente puede usarse dentro de un modal overlay
 */
@Component({
  selector: 'demo-in-modal',
  standalone: true,
  imports: [PatientCardComponent],
  template: `
    <div class="modal-backdrop" (click)="closeModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h2>Detalles del Paciente</h2>
          <button (click)="closeModal()">✕</button>
        </div>
        <div class="modal-body">
          <mhc-patient-card 
            [patientId]="patientId"
            [readOnly]="false"
            (saved)="onSaved($event)"
          ></mhc-patient-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }
    .modal-content {
      background: white;
      border-radius: 8px;
      max-width: 800px;
      max-height: 90vh;
      overflow: auto;
    }
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px;
      border-bottom: 1px solid #ddd;
    }
    .modal-body {
      padding: 16px;
    }
  `]
})
export class DemoInModalComponent {
  patientId = 'P-00042';

  closeModal(): void {
    console.log('Cerrando modal...');
    // Lógica para cerrar el modal
  }

  onSaved(patient: Patient): void {
    console.log('Guardado en modal:', patient);
    this.closeModal();
  }
}

/**
 * NOTAS SOBRE REUTILIZACIÓN:
 * 
 * 1. El componente es plug-and-play: solo necesitas importarlo y pasarle un patientId
 * 
 * 2. No requiere configuración especial más allá de los proveedores en app.config.ts
 * 
 * 3. Puedes cambiar la implementación de PATIENT_STORE sin tocar el componente:
 *    - Mock para testing
 *    - HTTP para producción
 *    - IndexedDB para offline-first
 *    - WebSocket para real-time
 * 
 * 4. El componente maneja su propio estado y loading, no necesitas gestión externa
 * 
 * 5. Los Outputs te permiten reaccionar a eventos sin acoplar lógica al componente
 * 
 * 6. CBSE en acción: el componente es una "caja negra" con contrato claro
 */
