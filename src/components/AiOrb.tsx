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
  thinking: { label: 'Thinking', detail: 'Generating a response', icon: <BrainCircuit size={14} /> },
  speaking: { label: 'Speaking', detail: 'TalkMate is reading the response', icon: <Activity size={14} /> },
};

/** Energy-core visual: layered holographic ellipses, a luminous nucleus and drifting particles. */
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
    <div className={`talkmate-reactive-core energy-core ${toneClass} core-state-${activeState} flex w-full flex-col items-center justify-center py-2`}>
      <div className="energy-stage relative flex h-[390px] w-full max-w-[520px] items-center justify-center" aria-label={`TalkMate AI core: ${stateInfo.label}`}>
        <div className="energy-aura" aria-hidden="true" />
        <div className="energy-starfield" aria-hidden="true" />
        <svg viewBox="0 0 520 390" className="energy-visual absolute h-full w-full overflow-visible" role="presentation" aria-hidden="true">
          <defs>
            <radialGradient id="energy-sphere" cx="36%" cy="28%" r="72%">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset=".13" stopColor="var(--core-bright)" />
              <stop offset=".38" stopColor="var(--core-color)" />
              <stop offset=".72" stopColor="#263c86" />
              <stop offset="1" stopColor="#070b24" />
            </radialGradient>
            <linearGradient id="energy-ring" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ffffff" stopOpacity=".08" />
              <stop offset=".28" stopColor="var(--core-bright)" stopOpacity=".95" />
              <stop offset=".65" stopColor="#a78bfa" stopOpacity=".72" />
              <stop offset="1" stopColor="#ffffff" stopOpacity=".12" />
            </linearGradient>
            <filter id="energy-blur"><feGaussianBlur stdDeviation="13" /></filter>
            <filter id="energy-shine"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          </defs>
          <ellipse className="energy-halo" cx="260" cy="190" rx="126" ry="112" fill="var(--core-glow)" filter="url(#energy-blur)" />
          <g className="energy-orbit energy-orbit-a core-orbit-slow">
            <ellipse cx="260" cy="190" rx="177" ry="57" fill="none" stroke="url(#energy-ring)" strokeWidth="2.2" />
            <ellipse cx="260" cy="190" rx="177" ry="57" fill="none" stroke="white" strokeOpacity=".16" strokeWidth="7" filter="url(#energy-blur)" />
          </g>
          <g className="energy-orbit energy-orbit-b">
            <ellipse cx="260" cy="190" rx="145" ry="91" fill="none" stroke="url(#energy-ring)" strokeWidth="1.5" strokeDasharray="145 22 36 18" />
          </g>
          <g className="energy-orbit energy-orbit-c">
            <ellipse cx="260" cy="190" rx="112" ry="162" fill="none" stroke="url(#energy-ring)" strokeWidth="1.4" strokeDasharray="90 16 24 22" />
          </g>
          <g className="energy-orbit energy-orbit-d">
            <ellipse cx="260" cy="190" rx="194" ry="78" fill="none" stroke="var(--core-bright)" strokeOpacity=".45" strokeWidth="1" strokeDasharray="3 12" />
          </g>
          <g className="energy-particles" filter="url(#energy-shine)" fill="white">
            <circle cx="83" cy="172" r="3.5"/><circle cx="422" cy="216" r="3"/><circle cx="205" cy="31" r="2.5"/>
            <circle cx="332" cy="350" r="3"/><circle cx="390" cy="75" r="2"/><circle cx="126" cy="294" r="2.6"/>
            <circle cx="465" cy="137" r="2.2"/><circle cx="55" cy="248" r="1.8"/><circle cx="286" cy="17" r="1.8"/>
            <circle cx="172" cy="354" r="1.8"/><circle cx="447" cy="285" r="2.2"/><circle cx="100" cy="88" r="1.8"/>
          </g>
          <g className="energy-nucleus">
            <circle cx="260" cy="190" r="75" fill="var(--core-glow)" filter="url(#energy-blur)" />
            <circle cx="260" cy="190" r="58" fill="url(#energy-sphere)" stroke="white" strokeOpacity=".75" strokeWidth="1.4" />
            <path d="M224 155 Q245 127 274 140 Q296 148 305 174 Q278 158 260 170 Q239 183 224 155Z" fill="white" fillOpacity=".32" />
            <ellipse cx="240" cy="160" rx="21" ry="9" fill="white" fillOpacity=".38" transform="rotate(-28 240 160)" />
            <circle cx="260" cy="190" r="24" fill="none" stroke="white" strokeOpacity=".62" strokeWidth="1.1" />
            <circle cx="260" cy="190" r="12" fill="white" fillOpacity=".26" />
            <path d="M260 165 L266 184 L286 190 L266 196 L260 215 L254 196 L234 190 L254 184Z" fill="white" fillOpacity=".42" />
          </g>
          <g className="energy-sparks" fill="var(--core-bright)">
            <circle cx="151" cy="114" r="2.6"/><circle cx="365" cy="130" r="2.4"/><circle cx="184" cy="275" r="2.2"/>
            <circle cx="343" cy="262" r="2.8"/><circle cx="260" cy="83" r="2"/><circle cx="260" cy="298" r="2"/>
          </g>
        </svg>
        <button
          type="button" onClick={onMicToggle} disabled={!onMicToggle || !isListeningSupported}
          aria-label={activeState === 'listening' ? 'Stop voice input' : 'Start voice input'}
          aria-pressed={activeState === 'listening'}
          className="energy-activation absolute z-10 grid h-[68px] w-[68px] place-items-center rounded-full border border-white/45 bg-slate-950/55 text-white backdrop-blur-xl transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200 disabled:cursor-default disabled:opacity-90"
        >
          {activeState === 'listening' ? <MicOff size={25} /> : activeState === 'thinking' ? <BrainCircuit size={27} /> : activeState === 'speaking' ? <AudioLines size={27} /> : <Mic size={25} />}
        </button>
        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap text-[9px] font-mono uppercase tracking-[.32em] text-cyan-100/65">TALKMATE // REACTIVE CORE</span>
      </div>
      <div className="mt-1 flex flex-wrap items-center justify-center gap-2 border border-cyan-200/15 bg-slate-950/70 px-4 py-2 text-xs shadow-xl backdrop-blur-xl">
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
