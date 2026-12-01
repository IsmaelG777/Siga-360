import React, { useMemo, useState } from 'react';
import { FACULTY_SECTIONS } from '../../data/sigaData';
import type { AttendanceStatus, AttendanceStudent } from '../../types';
import { downloadCsv } from '../../utils/exportCsv';
import { MaterialIcon } from '../MaterialIcon';

interface AttendanceControlViewProps {
  selectedSectionId: string;
  onSelectSection: (sectionId: string) => void;
  students: AttendanceStudent[];
  onSetStudentStatus: (studentId: string, status: AttendanceStatus) => void;
  onMarkAllPresent: () => void;
  onResetAttendance: () => void;
  onNotify: (msg: string) => void;
}

type AttendanceFilter = 'all' | 'present' | 'absent' | 'risk';

const PAGE_SIZE = 10;

export const AttendanceControlView: React.FC<AttendanceControlViewProps> = ({
  selectedSectionId,
  onSelectSection,
  students,
  onSetStudentStatus,
  onMarkAllPresent,
  onResetAttendance,
  onNotify,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<AttendanceFilter>('all');
  const [page, setPage] = useState(1);
  const [sectionDropdownOpen, setSectionDropdownOpen] = useState(false);
  const [savedTimestamp, setSavedTimestamp] = useState<string | null>(null);

  const activeSection =
    FACULTY_SECTIONS.find((s) => s.id === selectedSectionId) ?? FACULTY_SECTIONS[0];

  const counts = useMemo(() => {
    let present = 0;
    let absent = 0;
    let excused = 0;
    let risk = 0;
    students.forEach((s) => {
      if (s.status === 'present') present++;
      else if (s.status === 'absent') absent++;
      else excused++;
      if (s.historicalPct < 75) risk++;
    });
    const total = students.length;
    const pct = total > 0 ? ((present / total) * 100).toFixed(1) : '0.0';
    return { present, absent, excused, risk, total, pct };
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.rut.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (filter === 'present') return s.status === 'present';
      if (filter === 'absent') return s.status === 'absent';
      if (filter === 'risk') return s.historicalPct < 75;
      return true;
    });
  }, [students, searchQuery, filter]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleSaveAttendance = () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
    setSavedTimestamp(timeStr);
    onNotify(
      `Asistencia certificada (${counts.present}/${counts.total} presentes · ${counts.pct}%) para ${activeSection.code}.`
    );
  };

  const handleExportExcel = () => {
    const headers = ['#', 'Estudiante', 'Correo', 'RUT', 'Carrera', 'Asistencia Histórica %', 'Estado Hoy'];
    const rows = students.map((s) => [
      String(s.index).padStart(2, '0'),
      s.name,
      s.email,
      s.rut,
      s.career,
      `${s.historicalPct}%`,
      s.status === 'present' ? 'Presente' : s.status === 'absent' ? 'Ausente' : 'Justificado',
    ]);
    downloadCsv(`Asistencia_${activeSection.code}_${activeSection.section.replace(/\s+/g, '')}.csv`, headers, rows);
    onNotify(`Planilla de asistencia ${activeSection.code} descargada en formato Excel/CSV.`);
  };

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Top Course Selector & Metrics Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-6 flex flex-col gap-4 overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Course & Date Selectors */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 min-w-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => setSectionDropdownOpen((p) => !p)}
                className="flex items-center gap-2.5 bg-surface-container-low hover:bg-surface-container px-4 py-2.5 rounded-lg transition-colors text-left cursor-pointer w-full sm:w-auto"
              >
                <div className="w-8 h-8 rounded bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <MaterialIcon name="menu_book" className="text-[20px]" />
                </div>
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[15px] font-bold text-on-surface truncate">
                      {activeSection.code} · {activeSection.name}
                    </span>
                    <span className="text-[11px] px-1.5 py-0.5 rounded bg-surface-container-high text-primary font-semibold shrink-0">
                      {activeSection.section}
                    </span>
                  </div>
                  <span className="text-[12px] text-on-surface-variant">
                    {activeSection.studentCount} Estudiantes inscritos · Semestre 2026-I
                  </span>
                </div>
                <MaterialIcon name="unfold_more" className="text-outline text-[18px] ml-1 shrink-0" />
              </button>

              {sectionDropdownOpen && (
                <div className="absolute left-0 top-full mt-1.5 w-full min-w-[300px] bg-surface-container-lowest rounded-xl shadow-xl border border-outline-variant/60 py-1.5 z-40">
                  {FACULTY_SECTIONS.map((sec) => (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => {
                        onSelectSection(sec.id);
                        setSectionDropdownOpen(false);
                        setPage(1);
                      }}
                      className={`w-full px-4 py-2 text-left text-[13px] flex items-center justify-between hover:bg-surface-container-low transition-colors cursor-pointer ${
                        sec.id === activeSection.id ? 'text-primary font-semibold bg-surface-container-low/60' : 'text-on-surface'
                      }`}
                    >
                      <span className="truncate">{sec.label}</span>
                      {sec.id === activeSection.id && (
                        <MaterialIcon name="check" className="text-[16px] text-secondary shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5 bg-surface-container-low px-4 py-2.5 rounded-lg">
              <MaterialIcon name="calendar_today" className="text-primary text-[20px] shrink-0" />
              <div className="flex flex-col">
                <span className="text-[12px] font-semibold text-on-surface">
                  Hoy, 24 de Marzo 2026
                </span>
                <span className="text-[12px] text-on-surface-variant tabular-nums">
                  {activeSection.moduleTime} · {activeSection.room}
                </span>
              </div>
            </div>
          </div>

          {/* Header Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onMarkAllPresent();
                onNotify('Todos los estudiantes marcados como Presentes.');
              }}
              className="px-3.5 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-primary text-[12px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <MaterialIcon name="done_all" className="text-[18px]" />
              <span>Marcar todos Presentes</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onResetAttendance();
                onNotify('Asistencia restablecida al registro inicial de sala.');
              }}
              className="px-3.5 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface-variant text-[12px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <MaterialIcon name="restart_alt" className="text-[18px]" />
              <span>Restablecer</span>
            </button>
            <button
              type="button"
              onClick={handleSaveAttendance}
              className="px-5 py-2 rounded-lg bg-secondary text-on-secondary text-[13px] font-semibold shadow-sm hover:opacity-95 flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap"
            >
              <MaterialIcon name="verified" className="text-[20px]" />
              <span>Guardar Asistencia</span>
            </button>
          </div>
        </div>

        {/* Live Quorum Bar */}
        <div className="pt-4 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface-container-low/50 -mx-6 -mb-6 px-6 py-4 rounded-b-xl">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-secondary-container/30 text-on-secondary-container text-[12px] font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-secondary" />
              <span className="tabular-nums font-bold">{counts.present}</span>
              <span>Presentes</span>
            </div>
            <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-error-container/40 text-on-error-container text-[12px] font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-error" />
              <span className="tabular-nums font-bold">{counts.absent}</span>
              <span>Ausentes</span>
            </div>
            <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container-highest text-on-surface-variant text-[12px] font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-outline" />
              <span className="tabular-nums font-semibold">{counts.excused}</span>
              <span>Justificados</span>
            </div>
            <div className="flex items-center gap-1.5 text-primary text-[11px] font-semibold">
              <MaterialIcon name="wifi_tethering" className="text-[16px] text-secondary" />
              <span>
                {savedTimestamp
                  ? `Certificada electrónicamente (${savedTimestamp} hrs)`
                  : 'Sesión abierta · Registro en progreso'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex flex-col items-end">
              <div className="flex items-center gap-1.5">
                <span className="text-[12px] text-on-surface-variant">Asistencia en sala:</span>
                <span className="text-[16px] font-bold text-secondary tabular-nums">
                  {counts.pct}%
                </span>
              </div>
              <span className="text-[11px] text-on-surface-variant">Meta mínima: 75.0%</span>
            </div>
            <div className="w-32 h-2.5 rounded-full bg-surface-container-highest overflow-hidden">
              <div
                className="h-full bg-secondary rounded-full transition-all duration-300"
                style={{ width: `${counts.pct}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200/80 p-4 rounded-2xl shadow-xs">
        <div className="relative flex-1 max-w-md flex items-center">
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
            placeholder="Buscar por nombre o RUT (ej. Valenzuela, 20.482)..."
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[14px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(
            [
              { key: 'all', label: `Todos (${counts.total})`, isRisk: false },
              { key: 'present', label: `Presentes (${counts.present})`, isRisk: false },
              { key: 'absent', label: `Ausentes (${counts.absent})`, isRisk: false },
              { key: 'risk', label: `En riesgo (<75%)`, isRisk: true },
            ] as const
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setFilter(tab.key);
                  setPage(1);
                }}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium whitespace-nowrap flex items-center gap-1 transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary-container text-on-primary'
                    : tab.isRisk
                      ? 'bg-surface-container-low hover:bg-surface-container text-error'
                      : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant'
                }`}
              >
                {tab.isRisk && <MaterialIcon name="warning" className="text-[14px]" />}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-surface-container-low text-on-surface-variant text-[11px] font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4 text-center w-12">#</th>
                <th className="py-3.5 px-4">Estudiante</th>
                <th className="py-3.5 px-4">RUT / ID</th>
                <th className="py-3.5 px-4">Carrera</th>
                <th className="py-3.5 px-4">Asistencia Histórica</th>
                <th className="py-3.5 px-6 text-center w-80">Estado Hoy (24 Mar)</th>
              </tr>
            </thead>
            <tbody className="text-on-surface text-[14px] divide-y divide-surface-container-low">
              {paginatedStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-on-surface-variant text-[13px]">
                    No hay estudiantes que coincidan con el filtro seleccionado.
                  </td>
                </tr>
              ) : (
                paginatedStudents.map((student) => {
                  const isRisk = student.historicalPct < 75;
                  const isAbsent = student.status === 'absent';
                  return (
                    <tr
                      key={student.id}
                      className={`transition-colors ${
                        isAbsent
                          ? 'bg-error-container/10 hover:bg-error-container/15'
                          : 'hover:bg-surface-container-low/50'
                      }`}
                    >
                      <td className="py-3.5 px-4 text-center text-[12px] font-medium text-outline tabular-nums">
                        {String(student.index).padStart(2, '0')}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-[13px] shrink-0 ${
                              isRisk
                                ? 'bg-error-container text-on-error-container'
                                : 'bg-surface-container-high text-primary'
                            }`}
                          >
                            {student.initials}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-[15px] font-semibold text-on-surface truncate">
                                {student.name}
                              </span>
                              {isRisk && (
                                <span className="px-1.5 py-0.5 rounded bg-error/10 text-error text-[10px] font-semibold shrink-0">
                                  Alerta
                                </span>
                              )}
                            </div>
                            <span className="text-[12px] text-on-surface-variant truncate">
                              {student.email}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[12px] text-on-surface-variant tabular-nums whitespace-nowrap">
                        {student.rut}
                      </td>
                      <td className="py-3.5 px-4 text-[12px] text-on-surface-variant whitespace-nowrap">
                        {student.career}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[12px] font-bold tabular-nums ${
                              isRisk ? 'text-error' : 'text-secondary'
                            }`}
                          >
                            {student.historicalPct}%
                          </span>
                          <div className="w-24 h-1.5 rounded-full bg-surface-container-high overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                isRisk ? 'bg-error' : 'bg-secondary'
                              }`}
                              style={{ width: `${student.historicalPct}%` }}
                            />
                          </div>
                          {isRisk && (
                            <MaterialIcon
                              name="warning"
                              className="text-error text-[16px]"
                            />
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-6">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onSetStudentStatus(student.id, 'present')}
                            className={`py-1.5 rounded-lg text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                              student.status === 'present'
                                ? 'flex-1 px-3 bg-secondary text-on-secondary shadow-sm'
                                : 'px-2.5 text-outline hover:text-secondary hover:bg-secondary-container/30'
                            }`}
                          >
                            <MaterialIcon name="check_circle" className="text-[18px]" />
                            {student.status === 'present' && <span>Presente</span>}
                          </button>

                          <button
                            type="button"
                            onClick={() => onSetStudentStatus(student.id, 'absent')}
                            className={`py-1.5 rounded-lg text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                              student.status === 'absent'
                                ? 'flex-1 px-3 bg-error text-on-error shadow-sm'
                                : 'px-2.5 text-outline hover:text-error hover:bg-error-container/30'
                            }`}
                          >
                            <MaterialIcon name="cancel" className="text-[18px]" />
                            {student.status === 'absent' && <span>Ausente</span>}
                          </button>

                          <button
                            type="button"
                            title="Justificado"
                            onClick={() => onSetStudentStatus(student.id, 'excused')}
                            className={`py-1.5 rounded-lg text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                              student.status === 'excused'
                                ? 'flex-1 px-3 bg-surface-container-highest text-on-surface shadow-sm'
                                : 'px-2.5 text-outline hover:text-on-surface hover:bg-surface-container'
                            }`}
                          >
                            <MaterialIcon name="description" className="text-[18px]" />
                            {student.status === 'excused' && <span>Justificado</span>}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-3.5 bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] font-medium text-on-surface-variant">
          <span className="tabular-nums">
            Mostrando {paginatedStudents.length} de {filteredStudents.length} estudiantes registrados
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded bg-surface-container-lowest text-outline hover:text-on-surface disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            >
              <MaterialIcon name="chevron_left" className="text-[18px]" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`px-2.5 py-1 rounded text-[12px] cursor-pointer transition-colors ${
                  p === currentPage
                    ? 'bg-primary text-on-primary font-bold'
                    : 'hover:bg-surface-container-highest text-on-surface'
                }`}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded bg-surface-container-lowest text-outline hover:text-on-surface disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            >
              <MaterialIcon name="chevron_right" className="text-[18px]" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Regulation Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-4 max-w-2xl">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-primary flex items-center justify-center shrink-0">
            <MaterialIcon name="gavel" className="text-[20px]" />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-[14px] font-semibold text-on-surface">
              Reglamento Académico · Art. 45 & 48
            </span>
            <p className="text-[12px] text-on-surface-variant leading-relaxed">
              El quórum mínimo de aprobación por asistencia es del <strong>75%</strong>. Al pulsar “Guardar Asistencia”, la nómina se certifica electrónicamente con el identificador del docente activo y queda disponible para consulta del estudiantado en SIGA Alumno.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportExcel}
            className="px-4 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container text-on-surface text-[12px] font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <MaterialIcon name="download" className="text-[18px]" />
            <span>Descargar Excel</span>
          </button>
          <button
            type="button"
            onClick={handleSaveAttendance}
            className="px-5 py-2 rounded-lg bg-secondary text-on-secondary text-[13px] font-semibold shadow-sm hover:opacity-95 flex items-center gap-2 transition-all cursor-pointer"
          >
            <MaterialIcon name="verified" className="text-[20px]" />
            <span>Guardar Asistencia</span>
          </button>
        </div>
      </div>
    </div>
  );
};
