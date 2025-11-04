# MHC-PMS - Patient Card Component

## Descripción

Componente reutilizable **PatientCardComponent** que implementa Clean Architecture y Component-Based Software Engineering (CBSE) con Angular 18 standalone.

## Arquitectura

### PROPORCIONA (API Pública)
El componente expone su interfaz a través de:

- **@Input patientId** (requerido): ID del paciente a visualizar
- **@Input readOnly** (opcional, default: true): Modo solo lectura
- **@Input showRiskBadge** (opcional, default: true): Mostrar badge de riesgo
- **@Output openedEpisode**: Emite cuando se abre un nuevo episodio
- **@Output saved**: Emite cuando se guarda el paciente
- **@Output error**: Emite cuando ocurre un error

### REQUIERE (Dependencias)
El componente depende de puertos (interfaces) inyectados vía DI:

- **PATIENT_STORE**: PatientStorePort - Persistencia y operaciones
- **IDENTITY_PORT**: IdentityPort - Identidad y autorización
- **AUDIT_PORT**: AuditPort - Auditoría de eventos
- **FEATURE_TOGGLE**: FeatureTogglePort - Feature flags (opcional)

## Estructura de Archivos

```
src/app/
├── mhc/
│   ├── models.ts                    # Domain models (Patient, SaveResult)
│   ├── ports.ts                     # Interfaces de puertos + InjectionTokens
│   └── patient-card.component.ts    # Componente reutilizable
├── app.component.ts                 # Componente principal
├── app.component.html               # Vista principal
├── app.component.css                # Estilos principal
└── app.config.ts                    # Configuración + Adaptadores
```

## Ejecución

```powershell
# Instalar dependencias (si es necesario)
npm install

# Ejecutar el servidor de desarrollo
ng serve

# Abrir en el navegador
# http://localhost:4200
```

## Características Implementadas

✅ Angular 18 standalone (sin NgModules)  
✅ TypeScript strict mode  
✅ Signals para reactividad  
✅ Desacoplamiento total mediante puertos  
✅ Inyección de dependencias con InjectionTokens  
✅ Estados de carga y busy  
✅ Manejo de errores  
✅ Accesibilidad básica  
✅ Sin dependencias UI externas  

## Pruebas de QA

### ✅ Intercambio de implementaciones
- Cambiar `HttpPatientStore` por otra implementación sin tocar el componente

### ✅ Inputs/Outputs funcionales
- PatientId cambia → se recarga el paciente
- readOnly=true → oculta botón Guardar
- showRiskBadge=false → oculta badge de riesgo

### ✅ Eventos
- Guardar → emite `saved`
- Abrir episodio → emite `openedEpisode`
- Errores → emite `error`

### ✅ Clean Architecture
- No hay imports directos de HttpClient en el componente
- Toda la lógica de persistencia está en adaptadores
- El componente solo conoce interfaces (puertos)

## Adaptadores Incluidos (Demo)

Los adaptadores en `app.config.ts` son implementaciones de demostración:

- **HttpPatientStore**: Datos mock con delays simulados
- **MockIdentityService**: Usuario dummy
- **ConsoleAuditService**: Log a consola
- **SimpleFeatureToggle**: Feature flags hardcoded

En producción, estos adaptadores se reemplazarían por implementaciones reales que consumen APIs, bases de datos, etc., **sin modificar el componente**.

## Notas

- Los datos son simulados (mock) para la demostración
- El feature flag `audit-open-episode` está habilitado por defecto
- La auditoría se registra en consola del navegador
- El componente usa control flow syntax de Angular 17+ (@if, @for)

---

**Autor:** GitHub Copilot  
**Fecha:** Noviembre 2025  
**Framework:** Angular 18 Standalone
