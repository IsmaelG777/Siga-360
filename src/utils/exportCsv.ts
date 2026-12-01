import type { CertificateRecord } from '../types';

export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes(';')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(';'), ...rows.map((r) => r.map(escapeCell).join(';'))].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadCertificateDocument(cert: CertificateRecord) {
  const docTitle =
    cert.type === 'notas'
      ? 'CONCENTRACIÓN DE NOTAS'
      : cert.type === 'matricula'
        ? 'CERTIFICADO DE MATRÍCULA SEMESTRAL'
        : 'CERTIFICADO DE ALUMNO REGULAR';

  const bodyText =
    cert.type === 'notas'
      ? `La Dirección de Registro Curricular de la Universidad Politécnica del Sur certifica que la estudiante Camila Mendoza (RUT 20.482.914-K), perteneciente al Plan de Estudios de Ingeniería Civil Informática, registra un promedio ponderado acumulado de 5.8 y 210 créditos SCT aprobados hasta el Semestre 2026-2.`
      : cert.type === 'matricula'
        ? `La Dirección de Registro Curricular de la Universidad Politécnica del Sur certifica que la estudiante Camila Mendoza (RUT 20.482.914-K) ha formalizado su matrícula y situación de aranceles vigente para el Semestre Académico 2026-2 en Ingeniería Civil Informática.`
        : `La Dirección de Registro Curricular de la Universidad Politécnica del Sur certifica que la estudiante Camila Mendoza, RUT 20.482.914-K, se encuentra debidamente matriculada en el Plan de Estudios de Ingeniería Civil Informática durante el Semestre Académico 2026-2, manteniendo su calidad académica regular para todos los fines que estime pertinentes.`;

  const html = `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>${cert.folio} - ${cert.title}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #0b1c30; margin: 48px; line-height: 1.6; }
    .top-bar { height: 6px; background: #1e3a8a; margin-bottom: 24px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #c5c5d3; padding-bottom: 16px; }
    .uni { color: #00236f; font-weight: bold; font-size: 16px; }
    .sub { color: #444651; font-size: 12px; }
    .folio { font-family: monospace; font-size: 13px; color: #444651; }
    h1 { text-align: center; font-size: 18px; margin: 36px 0 24px; color: #00236f; letter-spacing: 0.04em; }
    .body { text-align: justify; font-size: 14px; margin-bottom: 40px; }
    .footer { background: #eff4ff; padding: 16px; border-radius: 8px; font-size: 12px; color: #444651; }
    .seal { font-weight: bold; color: #00236f; }
  </style>
</head>
<body>
  <div class="top-bar"></div>
  <div class="header">
    <div>
      <div class="uni">UNIVERSIDAD POLITÉCNICA DEL SUR</div>
      <div class="sub">Secretaría General Académica · Departamento de Registro Curricular</div>
    </div>
    <div class="folio">${cert.folio}</div>
  </div>
  <h1>${docTitle}</h1>
  <p class="body">${bodyText}</p>
  <div class="footer">
    <div class="seal">Firma Electrónica Avanzada · Ley N° 19.799 · UPSur Cert</div>
    <div>Fecha de emisión: ${cert.timestamp} · Estado: ${cert.status}</div>
    <div>Verificación pública: https://valida.upsur.cl/verificar?folio=${cert.folio}</div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${cert.folio}_${cert.title.replace(/\s+/g, '_')}.html`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
