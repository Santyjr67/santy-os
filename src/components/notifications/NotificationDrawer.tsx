import {
  Activity,
  BellOff,
  BookOpen,
  CheckCheck,
  Droplets,
  Info,
  X,
} from 'lucide-react';
import type { NavSection, NotificationItem } from '../../types';

interface NotificationDrawerProps {
  open: boolean;
  onClose: () => void;
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onNavigate: (view: NavSection) => void;
}

const TYPE_ICON = {
  futbol: Activity,
  escuela: BookOpen,
  agua: Droplets,
  sistema: Info,
};

export function NotificationDrawer({
  open,
  onClose,
  notifications,
  onMarkRead,
  onMarkAllRead,
  onNavigate,
}: NotificationDrawerProps) {
  if (!open) return null;

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Centro de notificaciones"
    >
      <div
        className="w-full max-w-sm h-full bg-[#0b0b0e] border-l border-white/10 flex flex-col animate-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-white/8 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-white font-display">
              Notificaciones
            </h2>
            <p className="text-xs text-zinc-400">
              {unread > 0 ? `${unread} sin leer` : 'Todo al día'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {unread > 0 && (
              <button
                onClick={onMarkAllRead}
                className="btn-ghost px-2.5 py-1.5 rounded-lg text-[11px] flex items-center gap-1 cursor-pointer"
                title="Marcar todas como leídas"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Leer todo</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="btn-ghost p-2 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Cerrar notificaciones"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {notifications.length === 0 ? (
            <div className="h-60 flex flex-col items-center justify-center text-center text-zinc-500">
              <BellOff className="w-8 h-8 mb-2 opacity-50" />
              <p className="text-sm font-medium text-zinc-400">Sin alertas nuevas</p>
              <p className="text-xs mt-1">
                Tus entrenos, tareas y recordatorios de agua aparecerán aquí.
              </p>
            </div>
          ) : (
            notifications.map((item) => {
              const Icon = TYPE_ICON[item.type];
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onMarkRead(item.id);
                    if (item.actionView) {
                      onNavigate(item.actionView);
                      onClose();
                    }
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                    item.read
                      ? 'bg-white/[0.02] border-white/6 opacity-70 hover:opacity-100'
                      : 'bg-white/[0.055] border-white/15 hover:bg-white/[0.08]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-white/[0.07] border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4 text-zinc-100" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-white truncate">
                          {item.title}
                        </span>
                        {!item.read && (
                          <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                        {item.message}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
