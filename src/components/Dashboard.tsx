import { useState, useEffect, Suspense, lazy } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sidebar } from './Sidebar';
import { Menu, Search, X } from 'lucide-react';
import useIsMobile from '../hooks/useIsMobile';
import { NotificationCenter } from './NotificationCenter';
import { CommandPalette } from './CommandPalette';
import { ErrorBoundary } from './ErrorBoundary';
import { ThemePreferences, buildThemeShellStyle, buildThemeSurfaceStyle } from '../utils/theme';

const Inicio = lazy(() => import('./Inicio').then((m) => ({ default: m.Inicio })));
const AgendarCita = lazy(() => import('./AgendarCita').then((m) => ({ default: m.AgendarCita })));
const MisCitas = lazy(() => import('./MisCitas').then((m) => ({ default: m.MisCitas })));
const Perfil = lazy(() => import('./Perfil').then((m) => ({ default: m.Perfil })));
const Historial = lazy(() => import('./Historial').then((m) => ({ default: m.Historial })));
const RegistroPaciente = lazy(() => import('./RegistroPaciente').then((m) => ({ default: m.RegistroPaciente })));
const BuscarPaciente = lazy(() => import('./BuscarPaciente').then((m) => ({ default: m.BuscarPaciente })));
const BitacoraPaciente = lazy(() => import('./BitacoraPaciente').then((m) => ({ default: m.BitacoraPaciente })));
const VerificarDisponibilidad = lazy(() => import('./VerificarDisponibilidad').then((m) => ({ default: m.VerificarDisponibilidad })));
const ProgramarCita = lazy(() => import('./ProgramarCita').then((m) => ({ default: m.ProgramarCita })));
const AdminSolicitudes = lazy(() => import('./AdminSolicitudes').then((m) => ({ default: m.AdminSolicitudes })));
const ReportesCitas = lazy(() => import('./ReportesCitas').then((m) => ({ default: m.ReportesCitas })));

interface DashboardProps {
  userName: string;
  userType: 'psicologo' | 'paciente' | 'admin';
  userPhoto: string;
  imagenTema: string;
  themePreferences: ThemePreferences;
  onLogout: () => void;
  onProfileUpdated: () => void;
  onThemeUpdated: (theme: ThemePreferences) => void;
}

export type ViewType = 'inicio' | 'agendar' | 'citas' | 'historial' | 'perfil' | 
  'registro-paciente' | 'buscar-paciente' | 'bitacora' | 'mi-agenda' | 'programar-cita' | 'reportes' | 'admin-solicitudes';

export function Dashboard({
  userName,
  userType,
  userPhoto,
  imagenTema,
  themePreferences,
  onLogout,
  onProfileUpdated,
  onThemeUpdated,
}: DashboardProps) {
  const [currentView, setCurrentView] = useState<ViewType>(
    userType === 'admin' ? 'admin-solicitudes' : 'inicio'
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [selectedPacienteId, setSelectedPacienteId] = useState<number | undefined>(undefined);
  const [fechaSugeridaAgendar, setFechaSugeridaAgendar] = useState('');
  const [psicologoSugeridoAgendar, setPsicologoSugeridoAgendar] = useState('');
  const isMobile = useIsMobile();

  useEffect(() => {
    if (!isMobile) {
      setDrawerOpen(false);
    }
  }, [isMobile]);

  const handleNavigate = (view: ViewType, options?: { pacienteId?: number; fechaSugerida?: string; psicologoSugeridoId?: string }) => {
    setCurrentView(view);
    if (options?.pacienteId !== undefined) setSelectedPacienteId(options.pacienteId);

    if (view === 'agendar') {
      setFechaSugeridaAgendar(options?.fechaSugerida || '');
      setPsicologoSugeridoAgendar(options?.psicologoSugeridoId || '');
    } else {
      setFechaSugeridaAgendar('');
      setPsicologoSugeridoAgendar('');
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'inicio':
        return <Inicio userName={userName} userType={userType} onNavigate={handleNavigate} />;
      case 'agendar':
        return (
          <AgendarCita
            onNavigate={handleNavigate}
            fechaSugerida={fechaSugeridaAgendar || undefined}
            psicologoSugeridoId={psicologoSugeridoAgendar || undefined}
          />
        );
      case 'citas':
        return <MisCitas userType={userType} onNavigate={handleNavigate} />;
      case 'historial':
        return <Historial />;
      case 'perfil':
        return (
          <Perfil
            userName={userName}
            userType={userType}
            onProfileUpdated={onProfileUpdated}
            themePreferences={themePreferences}
            onThemeUpdated={onThemeUpdated}
          />
        );
      case 'registro-paciente':
        return <RegistroPaciente onNavigate={handleNavigate} />;
      case 'buscar-paciente':
        return <BuscarPaciente onNavigate={handleNavigate} />;
      case 'bitacora':
        return <BitacoraPaciente pacienteId={selectedPacienteId} />;
      case 'mi-agenda':
        return <VerificarDisponibilidad onNavigate={handleNavigate} />;
      case 'programar-cita':
        return <ProgramarCita onNavigate={handleNavigate} />;
      case 'reportes':
        return <ReportesCitas />;
      case 'admin-solicitudes':
        return <AdminSolicitudes />;
      default:
        return <Inicio userName={userName} userType={userType} onNavigate={handleNavigate} />;
    }
  };

  return (
    <div 
      className="flex min-h-screen" 
      style={buildThemeShellStyle(themePreferences)}
    >
      {/* Sidebar (desktop only) */}
      {!isMobile && (
        <Sidebar
          currentView={currentView}
          userType={userType}
          onNavigate={handleNavigate}
          themePreferences={themePreferences}
        />
      )}

      {/* Mobile panel (overlay + aside) */}
      {isMobile && drawerOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/50"
            onClick={() => setDrawerOpen(false)}
            aria-hidden
          />
          <aside
            className="fixed left-0 top-0 bottom-0 z-50 h-screen w-[85vw] max-w-72 shadow-2xl flex flex-col"
            style={{ ...buildThemeSurfaceStyle(themePreferences), height: '100dvh' }}
          >
            <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'var(--theme-border)' }}>
              <h3 style={{ color: 'var(--theme-text)' }}>Menú</h3>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Cerrar menú"
                className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-md hover:bg-slate-700/40"
                style={{ color: 'var(--theme-text)' }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-2 flex-1 min-h-0 overflow-hidden">
              <Sidebar
                currentView={currentView}
                userType={userType}
                themePreferences={themePreferences}
                onNavigate={(v) => {
                  handleNavigate(v);
                  setDrawerOpen(false);
                }}
                isMobile
              />
            </div>
          </aside>
        </>
      )}

      {/* Main Content */}
      <main
        className={`flex-1 min-w-0 ${isMobile ? 'ml-0' : 'ml-64'}`}
        style={{
          backgroundColor: 'transparent',
          backdropFilter: 'blur(0px)',
        }}
      >
        {imagenTema && (
          <div
            className="fixed inset-0 pointer-events-none"
            style={{
              backgroundImage: `url('${imagenTema}')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          />
        )}
        {imagenTema && (
          <div
            className="fixed inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(180deg, rgba(var(--theme-overlay-rgb, 2, 6, 23), var(--theme-overlay-top-alpha, 0.48)), rgba(var(--theme-overlay-rgb, 2, 6, 23), var(--theme-overlay-bottom-alpha, 0.68)))',
            }}
          />
        )}
        {/* Top Bar con Notificaciones */}
        <div
          className="sticky top-0 z-30 backdrop-blur-sm border-b px-3 py-2 sm:py-4"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--theme-surface-strong) 82%, transparent)',
            borderColor: 'var(--theme-border)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {isMobile && (
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="inline-flex sm:hidden min-h-11 min-w-11 items-center justify-center p-2 rounded-md bg-slate-700/30 text-slate-100"
                  aria-label="Abrir menú"
                >
                  <Menu className="w-5 h-5" />
                </button>
              )}
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-semibold tracking-tight" style={{ color: 'var(--theme-text)' }}>PsicoAgenda</h2>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                className="inline-flex sm:hidden min-h-11 min-w-11 items-center justify-center rounded-md border border-slate-700/80 bg-slate-900/60 text-slate-200 hover:bg-slate-800"
                aria-label="Abrir navegación rápida"
              >
                <Search className="w-4 h-4 text-teal-400" />
              </button>
              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-700/80 bg-slate-900/60 hover:bg-slate-800/80 text-slate-300 text-xs transition-colors"
                aria-label="Abrir navegación rápida"
              >
                <Search className="w-3.5 h-3.5 text-teal-400" />
                <span>Ir a sección...</span>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-400 font-mono text-[10px]">
                  Ctrl K
                </kbd>
              </button>
              <NotificationCenter
                userType={userType}
                userName={userName}
                userPhoto={userPhoto}
                onLogout={onLogout}
                onGoToProfile={() => handleNavigate('perfil')}
              />
            </div>
          </div>
        </div>

        <div 
          className="relative z-10 p-3 sm:p-6 lg:p-8 flex flex-col"
          style={{
            minHeight: 'calc(100vh - 72px)',
            paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom, 0px))',
          }}
        >
          <div 
            className={`theme-readable relative z-10 flex flex-col flex-1 min-h-0 ${themePreferences.mode === 'light' ? 'theme-light' : ''}`}
            style={{
              color: themePreferences.mode === 'light' ? '#1a1a1a' : 'inherit'
            }}
          >
            <ErrorBoundary
              resetKey={currentView}
              onReset={() => setCurrentView((prev) => prev)}
              fallbackTitle="No pudimos cargar este apartado"
              fallbackDescription="Se detectó un error inesperado. Intenta recargar la vista o cambia de apartado."
            >
              <AnimatePresence>
                <motion.div 
                  key={currentView}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col flex-1 min-h-0"
                >
                  <Suspense
                    fallback={
                      <div className="flex flex-1 items-center justify-center py-16 text-sm text-slate-400">
                        Cargando vista...
                      </div>
                    }
                  >
                    {renderView()}
                  </Suspense>
                </motion.div>
              </AnimatePresence>
            </ErrorBoundary>
          </div>
        </div>
        <CommandPalette
          open={commandOpen}
          onOpenChange={setCommandOpen}
          userType={userType}
          onNavigate={handleNavigate}
        />
      </main>
    </div>
  );
}