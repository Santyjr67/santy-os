import { useMemo } from 'react';
import { Activity, CheckSquare, Droplets, Flame, Trophy } from 'lucide-react';
import type { AppState } from '../types';
import { addDays, parseISODate, toISODate } from '../lib/date';
import { ProgressRing } from '../components/ui/ProgressRing';

interface StatsViewProps {
  state: AppState;
}

export function StatsView({ state }: StatsViewProps) {
  const today = toISODate();

  // Últimos 7 días para hidratación y entrenos
  const last7Days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const iso = addDays(today, i - 6);
      const d = parseISODate(iso);
      const label = d.toLocaleDateString('es-MX', { weekday: 'short' }).replace('.', '');
      const waterMl = state.hydration.logs[iso] || 0;
      const minutes = state.trainings
        .filter((tr) => tr.date === iso)
        .reduce((acc, tr) => acc + tr.durationMin, 0);
      return { iso, label, waterMl, minutes };
    });
  }, [state.hydration.logs, state.trainings, today]);

  const maxWater = Math.max(state.profile.dailyWaterGoalMl, ...last7Days.map((d) => d.waterMl), 1);
  const maxMinutes = Math.max(60, ...last7Days.map((d) => d.minutes));

  const totalTasks = state.tasks.length;
  const completedTasks = state.tasks.filter((t) => t.completed).length;
  const taskCompletionPct =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 100;

  const weeklyMinutes = last7Days.reduce((acc, d) => acc + d.minutes, 0);
  const avgWater = Math.round(
    last7Days.reduce((acc, d) => acc + d.waterMl, 0) / last7Days.length
  );

  // Distribución de enfoque de entrenamiento
  const focusCounts = useMemo(() => {
    const map: Record<string, number> = {};
    state.trainings.forEach((tr) => {
      map[tr.focus] = (map[tr.focus] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [state.trainings]);

  const categoryBreakdown = useMemo(() => {
    const cats: ('futbol' | 'escuela' | 'personal')[] = ['futbol', 'escuela', 'personal'];
    const labels = { futbol: 'Fútbol', escuela: 'Escuela', personal: 'Personal' };
    return cats.map((cat) => {
      const list = state.tasks.filter((t) => t.category === cat);
      const done = list.filter((t) => t.completed).length;
      const pct = list.length > 0 ? Math.round((done / list.length) * 100) : 0;
      return { cat, label: labels[cat], total: list.length, done, pct };
    });
  }, [state.tasks]);

  const avgGrade =
    state.subjects.length > 0
      ? (state.subjects.reduce((acc, s) => acc + s.grade, 0) / state.subjects.length).toFixed(2)
      : '—';

  return (
    <div className="space-y-6 animate-enter">
      {/* Header */}
      <section>
        <p className="text-xs font-mono uppercase tracking-[0.18em] text-zinc-400">
          Análisis Personal
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-white font-display tracking-tight mt-1">
          Estadísticas de Rendimiento
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Visualiza tu constancia en cancha, escuela e hidratación.
        </p>
      </section>

      {/* KPIs resumen */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="panel rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span>Minutos (7 días)</span>
            <Activity className="w-4 h-4 text-zinc-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-white font-display mt-3 tabular-nums">
            {weeklyMinutes}
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">
            Entrenamiento en {state.profile.trainingLocation.toLowerCase()}
          </p>
        </div>

        <div className="panel rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span>Hidratación media</span>
            <Droplets className="w-4 h-4 text-zinc-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-white font-display mt-3 tabular-nums">
            {(avgWater / 1000).toFixed(2)} L
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">
            Meta: {(state.profile.dailyWaterGoalMl / 1000).toFixed(1)} L / día
          </p>
        </div>

        <div className="panel rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span>Promedio escolar</span>
            <Trophy className="w-4 h-4 text-zinc-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-white font-display mt-3 tabular-nums">
            {avgGrade}
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">
            {state.subjects.length} materias activas
          </p>
        </div>

        <div className="panel rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span>Racha actual</span>
            <Flame className="w-4 h-4 text-zinc-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-white font-display mt-3 tabular-nums">
            {state.streakDays} d
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Disciplina acumulada</p>
        </div>
      </section>

      {/* Gráficas de barras minimalistas en blanco/plateado */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        <div className="panel rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-white font-display">
                Carga de entrenamiento (7 días)
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">Minutos por día</p>
            </div>
            <span className="text-xs font-mono text-zinc-400 tabular-nums">
              {weeklyMinutes} min
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4">
            {last7Days.map((d) => {
              const heightPct = d.minutes > 0 ? Math.max(10, (d.minutes / maxMinutes) * 100) : 4;
              return (
                <div key={d.iso} className="flex flex-col items-center h-full justify-end gap-2">
                  <span className="text-[10px] font-mono text-zinc-400 tabular-nums h-4">
                    {d.minutes}
                  </span>
                  <div className="w-full max-w-[34px] h-full flex items-end bg-white/[0.03] rounded-lg overflow-hidden">
                    <div
                      className={`w-full rounded-lg transition-all duration-500 ${
                        d.minutes > 0
                          ? 'bg-gradient-to-t from-zinc-500 via-zinc-200 to-white'
                          : 'bg-white/[0.08]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-mono uppercase text-zinc-500">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="panel rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-semibold text-white font-display">
                Hidratación diaria (7 días)
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Objetivo diario: {state.profile.dailyWaterGoalMl} ml
              </p>
            </div>
            <span className="text-xs font-mono text-zinc-400 tabular-nums">
              Prom. {avgWater} ml
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4">
            {last7Days.map((d) => {
              const pct = Math.max(4, Math.min(100, (d.waterMl / maxWater) * 100));
              const metGoal = d.waterMl >= state.profile.dailyWaterGoalMl;
              return (
                <div key={d.iso} className="flex flex-col items-center h-full justify-end gap-2">
                  <span className="text-[10px] font-mono text-zinc-400 tabular-nums h-4">
                    {d.waterMl > 0 ? `${(d.waterMl / 1000).toFixed(1)}` : ''}
                  </span>
                  <div className="w-full max-w-[34px] h-full flex items-end bg-white/[0.03] rounded-lg overflow-hidden">
                    <div
                      className={`w-full rounded-lg transition-all duration-500 ${
                        metGoal
                          ? 'bg-gradient-to-t from-zinc-300 to-white'
                          : 'bg-gradient-to-t from-zinc-700 to-zinc-400'
                      }`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-mono uppercase text-zinc-500">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Cumplimiento de tareas + Distribución de entrenos */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        <div className="panel rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-semibold text-white font-display">
                Cumplimiento de tareas
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                {completedTasks} de {totalTasks} tareas completadas
              </p>
            </div>
            <CheckSquare className="w-4 h-4 text-zinc-500" />
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <ProgressRing
              value={taskCompletionPct}
              size={116}
              strokeWidth={8}
              label={`${taskCompletionPct}%`}
              sublabel="global"
            />
            <div className="flex-1 w-full space-y-3.5">
              {categoryBreakdown.map((item) => (
                <div key={item.cat}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-zinc-200 font-medium">{item.label}</span>
                    <span className="font-mono text-zinc-400 tabular-nums">
                      {item.done}/{item.total} ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-zinc-400 to-white rounded-full transition-all duration-500"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="panel rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-semibold text-white font-display">
            Enfoque de tus entrenamientos
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5 mb-5">
            Distribución histórica por capacidad física o técnica
          </p>

          {focusCounts.length === 0 ? (
            <p className="text-xs text-zinc-500 py-8 text-center">
              Registra entrenamientos para ver tus estadísticas de enfoque.
            </p>
          ) : (
            <div className="space-y-3.5">
              {focusCounts.map(([focus, count]) => {
                const pct = Math.round((count / Math.max(1, state.trainings.length)) * 100);
                return (
                  <div key={focus}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-zinc-200 font-medium">{focus}</span>
                      <span className="font-mono text-zinc-400 tabular-nums">
                        {count} sesión{count > 1 ? 'es' : ''} · {pct}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/8 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-zinc-500 to-white rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
