import type { AppState } from '../types';
import { formatShortDate, getWeekDates, toISODate } from './date';

export interface AssistantInsight {
  status: string;
  headline: string;
  message: string;
  quickActions: { id: string; label: string; prompt: string }[];
}

export function getAssistantInsight(state: AppState, now: Date = new Date()): AssistantInsight {
  const today = toISODate(now);
  const hour = now.getHours();
  const todayWater = state.hydration.logs[today] || 0;
  const waterPct = Math.round((todayWater / Math.max(1, state.profile.dailyWaterGoalMl)) * 100);
  const pendingToday = state.tasks.filter((t) => !t.completed && t.dueDate <= today);
  const todayEvent = state.events
    .filter((e) => e.date === today)
    .sort((a, b) => a.startTime.localeCompare(b.startTime))[0];

  const weekDates = getWeekDates(now);
  const weekStartIso = toISODate(weekDates[0]);
  const weekEndIso = toISODate(weekDates[6]);
  const weeklyTrainings = state.trainings.filter(
    (tr) => tr.date >= weekStartIso && tr.date <= weekEndIso && tr.completed
  );

  let status = 'En línea · Listo para ayudarte';
  let headline = `Plan del día, ${state.profile.name}`;
  let message = '';

  if (waterPct < 45 && hour >= 11) {
    status = 'Alerta de hidratación';
    headline = 'Recarga agua antes de entrenar';
    message = `Llevas ${todayWater} ml (${waterPct}%). Para entrenar explosividad al máximo en cancha, intenta sumar un vaso ahora.`;
  } else if (todayEvent && todayEvent.category === 'futbol') {
    status = 'Modo Cancha';
    headline = `${todayEvent.title} · ${todayEvent.startTime}`;
    message = `Tu meta semanal va en ${weeklyTrainings.length}/${state.profile.targetDaysPerWeek} entrenos. Activa cadera, tobillos y realiza sprints con descansos completos.`;
  } else if (pendingToday.length > 0) {
    status = `${pendingToday.length} pendiente${pendingToday.length > 1 ? 's' : ''} hoy`;
    headline = `Prioridad: ${pendingToday[0].title}`;
    message = `Resolver tu tarea principal te deja libre para enfocarte en ${state.profile.objective.toLowerCase()} sin pendientes escolares.`;
  } else if (hour >= 21) {
    status = 'Modo Recuperación';
    headline = 'Excelente jornada completada';
    message = 'Hidratación, estiramiento ligero y buen sueño: el crecimiento y la explosividad se construyen descansando.';
  } else {
    status = 'Todo bajo control';
    headline = 'Día despejado para mejorar';
    message = `Llevas ${weeklyTrainings.length}/${state.profile.targetDaysPerWeek} sesiones esta semana y ${waterPct}% de agua. Aprovecha para pulir tu velocidad o adelantar escuela.`;
  }

  return {
    status,
    headline,
    message,
    quickActions: [
      { id: 'plan', label: 'Plan de hoy', prompt: '¿Cuál es mi plan de hoy?' },
      { id: 'sprint', label: 'Rutina de extremo', prompt: 'Dame un drill de explosividad para extremo' },
      { id: 'water', label: 'Hidratación', prompt: '¿Cómo voy con el agua?' },
      { id: 'school', label: 'Escuela', prompt: '¿Qué exámenes o tareas vienen?' },
    ],
  };
}

export function answerAssistantPrompt(prompt: string, state: AppState): string {
  const q = prompt.toLowerCase();
  const today = toISODate();
  const todayWater = state.hydration.logs[today] || 0;
  const remainingWater = Math.max(0, state.profile.dailyWaterGoalMl - todayWater);
  const pendingTasks = state.tasks
    .filter((t) => !t.completed)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const upcomingSchool = pendingTasks.filter((t) => t.category === 'escuela');
  const nextExams = state.subjects
    .filter((s) => s.nextExamDate && s.nextExamDate >= today)
    .sort((a, b) => (a.nextExamDate || '').localeCompare(b.nextExamDate || ''));

  if (q.includes('agua') || q.includes('hidrat')) {
    return remainingWater > 0
      ? `Llevas ${todayWater} ml de ${state.profile.dailyWaterGoalMl} ml. Te faltan ${remainingWater} ml (aprox. ${Math.ceil(remainingWater / state.profile.waterCupMl)} vasos). Toma agua antes, durante y después de cancha.`
      : `¡Meta cumplida! Llevas ${todayWater} ml hoy. Excelente hábito para mantener tu velocidad y recuperación.`;
  }

  if (q.includes('drill') || q.includes('explosiv') || q.includes('extremo') || q.includes('rutina') || q.includes('sprint')) {
    return `Combo rápido para Extremo (13 años, ${state.profile.heightCm} cm):\n1) 6×10 m salida explosiva (descanso 90 s)\n2) 4×20 m con cambio de ritmo a los 10 m\n3) 4×5 saltos unilaterales en pasto\n4) 6 conducciones en diagonal + tiro al segundo palo.`;
  }

  if (q.includes('escuela') || q.includes('examen') || q.includes('materia')) {
    const taskTxt =
      upcomingSchool.length > 0
        ? `Tienes ${upcomingSchool.length} tarea(s) escolar(es) pendientes. La más próxima: "${upcomingSchool[0].title}" (${formatShortDate(upcomingSchool[0].dueDate)}).`
        : 'No tienes tareas escolares pendientes.';
    const examTxt =
      nextExams.length > 0
        ? ` Próximo examen: ${nextExams[0].name} el ${formatShortDate(nextExams[0].nextExamDate!)}.`
        : '';
    return taskTxt + examTxt;
  }

  if (q.includes('plan') || q.includes('hoy')) {
    const todayEvents = state.events
      .filter((e) => e.date === today)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
    const todayTasks = pendingTasks.filter((t) => t.dueDate <= today);
    const evSummary =
      todayEvents.length > 0
        ? `Evento clave: ${todayEvents[0].title} a las ${todayEvents[0].startTime}.`
        : 'Sin eventos bloqueados hoy.';
    const taskSummary =
      todayTasks.length > 0
        ? ` Pendientes prioritarios: ${todayTasks.slice(0, 2).map((t) => t.title).join(' · ')}.`
        : ' Todas las tareas de hoy están al día.';
    return `${evSummary}${taskSummary} Agua: ${todayWater}/${state.profile.dailyWaterGoalMl} ml.`;
  }

  return `Aquí estoy, ${state.profile.name}. Puedes preguntarme por tu plan de hoy, drills de explosividad para extremo, tu progreso de agua o pendientes escolares.`;
}
