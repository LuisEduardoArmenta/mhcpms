// patient-card.component.ts
// Componente reutilizable standalone según CBSE (Sommerville fig. 17.2/17.3)

import {
  Component,
  Input,
  Output,
  EventEmitter,
  inject,
  signal,
  effect,
  OnInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Patient, SaveResult } from './models';
import {
  PatientDataPort,
  Episode,
  PatientReport,
  PATIENT_DATA,
} from './ports/patient-data.port';
import {
  PatientManagementPort,
  PATIENT_MANAGEMENT,
} from './ports/patient-management.port';

/**
 * PatientCardComponent
 * 
 * =============================================================================
 * INTERFAZ PROPORCIONA (Provided Interface - Sommerville fig. 17.2)
 * =============================================================================
 * Servicios que este componente OFRECE a otros componentes o a la aplicación:
 * 
 * API Angular (Inputs/Outputs):
 * - @Input patientId: string - ID del paciente a visualizar
 * - @Input readOnly: boolean - Modo solo lectura
 * - @Input showRiskBadge: boolean - Mostrar badge de riesgo
 * - @Output openedEpisode: EventEmitter<string> - Emite ID de episodio abierto
 * - @Output saved: EventEmitter<Patient> - Emite paciente guardado
 * - @Output error: EventEmitter<Error> - Emite errores
 * 
 * Métodos públicos (servicios CBSE):
 * - openEpisode(patientId): Promise<{episodeId}> - Abre nuevo episodio
 * - savePatient(patient): Promise<SaveResult> - Guarda cambios
 * - listEpisodes(patientId): Promise<Episode[]> - Lista episodios
 * - reportPatientSummary(patientId): Promise<PatientReport> - Genera reporte
 * 
 * =============================================================================
 * INTERFAZ REQUIERE (Required Interface - Sommerville fig. 17.2)
 * =============================================================================
 * Servicios que este componente NECESITA de otros componentes/sistema:
 * 
 * - patientData (PATIENT_DATA): Operaciones CRUD sobre pacientes/episodios
 *   · getPatient(id): Promise<Patient>
 *   · savePatient(patient): Promise<SaveResult>
 *   · listEpisodes(patientId): Promise<Episode[]>
 *   · reportPatientSummary(patientId): Promise<PatientReport>
 * 
 * - patientManagement (PATIENT_MANAGEMENT): Operaciones de gestión
 *   · openEpisode(patientId): Promise<{episodeId}>
 *   · closeEpisode(episodeId, summary?): Promise<{ok}>
 *   · validatePermissions(action, resourceId): Promise<{allowed}>
 *   · auditAction(event): Promise<void>
 * 
 * =============================================================================
 */
@Component({
  selector: 'mhc-patient-card',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="patient-card">
      @if (loading()) {
        <div class="loading-spinner">Cargando paciente...</div>
      } @else if (patient()) {
        <div class="card-header">
          <h2>{{ patient()!.name }}</h2>
          @if (showRiskBadge && patient()!.riskLevel) {
            <span class="risk-badge" [class]="'risk-' + patient()!.riskLevel">
              {{ patient()!.riskLevel?.toUpperCase() }}
            </span>
          }
        </div>

        <div class="card-body">
          <div class="field">
            <label>ID:</label>
            <span>{{ patient()!.id }}</span>
          </div>

          @if (patient()!.nhc) {
            <div class="field">
              <label>NHC:</label>
              <span>{{ patient()!.nhc }}</span>
            </div>
          }

          @if (patient()!.birthDate) {
            <div class="field">
              <label>Fecha de Nacimiento:</label>
              <span>{{ patient()!.birthDate }}</span>
            </div>
          }

          @if (patient()!.sex) {
            <div class="field">
              <label>Sexo:</label>
              <span>{{ patient()!.sex }}</span>
            </div>
          }

          @if (!readOnly) {
            <div class="field">
              <label for="name-input">Nombre:</label>
              <input
                id="name-input"
                type="text"
                [(ngModel)]="editableName"
                [disabled]="busy()"
              />
            </div>
          }

          @if (patient()!.diagnoses && patient()!.diagnoses!.length > 0) {
            <div class="field">
              <label>Diagnósticos:</label>
              <ul class="diagnoses-list">
                @for (dx of patient()!.diagnoses; track dx.code) {
                  <li>{{ dx.label }} ({{ dx.code }})</li>
                }
              </ul>
            </div>
          }

          @if (patient()!.episodes && patient()!.episodes!.length > 0) {
            <div class="field">
              <label>Episodios:</label>
              <ul class="episodes-list">
                @for (ep of patient()!.episodes; track ep.id) {
                  <li>
                    {{ ep.id }} - {{ ep.status }} ({{ ep.openedAt }})
                  </li>
                }
              </ul>
            </div>
          }
        </div>

        <div class="card-actions">
          <button
            class="btn btn-primary"
            (click)="handleOpenEpisode()"
            [disabled]="busy()"
          >
            {{ busy() ? 'Procesando...' : 'Abrir Episodio' }}
          </button>

          @if (!readOnly) {
            <button
              class="btn btn-success"
              (click)="handleSave()"
              [disabled]="busy()"
            >
              {{ busy() ? 'Guardando...' : 'Guardar' }}
            </button>
          }
        </div>
      } @else {
        <div class="error-message">No se pudo cargar el paciente.</div>
      }
    </div>
  `,
  styles: [`
    .patient-card {
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 16px;
      max-width: 600px;
      font-family: sans-serif;
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      border-bottom: 2px solid #007bff;
      padding-bottom: 8px;
    }

    .card-header h2 {
      margin: 0;
      font-size: 1.5rem;
    }

    .risk-badge {
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: bold;
      color: white;
    }

    .risk-low {
      background-color: #28a745;
    }

    .risk-moderate {
      background-color: #ffc107;
      color: #333;
    }

    .risk-high {
      background-color: #dc3545;
    }

    .card-body {
      margin-bottom: 16px;
    }

    .field {
      margin-bottom: 12px;
    }

    .field label {
      font-weight: bold;
      display: inline-block;
      min-width: 180px;
      color: #555;
    }

    .field input {
      padding: 6px;
      border: 1px solid #ccc;
      border-radius: 4px;
      width: 300px;
    }

    .diagnoses-list,
    .episodes-list {
      margin: 8px 0 0 180px;
      padding-left: 20px;
    }

    .diagnoses-list li,
    .episodes-list li {
      margin-bottom: 4px;
    }

    .card-actions {
      display: flex;
      gap: 8px;
    }

    .btn {
      padding: 10px 16px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.9rem;
      font-weight: 500;
      transition: opacity 0.2s;
    }

    .btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-primary {
      background-color: #007bff;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background-color: #0056b3;
    }

    .btn-success {
      background-color: #28a745;
      color: white;
    }

    .btn-success:hover:not(:disabled) {
      background-color: #1e7e34;
    }

    .loading-spinner {
      text-align: center;
      padding: 32px;
      color: #666;
      font-style: italic;
    }

    .error-message {
      text-align: center;
      padding: 32px;
      color: #dc3545;
      font-weight: bold;
    }
  `],
})
export class PatientCardComponent implements OnInit {
  // ========== INTERFAZ PROPORCIONA: API Angular (Inputs/Outputs) ==========
  
  @Input({ required: true }) patientId!: string;
  @Input() readOnly = true;
  @Input() showRiskBadge = true;

  @Output() openedEpisode = new EventEmitter<string>();
  @Output() saved = new EventEmitter<Patient>();
  @Output() error = new EventEmitter<Error>();

  // ========== INTERFAZ REQUIERE: Puertos inyectados vía DI ==========
  
  private patientData = inject(PATIENT_DATA);
  private patientManagement = inject(PATIENT_MANAGEMENT);

  // ========== Estado local (signals) ==========
  
  patient = signal<Patient | null>(null);
  loading = signal(false);
  busy = signal(false);
  editableName = '';

  constructor() {
    // Effect: cuando cambia patientId, recargar el paciente
    effect(() => {
      if (this.patientId) {
        this.loadPatient();
      }
    });
  }

  ngOnInit(): void {
    this.loadPatient();
  }

  // ========== INTERFAZ PROPORCIONA: Métodos públicos (servicios CBSE) ==========

  /**
   * PROPORCIONA: openEpisode
   * Abre un nuevo episodio de atención para el paciente actual
   * @param patientId - ID del paciente
   * @returns Promise con el ID del episodio creado
   */
  async openEpisode(patientId: string): Promise<{ episodeId: string }> {
    return this.patientManagement.openEpisode(patientId);
  }

  /**
   * PROPORCIONA: savePatient
   * Guarda cambios en un paciente
   * @param patient - Datos del paciente a guardar
   * @returns Promise con resultado de la operación
   */
  async savePatient(patient: Patient): Promise<SaveResult> {
    return this.patientData.savePatient(patient);
  }

  /**
   * PROPORCIONA: listEpisodes
   * Lista todos los episodios de un paciente
   * @param patientId - ID del paciente
   * @returns Promise con array de episodios
   */
  async listEpisodes(patientId: string): Promise<Episode[]> {
    return this.patientData.listEpisodes(patientId);
  }

  /**
   * PROPORCIONA: reportPatientSummary
   * Genera un reporte completo de un paciente
   * @param patientId - ID del paciente
   * @returns Promise con reporte estructurado
   */
  async reportPatientSummary(patientId: string): Promise<PatientReport> {
    return this.patientData.reportPatientSummary(patientId);
  }

  // ========== Implementación interna ==========

  /**
   * Carga el paciente usando el puerto patientData
   */
  private async loadPatient(): Promise<void> {
    this.loading.set(true);
    try {
      const p = await this.patientData.getPatient(this.patientId);
      this.patient.set(p);
      this.editableName = p.name;
    } catch (err) {
      console.error('Error loading patient:', err);
      this.error.emit(err as Error);
      this.patient.set(null);
    } finally {
      this.loading.set(false);
    }
  }

  /**
   * Handler: abrir un nuevo episodio
   * Usa patientManagement (REQUIERE) para abrir episodio y auditar
   */
  async handleOpenEpisode(): Promise<void> {
    if (this.busy() || !this.patient()) return;

    this.busy.set(true);
    try {
      // Validar permisos
      const permission = await this.patientManagement.validatePermissions('open-episode', this.patientId);
      if (!permission.allowed) {
        throw new Error(permission.reason || 'No tiene permisos para abrir episodios');
      }

      // Abrir episodio
      const result = await this.patientManagement.openEpisode(this.patientId);

      // Auditar acción
      await this.patientManagement.auditAction({
        who: 'current-user', // En producción obtener del token/sesión
        action: 'OPEN_EPISODE',
        subjectId: this.patientId,
        meta: { episodeId: result.episodeId },
      });

      // Recargar paciente para reflejar el nuevo episodio
      await this.loadPatient();

      this.openedEpisode.emit(result.episodeId);
    } catch (err) {
      console.error('Error opening episode:', err);
      this.error.emit(err as Error);
    } finally {
      this.busy.set(false);
    }
  }

  /**
   * Handler: guardar cambios en el paciente
   * Usa patientData (REQUIERE) para persistir cambios
   */
  async handleSave(): Promise<void> {
    if (this.busy() || !this.patient()) return;

    this.busy.set(true);
    try {
      // Validar permisos
      const permission = await this.patientManagement.validatePermissions('edit', this.patientId);
      if (!permission.allowed) {
        throw new Error(permission.reason || 'No tiene permisos para editar');
      }

      const updatedPatient: Patient = {
        ...this.patient()!,
        name: this.editableName,
      };

      const result = await this.patientData.savePatient(updatedPatient);

      if (result.ok) {
        this.patient.set(updatedPatient);
        this.saved.emit(updatedPatient);

        // Auditar acción
        await this.patientManagement.auditAction({
          who: 'current-user',
          action: 'SAVE_PATIENT',
          subjectId: this.patientId,
          meta: { changes: { name: this.editableName } },
        });
      } else {
        throw new Error(result.message || 'Save failed');
      }
    } catch (err) {
      console.error('Error saving patient:', err);
      this.error.emit(err as Error);
    } finally {
      this.busy.set(false);
    }
  }
}
