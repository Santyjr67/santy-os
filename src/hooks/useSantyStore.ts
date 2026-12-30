import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AppState,
  CalendarEvent,
  NotificationItem,
  Profile,
  Subject,
  SupabaseConfig,
  Task,
  TrainingSession,
} from '../types';
import { formatShortDate, toISODate } from '../lib/date';
import { createId, createInitialState, loadState, saveState } from '../lib/storage';
import {
  isSupabaseConfigured,
  pullStateFromSupabase,
  pushStateToSupabase,
} from '../lib/supabase';

export type SyncStatus = 'local' | 'saving' | 'synced' | 'syncing' | 'error';

export function useSantyStore() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [lastSavedAt, setLastSavedAt] = useState<string>(() => new Date().toISOString());
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(() =>
    isSupabaseConfigured(loadState().supabase) ? 'synced' : 'local'
  );
  const [syncMessage, setSyncMessage] = useState<string>('');
  const [toast, setToast] = useState<{ id: string; message: string } | null>(null);
  const syncTimerRef = useRef<number | null>(null);
  const lastWaterNotifyRef = useRef<number>(0);

  const showToast = useCallback((message: string) => {
    const id = createId('toast');
    setToast({ id, message });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 2800);
  }, []);

  // Guardado automático en LocalStorage + sincronización diferida a Supabase si está activo
  useEffect(() => {
    saveState(state);
    setLastSavedAt(new Date().toISOString());

    if (state.supabase.autoSync && isSupabaseConfigured(state.supabase)) {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
      setSyncStatus('syncing');
      syncTimerRef.current = window.setTimeout(async () => {
        const res = await pushStateToSupabase(state);
        if (res.ok) {
          setSyncStatus('synced');
          setSyncMessage('Sincronizado con Supabase');
        } else {
          setSyncStatus('error');
          setSyncMessage(res.error || 'Error de sincronización');
        }
      }, 1500);
    } else {
      setSyncStatus(isSupabaseConfigured(state.supabase) ? 'synced' : 'local');
    }

    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, [state]);

  // Notificación periódica de hidratación si el usuario activó notificaciones del navegador
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (!state.profile.browserNotifications) return;
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;

      const today = toISODate();
      const drank = state.hydration.logs[today] || 0;
      if (drank >= state.profile.dailyWaterGoalMl) return;

      const lastDrink = state.hydration.lastDrinkAt
        ? new Date(state.hydration.lastDrinkAt).getTime()
        : 0;
      const reminderMs = Math.max(15, state.profile.waterReminderMinutes) * 60 * 1000;
      const nowMs = Date.now();

      if (nowMs - Math.max(lastDrink, lastWaterNotifyRef.current) >= reminderMs) {
        lastWaterNotifyRef.current = nowMs;
        new Notification('SANTY OS · Hora de hidratarse', {
          body: `Llevas ${drank} ml de ${state.profile.dailyWaterGoalMl} ml. Toma un vaso de agua para mantener tu explosividad.`,
          icon: `${import.meta.env.BASE_URL}pwa-192x192.png`,
        });
      }
    }, 60 * 1000);

    return () => window.clearInterval(interval);
  }, [state.profile, state.hydration]);

  // Acciones de Perfil
  const updateProfile = useCallback(
    (patch: Partial<Profile>) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
        updatedAt: new Date().toISOString(),
      }));
      showToast('Perfil actualizado');
    },
    [showToast]
  );

  // CRUD de Tareas
  const addTask = useCallback(
    (task: Omit<Task, 'id' | 'createdAt' | 'completed'> & { completed?: boolean }) => {
      const newTask: Task = {
        ...task,
        id: createId('task'),
        completed: task.completed ?? false,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        tasks: [newTask, ...prev.tasks],
        updatedAt: new Date().toISOString(),
      }));
      showToast('Tarea creada');
    },
    [showToast]
  );

  const updateTask = useCallback(
    (id: string, patch: Partial<Task>) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        updatedAt: new Date().toISOString(),
      }));
      showToast('Tarea actualizada');
    },
    [showToast]
  );

  const toggleTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const deleteTask = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
        updatedAt: new Date().toISOString(),
      }));
      showToast('Tarea eliminada');
    },
    [showToast]
  );

  // CRUD de Entrenamientos
  const addTraining = useCallback(
    (training: Omit<TrainingSession, 'id' | 'createdAt'>) => {
      const newItem: TrainingSession = {
        ...training,
        id: createId('tr'),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        trainings: [newItem, ...prev.trainings],
        streakDays: training.completed ? prev.streakDays + 1 : prev.streakDays,
        updatedAt: new Date().toISOString(),
      }));
      showToast('Entrenamiento registrado');
    },
    [showToast]
  );

  const updateTraining = useCallback(
    (id: string, patch: Partial<TrainingSession>) => {
      setState((prev) => ({
        ...prev,
        trainings: prev.trainings.map((tr) => (tr.id === id ? { ...tr, ...patch } : tr)),
        updatedAt: new Date().toISOString(),
      }));
      showToast('Entrenamiento actualizado');
    },
    [showToast]
  );

  const deleteTraining = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        trainings: prev.trainings.filter((tr) => tr.id !== id),
        updatedAt: new Date().toISOString(),
      }));
      showToast('Entrenamiento eliminado');
    },
    [showToast]
  );

  // CRUD de Materias (Escuela)
  const addSubject = useCallback(
    (subject: Omit<Subject, 'id'>) => {
      setState((prev) => ({
        ...prev,
        subjects: [...prev.subjects, { ...subject, id: createId('subj') }],
        updatedAt: new Date().toISOString(),
      }));
      showToast('Materia agregada');
    },
    [showToast]
  );

  const updateSubject = useCallback(
    (id: string, patch: Partial<Subject>) => {
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        updatedAt: new Date().toISOString(),
      }));
      showToast('Materia actualizada');
    },
    [showToast]
  );

  const deleteSubject = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        subjects: prev.subjects.filter((s) => s.id !== id),
        updatedAt: new Date().toISOString(),
      }));
      showToast('Materia eliminada');
    },
    [showToast]
  );

  // CRUD de Eventos (Calendario)
  const addEvent = useCallback(
    (event: Omit<CalendarEvent, 'id'>) => {
      setState((prev) => ({
        ...prev,
        events: [...prev.events, { ...event, id: createId('ev') }],
        updatedAt: new Date().toISOString(),
      }));
      showToast('Evento añadido al calendario');
    },
    [showToast]
  );

  const updateEvent = useCallback(
    (id: string, patch: Partial<CalendarEvent>) => {
      setState((prev) => ({
        ...prev,
        events: prev.events.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        updatedAt: new Date().toISOString(),
      }));
      showToast('Evento actualizado');
    },
    [showToast]
  );

  const deleteEvent = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        events: prev.events.filter((e) => e.id !== id),
        updatedAt: new Date().toISOString(),
      }));
      showToast('Evento eliminado');
    },
    [showToast]
  );

  // Hidratación
  const addWater = useCallback(
    (amountMl?: number) => {
      const today = toISODate();
      setState((prev) => {
        const delta = amountMl ?? prev.profile.waterCupMl;
        const current = prev.hydration.logs[today] || 0;
        const next = Math.max(0, current + delta);
        return {
          ...prev,
          hydration: {
            logs: { ...prev.hydration.logs, [today]: next },
            lastDrinkAt: delta > 0 ? new Date().toISOString() : prev.hydration.lastDrinkAt,
          },
          updatedAt: new Date().toISOString(),
        };
      });
      showToast(amountMl && amountMl < 0 ? 'Hidratación ajustada' : `+${amountMl ?? state.profile.waterCupMl} ml registrados`);
    },
    [showToast, state.profile.waterCupMl]
  );

  const resetTodayWater = useCallback(() => {
    const today = toISODate();
    setState((prev) => ({
      ...prev,
      hydration: {
        ...prev.hydration,
        logs: { ...prev.hydration.logs, [today]: 0 },
      },
      updatedAt: new Date().toISOString(),
    }));
    showToast('Agua de hoy reiniciada');
  }, [showToast]);

  // Notificaciones inteligentes derivadas de tareas, eventos, exámenes y agua
  const notifications: NotificationItem[] = useMemo(() => {
    const today = toISODate();
    const list: NotificationItem[] = [];
    const readSet = new Set(state.readNotificationIds);

    // Alerta de hidratación
    const todayWater = state.hydration.logs[today] || 0;
    const goal = state.profile.dailyWaterGoalMl;
    const pct = Math.round((todayWater / Math.max(1, goal)) * 100);
    if (pct < 100) {
      const id = `water-${today}-${Math.floor(pct / 25)}`;
      list.push({
        id,
        title: 'Recordatorio de agua',
        message: `Llevas ${todayWater} ml de ${goal} ml (${pct}%). Mantente hidratado para rendir al máximo.`,
        type: 'agua',
        timestamp: state.hydration.lastDrinkAt || new Date().toISOString(),
        read: readSet.has(id),
        actionView: 'dashboard',
      });
    }

    // Eventos de hoy y mañana
    state.events
      .filter((e) => e.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
      .slice(0, 4)
      .forEach((ev) => {
        const id = `ev-notif-${ev.id}-${ev.date}`;
        list.push({
          id,
          title: ev.category === 'futbol' ? 'Agenda deportiva' : ev.category === 'escuela' ? 'Agenda escolar' : 'Evento próximo',
          message: `${ev.title} · ${formatShortDate(ev.date)} a las ${ev.startTime}.`,
          type: ev.category === 'futbol' ? 'futbol' : ev.category === 'escuela' ? 'escuela' : 'sistema',
          timestamp: `${ev.date}T${ev.startTime}:00`,
          read: readSet.has(id),
          actionView: 'calendar',
        });
      });

    // Exámenes próximos
    state.subjects
      .filter((s) => s.nextExamDate && s.nextExamDate >= today)
      .sort((a, b) => (a.nextExamDate || '').localeCompare(b.nextExamDate || ''))
      .slice(0, 2)
      .forEach((subj) => {
        const id = `exam-${subj.id}-${subj.nextExamDate}`;
        list.push({
          id,
          title: `Examen: ${subj.name}`,
          message: `Programado para ${formatShortDate(subj.nextExamDate!)}. Repasa tus apuntes.`,
          type: 'escuela',
          timestamp: `${subj.nextExamDate}T08:00:00`,
          read: readSet.has(id),
          actionView: 'school',
        });
      });

    // Tareas vencidas o para hoy sin completar
    state.tasks
      .filter((t) => !t.completed && t.dueDate <= today)
      .slice(0, 3)
      .forEach((task) => {
        const id = `task-notif-${task.id}-${task.dueDate}`;
        list.push({
          id,
          title: task.category === 'futbol' ? 'Actividad de fútbol' : task.category === 'escuela' ? 'Tarea escolar' : 'Pendiente personal',
          message: `${task.title}${task.dueTime ? ` · ${task.dueTime}` : ''}`,
          type: task.category === 'futbol' ? 'futbol' : task.category === 'escuela' ? 'escuela' : 'sistema',
          timestamp: task.createdAt,
          read: readSet.has(id),
          actionView: 'tasks',
        });
      });

    return list;
  }, [state]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      readNotificationIds: prev.readNotificationIds.includes(id)
        ? prev.readNotificationIds
        : [...prev.readNotificationIds, id],
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      readNotificationIds: Array.from(
        new Set([...prev.readNotificationIds, ...notifications.map((n) => n.id)])
      ),
    }));
    showToast('Notificaciones marcadas como leídas');
  }, [notifications, showToast]);

  // Configuración Supabase y respaldos
  const updateSupabaseConfig = useCallback((patch: Partial<SupabaseConfig>) => {
    setState((prev) => ({
      ...prev,
      supabase: { ...prev.supabase, ...patch },
      updatedAt: new Date().toISOString(),
    }));
  }, []);

  const syncPushNow = useCallback(async () => {
    setSyncStatus('syncing');
    const res = await pushStateToSupabase(state);
    if (res.ok) {
      setSyncStatus('synced');
      setState((prev) => ({
        ...prev,
        supabase: { ...prev.supabase, lastSyncedAt: res.syncedAt },
      }));
      setSyncMessage('Datos subidos a Supabase correctamente.');
      showToast('Respaldo en Supabase listo');
    } else {
      setSyncStatus('error');
      setSyncMessage(res.error || 'Error al subir a Supabase');
      showToast('Error al sincronizar');
    }
    return res;
  }, [state, showToast]);

  const syncPullNow = useCallback(async () => {
    setSyncStatus('syncing');
    const res = await pullStateFromSupabase(state.supabase);
    if (res.ok && res.data) {
      setState(res.data);
      setSyncStatus('synced');
      setSyncMessage('Datos restaurados desde Supabase.');
      showToast('Datos descargados de Supabase');
    } else {
      setSyncStatus('error');
      setSyncMessage(res.error || 'Error al descargar de Supabase');
      showToast('No se encontraron datos remotos');
    }
    return res;
  }, [state.supabase, showToast]);

  const importState = useCallback(
    (incoming: AppState) => {
      const base = createInitialState();
      setState({
        ...base,
        ...incoming,
        profile: { ...base.profile, ...(incoming.profile || {}) },
        supabase: { ...state.supabase, ...(incoming.supabase || {}), anonKey: state.supabase.anonKey },
        updatedAt: new Date().toISOString(),
      });
      showToast('Respaldo importado con éxito');
    },
    [showToast, state.supabase]
  );

  const resetAllData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    showToast('Datos restablecidos al inicio');
  }, [showToast]);

  return {
    state,
    lastSavedAt,
    syncStatus,
    syncMessage,
    toast,
    notifications,
    unreadCount,
    updateProfile,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    addTraining,
    updateTraining,
    deleteTraining,
    addSubject,
    updateSubject,
    deleteSubject,
    addEvent,
    updateEvent,
    deleteEvent,
    addWater,
    resetTodayWater,
    markNotificationRead,
    markAllNotificationsRead,
    updateSupabaseConfig,
    syncPushNow,
    syncPullNow,
    importState,
    resetAllData,
    showToast,
  };
}
