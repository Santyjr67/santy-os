import { useEffect, useState } from 'react';
import type { Priority, Subject, Task, TaskCategory } from '../../types';
import { toISODate } from '../../lib/date';
import { Modal } from '../ui/Modal';

interface TaskModalProps {
  open: boolean;
  onClose: () => void;
  editingTask: Task | null;
  subjects: Subject[];
  onSave: (
    payload: Omit<Task, 'id' | 'createdAt' | 'completed'>,
    editingId?: string
  ) => void;
}

export function TaskModal({
  open,
  onClose,
  editingTask,
  subjects,
  onSave,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskCategory>('futbol');
  const [priority, setPriority] = useState<Priority>('media');
  const [dueDate, setDueDate] = useState(toISODate());
  const [dueTime, setDueTime] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setCategory(editingTask.category);
      setPriority(editingTask.priority);
      setDueDate(editingTask.dueDate);
      setDueTime(editingTask.dueTime || '');
      setSubjectId(editingTask.subjectId || '');
      setNotes(editingTask.notes || '');
    } else {
      setTitle('');
      setCategory('futbol');
      setPriority('media');
      setDueDate(toISODate());
      setDueTime('');
      setSubjectId('');
      setNotes('');
    }
  }, [open, editingTask]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave(
      {
        title: title.trim(),
        category,
        priority,
        dueDate,
        dueTime: dueTime || undefined,
        subjectId: category === 'escuela' && subjectId ? subjectId : undefined,
        notes: notes.trim() || undefined,
      },
      editingTask?.id
    );
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editingTask ? 'Editar tarea' : 'Nueva tarea'}
      subtitle="Se guarda automáticamente en LocalStorage (y Supabase si está activo)"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs text-zinc-400 block mb-1.5">Título</label>
          <input
            type="text"
            required
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ej. Estudiar para Ciencias o sprints 15m"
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
            <label className="text-xs text-zinc-400 block mb-1.5">Prioridad</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
              className="input-dark w-full rounded-xl px-3 py-2.5 text-sm"
            >
              <option value="alta">Alta</option>
              <option value="media">Media</option>
              <option value="baja">Baja</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Fecha</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="input-dark w-full rounded-xl px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Hora (opcional)</label>
            <input
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              className="input-dark w-full rounded-xl px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        {category === 'escuela' && subjects.length > 0 && (
          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Materia (opcional)</label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="input-dark w-full rounded-xl px-3 py-2.5 text-sm"
            >
              <option value="">Sin materia específica</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="text-xs text-zinc-400 block mb-1.5">Notas (opcional)</label>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Detalles, enlaces o recordatorios..."
            className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm resize-none"
          />
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="btn-ghost flex-1 py-2.5 rounded-xl text-xs cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="btn-primary flex-1 py-2.5 rounded-xl text-xs cursor-pointer"
          >
            {editingTask ? 'Guardar cambios' : 'Crear tarea'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
