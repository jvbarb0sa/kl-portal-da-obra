import { X, Reply } from 'lucide-react';
import { ChatMessage } from '@/hooks/useChatData';

interface ReplyPreviewProps {
  message: ChatMessage;
  onCancel: () => void;
}

export function ReplyPreview({ message, onCancel }: ReplyPreviewProps) {
  return (
    <div
      className="flex items-center gap-2 px-3 py-2 rounded-t-xl"
      style={{
        background: '#f7f9fc',
        borderBottom: '2px solid #1a2b5e',
      }}
    >
      <Reply className="h-4 w-4 flex-shrink-0" style={{ color: '#1a2b5e' }} />
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold truncate" style={{ color: '#1a2b5e' }}>
          {message.senderName}
        </p>
        <p className="text-[12px] truncate" style={{ color: '#718096' }}>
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
        className="h-6 w-6 rounded-full flex items-center justify-center flex-shrink-0 transition-colors hover:bg-[#e2e8f0]"
        style={{ color: '#718096' }}
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
