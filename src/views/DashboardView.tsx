import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  CalendarDays,
  Check,
  CheckSquare,
  Clock,
  Droplets,
  Flame,
  Minus,
  Plus,
} from 'lucide-react';
import type { AppState, NavSection } from '../types';
import {
  DAY_LETTERS,
  formatLongDate,
  formatShortDate,
  getGreeting,
  getWeekDates,
  toISODate,
} from '../lib/date';
import { MinecraftAssistant } from '../components/assistant/MinecraftAssistant';
import { ProgressRing } from '../components/ui/ProgressRing';

interface DashboardViewProps {
  state: AppState;
  now: Date;
  onNavigate: (view: NavSection) => void;
  onToggleTask: (id: string) => void;
  onAddWater: (delta?: number) => void;
  onOpenNewTask: () => void;
  onOpenNewTraining: () => void;
}

export function DashboardView({
  state,
  now,
  onNavigate,
  onToggleTask,
  onAddWater,
  onOpenNewTask,
  onOpenNewTraining,
}: DashboardViewProps) {
  const today = toISODate(now);
  const weekDates = useMemo(() => getWeekDates(now), [now.toDateString()]);
  const [selectedDayIso, setSelectedDayIso] = useState(today);

  const todayTasks = useMemo(
    () =>
      state.tasks
        .filter((t) => t.dueDate <= today)
        .sort((a, b) => Number(a.completed) - Number(b.completed)),
    [state.tasks, today]
  );

  const completedToday = todayTasks.filter((t) => t.completed).length;
  const taskProgress =
    todayTasks.length > 0 ? Math.round((completedToday / todayTasks.length) * 100) : 100;

  const todayWater = state.hydration.logs[today] || 0;
  const waterGoal = state.profile.dailyWaterGoalMl;
  const waterPct = Math.min(100, Math.round((todayWater / Math.max(1, waterGoal)) * 100));

  const weekStartIso = toISODate(weekDates[0]);
  const weekEndIso = toISODate(weekDates[6]);
  const weeklyTrainings = state.trainings.filter(
    (tr) => tr.date >= weekStartIso && tr.date <= weekEndIso && tr.completed
  );

  const upcomingEvents = useMemo(
    () =>
      state.events
        .filter((e) => e.date >= today)
        .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
        .slice(0, 4),
    [state.events, today]
  );

  const selectedDayEvents = state.events
    .filter((e) => e.date === selectedDayIso)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
  const selectedDayTrainings = state.trainings.filter((tr) => tr.date === selectedDayIso);

  const greeting = getGreeting(now.getHours());

  return (
    <div className="space-y-6 animate-enter">
      {/* Encabezado con saludo personalizado */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-zinc-400">
            {formatLongDate(now)}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-white font-display tracking-tight mt-1.5">
            {greeting}, {state.profile.name}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {state.profile.position} · {state.profile.heightCm / 100} m · Enfoque en{' '}
            {state.profile.objective.toLowerCase()}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onOpenNewTraining}
            className="btn-ghost px-3.5 py-2.5 rounded-xl text-xs font-medium flex items-center gap-1.5 cursor-pointer"
          >
            <Activity className="w-3.5 h-3.5" />
            Registrar entreno
          </button>
          <button
            onClick={onOpenNewTask}
            className="btn-primary px-3.5 py-2.5 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Nueva tarea
          </button>
        </div>
      </section>

      {/* Avatar de Minecraft como Asistente Personal */}
      <MinecraftAssistant state={state} now={now} />

      {/* Resumen de métricas del día */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <button
          onClick={() => onNavigate('tasks')}
          className="panel panel-hover rounded-2xl p-4 sm:p-5 text-left cursor-pointer"
        >
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium">Tareas de hoy</span>
            <CheckSquare className="w-4 h-4 text-zinc-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold text-white font-display tabular-nums">
              {completedToday}/{todayTasks.length}
            </span>
          </div>
          <div className="mt-3 h-1 rounded-full bg-white/8 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-zinc-400 to-white rounded-full transition-all duration-500"
              style={{ width: `${taskProgress}%` }}
            />
          </div>
        </button>

        <button
          onClick={() => onNavigate('football')}
          className="panel panel-hover rounded-2xl p-4 sm:p-5 text-left cursor-pointer"
        >
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium">Entrenos semana</span>
            <Activity className="w-4 h-4 text-zinc-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-bold text-white font-display tabular-nums">
              {weeklyTrainings.length}/{state.profile.targetDaysPerWeek}
            </span>
            <span className="text-[11px] text-zinc-500">cancha</span>
          </div>
          <div className="mt-3 h-1 rounded-full bg-white/8 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-zinc-400 to-white rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, (weeklyTrainings.length / Math.max(1, state.profile.targetDaysPerWeek)) * 100)}%`,
              }}
            />
          </div>
        </button>

        <div className="panel panel-hover rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium">Hidratación</span>
            <Droplets className="w-4 h-4 text-zinc-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-bold text-white font-display tabular-nums">
              {(todayWater / 1000).toFixed(2)}
            </span>
            <span className="text-xs text-zinc-500">/ {(waterGoal / 1000).toFixed(1)} L</span>
          </div>
          <div className="mt-3 h-1 rounded-full bg-white/8 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-zinc-400 to-white rounded-full transition-all duration-500"
              style={{ width: `${waterPct}%` }}
            />
          </div>
        </div>

        <button
          onClick={() => onNavigate('stats')}
          className="panel panel-hover rounded-2xl p-4 sm:p-5 text-left cursor-pointer"
        >
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-medium">Racha activa</span>
            <Flame className="w-4 h-4 text-zinc-500" />
          </div>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-bold text-white font-display tabular-nums">
              {state.streakDays}
            </span>
            <span className="text-xs text-zinc-500">días</span>
          </div>
          <p className="mt-2.5 text-[11px] text-zinc-500 truncate">
            Constancia deportiva y escolar
          </p>
        </button>
      </section>

      {/* Grid principal: Calendario semanal + Control de hidratación */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-5">
        {/* Calendario semanal interactivo */}
        <div className="panel rounded-2xl p-5 sm:p-6 xl:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold text-white font-display tracking-tight">
                Calendario semanal
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Selecciona un día para ver entrenos y eventos
              </p>
            </div>
            <button
              onClick={() => onNavigate('calendar')}
              className="text-xs text-zinc-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              Ver mes
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
            {weekDates.map((d, idx) => {
              const iso = toISODate(d);
              const isToday = iso === today;
              const isSelected = iso === selectedDayIso;
              const hasEvent = state.events.some((e) => e.date === iso);
              const hasTraining = state.trainings.some((tr) => tr.date === iso);

              return (
                <button
                  key={iso}
                  onClick={() => setSelectedDayIso(iso)}
                  className={`flex flex-col items-center justify-between py-3 px-1 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white text-zinc-950 border-white shadow-[0_8px_24px_-10px_rgba(255,255,255,0.45)]'
                      : isToday
                        ? 'bg-white/[0.08] text-white border-white/25'
                        : 'bg-white/[0.025] text-zinc-300 border-white/6 hover:bg-white/[0.06] hover:border-white/15'
                  }`}
                >
                  <span
                    className={`text-[10px] font-mono uppercase ${
                      isSelected ? 'text-zinc-600' : 'text-zinc-500'
                    }`}
                  >
                    {DAY_LETTERS[idx]}
                  </span>
                  <span className="text-base sm:text-lg font-semibold font-display tabular-nums mt-1">
                    {d.getDate()}
                  </span>
                  <div className="flex items-center gap-1 mt-1.5 h-1.5">
                    {hasTraining && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected ? 'bg-zinc-950' : 'bg-white'
                        }`}
                        title="Entrenamiento"
                      />
                    )}
                    {hasEvent && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected ? 'bg-zinc-700' : 'bg-zinc-400'
                        }`}
                        title="Evento"
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detalle del día seleccionado */}
          <div className="mt-5 pt-4 border-t border-white/8 space-y-2.5">
            <div className="text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-500">
              Agenda · {formatShortDate(selectedDayIso)}
            </div>
            {selectedDayEvents.length === 0 && selectedDayTrainings.length === 0 ? (
              <p className="text-xs text-zinc-500 py-2">
                No hay sesiones ni eventos registrados para este día.
              </p>
            ) : (
              <div className="space-y-2">
                {selectedDayEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="panel-subtle rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-zinc-100 truncate">
                        {ev.title}
                      </div>
                      <div className="text-[11px] text-zinc-500 mt-0.5 capitalize">
                        {ev.category} {ev.location ? `· ${ev.location}` : ''}
                      </div>
                    </div>
                    <span className="text-xs font-mono text-zinc-300 tabular-nums shrink-0 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-zinc-500" />
                      {ev.startTime}
                    </span>
                  </div>
                ))}
                {selectedDayTrainings.map((tr) => (
                  <div
                    key={tr.id}
                    className="panel-subtle rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-zinc-100 truncate">
                        {tr.title}
                      </div>
                      <div className="text-[11px] text-zinc-500 mt-0.5">
                        {tr.focus} · {tr.durationMin} min · Intensidad {tr.intensity}/10
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-zinc-300 shrink-0">
                      Completado
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Módulo rápido de hidratación */}
        <div className="panel rounded-2xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white font-display tracking-tight">
                Hidratación
              </h2>
              <span className="text-[11px] font-mono text-zinc-500">
                Cada {state.profile.waterReminderMinutes} min
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              Meta diaria: {waterGoal} ml ({Math.round(waterGoal / state.profile.waterCupMl)} vasos)
            </p>
          </div>

          <div className="flex flex-col items-center my-5">
            <ProgressRing
              value={waterPct}
              size={128}
              strokeWidth={8}
              label={`${waterPct}%`}
              sublabel={`${todayWater} ml`}
            />
          </div>

          <div className="space-y-2">
            <button
              onClick={() => onAddWater(state.profile.waterCupMl)}
              className="btn-primary w-full py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Droplets className="w-3.5 h-3.5" />
              Sumar vaso (+{state.profile.waterCupMl} ml)
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onAddWater(500)}
                className="btn-ghost py-2 rounded-xl text-xs font-mono cursor-pointer"
              >
                +500 ml
              </button>
              <button
                onClick={() => onAddWater(-state.profile.waterCupMl)}
                className="btn-ghost py-2 rounded-xl text-xs flex items-center justify-center gap-1 cursor-pointer"
              >
                <Minus className="w-3 h-3" />
                Restar
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Grid inferior: Tareas del día + Próximos eventos */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        {/* Resumen de tareas */}
        <div className="panel rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-white font-display tracking-tight">
                Actividades de hoy
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Marca las tareas conforme las completes
              </p>
            </div>
            <button
              onClick={() => onNavigate('tasks')}
              className="text-xs text-zinc-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              Ver todas
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            {todayTasks.length === 0 ? (
              <p className="text-xs text-zinc-500 py-4">No tienes tareas para hoy.</p>
            ) : (
              todayTasks.slice(0, 5).map((task) => (
                <button
                  key={task.id}
                  onClick={() => onToggleTask(task.id)}
                  className="w-full panel-subtle rounded-xl p-3 flex items-center gap-3 hover:border-white/15 transition-colors text-left cursor-pointer"
                >
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                      task.completed
                        ? 'bg-white border-white text-zinc-950'
                        : 'border-white/25 hover:border-white/50'
                    }`}
                  >
                    {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-sm truncate ${
                        task.completed ? 'line-through text-zinc-500' : 'text-zinc-100'
                      }`}
                    >
                      {task.title}
                    </div>
                    <div className="text-[11px] text-zinc-500 capitalize flex items-center gap-2 mt-0.5">
                      <span>{task.category}</span>
                      {task.dueTime && (
                        <>
                          <span>·</span>
                          <span className="font-mono">{task.dueTime}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 shrink-0">
                    {task.priority}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Próximos eventos */}
        <div className="panel rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-white font-display tracking-tight">
                Próximos eventos
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Partidos, entrenos y fechas escolares
              </p>
            </div>
            <button
              onClick={() => onNavigate('calendar')}
              className="text-xs text-zinc-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
            >
              Calendario
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            {upcomingEvents.length === 0 ? (
              <p className="text-xs text-zinc-500 py-4">Sin eventos próximos registrados.</p>
            ) : (
              upcomingEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="panel-subtle rounded-xl p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0">
                      <CalendarDays className="w-4 h-4 text-zinc-200" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-zinc-100 truncate">
                        {ev.title}
                      </div>
                      <div className="text-[11px] text-zinc-500 capitalize mt-0.5">
                        {ev.category}
                        {ev.location ? ` · ${ev.location}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-medium text-zinc-200">
                      {formatShortDate(ev.date)}
                    </div>
                    <div className="text-[11px] font-mono text-zinc-500 tabular-nums">
                      {ev.startTime}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
