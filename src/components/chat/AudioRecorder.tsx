import { useState, useRef, useEffect } from 'react';
import { Mic, X, Check, Square } from 'lucide-react';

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

  useEffect(() => {
    let stream: MediaStream;

    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        mediaRecorder.current = recorder;
        chunks.current = [];

        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunks.current.push(e.data);
        };

        recorder.onstop = () => {
          stream.getTracks().forEach((t) => t.stop());
        };

        recorder.start();
        timerRef.current = setInterval(() => setElapsed((p) => p + 1), 1000);
      } catch {
        onCancel();
      }
    })();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (mediaRecorder.current && mediaRecorder.current.state !== 'inactive') {
        mediaRecorder.current.stop();
      }
    };
  }, []);

  const handleConfirm = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (mediaRecorder.current && mediaRecorder.current.state !== 'inactive') {
      mediaRecorder.current.onstop = () => {
        mediaRecorder.current!.stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks.current, { type: 'audio/webm' });
        onRecorded(blob);
      };
      mediaRecorder.current.stop();
    }
  };

  const handleCancel = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (mediaRecorder.current && mediaRecorder.current.state !== 'inactive') {
      mediaRecorder.current.stop();
    }
    onCancel();
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  // Generate fake waveform bars
  const bars = Array.from({ length: 24 }, (_, i) => {
    const h = isRecording ? 8 + Math.random() * 20 : 6;
    return h;
  });

  return (
    <div className="bg-white px-4 py-3 flex items-center gap-3" style={{ borderTop: '1px solid #e2e8f0' }}>
      {/* Cancel */}
      <button
        onClick={handleCancel}
        className="h-9 w-9 rounded-full flex items-center justify-center flex-shrink-0 transition-colors"
        style={{ background: '#fef2f2', color: '#ef4444' }}
      >
        <X className="h-[18px] w-[18px]" />
      </button>

      {/* Waveform + timer */}
      <div className="flex-1 flex items-center gap-3 px-3 py-2 rounded-xl" style={{ background: '#f7f9fc', border: '1.5px solid #e2e8f0' }}>
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full animate-pulse" style={{ background: '#ef4444' }} />
          <span className="text-[14px] font-mono font-semibold tabular-nums" style={{ color: '#1e2a3a' }}>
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
                  ? `rgba(26,43,94,${0.3 + (h / 28) * 0.5})`
                  : 'rgba(26,43,94,0.15)',
              }}
            />
          ))}
        </div>
      </div>

      {/* Confirm */}
      <button
        onClick={handleConfirm}
        className="h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
        style={{
          background: 'linear-gradient(135deg, #1a2b5e, #2e5096)',
          color: '#ffffff',
          boxShadow: '0 4px 12px rgba(26,43,94,0.35)',
        }}
      >
        <Check className="h-[18px] w-[18px]" />
      </button>
    </div>
  );
}
