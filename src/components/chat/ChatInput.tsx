import { useState, useRef, KeyboardEvent } from 'react';
import { Send, Paperclip, X, FileText, Smile, Camera, Archive, Mic } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ReplyPreview } from './ReplyPreview';
import { AudioRecorder } from './AudioRecorder';
import { ChatMessage } from '@/hooks/useChatData';

interface ChatInputProps {
  onSend: (content: string, replyToId?: string) => void;
  onSendFile: (file: File, caption?: string) => void;
  onSendAudio?: (blob: Blob) => void;
  disabled?: boolean;
  replyingTo?: ChatMessage | null;
  onCancelReply?: () => void;
}

const MAX_CHARS = 1000;
const ACCEPTED_IMAGE = 'image/jpeg,image/png,image/webp';
const ACCEPTED_DOC = '.pdf,.dwg,.dxf,.xlsx,.docx,.png,.jpg,.zip';

export function ChatInput({ onSend, onSendFile, onSendAudio, disabled, replyingTo, onCancelReply }: ChatInputProps) {
  const [text, setText] = useState('');
  const [pendingFiles, setPendingFiles] = useState<{ file: File; preview: string | null }[]>([]);
  const [recording, setRecording] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileType, setFileType] = useState<'image' | 'doc'>('image');

  const charCount = text.length;
  const showCounter = charCount >= 900;
  const isActive = text.trim().length > 0 || pendingFiles.length > 0;

  const handleSend = () => {
    if (pendingFiles.length > 0) {
      for (const pf of pendingFiles) {
        onSendFile(pf.file, pendingFiles.length === 1 ? text.trim() || undefined : undefined);
        if (pf.preview) URL.revokeObjectURL(pf.preview);
      }
      setPendingFiles([]);
      setText('');
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
      return;
    }
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed, replyingTo?.id);
    setText('');
    onCancelReply?.();
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (value: string) => {
    if (value.length > MAX_CHARS) return;
    setText(value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 140) + 'px';
    }
  };

  const triggerFileInput = (type: 'image' | 'doc') => {
    setFileType(type);
    setTimeout(() => fileInputRef.current?.click(), 50);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const newPending = files.map((file) => ({
      file,
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
    }));
    setPendingFiles((prev) => [...prev, ...newPending]);
    e.target.value = '';
  };

  const removeFile = (index: number) => {
    setPendingFiles((prev) => {
      const item = prev[index];
      if (item.preview) URL.revokeObjectURL(item.preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleAudioRecorded = (blob: Blob) => {
    setRecording(false);
    onSendAudio?.(blob);
  };

  if (recording) {
    return <AudioRecorder onRecorded={handleAudioRecorded} onCancel={() => setRecording(false)} />;
  }

  return (
    <div className="bg-white" style={{ borderTop: '1px solid #e2e8f0' }}>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept={fileType === 'image' ? ACCEPTED_IMAGE : ACCEPTED_DOC}
        onChange={handleFileChange}
        multiple
      />

      {/* Reply preview */}
      {replyingTo && (
        <div className="px-4 pt-2">
          <ReplyPreview message={replyingTo} onCancel={() => onCancelReply?.()} />
        </div>
      )}

      {/* File previews */}
      {pendingFiles.length > 0 && (
        <div className="px-4 pt-2">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {pendingFiles.map((pf, idx) => (
              <div key={idx} className="flex items-center gap-2 p-2 rounded-lg flex-shrink-0 min-w-[140px] max-w-[200px]" style={{ background: '#f0f2f5' }}>
                {pf.preview ? (
                  <img src={pf.preview} alt="" className="h-10 w-10 rounded-lg object-cover flex-shrink-0" />
                ) : pf.file.type === 'application/pdf' ? (
                  <div className="h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: '#fef2f2' }}>
                    <FileText className="h-5 w-5" style={{ color: '#dc2626' }} />
                  </div>
                ) : (
                  <div className="h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: '#eff6ff' }}>
                    <FileText className="h-5 w-5" style={{ color: '#3b82f6' }} />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <span className="text-[12px] font-medium truncate block" style={{ color: '#0a0f1e' }}>{pf.file.name}</span>
                  <span className="text-[10px]" style={{ color: '#718096' }}>
                    {(pf.file.size / 1024).toFixed(0)} KB
                  </span>
                </div>
                <button onClick={() => removeFile(idx)} className="p-0.5 rounded-full flex-shrink-0" style={{ color: '#718096' }}>
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-end gap-2.5 px-4 py-3">
        {/* Attach button */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="h-9 w-9 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors"
              style={{ background: '#f0f2f5', border: '1px solid #e2e8f0', color: '#4a5568' }}
            >
              <Paperclip className="h-[18px] w-[18px]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56 rounded-xl p-1.5" style={{ boxShadow: '0 8px 24px rgba(0,0,0,0.12)' }}>
            <DropdownMenuItem onClick={() => triggerFileInput('image')} className="rounded-lg py-2 px-3">
              <Camera className="h-4 w-4 mr-3" style={{ color: '#8b5cf6' }} /> Imagem ou foto
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => triggerFileInput('doc')} className="rounded-lg py-2 px-3">
              <FileText className="h-4 w-4 mr-3" style={{ color: '#dc2626' }} /> PDF / Documento
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => triggerFileInput('doc')} className="rounded-lg py-2 px-3">
              <Archive className="h-4 w-4 mr-3" style={{ color: '#f59e0b' }} /> Arquivo compactado
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Textarea */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => handleInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={pendingFiles.length > 0 ? 'Legenda (opcional)...' : 'Mensagem...'}
            rows={1}
            disabled={disabled}
            className="w-full resize-none rounded-xl px-3.5 py-2.5 pr-10 text-[14px] outline-none transition-all"
            style={{
              background: '#f7f9fc',
              border: '1.5px solid #e2e8f0',
              color: '#1e2a3a',
              minHeight: '42px',
              maxHeight: '140px',
              lineHeight: '1.5',
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = '#1a2b5e';
              e.currentTarget.style.background = '#ffffff';
              e.currentTarget.style.boxShadow = '0 0 0 3px rgba(26,43,94,0.08)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = '#e2e8f0';
              e.currentTarget.style.background = '#f7f9fc';
              e.currentTarget.style.boxShadow = 'none';
            }}
          />
          {showCounter && (
            <span
              className="absolute right-10 bottom-2 text-[11px]"
              style={{ color: charCount >= 980 ? '#ef4444' : '#a0aec0' }}
            >
              {charCount}/{MAX_CHARS}
            </span>
          )}
        </div>

        {/* Mic button */}
        {!isActive && (
          <button
            onClick={() => setRecording(true)}
            className="h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all"
            style={{ background: '#f0f2f5', color: '#4a5568' }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#e2e8f0';
              e.currentTarget.style.color = '#1a2b5e';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#f0f2f5';
              e.currentTarget.style.color = '#4a5568';
            }}
          >
            <Mic className="h-[18px] w-[18px]" />
          </button>
        )}

        {/* Send button */}
        {isActive && (
          <button
            onClick={handleSend}
            disabled={disabled || !isActive}
            className="h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-200"
            style={{
              background: 'linear-gradient(135deg, #1a2b5e, #2e5096)',
              color: '#ffffff',
              boxShadow: '0 4px 12px rgba(26,43,94,0.35)',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(26,43,94,0.4)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(26,43,94,0.35)';
            }}
            onMouseDown={(e) => {
              e.currentTarget.style.transform = 'scale(0.94)';
            }}
            onMouseUp={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <Send className="h-[18px] w-[18px]" />
          </button>
        )}
      </div>
    </div>
  );
}
