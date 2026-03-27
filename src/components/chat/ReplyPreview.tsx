import { ChatMessage } from '@/hooks/useChatData';
import { ArrowBendUpLeft, X } from '@phosphor-icons/react';

interface ReplyPreviewProps {
  message: ChatMessage;
  onCancel: () => void;
}

export function ReplyPreview({ message, onCancel }: ReplyPreviewProps) {
  return (
    <div
      className="flex items-center gap-2 px-3 py-2 rounded-t-xl bg-muted/50"
      style={{
        borderBottom: '2px solid hsl(var(--navy))',
      }}
    >
      <ArrowBendUpLeft className="h-4 w-4 flex-shrink-0" style={{ color: 'hsl(var(--navy))' }} />
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold truncate" style={{ color: 'hsl(var(--navy))' }}>
          {message.senderName}
        </p>
        <p className="text-[12px] truncate text-muted-foreground">
          {message.type === 'image'
            ? '📷 Imagem'
            : message.type === 'pdf'
            ? '📄 ' + (message.fileName || 'PDF')
            : message.type === 'file'
            ? '📎 ' + (message.fileName || 'Arquivo')
            : message.type === 'audio'
            ? '🎤 Áudio'
            : message.content}
        </p>
      </div>
      <button
        onClick={onCancel}
        className="h-6 w-6 rounded-full flex items-center justify-center flex-shrink-0 transition-colors text-muted-foreground hover:text-foreground hover:bg-muted"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
