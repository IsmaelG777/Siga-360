export type UserRole = 'student' | 'faculty' | 'director' | 'admin';

export type NavPath =
  | 'inscripcion-de-ramos'
  | 'simulador-de-horarios'
  | 'certificados-digitales'
  | 'asistencia-diaria'
  | 'asistencia-offline'
  | 'actas-de-calificaciones'
  | 'alertas-tempranas'
  | 'seguimiento-alertas'
  | 'rendimiento-cohortes'
  | 'retencion-y-matricula'
  | 'monitoreo-cloud'
  | 'logs-auditoria-worm'
  | 'seguridad-y-accesos'
  | 'configuracion-ti';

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

export type SimDay = 'Lun' | 'Mar' | 'Mié' | 'Jue' | 'Vie' | 'Sáb';
export type SimBlock =
  | '08:30 - 10:00'
  | '10:15 - 11:45'
  | '12:00 - 13:30'
  | '14:30 - 16:00'
  | '16:15 - 17:45'
  | '18:00 - 19:30';

export interface SimulatorSlot {
  day: SimDay;
  block: SimBlock;
  room: string;
}

export interface SimulatorCourse {
  id: string;
  code: string;
  section: string;
  name: string;
  shortName: string;
  scheduleText: string;
  location: string;
  professor: string;
  jornada: 'Diurna' | 'Vespertina';
  campus: 'Campus Central' | 'Sede Sur';
  seatStatus: 'Cupos disponibles' | 'Pocos cupos' | 'Sin cupos';
  credits: number;
  tone: 'primary' | 'secondary' | 'neutral';
  slots: SimulatorSlot[];
}

export interface ScheduleDraft {
  id: string;
  name: string;
  courseIds: string[];
  savedAt: string;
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

export interface OfflineAttendanceRecord {
  id: string;
  initials: string;
  name: string;
  rut: string;
  status: 'present' | 'absent' | null;
}

export interface GradeAuditEntry {
  timestamp: string;
  author: string;
  field: string;
  oldValue: string;
  newValue: string;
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

export type AlertCaseStatus = 'Pendiente' | 'Contactado' | 'En Tutoría' | 'Resuelto';

export interface AlertCaseRecord {
  id: string;
  initials: string;
  name: string;
  rut: string;
  email: string;
  phone: string;
  careerLabel: string;
  status: AlertCaseStatus;
  reasons: ('absence' | 'gpa')[];
  attendanceGlobalPct: number;
  gpa: number;
  attendanceBreakdown: { course: string; pct: string; tone: 'error' | 'amber' }[];
  gradesBreakdown: { evaluation: string; grade: string; tone: 'error' | 'amber' }[];
  observations: string;
}

export interface WormAuditLog {
  id: string;
  timestamp: string;
  rut: string;
  action: string;
  actionTone: 'primary' | 'secondary' | 'neutral' | 'amber';
  ip: string;
  sha256: string;
  node: string;
  module: string;
  block: string;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
  role: UserRole;
}
