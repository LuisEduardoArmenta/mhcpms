// app.component.ts
// Componente principal que usa PatientCardComponent

import { Component, signal } from '@angular/core';
import { PatientCardComponent } from './mhc/patient-card.component';
import { Patient } from './mhc/models';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [PatientCardComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'MHC-PMS';
  
  // Signals para controlar el componente
  selectedPatientId = signal('P-00042');
  isReadOnly = signal(false);
  showRisk = signal(true);

  /**
   * Handler: cuando se abre un nuevo episodio
   */
  onOpened(episodeId: string): void {
    console.log('✅ Episodio abierto:', episodeId);
    alert(`Nuevo episodio creado: ${episodeId}`);
  }

  /**
   * Handler: cuando se guarda un paciente
   */
  onSaved(patient: Patient): void {
    console.log('✅ Paciente guardado:', patient);
    alert(`Paciente ${patient.name} guardado exitosamente`);
  }

  /**
   * Handler: cuando ocurre un error
   */
  onError(error: Error): void {
    console.error('❌ Error:', error);
    alert(`Error: ${error.message}`);
  }

  /**
   * Cambiar entre pacientes de ejemplo
   */
  changePatient(patientId: string): void {
    this.selectedPatientId.set(patientId);
  }

  /**
   * Toggle modo lectura/edición
   */
  toggleReadOnly(): void {
    this.isReadOnly.update(v => !v);
  }

  /**
   * Toggle visibilidad del badge de riesgo
   */
  toggleRiskBadge(): void {
    this.showRisk.update(v => !v);
  }
}
