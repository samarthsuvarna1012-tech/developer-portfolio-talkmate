import React, { useEffect, useMemo, useState } from 'react';
import { Activity, Brain, ChevronDown, Command, Database, Mic, Plus, Settings2, ShieldCheck, Sparkles, Trash2, Volume2, Wifi } from 'lucide-react';
import type { AIPersona } from '../../types';

type CoreControlCenterProps = {
  personas: AIPersona[];
  selectedPersona: AIPersona;
  onPersonaChange: (persona: AIPersona) => void;
  onNewChat: () => void;
  onVoiceToggle: () => void;
  onClearChat: () => void;
  onExport: () => void;
  isListening: boolean;
  isListeningSupported: boolean;
  isLoading: boolean;
  apiReachable: boolean;
  responseMs: number | null;
  messageCount: number;
  onMemoryContextChange: (context: string) => void;
};

const MEMORY_KEY = 'talkmate_user_memory_v1';
const MEMORY_ENABLED_KEY = 'talkmate_memory_enabled_v1';

export const CoreControlCenter: React.FC<CoreControlCenterProps> = ({
  personas, selectedPersona, onPersonaChange, onNewChat, onVoiceToggle, onClearChat, onExport,
  isListening, isListeningSupported, isLoading, apiReachable, responseMs, messageCount, onMemoryContextChange,
}) => {
  const [open, setOpen] = useState(false);
  const [memoryEnabled, setMemoryEnabled] = useState(() => {
    try { return localStorage.getItem(MEMORY_ENABLED_KEY) === 'true'; } catch { return false; }
  });
  const [memoryText, setMemoryText] = useState(() => {
    try { return localStorage.getItem(MEMORY_KEY) || ''; } catch { return ''; }
  });
  const [editingMemory, setEditingMemory] = useState(false);

  useEffect(() => {
    if (!editingMemory) onMemoryContextChange(memoryEnabled ? memoryText.trim().slice(0, 3000) : '');
  }, [memoryEnabled, memoryText, editingMemory, onMemoryContextChange]);

  const status = isListening ? 'Listening to microphone input'
    : isLoading ? 'Generating a response'
    : 'Ready for a new request';
  const statusTone = isListening ? 'text-cyan-300' : isLoading ? 'text-violet-300' : 'text-emerald-300';
  const memoryCount = useMemo(() => memoryText.trim() ? memoryText.trim().split(/\n+/).length : 0, [memoryText]);

  const saveMemory = () => {
    try {
      localStorage.setItem(MEMORY_KEY, memoryText.slice(0, 3000));
      localStorage.setItem(MEMORY_ENABLED_KEY, String(memoryEnabled));
      setEditingMemory(false);
    } catch {
      // Keep the editor available if browser storage is disabled or full.
    }
  };

  const toggleMemory = (enabled: boolean) => {
    setMemoryEnabled(enabled);
    try { localStorage.setItem(MEMORY_ENABLED_KEY, String(enabled)); } catch {}
  };

  const deleteMemory = () => {
    setMemoryText('');
    setMemoryEnabled(false);
    try {
      localStorage.removeItem(MEMORY_KEY);
      localStorage.setItem(MEMORY_ENABLED_KEY, 'false');
    } catch {}
    setEditingMemory(false);
  };

  return (
    <section className="talkmate-core-controls w-full rounded-2xl border border-cyan-400/15 bg-slate-950/55 p-4 shadow-xl backdrop-blur-xl" aria-label="TalkMate AI control center">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-cyan-300/20 bg-cyan-300/10 text-cyan-200"><Command size={16} /></span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-200/70">Core control center</p>
            <p className={`truncate text-xs font-medium ${statusTone}`}>{status}</p>
          </div>
        </div>
        <button type="button" onClick={() => setOpen(value => !value)} aria-expanded={open} className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-700/80 px-3 py-2 text-xs text-slate-300 hover:border-cyan-300/40 hover:text-white">
          Controls <ChevronDown size={14} className={open ? 'rotate-180 transition-transform' : 'transition-transform'} />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <button type="button" onClick={onNewChat} className="flex items-center justify-center gap-2 rounded-xl border border-cyan-300/20 bg-cyan-300/10 px-3 py-2.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-300/15"><Plus size={14} /> New chat</button>
        <button type="button" onClick={onVoiceToggle} disabled={!isListeningSupported} className="flex items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/70 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-cyan-300/40 disabled:cursor-not-allowed disabled:opacity-40">{isListening ? <Volume2 size={14} /> : <Mic size={14} />} {isListening ? 'Stop voice' : 'Voice input'}</button>
        <button type="button" onClick={onExport} className="flex items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/70 px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-cyan-300/40"><Database size={14} /> Export chat</button>
        <button type="button" onClick={onClearChat} className="flex items-center justify-center gap-2 rounded-xl border border-rose-400/20 bg-rose-400/5 px-3 py-2.5 text-xs font-semibold text-rose-200 hover:bg-rose-400/10"><Trash2 size={14} /> Clear chat</button>
      </div>

      {open && (
        <div className="mt-4 grid gap-3 border-t border-slate-800/80 pt-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-900/55 p-3">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-200"><Settings2 size={14} className="text-cyan-300" /> Personality profile</div>
            <select aria-label="TalkMate personality" value={selectedPersona.id} onChange={event => {
              const next = personas.find(persona => persona.id === event.target.value);
              if (next) onPersonaChange(next);
            }} className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-400">
              {personas.map(persona => <option key={persona.id} value={persona.id}>{persona.name} — {persona.title}</option>)}
            </select>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-500">Changes the assistant persona used for the next request.</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/55 p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-semibold text-slate-200"><Brain size={14} className="text-violet-300" /> Private local memory</span>
              <label className="flex items-center gap-2 text-[11px] text-slate-400"><input type="checkbox" checked={memoryEnabled} onChange={event => toggleMemory(event.target.checked)} /> Use memory</label>
            </div>
            {editingMemory ? (
              <>
                <textarea value={memoryText} onChange={event => setMemoryText(event.target.value.slice(0, 3000))} rows={3} placeholder="Add facts or preferences you explicitly want TalkMate to use…" className="w-full resize-y rounded-lg border border-slate-700 bg-slate-950 p-2 text-xs text-slate-100 outline-none focus:border-violet-400" />
                <div className="mt-2 flex gap-2"><button type="button" onClick={saveMemory} className="rounded-lg bg-violet-500/20 px-3 py-1.5 text-xs text-violet-100">Save memory</button><button type="button" onClick={deleteMemory} className="rounded-lg border border-rose-400/20 px-3 py-1.5 text-xs text-rose-200">Delete all</button></div>
              </>
            ) : (
              <>
                <p className="text-[11px] leading-relaxed text-slate-400">{memoryCount ? `${memoryCount} saved note line(s). Stored only in this browser.` : 'No saved notes. Add only information you want TalkMate to reuse.'}</p>
                <div className="mt-2 flex gap-2"><button type="button" onClick={() => setEditingMemory(true)} className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200">Edit notes</button>{memoryText && <button type="button" onClick={deleteMemory} className="rounded-lg border border-rose-400/20 px-3 py-1.5 text-xs text-rose-200">Delete</button>}</div>
              </>
            )}
            <p className="mt-2 flex items-start gap-1.5 text-[10px] leading-relaxed text-slate-500"><ShieldCheck size={12} className="mt-0.5 shrink-0" /> Memory is off by default. When enabled, notes are sent with your next chat requests.</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/55 p-3">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-200"><Wifi size={14} className="text-emerald-300" /> Connection health</div>
            <p className="text-xs text-slate-400">API reachability: <span className={apiReachable ? 'text-emerald-300' : 'text-amber-300'}>{apiReachable ? 'reachable' : 'not confirmed'}</span></p>
            <p className="mt-1 text-xs text-slate-400">Last first-token time: <span className="font-mono text-cyan-200">{responseMs === null ? 'not measured' : `${responseMs} ms`}</span></p>
            <p className="mt-1 text-[10px] text-slate-500">Reachability does not guarantee Gemini availability.</p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/55 p-3">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-200"><Activity size={14} className="text-cyan-300" /> Live activity</div>
            <p className="text-xs text-slate-400">Observed state: <span className={statusTone}>{status}</span></p>
            <p className="mt-1 text-xs text-slate-400">Messages in this session: <span className="font-mono text-cyan-200">{messageCount}</span></p>
            <p className="mt-1 text-[10px] text-slate-500">Activity reflects real app events, not hidden model reasoning.</p>
          </div>
        </div>
      )}
    </section>
  );
};
