import React, { useState } from 'react';
import { TRANSCRIPT_SAMPLE } from '../../data/sigaData';
import type { CertificateRecord } from '../../types';
import { downloadCertificateDocument } from '../../utils/exportCsv';
import { MaterialIcon } from '../MaterialIcon';

interface DigitalCertificatesViewProps {
  certificates: CertificateRecord[];
  onGenerateCertificate: (type: 'regular' | 'notas') => CertificateRecord;
  onNotify: (msg: string) => void;
}

export const DigitalCertificatesView: React.FC<DigitalCertificatesViewProps> = ({
  certificates,
  onGenerateCertificate,
  onNotify,
}) => {
  const [selectedCertId, setSelectedCertId] = useState<string>(certificates[0]?.id ?? 'cert-1');
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  const selectedCert =
    certificates.find((c) => c.id === selectedCertId) ?? certificates[0];

  const handleGenerate = (type: 'regular' | 'notas') => {
    const newCert = onGenerateCertificate(type);
    setSelectedCertId(newCert.id);
    downloadCertificateDocument(newCert);
    onNotify(`Certificado ${newCert.folio} emitido y descargado con Firma Electrónica Avanzada.`);
  };

  const handleDownload = (cert: CertificateRecord) => {
    downloadCertificateDocument(cert);
    onNotify(`Descargando ${cert.folio} (${cert.title})...`);
  };

  const handleCopyValidationLink = (folio: string) => {
    const url = `https://valida.upsur.cl/verificar?folio=${folio}`;
    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(url)
        .then(() => onNotify(`Enlace copiado: ${url}`))
        .catch(() => onNotify(`Enlace de verificación: ${url}`));
    } else {
      onNotify(`Enlace de verificación: ${url}`);
    }
  };

  const renderPaperSheet = (cert: CertificateRecord) => {
    const docTitle =
      cert.type === 'notas'
        ? 'CONCENTRACIÓN DE NOTAS'
        : cert.type === 'matricula'
          ? 'CERTIFICADO DE MATRÍCULA SEMESTRAL'
          : 'CERTIFICADO DE ALUMNO REGULAR';

    return (
      <div className="bg-white rounded-xl p-6 shadow-sm flex flex-col justify-between gap-4 relative overflow-hidden min-h-[480px] border border-slate-200">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-primary-container" />

        {/* Document Header */}
        <div className="flex items-start justify-between pt-1">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold text-[13px] tracking-wider shrink-0">
              UPS
            </div>
            <div className="flex flex-col">
              <span className="text-[12px] font-bold uppercase tracking-tight text-primary">
                UNIVERSIDAD POLITÉCNICA DEL SUR
              </span>
              <span className="text-[11px] font-semibold text-on-surface-variant">
                Secretaría General Académica
              </span>
              <span className="text-[10px] text-on-surface-variant">
                Departamento de Registro Curricular
              </span>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[11px] font-mono text-on-surface-variant">{cert.folio}</span>
          </div>
        </div>

        {/* Document Title */}
        <div className="text-center py-2">
          <div className="text-[16px] font-bold tracking-wide uppercase text-on-surface">
            {docTitle}
          </div>
          <div className="w-16 h-0.5 bg-primary-container mx-auto mt-1" />
        </div>

        {/* Document Body */}
        {cert.type === 'notas' ? (
          <div className="space-y-3 text-[12px] text-on-surface">
            <p className="leading-relaxed text-justify">
              La Dirección de Registro Curricular certifica que{' '}
              <strong className="text-on-surface">Camila Mendoza</strong>, RUT{' '}
              <strong className="tabular-nums">20.482.914-K</strong>, registra un promedio acumulado de{' '}
              <strong className="text-primary tabular-nums">5.9</strong> y{' '}
              <strong className="tabular-nums">210 créditos SCT</strong> aprobados en Ingeniería Civil Informática:
            </p>
            <div className="rounded-lg border border-outline-variant/50 overflow-hidden">
              <table className="w-full text-[11px] text-left">
                <thead className="bg-surface-container-low text-on-surface-variant">
                  <tr>
                    <th className="py-1.5 px-2.5">Código</th>
                    <th className="py-1.5 px-2.5">Asignatura</th>
                    <th className="py-1.5 px-2.5 text-center">SCT</th>
                    <th className="py-1.5 px-2.5 text-right">Nota</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-low">
                  {TRANSCRIPT_SAMPLE.map((row) => (
                    <tr key={row.code}>
                      <td className="py-1.5 px-2.5 font-mono text-primary">{row.code}</td>
                      <td className="py-1.5 px-2.5 truncate max-w-[160px]">{row.name}</td>
                      <td className="py-1.5 px-2.5 text-center tabular-nums">{row.credits}</td>
                      <td className="py-1.5 px-2.5 text-right font-semibold tabular-nums">
                        {row.grade}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : cert.type === 'matricula' ? (
          <div className="text-[12px] text-on-surface leading-relaxed text-justify px-1">
            La Dirección de Registro Curricular de la{' '}
            <strong className="text-primary">Universidad Politécnica del Sur</strong> certifica que la
            estudiante <strong className="text-on-surface">Camila Mendoza</strong>, RUT{' '}
            <strong className="tabular-nums">20.482.914-K</strong>, mantiene matrícula activa y
            situación de aranceles al día en el Plan de Estudios de{' '}
            <strong className="text-on-surface">Ingeniería Civil Informática</strong> para el período{' '}
            <strong className="tabular-nums">2025-2 / 2026</strong>.
          </div>
        ) : (
          <div className="text-[12px] text-on-surface leading-relaxed text-justify px-1">
            La Dirección de Registro Curricular de la{' '}
            <strong className="text-primary">Universidad Politécnica del Sur</strong> certifica que la
            estudiante <strong className="text-on-surface">Camila Mendoza</strong>, RUT{' '}
            <strong className="tabular-nums">20.482.914-K</strong>, se encuentra debidamente
            matriculada en el Plan de Estudios de{' '}
            <strong className="text-on-surface">Ingeniería Civil Informática</strong> durante el
            Semestre Académico <strong className="tabular-nums">2026-2</strong>, manteniendo su
            calidad académica regular para todos los fines que estime pertinentes.
          </div>
        )}

        {/* Seal & QR */}
        <div className="pt-2 flex flex-col gap-2 bg-surface-container-low/60 p-3 rounded-lg">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-12 h-12 rounded-full bg-surface-container-high flex flex-col items-center justify-center text-primary-container shrink-0">
                <MaterialIcon name="security" className="text-[18px]" filled />
                <span className="text-[7px] font-bold uppercase tracking-tighter">SIGA 360</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-primary">
                  Firma Electrónica Avanzada
                </span>
                <span className="text-[10px] text-on-surface-variant">
                  Ley N° 19.799 · UPSur Cert
                </span>
                <span className="text-[10px] font-mono tabular-nums text-on-surface-variant">
                  {cert.timestamp}
                </span>
              </div>
            </div>

            {/* Inline SVG QR */}
            <div className="flex flex-col items-center bg-surface-container-lowest p-1.5 rounded-lg shadow-sm shrink-0">
              <svg className="w-14 h-14" fill="currentColor" viewBox="0 0 100 100" aria-label="Código QR de verificación">
                <rect className="text-primary" height="28" rx="2" width="28" x="5" y="5" />
                <rect fill="white" height="16" width="16" x="11" y="11" />
                <rect className="text-primary" height="8" width="8" x="15" y="15" />
                <rect className="text-primary" height="28" rx="2" width="28" x="67" y="5" />
                <rect fill="white" height="16" width="16" x="73" y="11" />
                <rect className="text-primary" height="8" width="8" x="77" y="15" />
                <rect className="text-primary" height="28" rx="2" width="28" x="5" y="67" />
                <rect fill="white" height="16" width="16" x="11" y="73" />
                <rect className="text-primary" height="8" width="8" x="15" y="77" />
                <rect className="text-on-surface" height="6" width="6" x="40" y="8" />
                <rect className="text-on-surface" height="6" width="6" x="50" y="8" />
                <rect className="text-on-surface" height="6" width="6" x="40" y="20" />
                <rect className="text-on-surface" height="6" width="6" x="52" y="22" />
                <rect className="text-on-surface" height="6" width="6" x="46" y="32" />
                <rect className="text-on-surface" height="6" width="6" x="8" y="44" />
                <rect className="text-on-surface" height="6" width="6" x="20" y="44" />
                <rect className="text-on-surface" height="6" width="6" x="28" y="52" />
                <rect className="text-on-surface" height="6" width="6" x="68" y="44" />
                <rect className="text-on-surface" height="6" width="6" x="80" y="44" />
                <rect className="text-on-surface" height="6" width="6" x="86" y="54" />
                <rect className="text-on-surface" height="6" width="6" x="40" y="68" />
                <rect className="text-on-surface" height="6" width="6" x="52" y="74" />
                <rect className="text-on-surface" height="6" width="6" x="46" y="86" />
                <rect className="text-on-surface" height="6" width="6" x="68" y="74" />
                <rect className="text-on-surface" height="6" width="6" x="78" y="84" />
                <rect className="text-on-surface" height="6" width="6" x="86" y="70" />
              </svg>
              <span className="text-[8px] font-mono font-bold text-on-surface-variant pt-0.5">
                {cert.folio.replace('FOL-2026-', 'FOL-')}
              </span>
            </div>
          </div>

          <p className="text-[10px] text-on-surface-variant text-center leading-tight">
            Validar autenticidad en URL pública institucional:{' '}
            <button
              type="button"
              onClick={() => handleCopyValidationLink(cert.folio)}
              className="text-primary font-semibold hover:underline cursor-pointer"
            >
              valida.upsur.cl/verificar
            </button>{' '}
            ingresando el folio <strong>{cert.folio}</strong> o escaneando este código QR.
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6 w-full">
      {/* Header Block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white border border-slate-200/80 p-6 rounded-2xl shadow-xs">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <MaterialIcon name="workspace_premium" className="text-primary text-[24px]" filled />
            <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
              Emisión de Certificados Digitales
            </h1>
          </div>
          <p className="text-[14px] text-slate-600">
            Generación instantánea en PDF con Firma Electrónica Avanzada · Ley N° 19.799
          </p>
        </div>

        <div className="flex items-center gap-2 text-secondary text-[13px] font-semibold self-start md:self-auto whitespace-nowrap">
          <MaterialIcon name="verified_user" className="text-[18px]" filled />
          <span>Firma Electrónica Activa</span>
        </div>
      </div>

      {/* Quick Requests (2-Column Grid) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col justify-between bg-white border border-slate-200/80 p-6 rounded-2xl shadow-xs hover:shadow-sm transition-shadow">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-primary">
                Pregrado · Vigente
              </span>
              <MaterialIcon name="school" className="text-primary text-[20px]" />
            </div>
            <h2 className="text-[18px] font-semibold text-slate-900">
              Certificado de Alumno Regular
            </h2>
            <p className="text-[14px] text-slate-600 leading-relaxed">
              Acredita tu condición de estudiante regular matriculado en el semestre 2026-2 para trámites de asignación familiar, pases de transporte o becas.
            </p>
            <div className="flex items-center gap-1.5 text-slate-500 text-[12px] font-medium pt-1">
              <MaterialIcon name="verified" className="text-[16px] text-secondary" />
              <span>Vigencia: 90 días · Gratuito · Entrega Inmediata</span>
            </div>
          </div>
          <div className="pt-5">
            <button
              type="button"
              onClick={() => handleGenerate('regular')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              <MaterialIcon name="download" className="text-[18px]" />
              <span>Generar y Descargar</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col justify-between bg-white border border-slate-200/80 p-6 rounded-2xl shadow-xs hover:shadow-sm transition-shadow">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-wider font-semibold text-primary">
                Historial Curricular
              </span>
              <MaterialIcon name="analytics" className="text-primary text-[20px]" />
            </div>
            <h2 className="text-[18px] font-semibold text-slate-900">
              Concentración de Notas
            </h2>
            <p className="text-[14px] text-slate-600 leading-relaxed">
              Documento oficial con el historial completo de asignaturas cursadas, calificaciones obtenidas, promedio ponderado acumulado y créditos SCT aprobados.
            </p>
            <div className="flex items-center gap-1.5 text-slate-500 text-[12px] font-medium pt-1">
              <MaterialIcon name="verified" className="text-[16px] text-secondary" />
              <span>Vigencia: 180 días · Gratuito · Entrega Inmediata</span>
            </div>
          </div>
          <div className="pt-5">
            <button
              type="button"
              onClick={() => handleGenerate('notas')}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-white text-[14px] font-semibold transition-colors cursor-pointer"
            >
              <MaterialIcon name="download" className="text-[18px]" />
              <span>Generar y Descargar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: History (7 cols) vs Live Preview (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 flex flex-col bg-white border border-slate-200/80 p-6 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between pb-4 gap-2">
            <div className="flex items-center gap-2.5">
              <h3 className="text-[17px] font-semibold text-slate-900">
                Historial de Certificados Emitidos
              </h3>
              <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-[12px] font-semibold tabular-nums">
                {certificates.length} documentos
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNotify('Lista actualizada con firma de validación vigente.')}
              className="flex items-center gap-1.5 text-on-surface-variant hover:text-primary transition-colors text-[12px] font-medium cursor-pointer"
            >
              <MaterialIcon name="refresh" className="text-[18px]" />
              <span>Actualizar</span>
            </button>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-left text-[12px]">
              <thead>
                <tr className="bg-surface-container-low text-on-surface-variant text-[11px] uppercase tracking-wider font-semibold">
                  <th className="py-2.5 px-3 rounded-l-lg">Emisión</th>
                  <th className="py-2.5 px-3">Documento</th>
                  <th className="py-2.5 px-3">Folio</th>
                  <th className="py-2.5 px-3">Estado</th>
                  <th className="py-2.5 px-3 text-right rounded-r-lg">Acciones</th>
                </tr>
              </thead>
              <tbody className="text-on-surface divide-y divide-surface-container-low">
                {certificates.map((cert) => {
                  const isSelected = selectedCert?.id === cert.id;
                  const isValid = cert.status === 'Válido';
                  return (
                    <tr
                      key={cert.id}
                      onClick={() => setSelectedCertId(cert.id)}
                      className={`transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-surface-container-high/50'
                          : isValid
                            ? 'hover:bg-surface-container-low/60'
                            : 'hover:bg-surface-container-low/60 opacity-75'
                      }`}
                    >
                      <td className="py-3.5 px-3 font-medium tabular-nums text-on-surface-variant whitespace-nowrap">
                        {cert.date}
                      </td>
                      <td className="py-3.5 px-3">
                        <div
                          className={`text-[13px] font-semibold ${
                            isSelected ? 'text-primary' : 'text-on-surface'
                          }`}
                        >
                          {cert.title}
                        </div>
                        <div className="text-[11px] text-on-surface-variant">{cert.subtitle}</div>
                      </td>
                      <td className="py-3.5 px-3 font-mono tabular-nums text-on-surface-variant whitespace-nowrap">
                        {cert.folio}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            isValid
                              ? 'bg-secondary-container/35 text-on-secondary-container'
                              : 'bg-surface-container-highest text-on-surface-variant'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isValid ? 'bg-secondary' : 'bg-outline'
                            }`}
                          />
                          {cert.status}
                        </span>
                      </td>
                      <td
                        className="py-3.5 px-3 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDownload(cert)}
                            title={isValid ? 'Descargar PDF' : 'Descargar Copia de Respaldo'}
                            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                              isValid
                                ? 'bg-surface-container-low text-primary hover:bg-primary hover:text-on-primary'
                                : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                            }`}
                          >
                            <MaterialIcon
                              name={isValid ? 'picture_as_pdf' : 'download'}
                              className="text-[18px]"
                            />
                          </button>
                          {isValid && (
                            <button
                              type="button"
                              onClick={() => handleCopyValidationLink(cert.folio)}
                              title="Copiar enlace de validación pública"
                              className="p-1.5 rounded-lg bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors cursor-pointer"
                            >
                              <MaterialIcon name="link" className="text-[18px]" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-surface-container-low flex items-start gap-3">
            <MaterialIcon name="info" className="text-primary text-[20px] shrink-0 mt-0.5" />
            <div className="flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-on-surface">
                Validación de Certificados Electrónicos
              </span>
              <p className="text-[12px] text-on-surface-variant leading-relaxed">
                Conforme a la Ley N° 19.799, los documentos emitidos por SIGA 360 cuentan con firma electrónica avanzada y código de verificación único intransferible con validez jurídica ante organismos públicos y privados.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Document Preview */}
        {selectedCert && (
          <div className="lg:col-span-5 flex flex-col bg-white border border-slate-200/80 p-6 rounded-2xl shadow-xs">
            <div className="flex items-center justify-between pb-3 gap-2">
              <div className="flex flex-col min-w-0">
                <h3 className="text-[17px] font-semibold text-slate-900">
                  Vista Previa del Documento
                </h3>
                <span className="text-[12px] text-slate-500 font-mono truncate">
                  {selectedCert.folio} — {selectedCert.title}
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-lg bg-secondary-container/35 text-on-secondary-container text-[11px] font-semibold shrink-0">
                Oficial
              </span>
            </div>

            {renderPaperSheet(selectedCert)}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-4">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container-high text-on-surface text-[12px] font-medium transition-colors cursor-pointer"
              >
                <MaterialIcon name="print" className="text-[18px]" />
                <span>Imprimir</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFullscreenOpen(true)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container-low hover:bg-surface-container-high text-on-surface text-[12px] font-medium transition-colors cursor-pointer"
                >
                  <MaterialIcon name="fullscreen" className="text-[18px]" />
                  <span>Pantalla Completa</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(selectedCert)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-primary text-on-primary hover:bg-primary-container text-[12px] font-medium transition-colors cursor-pointer"
                >
                  <MaterialIcon name="download" className="text-[18px]" />
                  <span>Descargar PDF</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Preview Modal */}
      {fullscreenOpen && selectedCert && (
        <div className="fixed inset-0 z-50 bg-inverse-surface/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-surface-container-lowest rounded-xl shadow-2xl max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-[15px] font-semibold text-primary font-mono">
                Visor Oficial — {selectedCert.folio}
              </span>
              <button
                type="button"
                onClick={() => setFullscreenOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-surface-container flex items-center justify-center cursor-pointer"
              >
                <MaterialIcon name="close" className="text-[20px]" />
              </button>
            </div>
            {renderPaperSheet(selectedCert)}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-surface-container-low text-on-surface text-[13px] font-medium cursor-pointer"
              >
                Imprimir
              </button>
              <button
                type="button"
                onClick={() => handleDownload(selectedCert)}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary text-[13px] font-semibold cursor-pointer"
              >
                Descargar Documento
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
