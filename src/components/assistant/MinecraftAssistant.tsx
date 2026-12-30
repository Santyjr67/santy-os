import { useState } from 'react';
import { MessageSquare, Send, Sparkles } from 'lucide-react';
import type { AppState } from '../../types';
import { answerAssistantPrompt, getAssistantInsight } from '../../lib/assistant';

interface MinecraftAssistantProps {
  state: AppState;
  now: Date;
}

interface ChatBubble {
  id: string;
  role: 'assistant' | 'user';
  text: string;
}

export function MinecraftAssistant({ state, now }: MinecraftAssistantProps) {
  const insight = getAssistantInsight(state, now);
  const [showChat, setShowChat] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatBubble[]>([]);

  const handleAsk = (prompt: string) => {
    const clean = prompt.trim();
    if (!clean) return;
    const reply = answerAssistantPrompt(clean, state);
    setShowChat(true);
    setMessages((prev) => [
      ...prev.slice(-4),
      { id: `u-${Date.now()}`, role: 'user', text: clean },
      { id: `a-${Date.now() + 1}`, role: 'assistant', text: reply },
    ]);
    setInput('');
  };

  return (
    <section className="panel rounded-2xl p-5 sm:p-6 relative overflow-hidden">
      {/* Brillo sutil superior plateado */}
      <div className="pointer-events-none absolute -top-24 -right-24 w-64 h-64 rounded-full bg-white/[0.04] blur-3xl" />

      <div className="relative flex flex-col md:flex-row md:items-center gap-5">
        {/* Avatar 3D Minecraft */}
        <div className="relative shrink-0 self-start md:self-center">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-white/20 bg-zinc-950 shadow-[0_12px_32px_-12px_rgba(255,255,255,0.2)] animate-float">
            <img
              src={`${import.meta.env.BASE_URL}santy-avatar.jpg`}
              alt="Avatar de Minecraft asistente personal de Santy"
              className="w-full h-full object-cover"
            />
          </div>
          <span
            className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-white border-2 border-[#0e0e11]"
            title="Asistente activo"
          />
        </div>

        {/* Contenido principal */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-[0.14em] text-zinc-300">
              <Sparkles className="w-3 h-3" />
              Asistente Personal
            </span>
            <span className="text-zinc-600">·</span>
            <span className="text-[11px] text-zinc-400">{insight.status}</span>
          </div>

          <h2 className="text-lg sm:text-xl font-semibold text-white font-display tracking-tight">
            {insight.headline}
          </h2>
          <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed max-w-2xl">
            {insight.message}
          </p>

          {/* Acciones rápidas */}
          <div className="flex flex-wrap gap-2 mt-4">
            {insight.quickActions.map((action) => (
              <button
                key={action.id}
                onClick={() => handleAsk(action.prompt)}
                className="btn-ghost px-3 py-1.5 rounded-full text-xs text-zinc-200 cursor-pointer"
              >
                {action.label}
              </button>
            ))}
            <button
              onClick={() => setShowChat((v) => !v)}
              className="btn-ghost px-3 py-1.5 rounded-full text-xs text-zinc-300 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <MessageSquare className="w-3 h-3" />
              {showChat ? 'Ocultar chat' : 'Preguntar'}
            </button>
          </div>
        </div>
      </div>

      {/* Mini consola interactiva desplegable */}
      {showChat && (
        <div className="mt-5 pt-4 border-t border-white/8 space-y-3 animate-enter">
          {messages.length > 0 && (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-white text-zinc-950 font-medium'
                        : 'bg-white/[0.06] border border-white/10 text-zinc-200'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAsk(input);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pregúntale por tu entrenamiento, agua, escuela o plan de hoy..."
              className="input-dark flex-1 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm"
            />
            <button
              type="submit"
              className="btn-primary px-4 rounded-xl text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              aria-label="Enviar mensaje al asistente"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Enviar</span>
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
