import React from 'react';
import { Activity, AudioLines, BrainCircuit, Mic, MicOff, Sparkles } from 'lucide-react';

export type OrbStatus = 'idle' | 'listening' | 'speaking' | 'thinking';
export type OrbState = OrbStatus;
export type OrbTone = 'friendly' | 'analytical' | 'energetic' | 'calm' | 'creative';

interface AiOrbProps {
  status?: OrbStatus;
  state?: OrbState;
  tone?: OrbTone | string;
  personality?: string;
  onMicToggle?: () => void;
  isListeningSupported?: boolean;
  attract?: boolean;
}

const STATE_COPY: Record<OrbStatus, { label: string; detail: string; icon: React.ReactNode }> = {
  idle: { label: 'Core online', detail: 'Tap the core to speak', icon: <Sparkles size={14} /> },
  listening: { label: 'Listening', detail: 'TalkMate is receiving your voice', icon: <AudioLines size={14} /> },
  thinking: { label: 'Processing', detail: 'Your request is being generated', icon: <BrainCircuit size={14} /> },
  speaking: { label: 'Speaking', detail: 'TalkMate is reading the response', icon: <Activity size={14} /> },
};

export const AiOrb: React.FC<AiOrbProps> = ({
  status = 'idle',
  state,
  tone = 'friendly',
  personality,
  onMicToggle,
  isListeningSupported = true,
}) => {
  const activeState = state || status;
  const toneName = (personality || String(tone)).toLowerCase();
  const toneClass = toneName.includes('analyt') ? 'core-tone-analytical'
    : toneName.includes('energet') ? 'core-tone-energetic'
    : toneName.includes('calm') ? 'core-tone-calm'
    : toneName.includes('creat') ? 'core-tone-creative'
    : 'core-tone-friendly';
  const stateInfo = STATE_COPY[activeState];

  return (
    <div className={`talkmate-reactive-core ${toneClass} core-state-${activeState} flex w-full flex-col items-center justify-center py-2`}>
      <div className="relative flex h-[310px] w-full max-w-[360px] items-center justify-center sm:h-[350px]" aria-label={`TalkMate AI core: ${stateInfo.label}`}>
        <div className="core-aura absolute h-56 w-56 rounded-full blur-3xl sm:h-64 sm:w-64" />
        <svg viewBox="0 0 320 320" className="absolute h-full w-full overflow-visible" role="presentation" aria-hidden="true">
          <defs>
            <radialGradient id="talkmate-core-fill" cx="38%" cy="30%" r="70%">
              <stop offset="0%" stopColor="white" stopOpacity=".95" />
              <stop offset="22%" stopColor="var(--core-bright)" stopOpacity=".9" />
              <stop offset="68%" stopColor="var(--core-color)" stopOpacity=".72" />
              <stop offset="100%" stopColor="#10152f" stopOpacity=".96" />
            </radialGradient>
            <linearGradient id="talkmate-ring-stroke" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--core-bright)" stopOpacity=".9" />
              <stop offset="55%" stopColor="#8b5cf6" stopOpacity=".7" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity=".25" />
            </linearGradient>
          </defs>
          <circle cx="160" cy="160" r="137" fill="none" stroke="url(#talkmate-ring-stroke)" strokeWidth="1.2" strokeDasharray="2 9" className="core-orbit-slow" />
          <circle cx="160" cy="160" r="119" fill="none" stroke="var(--core-bright)" strokeOpacity=".32" strokeWidth="1" strokeDasharray="38 12 4 12" className="core-orbit-reverse" />
          <ellipse cx="160" cy="160" rx="105" ry="43" fill="none" stroke="url(#talkmate-ring-stroke)" strokeWidth="1.5" transform="rotate(-28 160 160)" className="core-orbit-fast" />
          <ellipse cx="160" cy="160" rx="105" ry="43" fill="none" stroke="var(--core-bright)" strokeOpacity=".5" strokeWidth="1" transform="rotate(52 160 160)" className="core-orbit-medium" />
          <path d="M160 58 L248 109 L248 211 L160 262 L72 211 L72 109 Z" fill="none" stroke="var(--core-bright)" strokeOpacity=".25" strokeWidth="1" strokeDasharray="3 8" />
          {Array.from({ length: 12 }, (_, i) => {
            const angle = (i * Math.PI) / 6;
            const x = 160 + Math.cos(angle) * 137;
            const y = 160 + Math.sin(angle) * 137;
            return <g key={i}><line x1="160" y1="160" x2={x} y2={y} stroke="var(--core-bright)" strokeOpacity=".12" /><circle cx={x} cy={y} r={i % 3 === 0 ? 3 : 1.7} fill="var(--core-bright)" /></g>;
          })}
          <path d="M160 92 L218 126 L218 194 L160 228 L102 194 L102 126 Z" fill="url(#talkmate-core-fill)" stroke="white" strokeOpacity=".45" strokeWidth="1.2" className="core-crystal" />
          <path d="M160 92 L160 228 M102 126 L218 194 M218 126 L102 194" stroke="white" strokeOpacity=".24" strokeWidth="1" />
          <circle cx="160" cy="160" r="30" fill="none" stroke="white" strokeOpacity=".7" strokeWidth="1.2" className="core-inner-ring" />
          <circle cx="160" cy="160" r="9" fill="white" fillOpacity=".92" className="core-heart" />
        </svg>
        <button
          type="button"
          onClick={onMicToggle}
          disabled={!onMicToggle || !isListeningSupported}
          aria-label={activeState === 'listening' ? 'Stop voice input' : 'Start voice input'}
          aria-pressed={activeState === 'listening'}
          className="core-activation absolute z-10 grid h-20 w-20 place-items-center rounded-full border border-white/40 bg-slate-950/70 text-white shadow-[0_0_45px_var(--core-glow)] backdrop-blur-xl transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200 disabled:cursor-default disabled:opacity-90 sm:h-24 sm:w-24"
        >
          {activeState === 'listening' ? <MicOff size={28} /> : activeState === 'thinking' ? <BrainCircuit size={30} /> : activeState === 'speaking' ? <AudioLines size={30} /> : <Sparkles size={30} />}
        </button>
        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/10 bg-slate-950/70 px-3 py-1 text-[9px] font-mono uppercase tracking-[.24em] text-cyan-100/70">Neural interface // online</span>
      </div>

      <div className="mt-1 flex flex-wrap items-center justify-center gap-2 rounded-full border border-slate-700/70 bg-slate-950/75 px-4 py-2 text-xs shadow-xl backdrop-blur-xl">
        <span className={`core-status-dot core-status-${activeState}`} />
        <span className="flex items-center gap-1.5 font-semibold text-slate-100">{stateInfo.icon}{stateInfo.label}</span>
        <span className="hidden text-slate-500 sm:inline">/</span>
        <span className="text-slate-400">{stateInfo.detail}</span>
      </div>
      {!isListeningSupported && <p className="mt-2 text-center text-[10px] text-amber-300">Voice input is not supported in this browser. Chat remains available.</p>}
    </div>
  );
};

AiOrb.displayName = 'AiOrb';
