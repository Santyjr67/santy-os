import { useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react';
import type { AppState, CalendarEvent, TaskCategory } from '../types';
import {
  DAY_NAMES_SHORT,
  formatShortDate,
  getMonthGrid,
  parseISODate,
  toISODate,
} from '../lib/date';
import { Modal } from '../components/ui/Modal';

interface CalendarViewProps {
  state: AppState;
  onAddEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  onDeleteEvent: (id: string) => void;
}

export function CalendarView({ state, onAddEvent, onDeleteEvent }: CalendarViewProps) {
  const today = toISODate();
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedIso, setSelectedIso] = useState(today);
  const [openModal, setOpenModal] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskCategory>('futbol');
  const [date, setDate] = useState(today);
  const [startTime, setStartTime] = useState('17:00');
  const [endTime, setEndTime] = useState('18:15');
  const [location, setLocation] = useState('Cancha');
  const [notes, setNotes] = useState('');

  const grid = useMemo(() => getMonthGrid(cursor.year, cursor.month), [cursor]);
  const monthLabel = useMemo(() => {
    const label = new Date(cursor.year, cursor.month, 1).toLocaleDateString('es-MX', {
      month: 'long',
      year: 'numeric',
    });
    return label.charAt(0).toUpperCase() + label.slice(1);
  }, [cursor]);

  const changeMonth = (delta: number) => {
    setCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  };

  const selectedEvents = state.events
    .filter((e) => e.date === selectedIso)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const selectedTrainings = state.trainings.filter((tr) => tr.date === selectedIso);
  const selectedTasks = state.tasks.filter((t) => t.dueDate === selectedIso);

  const handleOpenAdd = () => {
    setDate(selectedIso);
    setOpenModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddEvent({
      title: title.trim(),
      category,
      date,
      startTime,
      endTime: endTime || undefined,
      location: location.trim() || undefined,
      notes: notes.trim() || undefined,
    });
    setTitle('');
    setNotes('');
    setOpenModal(false);
  };

  return (
    <div className="space-y-6 animate-enter">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-zinc-400">
            Agenda Central
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white font-display tracking-tight mt-1">
            Calendario Interactivo
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Coordina entrenamientos, partidos, exámenes y tareas en un solo lugar.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="btn-primary px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Nuevo evento
        </button>
      </section>

      {/* Grid Calendario + Detalle del día */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="panel rounded-2xl p-4 sm:p-6 xl:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-semibold text-white font-display">{monthLabel}</h2>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  const now = new Date();
                  setCursor({ year: now.getFullYear(), month: now.getMonth() });
                  setSelectedIso(toISODate(now));
                }}
                className="btn-ghost px-3 py-1.5 rounded-lg text-xs cursor-pointer"
              >
                Hoy
              </button>
              <button
                onClick={() => changeMonth(-1)}
                className="btn-ghost p-2 rounded-lg cursor-pointer"
                aria-label="Mes anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => changeMonth(1)}
                className="btn-ghost p-2 rounded-lg cursor-pointer"
                aria-label="Mes siguiente"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2">
            {DAY_NAMES_SHORT.map((name) => (
              <div
                key={name}
                className="text-center text-[10px] sm:text-[11px] font-mono uppercase text-zinc-500 py-1"
              >
                {name}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {grid.map((cell, idx) => {
              if (!cell) {
                return <div key={`empty-${idx}`} className="aspect-square" />;
              }
              const iso = toISODate(cell);
              const isSelected = iso === selectedIso;
              const isToday = iso === today;
              const evCount = state.events.filter((e) => e.date === iso).length;
              const trCount = state.trainings.filter((tr) => tr.date === iso).length;
              const taskCount = state.tasks.filter((t) => t.dueDate === iso && !t.completed).length;

              return (
                <button
                  key={iso}
                  onClick={() => setSelectedIso(iso)}
                  className={`aspect-square rounded-xl sm:rounded-2xl border p-1.5 sm:p-2 flex flex-col items-start justify-between transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white text-zinc-950 border-white shadow-[0_8px_24px_-12px_rgba(255,255,255,0.5)]'
                      : isToday
                        ? 'bg-white/[0.08] text-white border-white/25'
                        : 'bg-white/[0.02] text-zinc-300 border-white/6 hover:bg-white/[0.06] hover:border-white/15'
                  }`}
                >
                  <span className="text-xs sm:text-sm font-semibold tabular-nums font-display">
                    {cell.getDate()}
                  </span>
                  <div className="flex items-center gap-1 flex-wrap">
                    {trCount > 0 && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected ? 'bg-zinc-950' : 'bg-white'
                        }`}
                      />
                    )}
                    {evCount > 0 && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected ? 'bg-zinc-600' : 'bg-zinc-400'
                        }`}
                      />
                    )}
                    {taskCount > 0 && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected ? 'bg-zinc-400' : 'bg-zinc-600'
                        }`}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 mt-5 pt-4 border-t border-white/8 text-[11px] text-zinc-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-white" /> Entreno
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-zinc-400" /> Evento
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-zinc-600" /> Tarea pendiente
            </span>
          </div>
        </div>

        {/* Panel lateral del día seleccionado */}
        <div className="panel rounded-2xl p-5 sm:p-6 flex flex-col gap-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-500">
                {formatShortDate(selectedIso)}
              </div>
              <h3 className="text-lg font-semibold text-white font-display mt-0.5">
                {parseISODate(selectedIso).toLocaleDateString('es-MX', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'short',
                })}
              </h3>
            </div>
            <button
              onClick={handleOpenAdd}
              className="btn-ghost p-2 rounded-xl cursor-pointer"
              title="Añadir evento a este día"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Eventos */}
            <div>
              <div className="text-[11px] font-mono uppercase text-zinc-500 mb-2">
                Eventos ({selectedEvents.length})
              </div>
              {selectedEvents.length === 0 ? (
                <p className="text-xs text-zinc-500">Sin eventos programados.</p>
              ) : (
                <div className="space-y-2">
                  {selectedEvents.map((ev) => (
                    <div key={ev.id} className="panel-subtle rounded-xl p-3 space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-sm font-medium text-white">{ev.title}</div>
                        <button
                          onClick={() => onDeleteEvent(ev.id)}
                          className="text-zinc-500 hover:text-white p-1 cursor-pointer"
                          aria-label="Eliminar evento"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="text-[11px] text-zinc-400 flex flex-wrap items-center gap-2">
                        <span className="capitalize">{ev.category}</span>
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Clock className="w-3 h-3" />
                          {ev.startTime}
                          {ev.endTime ? `–${ev.endTime}` : ''}
                        </span>
                        {ev.location && (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {ev.location}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Entrenos */}
            {selectedTrainings.length > 0 && (
              <div>
                <div className="text-[11px] font-mono uppercase text-zinc-500 mb-2">
                  Entrenamientos ({selectedTrainings.length})
                </div>
                <div className="space-y-2">
                  {selectedTrainings.map((tr) => (
                    <div key={tr.id} className="panel-subtle rounded-xl p-3">
                      <div className="text-sm font-medium text-zinc-100">{tr.title}</div>
                      <div className="text-[11px] text-zinc-500 mt-1">
                        {tr.focus} · {tr.durationMin} min · {tr.intensity}/10
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tareas */}
            {selectedTasks.length > 0 && (
              <div>
                <div className="text-[11px] font-mono uppercase text-zinc-500 mb-2">
                  Tareas ({selectedTasks.length})
                </div>
                <div className="space-y-1.5">
                  {selectedTasks.map((t) => (
                    <div key={t.id} className="panel-subtle rounded-xl px-3 py-2 flex items-center gap-2">
                      <CalendarDays className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                      <span
                        className={`text-xs truncate ${
                          t.completed ? 'line-through text-zinc-500' : 'text-zinc-200'
                        }`}
                      >
                        {t.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Modal crear evento */}
      <Modal
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Nuevo evento"
        subtitle="Añade entrenamientos, partidos, exámenes o recordatorios"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Título</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Partido liga juvenil"
              className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1.5">Categoría</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as TaskCategory)}
                className="input-dark w-full rounded-xl px-3 py-2.5 text-sm"
              >
                <option value="futbol">Fútbol</option>
                <option value="escuela">Escuela</option>
                <option value="personal">Personal</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1.5">Fecha</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1.5">Inicio</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1.5">Fin (opcional)</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Lugar</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Ej. Cancha principal"
              className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Notas</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Detalles adicionales..."
              className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOpenModal(false)}
              className="btn-ghost flex-1 py-2.5 rounded-xl text-xs cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-primary flex-1 py-2.5 rounded-xl text-xs cursor-pointer"
            >
              Guardar evento
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
