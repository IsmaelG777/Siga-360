import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Headphones,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  Server,
  Shield,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { UserRole } from '../types';

interface SsoLoginViewProps {
  onLogin: (role: UserRole, remember: boolean) => void;
  onNotify: (msg: string) => void;
}

type SsoSection = 'login' | 'help' | 'status';

const ROLE_CONFIG: Record<
  UserRole,
  {
    tabLabel: string;
    label: string;
    placeholder: string;
    defaultIdentifier: string;
  }
> = {
  student: {
    tabLabel: 'Estudiante',
    label: 'Correo institucional o RUT',
    placeholder: 'camila.mendoza@alumnos.upsur.cl',
    defaultIdentifier: 'camila.mendoza@alumnos.upsur.cl',
  },
  faculty: {
    tabLabel: 'Docente',
    label: 'Correo académico o RUT',
    placeholder: 'rodrigo.morales@docentes.upsur.cl',
    defaultIdentifier: 'rodrigo.morales@docentes.upsur.cl',
  },
  director: {
    tabLabel: 'Director',
    label: 'Correo institucional (@upsur.cl)',
    placeholder: 'claudia.fuentes@upsur.cl',
    defaultIdentifier: 'claudia.fuentes@upsur.cl',
  },
  admin: {
    tabLabel: 'Admin TI',
    label: 'Cuenta TI (@upsur.cl)',
    placeholder: 'admin.ti@upsur.cl',
    defaultIdentifier: 'admin.ti@upsur.cl',
  },
};

export const SsoLoginView: React.FC<SsoLoginViewProps> = ({ onLogin, onNotify }) => {
  const [section, setSection] = useState<SsoSection>('login');
  const [role, setRole] = useState<UserRole>('student');
  const [identifier, setIdentifier] = useState<string>(ROLE_CONFIG.student.defaultIdentifier);
  const [password, setPassword] = useState<string>('UPSur2026#SSO');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const [modalType, setModalType] = useState<
    null | 'forgot' | 'ticket' | 'privacy' | 'terms'
  >(null);
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDesc, setTicketDesc] = useState('');

  const activeConfig = ROLE_CONFIG[role];

  const handleRoleChange = (nextRole: UserRole) => {
    setRole(nextRole);
    setIdentifier(ROLE_CONFIG[nextRole].defaultIdentifier);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password.trim()) {
      onNotify('Ingresa tu correo institucional o RUT y tu contraseña para continuar.');
      return;
    }
    setIsAuthenticating(true);
    setTimeout(() => {
      setIsAuthenticating(false);
      onLogin(role, remember);
    }, 600);
  };

  const handleSendRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    setModalType(null);
    setRecoveryEmail('');
    onNotify('Se enviaron las instrucciones de recuperación de clave a tu correo alternativo.');
  };

  const handleSendTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const folio = `TI-${Math.floor(10000 + Math.random() * 89999)}`;
    setModalType(null);
    setTicketSubject('');
    setTicketDesc('');
    onNotify(`Ticket ${folio} registrado en Mesa de Ayuda TI.`);
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50 text-slate-900">
      {/* Clean Responsive Top Bar */}
      <header className="w-full bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setSection('login')}
            className="flex items-center gap-2.5 text-left shrink-0 cursor-pointer"
          >
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary text-white text-base font-bold shrink-0">
              U
            </div>
            <div className="flex flex-col">
              <span className="text-[15px] leading-tight font-bold text-primary tracking-tight whitespace-nowrap">
                SIGA 360
              </span>
              <span className="hidden sm:block text-[11px] leading-tight text-slate-500 font-medium whitespace-nowrap">
                Universidad Politécnica del Sur
              </span>
            </div>
          </button>

          <nav className="flex items-center gap-4 sm:gap-6 shrink-0" aria-label="Navegación SSO">
            <button
              type="button"
              onClick={() => setSection('login')}
              className={`text-[13px] sm:text-[14px] whitespace-nowrap transition-colors cursor-pointer ${
                section === 'login'
                  ? 'text-primary font-semibold'
                  : 'text-slate-600 hover:text-slate-900 font-medium'
              }`}
            >
              Acceso
            </button>
            <button
              type="button"
              onClick={() => setSection('help')}
              className={`text-[13px] sm:text-[14px] whitespace-nowrap transition-colors cursor-pointer ${
                section === 'help'
                  ? 'text-primary font-semibold'
                  : 'text-slate-600 hover:text-slate-900 font-medium'
              }`}
            >
              Ayuda
            </button>
            <button
              type="button"
              onClick={() => setSection('status')}
              className={`text-[13px] sm:text-[14px] whitespace-nowrap transition-colors cursor-pointer ${
                section === 'status'
                  ? 'text-primary font-semibold'
                  : 'text-slate-600 hover:text-slate-900 font-medium'
              }`}
            >
              Estado
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:py-14">
        {section === 'login' && (
          <div className="w-full max-w-[460px] bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
            {/* University Logo & Title */}
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-12 h-12 rounded-xl bg-primary text-white flex items-center justify-center text-xl font-bold shadow-xs mb-3">
                U
              </div>
              <h1 className="text-[24px] font-bold text-slate-900 tracking-tight">
                Portal SIGA 360
              </h1>
              <p className="text-[13px] text-slate-500 mt-1">
                Universidad Politécnica del Sur
              </p>
            </div>

            {/* Clean Role Selector */}
            <div
              className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 bg-slate-100 rounded-xl mb-6"
              role="tablist"
              aria-label="Perfil de acceso"
            >
              {(['student', 'faculty', 'director', 'admin'] as UserRole[]).map((r) => {
                const active = role === r;
                const Icon =
                  r === 'student'
                    ? GraduationCap
                    : r === 'faculty'
                      ? BookOpen
                      : r === 'director'
                        ? Shield
                        : Server;
                return (
                  <button
                    key={r}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleRoleChange(r)}
                    className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-[12px] sm:text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-primary shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{ROLE_CONFIG[r].tabLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Clean Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="sso-identifier"
                  className="block text-[13px] font-medium text-slate-700 mb-1.5"
                >
                  {activeConfig.label}
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-[18px] h-[18px] text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="sso-identifier"
                    type="text"
                    required
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder={activeConfig.placeholder}
                    className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[14px] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="sso-password"
                    className="text-[13px] font-medium text-slate-700"
                  >
                    Contraseña
                  </label>
                  <button
                    type="button"
                    onClick={() => setModalType('forgot')}
                    className="text-[12px] font-medium text-primary hover:underline cursor-pointer"
                  >
                    ¿Olvidaste tu clave?
                  </button>
                </div>
                <div className="relative flex items-center">
                  <Lock className="w-[18px] h-[18px] text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="sso-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-11 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[14px] text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 text-slate-400 hover:text-slate-700 p-1 transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-[18px] h-[18px]" />
                    ) : (
                      <Eye className="w-[18px] h-[18px]" />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 pt-0.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-300 text-primary accent-primary cursor-pointer"
                />
                <span className="text-[12px] text-slate-600">
                  Mantener sesión iniciada
                </span>
              </label>

              <button
                type="submit"
                disabled={isAuthenticating}
                className="w-full py-3 px-4 mt-2 rounded-xl bg-primary text-white text-[14px] font-semibold hover:bg-primary-container active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-75"
              >
                {isAuthenticating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Ingresando...</span>
                  </>
                ) : (
                  <>
                    <span>Ingresar a SIGA 360</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {section === 'help' && (
          <div className="w-full max-w-4xl space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-[22px] font-bold text-slate-900">
                  Centro de Ayuda
                </h1>
                <p className="text-[14px] text-slate-600 mt-1">
                  Asistencia de acceso institucional y recuperación de credenciales.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setModalType('ticket')}
                  className="px-4 py-2 rounded-xl bg-primary text-white text-[13px] font-semibold hover:bg-primary-container transition-colors cursor-pointer whitespace-nowrap"
                >
                  Abrir Ticket TI
                </button>
                <button
                  type="button"
                  onClick={() => setSection('login')}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-[13px] font-semibold hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Volver
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                {
                  Icon: KeyRound,
                  title: 'Activación de Cuenta',
                  body: 'Estudiantes nuevos reciben su correo @alumnos.upsur.cl al formalizar matrícula.',
                },
                {
                  Icon: ShieldCheck,
                  title: 'Seguridad de Acceso',
                  body: 'Resguarda tu clave personal y utiliza el restablecimiento si detectas bloqueos.',
                },
                {
                  Icon: Headphones,
                  title: 'Mesa de Ayuda TI',
                  body: 'soporte@upsur.cl · (+56) 2 2840 9200. Atención Lunes a Viernes 08:30–18:30 hrs.',
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-2.5"
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-primary flex items-center justify-center">
                    <item.Icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-[15px] font-semibold text-slate-900">{item.title}</h2>
                  <p className="text-[13px] text-slate-600 leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {section === 'status' && (
          <div className="w-full max-w-3xl space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-[22px] font-bold text-slate-900">
                  Estado de Servicios
                </h1>
                <p className="text-[14px] text-slate-600 mt-1">
                  Disponibilidad de módulos académicos de la Universidad Politécnica del Sur.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSection('login')}
                className="px-4 py-2 rounded-xl bg-primary text-white text-[13px] font-semibold hover:bg-primary-container transition-colors cursor-pointer self-start whitespace-nowrap"
              >
                Volver al Login
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-3">
              {[
                { name: 'Portal de Acceso SIGA 360', uptime: '99.98%' },
                { name: 'Inscripción de Asignaturas', uptime: '99.95%' },
                { name: 'Emisión de Certificados Digitales', uptime: '100.00%' },
                { name: 'Asistencia y Actas Docentes', uptime: '99.97%' },
                { name: 'Portal de Alertas Tempranas', uptime: '99.99%' },
              ].map((svc) => (
                <div
                  key={svc.name}
                  className="flex items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CheckCircle2 className="w-5 h-5 text-secondary shrink-0" />
                    <span className="font-medium text-[14px] text-slate-900 truncate">
                      {svc.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[12px] font-mono tabular-nums text-slate-600 shrink-0">
                    <span>{svc.uptime}</span>
                    <span className="text-secondary font-sans font-semibold">Operativo</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Clean Footer */}
      <footer className="w-full border-t border-slate-200/80 bg-white py-5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-slate-500 text-[12px]">
          <span>© 2026 Universidad Politécnica del Sur</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setModalType('privacy')}
              className="hover:text-primary transition-colors cursor-pointer"
            >
              Privacidad
            </button>
            <button
              type="button"
              onClick={() => setModalType('terms')}
              className="hover:text-primary transition-colors cursor-pointer"
            >
              Términos de Uso
            </button>
            <button
              type="button"
              onClick={() => setModalType('ticket')}
              className="hover:text-primary transition-colors cursor-pointer"
            >
              Soporte TI
            </button>
          </div>
        </div>
      </footer>

      {/* Clean Modals */}
      {modalType && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-semibold text-slate-900">
                {modalType === 'forgot' && 'Recuperación de Clave'}
                {modalType === 'ticket' && 'Mesa de Ayuda TI'}
                {modalType === 'privacy' && 'Políticas de Privacidad'}
                {modalType === 'terms' && 'Términos de Uso'}
              </h3>
              <button
                type="button"
                onClick={() => setModalType(null)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalType === 'forgot' && (
              <form onSubmit={handleSendRecovery} className="space-y-4">
                <p className="text-[13px] text-slate-600">
                  Ingresa tu correo institucional o RUT para enviarte un enlace de restablecimiento.
                </p>
                <input
                  type="text"
                  required
                  value={recoveryEmail}
                  onChange={(e) => setRecoveryEmail(e.target.value)}
                  placeholder="usuario@alumnos.upsur.cl o RUT"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[14px] focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setModalType(null)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-[13px] font-medium cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-primary text-white text-[13px] font-semibold cursor-pointer"
                  >
                    Enviar Enlace
                  </button>
                </div>
              </form>
            )}

            {modalType === 'ticket' && (
              <form onSubmit={handleSendTicket} className="space-y-3">
                <p className="text-[13px] text-slate-600">
                  Describe tu incidencia de acceso para que Soporte TI pueda asistirte.
                </p>
                <input
                  type="text"
                  required
                  value={ticketSubject}
                  onChange={(e) => setTicketSubject(e.target.value)}
                  placeholder="Asunto (ej. Restablecer acceso)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[14px] focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <textarea
                  rows={3}
                  required
                  value={ticketDesc}
                  onChange={(e) => setTicketDesc(e.target.value)}
                  placeholder="Describe brevemente tu situación y RUT..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[14px] focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setModalType(null)}
                    className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-[13px] font-medium cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-primary text-white text-[13px] font-semibold cursor-pointer"
                  >
                    Enviar Ticket
                  </button>
                </div>
              </form>
            )}

            {(modalType === 'privacy' || modalType === 'terms') && (
              <div className="space-y-4">
                <p className="text-[13px] text-slate-600 leading-relaxed">
                  {modalType === 'privacy'
                    ? 'Los datos académicos y registros se resguardan bajo la Ley N° 19.628 sobre Protección de la Vida Privada, exclusivamente para fines docentes y curriculares.'
                    : 'SIGA 360 es el sistema oficial de registro curricular, inscripción de asignaturas y emisión de certificados digitales de la Universidad Politécnica del Sur.'}
                </p>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setModalType(null)}
                    className="px-4 py-2 rounded-xl bg-primary text-white text-[13px] font-semibold cursor-pointer"
                  >
                    Entendido
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
