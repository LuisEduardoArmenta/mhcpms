# PatientCardComponent - CBSE

Componente reutilizable basado en **Component-Based Software Engineering** (CBSE) según el modelo de Sommerville (figura 17.2/17.3).

---

## 🔷 Diagrama de Arquitectura

```mermaid
flowchart TB
    subgraph PatientCard["PatientCardComponent"]
        direction TB
        subgraph Provides["INTERFAZ PROPORCIONA"]
            P1["openEpisode(patientId)"]
            P2["savePatient(patient)"]
            P3["listEpisodes(patientId)"]
            P4["reportPatientSummary(patientId)"]
        end
        
        subgraph Implementation["Implementación"]
            COMP["Component Logic<br/>+ Inputs/Outputs<br/>+ UI Template"]
        end
        
        Provides --> Implementation
    end
    
    subgraph Requires["INTERFAZ REQUIERE"]
        direction TB
        R1["patientData<br/>getPatient, savePatient<br/>listEpisodes, reportPatientSummary"]
        R2["patientManagement<br/>openEpisode, closeEpisode<br/>validatePermissions, auditAction"]
    end
    
    Implementation -.-> R1
    Implementation -.-> R2
    
    subgraph Adapters["ADAPTADORES"]
        A1["PatientApiAdapter"]
        A2["PatientManagementAdapter"]
    end
    
    R1 --> A1
    R2 --> A2
    
    subgraph Backend["BACKEND/INFRAESTRUCTURA"]
        BE1["REST API /api/patients"]
        BE2["Auth Service"]
        BE3["Audit Service"]
    end
    
    A1 --> BE1
    A2 --> BE2
    A2 --> BE3
    
    classDef providesStyle fill:#4CAF50,stroke:#2E7D32,color:#fff
    classDef requiresStyle fill:#2196F3,stroke:#1565C0,color:#fff
    classDef adapterStyle fill:#FF9800,stroke:#E65100,color:#fff
    classDef backendStyle fill:#9E9E9E,stroke:#424242,color:#fff
    
    class P1,P2,P3,P4 providesStyle
    class R1,R2 requiresStyle
    class A1,A2 adapterStyle
    class BE1,BE2,BE3 backendStyle
```

---

## 📤 INTERFAZ PROPORCIONA (Provided Interface)

Servicios que este componente **OFRECE** a otros componentes o a la aplicación.

### Métodos Públicos (Servicios CBSE)

| Método | Parámetros | Retorna | Errores | Descripción |
|--------|-----------|---------|---------|-------------|
| `openEpisode` | `patientId: string` | `Promise<{ episodeId: string }>` | Error si paciente no existe o ya tiene episodio abierto | Abre un nuevo episodio de atención médica |
| `savePatient` | `patient: Patient` | `Promise<SaveResult>` | Error de validación o persistencia | Guarda cambios en los datos del paciente |
| `listEpisodes` | `patientId: string` | `Promise<Episode[]>` | Error si paciente no existe | Lista todos los episodios del paciente |
| `reportPatientSummary` | `patientId: string` | `Promise<PatientReport>` | Error si paciente no existe | Genera reporte completo del paciente |

### API Angular (Inputs/Outputs)

**Inputs:**
- `@Input() patientId: string` (requerido) - ID del paciente a visualizar
- `@Input() readOnly: boolean = true` - Modo solo lectura
- `@Input() showRiskBadge: boolean = true` - Mostrar badge de nivel de riesgo

**Outputs:**
- `@Output() openedEpisode: EventEmitter<string>` - Emite cuando se abre un episodio
- `@Output() saved: EventEmitter<Patient>` - Emite cuando se guarda el paciente
- `@Output() error: EventEmitter<Error>` - Emite cuando ocurre un error

---

## 📥 INTERFAZ REQUIERE (Required Interface)

Servicios que este componente **NECESITA** de otros componentes o del sistema.

### 1. Puerto: `patientData` (PATIENT_DATA)

**Propósito:** Operaciones CRUD sobre pacientes y episodios (equivalente a "sensorData" en Sommerville).

| Operación | Firma | Contrato |
|-----------|-------|----------|
| `getPatient` | `(id: string): Promise<Patient>` | Retorna datos completos del paciente o lanza Error si no existe |
| `savePatient` | `(patient: Patient): Promise<SaveResult>` | Persiste cambios y retorna resultado con `ok: boolean` |
| `listEpisodes` | `(patientId: string): Promise<Episode[]>` | Retorna array de episodios (puede ser vacío) |
| `reportPatientSummary` | `(patientId: string): Promise<PatientReport>` | Genera reporte con estadísticas del paciente |

**Tipos:**
```typescript
interface Patient {
  id: string;
  nhc?: string;
  name: string;
  birthDate?: string;
  sex?: 'M' | 'F' | 'O';
  riskLevel?: 'low' | 'moderate' | 'high';
  diagnoses?: Array<{ code: string; label: string }>;
  contacts?: Array<{ name: string; phone?: string; relation?: string }>;
  episodes?: Array<{ id: string; openedAt: string; status: 'open' | 'closed' }>;
}

interface SaveResult {
  ok: boolean;
  message?: string;
}

interface Episode {
  id: string;
  patientId: string;
  openedAt: string;
  closedAt?: string;
  status: 'open' | 'closed';
  summary?: string;
}

interface PatientReport {
  patientId: string;
  name: string;
  totalEpisodes: number;
  openEpisodes: number;
  lastVisit?: string;
  riskLevel?: 'low' | 'moderate' | 'high';
  summary: string;
}
```

### 2. Puerto: `patientManagement` (PATIENT_MANAGEMENT)

**Propósito:** Operaciones de gestión y control (equivalente a "sensorManagement" en Sommerville).

| Operación | Firma | Contrato |
|-----------|-------|----------|
| `openEpisode` | `(patientId: string): Promise<{ episodeId: string }>` | Crea nuevo episodio y retorna su ID |
| `closeEpisode` | `(episodeId: string, summary?: string): Promise<{ ok: boolean }>` | Cierra episodio existente |
| `validatePermissions` | `(action: string, resourceId: string): Promise<{ allowed: boolean; reason?: string }>` | Valida permisos del usuario actual |
| `auditAction` | `(event: AuditEvent): Promise<void>` | Registra acción en log de auditoría |

**Tipos:**
```typescript
interface AuditEvent {
  who: string;        // ID del usuario
  action: string;     // Tipo de acción (OPEN_EPISODE, SAVE_PATIENT, etc.)
  subjectId: string;  // ID del recurso afectado
  meta?: any;         // Metadatos adicionales
}
```

---

## 🔌 Adaptadores e Incompatibilidades

### Problema de Compatibilidad

Si tu backend NO cumple exactamente con los contratos de `patientData` o `patientManagement`, debes crear un **Adapter** (patrón Adapter).

**Ejemplo:** Tu API REST usa diferentes nombres o estructuras:

```
GET /api/v2/patient/{id}          ❌ (nuestro puerto espera /patients)
POST /api/episodes/create         ❌ (esperamos POST /episodes)
Response: { success: true }       ❌ (esperamos { ok: boolean })
```

### Solución: PatientApiAdapter

Ubicación: `src/app/mhc/adapters/patient-api.adapter.ts`

```typescript
@Injectable()
export class PatientApiAdapter implements PatientDataPort {
  constructor(private http: HttpClient) {}

  async getPatient(id: string): Promise<Patient> {
    // Adaptamos la llamada a la API real
    const response = await firstValueFrom(
      this.http.get<ApiPatientResponse>(`/api/v2/patient/${id}`)
    );
    
    // Transformamos la respuesta al formato esperado
    return {
      id: response.patientID,        // API usa 'patientID'
      name: response.fullName,        // API usa 'fullName'
      nhc: response.medicalRecord,    // API usa 'medicalRecord'
      // ... mapear el resto
    };
  }

  async savePatient(patient: Patient): Promise<SaveResult> {
    const apiPayload = this.toApiFormat(patient);
    const response = await firstValueFrom(
      this.http.put<ApiSaveResponse>(`/api/v2/patient/${patient.id}`, apiPayload)
    );
    
    // Adaptamos la respuesta
    return {
      ok: response.success,           // API usa 'success'
      message: response.errorMsg      // API usa 'errorMsg'
    };
  }
  
  private toApiFormat(patient: Patient): ApiPatientPayload {
    // Lógica de transformación
  }
}
```

### Registro del Adapter

En `app.config.ts`:

```typescript
export const appConfig: ApplicationConfig = {
  providers: [
    // Registramos el adapter como implementación del puerto
    { provide: PATIENT_DATA, useClass: PatientApiAdapter },
    { provide: PATIENT_MANAGEMENT, useClass: PatientManagementAdapter },
  ]
};
```

---

## 🧪 Uso del Componente

### Ejemplo Básico

```typescript
import { PatientCardComponent } from './mhc/patient-card.component';

@Component({
  selector: 'app-patient-view',
  standalone: true,
  imports: [PatientCardComponent],
  template: `
    <mhc-patient-card 
      [patientId]="'P-00042'"
      [readOnly]="false"
      (saved)="onPatientSaved($event)"
      (error)="onError($event)"
    ></mhc-patient-card>
  `
})
export class PatientViewComponent {
  onPatientSaved(patient: Patient) {
    console.log('Guardado:', patient);
  }
  
  onError(error: Error) {
    console.error('Error:', error);
  }
}
```

### Llamando a Métodos Públicos

```typescript
@Component({
  template: `
    <mhc-patient-card 
      #patientCard
      [patientId]="patientId"
    ></mhc-patient-card>
    <button (click)="generateReport()">Generar Reporte</button>
  `
})
export class MyComponent {
  @ViewChild('patientCard') patientCard!: PatientCardComponent;
  
  async generateReport() {
    try {
      const report = await this.patientCard.reportPatientSummary('P-00042');
      console.log('Reporte:', report);
    } catch (error) {
      console.error('Error generando reporte:', error);
    }
  }
}
```

---

## 🔄 Intercambiabilidad de Implementaciones

Una de las ventajas clave de CBSE es poder **intercambiar implementaciones** sin tocar el componente:

### Opción 1: Mock para Testing

```typescript
// En tests
class MockPatientData implements PatientDataPort {
  async getPatient(id: string): Promise<Patient> {
    return { id, name: 'Test Patient', /* ... */ };
  }
  // ...
}

TestBed.configureTestingModule({
  providers: [
    { provide: PATIENT_DATA, useClass: MockPatientData }
  ]
});
```

### Opción 2: IndexedDB para Offline

```typescript
class IndexedDBPatientData implements PatientDataPort {
  async getPatient(id: string): Promise<Patient> {
    const db = await this.openDB();
    return db.patients.get(id);
  }
  // ...
}
```

### Opción 3: WebSocket para Real-Time

```typescript
class RealtimePatientData implements PatientDataPort {
  constructor(private ws: WebSocketService) {}
  
  async getPatient(id: string): Promise<Patient> {
    return this.ws.request('patient:get', { id });
  }
  // ...
}
```

---

## ✅ Checklist de Compatibilidad CBSE

- [x] Interfaz PROPORCIONA documentada (métodos públicos + Inputs/Outputs)
- [x] Interfaz REQUIERE documentada (puertos + contratos de tipos)
- [x] Puertos implementados como `interface` + `InjectionToken`
- [x] Componente NO conoce implementaciones concretas
- [x] Adaptadores separan lógica de integración
- [x] Diagrama de arquitectura incluido
- [x] Ejemplos de uso proporcionados
- [x] Plan de testing con mocks

---

## 📚 Referencias

- Sommerville, I. (2016). *Software Engineering* (10th ed.). Chapter 17: Component-Based Software Engineering.
- Figura 17.2: A model of a data collector component
- Figura 17.3: The interface of a data collection component

---

## 🚀 Ejecución

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo
ng serve

# Abrir en navegador
# http://localhost:4200
```

El componente cargará con datos simulados (mock). Para conectar con una API real, implementa `PatientApiAdapter` con `HttpClient`.
