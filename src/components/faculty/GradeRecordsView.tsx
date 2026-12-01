import React, { useMemo, useRef, useState } from 'react';
import { FACULTY_SECTIONS } from '../../data/sigaData';
import type { GradeStudent } from '../../types';
import { downloadCsv } from '../../utils/exportCsv';
import { MaterialIcon } from '../MaterialIcon';

interface GradeRecordsViewProps {
  selectedSectionId: string;
  onSelectSection: (sectionId: string) => void;
  students: GradeStudent[];
  onUpdateGrade: (studentId: string, field: 'n1' | 'n2' | 'ef', value: string) => void;
  actaClosed: boolean;
  onCloseActa: () => void;
  onReopenActa: () => void;
  onNotify: (msg: string) => void;
}

type GradeFilter = 'all' | 'complete' | 'pending' | 'risk';

const PAGE_SIZE = 7;

function parseGrade(val: string): { valid: boolean; empty: boolean; num: number | null } {
  const trimmed = val.trim().replace(',', '.');
  if (!trimmed) return { valid: true, empty: true, num: null };
  const n = Number(trimmed);
  if (Number.isNaN(n) || n < 1.0 || n > 7.0) {
    return { valid: false, empty: false, num: null };
  }
  return { valid: true, empty: false, num: n };
}

function computeAverage(student: GradeStudent): {
  status: 'ok' | 'pending' | 'error';
  avg: number | null;
  passed: boolean;
} {
  const p1 = parseGrade(student.n1);
  const p2 = parseGrade(student.n2);
  const pef = parseGrade(student.ef);

  if (!p1.valid || !p2.valid || !pef.valid) {
    return { status: 'error', avg: null, passed: false };
  }
  if (p1.empty || p2.empty || pef.empty || p1.num === null || p2.num === null || pef.num === null) {
    return { status: 'pending', avg: null, passed: false };
  }
  const avg = Number((p1.num * 0.25 + p2.num * 0.35 + pef.num * 0.4).toFixed(1));
  return { status: 'ok', avg, passed: avg >= 4.0 };
}

export const GradeRecordsView: React.FC<GradeRecordsViewProps> = ({
  selectedSectionId,
  onSelectSection,
  students,
  onUpdateGrade,
  actaClosed,
  onCloseActa,
  onReopenActa,
  onNotify,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<GradeFilter>('all');
  const [page, setPage] = useState(1);
  const [historyStudent, setHistoryStudent] = useState<GradeStudent | null>(null);
  const [confirmCloseOpen, setConfirmCloseOpen] = useState(false);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const activeSection =
    FACULTY_SECTIONS.find((s) => s.id === selectedSectionId) ?? FACULTY_SECTIONS[0];

  const stats = useMemo(() => {
    let complete = 0;
    let pending = 0;
    let errors = 0;
    let passed = 0;
    let failed = 0;
    let sumAvg = 0;

    students.forEach((s) => {
      const res = computeAverage(s);
      if (res.status === 'error') {
        errors++;
      } else if (res.status === 'pending') {
        pending++;
      } else if (res.avg !== null) {
        complete++;
        sumAvg += res.avg;
        if (res.passed) passed++;
        else failed++;
      }
    });

    const total = students.length;
    const generalAvg = complete > 0 ? (sumAvg / complete).toFixed(1) : '—';
    const passRate = complete > 0 ? ((passed / complete) * 100).toFixed(1) : '0.0';
    const passBarPct = complete > 0 ? (passed / complete) * 100 : 0;

    return {
      total,
      complete,
      pending: pending + errors,
      errors,
      passed,
      failed,
      generalAvg,
      passRate,
      passBarPct,
    };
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

      const res = computeAverage(s);
      if (filter === 'complete') return res.status === 'ok';
      if (filter === 'pending') return res.status === 'pending' || res.status === 'error';
      if (filter === 'risk') return res.status === 'ok' && !res.passed;
      return true;
    });
  }, [students, searchQuery, filter]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleKeyNavigation = (
    e: React.KeyboardEvent<HTMLInputElement>,
    rowIdx: number,
    colIdx: number
  ) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const nextRow = paginatedStudents[rowIdx + 1];
      if (nextRow) {
        const key = `${nextRow.id}-${colIdx}`;
        inputRefs.current[key]?.focus();
        inputRefs.current[key]?.select();
      }
    }
  };

  const handleExportExcel = () => {
    const headers = ['#', 'Estudiante', 'RUT', 'Correo', 'Nota 1 (25%)', 'Nota 2 (35%)', 'Examen Final (40%)', 'Promedio Final', 'Estado'];
    const rows = students.map((s) => {
      const res = computeAverage(s);
      return [
        String(s.index).padStart(2, '0'),
        s.name,
        s.rut,
        s.email,
        s.n1 || '—',
        s.n2 || '—',
        s.ef || '—',
        res.avg !== null ? res.avg.toFixed(1) : '—',
        res.status === 'error'
          ? 'Error dato'
          : res.status === 'pending'
            ? 'Pendiente'
            : res.passed
              ? 'Aprobado'
              : 'Reprobado',
      ];
    });
    downloadCsv(`Acta_${activeSection.code}_${activeSection.section.replace(/\s+/g, '')}.csv`, headers, rows);
    onNotify(`Planilla de calificaciones ${activeSection.code} exportada en Excel/CSV.`);
  };

  const handleAttemptCloseActa = () => {
    if (stats.errors > 0) {
      onNotify('Corrige las calificaciones fuera de rango (1.0 a 7.0) antes de cerrar el acta.');
      return;
    }
    setConfirmCloseOpen(true);
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Top Course Context & Actions Banner */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex flex-col md:flex-row md:items-center gap-4 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
            <MaterialIcon name="fact_check" className="text-[24px] text-primary" />
          </div>
          <div className="flex flex-col gap-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative inline-flex items-center max-w-full">
                <select
                  aria-label="Seleccionar sección"
                  value={selectedSectionId}
                  onChange={(e) => {
                    onSelectSection(e.target.value);
                    setPage(1);
                  }}
                  className="appearance-none text-[16px] md:text-[18px] font-bold text-primary bg-surface-container-low hover:bg-surface-container py-1.5 pl-3.5 pr-9 rounded-lg cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20 max-w-full truncate"
                >
                  {FACULTY_SECTIONS.map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      {sec.label}
                    </option>
                  ))}
                </select>
                <MaterialIcon
                  name="expand_more"
                  className="absolute right-2 text-primary pointer-events-none text-[20px]"
                />
              </div>

              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${
                  actaClosed ? 'bg-surface-container-highest' : 'bg-secondary/10'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    actaClosed ? 'bg-primary' : 'bg-secondary'
                  }`}
                />
                <span
                  className={`text-[12px] font-semibold ${
                    actaClosed ? 'text-primary' : 'text-secondary'
                  }`}
                >
                  {actaClosed ? 'Acta Cerrada Oficial' : 'Acta Abierta'}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-on-surface-variant">
              <span className="flex items-center gap-1">
                <MaterialIcon name="group" className="text-[16px] text-outline" />
                <strong className="font-semibold text-on-surface">
                  {stats.total} Estudiantes inscritos
                </strong>
              </span>
              <span className="text-outline-variant">·</span>
              <span>Semestre Académico 2026-I</span>
              <span className="text-outline-variant">·</span>
              <span className="flex items-center gap-1 text-on-surface font-medium">
                <MaterialIcon name="schedule" className="text-[16px] text-on-tertiary-container" />
                Cierre de actas: {activeSection.deadline}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-center shrink-0">
          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-surface-container-lowest hover:bg-surface-container-low text-primary text-[12px] font-semibold rounded-lg shadow-sm border border-outline-variant/40 transition-colors cursor-pointer whitespace-nowrap"
          >
            <MaterialIcon name="download" className="text-[18px]" />
            <span>Exportar Planilla (Excel)</span>
          </button>
          {!actaClosed ? (
            <>
              <button
                type="button"
                onClick={() => onNotify('Borrador de calificaciones guardado en repositorio docente.')}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-surface-container-low hover:bg-surface-container text-primary text-[12px] font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <MaterialIcon name="save" className="text-[18px]" />
                <span>Guardar Borrador</span>
              </button>
              <button
                type="button"
                onClick={handleAttemptCloseActa}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-container hover:bg-primary text-on-primary text-[12px] font-semibold rounded-lg shadow-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <MaterialIcon name="verified" className="text-[18px]" />
                <span>Cerrar Acta Definitiva</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                onReopenActa();
                onNotify('Acta reabierta temporalmente para rectificación docente.');
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-surface-container text-primary text-[12px] font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <MaterialIcon name="lock_open" className="text-[18px]" />
              <span>Solicitar Rectificación</span>
            </button>
          )}
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-slate-500 font-medium">
              Promedio General Curso
            </span>
            <span className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-primary">
              <MaterialIcon name="analytics" className="text-[17px]" />
            </span>
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="text-[32px] leading-tight font-bold text-slate-900 tabular-nums">
              {stats.generalAvg}
            </span>
            <div className="inline-flex items-center px-2 py-0.5 rounded-lg bg-secondary/10 text-secondary text-[11px] font-semibold tabular-nums">
              {stats.passRate}% Aprobación
            </div>
          </div>
          <div className="flex items-center gap-1.5 text-[12px] text-slate-500">
            <MaterialIcon name="trending_up" className="text-[15px] text-secondary" />
            <span>+0.3 vs. cohorte anterior</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-slate-500 font-medium">
              Estudiantes Registrados
            </span>
            <span className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-primary">
              <MaterialIcon name="how_to_reg" className="text-[17px]" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-[32px] leading-tight font-bold text-slate-900 tabular-nums">
              {stats.total}
            </span>
            <span className="text-[12px] text-slate-500 font-medium">alumnos</span>
          </div>
          <div className="flex items-center gap-2 text-[12px]">
            <span className="text-secondary font-medium tabular-nums">
              {stats.complete} completos
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-error font-semibold tabular-nums">
              {stats.pending} pendientes
            </span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-slate-500 font-medium">
              Distribución de Notas
            </span>
            <span className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-primary">
              <MaterialIcon name="equalizer" className="text-[17px]" />
            </span>
          </div>
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-secondary font-semibold tabular-nums">
              {stats.passed} Sobre 4.0
            </span>
            <span className="text-error font-semibold tabular-nums">
              {stats.failed} Bajo 4.0
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
            <div className="h-full bg-secondary transition-all duration-300" style={{ width: `${stats.passBarPct}%` }} />
            <div
              className="h-full bg-error transition-all duration-300"
              style={{ width: `${100 - stats.passBarPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[12px] text-slate-500">
            <span>Escala 1.0 a 7.0</span>
            <span className="font-medium text-slate-900">Min. 4.0 Aprob.</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[12px] text-on-surface-variant font-medium">
              Ponderación Oficial
            </span>
            <span className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
              <MaterialIcon name="tune" className="text-[18px]" />
            </span>
          </div>
          <div className="text-[13px] font-semibold text-primary tabular-nums">
            N1 (25%) + N2 (35%) + EF (40%)
          </div>
          <div className="flex items-center gap-1.5 text-[12px] text-on-surface-variant">
            <span className="w-2 h-2 rounded-full bg-primary" />
            <span>100% Total ponderado</span>
            <span className="text-outline-variant">·</span>
            <span className="text-secondary font-medium">Verificado</span>
          </div>
        </div>
      </div>

      {/* Search, Filters & Quick Edit Toolbar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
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
              placeholder="Buscar estudiante por nombre o RUT..."
              className="w-full bg-slate-50 border border-slate-200 pl-10 pr-4 py-2 rounded-xl text-[14px] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {(
              [
                { key: 'all', label: `Todos (${stats.total})` },
                { key: 'complete', label: `Completos (${stats.complete})` },
                { key: 'pending', label: `Pendientes (${stats.pending})` },
                { key: 'risk', label: `En riesgo (< 4.0)` },
              ] as const
            ).map((btn) => {
              const active = filter === btn.key;
              return (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => {
                    setFilter(btn.key);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold whitespace-nowrap flex items-center gap-1.5 transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary-container text-on-primary'
                      : btn.key === 'pending'
                        ? 'bg-surface-container-low hover:bg-surface-container text-error'
                        : 'bg-surface-container-low hover:bg-surface-container text-on-surface-variant'
                  }`}
                >
                  {btn.key === 'pending' && !active && (
                    <span className="w-1.5 h-1.5 rounded-full bg-error" />
                  )}
                  <span>{btn.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-3 self-end lg:self-center">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-surface-container-low rounded-lg text-on-surface text-[12px] font-medium">
            <MaterialIcon name="keyboard_double_arrow_right" className="text-secondary text-[18px]" />
            <span>{actaClosed ? 'Modo Solo Lectura' : 'Modo Edición Rápida habilitado'}</span>
          </div>
          <div className="hidden sm:flex items-center gap-1 text-[12px] text-on-surface-variant">
            <MaterialIcon name="info" className="text-[16px] text-outline" />
            <span>
              Navega con{' '}
              <kbd className="px-1.5 py-0.5 bg-surface-container rounded text-on-surface font-mono font-semibold">
                Tab
              </kbd>{' '}
              o{' '}
              <kbd className="px-1.5 py-0.5 bg-surface-container rounded text-on-surface font-mono font-semibold">
                Enter
              </kbd>
            </span>
          </div>
        </div>
      </div>

      {/* Main Grades Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[14px] border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-[12px] text-on-surface-variant font-semibold select-none">
                <th className="py-3.5 px-4 w-12 text-center">#</th>
                <th className="py-3.5 px-4 min-w-[260px]">Estudiante / Identificación</th>
                <th className="py-3.5 px-4 w-32 text-center">
                  <div className="flex flex-col items-center">
                    <span className="text-on-surface">Nota 1</span>
                    <span className="text-[11px] font-normal text-on-surface-variant">
                      25% (Cátedra)
                    </span>
                  </div>
                </th>
                <th className="py-3.5 px-4 w-32 text-center">
                  <div className="flex flex-col items-center">
                    <span className="text-on-surface">Nota 2</span>
                    <span className="text-[11px] font-normal text-on-surface-variant">
                      35% (Proyecto)
                    </span>
                  </div>
                </th>
                <th className="py-3.5 px-4 w-32 text-center">
                  <div className="flex flex-col items-center">
                    <span className="text-on-surface">Examen Final</span>
                    <span className="text-[11px] font-normal text-on-surface-variant">
                      40% (Global)
                    </span>
                  </div>
                </th>
                <th className="py-3.5 px-4 w-36 text-center bg-surface-container font-semibold text-primary">
                  <div className="flex flex-col items-center">
                    <span>Promedio Final</span>
                    <span className="text-[11px] font-normal text-on-surface-variant">
                      100% Ponderado
                    </span>
                  </div>
                </th>
                <th className="py-3.5 px-4 w-36 text-center">Estado</th>
                <th className="py-3.5 px-4 w-16 text-center">Historial</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-low">
              {paginatedStudents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-on-surface-variant text-[13px]">
                    No se encontraron estudiantes para los criterios seleccionados.
                  </td>
                </tr>
              ) : (
                paginatedStudents.map((student, rowIdx) => {
                  const p1 = parseGrade(student.n1);
                  const p2 = parseGrade(student.n2);
                  const pef = parseGrade(student.ef);
                  const result = computeAverage(student);
                  const hasRowError = !p1.valid || !p2.valid || !pef.valid;

                  const fields: { key: 'n1' | 'n2' | 'ef'; val: string; parsed: ReturnType<typeof parseGrade>; colIdx: number }[] = [
                    { key: 'n1', val: student.n1, parsed: p1, colIdx: 0 },
                    { key: 'n2', val: student.n2, parsed: p2, colIdx: 1 },
                    { key: 'ef', val: student.ef, parsed: pef, colIdx: 2 },
                  ];

                  return (
                    <tr
                      key={student.id}
                      className={`transition-colors ${
                        hasRowError
                          ? 'bg-error-container/10 hover:bg-error-container/20'
                          : 'hover:bg-surface-container-low/50'
                      }`}
                    >
                      <td className="py-3.5 px-4 text-center font-mono text-on-surface-variant tabular-nums">
                        {String(student.index).padStart(2, '0')}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-semibold text-[12px] shrink-0 ${
                              student.condition === 'Pendiente'
                                ? 'bg-surface-container text-on-surface-variant'
                                : 'bg-primary-container text-on-primary'
                            }`}
                          >
                            {student.initials}
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="text-[15px] font-semibold text-on-surface truncate">
                              {student.name}
                            </span>
                            <div className="flex items-center gap-2 text-[12px] text-on-surface-variant font-mono">
                              <span>{student.rut}</span>
                              <span className="text-outline-variant">·</span>
                              <span className="font-sans truncate">{student.email}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {fields.map((f) => {
                        const isLow = f.parsed.num !== null && f.parsed.num < 4.0;
                        const isInvalid = !f.parsed.valid;
                        return (
                          <td key={f.key} className="py-3.5 px-4 text-center relative">
                            <div className="relative inline-block">
                              <input
                                ref={(el) => {
                                  inputRefs.current[`${student.id}-${f.colIdx}`] = el;
                                }}
                                type="text"
                                disabled={actaClosed}
                                value={f.val}
                                placeholder="—"
                                onChange={(e) => onUpdateGrade(student.id, f.key, e.target.value)}
                                onKeyDown={(e) => handleKeyNavigation(e, rowIdx, f.colIdx)}
                                className={`w-20 py-1.5 px-2 rounded-lg text-center text-[15px] font-semibold tabular-nums focus:outline-none transition-all disabled:opacity-70 ${
                                  isInvalid
                                    ? 'bg-surface-container-lowest text-error ring-2 ring-error shadow-md'
                                    : isLow
                                      ? 'bg-error-container/40 text-error focus:bg-surface-container-lowest focus:ring-2 focus:ring-error'
                                      : 'bg-surface-container-low text-primary focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary'
                                }`}
                              />
                              {isInvalid && (
                                <div className="absolute -top-10 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap px-2.5 py-1 bg-inverse-surface text-inverse-on-surface rounded-md text-[11px] font-medium shadow-xl flex items-center gap-1 pointer-events-none">
                                  <span>Ingrese nota entre 1.0 y 7.0</span>
                                  <div className="w-2 h-2 bg-inverse-surface rotate-45 absolute -bottom-1 left-1/2 -translate-x-1/2" />
                                </div>
                              )}
                            </div>
                          </td>
                        );
                      })}

                      {/* Average */}
                      <td className="py-3.5 px-4 text-center bg-surface-container/50">
                        <div className="flex flex-col items-center gap-1">
                          <span
                            className={`text-[18px] font-bold tabular-nums ${
                              result.status !== 'ok'
                                ? 'text-outline'
                                : result.passed
                                  ? 'text-primary'
                                  : 'text-error'
                            }`}
                          >
                            {result.avg !== null ? result.avg.toFixed(1) : '—'}
                          </span>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              result.status === 'error'
                                ? 'bg-error-container text-on-error-container'
                                : result.status === 'pending'
                                  ? 'bg-surface-container text-on-surface-variant'
                                  : result.passed
                                    ? 'bg-secondary/10 text-secondary'
                                    : 'bg-error-container text-on-error-container'
                            }`}
                          >
                            {result.status === 'error'
                              ? 'Error dato'
                              : result.status === 'pending'
                                ? 'Pendiente'
                                : result.passed
                                  ? 'Aprobado'
                                  : 'Reprobado'}
                          </span>
                        </div>
                      </td>

                      {/* Condition */}
                      <td className="py-3.5 px-4 text-center">
                        {student.condition === 'Convalidado' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-secondary/10 text-secondary text-[12px] font-medium">
                            <MaterialIcon name="verified" className="text-[14px]" />
                            Convalidado
                          </span>
                        ) : result.status === 'pending' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-surface-container text-on-surface-variant text-[12px] font-medium">
                            <MaterialIcon name="hourglass_empty" className="text-[14px] text-tertiary-container" />
                            Pendiente
                          </span>
                        ) : result.status === 'ok' && !result.passed ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-error-container/60 text-error text-[12px] font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-error" />
                            En riesgo
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-container text-on-surface text-[12px]">
                            <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                            Regular
                          </span>
                        )}
                      </td>

                      {/* History */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => setHistoryStudent(student)}
                          title="Ver bitácora de cambios"
                          className="w-8 h-8 rounded-lg hover:bg-surface-container text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center mx-auto cursor-pointer"
                        >
                          <MaterialIcon name="history" className="text-[18px]" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 bg-surface-container-low/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-[12px] text-on-surface-variant">
          <span className="tabular-nums">
            Mostrando {paginatedStudents.length} de {filteredStudents.length} estudiantes registrados en la sección
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-2.5 py-1 rounded bg-surface-container text-on-surface disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            >
              Anterior
            </button>
            <span className="font-mono text-on-surface font-medium tabular-nums">
              Página {currentPage} de {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-2.5 py-1 rounded bg-surface-container hover:bg-surface-container-high text-on-surface transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>

      {/* Institutional Policy Note */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start gap-4 max-w-3xl">
          <MaterialIcon name="policy" className="text-primary text-[22px] shrink-0 mt-0.5" />
          <div className="flex flex-col gap-0.5">
            <span className="text-[15px] font-semibold text-primary">
              Reglamento General de Docencia y Evaluación
            </span>
            <p className="text-[12px] text-on-surface-variant leading-relaxed">
              Escala de 1.0 a 7.0 con nota mínima de aprobación 4.0. El cierre definitivo del acta enviará copia firmada a la Dirección de Registro Curricular y bloqueará modificaciones posteriores. Todos los cambios quedan auditados bajo firma electrónica institucional.
            </p>
          </div>
        </div>

        {!actaClosed && (
          <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
            <button
              type="button"
              onClick={() => onNotify('Borrador de calificaciones guardado.')}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-surface-container-low hover:bg-surface-container text-primary text-[12px] font-semibold rounded-lg transition-colors cursor-pointer"
            >
              <MaterialIcon name="save" className="text-[18px]" />
              <span>Guardar Borrador</span>
            </button>
            <button
              type="button"
              onClick={handleAttemptCloseActa}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-container hover:bg-primary text-on-primary text-[12px] font-semibold rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              <MaterialIcon name="verified" className="text-[18px]" />
              <span>Cerrar Acta Definitiva</span>
            </button>
          </div>
        )}
      </div>

      {/* Audit Log Modal */}
      {historyStudent && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-xl shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-[17px] font-semibold text-primary">Bitácora de Cambios</h3>
                <p className="text-[12px] text-on-surface-variant">
                  {historyStudent.name} · {historyStudent.rut}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setHistoryStudent(null)}
                className="w-8 h-8 rounded-lg hover:bg-surface-container flex items-center justify-center cursor-pointer"
              >
                <MaterialIcon name="close" className="text-[20px]" />
              </button>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {historyStudent.auditLog.map((entry, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-surface-container-low text-[12px] space-y-1">
                  <div className="flex justify-between font-semibold text-on-surface">
                    <span>{entry.field}</span>
                    <span className="font-mono text-primary">
                      {entry.oldValue} → {entry.newValue}
                    </span>
                  </div>
                  <div className="text-on-surface-variant text-[11px]">
                    {entry.author} · {entry.timestamp}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setHistoryStudent(null)}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-[12px] font-semibold cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Close Acta Confirmation Modal */}
      {confirmCloseOpen && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-xl shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <MaterialIcon name="verified" className="text-primary text-[24px]" filled />
              <h3 className="text-[18px] font-semibold text-primary">
                Cerrar Acta Definitiva
              </h3>
            </div>
            <p className="text-[13px] text-on-surface-variant leading-relaxed">
              Estás a punto de firmar y cerrar el acta oficial de <strong>{activeSection.label}</strong> con promedio general <strong className="text-primary tabular-nums">{stats.generalAvg}</strong> y <strong className="tabular-nums">{stats.passRate}%</strong> de aprobación.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmCloseOpen(false)}
                className="px-4 py-2 rounded-lg bg-surface-container-low text-on-surface text-[13px] font-medium cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmCloseOpen(false);
                  onCloseActa();
                }}
                className="px-4 py-2 rounded-lg bg-primary text-on-primary text-[13px] font-semibold cursor-pointer"
              >
                Confirmar y Firmar Acta
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
