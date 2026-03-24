import { useState, useRef, useEffect } from 'react';
import { Mic, X, Check } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface AudioRecorderProps {
  onRecorded: (blob: Blob) => void;
  onCancel: () => void;
}

export function AudioRecorder({ onRecorded, onCancel }: AudioRecorderProps) {
  const [elapsed, setElapsed] = useState(0);
  const [isRecording, setIsRecording] = useState(true);
  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval>>();
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }
        streamRef.current = stream;
        const recorder = new MediaRecorder(stream);
        mediaRecorder.current = recorder;
        chunks.current = [];

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunks.current.push(e.data);
        };

        recorder.start(1000); // collect chunks every second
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
      if (mediaRecorder.current && mediaRecorder.current.state !== 'inactive') {
        mediaRecorder.current.stop();
      }
      streamRef.current?.getTracks().forEach(t => t.stop());
    };
  }, []);

  const buildBlob = () => new Blob(chunks.current, { type: 'audio/webm' });

  const handleConfirm = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRecording(false);

    const recorder = mediaRecorder.current;
    if (!recorder || recorder.state === 'inactive') {
      // Already stopped — build from existing chunks
      if (chunks.current.length > 0) {
        onRecorded(buildBlob());
      } else {
        onCancel();
      }
      streamRef.current?.getTracks().forEach(t => t.stop());
      return;
    }

    recorder.onstop = () => {
      streamRef.current?.getTracks().forEach(t => t.stop());
      if (chunks.current.length > 0) {
        onRecorded(buildBlob());
      } else {
        onCancel();
      }
    };
    recorder.stop();
  };

  const handleCancel = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (mediaRecorder.current && mediaRecorder.current.state !== 'inactive') {
      mediaRecorder.current.stop();
    }
    streamRef.current?.getTracks().forEach(t => t.stop());
    onCancel();
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const bars = Array.from({ length: 24 }, () => (isRecording ? 8 + Math.random() * 20 : 6));

  return (
    <div className="bg-card px-4 py-3 flex items-center gap-3" style={{ borderTop: '1px solid hsl(var(--border))' }}>
      <button
        onClick={handleCancel}
        className="h-9 w-9 rounded-full flex items-center justify-center flex-shrink-0 transition-colors bg-destructive/10 text-destructive"
      >
        <X className="h-[18px] w-[18px]" />
      </button>

      <div className="flex-1 flex items-center gap-3 px-3 py-2 rounded-xl bg-muted/40 border-[1.5px] border-border/70">
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full animate-pulse bg-destructive" />
          <span className="text-[14px] font-mono font-semibold tabular-nums text-foreground">
            {formatTime(elapsed)}
          </span>
        </div>

        <div className="flex-1 flex items-end justify-center gap-[2px] h-[28px]">
          {bars.map((h, i) => (
            <div
              key={i}
              className="w-[3px] rounded-full transition-all duration-150"
              style={{
                height: `${h}px`,
                background: isRecording
                  ? `hsl(var(--navy) / ${0.3 + (h / 28) * 0.5})`
                  : 'hsl(var(--navy) / 0.15)',
              }}
            />
          ))}
        </div>
      </div>

      <button
        onClick={handleConfirm}
        className="h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all text-primary-foreground"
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
