import React, { useState, useEffect, useRef } from 'react';
import { Bot, Mic, MicOff, X, Activity, RefreshCw } from 'lucide-react';

interface GlobalAIVoiceWidgetProps {
  isActive: boolean;
  onToggle: () => void;
}

const normalizeSpeechText = (value: string) => value
  .normalize('NFKC')
  .toLowerCase()
  .replace(/[^\p{L}\p{N}\p{M}\s]/gu, ' ')
  .replace(/\s+/g, ' ')
  .trim();

export const GlobalAIVoiceWidget: React.FC<GlobalAIVoiceWidgetProps> = ({ isActive, onToggle }) => {
  const [status, setStatus] = useState<'idle' | 'listening' | 'thinking' | 'speaking'>('idle');
  const [transcript, setTranscript] = useState('');
  const [lastAnswer, setLastAnswer] = useState('');
  const [voiceError, setVoiceError] = useState('');
  const [typedMessage, setTypedMessage] = useState('');
  const statusRef = useRef(status);
  const isActiveRef = useRef(isActive);
  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestAbortRef = useRef<AbortController | null>(null);
  const wantsListeningRef = useRef(false);
  const recognitionRetryRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recognitionRetryCountRef = useRef(0);
  // Keep a short, in-memory conversation for natural follow-up questions.
  // It is intentionally not persisted to localStorage or sent to analytics.
  const conversationMessagesRef = useRef<Array<{ role: 'user' | 'assistant'; content: string }>>([]);
  // Keep recognition alive during playback so the user can naturally barge in.
  const pendingFinalTranscriptRef = useRef('');
  const pendingInterimTranscriptRef = useRef('');
  const lastProcessedFinalIndexRef = useRef(-1);
  const currentSpeechChunkRef = useRef('');
  const recentAssistantSpeechRef = useRef<string[]>([]);
  const recognitionRunningRef = useRef(false);
  const recognitionStartPendingRef = useRef(false);
  const speechSessionRef = useRef(0);
  const queuedUtterancesRef = useRef(0);

  useEffect(() => { statusRef.current = status; }, [status]);
  useEffect(() => { isActiveRef.current = isActive; }, [isActive]);

  // Initialize Speech Recognition once; changing UI status must not destroy the recognizer.
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = navigator.language || 'en-US';

        recognition.onstart = () => {
          recognitionRunningRef.current = true;
          recognitionStartPendingRef.current = false;
          lastProcessedFinalIndexRef.current = -1;
          if (!wantsListeningRef.current || !isActiveRef.current) {
            try { recognition.stop(); } catch {}
          }
        };

        recognition.onresult = (event: any) => {
          recognitionRetryCountRef.current = 0;
          let interim = '';
          let heardUserSpeech = false;
          let sentenceBoundaryDetected = false;

          // Consume only changed results. Final segments are remembered by index so
          // continuous recognition does not append the same words repeatedly.
          for (let i = event.resultIndex ?? 0; i < event.results.length; ++i) {
            const result = event.results[i];
            const segment = String(result?.[0]?.transcript || '').trim();
            if (!segment) continue;

            const normalizedSegment = normalizeSpeechText(segment);
            const normalizedSpokenText = normalizeSpeechText([currentSpeechChunkRef.current, ...recentAssistantSpeechRef.current].join(' '));
            const spokenWords = normalizedSpokenText.split(' ').filter((word) => word.length > 2);
            const segmentWords = normalizedSegment.split(' ').filter((word) => word.length > 2);
            const overlap = segmentWords.length
              ? segmentWords.filter((word) => spokenWords.includes(word)).length / segmentWords.length
              : 0;
            const exactAssistantEcho = normalizedSegment.length >= 5 && normalizedSpokenText.includes(normalizedSegment);
            const likelyAssistantEcho = statusRef.current === 'speaking'
              && (exactAssistantEcho || (segmentWords.length >= 3 && overlap >= 0.8));

            if (result.isFinal) {
              if (i <= lastProcessedFinalIndexRef.current) continue;
              lastProcessedFinalIndexRef.current = i;
              if (!likelyAssistantEcho) {
                pendingFinalTranscriptRef.current = `${pendingFinalTranscriptRef.current} ${segment}`.trim();
                if (/[.!?]["')\]]?$/.test(segment) && pendingFinalTranscriptRef.current.length >= 12) {
                  sentenceBoundaryDetected = true;
                }
                heardUserSpeech = true;
              }
            } else if (!likelyAssistantEcho) {
              interim = `${interim} ${segment}`.trim();
              heardUserSpeech = true;
            }
          }

          pendingInterimTranscriptRef.current = interim;
          const currentText = `${pendingFinalTranscriptRef.current} ${pendingInterimTranscriptRef.current}`.trim();
          if (!currentText) return;

          // A user's new speech can interrupt playback or cancel a stale answer,
          // while the recognizer itself remains active.
          if (heardUserSpeech && (
            statusRef.current === 'speaking'
            || (statusRef.current === 'listening' && requestAbortRef.current !== null)
          )) {
            requestAbortRef.current?.abort();
            requestAbortRef.current = null;
            speechSessionRef.current += 1;
            queuedUtterancesRef.current = 0;
            window.speechSynthesis?.cancel();
            currentSpeechChunkRef.current = '';
            setStatus('listening');
          } else if (heardUserSpeech && statusRef.current === 'thinking') {
            requestAbortRef.current?.abort();
            requestAbortRef.current = null;
            setStatus('listening');
          }

          setTranscript(currentText);
          if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
          silenceTimerRef.current = setTimeout(() => {
            // A finalized sentence can be answered at a natural pause before the
            // speaker finishes a longer turn. New speech still interrupts the
            // answer and is captured by the continuously running recognizer.
            const queryToSend = sentenceBoundaryDetected
              ? pendingFinalTranscriptRef.current.trim()
              : `${pendingFinalTranscriptRef.current} ${pendingInterimTranscriptRef.current}`.trim();
            if (!queryToSend || !isActiveRef.current || statusRef.current === 'thinking') return;
            pendingFinalTranscriptRef.current = '';
            pendingInterimTranscriptRef.current = '';
            setTranscript(queryToSend);
            handleQueryAndSpeak(queryToSend);
          }, sentenceBoundaryDetected ? 350 : 600);
        };

        recognition.onerror = (err: any) => {
          recognitionStartPendingRef.current = false;
          console.warn('Voice recognition error:', err);
          const messages: Record<string, string> = {
            'not-allowed': 'Microphone permission was denied. Allow microphone access in your browser settings, then try again.',
            'service-not-allowed': 'Speech recognition is unavailable in this browser right now.',
            'audio-capture': 'No usable microphone was found. Check your device and try again.',
            'no-speech': 'No speech detected yet. The assistant is still listening.',
          };
          const errorCode = err?.error || 'unknown';
          if (errorCode === 'not-allowed' || errorCode === 'service-not-allowed' || errorCode === 'audio-capture') {
            wantsListeningRef.current = false;
            if (recognitionRetryRef.current) clearTimeout(recognitionRetryRef.current);
            recognitionRetryRef.current = null;
            setStatus(queuedUtterancesRef.current > 0 ? 'speaking' : 'idle');
          }
          setVoiceError(messages[errorCode] || 'Voice input stopped unexpectedly. You can try starting it again.');
        };

        recognition.onend = () => {
          recognitionRunningRef.current = false;
          recognitionStartPendingRef.current = false;
          if (!wantsListeningRef.current || !isActiveRef.current) return;
          // Browsers may end a continuous recognition session after silence or a
          // transient service interruption. Retry a few times instead of silently
          // leaving the assistant stuck in an idle state.
          if (recognitionRetryCountRef.current >= 8) {
            wantsListeningRef.current = false;
            setStatus('idle');
            setVoiceError('Voice input paused by the browser. Tap the microphone to resume.');
            return;
          }
          if (recognitionRetryRef.current) clearTimeout(recognitionRetryRef.current);
          recognitionRetryCountRef.current += 1;
          recognitionRetryRef.current = setTimeout(() => {
            if (!wantsListeningRef.current || !isActiveRef.current) return;
            try {
              if (recognitionRunningRef.current || recognitionStartPendingRef.current) return;
              recognitionStartPendingRef.current = true;
              recognition.start();
              setVoiceError('');
              setStatus('listening');
            } catch (error) {
              recognitionStartPendingRef.current = false;
              wantsListeningRef.current = false;
              setStatus('idle');
              setVoiceError('Could not restart the microphone. Tap the microphone and try again.');
            }
          }, Math.min(500 * (2 ** (recognitionRetryCountRef.current - 1)), 5_000));
        };

        recognitionRef.current = recognition;
      }
    }

    return () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
      if (recognitionRetryRef.current) clearTimeout(recognitionRetryRef.current);
      wantsListeningRef.current = false;
      recognitionStartPendingRef.current = false;
      speechSessionRef.current += 1;
      queuedUtterancesRef.current = 0;
      requestAbortRef.current?.abort();
      requestAbortRef.current = null;
      if (recognitionRef.current) {
        const recognition = recognitionRef.current;
        recognition.onresult = null;
        recognition.onerror = null;
        recognition.onend = null;
        try { recognition.stop(); } catch (e) {}
        recognitionRef.current = null;
      }
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Handle widget activation state
  useEffect(() => {
    if (isActive) {
      // Speak initial greeting
      const greeting = "Hi there! I am Samarth's AI voice assistant. Ask me anything out loud!";
      setLastAnswer(greeting);
      startListening();
      speakText(greeting);
    } else {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
      if (recognitionRetryRef.current) clearTimeout(recognitionRetryRef.current);
      wantsListeningRef.current = false;
      speechSessionRef.current += 1;
      queuedUtterancesRef.current = 0;
      requestAbortRef.current?.abort();
      requestAbortRef.current = null;
      stopListening();
      window.speechSynthesis?.cancel();
      setStatus('idle');
      setTranscript('');
      setLastAnswer('');
      setVoiceError('');
      conversationMessagesRef.current = [];
    }
  }, [isActive]);

  const startListening = () => {
    if (!isActiveRef.current || !recognitionRef.current) {
      if (!recognitionRef.current) setVoiceError('Speech recognition is not supported in this browser. You can still use the TalkMate chat page.');
      return;
    }
    // A deliberate listen action interrupts speech or an in-flight answer.
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    pendingFinalTranscriptRef.current = '';
    pendingInterimTranscriptRef.current = '';
    requestAbortRef.current?.abort();
    requestAbortRef.current = null;
    speechSessionRef.current += 1;
    queuedUtterancesRef.current = 0;
    window.speechSynthesis?.cancel();
    currentSpeechChunkRef.current = '';
    recentAssistantSpeechRef.current = [];
    wantsListeningRef.current = true;
    setVoiceError('');
    recognitionRetryCountRef.current = 0;
    if (recognitionRetryRef.current) clearTimeout(recognitionRetryRef.current);
    try {
      setTranscript('');
      if (!recognitionRunningRef.current && !recognitionStartPendingRef.current) {
        recognitionStartPendingRef.current = true;
        recognitionRef.current.start();
      }
      setStatus('listening');
    } catch (error) {
      recognitionStartPendingRef.current = false;
      console.warn('Could not start voice recognition:', error);
      wantsListeningRef.current = false;
      setStatus('idle');
      setVoiceError('The microphone could not start. Check browser permission and try again.');
    }
  };

  const stopListening = () => {
    wantsListeningRef.current = false;
    // Keep a pending start marked until onstart/onend arrives. A quick restart
    // can then reuse the pending recognizer instead of calling start() twice.
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    pendingFinalTranscriptRef.current = '';
    pendingInterimTranscriptRef.current = '';
    if (recognitionRetryRef.current) clearTimeout(recognitionRetryRef.current);
    recognitionRetryRef.current = null;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
  };

  const submitTypedMessage = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = typedMessage.trim();
    if (!query || !isActiveRef.current) return;
    setTypedMessage('');
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    stopListening();
    speechSessionRef.current += 1;
    queuedUtterancesRef.current = 0;
    window.speechSynthesis?.cancel();
    currentSpeechChunkRef.current = '';
    handleQueryAndSpeak(query);
  };

  const enqueueSpeechText = (text: string, sessionId: number, onComplete?: () => void) => {
    if (typeof window === 'undefined' || sessionId !== speechSessionRef.current) return;
    if (!window.speechSynthesis) {
      setVoiceError('Voice playback is not supported in this browser. You can read the response on screen.');
      return;
    }

    const cleanText = text
      .replace(/[*_#`~\[\]]/g, '')
      .replace(/https?:\/\/\S+/g, 'link')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.05;
    utterance.pitch = 1.0;
    queuedUtterancesRef.current += 1;

    utterance.onstart = () => {
      if (sessionId === speechSessionRef.current) {
        currentSpeechChunkRef.current = cleanText;
        recentAssistantSpeechRef.current = [...recentAssistantSpeechRef.current, cleanText].slice(-4);
        setStatus('speaking');
      }
    };
    utterance.onend = () => {
      if (sessionId !== speechSessionRef.current) return;
      queuedUtterancesRef.current = Math.max(0, queuedUtterancesRef.current - 1);
      if (currentSpeechChunkRef.current === cleanText) currentSpeechChunkRef.current = '';
      if (queuedUtterancesRef.current === 0) {
        setStatus(wantsListeningRef.current && isActiveRef.current ? 'listening' : 'idle');
        if (onComplete) onComplete();
      }
    };
    utterance.onerror = (event) => {
      if (sessionId !== speechSessionRef.current) return;
      queuedUtterancesRef.current = Math.max(0, queuedUtterancesRef.current - 1);
      if (currentSpeechChunkRef.current === cleanText) currentSpeechChunkRef.current = '';
      setVoiceError(event.error === 'not-allowed'
        ? 'Browser blocked voice playback. Check your sound and autoplay permissions.'
        : 'I could not play part of the spoken response. The text answer is still available above.');
      if (queuedUtterancesRef.current === 0) {
        setStatus(wantsListeningRef.current && isActiveRef.current ? 'listening' : 'idle');
        if (onComplete && isActiveRef.current) onComplete();
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  const speakText = (text: string, onComplete?: () => void) => {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      setVoiceError('Voice playback is not supported in this browser. You can read the response on screen.');
      if (onComplete) onComplete();
      else setStatus(wantsListeningRef.current && isActiveRef.current ? 'listening' : 'idle');
      return;
    }

    speechSessionRef.current += 1;
    const sessionId = speechSessionRef.current;
    queuedUtterancesRef.current = 0;
    window.speechSynthesis.cancel();
    currentSpeechChunkRef.current = '';
    recentAssistantSpeechRef.current = [];
    enqueueSpeechText(text, sessionId, onComplete);
  };

  const handleQueryAndSpeak = async (queryText: string) => {
    speechSessionRef.current += 1;
    const speechSessionId = speechSessionRef.current;
    queuedUtterancesRef.current = 0;
    window.speechSynthesis?.cancel();
    currentSpeechChunkRef.current = '';
    requestAbortRef.current?.abort();
    const controller = new AbortController();
    requestAbortRef.current = controller;
    setStatus('thinking');
    setTranscript(queryText);
    const userMessage = { role: 'user' as const, content: queryText.slice(0, 4_000) };
    // Keep at most six recent exchanges (12 messages), below the API limit.
    const requestMessages = [...conversationMessagesRef.current, userMessage].slice(-12);
    // Retain the user's turn even if they interrupt the assistant before its
    // response finishes, so the next request keeps the conversation context.
    conversationMessagesRef.current = requestMessages;

    try {
      const response = await fetch('/api/chat', {
        signal: controller.signal,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: requestMessages,
          personaId: 'friendly-companion',
        }),
      });

      if (!response.ok) throw new Error('Failed to fetch AI response');

      const reader = response.body?.getReader();
      if (!reader) throw new Error('The voice response stream was unavailable.');
      const decoder = new TextDecoder();
      let fullContent = '';
      let buffer = '';
      let receivedDone = false;
      let speechBuffer = '';

      const enqueueCompleteSentences = (flush = false) => {
        const matches = speechBuffer.match(/[\s\S]*?[.!?]+(?=\s|$)/g) ?? [];
        let consumed = 0;
        for (const sentence of matches) {
          consumed += sentence.length;
          enqueueSpeechText(sentence, speechSessionId);
        }
        if (consumed > 0) speechBuffer = speechBuffer.slice(consumed);
        if (flush && speechBuffer.trim()) {
          enqueueSpeechText(speechBuffer, speechSessionId);
          speechBuffer = '';
        }
      };

      const processFrame = (frame: string) => {
        const dataLines = frame.split(/\r?\n/).filter((line) => line.startsWith('data:'));
        if (!dataLines.length) return;
        const payload = JSON.parse(dataLines.map((line) => line.slice(5).trimStart()).join('\n'));
        if (payload.error) throw new Error(payload.error);
        if (payload.done === true) receivedDone = true;
        if (payload.text) {
          fullContent += payload.text;
          speechBuffer += payload.text;
          setLastAnswer(fullContent);
          enqueueCompleteSentences();
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value ?? new Uint8Array(), { stream: !done });
        const frames = buffer.split(/\r?\n\r?\n/);
        buffer = frames.pop() ?? '';
        for (const frame of frames) processFrame(frame);
        if (done) break;
      }
      if (buffer.trim()) processFrame(buffer);
      if (!receivedDone) throw new Error('The voice response stream ended before completion. Please try again.');
      if (!isActiveRef.current || controller.signal.aborted || requestAbortRef.current !== controller || speechSessionRef.current !== speechSessionId) return;
      enqueueCompleteSentences(true);
      if (fullContent) {
        conversationMessagesRef.current = [...requestMessages, { role: 'assistant' as const, content: fullContent }].slice(-12);
        if (queuedUtterancesRef.current === 0) setStatus(wantsListeningRef.current ? 'listening' : 'idle');
      } else {
        setStatus('idle');
      }
    } catch (err) {
      if (controller.signal.aborted || !isActiveRef.current || requestAbortRef.current !== controller) return;
      console.error(err);
      const errMessage = "Sorry, I couldn't connect right now. Please try asking again!";
      setLastAnswer(errMessage);
      speakText(errMessage);
    } finally {
      if (requestAbortRef.current === controller) requestAbortRef.current = null;
    }
  };

  if (!isActive) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-50 w-auto sm:w-[calc(100%-3rem)] max-w-sm animate-in slide-in-from-bottom duration-300 pointer-events-auto">
      <div className="bg-slate-900/95 backdrop-blur-md border border-cyan-500/40 rounded-2xl shadow-2xl p-4 text-slate-100 space-y-3 ring-1 ring-cyan-500/20">
        
        {/* Header Bar */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-500 to-cyan-400 p-0.5 flex items-center justify-center">
                <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                  <Bot className="w-4 h-4 text-cyan-300" />
                </div>
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            </div>

            <div>
              <div className="font-bold text-xs text-slate-100 flex items-center gap-1.5">
                Global Voice AI
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-indigo-500/20 text-cyan-300">
                  Speech Mode
                </span>
              </div>
              <div role="status" aria-live="polite" className="text-[10px] font-mono text-cyan-400 capitalize flex items-center gap-1">
                <Activity className="w-3 h-3 animate-pulse" />
                {status === 'listening' && 'Listening out loud...'}
                {status === 'thinking' && (wantsListeningRef.current ? 'Thinking — still listening...' : 'Processing answer...')}
                {status === 'speaking' && (wantsListeningRef.current ? 'Speaking — still listening...' : 'Speaking out loud...')}
                {status === 'idle' && 'Voice Agent Active'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                if (wantsListeningRef.current) {
                  stopListening();
                  setStatus('idle');
                } else {
                  startListening();
                }
              }}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              title={wantsListeningRef.current ? 'Stop listening' : status === 'thinking' || status === 'speaking' ? 'Interrupt and listen' : 'Start listening'}
              aria-label={wantsListeningRef.current ? 'Stop listening' : 'Start listening and interrupt playback'}
              aria-pressed={wantsListeningRef.current}
            >
              {wantsListeningRef.current ? <Mic className="w-3.5 h-3.5 text-cyan-400 animate-pulse" /> : <MicOff className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={onToggle}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              title="Close Voice Assistant"
              aria-label="Close voice assistant"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Dynamic Voice Status Box */}
        <div className="bg-slate-950/90 rounded-xl p-3 border border-slate-800 space-y-2 text-xs">
          {status === 'listening' && (
            <div className="flex items-center gap-2 text-cyan-300 animate-pulse font-mono">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span>{transcript ? `"${transcript}"` : 'Listening... Speak your question!'}</span>
            </div>
          )}

          {status === 'speaking' && wantsListeningRef.current && (
            <div className="flex items-center gap-2 text-cyan-300 font-mono">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span>I'm speaking, but you can interrupt me anytime.</span>
            </div>
          )}

          {status === 'thinking' && (
            <div className="flex items-center gap-2 text-indigo-300 font-mono">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
              <span>Consulting the AI assistant...</span>
            </div>
          )}

          {voiceError && (
            <p role="alert" className="text-rose-300 text-xs leading-relaxed">{voiceError}</p>
          )}
          {lastAnswer && (
            <div className="text-slate-300 text-xs leading-relaxed max-h-24 overflow-y-auto pr-1">
              <p className="font-semibold text-cyan-300 text-[11px] mb-0.5">Spoken Response:</p>
              <p>{lastAnswer}</p>
            </div>
          )}
        </div>

        <form onSubmit={submitTypedMessage} className="flex gap-2" aria-label="Send a text message to the voice assistant">
          <input
            value={typedMessage}
            onChange={(event) => setTypedMessage(event.target.value)}
            maxLength={4000}
            placeholder="Or type a message..."
            aria-label="Message the voice assistant"
            className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
          <button type="submit" disabled={!typedMessage.trim()} className="rounded-lg bg-cyan-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-cyan-500 disabled:cursor-not-allowed disabled:opacity-40">Send</button>
        </form>

        {/* Footer tip */}
        <p className="text-[10px] text-slate-400 text-center font-mono">
          Speak out loud — answers directly with voice speech!
        </p>

      </div>
    </div>
  );
};
