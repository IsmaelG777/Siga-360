import React, { useMemo, useState } from 'react';
import { downloadCsv } from '../../utils/exportCsv';
import { MaterialIcon } from '../MaterialIcon';

interface RetentionDashboardViewProps {
  onNotify: (msg: string) => void;
}

type CohorteKey = '2026' | '2025' | '2024' | '2023';
type CarreraKey = 'ici' | 'icind' | 'icom';

interface SubjectRate {
  code: string;
  name: string;
  passPct: number;
  failPct: number;
}

const DATASET_BY_FILTER: Record<
  CarreraKey,
  {
    label: string;
    baseRetention: number;
    basePass: number;
    atRisk: number;
    tutoringTotal: number;
    tutoringActive: number;
    tutoringDone: number;
    subjects: SubjectRate[];
    trend: number[];
    evaluatedCount: number;
  }
> = {
  ici: {
    label: 'Ing. Civil Informática',
    baseRetention: 84.2,
    basePass: 78.6,
    atRisk: 14,
    tutoringTotal: 28,
    tutoringActive: 19,
    tutoringDone: 9,
    subjects: [
      { code: 'MAT-101', name: 'MAT-101 Cálculo Diferencial', passPct: 68, failPct: 32 },
      { code: 'INF-102', name: 'INF-102 Programación I', passPct: 81, failPct: 19 },
      { code: 'FIS-101', name: 'FIS-101 Mecánica Clásica', passPct: 64, failPct: 36 },
      { code: 'INF-302', name: 'INF-302 Ing. de Requisitos', passPct: 89, failPct: 11 },
      { code: 'MAT-204', name: 'MAT-204 Estadística Aplicada', passPct: 75, failPct: 25 },
    ],
    trend: [76.0, 78.0, 79.4, 81.0, 81.8, 84.2],
    evaluatedCount: 1420,
  },
  icind: {
    label: 'Ing. Civil Industrial',
    baseRetention: 86.1,
    basePass: 80.4,
    atRisk: 11,
    tutoringTotal: 22,
    tutoringActive: 14,
    tutoringDone: 8,
    subjects: [
      { code: 'MAT-101', name: 'MAT-101 Cálculo Diferencial', passPct: 71, failPct: 29 },
      { code: 'INF-102', name: 'INF-102 Programación I', passPct: 79, failPct: 21 },
      { code: 'FIS-101', name: 'FIS-101 Mecánica Clásica', passPct: 69, failPct: 31 },
      { code: 'INF-302', name: 'INF-302 Ing. de Requisitos', passPct: 87, failPct: 13 },
      { code: 'MAT-204', name: 'MAT-204 Estadística Aplicada', passPct: 78, failPct: 22 },
    ],
    trend: [77.5, 79.2, 81.1, 82.6, 84.0, 86.1],
    evaluatedCount: 1180,
  },
  icom: {
    label: 'Ing. Comercial',
    baseRetention: 88.4,
    basePass: 83.2,
    atRisk: 8,
    tutoringTotal: 16,
    tutoringActive: 9,
    tutoringDone: 7,
    subjects: [
      { code: 'MAT-101', name: 'MAT-101 Cálculo Diferencial', passPct: 74, failPct: 26 },
      { code: 'INF-102', name: 'INF-102 Programación I', passPct: 85, failPct: 15 },
      { code: 'FIS-101', name: 'FIS-101 Mecánica Clásica', passPct: 76, failPct: 24 },
      { code: 'INF-302', name: 'INF-302 Ing. de Requisitos', passPct: 91, failPct: 9 },
      { code: 'MAT-204', name: 'MAT-204 Estadística Aplicada', passPct: 82, failPct: 18 },
    ],
    trend: [80.1, 81.4, 83.0, 84.9, 86.2, 88.4],
    evaluatedCount: 960,
  },
};

const COHORTE_OFFSET: Record<CohorteKey, number> = {
  '2026': 0,
  '2025': -1.4,
  '2024': -2.8,
  '2023': -4.1,
};

const TREND_YEARS = ['2021', '2022', '2023', '2024', '2025', '2026'];

export const RetentionDashboardView: React.FC<RetentionDashboardViewProps> = ({
  onNotify,
}) => {
  const [cohorte, setCohorte] = useState<CohorteKey>('2026');
  const [carrera, setCarrera] = useState<CarreraKey>('ici');
  const [asignatura, setAsignatura] = useState<string>('all');

  const dataset = DATASET_BY_FILTER[carrera];
  const offset = COHORTE_OFFSET[cohorte];

  const retentionRate = (dataset.baseRetention + offset).toFixed(1);
  const passRate = (dataset.basePass + offset * 0.6).toFixed(1);

  const visibleSubjects = useMemo(() => {
    if (asignatura === 'all') return dataset.subjects;
    return dataset.subjects.filter((s) => s.code === asignatura);
  }, [dataset.subjects, asignatura]);

  const svgPoints = useMemo(() => {
    const xs = [80, 164, 248, 332, 416, 500];
    return dataset.trend.map((val, idx) => {
      // Map 70%..90% onto y=210..30
      const clamped = Math.max(70, Math.min(92, val));
      const y = 210 - ((clamped - 70) / 20) * 180;
      return {
        year: TREND_YEARS[idx],
        val,
        x: xs[idx],
        y: Math.round(y),
      };
    });
  }, [dataset.trend]);

  const polylineStr = svgPoints.map((p) => `${p.x},${p.y}`).join(' ');
  const cumulativeGrowth = (
    dataset.trend[dataset.trend.length - 1] - dataset.trend[0]
  ).toFixed(1);

  const handleExportExcel = () => {
    downloadCsv(
      `Retencion_y_Reprobacion_${carrera}_${cohorte}.csv`,
      ['Asignatura', '% Aprobación', '% Reprobación', 'Carrera', 'Cohorte'],
      visibleSubjects.map((s) => [
        s.name,
        `${s.passPct}%`,
        `${s.failPct}%`,
        dataset.label,
        cohorte,
      ])
    );
    onNotify(`Reporte Excel exportado para ${dataset.label} (Cohorte ${cohorte}).`);
  };

  const handleExportPdf = () => {
    onNotify('Preparando vista ejecutiva para impresión / exportación a PDF...');
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header & Filters Card */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-[24px] sm:text-[28px] font-bold text-slate-900 tracking-tight">
              Dashboard de Retención y Tasas de Reprobación
            </h1>
            <p className="text-[14px] text-slate-600">
              Universidad Politécnica del Sur · Dirección de Carrera · Análisis ejecutivo de permanencia y rendimiento académico
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleExportExcel}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-[13px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              <MaterialIcon name="table_view" className="text-[17px] text-secondary" />
              <span>Exportar a Excel</span>
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white hover:bg-primary-container text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <MaterialIcon name="picture_as_pdf" className="text-[17px]" />
              <span>Exportar a PDF</span>
            </button>
          </div>
        </div>

        {/* 3 Filter Dropdowns */}
        <div className="pt-4 border-t border-slate-200/80 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="filter-cohorte"
              className="block text-[12px] font-semibold text-slate-600 mb-1.5"
            >
              Cohorte (Año de ingreso)
            </label>
            <select
              id="filter-cohorte"
              value={cohorte}
              onChange={(e) => setCohorte(e.target.value as CohorteKey)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[13px] text-slate-900 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 tabular-nums"
            >
              <option value="2026">2026 (Cohorte Actual)</option>
              <option value="2025">2025</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-carrera"
              className="block text-[12px] font-semibold text-slate-600 mb-1.5"
            >
              Carrera
            </label>
            <select
              id="filter-carrera"
              value={carrera}
              onChange={(e) => setCarrera(e.target.value as CarreraKey)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[13px] text-slate-900 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <option value="ici">Ing. Civil Informática</option>
              <option value="icind">Ing. Civil Industrial</option>
              <option value="icom">Ing. Comercial</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-asignatura"
              className="block text-[12px] font-semibold text-slate-600 mb-1.5"
            >
              Asignatura
            </label>
            <select
              id="filter-asignatura"
              value={asignatura}
              onChange={(e) => setAsignatura(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[13px] text-slate-900 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20"
            >
              <option value="all">Todas las asignaturas</option>
              <option value="MAT-101">MAT-101 Cálculo Diferencial</option>
              <option value="INF-102">INF-102 Programación I</option>
              <option value="FIS-101">FIS-101 Mecánica Clásica</option>
              <option value="INF-302">INF-302 Ing. de Requisitos</option>
              <option value="MAT-204">MAT-204 Estadística Aplicada</option>
            </select>
          </div>
        </div>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <article className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-slate-600">
              Tasa de Retención 1° Año
            </span>
            <span className="w-9 h-9 rounded-xl bg-slate-100 text-primary flex items-center justify-center">
              <MaterialIcon name="trending_up" className="text-[19px]" />
            </span>
          </div>
          <div>
            <p className="text-[32px] font-bold text-slate-900 tabular-nums leading-none">
              {retentionRate}%
            </p>
            <div className="mt-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-secondary-container/45 text-on-secondary-fixed-variant text-[12px] font-medium tabular-nums">
              <MaterialIcon name="arrow_upward" className="text-[13px]" />
              <span>+2.4% vs cohorte anterior</span>
            </div>
          </div>
        </article>

        <article className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-slate-600">
              Tasa de Aprobación Global
            </span>
            <span className="w-9 h-9 rounded-xl bg-slate-100 text-primary flex items-center justify-center">
              <MaterialIcon name="check_circle" className="text-[19px]" />
            </span>
          </div>
          <div>
            <p className="text-[32px] font-bold text-slate-900 tabular-nums leading-none">
              {passRate}%
            </p>
            <div className="mt-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-secondary-container/45 text-on-secondary-fixed-variant text-[12px] font-medium tabular-nums">
              <MaterialIcon name="arrow_upward" className="text-[13px]" />
              <span>+1.8% vs período anterior</span>
            </div>
          </div>
        </article>

        <article className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-slate-600">
              Alumnos en Riesgo Activo
            </span>
            <span className="w-9 h-9 rounded-xl bg-error-container text-on-error-container flex items-center justify-center">
              <MaterialIcon name="warning" className="text-[19px]" />
            </span>
          </div>
          <div>
            <p className="text-[32px] font-bold text-error tabular-nums leading-none">
              {dataset.atRisk}
            </p>
            <div className="mt-3 inline-flex items-center px-2.5 py-0.5 rounded-lg bg-error-container/70 text-on-error-container text-[12px] font-medium">
              Requiere intervención prioritaria
            </div>
          </div>
        </article>

        <article className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-slate-600">
              Tutorías Derivadas
            </span>
            <span className="w-9 h-9 rounded-xl bg-slate-100 text-primary flex items-center justify-center">
              <MaterialIcon name="supervisor_account" className="text-[19px]" />
            </span>
          </div>
          <div>
            <p className="text-[32px] font-bold text-slate-900 tabular-nums leading-none">
              {dataset.tutoringTotal}
            </p>
            <p className="mt-3 text-[12px] text-slate-500 tabular-nums">
              {dataset.tutoringActive} en seguimiento activo · {dataset.tutoringDone} completadas
            </p>
          </div>
        </article>
      </section>

      {/* Two Charts Row */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Stacked Horizontal Bars */}
        <article className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-[18px] font-semibold text-slate-900">
                Aprobación vs. Reprobación por Asignatura
              </h2>
              <p className="text-[12px] text-slate-500 mt-0.5">
                Comparativa porcentual de asignaturas críticas del plan de estudios
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-primary inline-block" />
                <span className="text-[12px] font-medium text-slate-600">Aprobación</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-error inline-block" />
                <span className="text-[12px] font-medium text-slate-600">Reprobación</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {visibleSubjects.map((subj) => (
              <div key={subj.code} className="space-y-1.5">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-medium text-slate-900 tabular-nums">
                    {subj.name}
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {subj.passPct}% / {subj.failPct}%
                  </span>
                </div>
                <div className="w-full h-6 bg-slate-100 rounded-lg overflow-hidden flex border border-slate-200/80">
                  <div
                    className="bg-primary h-full flex items-center justify-end pr-2 text-[11px] font-semibold text-white tabular-nums"
                    style={{ width: `${subj.passPct}%` }}
                  >
                    {subj.passPct}%
                  </div>
                  <div
                    className="bg-error h-full flex items-center justify-start pl-2 text-[11px] font-semibold text-white tabular-nums"
                    style={{ width: `${subj.failPct}%` }}
                  >
                    {subj.failPct}%
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between text-[12px] text-slate-500 tabular-nums">
            <span>0%</span>
            <span>25%</span>
            <span>50%</span>
            <span>75%</span>
            <span>100%</span>
          </div>
        </article>

        {/* Cohort Retention Line Chart */}
        <article className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-[18px] font-semibold text-slate-900">
                Evolución de la Retención por Cohorte
              </h2>
              <p className="text-[12px] text-slate-500 mt-0.5">
                Tendencia porcentual de permanencia estudiantil (Cohortes 2021 – 2026)
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[12px] font-semibold text-primary tabular-nums shrink-0">
              Meta Institucional: 85.0%
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              aria-label="Gráfico de líneas de evolución de la retención por cohorte 2021 a 2026"
              className="w-full h-auto min-w-[440px]"
              role="img"
              viewBox="0 0 560 250"
            >
              <line stroke="#e2e8f0" strokeWidth="1" x1="50" x2="530" y1="30" y2="30" />
              <line stroke="#e2e8f0" strokeWidth="1" x1="50" x2="530" y1="75" y2="75" />
              <line stroke="#e2e8f0" strokeWidth="1" x1="50" x2="530" y1="120" y2="120" />
              <line stroke="#e2e8f0" strokeWidth="1" x1="50" x2="530" y1="165" y2="165" />
              <line stroke="#cbd5e1" strokeWidth="1" x1="50" x2="530" y1="210" y2="210" />

              <text fill="#64748b" fontSize="11" textAnchor="end" x="40" y="34">
                90%
              </text>
              <text fill="#64748b" fontSize="11" textAnchor="end" x="40" y="79">
                85%
              </text>
              <text fill="#64748b" fontSize="11" textAnchor="end" x="40" y="124">
                80%
              </text>
              <text fill="#64748b" fontSize="11" textAnchor="end" x="40" y="169">
                75%
              </text>
              <text fill="#64748b" fontSize="11" textAnchor="end" x="40" y="214">
                70%
              </text>

              {/* Institutional target dashed line (85%) */}
              <line
                opacity="0.7"
                stroke="#006c49"
                strokeDasharray="4 4"
                strokeWidth="1.2"
                x1="50"
                x2="530"
                y1="75"
                y2="75"
              />

              <polyline
                fill="none"
                points={polylineStr}
                stroke="#00236f"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
              />

              {svgPoints.map((pt, idx) => {
                const isLast = idx === svgPoints.length - 1;
                return (
                  <g key={pt.year}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      fill={isLast ? '#00236f' : '#ffffff'}
                      r={isLast ? 5.5 : 5}
                      stroke={isLast ? '#ffffff' : '#00236f'}
                      strokeWidth={isLast ? 2 : 2.5}
                    />
                    <text
                      fill={isLast ? '#00236f' : '#0f172a'}
                      fontSize={isLast ? '12' : '11'}
                      fontWeight={isLast ? '700' : '600'}
                      textAnchor="middle"
                      x={pt.x}
                      y={pt.y - 12}
                    >
                      {pt.val.toFixed(1)}%
                    </text>
                    <text
                      fill={isLast ? '#00236f' : '#64748b'}
                      fontSize="12"
                      fontWeight={isLast ? '600' : '400'}
                      textAnchor="middle"
                      x={pt.x}
                      y="232"
                    >
                      {pt.year}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between text-[12px] text-slate-500">
            <span>
              Crecimiento acumulado (2021–2026):{' '}
              <strong className="text-secondary font-semibold tabular-nums">
                +{cumulativeGrowth} pts
              </strong>
            </span>
            <span className="tabular-nums">
              n = {dataset.evaluatedCount.toLocaleString('es-CL')} estudiantes evaluados
            </span>
          </div>
        </article>
      </section>
    </div>
  );
};
