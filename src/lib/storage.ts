import type { AppState } from '../types';
import { addDays, toISODate } from './date';

export const STORAGE_KEY = 'santy-os-state-v1';

export function createId(prefix = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createInitialState(): AppState {
  const today = toISODate();
  const yesterday = addDays(today, -1);
  const twoDaysAgo = addDays(today, -2);
  const tomorrow = addDays(today, 1);
  const inTwoDays = addDays(today, 2);
  const inThreeDays = addDays(today, 3);
  const inFiveDays = addDays(today, 5);

  return {
    profile: {
      name: 'Santy',
      nickname: 'Extremo #11',
      age: 13,
      heightCm: 169,
      position: 'Extremo',
      preferredFoot: 'Derecho',
      objective: 'Velocidad, aceleración y explosividad',
      availabilityDays: '3–4 días por semana',
      trainingLocation: 'Cancha',
      targetDaysPerWeek: 4,
      dailyWaterGoalMl: 2500,
      waterCupMl: 250,
      waterReminderMinutes: 90,
      browserNotifications: false,
    },
    subjects: [
      {
        id: 'subj-math',
        name: 'Matemáticas',
        teacher: 'Prof. Herrera',
        schedule: 'Lun / Mié / Vie · 08:00',
        grade: 9.2,
        targetGrade: 9.5,
        nextExamDate: inFiveDays,
        notes: 'Repasar ecuaciones lineales y geometría.',
      },
      {
        id: 'subj-sci',
        name: 'Ciencias',
        teacher: 'Profa. Méndez',
        schedule: 'Mar / Jue · 09:00',
        grade: 8.9,
        targetGrade: 9.2,
        nextExamDate: inThreeDays,
        notes: 'Física básica: velocidad, aceleración y movimiento.',
      },
      {
        id: 'subj-esp',
        name: 'Español',
        teacher: 'Prof. Delgado',
        schedule: 'Lun / Mié · 10:15',
        grade: 9.4,
        targetGrade: 9.5,
        notes: 'Entrega de ensayo argumentativo.',
      },
      {
        id: 'subj-eng',
        name: 'Inglés',
        teacher: 'Miss Torres',
        schedule: 'Mar / Jue / Vie · 11:20',
        grade: 9.1,
        targetGrade: 9.5,
        notes: 'Vocabulario de deportes y tiempos verbales.',
      },
      {
        id: 'subj-hist',
        name: 'Historia',
        teacher: 'Prof. Salinas',
        schedule: 'Mié / Vie · 12:30',
        grade: 8.7,
        targetGrade: 9.0,
        notes: 'Línea de tiempo para la próxima semana.',
      },
    ],
    tasks: [
      {
        id: 'task-1',
        title: 'Calentamiento dinámico y movilidad de cadera',
        category: 'futbol',
        priority: 'alta',
        dueDate: today,
        dueTime: '16:45',
        completed: false,
        notes: '12 min antes de iniciar sprints en cancha.',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'task-2',
        title: 'Ejercicios de ecuaciones lineales (pág. 42)',
        category: 'escuela',
        priority: 'alta',
        dueDate: today,
        dueTime: '19:00',
        subjectId: 'subj-math',
        completed: false,
        notes: 'Resolver del 1 al 10 con procedimiento completo.',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'task-3',
        title: 'Preparar tachones, espinilleras y botella de agua',
        category: 'futbol',
        priority: 'media',
        dueDate: today,
        dueTime: '15:30',
        completed: true,
        notes: 'Agregar electrolitos si hace calor.',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'task-4',
        title: 'Estudiar resumen de velocidad y aceleración',
        category: 'escuela',
        priority: 'media',
        dueDate: tomorrow,
        dueTime: '18:00',
        subjectId: 'subj-sci',
        completed: false,
        notes: 'Examen en 3 días.',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'task-5',
        title: 'Dormir antes de las 22:30 para recuperación',
        category: 'personal',
        priority: 'media',
        dueDate: today,
        dueTime: '22:15',
        completed: false,
        notes: 'Clave para crecer, ganar potencia y rendir en la escuela.',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'task-6',
        title: 'Revisar borrador del ensayo en Español',
        category: 'escuela',
        priority: 'baja',
        dueDate: inTwoDays,
        subjectId: 'subj-esp',
        completed: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'task-7',
        title: 'Estiramiento y foam roller post-entreno',
        category: 'futbol',
        priority: 'media',
        dueDate: yesterday,
        completed: true,
        createdAt: new Date().toISOString(),
      },
    ],
    trainings: [
      {
        id: 'tr-1',
        date: yesterday,
        title: 'Aceleración inicial 0–15 m',
        focus: 'Aceleración',
        durationMin: 65,
        intensity: 8,
        location: 'Cancha',
        drills: [
          'Salidas explosivas desde 2 puntos (6×10 m)',
          'Sprints con cambio de ritmo (5×20 m)',
          'Conducción en velocidad por banda derecha',
        ],
        notes: 'Buen primer paso y postura inclinada en los primeros 5 m.',
        completed: true,
        sprintBestSec: 2.04,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'tr-2',
        date: twoDaysAgo,
        title: 'Explosividad y pliometría en pasto',
        focus: 'Explosividad',
        durationMin: 55,
        intensity: 8,
        location: 'Cancha',
        drills: [
          'Saltos horizontales unilaterales (4×5)',
          'Vallas bajas reactivas (4×6)',
          'Zig-zag 1v1 con remate rápido',
        ],
        notes: 'Descanso completo entre series (2 min) para máxima potencia.',
        completed: true,
        sprintBestSec: 2.09,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'tr-3',
        date: addDays(today, -4),
        title: 'Velocidad máxima + definición de extremo',
        focus: 'Velocidad',
        durationMin: 75,
        intensity: 9,
        location: 'Cancha',
        drills: [
          'Sprints lanzados 30 m (4 reps)',
          'Diagonal hacia adentro + tiro al segundo palo',
          'Centros en carrera con presión',
        ],
        notes: 'Excelente cierre al segundo palo después de acelerar.',
        completed: true,
        sprintBestSec: 4.38,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'tr-4',
        date: addDays(today, -6),
        title: 'Técnica en banda y fintas en velocidad',
        focus: 'Técnica',
        durationMin: 60,
        intensity: 7,
        location: 'Cancha',
        drills: [
          'Control orientado en carrera',
          'Recorte hacia dentro + cambio de ritmo',
          'Tiros libres y definición cruzada',
        ],
        notes: 'Mantener la cabeza arriba antes de decidir.',
        completed: true,
        createdAt: new Date().toISOString(),
      },
    ],
    events: [
      {
        id: 'ev-1',
        title: 'Entreno en cancha: Sprints & Explosividad',
        category: 'futbol',
        date: today,
        startTime: '17:00',
        endTime: '18:15',
        location: 'Cancha principal',
        notes: 'Priorizar recuperación completa entre cada sprint.',
      },
      {
        id: 'ev-2',
        title: 'Entrega ejercicios de Matemáticas',
        category: 'escuela',
        date: tomorrow,
        startTime: '08:00',
        endTime: '08:50',
        location: 'Salón',
      },
      {
        id: 'ev-3',
        title: 'Sesión técnica de extremo (1v1)',
        category: 'futbol',
        date: inTwoDays,
        startTime: '17:00',
        endTime: '18:15',
        location: 'Cancha principal',
      },
      {
        id: 'ev-4',
        title: 'Examen de Ciencias',
        category: 'escuela',
        date: inThreeDays,
        startTime: '09:00',
        endTime: '10:00',
        location: 'Salón',
        notes: 'Tema: velocidad, aceleración y gráficas.',
      },
      {
        id: 'ev-5',
        title: 'Partido amistoso',
        category: 'futbol',
        date: inFiveDays,
        startTime: '10:30',
        endTime: '12:00',
        location: 'Campo Deportivo',
        notes: 'Llegar 40 min antes para activación.',
      },
    ],
    hydration: {
      logs: {
        [today]: 1250,
        [yesterday]: 2250,
        [twoDaysAgo]: 2500,
        [addDays(today, -3)]: 2000,
        [addDays(today, -4)]: 2500,
        [addDays(today, -5)]: 1750,
        [addDays(today, -6)]: 2250,
      },
      lastDrinkAt: new Date(Date.now() - 48 * 60 * 1000).toISOString(),
    },
    readNotificationIds: [],
    streakDays: 6,
    supabase: {
      url: '',
      anonKey: '',
      userKey: 'santy-main',
      autoSync: false,
    },
    updatedAt: new Date().toISOString(),
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const fallback = createInitialState();
    return {
      ...fallback,
      ...parsed,
      profile: { ...fallback.profile, ...(parsed.profile || {}) },
      hydration: {
        logs: { ...(parsed.hydration?.logs || fallback.hydration.logs) },
        lastDrinkAt: parsed.hydration?.lastDrinkAt,
      },
      supabase: { ...fallback.supabase, ...(parsed.supabase || {}) },
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : fallback.tasks,
      trainings: Array.isArray(parsed.trainings) ? parsed.trainings : fallback.trainings,
      subjects: Array.isArray(parsed.subjects) ? parsed.subjects : fallback.subjects,
      events: Array.isArray(parsed.events) ? parsed.events : fallback.events,
      readNotificationIds: Array.isArray(parsed.readNotificationIds)
        ? parsed.readNotificationIds
        : [],
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Manejo silencioso si el almacenamiento está lleno o restringido
  }
}

export function exportStateAsJson(state: AppState): void {
  const safeCopy = {
    ...state,
    supabase: { ...state.supabase, anonKey: '' },
  };
  const blob = new Blob([JSON.stringify(safeCopy, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `santy-os-backup-${toISODate()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
