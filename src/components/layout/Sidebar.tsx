import {
  Activity,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckSquare,
  Cloud,
  HardDrive,
  LayoutDashboard,
  Settings,
} from 'lucide-react';
import type { NavSection } from '../../types';
import type { SyncStatus } from '../../hooks/useSantyStore';

interface SidebarProps {
  activeView: NavSection;
  onSelect: (view: NavSection) => void;
  pendingTasksCount: number;
  syncStatus: SyncStatus;
  profileName: string;
  position: string;
}

export const NAV_ITEMS: {
  id: NavSection;
  label: string;
  shortLabel: string;
  icon: typeof LayoutDashboard;
}[] = [
  { id: 'dashboard', label: 'Inicio', shortLabel: 'Inicio', icon: LayoutDashboard },
  { id: 'football', label: 'Fútbol', shortLabel: 'Fútbol', icon: Activity },
  { id: 'school', label: 'Escuela', shortLabel: 'Escuela', icon: BookOpen },
  { id: 'tasks', label: 'Tareas', shortLabel: 'Tareas', icon: CheckSquare },
  { id: 'calendar', label: 'Calendario', shortLabel: 'Agenda', icon: CalendarDays },
  { id: 'stats', label: 'Estadísticas', shortLabel: 'Stats', icon: BarChart3 },
  { id: 'settings', label: 'Configuración', shortLabel: 'Ajustes', icon: Settings },
];

export function Sidebar({
  activeView,
  onSelect,
  pendingTasksCount,
  syncStatus,
  profileName,
  position,
}: SidebarProps) {
  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 xl:w-72 shrink-0 h-dvh sticky top-0 border-r border-white/8 bg-[#070709]/90 backdrop-blur-xl px-4 py-6">
      {/* Marca SANTY OS */}
      <div className="flex items-center gap-3 px-2 mb-8">
        <div className="w-10 h-10 rounded-xl overflow-hidden border border-white/15 bg-black shrink-0 shadow-lg">
          <img
            src={`${import.meta.env.BASE_URL}santy-logo.jpg`}
            alt="SANTY OS logo"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="min-w-0">
          <div className="font-display font-bold text-base tracking-[0.08em] text-white leading-tight">
            SANTY OS
          </div>
          <div className="text-[11px] text-zinc-500 font-mono tracking-wider">
            PERSONAL · V1.0
          </div>
        </div>
      </div>

      {/* Navegación principal */}
      <nav className="flex-1 space-y-1" aria-label="Navegación principal">
        <div className="px-3 mb-2 text-[10px] font-mono uppercase tracking-[0.18em] text-zinc-600">
          Módulos
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              id={`nav-${item.id}`}
              onClick={() => onSelect(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                active
                  ? 'bg-white text-zinc-950 shadow-[0_6px_24px_-8px_rgba(255,255,255,0.45)]'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.05]'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${active ? 'text-zinc-950' : 'text-zinc-400'}`} />
                <span>{item.label}</span>
              </span>
              {item.id === 'tasks' && pendingTasksCount > 0 && (
                <span
                  className={`text-[11px] font-mono px-2 py-0.5 rounded-full tabular-nums ${
                    active ? 'bg-zinc-950/15 text-zinc-950' : 'bg-white/10 text-zinc-200'
                  }`}
                >
                  {pendingTasksCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Estado de guardado y perfil compacto */}
      <div className="mt-6 space-y-3">
        <div className="panel-subtle rounded-xl p-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center shrink-0">
            {syncStatus === 'local' ? (
              <HardDrive className="w-4 h-4 text-zinc-300" />
            ) : (
              <Cloud className="w-4 h-4 text-white" />
            )}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-zinc-200 truncate">
              {syncStatus === 'local'
                ? 'Guardado automático'
                : syncStatus === 'syncing'
                  ? 'Sincronizando...'
                  : syncStatus === 'error'
                    ? 'Error de nube'
                    : 'Supabase conectado'}
            </div>
            <div className="text-[11px] text-zinc-500 truncate">
              {syncStatus === 'local' ? 'LocalStorage activo' : 'Respaldo en línea'}
            </div>
          </div>
        </div>

        <button
          onClick={() => onSelect('football')}
          className="w-full panel-subtle rounded-xl p-2.5 flex items-center gap-3 hover:border-white/15 transition-colors cursor-pointer text-left"
        >
          <img
            src={`${import.meta.env.BASE_URL}santy-avatar.jpg`}
            alt={profileName}
            className="w-9 h-9 rounded-lg object-cover border border-white/15"
          />
          <div className="min-w-0">
            <div className="text-xs font-semibold text-white truncate">{profileName}</div>
            <div className="text-[11px] text-zinc-400 truncate">
              {position} · 1.69 m
            </div>
          </div>
        </button>
      </div>
    </aside>
  );
}
