# MHC-PMS - Patient Management System

Sistema de Gestión de Pacientes basado en Component-Based Software Engineering (CBSE) con Angular 18.

##  Arquitectura

Este proyecto implementa el patrón CBSE según Sommerville (Software Engineering, Cap. 17), con:

- **Interfaz PROPORCIONA**: API pública del componente (Inputs/Outputs + métodos públicos)
- **Interfaz REQUIERE**: Puertos (patientData, patientManagement) inyectados vía DI
- **Adaptadores**: Desacoplamiento total entre componente y backend

##  Características

-  Angular 18 Standalone (sin NgModules)
-  TypeScript strict mode
-  Signals para reactividad
-  Clean Architecture + CBSE
-  Componentes reutilizables
-  Inyección de dependencias con puertos
-  Sin dependencias UI externas

##  Instalación

\\\ash
cd proyecto
npm install
\\\

##  Ejecución

\\\ash
cd proyecto
ng serve
\\\

Abrir: http://localhost:4200/

##  Documentación

Ver documentación completa en: \proyecto/src/app/mhc/README.md\

##  Componente Principal

**PatientCardComponent** - Componente reutilizable para gestión de pacientes

### Interfaz PROPORCIONA
- \openEpisode(patientId)\
- \savePatient(patient)\
- \listEpisodes(patientId)\
- \eportPatientSummary(patientId)\

### Interfaz REQUIERE
- \patientData\ - Operaciones CRUD
- \patientManagement\ - Operaciones de gestión

##  Tecnologías

- Angular 18
- TypeScript 5.x
- Signals
- Standalone Components
- Dependency Injection

##  Referencias

- Sommerville, I. (2016). Software Engineering (10th ed.). Chapter 17: CBSE
