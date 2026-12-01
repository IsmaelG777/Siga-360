import React, { useMemo, useState } from 'react';
import { BASE_ENROLLED_SLOTS } from '../../data/sigaData';
import type { CourseSection, ScheduleSlot } from '../../types';
import { MaterialIcon } from '../MaterialIcon';

interface CourseEnrollmentViewProps {
  courses: CourseSection[];
  onToggleEnroll: (courseId: string) => void;
  showConfirmModal: boolean;
  onCloseConfirmModal: () => void;
  onFinalizeEnrollment: () => void;
  confirmedFolio: string | null;
}

type FilterType = 'all' | 'available' | 'no-conflict' | 'mandatory' | 'elective';

const DAYS: ScheduleSlot['day'][] = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'];
const TIMES: ScheduleSlot['time'][] = ['08:30', '10:15', '12:00', '14:00', '15:45'];
const BASE_CREDITS = 10; // INF-201 (5 SCT) + ING-102 (5 SCT)
const MAX_CREDITS = 30;

export const CourseEnrollmentView: React.FC<CourseEnrollmentViewProps> = ({
  courses,
  onToggleEnroll,
  showConfirmModal,
  onCloseConfirmModal,
  onFinalizeEnrollment,
  confirmedFolio,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return courses.filter((c) => {
      const matchesSearch =
        !q ||
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.professor.toLowerCase().includes(q);

      if (!matchesSearch) return false;
      if (filter === 'available') return c.status === 'available';
      if (filter === 'no-conflict') return c.status !== 'conflict';
      if (filter === 'mandatory') return c.type === 'mandatory';
      if (filter === 'elective') return c.type === 'elective';
      return true;
    });
  }, [courses, searchQuery, filter]);

  const enrolledCourses = useMemo(() => courses.filter((c) => c.enrolled), [courses]);

  const enrolledCredits = useMemo(
    () => BASE_CREDITS + enrolledCourses.reduce((acc, c) => acc + c.credits, 0),
    [enrolledCourses]
  );

  const creditPct = Math.min(100, Math.round((enrolledCredits / MAX_CREDITS) * 100));

  const activeSlots = useMemo(() => {
    const allSlots: ScheduleSlot[] = [...BASE_ENROLLED_SLOTS];
    enrolledCourses.forEach((course) => {
      allSlots.push(...course.slots);
    });
    return allSlots;
  }, [enrolledCourses]);

  const getSlotContent = (day: ScheduleSlot['day'], time: ScheduleSlot['time']) =>
    activeSlots.find((s) => s.day === day && s.time === time);

  const filterButtons: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'Todas' },
    { key: 'available', label: 'Con cupos' },
    { key: 'no-conflict', label: 'Sin tope horario' },
    { key: 'mandatory', label: 'Obligatorias' },
    { key: 'elective', label: 'Electivos' },
  ];

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6 min-w-0">
          {/* Search & Quick Filters */}
          <section className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col gap-4">
            <div className="relative flex items-center w-full">
              <MaterialIcon
                name="search"
                className="absolute left-3.5 text-slate-400 text-[18px] pointer-events-none"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por código, nombre de asignatura o docente..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-900 placeholder:text-slate-400 rounded-xl text-[14px] focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {filterButtons.map((btn) => {
                const active = filter === btn.key;
                return (
                  <button
                    key={btn.key}
                    type="button"
                    onClick={() => setFilter(btn.key)}
                    className={`px-3.5 py-1.5 rounded-lg text-[12px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-primary text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                    }`}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Available Sections Table */}
          <section className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-semibold text-on-surface">Asignaturas Disponibles</h2>
              <span className="text-[12px] font-medium text-on-surface-variant tabular-nums">
                {filteredCourses.length} {filteredCourses.length === 1 ? 'sección encontrada' : 'secciones encontradas'}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low text-on-surface-variant">
                    <th className="py-2.5 px-4 rounded-l-lg text-[12px] font-medium">Código</th>
                    <th className="py-2.5 px-4 text-[12px] font-medium">Nombre del ramo</th>
                    <th className="py-2.5 px-4 text-[12px] font-medium">Horario</th>
                    <th className="py-2.5 px-4 text-[12px] font-medium">Cupos disponibles</th>
                    <th className="py-2.5 px-4 rounded-r-lg text-[12px] font-medium text-right">
                      Acción
                    </th>
                  </tr>
                </thead>
                <tbody className="text-[14px] text-on-surface divide-y divide-surface-container-low">
                  {filteredCourses.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-on-surface-variant text-[13px]">
                        No se encontraron asignaturas que coincidan con los filtros actuales.
                      </td>
                    </tr>
                  ) : (
                    filteredCourses.map((course) => {
                      const isBlocked = course.status !== 'available';
                      const isLowSeats = course.seatsAvailable <= 5 && !isBlocked;
                      const seatsDisplay = `${String(course.seatsAvailable).padStart(2, '0')}/${course.seatsTotal}`;

                      return (
                        <tr
                          key={course.id}
                          className={
                            isBlocked
                              ? 'bg-surface-container-low/30'
                              : 'hover:bg-surface-container-low/60 transition-colors'
                          }
                        >
                          <td
                            className={`py-4 px-4 text-[14px] font-medium font-mono tabular-nums whitespace-nowrap ${
                              isBlocked ? 'text-on-surface-variant' : 'text-primary'
                            }`}
                          >
                            {course.code}
                          </td>
                          <td className="py-4 px-4 min-w-[200px]">
                            <div className="text-[14px] font-medium text-on-surface">{course.name}</div>
                            <div className="text-[12px] text-on-surface-variant">
                              {course.section} · {course.credits} SCT
                            </div>
                          </td>
                          <td className="py-4 px-4 text-[12px] text-on-surface-variant tabular-nums whitespace-nowrap">
                            {course.scheduleLabel}
                          </td>
                          <td className="py-4 px-4 whitespace-nowrap">
                            {isBlocked ? (
                              <div className="flex flex-col items-start gap-1">
                                <span className="text-[12px] font-medium text-on-surface-variant tabular-nums">
                                  {seatsDisplay}
                                </span>
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-error-container text-on-error-container text-[11px] font-semibold">
                                  <MaterialIcon
                                    name={course.status === 'conflict' ? 'schedule' : 'lock'}
                                    className="text-[14px]"
                                  />
                                  <span>{course.blockReason}</span>
                                </span>
                              </div>
                            ) : (
                              <span
                                className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[12px] font-semibold tabular-nums ${
                                  isLowSeats
                                    ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
                                    : 'bg-secondary-container text-on-secondary-container'
                                }`}
                              >
                                {course.seatsAvailable}/{course.seatsTotal}
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-right whitespace-nowrap">
                            {isBlocked ? (
                              <button
                                type="button"
                                disabled
                                className="px-4 py-1.5 rounded-xl bg-surface-container-high text-on-surface-variant opacity-60 cursor-not-allowed text-[12px] font-medium"
                              >
                                Agregar
                              </button>
                            ) : course.enrolled ? (
                              <button
                                type="button"
                                onClick={() => onToggleEnroll(course.id)}
                                className="inline-flex items-center gap-1 px-4 py-1.5 rounded-xl bg-secondary-container text-on-secondary-container hover:opacity-90 text-[12px] font-semibold transition-colors cursor-pointer"
                              >
                                <MaterialIcon name="check" className="text-[16px]" />
                                <span>Agregado</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => onToggleEnroll(course.id)}
                                className="px-4 py-1.5 rounded-xl bg-primary text-on-primary hover:bg-primary-container text-[12px] font-medium transition-colors cursor-pointer"
                              >
                                Agregar
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right Column (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-6 min-w-0">
          {/* Weekly Schedule Grid */}
          <section className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-slate-900">Mi Horario Seleccionado</h2>
              <MaterialIcon name="calendar_month" className="text-primary text-[19px]" />
            </div>

            <div className="grid grid-cols-6 gap-1 text-center">
              <div className="py-1" />
              {DAYS.map((day) => (
                <div key={day} className="py-1 text-[11px] font-semibold text-on-surface-variant">
                  {day}
                </div>
              ))}

              {TIMES.map((time) => (
                <React.Fragment key={time}>
                  <div className="py-2.5 text-[11px] font-semibold text-on-surface-variant tabular-nums flex items-center justify-end pr-1">
                    {time}
                  </div>
                  {DAYS.map((day) => {
                    const slot = getSlotContent(day, time);
                    return slot ? (
                      <div
                        key={`${day}-${time}`}
                        className="p-1 bg-primary-fixed text-on-primary-fixed rounded-lg flex flex-col justify-center items-center min-h-[44px]"
                      >
                        <span className="text-[10px] font-bold tabular-nums leading-tight">
                          {slot.code}
                        </span>
                        <span className="text-[10px] opacity-80 leading-tight">{slot.room}</span>
                      </div>
                    ) : (
                      <div
                        key={`${day}-${time}`}
                        className="p-1 bg-surface-container-low rounded-lg min-h-[44px]"
                      />
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </section>

          {/* Credits Counter & Notice */}
          <section className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[14px] font-medium text-slate-900">Créditos inscritos</span>
                <span className="text-[16px] font-semibold text-primary tabular-nums">
                  {enrolledCredits} / {MAX_CREDITS} SCT
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${creditPct}%` }}
                />
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-4 rounded-xl bg-slate-50 border border-slate-100 text-slate-700">
              <MaterialIcon name="info" className="text-primary text-[18px] shrink-0 mt-0.5" />
              <p className="text-[12px] text-slate-600 leading-relaxed">
                {confirmedFolio
                  ? `Inscripción confirmada bajo folio ${confirmedFolio}. Puedes modificar tu carga hasta el 14 de Marzo.`
                  : 'Al confirmar tu inscripción, se enviará el comprobante oficial a tu correo institucional.'}
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-xl shadow-xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <MaterialIcon name="verified" className="text-secondary text-[24px]" filled />
                <h3 className="text-[18px] font-semibold text-primary">
                  Confirmar Inscripción Semestre 2026-2
                </h3>
              </div>
              <button
                type="button"
                onClick={onCloseConfirmModal}
                className="w-8 h-8 rounded-lg hover:bg-surface-container flex items-center justify-center text-on-surface-variant cursor-pointer"
              >
                <MaterialIcon name="close" className="text-[20px]" />
              </button>
            </div>

            <div className="bg-surface-container-low rounded-xl p-4 space-y-2 text-[13px]">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Estudiante:</span>
                <span className="font-semibold text-on-surface">Camila Mendoza (20.482.914-K)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Créditos totales inscritos:</span>
                <span className="font-semibold text-primary tabular-nums">
                  {enrolledCredits} / {MAX_CREDITS} SCT
                </span>
              </div>
              <div className="pt-2 border-t border-outline-variant/40">
                <span className="text-[12px] font-semibold text-on-surface-variant block mb-1.5">
                  Asignaturas en carga académica:
                </span>
                <ul className="space-y-1 text-[12px] text-on-surface">
                  <li>· INF-201 Programación Orientada a Objetos (Base) — 5 SCT</li>
                  <li>· ING-102 Inglés Técnico II (Base) — 5 SCT</li>
                  {enrolledCourses.map((c) => (
                    <li key={c.id}>
                      · {c.code} {c.name} — {c.credits} SCT
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onCloseConfirmModal}
                className="px-4 py-2 rounded-xl bg-surface-container-low text-on-surface text-[13px] font-medium cursor-pointer"
              >
                Seguir Editando
              </button>
              <button
                type="button"
                onClick={onFinalizeEnrollment}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary hover:bg-primary-container text-[13px] font-semibold cursor-pointer"
              >
                Emitir Comprobante Oficial
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
