import React from 'react';
import { COHORT_PERFORMANCE_DATA, RETENTION_TREND_DATA } from '../../data/sigaData';
import { downloadCsv } from '../../utils/exportCsv';
import { MaterialIcon } from '../MaterialIcon';

interface CohortAnalyticsViewProps {
  mode: 'performance' | 'retention';
  onNotify: (msg: string) => void;
}

export const CohortAnalyticsView: React.FC<CohortAnalyticsViewProps> = ({ mode, onNotify }) => {
  const handleExport = () => {
    if (mode === 'performance') {
      downloadCsv(
        'Rendimiento_Cohortes_2026.csv',
        ['Carrera', 'Matriculados', 'Promedio General', '% Aprobación', '% Retención', 'Alumnos en Riesgo'],
        COHORT_PERFORMANCE_DATA.map((c) => [
          c.career,
          c.enrolled,
          c.avgGpa.toFixed(1),
          `${c.passRate}%`,
          `${c.retention}%`,
          c.atRisk,
        ])
      );
      onNotify('Reporte de rendimiento por cohorte exportado.');
    } else {
      downloadCsv(
        'Retencion_y_Matricula_2022_2026.csv',
        ['Cohorte', 'Matriculados', 'Retención 1° Año %', 'Retención 2° Año %'],
        RETENTION_TREND_DATA.map((r) => [
          r.year,
          r.enrolled,
          `${r.firstYearRetention}%`,
          `${r.secondYearRetention}%`,
        ])
      );
      onNotify('Serie histórica de retención y matrícula exportada.');
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0">
            <MaterialIcon
              name={mode === 'performance' ? 'stacked_bar_chart' : 'trending_up'}
              className="text-[26px]"
            />
          </div>
          <div>
            <h1 className="text-[24px] font-semibold text-primary tracking-tight">
              {mode === 'performance'
                ? 'Rendimiento Académico por Cohortes'
                : 'Retención Estudiantil y Evolución de Matrícula'}
            </h1>
            <p className="text-[14px] text-on-surface-variant mt-0.5">
              {mode === 'performance'
                ? 'Comparativa de aprobación, promedio ponderado y tasa de riesgo por carrera de la Facultad de Ingeniería.'
                : 'Seguimiento longitudinal de retención primer y segundo año conforme a indicadores institucionales CNA / Ley N° 21.091.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-container text-[13px] font-medium transition-colors cursor-pointer shrink-0 self-start"
        >
          <MaterialIcon name="download" className="text-[18px]" />
          <span>Exportar Serie (Excel)</span>
        </button>
      </div>

      {mode === 'performance' ? (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-5">
          <h2 className="text-[18px] font-semibold text-on-surface">
            Desempeño Comparado — Semestre 2026-I
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-surface-container-low text-on-surface-variant text-[11px] uppercase tracking-wider font-semibold">
                  <th className="py-3 px-4 rounded-l-lg">Carrera</th>
                  <th className="py-3 px-4 text-center">Matriculados</th>
                  <th className="py-3 px-4 text-center">Promedio</th>
                  <th className="py-3 px-4">Tasa Aprobación</th>
                  <th className="py-3 px-4 text-center">Retención</th>
                  <th className="py-3 px-4 rounded-r-lg text-right">Casos en Riesgo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-container text-[14px]">
                {COHORT_PERFORMANCE_DATA.map((row) => (
                  <tr key={row.career} className="hover:bg-surface-container-low/50">
                    <td className="py-4 px-4 font-semibold text-primary">{row.career}</td>
                    <td className="py-4 px-4 text-center tabular-nums">{row.enrolled}</td>
                    <td className="py-4 px-4 text-center font-bold tabular-nums text-on-surface">
                      {row.avgGpa.toFixed(1)}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-28 h-2 rounded-full bg-surface-container-high overflow-hidden">
                          <div
                            className="h-full bg-secondary rounded-full"
                            style={{ width: `${row.passRate}%` }}
                          />
                        </div>
                        <span className="text-[12px] font-semibold tabular-nums text-secondary">
                          {row.passRate}%
                        </span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-center tabular-nums font-medium">
                      {row.retention}%
                    </td>
                    <td className="py-4 px-4 text-right tabular-nums font-semibold text-error">
                      {row.atRisk}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-4">
            <h2 className="text-[18px] font-semibold text-on-surface">
              Evolución Histórica de Retención (2022–2026)
            </h2>
            <div className="space-y-4">
              {RETENTION_TREND_DATA.map((item) => (
                <div key={item.year} className="p-4 rounded-xl bg-surface-container-low space-y-2">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-semibold text-primary">{item.year}</span>
                    <span className="text-on-surface-variant tabular-nums">
                      {item.enrolled} estudiantes matriculados
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px]">
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-on-surface-variant">Retención 1° Año</span>
                        <span className="font-bold text-secondary tabular-nums">
                          {item.firstYearRetention}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                        <div
                          className="h-full bg-secondary rounded-full"
                          style={{ width: `${item.firstYearRetention}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-1">
                        <span className="text-on-surface-variant">Retención 2° Año</span>
                        <span className="font-bold text-primary tabular-nums">
                          {item.secondYearRetention}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-surface-container-highest overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full"
                          style={{ width: `${item.secondYearRetention}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <h2 className="text-[18px] font-semibold text-on-surface">Impacto de Tutorías CARA</h2>
              <p className="text-[13px] text-on-surface-variant leading-relaxed">
                Desde la puesta en marcha del Motor de Alertas Tempranas, la retención de primer año aumentó en <strong className="text-secondary">+8.8 puntos porcentuales</strong> respecto a la cohorte 2022.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-surface-container-low space-y-2">
              <div className="text-[12px] text-on-surface-variant">Meta Institucional 2026</div>
              <div className="text-[30px] font-bold text-primary tabular-nums">92.0%</div>
              <div className="text-[12px] text-secondary font-medium">
                Proyección actual: 91.2% (A 0.8 pts de la meta)
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
