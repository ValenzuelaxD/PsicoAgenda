import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  CalendarCheck,
  CalendarDays,
  FileText,
  Home,
  Search,
  ShieldCheck,
  User,
  Users,
  X,
} from 'lucide-react';
import { ViewType } from './Dashboard';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  userType: 'psicologo' | 'paciente' | 'admin';
  onNavigate: (view: ViewType) => void;
}

interface CommandItem {
  id: ViewType;
  label: string;
  description: string;
  keywords: string;
  icon: typeof Home;
}

export function CommandPalette({ open, onOpenChange, userType, onNavigate }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const items = useMemo<CommandItem[]>(() => {
    if (userType === 'admin') {
      return [
        { id: 'admin-solicitudes', label: 'Solicitudes de Psicólogas', description: 'Aprobar o rechazar registros pendientes', keywords: 'admin solicitudes aprobar rechazar', icon: ShieldCheck },
        { id: 'perfil', label: 'Mi Perfil', description: 'Datos de cuenta y apariencia', keywords: 'perfil cuenta tema password', icon: User },
      ];
    }

    if (userType === 'psicologo') {
      return [
        { id: 'inicio', label: 'Inicio', description: 'Resumen de tu jornada clínica', keywords: 'dashboard inicio resumen hoy', icon: Home },
        { id: 'mi-agenda', label: 'Mi Agenda', description: 'Configurar horarios y disponibilidad', keywords: 'agenda horarios disponibilidad', icon: CalendarDays },
        { id: 'programar-cita', label: 'Programar Cita', description: 'Agendar nueva sesión presencial o Zoom', keywords: 'programar cita nueva zoom', icon: Calendar },
        { id: 'citas', label: 'Gestionar Citas', description: 'Ver, confirmar, modificar o cancelar citas', keywords: 'citas gestionar zoom reagendar', icon: CalendarCheck },
        { id: 'buscar-paciente', label: 'Buscar Paciente', description: 'Consultar fichas y expedientes', keywords: 'buscar paciente ficha', icon: Search },
        { id: 'registro-paciente', label: 'Registrar Paciente', description: 'Dar de alta un nuevo paciente', keywords: 'registrar nuevo paciente alta', icon: Users },
        { id: 'bitacora', label: 'Bitácora de Pacientes', description: 'Notas clínicas, diagnósticos y seguimiento', keywords: 'bitacora notas historial clinico', icon: BookOpen },
        { id: 'reportes', label: 'Reportes de Citas', description: 'Métricas, gráficas y exportación PDF/Excel', keywords: 'reportes pdf excel metricas horas', icon: FileText },
        { id: 'perfil', label: 'Mi Perfil', description: 'Cédula, especialidad, consultorio y tema', keywords: 'perfil cedula consultorio tema', icon: User },
      ];
    }

    return [
      { id: 'inicio', label: 'Inicio', description: 'Tus próximas sesiones y resumen', keywords: 'inicio dashboard resumen', icon: Home },
      { id: 'agendar', label: 'Solicitar Cita', description: 'Reservar sesión presencial o en línea', keywords: 'agendar solicitar cita zoom', icon: Calendar },
      { id: 'citas', label: 'Mis Citas', description: 'Reagendar, cancelar o entrar a videollamada', keywords: 'citas mis citas zoom', icon: CalendarCheck },
      { id: 'historial', label: 'Historial Clínico', description: 'Consultar tus sesiones anteriores', keywords: 'historial clinico sesiones', icon: FileText },
      { id: 'perfil', label: 'Mi Perfil', description: 'Datos personales y contacto de emergencia', keywords: 'perfil datos cuenta tema', icon: User },
    ];
  }, [userType]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.keywords.includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, open]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpenChange(!open);
      } else if (event.key === 'Escape' && open) {
        event.preventDefault();
        onOpenChange(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  if (!open) return null;

  const handleSelect = (view: ViewType) => {
    onNavigate(view);
    onOpenChange(false);
    setQuery('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/75 backdrop-blur-sm px-4"
      style={{ paddingTop: '12vh' }}
      onClick={() => onOpenChange(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Navegación rápida"
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-700/80">
          <Search className="w-4 h-4 text-teal-400 flex-shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((prev) => (prev + 1) % Math.max(filtered.length, 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((prev) => (prev - 1 + Math.max(filtered.length, 1)) % Math.max(filtered.length, 1));
              } else if (e.key === 'Enter' && filtered[selectedIndex]) {
                e.preventDefault();
                handleSelect(filtered[selectedIndex].id);
              }
            }}
            placeholder="Ir a una sección (citas, agenda, bitácora, reportes...)"
            className="w-full bg-transparent text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Cerrar búsqueda rápida"
            className="p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              No se encontraron secciones para &ldquo;{query}&rdquo;.
            </p>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                    isSelected ? 'bg-teal-500/15 text-white' : 'text-slate-200 hover:bg-slate-800/80'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      isSelected ? 'bg-teal-500/25 text-teal-300' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{item.label}</p>
                    <p className="text-xs text-slate-400 truncate">{item.description}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-2 border-t border-slate-800 text-xs text-slate-400 bg-slate-950/60">
          <span>↑↓ para navegar · Enter para abrir</span>
          <span>Esc para cerrar</span>
        </div>
      </div>
    </div>
  );
}
