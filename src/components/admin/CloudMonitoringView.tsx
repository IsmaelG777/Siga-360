import React, { useMemo, useState } from 'react';
import type { WormAuditLog } from '../../types';
import { downloadCsv } from '../../utils/exportCsv';
import { MaterialIcon } from '../MaterialIcon';

interface CloudMonitoringViewProps {
  section:
    | 'monitoreo-cloud'
    | 'logs-auditoria-worm'
    | 'seguridad-y-accesos'
    | 'configuracion-ti';
  logs: WormAuditLog[];
  onNotify: (msg: string) => void;
}

const ACTION_BADGE: Record<WormAuditLog['actionTone'], string> = {
  primary: 'bg-primary-fixed text-on-primary-fixed-variant',
  secondary: 'bg-secondary-container/60 text-on-secondary-container',
  neutral: 'bg-slate-100 text-slate-700',
  amber: 'bg-amber-100 text-amber-800',
};

export const CloudMonitoringView: React.FC<CloudMonitoringViewProps> = ({
  section,
  logs,
  onNotify,
}) => {
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState<string>('Todos');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    'worm-1': true,
  });
  const [lastSync, setLastSync] = useState('14:32:08 UTC-3');

  // Security & Settings states
  const [policies, setPolicies] = useState({
    samlStrict: true,
    tls13Only: true,
    wormLock: true,
    bruteForceShield: true,
    offlineEncryption: true,
  });
  const [clusterSettings, setClusterSettings] = useState({
    minNodes: '8',
    maxNodes: '16',
    cpuScaleThreshold: '75',
    retentionYears: '7',
    maintenanceWindow: 'Domingos 02:00 - 04:00 CLT',
  });

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((row) => {
      const matchesAction = actionFilter === 'Todos' || row.action === actionFilter;
      const matchesQuery =
        !q ||
        row.rut.toLowerCase().includes(q) ||
        row.action.toLowerCase().includes(q) ||
        row.ip.toLowerCase().includes(q) ||
        row.timestamp.toLowerCase().includes(q) ||
        row.module.toLowerCase().includes(q);
      return matchesAction && matchesQuery;
    });
  }, [logs, search, actionFilter]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleExportLogs = () => {
    downloadCsv(
      'Logs_Auditoria_WORM_SIGA360.csv',
      ['Fecha/Hora', 'RUT Usuario', 'Acción', 'IP', 'SHA-256', 'Nodo', 'Módulo', 'Bloque'],
      filteredLogs.map((l) => [
        l.timestamp,
        l.rut,
        l.action,
        l.ip,
        l.sha256,
        l.node,
        l.module,
        l.block,
      ])
    );
    onNotify('Registro inalterable WORM exportado en formato CSV.');
  };

  const handleRefreshTelemetry = () => {
    const now = new Date();
    const formatted = `${now.toLocaleTimeString('es-CL', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })} UTC-3`;
    setLastSync(formatted);
    onNotify('Telemetría de infraestructura actualizada.');
  };

  const renderAuditTable = (showFilterBar: boolean) => (
    <section
      id="audit-logs"
      className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden flex flex-col"
    >
      <div className="p-6 border-b border-slate-200/80 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-[18px] font-semibold text-slate-900">
            Logs de Auditoría Inalterables
          </h2>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 text-[12px] font-medium">
            <MaterialIcon name="lock" className="text-[14px]" />
            <span>WORM · Solo Lectura</span>
          </span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full lg:w-auto">
          <div className="relative flex items-center w-full sm:w-72">
            <MaterialIcon
              name="search"
              className="text-[17px] text-slate-400 absolute left-3.5 pointer-events-none"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por RUT, acción o IP..."
              className="w-full pl-10 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-[13px] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
            />
          </div>
          <button
            type="button"
            onClick={handleExportLogs}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-[12px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <MaterialIcon name="download" className="text-[15px]" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {showFilterBar && (
        <div className="px-6 py-3 bg-slate-50/70 border-b border-slate-200/80 flex flex-wrap items-center gap-1.5">
          {[
            'Todos',
            'Cierre de Acta',
            'Emisión Certificado QR',
            'Inicio de Sesión SSO',
            'Sincronización Offline',
          ].map((act) => (
            <button
              key={act}
              type="button"
              onClick={() => setActionFilter(act)}
              className={`px-3 py-1 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                actionFilter === act
                  ? 'bg-primary text-white font-semibold'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {act}
            </button>
          ))}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200/80 text-[12px] font-semibold text-slate-500">
              <th className="py-3 px-6" scope="col">
                Fecha/Hora
              </th>
              <th className="py-3 px-6" scope="col">
                RUT Usuario
              </th>
              <th className="py-3 px-6" scope="col">
                Acción
              </th>
              <th className="py-3 px-6" scope="col">
                Dirección IP
              </th>
              <th className="py-3 px-6 text-right" scope="col">
                Detalle
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 text-[13px]">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 px-6 text-center text-slate-500">
                  No se encontraron registros WORM para la búsqueda ingresada.
                </td>
              </tr>
            ) : (
              filteredLogs.map((row) => {
                const isExpanded = !!expandedIds[row.id];
                return (
                  <React.Fragment key={row.id}>
                    <tr
                      className={`transition-colors ${
                        isExpanded
                          ? 'bg-slate-50/90'
                          : 'hover:bg-slate-50/60'
                      }`}
                    >
                      <td className="py-3.5 px-6 tabular-nums text-slate-600 whitespace-nowrap">
                        {row.timestamp}
                      </td>
                      <td className="py-3.5 px-6 tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                        {row.rut}
                      </td>
                      <td className="py-3.5 px-6">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-lg text-[12px] font-medium ${ACTION_BADGE[row.actionTone]}`}
                        >
                          {row.action}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 tabular-nums text-slate-600 whitespace-nowrap">
                        {row.ip}
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-label={
                            isExpanded
                              ? 'Contraer detalle técnico'
                              : 'Expandir detalle técnico'
                          }
                          onClick={() => toggleExpand(row.id)}
                          className={`p-1.5 rounded-lg hover:bg-slate-200/70 transition-colors cursor-pointer ${
                            isExpanded ? 'text-primary' : 'text-slate-500'
                          }`}
                        >
                          <MaterialIcon
                            name="expand_more"
                            className={`text-[18px] transition-transform duration-150 ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr className="bg-slate-50/80">
                        <td
                          colSpan={5}
                          className="px-6 py-4 border-t border-slate-200/80"
                        >
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-white rounded-xl border border-slate-200/80">
                            <div className="flex flex-col gap-1">
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                HASH SHA-256
                              </span>
                              <span className="text-[12px] text-slate-900 tabular-nums break-all font-mono">
                                {row.sha256}
                              </span>
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                NODO CLOUD
                              </span>
                              <span className="text-[12px] text-slate-900 tabular-nums">
                                {row.node}
                              </span>
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                MÓDULO DE ORIGEN
                              </span>
                              <span className="text-[12px] text-slate-900">
                                {row.module}
                              </span>
                            </div>
                            <div className="flex flex-col gap-1">
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                                FIRMA DE INTEGRIDAD WORM
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-[12px] text-secondary font-semibold tabular-nums">
                                <MaterialIcon name="verified" className="text-[15px]" />
                                <span>Verificada · {row.block}</span>
                              </span>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );

  if (section === 'logs-auditoria-worm') {
    return (
      <div className="space-y-6">
        <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-[24px] font-bold text-slate-900 tracking-tight">
              Logs de Auditoría WORM
            </h1>
            <p className="text-[14px] text-slate-600 mt-0.5">
              Registro criptográfico de solo lectura con verificación SHA-256 por evento crítico.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onNotify(
                `Cadena de ${logs.length} bloques WORM verificada sin alteraciones.`
              )
            }
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white hover:bg-primary-container text-[13px] font-semibold transition-colors cursor-pointer self-start md:self-auto"
          >
            <MaterialIcon name="verified_user" className="text-[17px]" />
            <span>Verificar Integridad WORM</span>
          </button>
        </section>

        {renderAuditTable(true)}
      </div>
    );
  }

  if (section === 'seguridad-y-accesos') {
    return (
      <div className="space-y-6">
        <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-[24px] font-bold text-slate-900 tracking-tight">
              Seguridad y Accesos Institucionales
            </h1>
            <p className="text-[14px] text-slate-600 mt-0.5">
              Políticas de federación SAML 2.0, cifrado de transporte y protección de sesiones.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onNotify('Políticas de seguridad institucional aplicadas al clúster.')
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white hover:bg-primary-container text-[13px] font-semibold transition-colors cursor-pointer self-start md:self-auto"
          >
            <MaterialIcon name="save" className="text-[17px]" />
            <span>Guardar Políticas</span>
          </button>
        </section>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            {
              key: 'samlStrict' as const,
              title: 'Federación SSO SAML 2.0 Estricta',
              desc: 'Exige aserciones firmadas SHA-256 para estudiantes, docentes y directores.',
            },
            {
              key: 'tls13Only' as const,
              title: 'Protocolo TLS 1.3 Obligatorio',
              desc: 'Rechaza conexiones heredadas TLS 1.0/1.1 en APIs académicas y móviles.',
            },
            {
              key: 'wormLock' as const,
              title: 'Bloqueo Inalterable WORM (7 años)',
              desc: 'Impide la modificación o eliminación de actas firmadas y logs de auditoría.',
            },
            {
              key: 'bruteForceShield' as const,
              title: 'Protección ante Intentos Fallidos',
              desc: 'Bloqueo temporal automático tras 5 intentos fallidos consecutivos en SSO.',
            },
            {
              key: 'offlineEncryption' as const,
              title: 'Cifrado Local Asistencia Offline',
              desc: 'Almacenamiento cifrado AES-256 en dispositivos móviles docentes sin red.',
            },
          ].map((item) => {
            const enabled = policies[item.key];
            return (
              <div
                key={item.key}
                className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <h2 className="text-[15px] font-semibold text-slate-900">
                    {item.title}
                  </h2>
                  <p className="text-[13px] text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() =>
                    setPolicies((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                  }
                  className={`px-3 py-1.5 rounded-xl text-[12px] font-semibold shrink-0 transition-colors cursor-pointer ${
                    enabled
                      ? 'bg-secondary-container/60 text-on-secondary-container'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {enabled ? 'Activo' : 'Inactivo'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (section === 'configuracion-ti') {
    return (
      <div className="space-y-6">
        <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-slate-200/80">
          <div>
            <h1 className="text-[24px] font-bold text-slate-900 tracking-tight">
              Configuración de Infraestructura Cloud
            </h1>
            <p className="text-[14px] text-slate-600 mt-0.5">
              Parámetros de autoescalado y retención del clúster UPS-PROD-01 (us-east-1).
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onNotify('Configuración del clúster UPS-PROD-01 guardada correctamente.')
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white hover:bg-primary-container text-[13px] font-semibold transition-colors cursor-pointer self-start md:self-auto"
          >
            <MaterialIcon name="save" className="text-[17px]" />
            <span>Guardar Configuración</span>
          </button>
        </section>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
              Nodos mínimos activos
            </label>
            <input
              type="number"
              value={clusterSettings.minNodes}
              onChange={(e) =>
                setClusterSettings((p) => ({ ...p, minNodes: e.target.value }))
              }
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[14px] tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
              Límite máximo de autoescalado (nodos)
            </label>
            <input
              type="number"
              value={clusterSettings.maxNodes}
              onChange={(e) =>
                setClusterSettings((p) => ({ ...p, maxNodes: e.target.value }))
              }
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[14px] tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
              Umbral de CPU para escalado automático (%)
            </label>
            <input
              type="number"
              value={clusterSettings.cpuScaleThreshold}
              onChange={(e) =>
                setClusterSettings((p) => ({
                  ...p,
                  cpuScaleThreshold: e.target.value,
                }))
              }
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[14px] tabular-nums focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-slate-700 mb-1.5">
              Ventana de mantenimiento programado
            </label>
            <select
              value={clusterSettings.maintenanceWindow}
              onChange={(e) =>
                setClusterSettings((p) => ({
                  ...p,
                  maintenanceWindow: e.target.value,
                }))
              }
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[14px] focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="Domingos 02:00 - 04:00 CLT">
                Domingos 02:00 - 04:00 CLT
              </option>
              <option value="Sábados 03:00 - 05:00 CLT">
                Sábados 03:00 - 05:00 CLT
              </option>
            </select>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Technical Header */}
      <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-3 border-b border-slate-200/80">
        <div className="flex flex-col gap-1">
          <h1 className="text-[24px] font-bold text-slate-900 tracking-tight">
            Consola de Monitoreo Cloud y Auditoría WORM
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-secondary" />
              <span>Telemetría en tiempo real activa</span>
            </span>
            <span>·</span>
            <span className="tabular-nums">Última sincronización: {lastSync}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary-fixed text-on-primary-fixed-variant border border-primary/15 text-[12px] font-semibold">
            <MaterialIcon name="verified_user" className="text-[15px]" />
            <span>Entorno de Producción</span>
          </span>
          <button
            type="button"
            onClick={handleRefreshTelemetry}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-[12px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <MaterialIcon name="refresh" className="text-[15px]" />
            <span>Actualizar</span>
          </button>
        </div>
      </section>

      {/* 2. Top Real-Time Metrics */}
      <section
        aria-label="Métricas en tiempo real"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6"
      >
        {/* Card 1: Concurrent Users */}
        <article className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-500">
                Usuarios Concurrentes
              </span>
              <h2 className="text-[18px] font-bold text-slate-900 tabular-nums">
                12.450 / 14.400 usuarios simultáneos
              </h2>
            </div>
            <div className="p-2 rounded-xl bg-slate-100 text-primary">
              <MaterialIcon name="group" className="text-[19px]" />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-[12px]">
              <span className="text-slate-500">Capacidad utilizada</span>
              <span className="text-primary font-semibold tabular-nums">86.5%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200/70">
              <div
                className="h-full bg-primary rounded-full"
                style={{ width: '86.5%' }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-200/80 text-[12px]">
            <span className="inline-flex items-center gap-1 text-secondary font-medium">
              <MaterialIcon name="trending_up" className="text-[15px]" />
              <span>+4.2% vs. hora anterior</span>
            </span>
            <span className="text-slate-500 tabular-nums">Pico hoy: 13.120</span>
          </div>
        </article>

        {/* Card 2: CPU & RAM Real-Time Chart */}
        <article className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1.5">
              <span className="text-[12px] font-medium text-slate-500">
                Consumo de CPU y Memoria
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-secondary-container/50 text-on-secondary-container text-[12px] font-semibold w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                <span>Autoescalado Cloud Activo</span>
              </span>
            </div>

            <div className="flex items-center gap-3 text-[11px] font-semibold tabular-nums shrink-0">
              <span className="inline-flex items-center gap-1 text-primary">
                <span className="w-2.5 h-0.5 bg-primary inline-block" />
                <span>CPU 64%</span>
              </span>
              <span className="inline-flex items-center gap-1 text-secondary">
                <span className="w-2.5 h-0.5 bg-secondary inline-block" />
                <span>RAM 72%</span>
              </span>
            </div>
          </div>

          <div className="w-full h-24 bg-slate-50 rounded-xl border border-slate-200/80 p-2 flex items-center">
            <svg
              aria-label="Gráfico de consumo de CPU y RAM en tiempo real"
              className="w-full h-full overflow-visible"
              preserveAspectRatio="none"
              viewBox="0 0 320 70"
            >
              <line
                stroke="#cbd5e1"
                strokeDasharray="3 3"
                strokeWidth="0.6"
                x1="0"
                x2="320"
                y1="18"
                y2="18"
              />
              <line
                stroke="#cbd5e1"
                strokeDasharray="3 3"
                strokeWidth="0.6"
                x1="0"
                x2="320"
                y1="36"
                y2="36"
              />
              <line
                stroke="#cbd5e1"
                strokeDasharray="3 3"
                strokeWidth="0.6"
                x1="0"
                x2="320"
                y1="54"
                y2="54"
              />
              <polyline
                fill="none"
                points="0,32 32,28 64,30 96,24 128,26 160,21 192,23 224,19 256,22 288,18 320,20"
                stroke="#006c49"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              />
              <polyline
                fill="none"
                points="0,48 32,44 64,46 96,38 128,42 160,34 192,37 224,31 256,35 288,28 320,26"
                stroke="#00236f"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              />
            </svg>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-200/80 text-[12px]">
            <span className="text-slate-900 font-semibold tabular-nums">
              12 nodos activos
            </span>
            <span className="text-slate-500">Balanceo automático · 24 vCPU</span>
          </div>
        </article>

        {/* Card 3: SLA Status */}
        <article className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-4 md:col-span-2 xl:col-span-1">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-slate-500">
                Estado del SLA
              </span>
              <h2 className="text-[18px] font-bold text-slate-900 tabular-nums">
                Disponibilidad 99.9%
              </h2>
            </div>
            <div className="p-2 rounded-xl bg-secondary-container/60 text-on-secondary-container">
              <MaterialIcon name="check_circle" className="text-[19px]" />
            </div>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <span className="w-2.5 h-2.5 rounded-full bg-secondary shrink-0" />
            <div className="flex flex-col">
              <span className="text-[13px] font-semibold text-slate-900">
                Estado operativo saludable
              </span>
              <span className="text-[12px] text-slate-500">
                Todos los microservicios académicos responden &lt; 45 ms
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-slate-200/80 text-[12px]">
            <span className="text-slate-500">Tiempo de actividad mensual</span>
            <span className="text-slate-900 font-semibold tabular-nums">
              43.156 / 43.200 min
            </span>
          </div>
        </article>
      </section>

      {/* 3. Lower Half: WORM Audit Logs Table */}
      {renderAuditTable(false)}
    </div>
  );
};
