import { Check, CheckCheck, FileText, Download, Smile, Reply, Pin, MoreHorizontal, Play, Pause } from 'lucide-react';
import { ChatMessage, formatMessageTime } from '@/hooks/useChatData';
import { UserAvatar } from '@/components/UserAvatar';
import { useState, useRef } from 'react';
import { EmojiPicker } from './EmojiPicker';

export interface MessageReaction {
  emoji: string;
  count: number;
  reacted: boolean;
}

interface MessageBubbleProps {
  message: ChatMessage;
  showSender: boolean;
  isConsecutive: boolean;
  currentUserId: string;
  replyMessage?: ChatMessage | null;
  reactions?: MessageReaction[];
  onReply?: (message: ChatMessage) => void;
  onPin?: (messageId: string) => void;
  onReact?: (messageId: string, emoji: string) => void;
}

function getFileIcon(fileName: string | null) {
  if (!fileName) return { icon: FileText, color: '#3b82f6' };
  const ext = fileName.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'pdf': return { icon: FileText, color: '#dc2626' };
    case 'dwg': case 'dxf': return { icon: FileText, color: '#3b82f6' };
    case 'xlsx': case 'xls': return { icon: FileText, color: '#16a34a' };
    case 'zip': case 'rar': return { icon: FileText, color: '#f59e0b' };
    default: return { icon: FileText, color: '#8b5cf6' };
  }
}

// Stable waveform seed from src string
function generateWaveform(seed: string, count: number): number[] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
  }
  return Array.from({ length: count }, (_, i) => {
    const x = Math.sin(hash * (i + 1) * 0.0137) * 10000;
    const normalized = (x - Math.floor(x)); // 0-1
    return 4 + normalized * 18; // 4px min, 22px max
  });
}

function AudioPlayer({ src, isMine }: { src: string; isMine: boolean }) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const audioRef = useRef<HTMLAudioElement>(null);
  const waveRef = useRef<HTMLDivElement>(null);

  const BAR_COUNT = 48;
  const bars = useRef(generateWaveform(src, BAR_COUNT)).current;

  const toggle = () => {
    if (!audioRef.current) return;
    if (playing) audioRef.current.pause();
    else audioRef.current.play();
    setPlaying(!playing);
  };

  const cycleSpeed = () => {
    const speeds = [1, 1.5, 2];
    const next = speeds[(speeds.indexOf(playbackRate) + 1) % speeds.length];
    setPlaybackRate(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!audioRef.current || !waveRef.current) return;
    const rect = waveRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audioRef.current.currentTime = ratio * audioRef.current.duration;
    setProgress(ratio);
  };

  const formatDur = (s: number) => {
    if (!s || !isFinite(s) || isNaN(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const currentTime = audioRef.current?.currentTime || 0;
  const filledColor = '#3b82f6';
  const unfilledColor = isMine ? 'rgba(255,255,255,0.2)' : '#d1d5db';
  const btnBg = isMine ? 'rgba(255,255,255,0.15)' : '#1a1a1a';
  const btnIcon = '#ffffff';
  const timerColor = playing ? filledColor : (isMine ? 'rgba(255,255,255,0.55)' : '#94a3b8');
  const speedBg = isMine ? 'rgba(255,255,255,0.12)' : '#f1f5f9';
  const speedColor = isMine ? 'rgba(255,255,255,0.8)' : '#475569';

  return (
    <div className="flex items-center gap-3 py-1.5 min-w-[260px]">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={() => {
          setDuration(audioRef.current?.duration || 0);
          if (audioRef.current) audioRef.current.playbackRate = playbackRate;
        }}
        onTimeUpdate={() => {
          const a = audioRef.current;
          if (a && a.duration) setProgress(a.currentTime / a.duration);
        }}
        onEnded={() => { setPlaying(false); setProgress(0); }}
      />

      {/* Play / Pause */}
      <button
        onClick={toggle}
        className="h-11 w-11 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-200 active:scale-95"
        style={{ background: btnBg, color: btnIcon, boxShadow: isMine ? 'none' : '0 2px 8px rgba(0,0,0,0.15)' }}
      >
        {playing
          ? <Pause className="h-[18px] w-[18px]" fill="currentColor" />
          : <Play className="h-[18px] w-[18px] ml-0.5" fill="currentColor" />}
      </button>

      {/* Timer */}
      <span
        className="text-[14px] font-bold font-mono tabular-nums min-w-[36px] select-none"
        style={{ color: timerColor }}
      >
        {formatDur(playing ? currentTime : duration)}
      </span>

      {/* Waveform */}
      <div
        ref={waveRef}
        onClick={seek}
        className="flex-1 flex items-end gap-[1.5px] h-[28px] cursor-pointer relative"
      >
        {bars.map((h, i) => {
          const filled = i / BAR_COUNT <= progress;
          return (
            <div
              key={i}
              className="flex-1 rounded-full transition-colors duration-100"
              style={{
                height: `${h}px`,
                minWidth: '2px',
                maxWidth: '3.5px',
                background: filled ? filledColor : unfilledColor,
              }}
            />
          );
        })}
      </div>

      {/* Speed control */}
      <button
        onClick={cycleSpeed}
        className="flex-shrink-0 px-2 py-1 rounded-full text-[11px] font-bold transition-all active:scale-95 select-none"
        style={{ background: speedBg, color: speedColor }}
      >
        {playbackRate}x
      </button>
    </div>
  );
}

export function MessageBubble({ message, showSender, isConsecutive, currentUserId, replyMessage, reactions, onReply, onPin, onReact }: MessageBubbleProps) {
  const [lightbox, setLightbox] = useState(false);
  const [hovered, setHovered] = useState(false);
  const isMine = message.senderId === currentUserId;
  const time = formatMessageTime(message.createdAt);

  const isRead = message.readBy.length > 1;
  const isReadByAll = message.readBy.length >= 2;
  const isPinned = (message as any).isPinned;

  if (message.type === 'system') {
    return (
      <div className="flex justify-center my-3">
        <span className="text-[11px] italic px-4 py-1.5 rounded-full" style={{ color: '#a0aec0', background: 'rgba(0,0,0,0.04)' }}>
          {message.content}
        </span>
      </div>
    );
  }

  const fileInfo = getFileIcon(message.fileName);

  return (
    <>
      <div
        className={`flex ${isMine ? 'justify-end' : 'justify-start'} ${isConsecutive ? 'mt-[3px]' : 'mt-4'} group relative`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className={`flex gap-2 max-w-[65%] ${isMine ? 'flex-row-reverse' : ''}`}>
          {/* Avatar */}
          {showSender && !isMine && !isConsecutive ? (
            <UserAvatar
              avatarUrl={message.senderAvatar}
              name={message.senderName}
              className="h-8 w-8 rounded-full mt-0.5 flex-shrink-0"
              initialsClassName="text-[10px]"
            />
          ) : showSender && !isMine ? (
            <div className="w-8 flex-shrink-0" />
          ) : null}

          <div className="min-w-[80px] relative">
            {/* Sender name */}
            {showSender && !isMine && !isConsecutive && (
              <p className="text-[12px] font-bold mb-1 ml-1" style={{ color: '#1a2b5e' }}>
                {message.senderName}
              </p>
            )}

            {/* Pin indicator */}
            {isPinned && (
              <div className="flex items-center gap-1 mb-1 ml-1">
                <Pin className="h-3 w-3" style={{ color: '#f59e0b' }} />
                <span className="text-[10px] font-semibold" style={{ color: '#f59e0b' }}>Fixada</span>
              </div>
            )}

            {/* Bubble */}
            <div
              className="relative px-3 py-2"
              style={
                isMine
                  ? {
                      background: 'linear-gradient(145deg, #1a2b5e 0%, #243d7a 100%)',
                      borderRadius: '16px 2px 16px 16px',
                      boxShadow: '0 2px 8px rgba(26,43,94,0.28), 0 1px 2px rgba(26,43,94,0.15)',
                      color: '#ffffff',
                    }
                  : {
                      background: '#ffffff',
                      borderRadius: '2px 16px 16px 16px',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.04)',
                      color: '#1e2a3a',
                    }
              }
            >
              {/* Reply quote */}
              {replyMessage && (
                <div
                  className="mb-2 px-2.5 py-1.5 rounded-lg cursor-pointer"
                  style={{
                    background: isMine ? 'rgba(255,255,255,0.1)' : '#f0f2f5',
                    borderLeft: `3px solid ${isMine ? 'rgba(255,255,255,0.4)' : '#1a2b5e'}`,
                  }}
                >
                  <p className="text-[11px] font-bold truncate" style={{ color: isMine ? 'rgba(255,255,255,0.7)' : '#1a2b5e' }}>
                    {replyMessage.senderName}
                  </p>
                  <p className="text-[12px] truncate" style={{ color: isMine ? 'rgba(255,255,255,0.5)' : '#718096' }}>
                    {replyMessage.type !== 'text' ? (replyMessage.type === 'image' ? '📷 Imagem' : replyMessage.type === 'audio' ? '🎤 Áudio' : '📎 ' + (replyMessage.fileName || 'Arquivo')) : replyMessage.content}
                  </p>
                </div>
              )}

              {/* Image */}
              {message.type === 'image' && message.fileUrl && (
                <div className="mb-1.5 -mx-1 -mt-0.5">
                  <div className="relative rounded-[10px] overflow-hidden cursor-pointer group/img" onClick={() => setLightbox(true)}>
                    <img
                      src={message.fileUrl}
                      alt={message.fileName || 'Imagem'}
                      className="max-w-[280px] w-full transition-transform duration-200"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/20 transition-all flex items-center justify-center">
                      <SearchIcon className="h-6 w-6 text-white opacity-0 group-hover/img:opacity-100 transition-opacity" />
                    </div>
                  </div>
                </div>
              )}

              {/* Audio */}
              {message.type === 'audio' && message.fileUrl && (
                <AudioPlayer src={message.fileUrl} isMine={isMine} />
              )}

              {/* PDF / File */}
              {(message.type === 'pdf' || message.type === 'file') && (
                <div
                  className="flex items-center gap-3 p-2.5 rounded-[10px] mb-1.5"
                  style={{
                    background: isMine ? 'rgba(255,255,255,0.1)' : '#f7f9fc',
                  }}
                >
                  <div
                    className="h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: `${fileInfo.color}15` }}
                  >
                    <fileInfo.icon className="h-5 w-5" style={{ color: fileInfo.color }} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold truncate" style={{ color: isMine ? '#ffffff' : '#0a0f1e' }}>
                      {message.fileName}
                    </p>
                    <p className="text-[11px]" style={{ color: isMine ? 'rgba(255,255,255,0.5)' : '#718096' }}>
                      {message.fileSize}
                    </p>
                  </div>
                  {message.fileUrl && (
                    <a
                      href={message.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-md transition-colors"
                      style={{ color: isMine ? 'rgba(255,255,255,0.6)' : '#718096' }}
                    >
                      <Download className="h-4 w-4" />
                    </a>
                  )}
                </div>
              )}

              {/* Text content */}
              {message.content && message.type !== 'audio' && (
                <p className="text-[14px] whitespace-pre-wrap break-words" style={{ lineHeight: '1.55' }}>
                  {message.content}
                </p>
              )}

              {/* Footer */}
              <div className="flex items-center justify-end gap-1 mt-1">
                <span className="text-[10px] font-medium" style={{ color: isMine ? 'rgba(255,255,255,0.5)' : '#a0aec0' }}>
                  {time}
                </span>
                {isMine && (
                  isReadByAll ? (
                    <CheckCheck className="h-3.5 w-3.5" style={{ color: '#93c5fd' }} />
                  ) : isRead ? (
                    <CheckCheck className="h-3.5 w-3.5" style={{ color: 'rgba(255,255,255,0.4)' }} />
                  ) : (
                    <Check className="h-3.5 w-3.5" style={{ color: 'rgba(255,255,255,0.4)' }} />
                  )
                )}
              </div>
            </div>

            {/* Reaction pills */}
            {reactions && reactions.length > 0 && (
              <div className={`flex items-center gap-1 mt-1 flex-wrap ${isMine ? 'justify-end' : 'justify-start'}`}>
                {reactions.map((r) => (
                  <button
                    key={r.emoji}
                    onClick={() => onReact?.(message.id, r.emoji)}
                    className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[12px] transition-all hover:scale-105"
                    style={{
                      background: r.reacted ? 'hsl(220 45% 96%)' : '#f0f2f5',
                      border: r.reacted ? '1px solid rgba(26,43,94,0.2)' : '1px solid transparent',
                    }}
                  >
                    <span>{r.emoji}</span>
                    <span className="text-[11px] font-semibold" style={{ color: r.reacted ? '#1a2b5e' : '#718096' }}>{r.count}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Hover toolbar — anchored to bubble edge */}
              <div
                className={`absolute -top-3 ${isMine ? 'left-0' : 'right-0'} flex items-center gap-0.5 px-1 py-0.5 rounded-lg z-10 transition-all duration-150 ${hovered ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'}`}
                style={{
                  background: '#ffffff',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.10)',
                }}
              >
                <EmojiPicker onSelect={(emoji) => onReact?.(message.id, emoji)}>
                  <button className="h-6 w-6 rounded-md flex items-center justify-center hover:bg-[#f0f2f5] transition-colors">
                    <Smile className="h-3.5 w-3.5" style={{ color: '#4a5568' }} />
                  </button>
                </EmojiPicker>
                <button
                  onClick={() => onReply?.(message)}
                  className="h-6 w-6 rounded-md flex items-center justify-center hover:bg-[#f0f2f5] transition-colors"
                >
                  <Reply className="h-3.5 w-3.5" style={{ color: '#4a5568' }} />
                </button>
                <button
                  onClick={() => onPin?.(message.id)}
                  className="h-6 w-6 rounded-md flex items-center justify-center hover:bg-[#f0f2f5] transition-colors"
                >
                  <Pin className="h-3.5 w-3.5" style={{ color: isPinned ? '#f59e0b' : '#4a5568' }} />
                </button>
                <button className="h-6 w-6 rounded-md flex items-center justify-center hover:bg-[#f0f2f5] transition-colors">
                  <MoreHorizontal className="h-3.5 w-3.5" style={{ color: '#4a5568' }} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && message.fileUrl && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center cursor-pointer"
          style={{ background: 'rgba(0,0,0,0.92)' }}
          onClick={() => setLightbox(false)}
        >
          <img src={message.fileUrl} alt="" className="max-w-[90vw] max-h-[90vh] object-contain" />
          <button
            className="absolute top-4 right-4 h-10 w-10 rounded-full flex items-center justify-center text-white/70 hover:text-white bg-white/10 hover:bg-white/20 transition-colors"
            onClick={(e) => { e.stopPropagation(); setLightbox(false); }}
          >
            ✕
          </button>
        </div>
      )}
    </>
  );
}

function SearchIcon({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}
