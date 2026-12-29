import type { NavSection } from '../../types';
import { NAV_ITEMS } from './Sidebar';

interface BottomNavProps {
  activeView: NavSection;
  onSelect: (view: NavSection) => void;
}

export function BottomNav({ activeView, onSelect }: BottomNavProps) {
  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 px-2 pt-2 pb-safe bg-[#08080a]/92 backdrop-blur-xl border-t border-white/10"
      aria-label="Navegación móvil"
    >
      <div className="flex items-center justify-between max-w-xl mx-auto gap-0.5">
        {NAV_ITEMS.slice(0, 6).map((item) => {
          const Icon = item.icon;
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.id)}
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-xl transition-all cursor-pointer ${
                active
                  ? 'bg-white text-zinc-950 font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] leading-none tracking-tight">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
