import { useMemo, useState } from 'react';
import {
  Check,
  Edit3,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import type { AppState, Priority, Task, TaskCategory } from '../types';
import { formatShortDate } from '../lib/date';

interface TasksViewProps {
  state: AppState;
  onToggleTask: (id: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onOpenNewTask: () => void;
}

const CATEGORIES: ('todas' | TaskCategory)[] = ['todas', 'futbol', 'escuela', 'personal'];
const STATUS_TABS: ('pendientes' | 'completadas' | 'todas')[] = [
  'pendientes',
  'completadas',
  'todas',
];

const CAT_LABEL: Record<'todas' | TaskCategory, string> = {
  todas: 'Todas',
  futbol: 'Fútbol',
  escuela: 'Escuela',
  personal: 'Personal',
};

export function TasksView({
  state,
  onToggleTask,
  onEditTask,
  onDeleteTask,
  onOpenNewTask,
}: TasksViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<'todas' | TaskCategory>('todas');
  const [statusFilter, setStatusFilter] = useState<'pendientes' | 'completadas' | 'todas'>('todas');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.tasks
      .filter((t) => {
        if (categoryFilter !== 'todas' && t.category !== categoryFilter) return false;
        if (statusFilter === 'pendientes' && t.completed) return false;
        if (statusFilter === 'completadas' && !t.completed) return false;
        if (q && !t.title.toLowerCase().includes(q) && !(t.notes || '').toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed);
        const prioOrder: Record<Priority, number> = { alta: 0, media: 1, baja: 2 };
        if (a.dueDate !== b.dueDate) return a.dueDate.localeCompare(b.dueDate);
        return prioOrder[a.priority] - prioOrder[b.priority];
      });
  }, [state.tasks, categoryFilter, statusFilter, search]);

  const pendingCount = state.tasks.filter((t) => !t.completed).length;
  const doneCount = state.tasks.filter((t) => t.completed).length;

  return (
    <div className="space-y-6 animate-enter">
      {/* Encabezado */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-zinc-400">
            Organización Personal
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white font-display tracking-tight mt-1">
            Tareas & Pendientes
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {pendingCount} pendiente{pendingCount !== 1 ? 's' : ''} · {doneCount} completada
            {doneCount !== 1 ? 's' : ''} · Guardado automático
          </p>
        </div>

        <button
          id="tasks-new-btn"
          onClick={onOpenNewTask}
          className="btn-primary px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Nueva tarea
        </button>
      </section>

      {/* Filtros y búsqueda */}
      <section className="panel rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar tareas..."
              className="input-dark w-full rounded-xl pl-10 pr-4 py-2.5 text-sm"
            />
          </div>

          <div className="flex gap-1.5 overflow-x-auto">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setStatusFilter(tab)}
                className={`px-3 py-2 rounded-xl text-xs capitalize whitespace-nowrap transition-colors cursor-pointer ${
                  statusFilter === tab
                    ? 'bg-white text-zinc-950 font-medium'
                    : 'bg-white/[0.04] text-zinc-400 hover:text-white border border-white/8'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pt-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-full text-xs whitespace-nowrap transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-zinc-200 text-zinc-950 font-medium'
                  : 'bg-white/[0.03] text-zinc-400 hover:text-white border border-white/6'
              }`}
            >
              {CAT_LABEL[cat]}
            </button>
          ))}
        </div>
      </section>

      {/* Lista de tareas */}
      <section className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="panel rounded-2xl p-10 text-center">
            <p className="text-sm font-medium text-zinc-300">No hay tareas en esta vista</p>
            <p className="text-xs text-zinc-500 mt-1">
              Crea una nueva tarea o cambia los filtros para ver más resultados.
            </p>
          </div>
        ) : (
          filtered.map((task) => {
            const subject = task.subjectId
              ? state.subjects.find((s) => s.id === task.subjectId)
              : undefined;
            return (
              <div
                key={task.id}
                className="panel panel-hover rounded-2xl p-4 flex items-start sm:items-center gap-3.5"
              >
                <button
                  onClick={() => onToggleTask(task.id)}
                  className={`mt-0.5 sm:mt-0 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                    task.completed
                      ? 'bg-white border-white text-zinc-950'
                      : 'border-white/25 hover:border-white/60'
                  }`}
                  aria-label={task.completed ? 'Marcar pendiente' : 'Marcar completada'}
                >
                  {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-sm font-medium ${
                        task.completed ? 'line-through text-zinc-500' : 'text-zinc-100'
                      }`}
                    >
                      {task.title}
                    </span>
                    <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-zinc-300">
                      {CAT_LABEL[task.category]}
                    </span>
                    {task.priority === 'alta' && !task.completed && (
                      <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-white text-zinc-950 font-semibold">
                        Prioridad alta
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-zinc-500 mt-1 flex flex-wrap items-center gap-2">
                    <span>{formatShortDate(task.dueDate)}</span>
                    {task.dueTime && (
                      <>
                        <span>·</span>
                        <span className="font-mono">{task.dueTime}</span>
                      </>
                    )}
                    {subject && (
                      <>
                        <span>·</span>
                        <span>{subject.name}</span>
                      </>
                    )}
                    {task.notes && (
                      <>
                        <span>·</span>
                        <span className="truncate max-w-md">{task.notes}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => onEditTask(task)}
                    className="btn-ghost p-2 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
                    aria-label="Editar tarea"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onDeleteTask(task.id)}
                    className="btn-ghost p-2 rounded-lg text-zinc-500 hover:text-white cursor-pointer"
                    aria-label="Eliminar tarea"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}
