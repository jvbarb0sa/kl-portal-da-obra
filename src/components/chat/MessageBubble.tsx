import { Check, CheckCheck, FileText, Download, Smile, Reply, Pin, MoreHorizontal, Play, Pause, Loader2, Pencil, Trash2, X as XIcon } from 'lucide-react';
import { ChatMessage, formatMessageTime } from '@/hooks/useChatData';
import { UserAvatar } from '@/components/UserAvatar';
import { useState, useRef, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { EmojiPicker } from './EmojiPicker';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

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
  highlightQuery?: string;
  onReply?: (message: ChatMessage) => void;
  onPin?: (messageId: string) => void;
  onReact?: (messageId: string, emoji: string) => void;
  onEdit?: (messageId: string, newContent: string) => void;
  onDelete?: (messageId: string) => void;
}

function getFileIcon(fileName: string | null) {
  if (!fileName) return { icon: FileText, color: '#3b82f6' };
  const ext = fileName.split('.').pop()?.toLowerCase();
  switch (ext) {
    case 'pdf': return { icon: FileText, color: '#dc2626' };
    case 'dwg': case 'dxf': return { icon: FileText, color: '#3b82f6' };
    case 'xlsx': case 'xls': return { icon: FileText, color: '#16a34a' };
    case 'docx': return { icon: FileText, color: '#2563eb' };
    case 'pptx': return { icon: FileText, color: '#ea580c' };
    case 'zip': case 'rar': case '7z': return { icon: FileText, color: '#f59e0b' };
    case 'md': case 'txt': return { icon: FileText, color: '#6b7280' };
    case 'csv': return { icon: FileText, color: '#059669' };
    case 'json': case 'xml': return { icon: FileText, color: '#7c3aed' };
    case 'html': return { icon: FileText, color: '#e11d48' };
    case 'svg': return { icon: FileText, color: '#0891b2' };
    default: return { icon: FileText, color: '#8b5cf6' };
  }
}

function generateWaveform(seed: string, count: number): number[] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash + seed.charCodeAt(i)) | 0;
  }
  return Array.from({ length: count }, (_, i) => {
    const x = Math.sin(hash * (i + 1) * 0.0137) * 10000;
    const normalized = (x - Math.floor(x));
    return 4 + normalized * 18;
  });
}

function HighlightedText({ text, query }: { text: string; query?: string }) {
  if (!query || query.length < 2) return <>{text}</>;
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        regex.test(part)
          ? <mark key={i} className="rounded-sm px-0.5" style={{ background: '#fde68a', color: '#1a1a1a' }}>{part}</mark>
          : part
      )}
    </>
  );
}

function AudioPlayer({ src, isMine }: { src: string; isMine: boolean }) {
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const progressRef = useRef(0);
  const [, forceRender] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const audioRef = useRef<HTMLAudioElement>(null);
  const waveRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);

  const BAR_COUNT = 48;
  const bars = useRef(generateWaveform(src, BAR_COUNT)).current;

  // RAF loop for smooth progress
  useEffect(() => {
    if (!playing) return;
    const tick = () => {
      const a = audioRef.current;
      if (a && a.duration) {
        progressRef.current = a.currentTime / a.duration;
        forceRender(n => n + 1);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [playing]);

  const toggle = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      setLoading(true);
      const playPromise = audioRef.current.play();
      if (playPromise) {
        playPromise
          .then(() => { setPlaying(true); setLoading(false); })
          .catch(() => { setLoading(false); });
      }
    }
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
    progressRef.current = ratio;
  };

  const formatDur = (s: number) => {
    if (!s || !isFinite(s) || isNaN(s)) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const progress = progressRef.current;
  const currentTime = audioRef.current?.currentTime || 0;
  const filledColor = '#3b82f6';
  const unfilledColor = isMine ? 'rgba(255,255,255,0.2)' : '#d1d5db';
  const btnBg = isMine ? 'rgba(255,255,255,0.15)' : '#1a1a1a';
  const btnIcon = '#ffffff';
  const timerColor = playing ? filledColor : (isMine ? 'rgba(255,255,255,0.55)' : '#94a3b8');
  const speedBg = isMine ? 'rgba(255,255,255,0.12)' : '#f1f5f9';
  const speedColor = isMine ? 'rgba(255,255,255,0.8)' : '#475569';

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.06, delayChildren: 0.05 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.85, y: 4 },
    visible: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 400, damping: 22 } },
  };

  const barVariants = {
    hidden: { scaleY: 0, opacity: 0 },
    visible: (i: number) => ({
      scaleY: 1,
      opacity: 1,
      transition: { delay: 0.1 + i * 0.008, type: 'spring', stiffness: 500, damping: 25 },
    }),
  };

  return (
    <motion.div
      className="flex items-center gap-3 py-1.5 min-w-[260px]"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <audio
        ref={audioRef}
        src={src}
        preload="auto"
        onLoadedMetadata={() => {
          setDuration(audioRef.current?.duration || 0);
          if (audioRef.current) audioRef.current.playbackRate = playbackRate;
        }}
        onEnded={() => { setPlaying(false); progressRef.current = 0; }}
      />
      <motion.button
        variants={itemVariants}
        onClick={toggle}
        className="h-9 w-9 rounded-full flex items-center justify-center flex-shrink-0 transition-colors active:scale-95"
        style={{ background: btnBg, color: btnIcon, boxShadow: isMine ? 'none' : '0 1px 3px rgba(0,0,0,0.1)' }}
      >
        {loading
          ? <Loader2 className="h-[18px] w-[18px] animate-spin" />
          : playing
            ? <Pause className="h-[18px] w-[18px]" fill="currentColor" />
            : <Play className="h-[18px] w-[18px] ml-0.5" fill="currentColor" />}
      </motion.button>
      <motion.span variants={itemVariants} className="text-[14px] font-bold font-mono tabular-nums min-w-[36px] select-none" style={{ color: timerColor }}>
        {formatDur(playing ? currentTime : duration)}
      </motion.span>
      <div ref={waveRef} onClick={seek} className="flex-1 flex items-end gap-[1.5px] h-[28px] cursor-pointer relative origin-bottom">
        {bars.map((h, i) => {
          const barStart = i / BAR_COUNT;
          const barEnd = (i + 1) / BAR_COUNT;
          const fill = progress >= barEnd ? 1 : progress <= barStart ? 0 : (progress - barStart) / (barEnd - barStart);
          const r = fill * 59 + (1 - fill) * (isMine ? 255 : 209);
          const g = fill * 130 + (1 - fill) * (isMine ? 255 : 213);
          const b = fill * 246 + (1 - fill) * (isMine ? 255 : 219);
          const a = fill * 1 + (1 - fill) * (isMine ? 0.2 : 1);
          return (
            <motion.div
              key={i}
              custom={i}
              variants={barVariants}
              className="flex-1 rounded-full origin-bottom"
              style={{ height: `${h}px`, minWidth: '2px', maxWidth: '3.5px', background: `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a.toFixed(2)})` }}
            />
          );
        })}
      </div>
      <motion.button
        variants={itemVariants}
        onClick={cycleSpeed}
        className="flex-shrink-0 px-2 py-1 rounded-full text-[11px] font-bold transition-all active:scale-95 select-none"
        style={{ background: speedBg, color: speedColor }}
      >
        {playbackRate}x
      </motion.button>
    </motion.div>
  );
}

export function MessageBubble({ message, showSender, isConsecutive, currentUserId, replyMessage, reactions, highlightQuery, onReply, onPin, onReact, onEdit, onDelete }: MessageBubbleProps) {
  const [lightbox, setLightbox] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState('');
  const editRef = useRef<HTMLTextAreaElement>(null);
  const isMine = message.senderId === currentUserId;
  const time = formatMessageTime(message.createdAt);
  const isEdited = !!message.updatedAt;

  const isRead = message.readBy.length > 1;
  const isReadByAll = message.readBy.length >= 2;
  const isPinned = (message as any).isPinned;

  const startEdit = useCallback(() => {
    setEditText(message.content);
    setEditing(true);
    setTimeout(() => editRef.current?.focus(), 50);
  }, [message.content]);

  const saveEdit = useCallback(() => {
    const trimmed = editText.trim();
    if (trimmed && trimmed !== message.content) {
      onEdit?.(message.id, trimmed);
    }
    setEditing(false);
  }, [editText, message.content, message.id, onEdit]);

  const cancelEdit = useCallback(() => {
    setEditing(false);
  }, []);

  if (message.type === 'system') {
    return (
      <div className="flex justify-center my-3">
        <span className="text-[11px] font-medium px-4 py-1.5 rounded-full" style={{ color: '#64748b', background: '#f0f2f5', border: '1px solid #e2e8f0' }}>
          {message.content}
        </span>
      </div>
    );
  }

  const fileInfo = getFileIcon(message.fileName);
  const canEdit = isMine && message.type === 'text';
  const canDelete = isMine;

  return (
    <>
      <div
        className={`flex ${isMine ? 'justify-end' : 'justify-start'} ${isConsecutive ? 'mt-[3px]' : 'mt-4'} group relative`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        data-message-id={message.id}
      >
        <div className={`flex gap-2 max-w-[65%] ${isMine ? 'flex-row-reverse' : ''}`}>
          {showSender && !isMine && !isConsecutive ? (
            <UserAvatar avatarUrl={message.senderAvatar} name={message.senderName} className="h-8 w-8 rounded-full mt-0.5 flex-shrink-0" initialsClassName="text-[10px]" />
          ) : showSender && !isMine ? (
            <div className="w-8 flex-shrink-0" />
          ) : null}

          <div className="min-w-[80px] relative">
            {showSender && !isMine && !isConsecutive && (
              <p className="text-[12px] font-bold mb-1 ml-1" style={{ color: '#1a2b5e' }}>{message.senderName}</p>
            )}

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
                  ? { background: '#1a2b5e', borderRadius: '18px 18px 4px 18px', boxShadow: '0 1px 2px rgba(0,0,0,0.08)', color: '#ffffff' }
                  : { background: '#ffffff', borderRadius: '18px 18px 18px 4px', boxShadow: '0 1px 2px rgba(0,0,0,0.06), 0 0 0 1px rgba(0,0,0,0.04)', color: '#1e2a3a' }
              }
            >
              {replyMessage && (
                <div
                  className="mb-2 px-2.5 py-1.5 rounded-lg cursor-pointer"
                  style={{ background: isMine ? 'rgba(255,255,255,0.15)' : '#e8ecf1', borderLeft: `3px solid ${isMine ? 'rgba(255,255,255,0.6)' : '#1a2b5e'}` }}
                >
                  <p className="text-[11px] font-bold truncate" style={{ color: isMine ? 'rgba(255,255,255,0.85)' : '#1a2b5e' }}>{replyMessage.senderName}</p>
                  <p className="text-[12px] truncate" style={{ color: isMine ? 'rgba(255,255,255,0.7)' : '#718096' }}>
                    {replyMessage.type !== 'text' ? (replyMessage.type === 'image' ? '📷 Imagem' : replyMessage.type === 'audio' ? '🎤 Áudio' : '📎 ' + (replyMessage.fileName || 'Arquivo')) : replyMessage.content}
                  </p>
                </div>
              )}

              {message.type === 'image' && message.fileUrl && (
                <div className="mb-1.5 -mx-1 -mt-0.5">
                  <div className="rounded-[10px] overflow-hidden cursor-pointer" onClick={() => setLightbox(true)}>
                    <img src={message.fileUrl} alt={message.fileName || 'Imagem'} className="max-w-[280px] w-full" />
                  </div>
                </div>
              )}

              {message.type === 'audio' && message.fileUrl && (
                <AudioPlayer src={message.fileUrl} isMine={isMine} />
              )}

              {(message.type === 'pdf' || message.type === 'file') && (
                <div className="flex items-center gap-3 p-2.5 rounded-[10px] mb-1.5" style={{ background: isMine ? 'rgba(255,255,255,0.15)' : '#f7f9fc' }}>
                  <fileInfo.icon className="h-5 w-5 flex-shrink-0" style={{ color: fileInfo.color }} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold truncate" style={{ color: isMine ? '#ffffff' : '#0a0f1e' }}>{message.fileName}</p>
                    <p className="text-[11px]" style={{ color: isMine ? 'rgba(255,255,255,0.75)' : '#718096' }}>{message.fileSize}</p>
                  </div>
                  {message.fileUrl && (
                    <a href={message.fileUrl} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-md transition-colors" style={{ color: isMine ? 'rgba(255,255,255,0.8)' : '#718096' }}>
                      <Download className="h-4 w-4" />
                    </a>
                  )}
                </div>
              )}

              {/* Text content or edit mode */}
              {editing ? (
                <div className="space-y-2">
                  <textarea
                    ref={editRef}
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); saveEdit(); }
                      if (e.key === 'Escape') cancelEdit();
                    }}
                    className="w-full bg-transparent border rounded-lg px-2 py-1.5 text-[14px] outline-none resize-none"
                    style={{ borderColor: isMine ? 'rgba(255,255,255,0.5)' : '#e2e8f0', color: isMine ? '#ffffff' : '#1e2a3a' }}
                    rows={2}
                  />
                  <div className="flex items-center gap-1.5 justify-end">
                    <button onClick={cancelEdit} className="text-[11px] font-medium px-2 py-1 rounded-md transition-colors" style={{ color: isMine ? 'rgba(255,255,255,0.8)' : '#718096' }}>
                      Cancelar
                    </button>
                    <button onClick={saveEdit} className="text-[11px] font-bold px-2.5 py-1 rounded-md transition-colors" style={{ background: '#3b82f6', color: '#ffffff' }}>
                      Salvar
                    </button>
                  </div>
                </div>
              ) : message.content && message.type !== 'audio' ? (
                <p className="text-[14px] whitespace-pre-wrap break-words" style={{ lineHeight: '1.55' }}>
                  <HighlightedText text={message.content} query={highlightQuery} />
                </p>
              ) : null}

              {/* Footer */}
              <div className="flex items-center justify-end gap-1 mt-1">
                {isEdited && (
                  <span className="text-[10px] italic" style={{ color: isMine ? 'rgba(255,255,255,0.7)' : '#9ca3af' }}>
                    editado
                  </span>
                )}
                <span className="text-[10px] font-medium" style={{ color: isMine ? 'rgba(255,255,255,0.85)' : '#6b7280' }}>{time}</span>
                {isMine && (
                  isReadByAll ? <CheckCheck className="h-3.5 w-3.5" style={{ color: '#93c5fd' }} />
                  : isRead ? <CheckCheck className="h-3.5 w-3.5" style={{ color: 'rgba(255,255,255,0.75)' }} />
                  : <Check className="h-3.5 w-3.5" style={{ color: 'rgba(255,255,255,0.75)' }} />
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
                    className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[12px] transition-colors hover:bg-[#e2e8f0]"
                    style={{ background: r.reacted ? 'hsl(220 45% 96%)' : '#f0f2f5', border: r.reacted ? '1px solid rgba(26,43,94,0.2)' : '1px solid transparent' }}
                  >
                    <span>{r.emoji}</span>
                    <span className="text-[11px] font-semibold" style={{ color: r.reacted ? '#1a2b5e' : '#718096' }}>{r.count}</span>
                  </button>
                ))}
              </div>
            )}

            {/* Hover toolbar */}
            <div
              className={`absolute -top-3 ${isMine ? 'left-0' : 'right-0'} flex items-center gap-0.5 px-1 py-0.5 rounded-lg z-10 transition-opacity duration-150 ${hovered ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
              style={{ background: '#ffffff', border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}
            >
              <EmojiPicker onSelect={(emoji) => onReact?.(message.id, emoji)}>
                <button className="h-6 w-6 rounded-md flex items-center justify-center hover:bg-[#f0f2f5] transition-colors">
                  <Smile className="h-3.5 w-3.5" style={{ color: '#4a5568' }} />
                </button>
              </EmojiPicker>
              <button onClick={() => onReply?.(message)} className="h-6 w-6 rounded-md flex items-center justify-center hover:bg-[#f0f2f5] transition-colors">
                <Reply className="h-3.5 w-3.5" style={{ color: '#4a5568' }} />
              </button>
              <button onClick={() => onPin?.(message.id)} className="h-6 w-6 rounded-md flex items-center justify-center hover:bg-[#f0f2f5] transition-colors">
                <Pin className="h-3.5 w-3.5" style={{ color: isPinned ? '#f59e0b' : '#4a5568' }} />
              </button>
              {(canEdit || canDelete) && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="h-6 w-6 rounded-md flex items-center justify-center hover:bg-[#f0f2f5] transition-colors">
                      <MoreHorizontal className="h-3.5 w-3.5" style={{ color: '#4a5568' }} />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align={isMine ? 'start' : 'end'} className="min-w-[140px]">
                    {canEdit && (
                      <DropdownMenuItem onClick={startEdit} className="gap-2 text-[13px]">
                        <Pencil className="h-3.5 w-3.5" />
                        Editar
                      </DropdownMenuItem>
                    )}
                    {canDelete && (
                      <DropdownMenuItem onClick={() => onDelete?.(message.id)} className="gap-2 text-[13px] text-destructive focus:text-destructive">
                        <Trash2 className="h-3.5 w-3.5" />
                        Apagar
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </div>
      </div>

      {lightbox && message.fileUrl && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center cursor-pointer" style={{ background: 'rgba(0,0,0,0.92)' }} onClick={() => setLightbox(false)}>
          <img src={message.fileUrl} alt="" className="max-w-[90vw] max-h-[90vh] object-contain" />
          <button className="absolute top-4 right-4 h-10 w-10 rounded-full flex items-center justify-center text-white/70 hover:text-white bg-white/10 hover:bg-white/20 transition-colors" onClick={(e) => { e.stopPropagation(); setLightbox(false); }}>✕</button>
        </div>
      )}
    </>
  );
}
