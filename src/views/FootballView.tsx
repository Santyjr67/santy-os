import { useMemo, useState } from 'react';
import {
  Activity,
  Clock,
  Flame,
  MapPin,
  Plus,
  Timer,
  Trash2,
  Zap,
} from 'lucide-react';
import type { AppState, TrainingFocus, TrainingSession } from '../types';
import { formatShortDate, toISODate } from '../lib/date';
import { Modal } from '../components/ui/Modal';

interface FootballViewProps {
  state: AppState;
  onAddTraining: (training: Omit<TrainingSession, 'id' | 'createdAt'>) => void;
  onDeleteTraining: (id: string) => void;
}

const FOCUS_OPTIONS: TrainingFocus[] = [
  'Velocidad',
  'Aceleración',
  'Explosividad',
  'Técnica',
  'Partido',
  'Recuperación',
];

const RECOMMENDED_DRILLS: {
  title: string;
  focus: TrainingFocus;
  duration: number;
  desc: string;
  steps: string[];
}[] = [
  {
    title: 'Salidas explosivas 0–15 m',
    focus: 'Aceleración',
    duration: 25,
    desc: 'Mejora el primer paso para desbordar por banda en duelos 1v1.',
    steps: [
      '6×10 m desde postura de extremo (descanso 90 s)',
      '4×15 m con giro rápido a la señal (descanso 2 min)',
      'Técnica de braceo y empuje diagonal',
    ],
  },
  {
    title: 'Pliometría reactiva en cancha',
    focus: 'Explosividad',
    duration: 20,
    desc: 'Potencia de piernas con bajo volumen y máxima calidad.',
    steps: [
      '4×5 saltos horizontales con cada pierna',
      '4×6 saltos reactivos continuos en pasto',
      '3×20 m zancada amplia explosiva',
    ],
  },
  {
    title: 'Diagonal + cambio de ritmo',
    focus: 'Velocidad',
    duration: 30,
    desc: 'Simula situaciones reales de partido para extremo.',
    steps: [
      'Conducción rápida 20 m + freno y arranque',
      'Recorte hacia dentro + disparo al segundo palo',
      '4×30 m sprint lanzado con 3 min de pausa',
    ],
  },
];

export function FootballView({
  state,
  onAddTraining,
  onDeleteTraining,
}: FootballViewProps) {
  const { profile, trainings } = state;
  const [filter, setFilter] = useState<'Todos' | TrainingFocus>('Todos');
  const [openModal, setOpenModal] = useState(false);

  const [title, setTitle] = useState('');
  const [focus, setFocus] = useState<TrainingFocus>('Explosividad');
  const [date, setDate] = useState(toISODate());
  const [durationMin, setDurationMin] = useState(60);
  const [intensity, setIntensity] = useState(8);
  const [location, setLocation] = useState(profile.trainingLocation || 'Cancha');
  const [drillsText, setDrillsText] = useState('');
  const [sprintBestSec, setSprintBestSec] = useState('');
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    const sorted = [...trainings].sort((a, b) => b.date.localeCompare(a.date));
    if (filter === 'Todos') return sorted;
    return sorted.filter((t) => t.focus === filter);
  }, [trainings, filter]);

  const totalMinutes = trainings.reduce((acc, t) => acc + t.durationMin, 0);
  const avgIntensity =
    trainings.length > 0
      ? (trainings.reduce((acc, t) => acc + t.intensity, 0) / trainings.length).toFixed(1)
      : '0';
  const bestSprint = trainings
    .map((t) => t.sprintBestSec)
    .filter((v): v is number => typeof v === 'number' && v > 0)
    .sort((a, b) => a - b)[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddTraining({
      title: title.trim(),
      focus,
      date,
      durationMin: Number(durationMin) || 45,
      intensity: Number(intensity) || 7,
      location: location.trim() || 'Cancha',
      drills: drillsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      sprintBestSec: sprintBestSec ? Number(sprintBestSec) : undefined,
      notes: notes.trim(),
      completed: true,
    });
    setTitle('');
    setDrillsText('');
    setSprintBestSec('');
    setNotes('');
    setOpenModal(false);
  };

  const applyPreset = (preset: (typeof RECOMMENDED_DRILLS)[number]) => {
    setTitle(preset.title);
    setFocus(preset.focus);
    setDurationMin(preset.duration);
    setIntensity(8);
    setDrillsText(preset.steps.join('\n'));
    setDate(toISODate());
    setOpenModal(true);
  };

  return (
    <div className="space-y-6 animate-enter">
      {/* Ficha de perfil deportivo */}
      <section className="panel rounded-2xl p-5 sm:p-7 relative overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/[0.045] blur-3xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-white/20 shrink-0">
              <img
                src={`${import.meta.env.BASE_URL}santy-avatar.jpg`}
                alt={profile.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-zinc-400">
                Ficha Deportiva · {profile.nickname}
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white font-display tracking-tight mt-1">
                {profile.name} — {profile.position}
              </h1>
              <p className="text-sm text-zinc-400 mt-1 max-w-xl">
                Objetivo principal: <span className="text-zinc-200">{profile.objective}</span>
              </p>
            </div>
          </div>

          <button
            id="football-add-btn"
            onClick={() => setOpenModal(true)}
            className="btn-primary px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Registrar entrenamiento
          </button>
        </div>

        {/* Datos clave solicitados */}
        <div className="relative grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-white/8">
          <div className="panel-subtle rounded-xl p-3">
            <div className="text-[10px] font-mono uppercase text-zinc-500">Edad</div>
            <div className="text-base font-semibold text-white mt-1 tabular-nums">
              {profile.age} años
            </div>
          </div>
          <div className="panel-subtle rounded-xl p-3">
            <div className="text-[10px] font-mono uppercase text-zinc-500">Estatura</div>
            <div className="text-base font-semibold text-white mt-1 tabular-nums">
              {(profile.heightCm / 100).toFixed(2)} m
            </div>
          </div>
          <div className="panel-subtle rounded-xl p-3">
            <div className="text-[10px] font-mono uppercase text-zinc-500">Posición</div>
            <div className="text-base font-semibold text-white mt-1">
              {profile.position}
            </div>
          </div>
          <div className="panel-subtle rounded-xl p-3">
            <div className="text-[10px] font-mono uppercase text-zinc-500">Disponibilidad</div>
            <div className="text-sm font-semibold text-white mt-1">
              {profile.targetDaysPerWeek - 1}–{profile.targetDaysPerWeek} días
            </div>
          </div>
          <div className="panel-subtle rounded-xl p-3">
            <div className="text-[10px] font-mono uppercase text-zinc-500">Lugar</div>
            <div className="text-base font-semibold text-white mt-1">
              {profile.trainingLocation}
            </div>
          </div>
          <div className="panel-subtle rounded-xl p-3">
            <div className="text-[10px] font-mono uppercase text-zinc-500">Perfil</div>
            <div className="text-base font-semibold text-white mt-1">
              {profile.preferredFoot}
            </div>
          </div>
        </div>
      </section>

      {/* Métricas rápidas */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="panel rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-zinc-400">Sesiones registradas</div>
            <div className="text-2xl font-bold text-white font-display mt-1 tabular-nums">
              {trainings.length}
            </div>
            <div className="text-[11px] text-zinc-500 mt-0.5 tabular-nums">
              {totalMinutes} min acumulados
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center">
            <Activity className="w-5 h-5 text-zinc-200" />
          </div>
        </div>

        <div className="panel rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-zinc-400">Intensidad promedio</div>
            <div className="text-2xl font-bold text-white font-display mt-1 tabular-nums">
              {avgIntensity} / 10
            </div>
            <div className="text-[11px] text-zinc-500 mt-0.5">
              Enfoque alta calidad
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center">
            <Flame className="w-5 h-5 text-zinc-200" />
          </div>
        </div>

        <div className="panel rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-zinc-400">Mejor marca sprint</div>
            <div className="text-2xl font-bold text-white font-display mt-1 tabular-nums">
              {bestSprint ? `${bestSprint.toFixed(2)} s` : '—'}
            </div>
            <div className="text-[11px] text-zinc-500 mt-0.5">
              Sigue midiendo tus 10–30 m
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center">
            <Timer className="w-5 h-5 text-zinc-200" />
          </div>
        </div>
      </section>

      {/* Bloques recomendados para extremo */}
      <section className="space-y-3">
        <div>
          <h2 className="text-base font-semibold text-white font-display tracking-tight">
            Bloques sugeridos para Extremo
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Toca un bloque para cargarlo y registrarlo en un clic
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
          {RECOMMENDED_DRILLS.map((drill) => (
            <button
              key={drill.title}
              onClick={() => applyPreset(drill)}
              className="panel panel-hover rounded-2xl p-5 text-left flex flex-col justify-between cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400">
                  <span className="inline-flex items-center gap-1">
                    <Zap className="w-3 h-3 text-white" />
                    {drill.focus}
                  </span>
                  <span>{drill.duration} min</span>
                </div>
                <h3 className="text-sm font-semibold text-white mt-2.5">{drill.title}</h3>
                <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">{drill.desc}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/8 text-xs font-medium text-zinc-200 flex items-center justify-between">
                <span>Cargar sesión</span>
                <Plus className="w-3.5 h-3.5" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Historial de entrenamientos */}
      <section className="panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base font-semibold text-white font-display tracking-tight">
              Historial de cancha
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Todas tus sesiones y avances registrados
            </p>
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {(['Todos', ...FOCUS_OPTIONS] as const).map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={`px-3 py-1.5 rounded-full text-xs whitespace-nowrap transition-colors cursor-pointer ${
                  filter === item
                    ? 'bg-white text-zinc-950 font-medium'
                    : 'bg-white/[0.04] text-zinc-400 hover:text-white border border-white/8'
                }`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <p className="text-xs text-zinc-500 py-8 text-center">
              Aún no hay entrenamientos con este filtro.
            </p>
          ) : (
            filtered.map((tr) => (
              <div
                key={tr.id}
                className="panel-subtle rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-zinc-400">
                    <span className="text-zinc-200">{formatShortDate(tr.date)}</span>
                    <span>·</span>
                    <span>{tr.focus}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {tr.durationMin} min
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {tr.location}
                    </span>
                  </div>
                  <h3 className="text-base font-semibold text-white mt-1.5">{tr.title}</h3>
                  {tr.drills.length > 0 && (
                    <ul className="mt-2.5 space-y-1">
                      {tr.drills.map((d, i) => (
                        <li key={i} className="text-xs text-zinc-400 flex items-center gap-2">
                          <span className="w-1 h-1 rounded-full bg-zinc-500 shrink-0" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {tr.notes && (
                    <p className="text-xs text-zinc-500 mt-2.5 italic">“{tr.notes}”</p>
                  )}
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                  <div className="text-right">
                    <div className="text-xs font-mono text-zinc-400">Intensidad</div>
                    <div className="text-lg font-bold text-white font-display tabular-nums">
                      {tr.intensity}/10
                    </div>
                    {tr.sprintBestSec && (
                      <div className="text-[11px] font-mono text-zinc-400 mt-0.5 tabular-nums">
                        Sprint: {tr.sprintBestSec.toFixed(2)}s
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => onDeleteTraining(tr.id)}
                    className="btn-ghost p-2 rounded-lg text-zinc-500 hover:text-white cursor-pointer"
                    aria-label="Eliminar entrenamiento"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Modal registrar entrenamiento */}
      <Modal
        open={openModal}
        onClose={() => setOpenModal(false)}
        title="Registrar entrenamiento"
        subtitle="Guarda tu sesión en cancha para ver tu progreso semanal"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Título de la sesión</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Sprints de aceleración 15 m"
              className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1.5">Enfoque</label>
              <select
                value={focus}
                onChange={(e) => setFocus(e.target.value as TrainingFocus)}
                className="input-dark w-full rounded-xl px-3 py-2.5 text-sm"
              >
                {FOCUS_OPTIONS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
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

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1.5">Minutos</label>
              <input
                type="number"
                min={10}
                max={240}
                value={durationMin}
                onChange={(e) => setDurationMin(Number(e.target.value))}
                className="input-dark w-full rounded-xl px-3 py-2.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1.5">Intensidad (1-10)</label>
              <input
                type="number"
                min={1}
                max={10}
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="input-dark w-full rounded-xl px-3 py-2.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1.5">Sprint (s)</label>
              <input
                type="number"
                step="0.01"
                placeholder="2.05"
                value={sprintBestSec}
                onChange={(e) => setSprintBestSec(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2.5 text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Lugar</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">
              Ejercicios realizados (uno por línea)
            </label>
            <textarea
              rows={3}
              value={drillsText}
              onChange={(e) => setDrillsText(e.target.value)}
              placeholder={'6x10m salidas explosivas\n4x20m conducción rápida'}
              className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm resize-none"
            />
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Notas o sensaciones</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ej. Me sentí rápido en los primeros 10 metros"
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
              Guardar sesión
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
