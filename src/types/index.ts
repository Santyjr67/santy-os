export type NavSection =
  | 'dashboard'
  | 'football'
  | 'school'
  | 'tasks'
  | 'calendar'
  | 'stats'
  | 'settings';

export type TaskCategory = 'futbol' | 'escuela' | 'personal';
export type Priority = 'alta' | 'media' | 'baja';

export type TrainingFocus =
  | 'Velocidad'
  | 'Aceleración'
  | 'Explosividad'
  | 'Técnica'
  | 'Partido'
  | 'Recuperación';

export interface Profile {
  name: string;
  nickname: string;
  age: number;
  heightCm: number;
  position: string;
  preferredFoot: 'Derecho' | 'Izquierdo' | 'Ambidiestro';
  objective: string;
  availabilityDays: string;
  trainingLocation: string;
  targetDaysPerWeek: number;
  dailyWaterGoalMl: number;
  waterCupMl: number;
  waterReminderMinutes: number;
  browserNotifications: boolean;
}

export interface Task {
  id: string;
  title: string;
  category: TaskCategory;
  priority: Priority;
  dueDate: string; // YYYY-MM-DD
  dueTime?: string; // HH:MM
  subjectId?: string;
  completed: boolean;
  notes?: string;
  createdAt: string;
}

export interface TrainingSession {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  focus: TrainingFocus;
  durationMin: number;
  intensity: number; // 1-10
  location: string;
  drills: string[];
  notes?: string;
  completed: boolean;
  sprintBestSec?: number; // ej. 10m o 30m
  createdAt: string;
}

export interface Subject {
  id: string;
  name: string;
  teacher: string;
  schedule: string;
  grade: number; // 0-10
  targetGrade: number;
  nextExamDate?: string;
  notes?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  category: TaskCategory;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime?: string; // HH:MM
  location?: string;
  notes?: string;
}

export interface HydrationState {
  // Mapea YYYY-MM-DD -> ml totales
  logs: Record<string, number>;
  lastDrinkAt?: string; // ISO
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'futbol' | 'escuela' | 'agua' | 'sistema';
  timestamp: string;
  read: boolean;
  actionView?: NavSection;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  userKey: string;
  autoSync: boolean;
  lastSyncedAt?: string;
}

export interface AppState {
  profile: Profile;
  tasks: Task[];
  trainings: TrainingSession[];
  subjects: Subject[];
  events: CalendarEvent[];
  hydration: HydrationState;
  readNotificationIds: string[];
  dismissedWaterUntil?: string; // ISO
  streakDays: number;
  supabase: SupabaseConfig;
  updatedAt: string;
}
