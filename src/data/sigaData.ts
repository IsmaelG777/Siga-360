import type {
  AlertCaseRecord,
  AppNotification,
  AttendanceStudent,
  CertificateRecord,
  CourseSection,
  EarlyAlertStudent,
  FacultySection,
  GradeStudent,
  OfflineAttendanceRecord,
  ScheduleDraft,
  ScheduleSlot,
  SimulatorCourse,
  WormAuditLog,
} from '../types';

export const CAMPUS_IMAGE_URL = '/src/assets/images/campus_upsur_building_1796080129241.jpg';
export const STUDENT_AVATAR_URL = '/src/assets/images/avatar_camila_mendoza_1796080129353.jpg';

export const BASE_ENROLLED_SLOTS: ScheduleSlot[] = [
  { day: 'Lun', time: '08:30', code: 'INF-201', room: 'A-302' },
  { day: 'Mié', time: '08:30', code: 'INF-201', room: 'A-302' },
  { day: 'Mar', time: '10:15', code: 'ING-102', room: 'B-104' },
  { day: 'Jue', time: '10:15', code: 'ING-102', room: 'B-104' },
];

export const INITIAL_COURSES: CourseSection[] = [
  {
    id: 'inf-302',
    code: 'INF-302',
    name: 'Estructura de Datos y Algoritmos',
    section: 'Sec. 1 - Prof. R. Morales',
    professor: 'Prof. R. Morales',
    scheduleLabel: 'Lun / Mié 12:00 - 13:30',
    slots: [
      { day: 'Lun', time: '12:00', code: 'INF-302', room: 'A-204' },
      { day: 'Mié', time: '12:00', code: 'INF-302', room: 'A-204' },
    ],
    seatsAvailable: 12,
    seatsTotal: 40,
    credits: 5,
    type: 'mandatory',
    status: 'available',
    enrolled: false,
  },
  {
    id: 'mat-204',
    code: 'MAT-204',
    name: 'Cálculo Multivariable',
    section: 'Sec. 2 - Prof. A. Silva',
    professor: 'Prof. A. Silva',
    scheduleLabel: 'Mar / Jue 12:00 - 13:30',
    slots: [
      { day: 'Mar', time: '12:00', code: 'MAT-204', room: 'B-201' },
      { day: 'Jue', time: '12:00', code: 'MAT-204', room: 'B-201' },
    ],
    seatsAvailable: 24,
    seatsTotal: 45,
    credits: 5,
    type: 'mandatory',
    status: 'available',
    enrolled: false,
  },
  {
    id: 'inf-310',
    code: 'INF-310',
    name: 'Bases de Datos Avanzadas',
    section: 'Sec. 1 - Prof. C. Vega',
    professor: 'Prof. C. Vega',
    scheduleLabel: 'Lun / Mié 08:30 - 10:00',
    slots: [
      { day: 'Lun', time: '08:30', code: 'INF-310', room: 'A-105' },
      { day: 'Mié', time: '08:30', code: 'INF-310', room: 'A-105' },
    ],
    seatsAvailable: 8,
    seatsTotal: 35,
    credits: 5,
    type: 'mandatory',
    status: 'conflict',
    blockReason: 'Tope de horario',
    enrolled: false,
  },
  {
    id: 'fis-110',
    code: 'FIS-110',
    name: 'Electromagnetismo',
    section: 'Sec. 3 - Prof. M. Torres',
    professor: 'Prof. M. Torres',
    scheduleLabel: 'Vie 08:30 - 11:30',
    slots: [
      { day: 'Vie', time: '08:30', code: 'FIS-110', room: 'C-108' },
      { day: 'Vie', time: '10:15', code: 'FIS-110', room: 'C-108' },
    ],
    seatsAvailable: 3,
    seatsTotal: 30,
    credits: 4,
    type: 'mandatory',
    status: 'available',
    enrolled: false,
  },
  {
    id: 'inf-405',
    code: 'INF-405',
    name: 'Inteligencia Artificial',
    section: 'Sec. 1 - Prof. D. Rojas',
    professor: 'Prof. D. Rojas',
    scheduleLabel: 'Mar / Jue 14:00 - 15:30',
    slots: [
      { day: 'Mar', time: '14:00', code: 'INF-405', room: 'Lab-3' },
      { day: 'Jue', time: '14:00', code: 'INF-405', room: 'Lab-3' },
    ],
    seatsAvailable: 15,
    seatsTotal: 30,
    credits: 5,
    type: 'elective',
    status: 'blocked',
    blockReason: 'Prerrequisito pendiente',
    enrolled: false,
  },
  {
    id: 'adm-105',
    code: 'ADM-105',
    name: 'Gestión de Proyectos TI',
    section: 'Sec. 1 - Prof. L. Paredes',
    professor: 'Prof. L. Paredes',
    scheduleLabel: 'Mié 14:00 - 17:00',
    slots: [
      { day: 'Mié', time: '14:00', code: 'ADM-105', room: 'C-201' },
      { day: 'Mié', time: '15:45', code: 'ADM-105', room: 'C-201' },
    ],
    seatsAvailable: 19,
    seatsTotal: 40,
    credits: 5,
    type: 'elective',
    status: 'available',
    enrolled: true,
  },
];

export const INITIAL_CERTIFICATES: CertificateRecord[] = [
  {
    id: 'cert-1',
    folio: 'FOL-2026-8841',
    date: '14 Mar 2026',
    timestamp: '14/03/2026 10:24 CLT',
    type: 'regular',
    title: 'Certificado Alumno Regular',
    subtitle: 'Semestre Otoño 2026',
    status: 'Válido',
  },
  {
    id: 'cert-2',
    folio: 'FOL-2026-1209',
    date: '02 Ene 2026',
    timestamp: '02/01/2026 16:40 CLT',
    type: 'notas',
    title: 'Concentración de Notas',
    subtitle: '8 Semestres aprobados',
    status: 'Válido',
  },
  {
    id: 'cert-3',
    folio: 'FOL-2025-9432',
    date: '15 Dic 2025',
    timestamp: '15/12/2025 09:12 CLT',
    type: 'regular',
    title: 'Certificado Alumno Regular',
    subtitle: 'Semestre Primavera 2025',
    status: 'Expirado',
  },
  {
    id: 'cert-4',
    folio: 'FOL-2025-5021',
    date: '28 Ago 2025',
    timestamp: '28/08/2025 11:05 CLT',
    type: 'matricula',
    title: 'Certificado Matrícula Semestral',
    subtitle: 'Aranceles y Matrícula',
    status: 'Expirado',
  },
];

export const TRANSCRIPT_SAMPLE = [
  { code: 'INF-201', name: 'Programación Orientada a Objetos', credits: 5, grade: '6.1', term: '2025-2' },
  { code: 'MAT-202', name: 'Álgebra Lineal Aplicada', credits: 5, grade: '5.5', term: '2025-2' },
  { code: 'INF-205', name: 'Arquitectura de Computadores', credits: 5, grade: '5.9', term: '2025-2' },
  { code: 'ING-102', name: 'Inglés Técnico II', credits: 3, grade: '6.4', term: '2025-2' },
];

export const FACULTY_SECTIONS: FacultySection[] = [
  {
    id: 'inf-302-001',
    label: 'INF-302 · Ingeniería de Requisitos — Sec. 001',
    code: 'INF-302',
    name: 'Ingeniería de Requisitos',
    section: 'Sec. 001',
    room: 'Sala A-302',
    moduleTime: 'Módulo 2: 10:15 - 11:45 hrs',
    studentCount: 32,
    deadline: '15 de Julio de 2026 · 23:59 hrs',
  },
  {
    id: 'inf-210-002',
    label: 'INF-210 · Estructuras de Datos — Sec. 002',
    code: 'INF-210',
    name: 'Estructuras de Datos',
    section: 'Sec. 002',
    room: 'Sala B-204',
    moduleTime: 'Módulo 3: 12:00 - 13:30 hrs',
    studentCount: 32,
    deadline: '15 de Julio de 2026 · 23:59 hrs',
  },
  {
    id: 'inf-450-001',
    label: 'INF-450 · Taller de Proyecto Capstone — Sec. 001',
    code: 'INF-450',
    name: 'Taller de Proyecto Capstone',
    section: 'Sec. 001',
    room: 'Lab. Innovación C-101',
    moduleTime: 'Módulo 4: 14:00 - 15:30 hrs',
    studentCount: 32,
    deadline: '18 de Julio de 2026 · 23:59 hrs',
  },
];

const EXTRA_NAMES = [
  ['Antonia Alarcón Méndez', '20.912.311-4'],
  ['Gabriel Barrientos Soto', '21.145.672-0'],
  ['Isidora Cárdenas Flores', '20.734.219-8'],
  ['Sebastián Díaz Muñoz', '21.209.445-3'],
  ['Martina Echeverría Lagos', '20.855.102-K'],
  ['Nicolás Fernández Riquelme', '21.391.874-1'],
  ['Constanza Gallardo Vera', '20.623.918-5'],
  ['Lucas Herrera Paredes', '21.508.234-7'],
  ['Fernanda Ibáñez Castro', '20.988.451-2'],
  ['Vicente Jara Contreras', '21.077.619-6'],
  ['Amanda Lagos Salgado', '20.741.805-9'],
  ['Benjamín Maldonado Ruiz', '21.612.339-0'],
  ['Josefa Navarro Ortiz', '20.899.124-3'],
  ['Joaquín Olivares Pinto', '21.430.778-4'],
  ['Catalina Pizarro Reyes', '20.556.901-8'],
  ['Alonso Quezada Vargas', '21.284.560-2'],
  ['Emilia Ramírez Espinoza', '20.903.417-7'],
  ['Maximiliano Saavedra Toro', '21.519.228-K'],
  ['Florencia Tapia Molina', '20.667.834-1'],
  ['Diego Urbina Núñez', '21.104.992-5'],
  ['Renata Valdés Cortés', '20.812.370-6'],
  ['Tomás Zamora Guzmán', '21.349.681-4'],
];

function makeInitials(fullName: string): string {
  const parts = fullName.split(' ').filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase();
}

function makeEmail(fullName: string): string {
  const parts = fullName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(' ');
  return `${parts[0]?.[0] ?? 'a'}.${parts[1] ?? 'alumno'}@alumnos.upsur.cl`;
}

export function buildInitialAttendance(): AttendanceStudent[] {
  const top10: AttendanceStudent[] = [
    {
      id: 'att-1',
      index: 1,
      initials: 'IV',
      name: 'Ignacio Valenzuela Carrasco',
      email: 'i.valenzuela@alumnos.upsur.cl',
      rut: '20.482.914-K',
      career: 'Ing. Civil Informática',
      historicalPct: 94,
      status: 'present',
    },
    {
      id: 'att-2',
      index: 2,
      initials: 'CS',
      name: 'Camila Sepúlveda Bravo',
      email: 'c.sepulveda.b@alumnos.upsur.cl',
      rut: '21.033.451-2',
      career: 'Ing. Civil Informática',
      historicalPct: 71,
      status: 'absent',
    },
    {
      id: 'att-3',
      index: 3,
      initials: 'TA',
      name: 'Tomás Arancibia Fuentes',
      email: 't.arancibia@alumnos.upsur.cl',
      rut: '20.890.112-8',
      career: 'Ing. Civil Informática',
      historicalPct: 88,
      status: 'present',
    },
    {
      id: 'att-4',
      index: 4,
      initials: 'VH',
      name: 'Valentina Henríquez Oyarzún',
      email: 'v.henriquez@alumnos.upsur.cl',
      rut: '20.765.234-5',
      career: 'Ing. Civil Informática',
      historicalPct: 100,
      status: 'present',
    },
    {
      id: 'att-5',
      index: 5,
      initials: 'MC',
      name: 'Matías Coloma Rivas',
      email: 'm.coloma@alumnos.upsur.cl',
      rut: '21.455.908-1',
      career: 'Ing. Civil Informática',
      historicalPct: 82,
      status: 'absent',
    },
    {
      id: 'att-6',
      index: 6,
      initials: 'SN',
      name: 'Sofía Navarrete Pinto',
      email: 's.navarrete@alumnos.upsur.cl',
      rut: '20.512.449-3',
      career: 'Ing. Civil Informática',
      historicalPct: 91,
      status: 'present',
    },
    {
      id: 'att-7',
      index: 7,
      initials: 'DF',
      name: 'Diego Fuenzalida Cárdenas',
      email: 'd.fuenzalida@alumnos.upsur.cl',
      rut: '21.198.340-9',
      career: 'Ing. Civil Informática',
      historicalPct: 85,
      status: 'present',
    },
    {
      id: 'att-8',
      index: 8,
      initials: 'JM',
      name: 'Javiera Morales Astudillo',
      email: 'j.morales.a@alumnos.upsur.cl',
      rut: '20.914.773-6',
      career: 'Ing. Civil Informática',
      historicalPct: 96,
      status: 'present',
    },
    {
      id: 'att-9',
      index: 9,
      initials: 'CP',
      name: 'Cristóbal Peña Vergara',
      email: 'c.pena.v@alumnos.upsur.cl',
      rut: '21.320.109-7',
      career: 'Ing. Civil Informática',
      historicalPct: 90,
      status: 'present',
    },
    {
      id: 'att-10',
      index: 10,
      initials: 'BR',
      name: 'Bastián Rojas Figueroa',
      email: 'b.rojas.f@alumnos.upsur.cl',
      rut: '20.671.503-4',
      career: 'Ing. Civil Informática',
      historicalPct: 78,
      status: 'present',
    },
  ];

  const rest = EXTRA_NAMES.map(([name, rut], i) => {
    const idx = i + 11;
    const isAbsent = idx === 16 || idx === 25;
    const historicalPct = idx === 16 ? 73 : idx === 25 ? 74 : 80 + ((idx * 7) % 20);
    return {
      id: `att-${idx}`,
      index: idx,
      initials: makeInitials(name),
      name,
      email: makeEmail(name),
      rut,
      career: 'Ing. Civil Informática',
      historicalPct,
      status: (isAbsent ? 'absent' : 'present') as 'absent' | 'present',
    };
  });

  return [...top10, ...rest];
}

export function buildInitialGrades(): GradeStudent[] {
  const top7: GradeStudent[] = [
    {
      id: 'grd-1',
      index: 1,
      initials: 'AA',
      name: 'Agustín Araya Mellado',
      rut: '20.482.914-K',
      email: 'a.araya@alumnos.upsur.cl',
      n1: '5.5',
      n2: '6.2',
      ef: '5.8',
      condition: 'Regular',
      auditLog: [
        { timestamp: '18 Jun 2026 · 14:22', author: 'Prof. R. Morales', field: 'Examen Final', oldValue: '—', newValue: '5.8' },
        { timestamp: '22 May 2026 · 09:10', author: 'Prof. R. Morales', field: 'Nota 2', oldValue: '6.0', newValue: '6.2' },
      ],
    },
    {
      id: 'grd-2',
      index: 2,
      initials: 'BB',
      name: 'Beatriz Bustamante Ruiz',
      rut: '21.034.882-7',
      email: 'b.bustamante@alumnos.upsur.cl',
      n1: '3.4',
      n2: '3.8',
      ef: '4.2',
      condition: 'En riesgo',
      auditLog: [
        { timestamp: '19 Jun 2026 · 11:05', author: 'Prof. R. Morales', field: 'Examen Final', oldValue: '—', newValue: '4.2' },
      ],
    },
    {
      id: 'grd-3',
      index: 3,
      initials: 'CS',
      name: 'Camila Sepúlveda Olea',
      rut: '19.983.120-5',
      email: 'c.sepulveda@alumnos.upsur.cl',
      n1: '6.5',
      n2: '7.5',
      ef: '6.0',
      condition: 'Regular',
      auditLog: [
        { timestamp: '20 Jun 2026 · 16:45', author: 'Prof. R. Morales', field: 'Nota 2', oldValue: '6.5', newValue: '7.5 (Error rango)' },
      ],
    },
    {
      id: 'grd-4',
      index: 4,
      initials: 'DM',
      name: 'Diego Morales Valenzuela',
      rut: '20.119.544-2',
      email: 'd.morales@alumnos.upsur.cl',
      n1: '6.8',
      n2: '6.5',
      ef: '6.0',
      condition: 'Convalidado',
      auditLog: [
        { timestamp: '04 Mar 2026 · 10:00', author: 'Registro Curricular', field: 'Convalidación', oldValue: 'Regular', newValue: 'Convalidado' },
      ],
    },
    {
      id: 'grd-5',
      index: 5,
      initials: 'FR',
      name: 'Francisca Rojas Henríquez',
      rut: '20.892.331-9',
      email: 'f.rojas@alumnos.upsur.cl',
      n1: '5.2',
      n2: '4.8',
      ef: '',
      condition: 'Pendiente',
      auditLog: [
        { timestamp: '19 May 2026 · 15:30', author: 'Prof. R. Morales', field: 'Nota 2', oldValue: '—', newValue: '4.8' },
      ],
    },
    {
      id: 'grd-6',
      index: 6,
      initials: 'MC',
      name: 'Matías Coloma Fuentes',
      rut: '21.439.102-1',
      email: 'm.coloma@alumnos.upsur.cl',
      n1: '4.0',
      n2: '4.2',
      ef: '2.8',
      condition: 'En riesgo',
      auditLog: [
        { timestamp: '18 Jun 2026 · 18:10', author: 'Prof. R. Morales', field: 'Examen Final', oldValue: '—', newValue: '2.8' },
      ],
    },
    {
      id: 'grd-7',
      index: 7,
      initials: 'VN',
      name: 'Valeria Navas Soto',
      rut: '20.312.789-3',
      email: 'v.navas@alumnos.upsur.cl',
      n1: '6.0',
      n2: '5.8',
      ef: '6.5',
      condition: 'Regular',
      auditLog: [
        { timestamp: '18 Jun 2026 · 17:50', author: 'Prof. R. Morales', field: 'Examen Final', oldValue: '—', newValue: '6.5' },
      ],
    },
  ];

  const rest = Array.from({ length: 25 }, (_, i) => {
    const idx = i + 8;
    const [name, rut] = EXTRA_NAMES[i % EXTRA_NAMES.length];
    const isPending = idx === 19;
    const isLow = idx === 14 || idx === 27;
    const n1 = isLow ? '3.5' : (4.8 + ((idx * 3) % 18) / 10).toFixed(1);
    const n2 = isLow ? '3.7' : (4.6 + ((idx * 5) % 20) / 10).toFixed(1);
    const ef = isPending ? '' : isLow ? '3.9' : (4.9 + ((idx * 2) % 19) / 10).toFixed(1);
    return {
      id: `grd-${idx}`,
      index: idx,
      initials: makeInitials(name),
      name,
      rut,
      email: makeEmail(name),
      n1,
      n2,
      ef,
      condition: (isPending ? 'Pendiente' : isLow ? 'En riesgo' : 'Regular') as GradeStudent['condition'],
      auditLog: [
        { timestamp: '18 Jun 2026 · 14:15', author: 'Prof. R. Morales', field: 'Nota 1', oldValue: '—', newValue: n1 },
      ],
    };
  });

  return [...top7, ...rest];
}

export function buildInitialEarlyAlerts(): EarlyAlertStudent[] {
  const top8: EarlyAlertStudent[] = [
    {
      id: 'alert-1',
      index: 1,
      initials: 'CA',
      name: 'Camila Aguilera Paredes',
      rut: '21.849.201-3',
      email: 'c.aguilera@alumnos.upsur.cl',
      career: 'Ing. Civil Informática',
      plan: 'Plan 2024 · Diurno',
      absencePct: 28,
      gpa: 3.1,
      doubleRisk: true,
      urgency: 'Alta',
      courseCode: 'MAT-101',
      courseName: 'Cálculo Diferencial',
      courseMeta: 'Sección 2 · Prof. R. Valdés',
      detectedDate: '25 Mar 2026',
      detectedTime: '06:15 hrs',
      notificationState: 'opened',
      notificationLabel: 'Push + Correo enviado (Apertura confirmada)',
    },
    {
      id: 'alert-2',
      index: 2,
      initials: 'BM',
      name: 'Benjamín Morales Soto',
      rut: '21.902.544-K',
      email: 'b.morales@alumnos.upsur.cl',
      career: 'Ing. Civil Industrial',
      plan: 'Plan 2024 · Diurno',
      absencePct: 26,
      gpa: null,
      doubleRisk: false,
      urgency: 'Alta',
      courseCode: 'FIS-100',
      courseName: 'Física Mecánica',
      courseMeta: 'Sección 1 · Prof. M. Lagos',
      detectedDate: '25 Mar 2026',
      detectedTime: '06:15 hrs',
      notificationState: 'scheduled',
      notificationLabel: 'Citación a Tutoría agendada',
      caraAppointment: {
        date: '27 Mar 2026 · 15:00 hrs',
        advisor: 'Ps. Andrea Morales (CARA)',
        notes: 'Seguimiento por 3 inasistencias consecutivas en laboratorio de Física.',
      },
    },
    {
      id: 'alert-3',
      index: 3,
      initials: 'VI',
      name: 'Valentina Iturra Gómez',
      rut: '22.014.887-2',
      email: 'v.iturra@alumnos.upsur.cl',
      career: 'Ing. Comercial',
      plan: 'Plan 2025 · Diurno',
      absencePct: null,
      gpa: 3.2,
      doubleRisk: false,
      urgency: 'Media',
      courseCode: 'ECO-101',
      courseName: 'Introducción a la Economía',
      courseMeta: 'Sección 3 · Prof. G. Bravo',
      detectedDate: '24 Mar 2026',
      detectedTime: '06:15 hrs',
      notificationState: 'sent',
      notificationLabel: 'Correo Enviado',
    },
    {
      id: 'alert-4',
      index: 4,
      initials: 'ME',
      name: 'Matías Espinoza Cárdenas',
      rut: '21.773.119-8',
      email: 'm.espinoza@alumnos.upsur.cl',
      career: 'Ing. Civil en Obras',
      plan: 'Plan 2023 · Diurno',
      absencePct: 24,
      gpa: 3.4,
      doubleRisk: true,
      urgency: 'Alta',
      courseCode: 'MAT-102',
      courseName: 'Álgebra Lineal',
      courseMeta: 'Sección 1 · Prof. A. Rivas',
      detectedDate: '24 Mar 2026',
      detectedTime: '06:15 hrs',
      notificationState: 'unread',
      notificationLabel: 'Push enviado (Sin lectura)',
    },
    {
      id: 'alert-5',
      index: 5,
      initials: 'FR',
      name: 'Francisca Rojas Toledo',
      rut: '22.189.432-1',
      email: 'f.rojas@alumnos.upsur.cl',
      career: 'Ing. Civil Informática',
      plan: 'Plan 2024 · Diurno',
      absencePct: 22,
      gpa: null,
      doubleRisk: false,
      urgency: 'Alta',
      courseCode: 'INF-101',
      courseName: 'Intro a la Programación',
      courseMeta: 'Sección 2 · Prof. D. Miranda',
      detectedDate: '24 Mar 2026',
      detectedTime: '06:15 hrs',
      notificationState: 'opened',
      notificationLabel: 'Push + Correo enviado (Apertura confirmada)',
    },
    {
      id: 'alert-6',
      index: 6,
      initials: 'JS',
      name: 'Joaquín Silva Navarro',
      rut: '21.654.908-5',
      email: 'j.silva@alumnos.upsur.cl',
      career: 'Ing. Civil Industrial',
      plan: 'Plan 2024 · Diurno',
      absencePct: null,
      gpa: 2.9,
      doubleRisk: false,
      urgency: 'Media',
      courseCode: 'MAT-101',
      courseName: 'Cálculo Diferencial',
      courseMeta: 'Sección 4 · Prof. S. Pardo',
      detectedDate: '23 Mar 2026',
      detectedTime: '06:15 hrs',
      notificationState: 'scheduled',
      notificationLabel: 'Citación a Tutoría agendada',
      caraAppointment: {
        date: '28 Mar 2026 · 11:30 hrs',
        advisor: 'Prof. Tutor Carlos Méndez (CARA)',
        notes: 'Reforzamiento de cálculo diferencial previo a primera evaluación global.',
      },
    },
    {
      id: 'alert-7',
      index: 7,
      initials: 'IC',
      name: 'Ignacia Castro Mellado',
      rut: '22.091.240-4',
      email: 'i.castro@alumnos.upsur.cl',
      career: 'Ing. Civil en Obras',
      plan: 'Plan 2023 · Diurno',
      absencePct: 21,
      gpa: null,
      doubleRisk: false,
      urgency: 'Alta',
      courseCode: 'QMA-101',
      courseName: 'Química General p/ Ingeniería',
      courseMeta: 'Sección 2 · Dra. H. Bustos',
      detectedDate: '23 Mar 2026',
      detectedTime: '06:15 hrs',
      notificationState: 'sent',
      notificationLabel: 'Correo Enviado',
    },
    {
      id: 'alert-8',
      index: 8,
      initials: 'EP',
      name: 'Esteban Pincheira Loyola',
      rut: '21.804.312-9',
      email: 'e.pincheira@alumnos.upsur.cl',
      career: 'Ing. Comercial',
      plan: 'Plan 2025 · Diurno',
      absencePct: 29,
      gpa: 3.0,
      doubleRisk: true,
      urgency: 'Alta',
      courseCode: 'MAT-102',
      courseName: 'Álgebra Lineal',
      courseMeta: 'Sección 3 · Prof. L. Donoso',
      detectedDate: '23 Mar 2026',
      detectedTime: '06:15 hrs',
      notificationState: 'unread',
      notificationLabel: 'Push enviado (Sin lectura)',
    },
  ];

  const careers = ['Ing. Civil Informática', 'Ing. Civil Industrial', 'Ing. Civil en Obras', 'Ing. Comercial'];
  const courses = [
    ['MAT-101', 'Cálculo Diferencial', 'Sección 1 · Prof. R. Valdés'],
    ['MAT-102', 'Álgebra Lineal', 'Sección 2 · Prof. A. Rivas'],
    ['FIS-100', 'Física Mecánica', 'Sección 3 · Prof. M. Lagos'],
    ['INF-101', 'Intro a la Programación', 'Sección 1 · Prof. D. Miranda'],
    ['QMA-101', 'Química General p/ Ingeniería', 'Sección 1 · Dra. H. Bustos'],
  ];

  // Generate rows 9..48 so totals match 48 alerts (31 absence >20%, 24 gpa <4.0, 7 double risk, 12 pending intervention)
  // Top 8 currently has: absence=5 (CA,BM,ME,FR,EP), gpa=5 (CA,VI,ME,JS,EP), doubleRisk=3 (CA,ME,EP), unread/pending=2
  // Remaining 40 need: absence=26, gpa=19, doubleRisk=4, pending=10
  const extra: EarlyAlertStudent[] = Array.from({ length: 40 }, (_, i) => {
    const idx = i + 9;
    const [baseName, rut] = EXTRA_NAMES[i % EXTRA_NAMES.length];
    const suffix = i >= EXTRA_NAMES.length ? ' II' : '';
    const name = `${baseName}${suffix}`;
    const career = careers[idx % careers.length];
    const [courseCode, courseName, courseMeta] = courses[idx % courses.length];

    const isDouble = i < 4; // 4 more -> total 7 double risk
    const hasAbsence = isDouble || (i >= 4 && i < 26); // 4 + 22 = 26 -> total 31
    const hasGpa = isDouble || i >= 26 || i === 4; // 4 + 14 + 1 = 19 -> total 24
    const isPending = i < 10;

    return {
      id: `alert-${idx}`,
      index: idx,
      initials: makeInitials(baseName),
      name,
      rut,
      email: makeEmail(baseName),
      career,
      plan: career === 'Ing. Comercial' ? 'Plan 2025 · Diurno' : 'Plan 2024 · Diurno',
      absencePct: hasAbsence ? 21 + ((idx * 3) % 10) : null,
      gpa: hasGpa ? Number((2.8 + ((idx * 2) % 10) / 10).toFixed(1)) : null,
      doubleRisk: isDouble,
      urgency: isDouble || hasAbsence ? 'Alta' : 'Media',
      courseCode,
      courseName,
      courseMeta,
      detectedDate: idx % 2 === 0 ? '22 Mar 2026' : '21 Mar 2026',
      detectedTime: '06:15 hrs',
      notificationState: isPending ? 'unread' : idx % 3 === 0 ? 'scheduled' : 'opened',
      notificationLabel: isPending
        ? 'Push enviado (Sin lectura)'
        : idx % 3 === 0
          ? 'Citación a Tutoría agendada'
          : 'Push + Correo enviado (Apertura confirmada)',
      caraAppointment:
        !isPending && idx % 3 === 0
          ? {
              date: '29 Mar 2026 · 10:00 hrs',
              advisor: 'Unidad UAE / CARA',
              notes: 'Sesión preventiva de acompañamiento académico.',
            }
          : undefined,
    };
  });

  return [...top8, ...extra];
}

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'n1',
    title: 'Proceso de Inscripción 2026-2 Abierto',
    detail: 'Recuerda confirmar tu carga académica antes del 14 de Marzo a las 23:59 hrs.',
    time: 'Hace 15 min',
    unread: true,
    role: 'student',
  },
  {
    id: 'n2',
    title: 'Certificado FOL-2026-8841 Emitido',
    detail: 'Tu Certificado de Alumno Regular está disponible con Firma Electrónica Avanzada.',
    time: 'Hace 2 horas',
    unread: false,
    role: 'student',
  },
  {
    id: 'n3',
    title: 'Cierre de Actas Semestre 2026-I',
    detail: 'Quedan 2 estudiantes pendientes de calificación en INF-302 Sec. 001.',
    time: 'Hace 30 min',
    unread: true,
    role: 'faculty',
  },
  {
    id: 'n4',
    title: 'Quórum de Asistencia INF-302',
    detail: '2 estudiantes bajo el 75% reglamentario en el registro de hoy.',
    time: 'Hoy, 10:20 hrs',
    unread: true,
    role: 'faculty',
  },
  {
    id: 'n5',
    title: '4 nuevas alertas de doble riesgo detectadas',
    detail: 'El motor predictivo V3.4 actualizó la matriz de cohorte 1° año a las 06:00 hrs.',
    time: 'Hoy, 06:05 hrs',
    unread: true,
    role: 'director',
  },
  {
    id: 'n6',
    title: 'Informe Semanal UAE / CARA disponible',
    detail: '19 citaciones de tutoría confirmadas para la semana del 24 de Marzo.',
    time: 'Ayer',
    unread: false,
    role: 'director',
  },
  {
    id: 'n7',
    title: 'Autoescalado Clúster UPS-PROD-01',
    detail: 'Se activó nodo adicional us-east-1b ante pico de 13.120 sesiones concurrentes.',
    time: 'Hace 10 min',
    unread: true,
    role: 'admin',
  },
  {
    id: 'n8',
    title: 'Bloque WORM #994120 sellado',
    detail: 'Integridad SHA-256 verificada sin alteraciones en registro de Actas y Certificados.',
    time: 'Hoy, 14:32 hrs',
    unread: false,
    role: 'admin',
  },
];

export const COHORT_PERFORMANCE_DATA = [
  { career: 'Ing. Civil Informática', enrolled: 142, avgGpa: 5.1, passRate: 84, retention: 91.5, atRisk: 14 },
  { career: 'Ing. Civil Industrial', enrolled: 118, avgGpa: 4.9, passRate: 81, retention: 89.0, atRisk: 15 },
  { career: 'Ing. Civil en Obras', enrolled: 86, avgGpa: 4.7, passRate: 77, retention: 85.4, atRisk: 11 },
  { career: 'Ing. Comercial', enrolled: 82, avgGpa: 5.2, passRate: 86, retention: 92.7, atRisk: 8 },
];

export const RETENTION_TREND_DATA = [
  { year: 'Cohorte 2022', firstYearRetention: 82.4, secondYearRetention: 76.1, enrolled: 390 },
  { year: 'Cohorte 2023', firstYearRetention: 84.8, secondYearRetention: 79.3, enrolled: 405 },
  { year: 'Cohorte 2024', firstYearRetention: 87.2, secondYearRetention: 82.0, enrolled: 416 },
  { year: 'Cohorte 2025', firstYearRetention: 89.6, secondYearRetention: 84.5, enrolled: 422 },
  { year: 'Cohorte 2026 (Proy.)', firstYearRetention: 91.2, secondYearRetention: 86.0, enrolled: 428 },
];

export const SIMULATOR_COURSES: SimulatorCourse[] = [
  {
    id: 'sim-inf-302',
    code: 'INF-302',
    section: 'Sec. 001',
    name: 'Ingeniería de Requisitos',
    shortName: 'Ing. de Requisitos',
    scheduleText: 'Lun 08:30 - 10:00 • Jue 08:30 - 10:00',
    location: 'Sala B-204 • Campus Central',
    professor: 'Prof. Carolina Méndez',
    jornada: 'Diurna',
    campus: 'Campus Central',
    seatStatus: 'Cupos disponibles',
    credits: 5,
    tone: 'primary',
    slots: [
      { day: 'Lun', block: '08:30 - 10:00', room: 'Sala B-204' },
      { day: 'Jue', block: '08:30 - 10:00', room: 'Sala B-204' },
    ],
  },
  {
    id: 'sim-mat-204',
    code: 'MAT-204',
    section: 'Sec. 002',
    name: 'Estadística Aplicada',
    shortName: 'Estadística Aplicada',
    scheduleText: 'Mié 10:15 - 11:45 • Vie 10:15 - 11:45',
    location: 'Sala A-102 • Campus Central',
    professor: 'Prof. Rodrigo Valenzuela',
    jornada: 'Diurna',
    campus: 'Campus Central',
    seatStatus: 'Pocos cupos',
    credits: 5,
    tone: 'secondary',
    slots: [
      { day: 'Mié', block: '10:15 - 11:45', room: 'Sala A-102' },
      { day: 'Vie', block: '10:15 - 11:45', room: 'Sala A-102' },
    ],
  },
  {
    id: 'sim-inf-310',
    code: 'INF-310',
    section: 'Sec. 001',
    name: 'Arquitectura de Software',
    shortName: 'Arq. de Software',
    scheduleText: 'Mar 14:30 - 16:00 • Mié 10:15 - 11:45',
    location: 'Lab. Redes 3 • Sede Sur',
    professor: 'Prof. Felipe Araya',
    jornada: 'Diurna',
    campus: 'Sede Sur',
    seatStatus: 'Cupos disponibles',
    credits: 6,
    tone: 'neutral',
    slots: [
      { day: 'Mar', block: '14:30 - 16:00', room: 'Lab. Redes 3' },
      { day: 'Mié', block: '10:15 - 11:45', room: 'Lab. Redes 3' },
    ],
  },
  {
    id: 'sim-ing-201',
    code: 'ING-201',
    section: 'Sec. 003',
    name: 'Inglés Técnico II',
    shortName: 'Inglés Técnico II',
    scheduleText: 'Jue 18:00 - 19:30 • Sáb 10:15 - 11:45',
    location: 'Sala C-301 • Sede Sur',
    professor: 'Prof. Andrea Silva',
    jornada: 'Vespertina',
    campus: 'Sede Sur',
    seatStatus: 'Sin cupos',
    credits: 4,
    tone: 'primary',
    slots: [
      { day: 'Jue', block: '18:00 - 19:30', room: 'Sala C-301' },
      { day: 'Sáb', block: '10:15 - 11:45', room: 'Sala C-301' },
    ],
  },
  {
    id: 'sim-inf-315',
    code: 'INF-315',
    section: 'Sec. 002',
    name: 'Bases de Datos Distribuidas',
    shortName: 'BD Distribuidas',
    scheduleText: 'Lun 12:00 - 13:30 • Mié 12:00 - 13:30',
    location: 'Lab. Datos 1 • Campus Central',
    professor: 'Prof. Cristóbal Vega',
    jornada: 'Diurna',
    campus: 'Campus Central',
    seatStatus: 'Cupos disponibles',
    credits: 5,
    tone: 'secondary',
    slots: [
      { day: 'Lun', block: '12:00 - 13:30', room: 'Lab. Datos 1' },
      { day: 'Mié', block: '12:00 - 13:30', room: 'Lab. Datos 1' },
    ],
  },
];

export const INITIAL_SCHEDULE_DRAFTS: ScheduleDraft[] = [
  {
    id: 'draft-1',
    name: 'Borrador 1',
    courseIds: ['sim-inf-302', 'sim-mat-204', 'sim-inf-310'],
    savedAt: 'Hoy · 09:40 hrs',
  },
  {
    id: 'draft-2',
    name: 'Borrador 2',
    courseIds: ['sim-inf-302', 'sim-mat-204', 'sim-inf-315'],
    savedAt: 'Ayer · 18:15 hrs',
  },
  {
    id: 'draft-3',
    name: 'Borrador 3',
    courseIds: ['sim-inf-302', 'sim-inf-310', 'sim-ing-201'],
    savedAt: '22 Mar · 14:10 hrs',
  },
];

export const INITIAL_OFFLINE_ATTENDANCE: OfflineAttendanceRecord[] = [
  { id: 'off-1', initials: 'CA', name: 'Camila Aguilera Paredes', rut: '21.849.201-3', status: null },
  { id: 'off-2', initials: 'MR', name: 'Matías Rojas Valdivia', rut: '21.612.045-K', status: null },
  { id: 'off-3', initials: 'VS', name: 'Valentina Soto Morales', rut: '21.309.811-2', status: null },
  { id: 'off-4', initials: 'BC', name: 'Benjamín Castro Herrera', rut: '21.745.118-9', status: null },
  { id: 'off-5', initials: 'FR', name: 'Francisca Rojas Toledo', rut: '22.189.432-1', status: null },
  { id: 'off-6', initials: 'JS', name: 'Joaquín Silva Navarro', rut: '21.654.908-5', status: null },
];

export const INITIAL_ALERT_CASES: AlertCaseRecord[] = [
  {
    id: 'case-camila',
    initials: 'CA',
    name: 'Camila Aguilera Paredes',
    rut: '21.483.920-4',
    email: 'camila.aguilera@upsur.cl',
    phone: '+56984321098',
    careerLabel: 'Ing. Civil Informática — 1° Año, Plan 2024',
    status: 'Pendiente',
    reasons: ['absence', 'gpa'],
    attendanceGlobalPct: 68,
    gpa: 3.6,
    attendanceBreakdown: [
      { course: 'MAT-101 Cálculo Diferencial', pct: '64% (6 faltas)', tone: 'error' },
      { course: 'INF-102 Programación I', pct: '72% (4 faltas)', tone: 'amber' },
    ],
    gradesBreakdown: [
      { evaluation: 'MAT-101 Certamen 1', grade: '3.1', tone: 'error' },
      { evaluation: 'FIS-101 Mecánica Clásica', grade: '3.8', tone: 'amber' },
    ],
    observations:
      'Estudiante presenta dificultades en cálculo diferencial y ha faltado a las últimas 3 sesiones de cátedra. Se requiere contacto telefónico y derivación a tutoría par.',
  },
  {
    id: 'case-matias',
    initials: 'MR',
    name: 'Matías Rojas Valdivia',
    rut: '21.612.045-K',
    email: 'matias.rojas@upsur.cl',
    phone: '+56972145509',
    careerLabel: 'Ing. Civil Informática — 1° Año, Plan 2024',
    status: 'Contactado',
    reasons: ['gpa'],
    attendanceGlobalPct: 86,
    gpa: 3.7,
    attendanceBreakdown: [
      { course: 'MAT-101 Cálculo Diferencial', pct: '85% (2 faltas)', tone: 'amber' },
      { course: 'INF-102 Programación I', pct: '88% (1 falta)', tone: 'amber' },
    ],
    gradesBreakdown: [
      { evaluation: 'MAT-101 Certamen 1', grade: '3.5', tone: 'error' },
      { evaluation: 'INF-102 Control 2', grade: '3.9', tone: 'amber' },
    ],
    observations:
      'Se envió correo institucional el 12/04. Estudiante responde confirmando asistencia a horario de consulta.',
  },
  {
    id: 'case-valentina',
    initials: 'VS',
    name: 'Valentina Soto Morales',
    rut: '21.309.811-2',
    email: 'valentina.soto@upsur.cl',
    phone: '+56965043318',
    careerLabel: 'Ing. Civil Informática — 1° Año, Plan 2024',
    status: 'En Tutoría',
    reasons: ['absence'],
    attendanceGlobalPct: 71,
    gpa: 4.5,
    attendanceBreakdown: [
      { course: 'FIS-101 Mecánica Clásica', pct: '67% (5 faltas)', tone: 'error' },
      { course: 'MAT-101 Cálculo Diferencial', pct: '75% (3 faltas)', tone: 'amber' },
    ],
    gradesBreakdown: [
      { evaluation: 'FIS-101 Laboratorio 1', grade: '3.7', tone: 'amber' },
    ],
    observations:
      'Derivada a tutoría de nivelación académica los días miércoles a las 15:00 hrs.',
  },
  {
    id: 'case-benjamin',
    initials: 'BC',
    name: 'Benjamín Castro Herrera',
    rut: '21.745.118-9',
    email: 'benjamin.castro@upsur.cl',
    phone: '+56991827400',
    careerLabel: 'Ing. Civil Informática — 1° Año, Plan 2024',
    status: 'Resuelto',
    reasons: ['gpa'],
    attendanceGlobalPct: 90,
    gpa: 4.3,
    attendanceBreakdown: [
      { course: 'MAT-101 Cálculo Diferencial', pct: '92% (1 falta)', tone: 'amber' },
    ],
    gradesBreakdown: [
      { evaluation: 'INF-102 Evaluación Recuperativa', grade: '4.8', tone: 'amber' },
    ],
    observations:
      'Estudiante superó evaluación recuperativa y regularizó su asistencia.',
  },
];

export const INITIAL_WORM_AUDIT_LOGS: WormAuditLog[] = [
  {
    id: 'worm-1',
    timestamp: '2025-05-14 14:31:52',
    rut: '18.452.910-K',
    action: 'Cierre de Acta',
    actionTone: 'primary',
    ip: '190.162.44.18',
    sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    node: 'ups-prod-node-07 (us-east-1b)',
    module: 'SIGA-Calificaciones v4.18',
    block: 'Bloque #994120',
  },
  {
    id: 'worm-2',
    timestamp: '2025-05-14 14:29:10',
    rut: '19.834.122-3',
    action: 'Emisión Certificado QR',
    actionTone: 'secondary',
    ip: '200.54.112.9',
    sha256: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
    node: 'ups-prod-node-03 (us-east-1a)',
    module: 'SIGA-Certificados v2.4',
    block: 'Bloque #994119',
  },
  {
    id: 'worm-3',
    timestamp: '2025-05-14 14:25:44',
    rut: '16.219.805-7',
    action: 'Inicio de Sesión SSO',
    actionTone: 'neutral',
    ip: '172.16.88.104',
    sha256: '4b227777d4dd1fc61c6f884f48641d02b4d121d3fd328cb08b5531fcacdabf8a',
    node: 'ups-auth-sso-02 (us-east-1c)',
    module: 'SIGA-Identity SAML 2.0',
    block: 'Bloque #994118',
  },
  {
    id: 'worm-4',
    timestamp: '2025-05-14 14:18:03',
    rut: '20.114.502-9',
    action: 'Sincronización Offline',
    actionTone: 'amber',
    ip: '186.103.21.77',
    sha256: 'd4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35',
    node: 'ups-sync-edge-05 (us-east-1b)',
    module: 'SIGA-Mobile Sync Engine',
    block: 'Bloque #994117',
  },
];

