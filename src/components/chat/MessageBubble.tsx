import { Check, CheckCheck, FileText, Download, Smile, Reply, Pin, MoreHorizontal } from 'lucide-react';
import { ChatMessage, formatMessageTime } from '@/hooks/useChatData';
import { UserAvatar } from '@/components/UserAvatar';
import { useState } from 'react';

interface MessageBubbleProps {
  message: ChatMessage;
  showSender: boolean;
  isConsecutive: boolean;
  currentUserId: string;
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

export function MessageBubble({ message, showSender, isConsecutive, currentUserId }: MessageBubbleProps) {
  const [lightbox, setLightbox] = useState(false);
  const [hovered, setHovered] = useState(false);
  const isMine = message.senderId === currentUserId;
  const time = formatMessageTime(message.createdAt);

  const isRead = message.readBy.length > 1;
  const isReadByAll = message.readBy.length >= 2;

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

          <div className="min-w-[80px]">
            {/* Sender name */}
            {showSender && !isMine && !isConsecutive && (
              <p className="text-[12px] font-bold mb-1 ml-1" style={{ color: '#1a2b5e' }}>
                {message.senderName}
              </p>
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
                      <Search className="h-6 w-6 text-white opacity-0 group-hover/img:opacity-100 transition-opacity" />
                    </div>
                  </div>
                </div>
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
              {message.content && (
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
          </div>
        </div>

        {/* Hover toolbar */}
        {hovered && (
          <div
            className={`absolute top-0 ${isMine ? 'left-0 -translate-x-full mr-1' : 'right-0 translate-x-full ml-1'} flex items-center gap-1 px-1.5 py-1 rounded-full z-10`}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
              animation: 'fade-in 120ms ease-out',
            }}
          >
            <button className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-[#f0f2f5] transition-colors">
              <Smile className="h-3.5 w-3.5" style={{ color: '#4a5568' }} />
            </button>
            <button className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-[#f0f2f5] transition-colors">
              <Reply className="h-3.5 w-3.5" style={{ color: '#4a5568' }} />
            </button>
            <button className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-[#f0f2f5] transition-colors">
              <Pin className="h-3.5 w-3.5" style={{ color: '#4a5568' }} />
            </button>
            <button className="h-7 w-7 rounded-full flex items-center justify-center hover:bg-[#f0f2f5] transition-colors">
              <MoreHorizontal className="h-3.5 w-3.5" style={{ color: '#4a5568' }} />
            </button>
          </div>
        )}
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

function Search({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}
