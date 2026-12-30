import { useRef, useState } from 'react';
import {
  Bell,
  Cloud,
  Database,
  Download,
  GitBranch,
  HardDrive,
  RefreshCw,
  RotateCcw,
  Save,
  Upload,
} from 'lucide-react';
import type { AppState, Profile, SupabaseConfig } from '../types';
import { exportStateAsJson } from '../lib/storage';
import { isSupabaseConfigured, testSupabaseConnection } from '../lib/supabase';
import type { SyncStatus } from '../hooks/useSantyStore';

interface SettingsViewProps {
  state: AppState;
  lastSavedAt: string;
  syncStatus: SyncStatus;
  syncMessage: string;
  onUpdateProfile: (patch: Partial<Profile>) => void;
  onUpdateSupabase: (patch: Partial<SupabaseConfig>) => void;
  onSyncPush: () => Promise<{ ok: boolean; error?: string }>;
  onSyncPull: () => Promise<{ ok: boolean; error?: string }>;
  onImportState: (incoming: AppState) => void;
  onResetAll: () => void;
  onResetWater: () => void;
  showToast: (msg: string) => void;
}

export function SettingsView({
  state,
  lastSavedAt,
  syncStatus,
  syncMessage,
  onUpdateProfile,
  onUpdateSupabase,
  onSyncPush,
  onSyncPull,
  onImportState,
  onResetAll,
  onResetWater,
  showToast,
}: SettingsViewProps) {
  const [profileForm, setProfileForm] = useState<Profile>(state.profile);
  const [supaForm, setSupaForm] = useState<SupabaseConfig>(state.supabase);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [testing, setTesting] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(profileForm);
  };

  const handleSaveSupabase = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSupabase(supaForm);
    showToast('Configuración de Supabase guardada');
  };

  const handleTestSupabase = async () => {
    setTesting(true);
    onUpdateSupabase(supaForm);
    const res = await testSupabaseConnection(supaForm);
    setTestResult(res);
    setTesting(false);
  };

  const handleToggleBrowserNotifications = async () => {
    if (typeof Notification === 'undefined') {
      showToast('Este navegador no soporta notificaciones');
      return;
    }
    if (!profileForm.browserNotifications) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        const next = { ...profileForm, browserNotifications: true };
        setProfileForm(next);
        onUpdateProfile({ browserNotifications: true });
        new Notification('SANTY OS activado', {
          body: 'Recibirás recordatorios de hidratación mientras uses el Dashboard.',
          icon: `${import.meta.env.BASE_URL}pwa-192x192.png`,
        });
      } else {
        showToast('Permiso de notificaciones denegado');
      }
    } else {
      setProfileForm({ ...profileForm, browserNotifications: false });
      onUpdateProfile({ browserNotifications: false });
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState;
        onImportState(parsed);
        setProfileForm({ ...state.profile, ...(parsed.profile || {}) });
      } catch {
        showToast('Archivo JSON inválido');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const supaReady = isSupabaseConfigured(supaForm);

  return (
    <div className="space-y-6 animate-enter max-w-4xl">
      {/* Header */}
      <section>
        <p className="text-xs font-mono uppercase tracking-[0.18em] text-zinc-400">
          Sistema & Servidores
        </p>
        <h1 className="text-2xl sm:text-3xl font-bold text-white font-display tracking-tight mt-1">
          Configuración
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Personaliza tu perfil, recordatorios de agua y conexión con GitHub y Supabase.
        </p>
      </section>

      {/* Perfil personal y deportivo */}
      <form onSubmit={handleSaveProfile} className="panel rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-4 border-b border-white/8 pb-4">
          <div>
            <h2 className="text-base font-semibold text-white font-display">
              Perfil de Santy
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Datos mostrados en tu ficha deportiva y asistente
            </p>
          </div>
          <button
            type="submit"
            className="btn-primary px-4 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Guardar
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Nombre</label>
            <input
              type="text"
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Edad</label>
            <input
              type="number"
              min={8}
              max={99}
              value={profileForm.age}
              onChange={(e) => setProfileForm({ ...profileForm, age: Number(e.target.value) })}
              className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Estatura (cm)</label>
            <input
              type="number"
              min={100}
              max={230}
              value={profileForm.heightCm}
              onChange={(e) =>
                setProfileForm({ ...profileForm, heightCm: Number(e.target.value) })
              }
              className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Posición</label>
            <input
              type="text"
              value={profileForm.position}
              onChange={(e) => setProfileForm({ ...profileForm, position: e.target.value })}
              className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Lugar de entreno</label>
            <input
              type="text"
              value={profileForm.trainingLocation}
              onChange={(e) =>
                setProfileForm({ ...profileForm, trainingLocation: e.target.value })
              }
              className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Meta días/semana</label>
            <input
              type="number"
              min={1}
              max={7}
              value={profileForm.targetDaysPerWeek}
              onChange={(e) =>
                setProfileForm({ ...profileForm, targetDaysPerWeek: Number(e.target.value) })
              }
              className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
            />
          </div>
        </div>

        <div>
          <label className="text-xs text-zinc-400 block mb-1.5">Objetivo principal</label>
          <input
            type="text"
            value={profileForm.objective}
            onChange={(e) => setProfileForm({ ...profileForm, objective: e.target.value })}
            className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-white/8">
          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Meta diaria de agua (ml)</label>
            <input
              type="number"
              step={100}
              min={1000}
              max={5000}
              value={profileForm.dailyWaterGoalMl}
              onChange={(e) =>
                setProfileForm({ ...profileForm, dailyWaterGoalMl: Number(e.target.value) })
              }
              className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Tamaño del vaso (ml)</label>
            <input
              type="number"
              step={50}
              min={100}
              max={1000}
              value={profileForm.waterCupMl}
              onChange={(e) =>
                setProfileForm({ ...profileForm, waterCupMl: Number(e.target.value) })
              }
              className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Recordatorio cada (min)</label>
            <input
              type="number"
              step={15}
              min={15}
              max={240}
              value={profileForm.waterReminderMinutes}
              onChange={(e) =>
                setProfileForm({
                  ...profileForm,
                  waterReminderMinutes: Number(e.target.value),
                })
              }
              className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2.5 text-xs text-zinc-300">
            <Bell className="w-4 h-4 text-zinc-400" />
            <span>Notificaciones de agua en el navegador</span>
          </div>
          <button
            type="button"
            onClick={handleToggleBrowserNotifications}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors ${
              profileForm.browserNotifications
                ? 'bg-white text-zinc-950'
                : 'bg-white/[0.06] border border-white/12 text-zinc-300'
            }`}
          >
            {profileForm.browserNotifications ? 'Activadas' : 'Activar'}
          </button>
        </div>
      </form>

      {/* Conexión Supabase en línea */}
      <form onSubmit={handleSaveSupabase} className="panel rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/8 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center">
              <Database className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white font-display">
                Servidor Supabase (Sincronización en línea)
              </h2>
              <p className="text-xs text-zinc-400">
                Estado:{' '}
                <span className="text-zinc-200 font-medium">
                  {syncStatus === 'local'
                    ? 'Modo local (LocalStorage)'
                    : syncStatus === 'syncing'
                      ? 'Sincronizando...'
                      : syncStatus === 'error'
                        ? 'Error'
                        : 'Conectado'}
                </span>
              </p>
            </div>
          </div>
          <button
            type="submit"
            className="btn-ghost px-3.5 py-2 rounded-xl text-xs cursor-pointer"
          >
            Guardar claves
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Supabase Project URL</label>
            <input
              type="url"
              placeholder="https://xxxxxxxxxxxx.supabase.co"
              value={supaForm.url}
              onChange={(e) => setSupaForm({ ...supaForm, url: e.target.value })}
              className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm font-mono"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1.5">Supabase Anon Public Key</label>
            <input
              type="password"
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
              value={supaForm.anonKey}
              onChange={(e) => setSupaForm({ ...supaForm, anonKey: e.target.value })}
              className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm font-mono"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
            <div>
              <label className="text-xs text-zinc-400 block mb-1.5">
                Clave de usuario (user_key)
              </label>
              <input
                type="text"
                placeholder="santy-main"
                value={supaForm.userKey}
                onChange={(e) => setSupaForm({ ...supaForm, userKey: e.target.value })}
                className="input-dark w-full rounded-xl px-3.5 py-2.5 text-sm font-mono"
              />
            </div>
            <label className="panel-subtle rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2 cursor-pointer">
              <span className="text-xs text-zinc-200">Auto-sincronizar cambios</span>
              <input
                type="checkbox"
                checked={supaForm.autoSync}
                onChange={(e) => {
                  const next = { ...supaForm, autoSync: e.target.checked };
                  setSupaForm(next);
                  onUpdateSupabase({ autoSync: e.target.checked });
                }}
                className="accent-white w-4 h-4"
              />
            </label>
          </div>
        </div>

        {(testResult || syncMessage) && (
          <div className="panel-subtle rounded-xl p-3 text-xs text-zinc-200">
            {testResult ? testResult.message : syncMessage}
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={testing || !supaReady}
            onClick={handleTestSupabase}
            className="btn-ghost px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} />
            Probar conexión
          </button>
          <button
            type="button"
            disabled={!supaReady}
            onClick={onSyncPush}
            className="btn-primary px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <Cloud className="w-3.5 h-3.5" />
            Subir a la nube
          </button>
          <button
            type="button"
            disabled={!supaReady}
            onClick={onSyncPull}
            className="btn-ghost px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
          >
            <Download className="w-3.5 h-3.5" />
            Descargar de la nube
          </button>
        </div>

        <div className="panel-subtle rounded-xl p-4 space-y-2 text-xs text-zinc-400">
          <div className="flex items-center gap-2 text-zinc-200 font-medium">
            <GitBranch className="w-4 h-4" />
            <span>Cómo conectarlo con GitHub y Supabase</span>
          </div>
          <ol className="list-decimal list-inside space-y-1 leading-relaxed">
            <li>Sube este repositorio a tu cuenta de GitHub.</li>
            <li>
              Crea un proyecto en Supabase y ejecuta el archivo{' '}
              <code className="font-mono text-zinc-200">supabase/schema.sql</code> en el SQL Editor.
            </li>
            <li>
              Copia tu <code className="font-mono text-zinc-200">Project URL</code> y{' '}
              <code className="font-mono text-zinc-200">anon key</code> arriba (o como variables{' '}
              <code className="font-mono text-zinc-200">VITE_SUPABASE_*</code> en tu deploy).
            </li>
            <li>Publica en GitHub Pages / Vercel / Netlify y ¡listo para instalar como PWA!</li>
          </ol>
        </div>
      </form>

      {/* LocalStorage y respaldos */}
      <section className="panel rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center">
            <HardDrive className="w-4 h-4 text-zinc-200" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white font-display">
              Almacenamiento local y respaldos
            </h2>
            <p className="text-xs text-zinc-400 font-mono">
              Último guardado automático:{' '}
              {new Date(lastSavedAt).toLocaleTimeString('es-MX', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
              })}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => exportStateAsJson(state)}
            className="btn-ghost px-3.5 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Exportar respaldo JSON
          </button>

          <button
            onClick={() => fileRef.current?.click()}
            className="btn-ghost px-3.5 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Importar respaldo
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleFileImport}
            className="hidden"
          />

          <button
            onClick={onResetWater}
            className="btn-ghost px-3.5 py-2.5 rounded-xl text-xs cursor-pointer"
          >
            Reiniciar agua de hoy
          </button>

          <button
            onClick={() => {
              if (window.confirm('¿Seguro que deseas restablecer todos los datos a los ejemplos iniciales?')) {
                onResetAll();
              }
            }}
            className="btn-ghost px-3.5 py-2.5 rounded-xl text-xs inline-flex items-center gap-1.5 text-zinc-400 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restablecer datos
          </button>
        </div>
      </section>
    </div>
  );
}
