import React from 'react';

interface WaveformVisualizerProps {
  isActive: boolean;
  mode: 'listening' | 'speaking' | 'idle';
  barCount?: number;
}

/**
 * Lightweight session-state indicator. It deliberately does not claim to
 * display microphone amplitude or decoded audio levels.
 */
export const WaveformVisualizer: React.FC<WaveformVisualizerProps> = ({
  isActive,
  mode,
  barCount = 28,
}) => {
  if (!isActive || mode === 'idle') {
    return (
      <div className="flex items-center justify-center gap-1.5 h-12 px-4 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs font-mono text-slate-500" aria-label="Voice session standby">
        <span className="w-2 h-2 rounded-full bg-emerald-400/80" />
        <span>Voice Session Standby</span>
      </div>
    );
  }

  return (
    <div
      className={`talkmate-wave-indicator talkmate-wave-${mode} flex items-center justify-center gap-[3px] h-14 px-4 py-2 rounded-2xl bg-slate-950/80 border border-slate-800 shadow-xl overflow-hidden relative`}
      role="img"
      aria-label={`Voice session activity indicator: ${mode}. This is not an audio-level meter.`}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-cyan-500/15 to-purple-500/10 pointer-events-none" />
      {Array.from({ length: Math.max(8, Math.min(barCount, 48)) }, (_, idx) => (
        <span
          key={idx}
          className="talkmate-wave-bar relative z-10 w-1 h-9 rounded-full"
          style={{
            animationDelay: `${(idx % 9) * -0.11}s`,
            animationDuration: `${0.72 + (idx % 5) * 0.13}s`,
          }}
        />
      ))}
    </div>
  );
};
