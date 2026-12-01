import React, { useMemo, useState } from 'react';
import type { EarlyAlertStudent } from '../../types';
import { downloadCsv } from '../../utils/exportCsv';
import { MaterialIcon } from '../MaterialIcon';

interface EarlyAlertsViewProps {
  alerts: EarlyAlertStudent[];
  onReferToCara: (
    studentId: string,
    appointment: { date: string; advisor: string; notes: string }
  ) => void;
  onSendReminder: (studentId: string) => void;
  onNotify: (msg: string) => void;
}

type QuickFilter = 'all' | 'absence' | 'gpa' | 'double' | 'pending';

const PAGE_SIZE = 8;

export const EarlyAlertsView: React.FC<EarlyAlertsViewProps> = ({
  alerts,
  onReferToCara,
  onSendReminder,
  onNotify,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [careerFilter, setCareerFilter] = useState<string>('all');
  const [urgencyFilter, setUrgencyFilter] = useState<string>('all');
  const [notifFilter, setNotifFilter] = useState<string>('all');
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [page, setPage] = useState(1);

  const [isScanning, setIsScanning] = useState(false);
  const [lastSync, setLastSync] = useState('Hoy, 06:00 hrs');

  // Modals / Popovers
  const [selectedDossier, setSelectedDossier] = useState<EarlyAlertStudent | null>(null);
  const [caraModalStudent, setCaraModalStudent] = useState<EarlyAlertStudent | null>(null);
  const [caraDate, setCaraDate] = useState('27 Mar 2026 · 15:30 hrs');
  const [caraAdvisor, setCaraAdvisor] = useState('Ps. Andrea Morales (CARA)');
  const [caraNotes, setCaraNotes] = useState(
    'Derivación preventiva por riesgo académico temprano. Evaluar apoyo tutorial en asignatura crítica.'
  );
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [protocolModalOpen, setProtocolModalOpen] = useState(false);
  const [absenceThreshold, setAbsenceThreshold] = useState('20');
  const [gpaThreshold, setGpaThreshold] = useState('4.0');

  const kpis = useMemo(() => {
    const total = alerts.length;
    const absence = alerts.filter((a) => a.absencePct !== null && a.absencePct > 20).length;
    const gpa = alerts.filter((a) => a.gpa !== null && a.gpa < 4.0).length;
    const doubleRisk = alerts.filter((a) => a.doubleRisk).length;
    const pending = alerts.filter(
      (a) => a.notificationState === 'unread' || a.notificationState === 'pending'
    ).length;
    return { total, absence, gpa, doubleRisk, pending };
  }, [alerts]);

  const filteredAlerts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return alerts.filter((a) => {
      const matchesSearch =
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.rut.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.courseCode.toLowerCase().includes(q);
      if (!matchesSearch) return false;

      if (careerFilter !== 'all' && a.career !== careerFilter) return false;
      if (urgencyFilter !== 'all' && a.urgency !== urgencyFilter) return false;
      if (notifFilter === 'scheduled' && a.notificationState !== 'scheduled') return false;
      if (notifFilter === 'unread' && a.notificationState !== 'unread') return false;
      if (notifFilter === 'sent' && a.notificationState !== 'opened' && a.notificationState !== 'sent')
        return false;

      if (quickFilter === 'absence') return a.absencePct !== null && a.absencePct > 20;
      if (quickFilter === 'gpa') return a.gpa !== null && a.gpa < 4.0;
      if (quickFilter === 'double') return a.doubleRisk;
      if (quickFilter === 'pending')
        return a.notificationState === 'unread' || a.notificationState === 'pending';

      return true;
    });
  }, [alerts, searchQuery, careerFilter, urgencyFilter, notifFilter, quickFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredAlerts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedAlerts = filteredAlerts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleRunPredictiveAnalysis = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      const now = new Date();
      setLastSync(
        `Hoy, ${now.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })} hrs`
      );
      onNotify(
        `Análisis predictivo completado: ${kpis.total} estudiantes monitoreados en cohorte 2026.`
      );
    }, 950);
  };

  const handleExportDirectorReport = () => {
    const headers = [
      '#',
      'Estudiante',
      'RUT',
      'Correo',
      'Carrera',
      'Inasistencia %',
      'Promedio',
      'Asignatura Crítica',
      'Urgencia',
      'Estado Notificación',
    ];
    const rows = filteredAlerts.map((a) => [
      String(a.index).padStart(2, '0'),
      a.name,
      a.rut,
      a.email,
      a.career,
      a.absencePct !== null ? `${a.absencePct}%` : '—',
      a.gpa !== null ? a.gpa.toFixed(1) : '—',
      `${a.courseCode} ${a.courseName}`,
      a.urgency,
      a.notificationLabel,
    ]);
    downloadCsv('Reporte_Alertas_Tempranas_Cohorte_2026.csv', headers, rows);
    onNotify('Reporte directivo de alertas tempranas exportado en Excel/CSV.');
  };

  const handleSubmitCara = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caraModalStudent) return;
    onReferToCara(caraModalStudent.id, {
      date: caraDate,
      advisor: caraAdvisor,
      notes: caraNotes,
    });
    setCaraModalStudent(null);
  };

  const renderNotificationChip = (a: EarlyAlertStudent) => {
    if (a.notificationState === 'opened') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary-container/40 text-on-secondary-container text-[11px] font-medium">
          <MaterialIcon name="mark_email_read" className="text-[15px] text-secondary" />
          <span>{a.notificationLabel}</span>
        </span>
      );
    }
    if (a.notificationState === 'scheduled') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-fixed text-primary text-[11px] font-medium">
          <MaterialIcon name="event" className="text-[15px]" />
          <span>{a.notificationLabel}</span>
        </span>
      );
    }
    if (a.notificationState === 'sent') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-secondary-container/40 text-on-secondary-container text-[11px] font-medium">
          <MaterialIcon name="outgoing_mail" className="text-[15px] text-secondary" />
          <span>{a.notificationLabel}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-tertiary-fixed/60 text-on-tertiary-fixed-variant text-[11px] font-medium">
        <MaterialIcon name="forward_to_inbox" className="text-[15px]" />
        <span>{a.notificationLabel}</span>
      </span>
    );
  };

  return (
    <div className="flex flex-col w-full">
      {/* Top Page Header & Operational Actions */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5 pb-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center shrink-0 shadow-xs">
            <MaterialIcon name="shield_with_heart" className="text-[24px]" filled />
          </div>
          <div className="flex flex-col">
            <h1 className="text-[22px] md:text-[26px] leading-tight font-bold text-slate-900 tracking-tight">
              Motor de Alertas Tempranas — Cohorte 1° Año (2026)
            </h1>
            <p className="text-[14px] text-slate-600 max-w-3xl mt-1">
              Monitoreo preventivo diario para mitigación de deserción académica y apoyo tutorial oportuno.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
          <span className="text-[12px] text-slate-500 whitespace-nowrap">
            Actualizado: <strong className="font-semibold text-slate-700 tabular-nums">{lastSync}</strong>
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportDirectorReport}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-[13px] font-medium shadow-xs transition-all cursor-pointer whitespace-nowrap"
            >
              <MaterialIcon name="table_view" className="text-[17px] text-secondary" />
              <span>Exportar Reporte (Excel)</span>
            </button>
            <button
              type="button"
              disabled={isScanning}
              onClick={handleRunPredictiveAnalysis}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white hover:bg-primary-container text-[13px] font-semibold shadow-xs transition-all cursor-pointer whitespace-nowrap disabled:opacity-75"
            >
              <MaterialIcon
                name="sync"
                className={`text-[17px] ${isScanning ? 'animate-spin' : ''}`}
              />
              <span>
                {isScanning ? 'Analizando cohorte...' : 'Actualizar Análisis'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 3 KPI Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[12px] text-slate-500 uppercase tracking-wider block font-semibold">
                Total Alumnos en Riesgo (1° Año)
              </span>
              <div className="flex items-baseline gap-3 mt-2">
                <span className="text-[36px] leading-none font-bold text-slate-900 tabular-nums">
                  {kpis.total}
                </span>
                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg bg-error-container text-on-error-container text-[11px] font-semibold">
                  <MaterialIcon name="arrow_upward" className="text-[13px]" /> +4 esta semana
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-error-container/60 text-error flex items-center justify-center shrink-0">
              <MaterialIcon name="crisis_alert" className="text-[22px]" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[12px] text-slate-500">
              {((kpis.total / 428) * 100).toFixed(1)}% de la cohorte (428 matriculados)
            </span>
            <MaterialIcon name="info" className="text-slate-400 text-[16px]" />
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[12px] text-slate-500 uppercase tracking-wider block font-semibold">
                Alertas por Inasistencia (&gt;20%)
              </span>
              <div className="flex items-baseline gap-3 mt-2">
                <span className="text-[36px] leading-none font-bold text-slate-900 tabular-nums">
                  {kpis.absence}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-error-container text-on-error-container text-[11px] font-semibold tabular-nums">
                  {((kpis.absence / kpis.total) * 100).toFixed(1)}% de los casos
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-primary flex items-center justify-center shrink-0">
              <MaterialIcon name="person_off" className="text-[22px]" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
            <span className="text-[12px] text-slate-500">
              Inasistencia acumulada en ramos iniciales
            </span>
            <span className="text-[11px] font-semibold text-slate-700 shrink-0">
              Cálculo / Álgebra
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between overflow-hidden">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[12px] text-slate-500 uppercase tracking-wider block font-semibold">
                Alertas por Promedio (&lt;4.0)
              </span>
              <div className="flex items-baseline gap-3 mt-2">
                <span className="text-[36px] leading-none font-bold text-slate-900 tabular-nums">
                  {kpis.gpa}
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-lg bg-tertiary-fixed text-on-tertiary-fixed-variant text-[11px] font-semibold tabular-nums">
                  {((kpis.gpa / kpis.total) * 100).toFixed(1)}% de los casos
                </span>
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-tertiary-fixed/60 text-on-tertiary-fixed-variant flex items-center justify-center shrink-0">
              <MaterialIcon name="trending_down" className="text-[22px]" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[12px] text-slate-500">
              {kpis.doubleRisk} alumnos comparten{' '}
              <strong className="text-slate-700 font-semibold">doble factor de riesgo</strong>
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-on-tertiary-container" />
          </div>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs mb-6 flex flex-col gap-4">
        <div className="flex flex-col xl:flex-row items-stretch xl:items-center gap-3">
          <div className="relative w-full xl:flex-1 flex items-center">
            <MaterialIcon
              name="search"
              className="absolute left-3.5 text-slate-400 text-[18px] pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Buscar estudiante por nombre, RUT o correo institucional..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 text-[14px] focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-surface-container-low text-on-surface text-[12px] font-medium">
              <MaterialIcon name="school" className="text-[16px] text-primary" />
              <select
                aria-label="Filtrar por carrera"
                value={careerFilter}
                onChange={(e) => {
                  setCareerFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent font-semibold text-on-surface focus:outline-none cursor-pointer"
              >
                <option value="all">Carrera: Todas las Ingenierías</option>
                <option value="Ing. Civil Informática">Ing. Civil Informática</option>
                <option value="Ing. Civil Industrial">Ing. Civil Industrial</option>
                <option value="Ing. Civil en Obras">Ing. Civil en Obras</option>
                <option value="Ing. Comercial">Ing. Comercial</option>
              </select>
            </label>

            <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-surface-container-low text-on-surface text-[12px] font-medium">
              <MaterialIcon name="priority_high" className="text-[16px] text-error" />
              <select
                aria-label="Filtrar por nivel de urgencia"
                value={urgencyFilter}
                onChange={(e) => {
                  setUrgencyFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent font-semibold text-on-surface focus:outline-none cursor-pointer"
              >
                <option value="all">Nivel de Urgencia: Todos</option>
                <option value="Alta">Urgencia: Alta</option>
                <option value="Media">Urgencia: Media</option>
              </select>
            </label>

            <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-surface-container-low text-on-surface text-[12px] font-medium">
              <MaterialIcon name="mail" className="text-[16px] text-secondary" />
              <select
                aria-label="Filtrar por estado de notificación"
                value={notifFilter}
                onChange={(e) => {
                  setNotifFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent font-semibold text-on-surface focus:outline-none cursor-pointer"
              >
                <option value="all">Estado Notificación: Todos</option>
                <option value="scheduled">Citación Tutoría Agendada</option>
                <option value="sent">Correo / Push Confirmado</option>
                <option value="unread">Sin Lectura / Pendiente</option>
              </select>
            </label>
          </div>
        </div>

        {/* Quick Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-[11px] text-on-surface-variant uppercase tracking-wider mr-1 font-semibold">
            Filtros Rápidos:
          </span>

          <button
            type="button"
            onClick={() => {
              setQuickFilter('all');
              setPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
              quickFilter === 'all'
                ? 'bg-primary text-on-primary shadow-xs'
                : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
            }`}
          >
            <span>Todas las alertas</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${
                quickFilter === 'all'
                  ? 'bg-on-primary/20 text-on-primary'
                  : 'bg-surface-container-high text-primary'
              }`}
            >
              {kpis.total}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setQuickFilter('absence');
              setPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              quickFilter === 'absence'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-error" />
            <span>Inasistencia crítica (&gt;20%)</span>
            <span className="opacity-75 tabular-nums">({kpis.absence})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setQuickFilter('gpa');
              setPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              quickFilter === 'gpa'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-on-tertiary-container" />
            <span>Promedio insuficiente (&lt;4.0)</span>
            <span className="opacity-75 tabular-nums">({kpis.gpa})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setQuickFilter('double');
              setPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              quickFilter === 'double'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
            }`}
          >
            <MaterialIcon name="warning" className="text-[14px] text-error" />
            <span className={quickFilter === 'double' ? '' : 'text-error font-semibold'}>
              Doble Factor de Riesgo
            </span>
            <span className="px-1.5 py-0.5 rounded-full bg-error-container text-on-error-container font-bold text-[10px] tabular-nums">
              {kpis.doubleRisk}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setQuickFilter('pending');
              setPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer ${
              quickFilter === 'pending'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
            }`}
          >
            <MaterialIcon name="pending_actions" className="text-[14px] text-secondary" />
            <span>Pendiente de Intervención</span>
            <span className="opacity-75 tabular-nums">({kpis.pending})</span>
          </button>
        </div>
      </div>

      {/* Main Alerts Data Table Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="text-[16px] font-semibold text-slate-900">
              Matriz Diaria de Riesgo Académico
            </span>
          </div>
          <div className="flex items-center gap-3 text-slate-500 text-[11px] font-medium">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-error" /> Urgencia Alta
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-on-tertiary-container" /> Urgencia Media
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-on-surface-variant text-[11px] uppercase tracking-wider font-semibold">
                <th className="py-3 px-4 text-center w-12">#</th>
                <th className="py-3 px-5">Estudiante (1° Año)</th>
                <th className="py-3 px-4">Carrera</th>
                <th className="py-3 px-4">Motivo de Alerta</th>
                <th className="py-3 px-4">Asignatura Crítica</th>
                <th className="py-3 px-4">Fecha Detección</th>
                <th className="py-3 px-4">Notificación</th>
                <th className="py-3 px-5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container text-[14px] text-on-surface">
              {paginatedAlerts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-on-surface-variant text-[13px]">
                    No se encontraron estudiantes en alerta con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                paginatedAlerts.map((a) => (
                  <tr key={a.id} className="hover:bg-surface-container-low/50 transition-colors">
                    <td className="py-4 px-4 text-center text-[11px] font-semibold text-on-surface-variant tabular-nums">
                      {String(a.index).padStart(2, '0')}
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full text-[14px] font-semibold flex items-center justify-center shrink-0 ${
                            a.doubleRisk
                              ? 'bg-error-container text-on-error-container'
                              : a.gpa !== null && a.absencePct === null
                                ? 'bg-tertiary-fixed text-tertiary'
                                : 'bg-primary-fixed text-primary'
                          }`}
                        >
                          {a.initials}
                        </div>
                        <div className="flex flex-col min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[14px] font-semibold text-on-surface truncate">
                              {a.name}
                            </span>
                            {a.doubleRisk && (
                              <MaterialIcon
                                name="flag"
                                className="text-[16px] text-error shrink-0"
                              />
                            )}
                          </div>
                          <span className="text-[12px] text-on-surface-variant tabular-nums">
                            {a.rut}
                          </span>
                          <span className="text-[11px] text-primary/80 truncate">{a.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="text-[12px] text-on-surface font-medium block">
                        {a.career}
                      </span>
                      <span className="text-[11px] text-on-surface-variant">{a.plan}</span>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="flex flex-col gap-1.5 items-start">
                        {a.absencePct !== null && (
                          <span className="px-2.5 py-1 rounded-md bg-error-container text-on-error-container text-[11px] font-semibold inline-flex items-center gap-1 tabular-nums">
                            <MaterialIcon name="person_off" className="text-[13px]" /> Inasistencia{' '}
                            {a.absencePct}%
                          </span>
                        )}
                        {a.gpa !== null && (
                          <span className="px-2.5 py-1 rounded-md bg-tertiary-fixed text-on-tertiary-fixed-variant text-[11px] font-semibold inline-flex items-center gap-1 tabular-nums">
                            <MaterialIcon name="assignment_late" className="text-[13px]" /> Promedio{' '}
                            {a.gpa.toFixed(1)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex flex-col">
                        <span className="text-[12px] font-semibold text-primary">
                          {a.courseCode}
                        </span>
                        <span className="text-[12px] text-on-surface-variant truncate">
                          {a.courseName}
                        </span>
                        <span className="text-[11px] text-on-surface-variant">{a.courseMeta}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="flex flex-col tabular-nums">
                        <span className="text-[12px] text-on-surface font-medium">
                          {a.detectedDate}
                        </span>
                        <span className="text-[11px] text-on-surface-variant">
                          {a.detectedTime}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4">{renderNotificationChip(a)}</td>
                    <td className="py-4 px-5 text-right whitespace-nowrap relative">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedDossier(a)}
                          className="px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-primary text-[11px] font-semibold transition-colors cursor-pointer"
                        >
                          Ficha
                        </button>
                        {a.notificationState === 'scheduled' ? (
                          <button
                            type="button"
                            onClick={() => setCaraModalStudent(a)}
                            className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/50 text-on-surface hover:bg-surface-container-high text-[11px] font-medium transition-colors cursor-pointer"
                          >
                            Ver Cita
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setCaraModalStudent(a)}
                            className="px-3 py-1.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container text-[11px] font-medium transition-colors cursor-pointer"
                          >
                            Derivar CARA
                          </button>
                        )}
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => setOpenMenuId((prev) => (prev === a.id ? null : a.id))}
                            className="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container-high transition-colors cursor-pointer"
                          >
                            <MaterialIcon name="more_vert" className="text-[18px]" />
                          </button>
                          {openMenuId === a.id && (
                            <div className="absolute right-0 top-full mt-1 w-52 bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/60 py-1 z-30 text-left">
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  onSendReminder(a.id);
                                }}
                                className="w-full px-3.5 py-2 text-[12px] text-on-surface hover:bg-surface-container-low flex items-center gap-2 cursor-pointer"
                              >
                                <MaterialIcon name="send" className="text-[16px] text-primary" />
                                <span>Reenviar Push + Correo</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setSelectedDossier(a);
                                }}
                                className="w-full px-3.5 py-2 text-[12px] text-on-surface hover:bg-surface-container-low flex items-center gap-2 cursor-pointer"
                              >
                                <MaterialIcon name="person_search" className="text-[16px] text-secondary" />
                                <span>Ver Historial Completo</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 bg-surface-container-low/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-[12px] text-on-surface-variant tabular-nums">
            Mostrando <strong className="text-on-surface font-semibold">{paginatedAlerts.length}</strong>{' '}
            de <strong className="text-on-surface font-semibold">{filteredAlerts.length}</strong>{' '}
            estudiantes en alerta de primer año
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg bg-surface-container text-on-surface disabled:text-on-surface-variant/50 text-[11px] font-medium flex items-center gap-1 cursor-pointer disabled:cursor-not-allowed"
            >
              <MaterialIcon name="chevron_left" className="text-[16px]" />
              <span>Anterior</span>
            </button>
            <div className="flex items-center gap-1 mx-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-lg text-[11px] font-semibold flex items-center justify-center transition-colors cursor-pointer ${
                    p === currentPage
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container-low text-on-surface hover:bg-surface-container'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Siguiente</span>
              <MaterialIcon name="chevron_right" className="text-[16px]" />
            </button>
          </div>
        </div>
      </div>

      {/* Institutional Protocol Info Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-slate-100 text-primary flex items-center justify-center shrink-0">
            <MaterialIcon name="gavel" className="text-[22px]" />
          </div>
          <div className="flex flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[16px] font-semibold text-slate-900">
                Protocolo Institucional de Retención y Alerta Temprana
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold">
                Ley N° 21.091
              </span>
            </div>
            <p className="text-[13px] text-slate-600 mt-1 max-w-4xl leading-relaxed">
              Los estudiantes detectados con más de 2 alertas consecutivas son derivados automáticamente a la{' '}
              <strong className="text-slate-900 font-semibold">
                Unidad de Acompañamiento Estudiantil (UAE)
              </strong>{' '}
              y al Centro de Rendimiento Académico (CARA). La intervención temprana en las primeras 4 semanas reduce el riesgo de deserción en un 38%.
            </p>
          </div>
        </div>

        <div className="flex items-center shrink-0 w-full md:w-auto justify-end">
          <button
            type="button"
            onClick={() => setProtocolModalOpen(true)}
            className="w-full md:w-auto px-4 py-2.5 rounded-xl bg-primary text-white hover:bg-primary-container text-[13px] font-semibold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <MaterialIcon name="verified_user" className="text-[17px]" />
            <span>Gestionar Protocolo</span>
          </button>
        </div>
      </div>

      {/* Student Dossier Modal */}
      {selectedDossier && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-2xl shadow-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-primary text-on-primary font-bold flex items-center justify-center">
                  {selectedDossier.initials}
                </div>
                <div>
                  <h3 className="text-[18px] font-semibold text-primary">{selectedDossier.name}</h3>
                  <p className="text-[12px] text-on-surface-variant font-mono">
                    {selectedDossier.rut} · {selectedDossier.career}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDossier(null)}
                className="w-8 h-8 rounded-lg hover:bg-surface-container flex items-center justify-center cursor-pointer"
              >
                <MaterialIcon name="close" className="text-[20px]" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-[13px]">
              <div className="p-3 rounded-xl bg-surface-container-low">
                <span className="text-[11px] text-on-surface-variant block">Asignatura Crítica</span>
                <span className="font-semibold text-primary">
                  {selectedDossier.courseCode} · {selectedDossier.courseName}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-surface-container-low">
                <span className="text-[11px] text-on-surface-variant block">Indicadores</span>
                <span className="font-semibold text-error tabular-nums">
                  {selectedDossier.absencePct !== null
                    ? `Inasist. ${selectedDossier.absencePct}% `
                    : ''}
                  {selectedDossier.gpa !== null ? `Prom. ${selectedDossier.gpa.toFixed(1)}` : ''}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-surface-container-low text-[12px] space-y-1.5">
              <div className="font-semibold text-on-surface">Estado de Notificación & Cita</div>
              <p className="text-on-surface-variant">{selectedDossier.notificationLabel}</p>
              {selectedDossier.caraAppointment && (
                <div className="pt-2 border-t border-outline-variant/40 text-primary">
                  <strong>Tutoría CARA:</strong> {selectedDossier.caraAppointment.date} con{' '}
                  {selectedDossier.caraAppointment.advisor}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedDossier(null)}
                className="px-4 py-2 rounded-xl bg-surface-container-low text-on-surface text-[13px] font-medium cursor-pointer"
              >
                Cerrar
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = selectedDossier;
                  setSelectedDossier(null);
                  setCaraModalStudent(target);
                }}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary text-[13px] font-semibold cursor-pointer"
              >
                {selectedDossier.caraAppointment ? 'Editar Cita CARA' : 'Derivar a CARA'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CARA Referral / Appointment Modal */}
      {caraModalStudent && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-semibold text-primary">
                Derivación y Tutoría CARA / UAE
              </h3>
              <button
                type="button"
                onClick={() => setCaraModalStudent(null)}
                className="w-8 h-8 rounded-lg hover:bg-surface-container flex items-center justify-center cursor-pointer"
              >
                <MaterialIcon name="close" className="text-[20px]" />
              </button>
            </div>
            <p className="text-[13px] text-on-surface-variant">
              Estudiante: <strong className="text-on-surface">{caraModalStudent.name}</strong> (
              {caraModalStudent.courseCode})
            </p>
            <form onSubmit={handleSubmitCara} className="space-y-3">
              <div>
                <label className="text-[12px] font-medium text-on-surface block mb-1">
                  Fecha y bloque de citación
                </label>
                <input
                  type="text"
                  required
                  value={caraDate}
                  onChange={(e) => setCaraDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-surface-container-low text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/25"
                />
              </div>
              <div>
                <label className="text-[12px] font-medium text-on-surface block mb-1">
                  Profesional asignado
                </label>
                <select
                  value={caraAdvisor}
                  onChange={(e) => setCaraAdvisor(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-surface-container-low text-[13px] focus:outline-none"
                >
                  <option>Ps. Andrea Morales (CARA)</option>
                  <option>Prof. Tutor Carlos Méndez (CARA)</option>
                  <option>Trabajadora Social Elena Díaz (UAE)</option>
                </select>
              </div>
              <div>
                <label className="text-[12px] font-medium text-on-surface block mb-1">
                  Observaciones de derivación
                </label>
                <textarea
                  rows={3}
                  value={caraNotes}
                  onChange={(e) => setCaraNotes(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-surface-container-low text-[13px] focus:outline-none focus:ring-2 focus:ring-primary/25"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setCaraModalStudent(null)}
                  className="px-4 py-2 rounded-xl bg-surface-container-low text-on-surface text-[13px] font-medium cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-primary text-on-primary text-[13px] font-semibold cursor-pointer"
                >
                  Confirmar Citación
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Protocol Configuration Modal */}
      {protocolModalOpen && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[18px] font-semibold text-primary">
                Parámetros Protocolo Ley N° 21.091
              </h3>
              <button
                type="button"
                onClick={() => setProtocolModalOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-surface-container flex items-center justify-center cursor-pointer"
              >
                <MaterialIcon name="close" className="text-[20px]" />
              </button>
            </div>
            <div className="space-y-3 text-[13px]">
              <div>
                <label className="font-medium text-on-surface block mb-1">
                  Umbral de inasistencia crítica (%)
                </label>
                <input
                  type="number"
                  value={absenceThreshold}
                  onChange={(e) => setAbsenceThreshold(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-surface-container-low tabular-nums"
                />
              </div>
              <div>
                <label className="font-medium text-on-surface block mb-1">
                  Umbral de promedio en riesgo (1.0 - 7.0)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={gpaThreshold}
                  onChange={(e) => setGpaThreshold(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-surface-container-low tabular-nums"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setProtocolModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-surface-container-low text-on-surface text-[13px] font-medium cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setProtocolModalOpen(false);
                  onNotify(
                    `Protocolo actualizado: Inasistencia >${absenceThreshold}% y Promedio <${gpaThreshold}.`
                  );
                }}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary text-[13px] font-semibold cursor-pointer"
              >
                Guardar Parámetros
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
