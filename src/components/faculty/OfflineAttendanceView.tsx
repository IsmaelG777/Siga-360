import React, { useState } from 'react';
import { FACULTY_SECTIONS } from '../../data/sigaData';
import type { OfflineAttendanceRecord } from '../../types';
import { MaterialIcon } from '../MaterialIcon';

interface OfflineAttendanceViewProps {
  selectedSectionId: string;
  onSelectSection: (sectionId: string) => void;
  records: OfflineAttendanceRecord[];
  savedOffline: boolean;
  syncedAt: string | null;
  onSetStatus: (studentId: string, status: 'present' | 'absent') => void;
  onMarkAllPresent: () => void;
  onSaveLocal: () => void;
  onSyncNow: () => void;
}

export const OfflineAttendanceView: React.FC<OfflineAttendanceViewProps> = ({
  selectedSectionId,
  onSelectSection,
  records,
  savedOffline,
  syncedAt,
  onSetStatus,
  onMarkAllPresent,
  onSaveLocal,
  onSyncNow,
}) => {
  const [offlineMode, setOfflineMode] = useState(true);
  const activeSection =
    FACULTY_SECTIONS.find((s) => s.id === selectedSectionId) ?? FACULTY_SECTIONS[0];

  const presentCount = records.filter((r) => r.status === 'present').length;
  const absentCount = records.filter((r) => r.status === 'absent').length;
  const pendingCount = records.filter((r) => r.status === null).length;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Page Title & Mode Switch */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            Registro de Asistencia Offline (Móvil)
          </h1>
          <p className="text-[13px] text-slate-600 mt-0.5">
            Captura táctil en sala con respaldo cifrado local y sincronización automática.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOfflineMode((prev) => !prev)}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-[12px] font-semibold transition-colors cursor-pointer shrink-0 ${
            offlineMode
              ? 'bg-amber-50 border-amber-200 text-amber-800'
              : 'bg-secondary-container/40 border-secondary/30 text-on-secondary-container'
          }`}
        >
          <MaterialIcon
            name={offlineMode ? 'cloud_off' : 'cloud_done'}
            className="text-[16px]"
          />
          <span>{offlineMode ? 'Sin Conexión (Offline)' : 'Señal Recuperada'}</span>
        </button>
      </div>

      {/* Amber Offline Alert Banner */}
      {offlineMode ? (
        <section className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <MaterialIcon
            name="cloud_off"
            className="text-[20px] text-amber-700 shrink-0 mt-0.5"
          />
          <p className="text-[13px] text-amber-900 leading-snug">
            <strong>Modo Offline activo</strong> — Los datos se guardan cifrados localmente y se
            sincronizarán automáticamente al recuperar la señal.
          </p>
        </section>
      ) : (
        <section className="bg-secondary-container/35 border border-secondary/25 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <MaterialIcon
              name="cloud_done"
              className="text-[20px] text-secondary shrink-0 mt-0.5"
            />
            <p className="text-[13px] text-on-secondary-fixed-variant leading-snug">
              Conectividad institucional activa. Puedes sincronizar tu registro local con SIGA 360.
            </p>
          </div>
          <button
            type="button"
            onClick={onSyncNow}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-secondary text-white text-[12px] font-semibold hover:opacity-95 transition-opacity cursor-pointer shrink-0"
          >
            <MaterialIcon name="sync" className="text-[15px]" />
            <span>Sincronizar Ahora</span>
          </button>
        </section>
      )}

      {/* Class Context Header Card */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-[16px] font-semibold text-slate-900 leading-snug">
              {activeSection.code} · {activeSection.name} — {activeSection.section}
            </h2>
            <p className="text-[13px] text-slate-500 flex items-center gap-1.5">
              <MaterialIcon name="calendar_today" className="text-[15px]" />
              <span>Miércoles, 25 de Marzo 2026 · {activeSection.room}</span>
            </p>
          </div>

          <select
            aria-label="Seleccionar sección"
            value={selectedSectionId}
            onChange={(e) => onSelectSection(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[12px] font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            {FACULTY_SECTIONS.map((sec) => (
              <option key={sec.id} value={sec.id}>
                {sec.code} ({sec.section})
              </option>
            ))}
          </select>
        </div>

        {/* Mini Counters */}
        <div className="grid grid-cols-3 gap-2.5 text-center tabular-nums">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <span className="block text-[18px] font-bold text-secondary">{presentCount}</span>
            <span className="text-[11px] font-medium text-slate-500">Presentes</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <span className="block text-[18px] font-bold text-error">{absentCount}</span>
            <span className="text-[11px] font-medium text-slate-500">Ausentes</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
            <span className="block text-[18px] font-bold text-slate-700">{pendingCount}</span>
            <span className="text-[11px] font-medium text-slate-500">Sin marcar</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onMarkAllPresent}
          className="w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-[13px] font-semibold text-primary flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <MaterialIcon name="done_all" className="text-[17px]" />
          <span>Marcar todos presentes</span>
        </button>
      </section>

      {/* Touch-Friendly Student Cards */}
      <section aria-label="Lista de estudiantes" className="space-y-3">
        {records.map((student) => {
          const isPresent = student.status === 'present';
          const isAbsent = student.status === 'absent';
          return (
            <article
              key={student.id}
              className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-slate-100 text-primary font-semibold text-[12px] flex items-center justify-center shrink-0">
                    {student.initials}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[15px] font-semibold text-slate-900 truncate">
                      {student.name}
                    </h3>
                    <span className="text-[11px] text-slate-500 tabular-nums">
                      RUT {student.rut}
                    </span>
                  </div>
                </div>

                {student.status && (
                  <span
                    className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold shrink-0 ${
                      isPresent
                        ? 'bg-secondary-container/50 text-on-secondary-container'
                        : 'bg-error-container text-on-error-container'
                    }`}
                  >
                    {isPresent ? 'Presente' : 'Ausente'}
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onSetStatus(student.id, 'present')}
                  className={`py-3 px-3 rounded-xl border text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    isPresent
                      ? 'border-secondary bg-secondary text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <MaterialIcon name="check_circle" className="text-[17px]" />
                  <span>Presente</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSetStatus(student.id, 'absent')}
                  className={`py-3 px-3 rounded-xl border text-[13px] font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    isAbsent
                      ? 'border-error bg-error text-white shadow-xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <MaterialIcon name="cancel" className="text-[17px]" />
                  <span>Ausente</span>
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {/* Bottom Save & Sync Bar */}
      <section className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex flex-col items-center gap-2.5">
        <button
          type="button"
          onClick={onSaveLocal}
          className={`w-full py-3 px-4 rounded-xl text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
            savedOffline
              ? 'bg-secondary text-white'
              : 'bg-primary hover:bg-primary-container text-white'
          }`}
        >
          <MaterialIcon
            name={savedOffline ? 'check_circle' : 'save'}
            className="text-[18px]"
          />
          <span>
            {savedOffline
              ? 'Asistencia guardada en dispositivo'
              : 'Guardar Asistencia Localmente'}
          </span>
        </button>

        <div className="flex items-center gap-2 text-[12px] font-medium text-slate-500">
          <span
            className={`w-2 h-2 rounded-full ${
              syncedAt ? 'bg-secondary' : 'bg-amber-500'
            }`}
          />
          <span>
            {syncedAt
              ? `Sincronizado con SIGA 360 (${syncedAt})`
              : savedOffline
                ? 'Guardado cifrado · Pendiente de sincronización'
                : 'Pendiente de sincronización'}
          </span>
        </div>
      </section>
    </div>
  );
};
