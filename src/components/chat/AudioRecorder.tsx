import { useState, useRef, useEffect, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';
import { Check, X } from 'lucide-react';

interface AudioRecorderProps {
  onRecorded: (blob: Blob) => void;
  onCancel: () => void;
}

const BAR_COUNT = 40;
const MIN_BAR_H = 3;
const MAX_BAR_H = 32;

export function AudioRecorder({ onRecorded, onCancel }: AudioRecorderProps) {
  const [elapsed, setElapsed] = useState(0);
  const [isRecording, setIsRecording] = useState(true);
  const [bars, setBars] = useState<number[]>(() => Array(BAR_COUNT).fill(MIN_BAR_H));
  const [exiting, setExiting] = useState(false);

  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval>>();
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);

  // Visualizer loop
  const updateBars = useCallback(function updateBars() {
    const analyser = analyserRef.current;
    if (!analyser) return;

    const dataArray = new Uint8Array(analyser.frequencyBinCount);
    analyser.getByteFrequencyData(dataArray);

    // Sample BAR_COUNT values spread across the frequency range
    const step = Math.floor(dataArray.length / BAR_COUNT);
    const newBars: number[] = [];
    for (let i = 0; i < BAR_COUNT; i++) {
      const val = dataArray[i * step] / 255; // 0-1
      newBars.push(MIN_BAR_H + val * (MAX_BAR_H - MIN_BAR_H));
    }
    setBars(newBars);
    rafRef.current = requestAnimationFrame(updateBars);
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }
        streamRef.current = stream;

        // Web Audio API setup
        const audioCtx = new AudioContext();
        audioCtxRef.current = audioCtx;
        const source = audioCtx.createMediaStreamSource(stream);
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.7;
        source.connect(analyser);
        analyserRef.current = analyser;

        // Start visualizer
        rafRef.current = requestAnimationFrame(updateBars);

        // MediaRecorder
        const recorder = new MediaRecorder(stream);
        mediaRecorder.current = recorder;
        chunks.current = [];

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunks.current.push(e.data);
        };

        recorder.start(1000);
        timerRef.current = setInterval(() => setElapsed((p) => p + 1), 1000);
      } catch (err) {
        console.error('getUserMedia error:', err);
        toast({
          title: 'Microfone indisponível',
          description: 'Permita o acesso ao microfone nas configurações do navegador.',
          variant: 'destructive',
        });
        onCancel();
      }
    })();

    return () => {
      cancelled = true;
      if (timerRef.current) clearInterval(timerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (mediaRecorder.current && mediaRecorder.current.state !== 'inactive') {
        mediaRecorder.current.stop();
      }
      streamRef.current?.getTracks().forEach(t => t.stop());
      audioCtxRef.current?.close();
    };
  }, [onCancel, updateBars]);

  const buildBlob = () => new Blob(chunks.current, { type: 'audio/webm' });

  const cleanup = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach(t => t.stop());
    audioCtxRef.current?.close();
  };

  const exitThen = (cb: () => void) => {
    setExiting(true);
    setIsRecording(false);
    setBars(Array(BAR_COUNT).fill(MIN_BAR_H));
    setTimeout(cb, 200);
  };

  const handleConfirm = () => {
    const finish = () => {
      const recorder = mediaRecorder.current;
      if (!recorder || recorder.state === 'inactive') {
        cleanup();
        if (chunks.current.length > 0) onRecorded(buildBlob());
        else onCancel();
        return;
      }
      recorder.onstop = () => {
        cleanup();
        if (chunks.current.length > 0) onRecorded(buildBlob());
        else onCancel();
      };
      recorder.stop();
    };
    exitThen(finish);
  };

  const handleCancel = () => {
    exitThen(() => {
      if (mediaRecorder.current && mediaRecorder.current.state !== 'inactive') {
        mediaRecorder.current.stop();
      }
      cleanup();
      onCancel();
    });
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  return (
    <div
      className={`bg-card px-4 py-3 flex items-center gap-3 ${exiting ? 'animate-fade-out-down' : 'animate-fade-in'}`}
      style={{
        borderTop: '1px solid transparent',
        borderImage: 'linear-gradient(90deg, hsl(var(--border)) 0%, hsl(var(--navy) / 0.15) 50%, hsl(var(--border)) 100%) 1',
      }}
    >
      {/* Cancel */}
      <button
        onClick={handleCancel}
        className="h-9 w-9 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-150 hover:scale-105 active:scale-95 bg-destructive/10 text-destructive"
      >
        <X className="h-[18px] w-[18px]" />
      </button>

      {/* Waveform container */}
      <div className="flex-1 flex items-center gap-3 px-3 py-2 rounded-[6px] bg-muted/40 border-[1.5px] border-border/70 backdrop-blur-sm">
        {/* Recording indicator + timer */}
        <div className="flex items-center gap-1.5">
          <div
            className="h-2.5 w-2.5 rounded-full flex-shrink-0"
            style={{
              background: isRecording ? 'hsl(var(--destructive))' : 'hsl(var(--muted-foreground) / 0.3)',
              boxShadow: isRecording ? '0 0 8px hsl(var(--destructive) / 0.5)' : 'none',
              animation: isRecording ? 'pulse 1.5s ease-in-out infinite' : 'none',
            }}
          />
          <span className="text-[14px] font-mono font-semibold tabular-nums text-foreground">
            {formatTime(elapsed)}
          </span>
        </div>

        {/* Bars */}
        <div className="flex-1 flex items-end justify-center gap-[2px] h-[34px]">
          {bars.map((h, i) => {
            const intensity = (h - MIN_BAR_H) / (MAX_BAR_H - MIN_BAR_H);
            return (
              <div
                key={i}
                className="rounded-full flex-shrink-0"
                style={{
                  width: '2.5px',
                  height: `${h}px`,
                  transition: 'height 80ms ease-out',
                  background: isRecording
                    ? `linear-gradient(to top, hsl(var(--navy) / ${0.35 + intensity * 0.55}), hsl(var(--navy-light) / ${0.3 + intensity * 0.6}))`
                    : 'hsl(var(--navy) / 0.12)',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Confirm */}
      <button
        onClick={handleConfirm}
        className="h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-150 hover:scale-105 active:scale-95 text-primary-foreground"
        style={{
          background: 'linear-gradient(135deg, hsl(var(--navy)), hsl(var(--navy-light)))',
          boxShadow: '0 4px 12px hsl(var(--navy) / 0.35)',
        }}
      >
        <Check className="h-[18px] w-[18px]" />
      </button>
    </div>
  );
}
