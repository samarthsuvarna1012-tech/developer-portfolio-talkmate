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

/** A lightweight neural lattice: deliberately asymmetric, with no orbital rings or WebGL. */
export const AiOrb: React.FC<AiOrbProps> = ({
  status = 'idle', state, tone = 'friendly', personality, onMicToggle, isListeningSupported = true,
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
    <div className={`talkmate-reactive-core neural-core ${toneClass} core-state-${activeState} flex w-full flex-col items-center justify-center py-2`}>
      <div className="neural-stage relative flex h-[330px] w-full max-w-[390px] items-center justify-center sm:h-[370px]" aria-label={`TalkMate AI core: ${stateInfo.label}`}>
        <div className="neural-field" aria-hidden="true" />
        <svg viewBox="0 0 360 340" className="neural-network absolute h-full w-full overflow-visible" role="presentation" aria-hidden="true">
          <defs>
            <linearGradient id="neural-filament" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="var(--core-color)" stopOpacity=".08" />
              <stop offset=".52" stopColor="var(--core-bright)" stopOpacity=".9" />
              <stop offset="1" stopColor="#fff" stopOpacity=".2" />
            </linearGradient>
            <linearGradient id="neural-crystal" x1=".15" y1="0" x2=".85" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity=".98" />
              <stop offset=".24" stopColor="var(--core-bright)" stopOpacity=".95" />
              <stop offset=".7" stopColor="var(--core-color)" stopOpacity=".8" />
              <stop offset="1" stopColor="#10152f" stopOpacity=".98" />
            </linearGradient>
            <filter id="neural-glow"><feGaussianBlur stdDeviation="5" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          </defs>
          <g className="neural-branches" fill="none" stroke="url(#neural-filament)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M177 166 L142 132 L111 119 L83 83 L48 72" />
            <path d="M142 132 L129 91 L139 56 L122 29" />
            <path d="M111 119 L78 139 L42 132 L20 151" />
            <path d="M177 166 L215 135 L247 119 L278 78 L319 62" />
            <path d="M247 119 L258 83 L250 45 L271 22" />
            <path d="M215 135 L251 151 L292 143 L333 160" />
            <path d="M177 166 L145 204 L116 226 L94 268 L58 291" />
            <path d="M145 204 L151 246 L132 282 L143 316" />
            <path d="M116 226 L77 216 L42 236 L17 226" />
            <path d="M177 166 L215 204 L247 225 L269 269 L310 292" />
            <path d="M247 225 L254 267 L241 303 L259 326" />
            <path d="M247 225 L291 214 L328 230 L347 218" />
            <path d="M83 83 L63 43 M278 78 L303 38 M94 268 L71 318 M269 269 L296 315" />
          </g>
          <g className="neural-pulses" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
            <path d="M177 166 L142 132 L111 119 L83 83" />
            <path d="M177 166 L215 135 L247 119 L278 78" />
            <path d="M177 166 L145 204 L116 226 L94 268" />
            <path d="M177 166 L215 204 L247 225 L269 269" />
          </g>
          <g className="neural-nodes" fill="var(--core-bright)" filter="url(#neural-glow)">
            <circle cx="48" cy="72" r="3.5" /><circle cx="122" cy="29" r="2.7" /><circle cx="20" cy="151" r="3" />
            <circle cx="319" cy="62" r="3.5" /><circle cx="271" cy="22" r="2.7" /><circle cx="333" cy="160" r="3" />
            <circle cx="58" cy="291" r="3.5" /><circle cx="143" cy="316" r="2.7" /><circle cx="17" cy="226" r="3" />
            <circle cx="310" cy="292" r="3.5" /><circle cx="259" cy="326" r="2.7" /><circle cx="347" cy="218" r="3" />
          </g>
          <g className="neural-crystal" filter="url(#neural-glow)">
            <path d="M177 91 L209 119 L222 160 L203 204 L172 226 L139 201 L124 164 L141 124 Z" fill="url(#neural-crystal)" stroke="white" strokeOpacity=".75" strokeWidth="1.4" />
            <path d="M177 91 L177 226 L139 201 L141 124 Z" fill="white" fillOpacity=".13" />
            <path d="M177 91 L209 119 L177 145 L141 124 Z" fill="white" fillOpacity=".3" />
            <path d="M177 145 L222 160 L203 204 L177 226 Z" fill="#07152d" fillOpacity=".25" />
            <path d="M141 124 L177 145 L124 164 Z M177 145 L209 119 L222 160 Z M124 164 L177 145 L139 201 Z M177 145 L203 204 L139 201 Z" fill="none" stroke="white" strokeOpacity=".42" strokeWidth="1" />
            <path d="M177 117 L191 148 L177 180 L162 148 Z" fill="white" fillOpacity=".2" />
          </g>
          <path className="neural-heartline" d="M164 164 L174 154 L181 173 L190 160" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <button
          type="button" onClick={onMicToggle} disabled={!onMicToggle || !isListeningSupported}
          aria-label={activeState === 'listening' ? 'Stop voice input' : 'Start voice input'}
          aria-pressed={activeState === 'listening'}
          className="neural-activation absolute z-10 grid h-[66px] w-[66px] place-items-center rounded-2xl border border-white/35 bg-slate-950/85 text-white backdrop-blur-xl transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200 disabled:cursor-default disabled:opacity-90"
        >
          {activeState === 'listening' ? <MicOff size={25} /> : activeState === 'thinking' ? <BrainCircuit size={27} /> : activeState === 'speaking' ? <AudioLines size={27} /> : <Mic size={25} />}
        </button>
        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap border-b border-cyan-200/30 pb-1 text-[9px] font-mono uppercase tracking-[.28em] text-cyan-100/65">TalkMate // neural lattice</span>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-2 border border-slate-700/70 bg-slate-950/75 px-4 py-2 text-xs shadow-xl backdrop-blur-xl">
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
