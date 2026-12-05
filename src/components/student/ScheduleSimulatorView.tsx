import React, { useMemo, useState } from 'react';
import { SIMULATOR_COURSES } from '../../data/sigaData';
import type { ScheduleDraft, SimBlock, SimDay, SimulatorCourse } from '../../types';
import { MaterialIcon } from '../MaterialIcon';

interface ScheduleSimulatorViewProps {
  drafts: ScheduleDraft[];
  activeDraftId: string;
  onSelectDraft: (draftId: string) => void;
  onToggleCourseInDraft: (draftId: string, courseId: string) => void;
  onCreateDraft: () => void;
  onSaveDraft: (draftId: string) => void;
}

const SIM_DAYS: { key: SimDay; label: string }[] = [
  { key: 'Lun', label: 'Lunes' },
  { key: 'Mar', label: 'Martes' },
  { key: 'Mié', label: 'Miércoles' },
  { key: 'Jue', label: 'Jueves' },
  { key: 'Vie', label: 'Viernes' },
  { key: 'Sáb', label: 'Sábado' },
];

const SIM_BLOCKS: SimBlock[] = [
  '08:30 - 10:00',
  '10:15 - 11:45',
  '12:00 - 13:30',
  '14:30 - 16:00',
  '16:15 - 17:45',
  '18:00 - 19:30',
];

const DAY_FULL_NAME: Record<SimDay, string> = {
  Lun: 'Lunes',
  Mar: 'Martes',
  Mié: 'Miércoles',
  Jue: 'Jueves',
  Vie: 'Viernes',
  Sáb: 'Sábado',
};

export const ScheduleSimulatorView: React.FC<ScheduleSimulatorViewProps> = ({
  drafts,
  activeDraftId,
  onSelectDraft,
  onToggleCourseInDraft,
  onCreateDraft,
  onSaveDraft,
}) => {
  const [search, setSearch] = useState('');
  const [jornada, setJornada] = useState<'Todas' | 'Diurna' | 'Vespertina'>('Todas');
  const [campus, setCampus] = useState<'Todos' | 'Campus Central' | 'Sede Sur'>('Todos');

  const activeDraft = drafts.find((d) => d.id === activeDraftId) ?? drafts[0];

  const selectedCourses = useMemo(
    () =>
      SIMULATOR_COURSES.filter((c) => activeDraft.courseIds.includes(c.id)),
    [activeDraft]
  );

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SIMULATOR_COURSES.filter((c) => {
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.professor.toLowerCase().includes(q);
      const matchesJornada = jornada === 'Todas' || c.jornada === jornada;
      const matchesCampus = campus === 'Todos' || c.campus === campus;
      return matchesQuery && matchesJornada && matchesCampus;
    });
  }, [search, jornada, campus]);

  const cellMap = useMemo(() => {
    const map = new Map<string, { course: SimulatorCourse; room: string }[]>();
    selectedCourses.forEach((course) => {
      course.slots.forEach((slot) => {
        const key = `${slot.day}|${slot.block}`;
        const existing = map.get(key) ?? [];
        existing.push({ course, room: slot.room });
        map.set(key, existing);
      });
    });
    return map;
  }, [selectedCourses]);

  const conflicts = useMemo(() => {
    const items: {
      day: SimDay;
      block: SimBlock;
      courses: SimulatorCourse[];
    }[] = [];
    cellMap.forEach((entries, key) => {
      if (entries.length > 1) {
        const [day, block] = key.split('|') as [SimDay, SimBlock];
        items.push({
          day,
          block,
          courses: entries.map((e) => e.course),
        });
      }
    });
    return items;
  }, [cellMap]);

  const totalCredits = selectedCourses.reduce((sum, c) => sum + c.credits, 0);

  return (
    <div className="space-y-6">
      {/* Header & Draft Tabs */}
      <section className="space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-[24px] font-bold text-slate-900 tracking-tight">
              Simulador de Horarios
            </h1>
            <p className="text-[14px] text-slate-600 mt-1">
              Planifica y valida tus combinaciones de asignaturas sin topes horarios antes de la inscripción oficial.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline-flex items-center px-3 py-2 rounded-xl bg-white border border-slate-200/80 text-[12px] font-medium text-slate-600 tabular-nums">
              {totalCredits} SCT simulados
            </span>
            <button
              type="button"
              onClick={() => onSaveDraft(activeDraft.id)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <MaterialIcon name="save" className="text-[17px]" />
              <span>Guardar Borrador</span>
            </button>
          </div>
        </div>

        {/* Drafts Tabs Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-b border-slate-200">
          <div className="flex items-center gap-1 overflow-x-auto" role="tablist" aria-label="Borradores guardados">
            {drafts.map((draft) => {
              const isSelected = draft.id === activeDraft.id;
              return (
                <button
                  key={draft.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectDraft(draft.id)}
                  className={`px-4 py-2.5 text-[13px] border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'text-primary font-bold border-primary'
                      : 'text-slate-500 hover:text-slate-900 font-medium border-transparent'
                  }`}
                >
                  {draft.name}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onCreateDraft}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 mb-2 rounded-xl bg-white border border-slate-200/80 text-slate-700 text-[12px] font-semibold hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <MaterialIcon name="add" className="text-[15px]" />
            <span>Nuevo Borrador</span>
          </button>
        </div>
      </section>

      {/* 12-Column Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Panel: Course Finder */}
        <div className="lg:col-span-4 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-slate-900">
              Buscador de Asignaturas
            </h2>
            <span className="text-[12px] font-medium text-slate-500 tabular-nums">
              {filteredCourses.length} {filteredCourses.length === 1 ? 'sección' : 'secciones'}
            </span>
          </div>

          <div className="relative flex items-center">
            <MaterialIcon
              name="search"
              className="text-[18px] text-slate-400 absolute left-3.5 pointer-events-none"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar asignatura o código..."
              className="w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[13px] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-xl">
              {(['Todas', 'Diurna', 'Vespertina'] as const).map((j) => (
                <button
                  key={j}
                  type="button"
                  onClick={() => setJornada(j)}
                  className={`py-1.5 px-2 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                    jornada === j
                      ? 'bg-white text-primary font-semibold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {j}
                </button>
              ))}
            </div>

            <select
              aria-label="Filtrar por Campus"
              value={campus}
              onChange={(e) =>
                setCampus(e.target.value as 'Todos' | 'Campus Central' | 'Sede Sur')
              }
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-[13px] text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="Todos">Todos los Campus</option>
              <option value="Campus Central">Campus Central</option>
              <option value="Sede Sur">Sede Sur</option>
            </select>
          </div>

          <div className="flex flex-col gap-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredCourses.length === 0 ? (
              <div className="p-6 text-center rounded-xl bg-slate-50 border border-slate-200/70 text-[13px] text-slate-500">
                No se encontraron asignaturas con los filtros seleccionados.
              </div>
            ) : (
              filteredCourses.map((course) => {
                const isSelected = activeDraft.courseIds.includes(course.id);
                const seatBadgeClass =
                  course.seatStatus === 'Cupos disponibles'
                    ? 'bg-secondary-container/50 text-on-secondary-container'
                    : course.seatStatus === 'Pocos cupos'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-error-container text-on-error-container';

                return (
                  <article
                    key={course.id}
                    className={`p-4 rounded-xl border transition-colors flex flex-col gap-2.5 ${
                      isSelected
                        ? 'border-primary/30 bg-primary-fixed/15'
                        : 'border-slate-200/80 bg-white hover:bg-slate-50/70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[12px] font-bold text-primary tabular-nums">
                            {course.code}
                          </span>
                          <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded-md tabular-nums">
                            {course.section}
                          </span>
                        </div>
                        <h3 className="text-[14px] font-semibold text-slate-900 leading-snug mt-0.5">
                          {course.name}
                        </h3>
                      </div>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-lg text-[11px] font-semibold shrink-0 ${seatBadgeClass}`}
                      >
                        {course.seatStatus}
                      </span>
                    </div>

                    <div className="flex flex-col gap-1 text-[12px] text-slate-600">
                      <div className="flex items-center gap-1.5 tabular-nums">
                        <MaterialIcon name="schedule" className="text-[15px] text-slate-400" />
                        <span>{course.scheduleText}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MaterialIcon name="location_on" className="text-[15px] text-slate-400" />
                        <span>{course.location}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MaterialIcon name="person" className="text-[15px] text-slate-400" />
                        <span>{course.professor}</span>
                      </div>
                    </div>

                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onToggleCourseInDraft(activeDraft.id, course.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] font-semibold transition-colors cursor-pointer ${
                          isSelected
                            ? 'border border-error/40 text-error bg-white hover:bg-error-container/30'
                            : 'bg-primary text-white hover:bg-primary-container'
                        }`}
                      >
                        <MaterialIcon name={isSelected ? 'close' : 'add'} className="text-[15px]" />
                        <span>{isSelected ? 'Quitar del horario' : 'Agregar al horario'}</span>
                      </button>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </div>

        {/* Right Panel: Weekly Schedule Grid */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {conflicts.length > 0 ? (
            <div
              role="alert"
              className="p-4 rounded-2xl bg-error-container/40 border border-error/30 flex items-start gap-3"
            >
              <MaterialIcon name="warning" className="text-[20px] text-error shrink-0 mt-0.5" />
              <div className="flex flex-col gap-0.5">
                <span className="text-[14px] font-semibold text-on-error-container">
                  Tope de horario detectado
                </span>
                {conflicts.map((conf) => (
                  <p
                    key={`${conf.day}-${conf.block}`}
                    className="text-[13px] text-on-error-container tabular-nums"
                  >
                    <strong>
                      {conf.courses[1].code} ({conf.courses[1].section})
                    </strong>{' '}
                    se solapa con{' '}
                    <strong>
                      {conf.courses[0].code} ({conf.courses[0].section})
                    </strong>{' '}
                    el {DAY_FULL_NAME[conf.day]} {conf.block} hrs.
                  </p>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-secondary-container/30 border border-secondary/20 flex items-center gap-3">
              <MaterialIcon name="check_circle" className="text-[20px] text-secondary shrink-0" />
              <p className="text-[13px] font-medium text-on-secondary-fixed-variant">
                Combinación válida sin topes horarios detectados. Lista para guardar o confirmar en inscripción.
              </p>
            </div>
          )}

          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MaterialIcon name="calendar_month" className="text-[19px] text-primary" />
                <h2 className="text-[16px] font-semibold text-slate-900">
                  Grilla Semanal — {activeDraft.name}
                </h2>
              </div>
              <div className="flex items-center gap-4 text-[12px] font-medium text-slate-600 tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary" />
                  {selectedCourses.length} asignaturas
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      conflicts.length > 0 ? 'bg-error' : 'bg-secondary'
                    }`}
                  />
                  {conflicts.length} {conflicts.length === 1 ? 'tope' : 'topes'}
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[740px]">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200/80">
                    <th className="w-28 py-3 px-3 text-left text-[12px] font-semibold text-slate-500 border-r border-slate-200/80">
                      Hora
                    </th>
                    {SIM_DAYS.map((day) => (
                      <th
                        key={day.key}
                        className="py-3 px-3 text-center text-[12px] font-semibold text-slate-700 border-r last:border-r-0 border-slate-200/80"
                      >
                        {day.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80">
                  {SIM_BLOCKS.map((block) => (
                    <tr key={block} className="h-24">
                      <td className="px-3 py-2 text-[12px] font-medium text-slate-500 bg-slate-50/60 border-r border-slate-200/80 align-top tabular-nums whitespace-nowrap">
                        {block}
                      </td>
                      {SIM_DAYS.map((day) => {
                        const entries = cellMap.get(`${day.key}|${block}`) ?? [];
                        const isConflict = entries.length > 1;
                        const single = entries.length === 1 ? entries[0] : null;

                        if (isConflict) {
                          return (
                            <td
                              key={day.key}
                              className="p-1.5 border-r last:border-r-0 border-slate-200/80 align-top bg-error-container/15"
                            >
                              <div className="h-full p-2 rounded-xl bg-error-container/50 border-2 border-dashed border-error flex flex-col justify-between gap-1">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="text-[11px] font-bold text-on-error-container tabular-nums truncate">
                                    {entries.map((e) => e.course.code).join(' / ')}
                                  </span>
                                  <span className="px-1.5 py-0.5 rounded bg-error text-white text-[10px] font-semibold leading-none shrink-0">
                                    Tope
                                  </span>
                                </div>
                                <p className="text-[11px] font-medium text-on-error-container leading-tight line-clamp-2">
                                  {entries.map((e) => e.course.shortName).join(' / ')}
                                </p>
                                <span className="text-[10px] text-on-error-container tabular-nums">
                                  {entries.map((e) => e.course.section.replace('Sec. ', '')).join(' & ')}
                                </span>
                              </div>
                            </td>
                          );
                        }

                        if (single) {
                          const toneClass =
                            single.course.tone === 'primary'
                              ? 'bg-primary-fixed/40 border-primary/25 text-primary'
                              : single.course.tone === 'secondary'
                                ? 'bg-secondary-container/35 border-secondary/25 text-on-secondary-fixed-variant'
                                : 'bg-slate-100 border-slate-300 text-primary';

                          return (
                            <td
                              key={day.key}
                              className="p-1.5 border-r last:border-r-0 border-slate-200/80 align-top"
                            >
                              <div
                                className={`h-full p-2 rounded-xl border flex flex-col justify-between ${toneClass}`}
                              >
                                <div>
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="text-[11px] font-bold tabular-nums">
                                      {single.course.code}
                                    </span>
                                    <span className="text-[10px] font-semibold tabular-nums opacity-80">
                                      {single.course.section.replace('Sec. ', '')}
                                    </span>
                                  </div>
                                  <p className="text-[12px] text-slate-900 font-medium leading-tight mt-0.5">
                                    {single.course.shortName}
                                  </p>
                                </div>
                                <span className="text-[10px] text-slate-500">
                                  {single.room}
                                </span>
                              </div>
                            </td>
                          );
                        }

                        return (
                          <td
                            key={day.key}
                            className="p-1.5 border-r last:border-r-0 border-slate-200/80"
                          />
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
