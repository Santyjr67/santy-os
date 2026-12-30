import { Bell, Droplets, Plus, Settings } from 'lucide-react';
import type { NavSection } from '../../types';
import { formatClock, formatLongDate } from '../../lib/date';

interface TopBarProps {
  now: Date;
  activeView: NavSection;
  unreadCount: number;
  todayWaterMl: number;
  waterGoalMl: number;
  onAddWater: () => void;
  onOpenNotifications: () => void;
  onOpenSettings: () => void;
  onQuickAddTask: () => void;
}

const VIEW_TITLES: Record<NavSection, string> = {
  dashboard: 'Centro de Control',
  football: 'Perfil Deportivo',
  school: 'Escuela & Materias',
  tasks: 'Gestión de Tareas',
  calendar: 'Calendario Interactivo',
  stats: 'Estadísticas',
  settings: 'Configuración & Nube',
};

export function TopBar({
  now,
  activeView,
  unreadCount,
  todayWaterMl,
  waterGoalMl,
  onAddWater,
  onOpenNotifications,
  onOpenSettings,
  onQuickAddTask,
}: TopBarProps) {
  const pct = Math.min(100, Math.round((todayWaterMl / Math.max(1, waterGoalMl)) * 100));

  return (
    <header className="sticky top-0 z-30 border-b border-white/8 bg-[#070709]/80 backdrop-blur-xl px-4 sm:px-6 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="lg:hidden w-8 h-8 rounded-lg overflow-hidden border border-white/15 shrink-0">
            <img src={`${import.meta.env.BASE_URL}santy-logo.jpg`} alt="SANTY OS" className="w-full h-full object-cover" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-white truncate font-display tracking-tight">
              {VIEW_TITLES[activeView]}
            </div>
            <div className="text-[11px] text-zinc-400 truncate flex items-center gap-2">
              <span className="hidden sm:inline">{formatLongDate(now)}</span>
              <span className="hidden sm:inline text-zinc-600">·</span>
              <span className="font-mono text-zinc-300 tabular-nums">{formatClock(now)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            id="topbar-water-btn"
            onClick={onAddWater}
            className="btn-ghost px-2.5 sm:px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            title="Sumar un vaso de agua"
          >
            <Droplets className="w-3.5 h-3.5 text-zinc-200" />
            <span className="hidden sm:inline tabular-nums font-mono">{pct}%</span>
            <span className="sm:hidden tabular-nums font-mono">+1</span>
          </button>

          <button
            id="topbar-add-task-btn"
            onClick={onQuickAddTask}
            className="btn-primary px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Nueva tarea</span>
          </button>

          <button
            id="topbar-notifications-btn"
            onClick={onOpenNotifications}
            className="btn-ghost relative p-2 rounded-xl text-zinc-300 hover:text-white cursor-pointer"
            aria-label="Abrir notificaciones"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-white text-zinc-950 text-[10px] font-bold flex items-center justify-center tabular-nums">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          <button
            onClick={onOpenSettings}
            className="lg:hidden btn-ghost p-2 rounded-xl text-zinc-300 hover:text-white cursor-pointer"
            aria-label="Configuración"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
