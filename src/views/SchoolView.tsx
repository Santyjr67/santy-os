import { useMemo, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Check,
  GraduationCap,
  Plus,
  Trash2,
} from 'lucide-react';
import type { AppState, Subject, Task } from '../types';
import { formatShortDate, toISODate } from '../lib/date';
import { Modal } from '../components/ui/Modal';

interface SchoolViewProps {
  state: AppState;
  onAddSubject: (subject: Omit<Subject, 'id'>) => void;
  onUpdateSubject: (id: string, patch: Partial<Subject>) => void;
  onDeleteSubject: (id: string) => void;
  onToggleTask: (id: string) => void;
  onAddSchoolTask: (task: Omit<Task, 'id' | 'createdAt' | 'completed'>) => void;
}

export function SchoolView({
  state,
  onAddSubject,
  onUpdateSubject,
  onDeleteSubject,
  onToggleTask,
  onAddSchoolTask,
}: SchoolViewProps) {
  const { subjects, tasks } = state;
  const schoolTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.category === 'escuela')
        .sort((a, b) => Number(a.completed) - Number(b.completed) || a.dueDate.localeCompare(b.dueDate)),
    [tasks]
  );

  const avgGrade =
    subjects.length > 0
      ? (subjects.reduce((acc, s) => acc + s.grade, 0) / subjects.length).toFixed(2)
      : '0.0';

  const today = toISODate();
  const upcomingExams = subjects
    .filter((s) => s.nextExamDate && s.nextExamDate >= today)
    .sort((a, b) => (a.nextExamDate || '').localeCompare(b.nextExamDate || ''));

  const [subjectModal, setSubjectModal] = useState(false);
  const [name, setName] = useState('');
  const [teacher, setTeacher] = useState('');
  const [schedule, setSchedule] = useState('');
  const [grade, setGrade] = useState(9.0);
  const [targetGrade, setTargetGrade] = useState(9.5);
  const [nextExamDate, setNextExamDate] = useState('');
  const [notes, setNotes] = useState('');

  const [quickTask, setQuickTask] = useState('');
  const [quickSubjectId, setQuickSubjectId] = useState(subjects[0]?.id || '');

  const handleAddSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddSubject({
      name: name.trim(),
      teacher: teacher.trim() || 'Por asignar',
      schedule: schedule.trim() || 'Horario regular',
      grade: Number(grade) || 0,
      targetGrade: Number(targetGrade) || 9.5,
      nextExamDate: nextExamDate || undefined,
      notes: notes.trim() || undefined,
    });
    setName('');
    setTeacher('');
    setSchedule('');
    setGrade(9.0);
    setTargetGrade(9.5);
    setNextExamDate('');
    setNotes('');
    setSubjectModal(false);
  };

  const handleQuickTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTask.trim()) return;
    onAddSchoolTask({
      title: quickTask.trim(),
      category: 'escuela',
      priority: 'media',
      dueDate: today,
      subjectId: quickSubjectId || undefined,
    });
    setQuickTask('');
  };

  return (
    <div className="space-y-6 animate-enter">
      {/* Header */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.18em] text-zinc-400">
            Rendimiento Académico
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white font-display tracking-tight mt-1">
            Escuela & Materias
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Equilibra tus calificaciones y entregas con tus días de cancha.
          </p>
        </div>

        <button
          onClick={() => setSubjectModal(true)}
          className="btn-primary px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Agregar materia
        </button>
      </section>

      {/* KPIs escolares */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="panel rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-zinc-400">Promedio general</div>
            <div className="text-2xl font-bold text-white font-display mt-1 tabular-nums">
              {avgGrade}
            </div>
            <div className="text-[11px] text-zinc-500 mt-0.5">
              {subjects.length} materias activas
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-zinc-200" />
          </div>
        </div>

        <div className="panel rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-zinc-400">Tareas pendientes</div>
            <div className="text-2xl font-bold text-white font-display mt-1 tabular-nums">
              {schoolTasks.filter((t) => !t.completed).length}
            </div>
            <div className="text-[11px] text-zinc-500 mt-0.5">
              {schoolTasks.filter((t) => t.completed).length} completadas
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-zinc-200" />
          </div>
        </div>

        <div className="panel rounded-2xl p-5 flex items-center justify-between">
          <div>
            <div className="text-xs text-zinc-400">Próximo examen</div>
            <div className="text-lg font-bold text-white font-display mt-1 truncate">
              {upcomingExams[0] ? upcomingExams[0].name : 'Sin exámenes'}
            </div>
            <div className="text-[11px] text-zinc-500 mt-0.5">
              {upcomingExams[0]
                ? formatShortDate(upcomingExams[0].nextExamDate!)
                : 'Todo despejado'}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center">
            <Calendar className="w-5 h-5 text-zinc-200" />
          </div>
        </div>
      </section>

      {/* Materias */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {subjects.map((subj) => {
          const progress = Math.min(100, (subj.grade / Math.max(1, subj.targetGrade)) * 100);
          return (
            <div key={subj.id} className="panel panel-hover rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-white truncate">
                      {subj.name}
                    </h3>
                    <p className="text-xs text-zinc-400 mt-0.5 truncate">{subj.teacher}</p>
                  </div>
                  <button
                    onClick={() => onDeleteSubject(subj.id)}
                    className="btn-ghost p-1.5 rounded-lg text-zinc-500 hover:text-white cursor-pointer"
                    aria-label={`Eliminar ${subj.name}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-[11px] font-mono text-zinc-500 mt-3">{subj.schedule}</div>

                <div className="mt-4 flex items-baseline justify-between">
                  <div>
                    <span className="text-2xl font-bold text-white font-display tabular-nums">
                      {subj.grade.toFixed(1)}
                    </span>
                    <span className="text-xs text-zinc-500 ml-1.5">
                      / meta {subj.targetGrade.toFixed(1)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() =>
                        onUpdateSubject(subj.id, {
                          grade: Math.max(0, Number((subj.grade - 0.1).toFixed(1))),
                        })
                      }
                      className="btn-ghost px-2 py-0.5 rounded-md text-xs cursor-pointer"
                      aria-label="Bajar calificación"
                    >
                      −
                    </button>
                    <button
                      onClick={() =>
                        onUpdateSubject(subj.id, {
                          grade: Math.min(10, Number((subj.grade + 0.1).toFixed(1))),
                        })
                      }
                      className="btn-ghost px-2 py-0.5 rounded-md text-xs cursor-pointer"
                      aria-label="Subir calificación"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="mt-2.5 h-1 rounded-full bg-white/8 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-zinc-400 to-white rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/8 text-xs text-zinc-400">
                {subj.nextExamDate ? (
                  <div className="flex items-center justify-between">
                    <span>Próximo examen</span>
                    <span className="font-mono text-zinc-200">
                      {formatShortDate(subj.nextExamDate)}
                    </span>
                  </div>
                ) : (
                  <span>{subj.notes || 'Sin notas adicionales'}</span>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Tareas escolares rápidas */}
      <section className="panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-semibold text-white font-display">
              Tareas escolares
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Añade una entrega rápida ligada a una materia
            </p>
          </div>
        </div>

        <form onSubmit={handleQuickTask} className="flex flex-col sm:flex-row gap-2 mb-4">
          <input
            type="text"
            value={quickTask}
            onChange={(e) => setQuickTask(e.target.value)}
            placeholder="Nueva tarea escolar..."
            className="input-dark flex-1 rounded-xl px-3.5 py-2.5 text-sm"
          />
          <select
            value={quickSubjectId}
            onChange={(e) => setQuickSubjectId(e.target.value)}
            className="input-dark rounded-xl px-3 py-2.5 text-sm sm:w-44"
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="btn-primary px-4 py-2.5 rounded-xl text-xs cursor-pointer shrink-0"
          >
            Agregar
          </button>
        </form>

        <div className="space-y-2">
          {schoolTasks.length === 0 ? (
            <p className="text-xs text-zinc-500 py-4 text-center">
              Sin tareas escolares registradas.
            </p>
          ) : (
            schoolTasks.map((task) => {
              const subj = subjects.find((s) => s.id === task.subjectId);
              return (
                <button
                  key={task.id}
                  onClick={() => onToggleTask(task.id)}
                  className="w-full panel-subtle rounded-xl p-3 flex items-center gap-3 hover:border-white/15 transition-colors text-left cursor-pointer"
                >
                  <span
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                      task.completed
                        ? 'bg-white border-white text-zinc-950'
                        : 'border-white/25'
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
                    <div className="text-[11px] text-zinc-500 mt-0.5">
                      {subj ? `${subj.name} · ` : ''}
                      {formatShortDate(task.dueDate)}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Modal agregar materia */}
      <Modal
        open={subjectModal}
        onClose={() => setSubjectModal(false)}
        title="Agregar materia"
        subtitle="Registra tus clases, profesor y próximo examen"
      >
        <form onSubmit={handleAddSubject} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1.5">Materia</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Geografía"
                className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1.5">Profesor(a)</label>
              <input
                type="text"
                value={teacher}
                onChange={(e) => setTeacher(e.target.value)}
                placeholder="Prof. García"
                className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Horario</label>
            <input
              type="text"
              value={schedule}
              onChange={(e) => setSchedule(e.target.value)}
              placeholder="Lun / Mié · 10:00"
              className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-zinc-400 block mb-1.5">Calificación</label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={10}
                value={grade}
                onChange={(e) => setGrade(Number(e.target.value))}
                className="input-dark w-full rounded-xl px-3 py-2.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1.5">Meta</label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={10}
                value={targetGrade}
                onChange={(e) => setTargetGrade(Number(e.target.value))}
                className="input-dark w-full rounded-xl px-3 py-2.5 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs text-zinc-400 block mb-1.5">Próx. examen</label>
              <input
                type="date"
                value={nextExamDate}
                onChange={(e) => setNextExamDate(e.target.value)}
                className="input-dark w-full rounded-xl px-2.5 py-2.5 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Notas</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Temas clave o recordatorios"
              className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSubjectModal(false)}
              className="btn-ghost flex-1 py-2.5 rounded-xl text-xs cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-primary flex-1 py-2.5 rounded-xl text-xs cursor-pointer"
            >
              Guardar materia
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
