import { useState, useRef, KeyboardEvent } from 'react';
import { Send, Paperclip, X, FileText, Camera, Archive, Mic } from 'lucide-react';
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

  /* ── Button style constants ── */
  const BTN = 'h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-200';
  const BTN_IDLE = `${BTN} bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground`;

  return (
    <div className="bg-card" style={{ borderTop: '1px solid hsl(var(--border))' }}>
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
              <div key={idx} className="flex items-center gap-2 p-2 rounded-lg flex-shrink-0 min-w-[140px] max-w-[200px] bg-muted/50">
                {pf.preview ? (
                  <img src={pf.preview} alt="" className="h-10 w-10 rounded-lg object-cover flex-shrink-0" />
                ) : pf.file.type === 'application/pdf' ? (
                  <div className="h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0 bg-destructive/10">
                    <FileText className="h-5 w-5 text-destructive" />
                  </div>
                ) : (
                  <div className="h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0 bg-status-info/10">
                    <FileText className="h-5 w-5 text-status-info" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <span className="text-[12px] font-medium truncate block text-foreground">{pf.file.name}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {(pf.file.size / 1024).toFixed(0)} KB
                  </span>
                </div>
                <button onClick={() => removeFile(idx)} className="p-0.5 rounded-full flex-shrink-0 text-muted-foreground hover:text-foreground transition-colors">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Main input row ── */}
      <div className="flex items-end gap-2 px-3 py-2.5">
        {/* Attach */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className={BTN_IDLE} style={{ marginBottom: '1px' }}>
              <Paperclip className="h-[18px] w-[18px]" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56 rounded-xl p-1.5 shadow-lg">
            <DropdownMenuItem onClick={() => triggerFileInput('image')} className="rounded-lg py-2 px-3">
              <Camera className="h-4 w-4 mr-3 text-purple-500" /> Imagem ou foto
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => triggerFileInput('doc')} className="rounded-lg py-2 px-3">
              <FileText className="h-4 w-4 mr-3 text-destructive" /> PDF / Documento
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => triggerFileInput('doc')} className="rounded-lg py-2 px-3">
              <Archive className="h-4 w-4 mr-3 text-amber-500" /> Arquivo compactado
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Textarea */}
        <div className="flex-1 relative min-w-0">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => handleInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={pendingFiles.length > 0 ? 'Legenda (opcional)...' : 'Mensagem...'}
            rows={1}
            disabled={disabled}
            className="w-full resize-none rounded-full px-5 py-2.5 text-[14px] leading-[20px] outline-none transition-all duration-200 bg-muted/40 border border-border/60 text-foreground placeholder:text-muted-foreground/50 focus:border-navy-light/40 focus:bg-card focus:shadow-[0_0_0_3px_hsl(var(--navy)/0.05)]"
            style={{
              minHeight: '40px',
              maxHeight: '140px',
            }}
          />
          {showCounter && (
            <span
              className={`absolute right-4 bottom-2.5 text-[11px] ${charCount >= 980 ? 'text-destructive' : 'text-muted-foreground/40'}`}
            >
              {charCount}/{MAX_CHARS}
            </span>
          )}
        </div>

        {/* Action button — mic ↔ send crossfade */}
        <div className="relative h-10 w-10 flex-shrink-0" style={{ marginBottom: '1px' }}>
          {/* Mic */}
          <button
            onClick={() => setRecording(true)}
            className={`absolute inset-0 ${BTN} bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground transition-all duration-300 ease-out ${
              isActive ? 'opacity-0 scale-75 pointer-events-none' : 'opacity-100 scale-100'
            }`}
          >
            <Mic className="h-[18px] w-[18px]" />
          </button>

          {/* Send */}
          <button
            onClick={handleSend}
            disabled={disabled || !isActive}
            className={`absolute inset-0 ${BTN} text-primary-foreground transition-all duration-300 ease-out ${
              isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-75 pointer-events-none'
            }`}
            style={{
              background: isActive ? 'linear-gradient(135deg, hsl(var(--navy)), hsl(var(--navy-light)))' : undefined,
              boxShadow: isActive ? '0 2px 10px hsl(var(--navy) / 0.3)' : undefined,
            }}
          >
            <Send className="h-[17px] w-[17px]" style={{ marginLeft: '2px' }} />
          </button>
        </div>
      </div>
    </div>
  );
}
