import { Check, CheckCheck, FileText, Download, Image as ImageIcon } from 'lucide-react';
import { ChatMessage, getUserById, formatMessageTime, CURRENT_USER_ID } from './chatMockData';
import { UserAvatar } from '@/components/UserAvatar';
import { useState } from 'react';

interface MessageBubbleProps {
  message: ChatMessage;
  showSender: boolean; // in groups, show name + avatar
  isConsecutive: boolean;
}

export function MessageBubble({ message, showSender, isConsecutive }: MessageBubbleProps) {
  const [lightbox, setLightbox] = useState(false);
  const isMine = message.senderId === CURRENT_USER_ID;
  const sender = getUserById(message.senderId);
  const time = formatMessageTime(message.createdAt);

  // Read status
  const isRead = message.readBy.length > 1;
  const isReadByAll = message.readBy.length >= 2; // simplified

  if (message.type === 'system') {
    return (
      <div className="flex justify-center my-2">
        <span className="text-[11px] text-muted-foreground bg-muted/60 px-3 py-1 rounded-full">
          {message.content}
        </span>
      </div>
    );
  }

  return (
    <>
      <div className={`flex ${isMine ? 'justify-end' : 'justify-start'} ${isConsecutive ? 'mt-0.5' : 'mt-3'}`}>
        <div className={`flex gap-2 max-w-[70%] ${isMine ? 'flex-row-reverse' : ''}`}>
          {/* Avatar (groups only, not consecutive) */}
          {showSender && !isMine && !isConsecutive ? (
            <UserAvatar name={sender?.name} className="h-8 w-8 rounded-full mt-1 flex-shrink-0" initialsClassName="text-[10px]" />
          ) : showSender && !isMine ? (
            <div className="w-8 flex-shrink-0" />
          ) : null}

          <div>
            {/* Sender name */}
            {showSender && !isMine && !isConsecutive && (
              <p className="text-[11px] font-semibold text-primary mb-0.5 ml-1">{sender?.name}</p>
            )}

            {/* Bubble */}
            <div
              className={`relative rounded-lg px-3 py-2 ${
                isMine
                  ? 'bg-[hsl(var(--navy))] text-white'
                  : 'bg-card text-card-foreground border border-border'
              }`}
            >
              {/* Image message */}
              {message.type === 'image' && message.fileUrl && (
                <div className="mb-1.5">
                  <img
                    src={message.fileUrl}
                    alt={message.fileName || 'Imagem'}
                    className="rounded-md max-w-[320px] w-full cursor-pointer hover:opacity-90 transition-opacity"
                    onClick={() => setLightbox(true)}
                  />
                </div>
              )}

              {/* PDF message */}
              {message.type === 'pdf' && (
                <div className={`flex items-center gap-3 p-2 rounded-md mb-1.5 ${isMine ? 'bg-white/10' : 'bg-muted/50'}`}>
                  <div className="h-10 w-10 rounded-lg bg-destructive/10 flex items-center justify-center flex-shrink-0">
                    <FileText className="h-5 w-5 text-destructive" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-medium truncate ${isMine ? 'text-white' : 'text-foreground'}`}>
                      {message.fileName}
                    </p>
                    <p className={`text-[11px] ${isMine ? 'text-white/60' : 'text-muted-foreground'}`}>
                      {message.fileSize}
                    </p>
                  </div>
                  <button className={`p-1.5 rounded-md hover:bg-white/10 ${isMine ? 'text-white/70' : 'text-muted-foreground'}`}>
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* File message */}
              {message.type === 'file' && (
                <div className={`flex items-center gap-3 p-2 rounded-md mb-1.5 ${isMine ? 'bg-white/10' : 'bg-muted/50'}`}>
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <FileText className="h-5 w-5 text-primary" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm font-medium truncate ${isMine ? 'text-white' : 'text-foreground'}`}>
                      {message.fileName}
                    </p>
                    <p className={`text-[11px] ${isMine ? 'text-white/60' : 'text-muted-foreground'}`}>
                      {message.fileSize}
                    </p>
                  </div>
                  <button className={`p-1.5 rounded-md hover:bg-white/10 ${isMine ? 'text-white/70' : 'text-muted-foreground'}`}>
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Text content */}
              {message.content && (
                <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>
              )}

              {/* Time + read status */}
              <div className={`flex items-center justify-end gap-1 mt-1 ${isMine ? 'text-white/50' : 'text-muted-foreground'}`}>
                <span className="text-[10px]">{time}</span>
                {isMine && (
                  isReadByAll ? (
                    <CheckCheck className="h-3.5 w-3.5 text-blue-400" />
                  ) : isRead ? (
                    <CheckCheck className="h-3.5 w-3.5" />
                  ) : (
                    <Check className="h-3.5 w-3.5" />
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox */}
      {lightbox && message.fileUrl && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center cursor-pointer"
          onClick={() => setLightbox(false)}
        >
          <img src={message.fileUrl} alt="" className="max-w-[90vw] max-h-[90vh] object-contain" />
        </div>
      )}
    </>
  );
}
