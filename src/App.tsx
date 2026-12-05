import { useEffect, useState } from 'react';
import { CloudMonitoringView } from './components/admin/CloudMonitoringView';
import { DashboardShell } from './components/DashboardShell';
import { AlertTrackingView } from './components/director/AlertTrackingView';
import { CohortAnalyticsView } from './components/director/CohortAnalyticsView';
import { EarlyAlertsView } from './components/director/EarlyAlertsView';
import { RetentionDashboardView } from './components/director/RetentionDashboardView';
import { AttendanceControlView } from './components/faculty/AttendanceControlView';
import { GradeRecordsView } from './components/faculty/GradeRecordsView';
import { OfflineAttendanceView } from './components/faculty/OfflineAttendanceView';
import { SsoLoginView } from './components/SsoLoginView';
import { CourseEnrollmentView } from './components/student/CourseEnrollmentView';
import { DigitalCertificatesView } from './components/student/DigitalCertificatesView';
import { ScheduleSimulatorView } from './components/student/ScheduleSimulatorView';
import { Toast } from './components/Toast';
import {
  FACULTY_SECTIONS,
  INITIAL_ALERT_CASES,
  INITIAL_CERTIFICATES,
  INITIAL_COURSES,
  INITIAL_NOTIFICATIONS,
  INITIAL_OFFLINE_ATTENDANCE,
  INITIAL_SCHEDULE_DRAFTS,
  INITIAL_WORM_AUDIT_LOGS,
  buildInitialAttendance,
  buildInitialEarlyAlerts,
  buildInitialGrades,
} from './data/sigaData';
import type {
  AlertCaseRecord,
  AlertCaseStatus,
  AppNotification,
  AttendanceStatus,
  AttendanceStudent,
  CertificateRecord,
  CourseSection,
  EarlyAlertStudent,
  GradeStudent,
  NavPath,
  OfflineAttendanceRecord,
  ScheduleDraft,
  UserRole,
  WormAuditLog,
} from './types';

const STORAGE_KEY = 'siga360_state_v1';

const DEFAULT_PATH_BY_ROLE: Record<UserRole, NavPath> = {
  student: 'inscripcion-de-ramos',
  faculty: 'asistencia-diaria',
  director: 'alertas-tempranas',
  admin: 'monitoreo-cloud',
};

interface PersistedState {
  isAuthenticated: boolean;
  role: UserRole;
  activePath: NavPath;
  courses: CourseSection[];
  confirmedFolio: string | null;
  certificates: CertificateRecord[];
  scheduleDrafts: ScheduleDraft[];
  activeDraftId: string;
  selectedSectionId: string;
  attendanceBySection: Record<string, AttendanceStudent[]>;
  offlineAttendance: OfflineAttendanceRecord[];
  offlineSavedLocal: boolean;
  offlineSyncedAt: string | null;
  gradesBySection: Record<string, GradeStudent[]>;
  actaClosedBySection: Record<string, boolean>;
  alerts: EarlyAlertStudent[];
  alertCases: AlertCaseRecord[];
  wormLogs: WormAuditLog[];
}

function buildDefaultSectionMaps() {
  const attendanceBySection: Record<string, AttendanceStudent[]> = {};
  const gradesBySection: Record<string, GradeStudent[]> = {};
  const actaClosedBySection: Record<string, boolean> = {};

  FACULTY_SECTIONS.forEach((sec) => {
    attendanceBySection[sec.id] = buildInitialAttendance();
    gradesBySection[sec.id] = buildInitialGrades();
    actaClosedBySection[sec.id] = false;
  });

  return { attendanceBySection, gradesBySection, actaClosedBySection };
}

function loadInitialState(): PersistedState {
  const defaults = buildDefaultSectionMaps();
  const base: PersistedState = {
    isAuthenticated: false,
    role: 'student',
    activePath: 'inscripcion-de-ramos',
    courses: INITIAL_COURSES,
    confirmedFolio: null,
    certificates: INITIAL_CERTIFICATES,
    scheduleDrafts: INITIAL_SCHEDULE_DRAFTS,
    activeDraftId: INITIAL_SCHEDULE_DRAFTS[0].id,
    selectedSectionId: FACULTY_SECTIONS[0].id,
    attendanceBySection: defaults.attendanceBySection,
    offlineAttendance: INITIAL_OFFLINE_ATTENDANCE,
    offlineSavedLocal: false,
    offlineSyncedAt: null,
    gradesBySection: defaults.gradesBySection,
    actaClosedBySection: defaults.actaClosedBySection,
    alerts: buildInitialEarlyAlerts(),
    alertCases: INITIAL_ALERT_CASES,
    wormLogs: INITIAL_WORM_AUDIT_LOGS,
  };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...base,
      ...parsed,
      courses: parsed.courses?.length ? parsed.courses : base.courses,
      certificates: parsed.certificates?.length ? parsed.certificates : base.certificates,
      scheduleDrafts: parsed.scheduleDrafts?.length ? parsed.scheduleDrafts : base.scheduleDrafts,
      activeDraftId: parsed.activeDraftId ?? base.activeDraftId,
      attendanceBySection: parsed.attendanceBySection ?? base.attendanceBySection,
      offlineAttendance: parsed.offlineAttendance?.length
        ? parsed.offlineAttendance
        : base.offlineAttendance,
      gradesBySection: parsed.gradesBySection ?? base.gradesBySection,
      actaClosedBySection: parsed.actaClosedBySection ?? base.actaClosedBySection,
      alerts: parsed.alerts?.length ? parsed.alerts : base.alerts,
      alertCases: parsed.alertCases?.length ? parsed.alertCases : base.alertCases,
      wormLogs: parsed.wormLogs?.length ? parsed.wormLogs : base.wormLogs,
    };
  } catch {
    return base;
  }
}

export default function App() {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_NOTIFICATIONS);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showEnrollConfirm, setShowEnrollConfirm] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const handleLogin = (role: UserRole, _remember: boolean) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      role,
      activePath: DEFAULT_PATH_BY_ROLE[role],
    }));
    notify(
      role === 'student'
        ? 'Bienvenida, Camila Mendoza (Portal Estudiante).'
        : role === 'faculty'
          ? 'Bienvenido, Prof. Rodrigo Morales (Portal Docente).'
          : role === 'director'
            ? 'Bienvenida, Dra. Claudia Fuentes (Portal Director de Carrera).'
            : 'Bienvenido, Admin. TI (Consola Cloud y Auditoría WORM).'
    );
  };

  const handleSwitchRole = (nextRole: UserRole) => {
    setState((prev) => ({
      ...prev,
      role: nextRole,
      activePath: DEFAULT_PATH_BY_ROLE[nextRole],
    }));
    notify(
      `Vista cambiada a ${
        nextRole === 'student'
          ? 'Estudiante'
          : nextRole === 'faculty'
            ? 'Docente'
            : nextRole === 'director'
              ? 'Director de Carrera'
              : 'Admin TI'
      }.`
    );
  };

  const handleLogout = () => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: false,
    }));
    notify('Sesión SSO cerrada de forma segura.');
  };

  // Student: Toggle Course Enrollment
  const handleToggleEnroll = (courseId: string) => {
    const target = state.courses.find((c) => c.id === courseId);
    if (!target || target.status !== 'available') return;

    const currentCredits =
      10 + state.courses.filter((c) => c.enrolled).reduce((acc, c) => acc + c.credits, 0);

    if (!target.enrolled && currentCredits + target.credits > 30) {
      notify('Límite máximo de 30 SCT alcanzado. Retira otra asignatura primero.');
      return;
    }

    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) => {
        if (c.id !== courseId) return c;
        const nextEnrolled = !c.enrolled;
        return {
          ...c,
          enrolled: nextEnrolled,
          seatsAvailable: nextEnrolled
            ? Math.max(0, c.seatsAvailable - 1)
            : c.seatsAvailable + 1,
        };
      }),
    }));

    notify(
      target.enrolled
        ? `${target.code} retirada de tu carga académica.`
        : `${target.code} agregada a tu horario seleccionado.`
    );
  };

  const handleFinalizeEnrollment = () => {
    const folio = `INS-2026-${Math.floor(1000 + Math.random() * 8999)}`;
    setState((prev) => ({ ...prev, confirmedFolio: folio }));
    setShowEnrollConfirm(false);
    notify(`Inscripción confirmada (${folio}). Comprobante enviado a tu correo institucional.`);
  };

  // Student: Schedule Simulator
  const handleToggleCourseInDraft = (draftId: string, courseId: string) => {
    setState((prev) => ({
      ...prev,
      scheduleDrafts: prev.scheduleDrafts.map((d) => {
        if (d.id !== draftId) return d;
        const exists = d.courseIds.includes(courseId);
        return {
          ...d,
          courseIds: exists
            ? d.courseIds.filter((id) => id !== courseId)
            : [...d.courseIds, courseId],
        };
      }),
    }));
  };

  const handleCreateDraft = () => {
    const nextNumber = state.scheduleDrafts.length + 1;
    const newId = `draft-${Date.now()}`;
    const nowTime = new Date().toLocaleTimeString('es-CL', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const newDraft: ScheduleDraft = {
      id: newId,
      name: `Borrador ${nextNumber}`,
      courseIds: ['sim-inf-302'],
      savedAt: `Hoy · ${nowTime} hrs`,
    };
    setState((prev) => ({
      ...prev,
      scheduleDrafts: [...prev.scheduleDrafts, newDraft],
      activeDraftId: newId,
    }));
    notify(`${newDraft.name} creado.`);
  };

  const handleSaveDraft = (draftId: string) => {
    const draft = state.scheduleDrafts.find((d) => d.id === draftId);
    const nowTime = new Date().toLocaleTimeString('es-CL', {
      hour: '2-digit',
      minute: '2-digit',
    });
    setState((prev) => ({
      ...prev,
      scheduleDrafts: prev.scheduleDrafts.map((d) =>
        d.id === draftId ? { ...d, savedAt: `Hoy · ${nowTime} hrs` } : d
      ),
    }));
    notify(`${draft?.name ?? 'Borrador'} guardado correctamente en SIGA 360.`);
  };

  // Student: Generate Certificate
  const handleGenerateCertificate = (type: 'regular' | 'notas'): CertificateRecord => {
    const now = new Date();
    const folio = `FOL-2026-${Math.floor(2000 + Math.random() * 7999)}`;
    const dateStr = now.toLocaleDateString('es-CL', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const timestamp = `${now.toLocaleDateString('es-CL')} ${now.toLocaleTimeString('es-CL', {
      hour: '2-digit',
      minute: '2-digit',
    })} CLT`;

    const newCert: CertificateRecord = {
      id: `cert-${Date.now()}`,
      folio,
      date: dateStr,
      timestamp,
      type,
      title: type === 'notas' ? 'Concentración de Notas' : 'Certificado Alumno Regular',
      subtitle: type === 'notas' ? '8 Semestres aprobados' : 'Semestre Otoño 2026',
      status: 'Válido',
    };

    setState((prev) => ({
      ...prev,
      certificates: [newCert, ...prev.certificates],
    }));

    return newCert;
  };

  // Faculty: Attendance
  const activeAttendance =
    state.attendanceBySection[state.selectedSectionId] ?? buildInitialAttendance();

  const handleSetAttendanceStatus = (studentId: string, status: AttendanceStatus) => {
    setState((prev) => ({
      ...prev,
      attendanceBySection: {
        ...prev.attendanceBySection,
        [prev.selectedSectionId]: (
          prev.attendanceBySection[prev.selectedSectionId] ?? buildInitialAttendance()
        ).map((s) => (s.id === studentId ? { ...s, status } : s)),
      },
    }));
  };

  const handleMarkAllPresent = () => {
    setState((prev) => ({
      ...prev,
      attendanceBySection: {
        ...prev.attendanceBySection,
        [prev.selectedSectionId]: (
          prev.attendanceBySection[prev.selectedSectionId] ?? buildInitialAttendance()
        ).map((s) => ({ ...s, status: 'present' })),
      },
    }));
  };

  const handleResetAttendance = () => {
    setState((prev) => ({
      ...prev,
      attendanceBySection: {
        ...prev.attendanceBySection,
        [prev.selectedSectionId]: buildInitialAttendance(),
      },
    }));
  };

  // Faculty: Offline Attendance
  const handleSetOfflineStatus = (studentId: string, status: 'present' | 'absent') => {
    setState((prev) => ({
      ...prev,
      offlineSavedLocal: false,
      offlineSyncedAt: null,
      offlineAttendance: prev.offlineAttendance.map((r) =>
        r.id === studentId ? { ...r, status } : r
      ),
    }));
  };

  const handleMarkAllOfflinePresent = () => {
    setState((prev) => ({
      ...prev,
      offlineSavedLocal: false,
      offlineSyncedAt: null,
      offlineAttendance: prev.offlineAttendance.map((r) => ({ ...r, status: 'present' })),
    }));
  };

  const handleSaveOfflineLocal = () => {
    setState((prev) => ({
      ...prev,
      offlineSavedLocal: true,
    }));
    notify('Asistencia cifrada y guardada localmente en el dispositivo.');
  };

  const handleSyncOfflineNow = () => {
    const now = new Date();
    const timeLabel = now.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
    const stamp = `${now.toISOString().slice(0, 10)} ${now.toTimeString().slice(0, 8)}`;
    const newWormEntry: WormAuditLog = {
      id: `worm-${Date.now()}`,
      timestamp: stamp,
      rut: '14.210.884-5',
      action: 'Sincronización Offline',
      actionTone: 'amber',
      ip: '186.103.21.77',
      sha256: '9b74c9897bac770ffc029102a200c5de14f5b28f2f51a892a9b97b1e7b84122c',
      node: 'ups-sync-edge-05 (us-east-1b)',
      module: 'SIGA-Mobile Sync Engine',
      block: `Bloque #${994121 + state.wormLogs.length}`,
    };

    setState((prev) => ({
      ...prev,
      offlineSavedLocal: true,
      offlineSyncedAt: `${timeLabel} hrs`,
      wormLogs: [newWormEntry, ...prev.wormLogs],
    }));
    notify('Asistencia offline sincronizada con el registro oficial y auditada en WORM.');
  };

  // Faculty: Grades
  const activeGrades = state.gradesBySection[state.selectedSectionId] ?? buildInitialGrades();
  const isActaClosed = !!state.actaClosedBySection[state.selectedSectionId];

  const handleUpdateGrade = (studentId: string, field: 'n1' | 'n2' | 'ef', value: string) => {
    const fieldName =
      field === 'n1' ? 'Nota 1' : field === 'n2' ? 'Nota 2' : 'Examen Final';
    const now = new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });

    setState((prev) => ({
      ...prev,
      gradesBySection: {
        ...prev.gradesBySection,
        [prev.selectedSectionId]: (
          prev.gradesBySection[prev.selectedSectionId] ?? buildInitialGrades()
        ).map((s) => {
          if (s.id !== studentId) return s;
          const oldValue = s[field] || '—';
          return {
            ...s,
            [field]: value,
            auditLog: [
              {
                timestamp: `Hoy · ${now}`,
                author: 'Prof. R. Morales',
                field: fieldName,
                oldValue,
                newValue: value || '—',
              },
              ...s.auditLog,
            ],
          };
        }),
      },
    }));
  };

  const handleCloseActa = () => {
    setState((prev) => ({
      ...prev,
      actaClosedBySection: {
        ...prev.actaClosedBySection,
        [prev.selectedSectionId]: true,
      },
    }));
    notify('Acta definitiva firmada y enviada a Registro Curricular.');
  };

  const handleReopenActa = () => {
    setState((prev) => ({
      ...prev,
      actaClosedBySection: {
        ...prev.actaClosedBySection,
        [prev.selectedSectionId]: false,
      },
    }));
  };

  // Director: Early Alerts & Case Tracking
  const handleReferToCara = (
    studentId: string,
    appointment: { date: string; advisor: string; notes: string }
  ) => {
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) =>
        a.id === studentId
          ? {
              ...a,
              notificationState: 'scheduled',
              notificationLabel: 'Citación a Tutoría agendada',
              caraAppointment: appointment,
            }
          : a
      ),
    }));
    notify(`Citación CARA agendada para ${appointment.date}.`);
  };

  const handleSendReminder = (studentId: string) => {
    const target = state.alerts.find((a) => a.id === studentId);
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) =>
        a.id === studentId
          ? {
              ...a,
              notificationState: 'sent',
              notificationLabel: 'Correo + Push Reenviado',
            }
          : a
      ),
    }));
    if (target) {
      notify(`Notificación preventiva reenviada a ${target.name} (${target.email}).`);
    }
  };

  const handleSaveAlertCase = (
    caseId: string,
    status: AlertCaseStatus,
    observations: string,
    referredToTutoring = false
  ) => {
    const target = state.alertCases.find((c) => c.id === caseId);
    setState((prev) => ({
      ...prev,
      alertCases: prev.alertCases.map((c) =>
        c.id === caseId ? { ...c, status, observations } : c
      ),
    }));
    if (referredToTutoring && target) {
      notify(`${target.name} derivada a Tutoría Pedagógica (Estado: En Tutoría).`);
    } else if (target) {
      notify(`Seguimiento actualizado para ${target.name} (${status}).`);
    }
  };

  return (
    <>
      {!state.isAuthenticated ? (
        <SsoLoginView onLogin={handleLogin} onNotify={notify} />
      ) : (
        <DashboardShell
          role={state.role}
          activePath={state.activePath}
          onSelectPath={(path) => setState((prev) => ({ ...prev, activePath: path }))}
          onSwitchRole={handleSwitchRole}
          onLogout={handleLogout}
          notifications={notifications}
          onMarkAllNotificationsRead={() => {
            setNotifications((prev) =>
              prev.map((n) => (n.role === state.role ? { ...n, unread: false } : n))
            );
            notify('Todas las notificaciones marcadas como leídas.');
          }}
          onConfirmEnrollment={
            state.activePath === 'inscripcion-de-ramos'
              ? () => setShowEnrollConfirm(true)
              : undefined
          }
        >
          {state.activePath === 'inscripcion-de-ramos' && (
            <CourseEnrollmentView
              courses={state.courses}
              onToggleEnroll={handleToggleEnroll}
              showConfirmModal={showEnrollConfirm}
              onCloseConfirmModal={() => setShowEnrollConfirm(false)}
              onFinalizeEnrollment={handleFinalizeEnrollment}
              confirmedFolio={state.confirmedFolio}
            />
          )}

          {state.activePath === 'simulador-de-horarios' && (
            <ScheduleSimulatorView
              drafts={state.scheduleDrafts}
              activeDraftId={state.activeDraftId}
              onSelectDraft={(draftId) =>
                setState((prev) => ({ ...prev, activeDraftId: draftId }))
              }
              onToggleCourseInDraft={handleToggleCourseInDraft}
              onCreateDraft={handleCreateDraft}
              onSaveDraft={handleSaveDraft}
            />
          )}

          {state.activePath === 'certificados-digitales' && (
            <DigitalCertificatesView
              certificates={state.certificates}
              onGenerateCertificate={handleGenerateCertificate}
              onNotify={notify}
            />
          )}

          {state.activePath === 'asistencia-diaria' && (
            <AttendanceControlView
              selectedSectionId={state.selectedSectionId}
              onSelectSection={(id) => setState((prev) => ({ ...prev, selectedSectionId: id }))}
              students={activeAttendance}
              onSetStudentStatus={handleSetAttendanceStatus}
              onMarkAllPresent={handleMarkAllPresent}
              onResetAttendance={handleResetAttendance}
              onNotify={notify}
            />
          )}

          {state.activePath === 'asistencia-offline' && (
            <OfflineAttendanceView
              selectedSectionId={state.selectedSectionId}
              onSelectSection={(id) => setState((prev) => ({ ...prev, selectedSectionId: id }))}
              records={state.offlineAttendance}
              savedOffline={state.offlineSavedLocal}
              syncedAt={state.offlineSyncedAt}
              onSetStatus={handleSetOfflineStatus}
              onMarkAllPresent={handleMarkAllOfflinePresent}
              onSaveLocal={handleSaveOfflineLocal}
              onSyncNow={handleSyncOfflineNow}
            />
          )}

          {state.activePath === 'actas-de-calificaciones' && (
            <GradeRecordsView
              selectedSectionId={state.selectedSectionId}
              onSelectSection={(id) => setState((prev) => ({ ...prev, selectedSectionId: id }))}
              students={activeGrades}
              onUpdateGrade={handleUpdateGrade}
              actaClosed={isActaClosed}
              onCloseActa={handleCloseActa}
              onReopenActa={handleReopenActa}
              onNotify={notify}
            />
          )}

          {state.activePath === 'alertas-tempranas' && (
            <EarlyAlertsView
              alerts={state.alerts}
              onReferToCara={handleReferToCara}
              onSendReminder={handleSendReminder}
              onNotify={notify}
            />
          )}

          {state.activePath === 'seguimiento-alertas' && (
            <AlertTrackingView
              cases={state.alertCases}
              onSaveCase={handleSaveAlertCase}
            />
          )}

          {state.activePath === 'rendimiento-cohortes' && (
            <CohortAnalyticsView mode="performance" onNotify={notify} />
          )}

          {state.activePath === 'retencion-y-matricula' && (
            <RetentionDashboardView onNotify={notify} />
          )}

          {(state.activePath === 'monitoreo-cloud' ||
            state.activePath === 'logs-auditoria-worm' ||
            state.activePath === 'seguridad-y-accesos' ||
            state.activePath === 'configuracion-ti') && (
            <CloudMonitoringView
              section={state.activePath}
              logs={state.wormLogs}
              onNotify={notify}
            />
          )}
        </DashboardShell>
      )}
      <Toast message={toastMsg} />
    </>
  );
}
