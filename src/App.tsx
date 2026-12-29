import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import type { NavSection, Task } from './types';
import { toISODate } from './lib/date';
import { useSantyStore } from './hooks/useSantyStore';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { BottomNav } from './components/layout/BottomNav';
import { NotificationDrawer } from './components/notifications/NotificationDrawer';
import { TaskModal } from './components/tasks/TaskModal';
import { DashboardView } from './views/DashboardView';
import { FootballView } from './views/FootballView';
import { SchoolView } from './views/SchoolView';
import { TasksView } from './views/TasksView';
import { CalendarView } from './views/CalendarView';
import { StatsView } from './views/StatsView';
import { SettingsView } from './views/SettingsView';

export function App() {
  const store = useSantyStore();
  const { state } = store;

  const [activeView, setActiveView] = useState<NavSection>('dashboard');
  const [now, setNow] = useState<Date>(() => new Date());
  const [notifOpen, setNotifOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const today = toISODate(now);
  const todayWaterMl = state.hydration.logs[today] || 0;
  const pendingTasksCount = state.tasks.filter((t) => !t.completed).length;

  const handleOpenNewTask = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleSaveTask = (
    payload: Omit<Task, 'id' | 'createdAt' | 'completed'>,
    editingId?: string
  ) => {
    if (editingId) {
      store.updateTask(editingId, payload);
    } else {
      store.addTask(payload);
    }
  };

  const handleSelectView = (view: NavSection) => {
    setActiveView(view);
    document.getElementById('main-scroll-container')?.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-dvh lg:h-dvh lg:overflow-hidden flex bg-[#060607] text-zinc-100">
      <Sidebar
        activeView={activeView}
        onSelect={handleSelectView}
        pendingTasksCount={pendingTasksCount}
        syncStatus={store.syncStatus}
        profileName={state.profile.name}
        position={state.profile.position}
      />

      <div
        id="main-scroll-container"
        className="flex-1 flex flex-col min-w-0 lg:h-dvh lg:overflow-y-auto"
      >
        <TopBar
          now={now}
          activeView={activeView}
          unreadCount={store.unreadCount}
          todayWaterMl={todayWaterMl}
          waterGoalMl={state.profile.dailyWaterGoalMl}
          onAddWater={() => store.addWater()}
          onOpenNotifications={() => setNotifOpen(true)}
          onOpenSettings={() => handleSelectView('settings')}
          onQuickAddTask={handleOpenNewTask}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10">
          <div className="max-w-7xl mx-auto">
            {activeView === 'dashboard' && (
              <DashboardView
                state={state}
                now={now}
                onNavigate={handleSelectView}
                onToggleTask={store.toggleTask}
                onAddWater={store.addWater}
                onOpenNewTask={handleOpenNewTask}
                onOpenNewTraining={() => handleSelectView('football')}
              />
            )}

            {activeView === 'football' && (
              <FootballView
                state={state}
                onAddTraining={store.addTraining}
                onDeleteTraining={store.deleteTraining}
              />
            )}

            {activeView === 'school' && (
              <SchoolView
                state={state}
                onAddSubject={store.addSubject}
                onUpdateSubject={store.updateSubject}
                onDeleteSubject={store.deleteSubject}
                onToggleTask={store.toggleTask}
                onAddSchoolTask={store.addTask}
              />
            )}

            {activeView === 'tasks' && (
              <TasksView
                state={state}
                onToggleTask={store.toggleTask}
                onEditTask={handleEditTask}
                onDeleteTask={store.deleteTask}
                onOpenNewTask={handleOpenNewTask}
              />
            )}

            {activeView === 'calendar' && (
              <CalendarView
                state={state}
                onAddEvent={store.addEvent}
                onDeleteEvent={store.deleteEvent}
              />
            )}

            {activeView === 'stats' && <StatsView state={state} />}

            {activeView === 'settings' && (
              <SettingsView
                state={state}
                lastSavedAt={store.lastSavedAt}
                syncStatus={store.syncStatus}
                syncMessage={store.syncMessage}
                onUpdateProfile={store.updateProfile}
                onUpdateSupabase={store.updateSupabaseConfig}
                onSyncPush={store.syncPushNow}
                onSyncPull={store.syncPullNow}
                onImportState={store.importState}
                onResetAll={store.resetAllData}
                onResetWater={store.resetTodayWater}
                showToast={store.showToast}
              />
            )}
          </div>
        </main>
      </div>

      <BottomNav activeView={activeView} onSelect={handleSelectView} />

      <NotificationDrawer
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        notifications={store.notifications}
        onMarkRead={store.markNotificationRead}
        onMarkAllRead={store.markAllNotificationsRead}
        onNavigate={handleSelectView}
      />

      <TaskModal
        open={taskModalOpen}
        onClose={() => setTaskModalOpen(false)}
        editingTask={editingTask}
        subjects={state.subjects}
        onSave={handleSaveTask}
      />

      {/* Toast minimalista */}
      {store.toast && (
        <div
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-white text-zinc-950 text-xs font-semibold shadow-2xl flex items-center gap-2 animate-enter"
          role="status"
        >
          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>{store.toast.message}</span>
        </div>
      )}
    </div>
  );
}

export default App;
