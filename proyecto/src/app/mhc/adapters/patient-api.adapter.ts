// patient-api.adapter.ts
// ADAPTER: Traduce entre la Interfaz Requiere (puertos) y la API REST real
// Resuelve incompatibilidades entre el contrato del componente y el backend

import { PatientDataPort, Episode, PatientReport } from '../ports/patient-data.port';
import { PatientManagementPort } from '../ports/patient-management.port';
import { Patient, SaveResult } from '../models';

/**
 * PatientApiAdapter
 * 
 * Implementa PatientDataPort adaptando llamadas HTTP reales.
 * En este caso, simula un backend con delays para demo.
 * 
 * En producción, usarías HttpClient:
 * - getPatient → GET /api/patients/{id}
 * - savePatient → PUT /api/patients/{id}
 * - listEpisodes → GET /api/patients/{id}/episodes
 * - reportPatientSummary → GET /api/patients/{id}/report
 * 
 * NOTA: NO usa @Injectable() para evitar dependencias circulares.
 * Se instancia mediante factory en app.config.ts
 */
export class PatientApiAdapter implements PatientDataPort {
  private baseUrl = '/api/patients';

  async getPatient(id: string): Promise<Patient> {
    // Simulación - en producción: return this.http.get<Patient>(`${this.baseUrl}/${id}`).toPromise()
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          id,
          nhc: 'NHC-' + id,
          name: id === 'P-00042' ? 'Ana García López' : 
                id === 'P-00099' ? 'Carlos Ruiz Martín' :
                id === 'P-00123' ? 'María Fernández Silva' :
                'Paciente ' + id,
          birthDate: '1980-05-20',
          sex: 'F',
          riskLevel: id === 'P-00042' ? 'high' : id === 'P-00099' ? 'low' : 'moderate',
          diagnoses: [
            { code: 'E11', label: 'Diabetes mellitus tipo 2' },
            { code: 'I10', label: 'Hipertensión esencial' }
          ],
          contacts: [
            { name: 'Contacto Emergencia', phone: '666777888', relation: 'Familiar' }
          ],
          episodes: [
            { id: 'EP-001', openedAt: '2024-11-01T10:00:00Z', status: 'open' },
            { id: 'EP-002', openedAt: '2024-10-15T14:30:00Z', status: 'closed' }
          ]
        });
      }, 400);
    });
  }

  async savePatient(patient: Patient): Promise<SaveResult> {
    // Simulación - en producción: return this.http.put<SaveResult>(`${this.baseUrl}/${patient.id}`, patient).toPromise()
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log('💾 Guardando paciente:', patient);
        resolve({ ok: true, message: 'Paciente guardado correctamente' });
      }, 600);
    });
  }

  async listEpisodes(patientId: string): Promise<Episode[]> {
    // Simulación - en producción: return this.http.get<Episode[]>(`${this.baseUrl}/${patientId}/episodes`).toPromise()
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([
          {
            id: 'EP-001',
            patientId,
            openedAt: '2024-11-01T10:00:00Z',
            status: 'open',
            summary: 'Consulta de seguimiento'
          },
          {
            id: 'EP-002',
            patientId,
            openedAt: '2024-10-15T14:30:00Z',
            closedAt: '2024-10-15T15:45:00Z',
            status: 'closed',
            summary: 'Revisión anual completa'
          }
        ]);
      }, 300);
    });
  }

  async reportPatientSummary(patientId: string): Promise<PatientReport> {
    // Simulación - en producción: return this.http.get<PatientReport>(`${this.baseUrl}/${patientId}/report`).toPromise()
    const patient = await this.getPatient(patientId);
    const episodes = await this.listEpisodes(patientId);

    return {
      patientId,
      name: patient.name,
      totalEpisodes: episodes.length,
      openEpisodes: episodes.filter(e => e.status === 'open').length,
      lastVisit: episodes[0]?.openedAt,
      riskLevel: patient.riskLevel,
      summary: `Paciente ${patient.name} con ${episodes.length} episodios registrados.`
    };
  }
}

/**
 * PatientManagementAdapter
 * 
 * Implementa PatientManagementPort adaptando operaciones de gestión.
 * Combina lógica de identidad, auditoría y reglas de negocio.
 * 
 * NOTA: NO usa @Injectable() para evitar dependencias circulares.
 * Se instancia mediante factory en app.config.ts
 */
export class PatientManagementAdapter implements PatientManagementPort {
  async openEpisode(patientId: string): Promise<{ episodeId: string }> {
    // Simulación - en producción: POST /api/episodes
    return new Promise((resolve) => {
      setTimeout(() => {
        const episodeId = `EP-${Date.now()}`;
        console.log('📂 Abriendo episodio para paciente:', patientId, '→', episodeId);
        resolve({ episodeId });
      }, 500);
    });
  }

  async closeEpisode(episodeId: string, summary?: string): Promise<{ ok: boolean }> {
    // Simulación - en producción: PATCH /api/episodes/{id}/close
    return new Promise((resolve) => {
      setTimeout(() => {
        console.log('📕 Cerrando episodio:', episodeId, summary ? `(${summary})` : '');
        resolve({ ok: true });
      }, 500);
    });
  }

  async validatePermissions(action: string, resourceId: string): Promise<{ allowed: boolean; reason?: string }> {
    // Simulación - en producción: llamada a servicio de autorización
    return new Promise((resolve) => {
      setTimeout(() => {
        // Demo: siempre permitido
        const allowed = true;
        resolve({ allowed, reason: allowed ? undefined : 'Permisos insuficientes' });
      }, 200);
    });
  }

  async auditAction(event: { who: string; action: string; subjectId: string; meta?: any }): Promise<void> {
    // Simulación - en producción: POST /api/audit
    return new Promise((resolve) => {
      console.log('🔍 AUDIT:', event);
      resolve();
    });
  }
}
