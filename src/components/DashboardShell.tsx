import React, { useState } from 'react';
import { STUDENT_AVATAR_URL } from '../data/sigaData';
import type { AppNotification, NavPath, UserRole } from '../types';
import { MaterialIcon } from './MaterialIcon';

interface DashboardShellProps {
  role: UserRole;
  activePath: NavPath;
  onSelectPath: (path: NavPath) => void;
  onSwitchRole: (role: UserRole) => void;
  onLogout: () => void;
  notifications: AppNotification[];
  onMarkAllNotificationsRead: () => void;
  onConfirmEnrollment?: () => void;
  children: React.ReactNode;
}

const ROLE_PROFILE: Record<
  UserRole,
  {
    vistaLabel: string;
    portalTitle: string;
    userName: string;
    userSubtitle: string;
    initials: string;
    navItems: { path: NavPath; label: string; icon: string }[];
  }
> = {
  student: {
    vistaLabel: 'Estudiante',
    portalTitle: 'Portal Estudiante',
    userName: 'Camila Mendoza',
    userSubtitle: 'Ing. Civil Informática',
    initials: 'CM',
    navItems: [
      { path: 'inscripcion-de-ramos', label: 'Inscripción de Ramos', icon: 'menu_book' },
      { path: 'simulador-de-horarios', label: 'Simulador de Horarios', icon: 'calendar_month' },
      { path: 'certificados-digitales', label: 'Certificados Digitales', icon: 'workspace_premium' },
    ],
  },
  faculty: {
    vistaLabel: 'Docente',
    portalTitle: 'Portal Docente',
    userName: 'Prof. Rodrigo Morales',
    userSubtitle: 'Ciencias de la Computación',
    initials: 'RM',
    navItems: [
      { path: 'asistencia-diaria', label: 'Asistencia Diaria', icon: 'fact_check' },
      { path: 'asistencia-offline', label: 'Asistencia Offline', icon: 'cloud_off' },
      { path: 'actas-de-calificaciones', label: 'Actas de Calificaciones', icon: 'assignment_turned_in' },
    ],
  },
  director: {
    vistaLabel: 'Director de Carrera',
    portalTitle: 'Portal Director',
    userName: 'Dra. Claudia Fuentes',
    userSubtitle: 'Escuela de Ingeniería',
    initials: 'CF',
    navItems: [
      { path: 'alertas-tempranas', label: 'Alertas Tempranas', icon: 'warning' },
      { path: 'seguimiento-alertas', label: 'Seguimiento de Alertas', icon: 'diversity_3' },
      { path: 'rendimiento-cohortes', label: 'Rendimiento Cohortes', icon: 'stacked_bar_chart' },
      { path: 'retencion-y-matricula', label: 'Reportes de Retención', icon: 'assessment' },
    ],
  },
  admin: {
    vistaLabel: 'Admin TI',
    portalTitle: 'Consola TI',
    userName: 'Admin. TI',
    userSubtitle: 'Infraestructura · UPS-PROD-01',
    initials: 'TI',
    navItems: [
      { path: 'monitoreo-cloud', label: 'Monitoreo Cloud', icon: 'cloud_queue' },
      { path: 'logs-auditoria-worm', label: 'Logs Auditoría WORM', icon: 'history_edu' },
      { path: 'seguridad-y-accesos', label: 'Seguridad y Accesos', icon: 'shield_lock' },
      { path: 'configuracion-ti', label: 'Configuración TI', icon: 'settings' },
    ],
  },
};

const PATH_TITLES: Record<NavPath, string> = {
  'inscripcion-de-ramos': 'Inscripción de Asignaturas — 2026-2',
  'simulador-de-horarios': 'Simulador de Horarios',
  'certificados-digitales': 'Certificados Digitales',
  'asistencia-diaria': 'Control de Asistencia Docente',
  'asistencia-offline': 'Registro de Asistencia Offline',
  'actas-de-calificaciones': 'Actas de Calificaciones',
  'alertas-tempranas': 'Alertas Tempranas',
  'seguimiento-alertas': 'Seguimiento de Alertas Tempranas',
  'rendimiento-cohortes': 'Rendimiento Cohortes',
  'retencion-y-matricula': 'Dashboard de Retención y Reprobación',
  'monitoreo-cloud': 'Consola de Monitoreo Cloud y WORM',
  'logs-auditoria-worm': 'Logs de Auditoría WORM',
  'seguridad-y-accesos': 'Seguridad y Accesos',
  'configuracion-ti': 'Configuración TI',
};

export const DashboardShell: React.FC<DashboardShellProps> = ({
  role,
  activePath,
  onSelectPath,
  onSwitchRole,
  onLogout,
  notifications,
  onMarkAllNotificationsRead,
  onConfirmEnrollment,
  children,
}) => {
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const profile = ROLE_PROFILE[role];
  const roleNotifs = notifications.filter((n) => n.role === role);
  const unreadCount = roleNotifs.filter((n) => n.unread).length;

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-col">
        {/* Brand */}
        <div className="px-6 pt-6 pb-4 flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-[15px] shrink-0">
              U
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[16px] font-bold text-primary tracking-tight leading-tight">
                SIGA 360
              </span>
              <span className="text-[11px] text-slate-500 font-medium leading-tight truncate">
                Universidad Politécnica del Sur
              </span>
            </div>
          </div>
        </div>

        {/* Role Switcher */}
        <div className="px-4 py-2 relative">
          <button
            type="button"
            onClick={() => setRoleMenuOpen((prev) => !prev)}
            className="w-full bg-slate-50 hover:bg-slate-100 rounded-xl px-3.5 py-2.5 flex items-center justify-between text-slate-900 border border-slate-200/80 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <MaterialIcon name="badge" className="text-primary text-[18px] shrink-0" />
              <div className="flex flex-col text-left min-w-0">
                <span className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                  Perfil activo
                </span>
                <span className="text-[12px] font-semibold text-primary truncate">
                  {profile.vistaLabel}
                </span>
              </div>
            </div>
            <MaterialIcon name="unfold_more" className="text-slate-400 text-[16px] shrink-0" />
          </button>

          {roleMenuOpen && (
            <div className="absolute left-4 right-4 top-full mt-1.5 bg-white rounded-xl shadow-lg border border-slate-200 py-1.5 z-50">
              {(['student', 'faculty', 'director', 'admin'] as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setRoleMenuOpen(false);
                    setMobileMenuOpen(false);
                    onSwitchRole(r);
                  }}
                  className={`w-full px-3.5 py-2 text-left text-[13px] flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer ${
                    role === r ? 'text-primary font-semibold bg-slate-50' : 'text-slate-700'
                  }`}
                >
                  <span>{ROLE_PROFILE[r].vistaLabel}</span>
                  {role === r && <MaterialIcon name="check" className="text-[16px] text-secondary" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Nav Links */}
        <nav className="flex flex-col gap-1 px-4 mt-3" aria-label="Navegación principal">
          {profile.navItems.map((item) => {
            const isActive = activePath === item.path;
            return (
              <button
                key={item.path}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  onSelectPath(item.path);
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] transition-all text-left cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-primary text-white font-semibold shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium'
                }`}
              >
                <MaterialIcon name={item.icon} className="text-[18px] shrink-0" filled={isActive} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Card & Logout */}
      <div className="p-4 m-4 bg-slate-50 border border-slate-200/70 rounded-xl space-y-3">
        <div className="flex items-center gap-3">
          {role === 'student' ? (
            <img
              src={STUDENT_AVATAR_URL}
              alt={profile.userName}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover shrink-0 border border-slate-200"
            />
          ) : (
            <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center shrink-0 text-white text-[13px] font-semibold">
              {profile.initials}
            </div>
          )}
          <div className="flex flex-col min-w-0">
            <span className="text-[13px] font-semibold text-slate-900 truncate">
              {profile.userName}
            </span>
            <span className="text-[11px] text-slate-500 truncate">
              {profile.userSubtitle}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-white border border-slate-200/80 text-slate-600 hover:bg-error-container hover:text-on-error-container text-[12px] font-medium transition-colors cursor-pointer"
        >
          <MaterialIcon name="logout" className="text-[15px] text-error" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 h-full w-64 bg-white border-r border-slate-200/80 z-40 flex-col">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full z-10 flex flex-col shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Layout */}
      <div className="lg:pl-64">
        {/* Clean Responsive Fixed Top Header */}
        <header className="fixed top-0 left-0 lg:left-64 right-0 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 z-30 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menú"
              className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-slate-700 hover:bg-slate-100 shrink-0 cursor-pointer"
            >
              <MaterialIcon name="menu" className="text-[20px]" />
            </button>

            <div className="flex items-center gap-1.5 text-[13px] text-slate-500 min-w-0">
              <span className="font-medium hidden md:inline whitespace-nowrap">
                {profile.portalTitle}
              </span>
              <MaterialIcon name="chevron_right" className="text-[14px] hidden md:inline shrink-0" />
              <span className="text-slate-900 font-semibold truncate">
                {PATH_TITLES[activePath]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="hidden xl:inline text-[12px] font-medium text-slate-500 whitespace-nowrap mr-1">
              Período 2026-I
            </span>

            {activePath === 'inscripcion-de-ramos' && onConfirmEnrollment && (
              <button
                type="button"
                onClick={onConfirmEnrollment}
                className="px-3 sm:px-3.5 py-2 rounded-xl bg-primary text-white hover:bg-primary-container text-[12px] sm:text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Confirmar Inscripción
              </button>
            )}

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notificaciones"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors relative cursor-pointer"
              >
                <MaterialIcon name="notifications" className="text-[19px]" />
                {unreadCount > 0 && (
                  <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-error" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 max-w-[90vw] bg-white rounded-xl shadow-xl border border-slate-200 p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[14px] font-semibold text-slate-900">
                      Notificaciones ({unreadCount})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        onMarkAllNotificationsRead();
                        setNotifOpen(false);
                      }}
                      className="text-[11px] font-medium text-primary hover:underline cursor-pointer"
                    >
                      Marcar leídas
                    </button>
                  </div>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {roleNotifs.map((n) => (
                      <div
                        key={n.id}
                        className={`p-2.5 rounded-lg text-[12px] ${
                          n.unread ? 'bg-slate-50 border border-slate-200/60' : 'bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900">{n.title}</span>
                          {n.unread && <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />}
                        </div>
                        <p className="text-slate-600 mt-0.5 leading-snug">{n.detail}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {role === 'student' ? (
              <img
                src={STUDENT_AVATAR_URL}
                alt="Camila Mendoza"
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-200"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-[12px] font-semibold shrink-0">
                {profile.initials}
              </div>
            )}
          </div>
        </header>

        {/* Main Viewport */}
        <main className="relative pt-16 min-h-screen bg-slate-50 w-full px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1440px] mx-auto w-full py-6 sm:py-8">{children}</div>
        </main>
      </div>
    </div>
  );
};
