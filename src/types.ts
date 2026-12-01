export type UserRole = 'student' | 'faculty' | 'director';

export type NavPath =
  | 'inscripcion-de-ramos'
  | 'certificados-digitales'
  | 'asistencia-diaria'
  | 'actas-de-calificaciones'
  | 'alertas-tempranas'
  | 'rendimiento-cohortes'
  | 'retencion-y-matricula';

export interface ScheduleSlot {
  day: 'Lun' | 'Mar' | 'Mié' | 'Jue' | 'Vie';
  time: '08:30' | '10:15' | '12:00' | '14:00' | '15:45';
  code: string;
  room: string;
}

export interface CourseSection {
  id: string;
  code: string;
  name: string;
  section: string;
  professor: string;
  scheduleLabel: string;
  slots: ScheduleSlot[];
  seatsAvailable: number;
  seatsTotal: number;
  credits: number;
  type: 'mandatory' | 'elective';
  status: 'available' | 'conflict' | 'blocked';
  blockReason?: string;
  enrolled: boolean;
}

export interface CertificateRecord {
  id: string;
  folio: string;
  date: string;
  timestamp: string;
  type: 'regular' | 'notas' | 'matricula';
  title: string;
  subtitle: string;
  status: 'Válido' | 'Expirado';
}

export type AttendanceStatus = 'present' | 'absent' | 'excused';

export interface AttendanceStudent {
  id: string;
  index: number;
  initials: string;
  name: string;
  email: string;
  rut: string;
  career: string;
  historicalPct: number;
  status: AttendanceStatus;
}

export interface FacultySection {
  id: string;
  label: string;
  code: string;
  name: string;
  section: string;
  room: string;
  moduleTime: string;
  studentCount: number;
  deadline: string;
}

export interface GradeAuditEntry {
  timestamp: string;
  author: string;
  field: string;
  oldValue: string;
  newValue: string;
}

export interface GradeStudent {
  id: string;
  index: number;
  initials: string;
  name: string;
  rut: string;
  email: string;
  n1: string;
  n2: string;
  ef: string;
  condition: 'Regular' | 'Convalidado' | 'En riesgo' | 'Pendiente';
  auditLog: GradeAuditEntry[];
}

export interface EarlyAlertStudent {
  id: string;
  index: number;
  initials: string;
  name: string;
  rut: string;
  email: string;
  career: string;
  plan: string;
  absencePct: number | null;
  gpa: number | null;
  doubleRisk: boolean;
  urgency: 'Alta' | 'Media';
  courseCode: string;
  courseName: string;
  courseMeta: string;
  detectedDate: string;
  detectedTime: string;
  notificationState:
    | 'opened'
    | 'scheduled'
    | 'sent'
    | 'unread'
    | 'pending';
  notificationLabel: string;
  caraAppointment?: {
    date: string;
    advisor: string;
    notes: string;
  };
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
  role: UserRole;
}
