import React, { useMemo, useState } from 'react';
import type { AlertCaseRecord, AlertCaseStatus } from '../../types';
import { MaterialIcon } from '../MaterialIcon';

interface AlertTrackingViewProps {
  cases: AlertCaseRecord[];
  onSaveCase: (
    caseId: string,
    status: AlertCaseStatus,
    observations: string,
    referredToTutoring?: boolean
  ) => void;
}

const STATUS_BADGE: Record<AlertCaseStatus, string> = {
  Pendiente: 'bg-error-container text-on-error-container',
  Contactado: 'bg-primary-fixed text-on-primary-fixed-variant',
  'En Tutoría': 'bg-amber-100 text-amber-800',
  Resuelto: 'bg-secondary-container/60 text-on-secondary-container',
};

export const AlertTrackingView: React.FC<AlertTrackingViewProps> = ({
  cases,
  onSaveCase,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todos' | AlertCaseStatus>('Todos');
  const [selectedId, setSelectedId] = useState<string>(cases[0]?.id ?? '');

  const filteredCases = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cases.filter((c) => {
      const matchesStatus = statusFilter === 'Todos' || c.status === statusFilter;
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.rut.toLowerCase().includes(q) ||
        c.careerLabel.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [cases, search, statusFilter]);

  const activeCase =
    cases.find((c) => c.id === selectedId) ?? filteredCases[0] ?? cases[0];

  const [draftStatus, setDraftStatus] = useState<AlertCaseStatus>(
    activeCase?.status ?? 'Pendiente'
  );
  const [draftNotes, setDraftNotes] = useState<string>(
    activeCase?.observations ?? ''
  );

  const handleSelectCase = (c: AlertCaseRecord) => {
    setSelectedId(c.id);
    setDraftStatus(c.status);
    setDraftNotes(c.observations);
  };

  const activeRiskCount = cases.filter((c) => c.status !== 'Resuelto').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-bold text-slate-900 tracking-tight">
            Seguimiento de Alertas Tempranas
          </h1>
          <p className="text-[14px] text-slate-600 mt-0.5">
            Estudiantes de primer año en riesgo de deserción · Cohorte 2026-I
          </p>
        </div>

        <div className="px-3.5 py-2 rounded-xl bg-white border border-slate-200/80 shadow-xs flex items-center gap-2 self-start sm:self-center">
          <span className="w-2 h-2 rounded-full bg-error" />
          <span className="text-[12px] font-semibold text-slate-800 tabular-nums">
            {activeRiskCount} Estudiantes en Seguimiento Activo
          </span>
        </div>
      </div>

      {/* Two-Column Workspace */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Left Column: Search, Filters & Student List */}
        <section className="w-full lg:w-[40%] flex flex-col gap-4">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex flex-col gap-3">
            <div className="relative flex items-center">
              <MaterialIcon
                name="search"
                className="text-[18px] text-slate-400 absolute left-3.5 pointer-events-none"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nombre, RUT o carrera..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[13px] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(['Todos', 'Pendiente', 'Contactado', 'En Tutoría', 'Resuelto'] as const).map(
                (st) => {
                  const active = statusFilter === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-primary text-white font-semibold'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {st}
                    </button>
                  );
                }
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {filteredCases.length === 0 ? (
              <div className="bg-white border border-slate-200/80 rounded-2xl p-6 text-center text-[13px] text-slate-500">
                No existen casos que coincidan con el filtro aplicado.
              </div>
            ) : (
              filteredCases.map((c) => {
                const isSelected = activeCase?.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectCase(c)}
                    className={`text-left w-full rounded-2xl p-4 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-primary-fixed/15 border-2 border-primary shadow-xs'
                        : 'bg-white border border-slate-200/80 hover:bg-slate-50 shadow-xs'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div>
                        <h3
                          className={`text-[15px] font-semibold ${
                            isSelected ? 'text-primary' : 'text-slate-900'
                          }`}
                        >
                          {c.name}
                        </h3>
                        <p className="text-[12px] text-slate-500 tabular-nums mt-0.5">
                          RUT: {c.rut} · Ing. Civil Informática
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold shrink-0 ${STATUS_BADGE[c.status]}`}
                      >
                        {c.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {c.reasons.includes('absence') && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-medium bg-error-container text-on-error-container">
                          <MaterialIcon name="event_busy" className="text-[13px]" />
                          Inasistencia mayor a 20%
                        </span>
                      )}
                      {c.reasons.includes('gpa') && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-medium bg-amber-100 text-amber-800">
                          <MaterialIcon name="trending_down" className="text-[13px]" />
                          Promedio menor a 4.0
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Right Column: Detailed Case Profile */}
        {activeCase && (
          <section className="w-full lg:w-[60%] bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200/80">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-primary text-white font-bold text-[18px] flex items-center justify-center shrink-0">
                  {activeCase.initials}
                </div>
                <div>
                  <h2 className="text-[20px] font-semibold text-slate-900">
                    {activeCase.name}
                  </h2>
                  <p className="text-[13px] text-slate-500 tabular-nums">
                    RUT: {activeCase.rut} · {activeCase.email}
                  </p>
                  <p className="text-[12px] font-semibold text-primary mt-1">
                    {activeCase.careerLabel}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`mailto:${activeCase.email}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-[12px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <MaterialIcon name="mail" className="text-[16px] text-primary" />
                  <span>Correo Institucional</span>
                </a>
                <a
                  href={`tel:${activeCase.phone}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-200 text-[12px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <MaterialIcon name="call" className="text-[16px] text-primary" />
                  <span>Teléfono</span>
                </a>
              </div>
            </div>

            {/* Academic & Attendance Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[14px] font-semibold text-slate-900">
                    Historial de Asistencia
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg text-[12px] font-semibold bg-error-container text-on-error-container tabular-nums">
                    {activeCase.attendanceGlobalPct}% Global
                  </span>
                </div>
                <p className="text-[12px] text-slate-500 mb-3">
                  Inasistencias recientes registradas:
                </p>
                <ul className="flex flex-col gap-2 text-[12px]">
                  {activeCase.attendanceBreakdown.map((item) => (
                    <li
                      key={item.course}
                      className="flex items-center justify-between py-2 px-3 rounded-lg bg-white border border-slate-200/70"
                    >
                      <span className="text-slate-800 font-medium">{item.course}</span>
                      <span
                        className={`font-semibold tabular-nums ${
                          item.tone === 'error' ? 'text-error' : 'text-amber-700'
                        }`}
                      >
                        {item.pct}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[14px] font-semibold text-slate-900">
                    Notas Parciales (1.0 – 7.0)
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg text-[12px] font-semibold bg-amber-100 text-amber-800 tabular-nums">
                    Promedio: {activeCase.gpa.toFixed(1)}
                  </span>
                </div>
                <p className="text-[12px] text-slate-500 mb-3">
                  Evaluaciones bajo nota mínima de aprobación (4.0):
                </p>
                <ul className="flex flex-col gap-2 text-[12px]">
                  {activeCase.gradesBreakdown.map((item) => (
                    <li
                      key={item.evaluation}
                      className="flex items-center justify-between py-2 px-3 rounded-lg bg-white border border-slate-200/70"
                    >
                      <span className="text-slate-800 font-medium">{item.evaluation}</span>
                      <span
                        className={`font-semibold tabular-nums ${
                          item.tone === 'error' ? 'text-error' : 'text-amber-700'
                        }`}
                      >
                        {item.grade}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Alert Management Form */}
            <div className="pt-4 border-t border-slate-200/80 flex flex-col gap-4">
              <h3 className="text-[16px] font-semibold text-slate-900">
                Gestión de Alerta Temprana
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="alert-case-status"
                    className="block text-[12px] font-semibold text-slate-700 mb-1.5"
                  >
                    Estado de la alerta
                  </label>
                  <select
                    id="alert-case-status"
                    value={draftStatus}
                    onChange={(e) => setDraftStatus(e.target.value as AlertCaseStatus)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[13px] text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                  >
                    <option value="Pendiente">Pendiente</option>
                    <option value="Contactado">Contactado</option>
                    <option value="En Tutoría">En Tutoría</option>
                    <option value="Resuelto">Resuelto</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="alert-case-observations"
                  className="block text-[12px] font-semibold text-slate-700 mb-1.5"
                >
                  Observaciones del seguimiento
                </label>
                <textarea
                  id="alert-case-observations"
                  rows={4}
                  value={draftNotes}
                  onChange={(e) => setDraftNotes(e.target.value)}
                  placeholder="Registre acuerdos, motivos declarados por el estudiante o acciones de acompañamiento..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-[13px] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onSaveCase(activeCase.id, draftStatus, draftNotes, false)}
                  className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  Guardar Seguimiento
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDraftStatus('En Tutoría');
                    onSaveCase(activeCase.id, 'En Tutoría', draftNotes, true);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-[13px] font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <MaterialIcon name="forward_to_inbox" className="text-[17px]" />
                  <span>Derivar a Tutoría Pedagógica</span>
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
