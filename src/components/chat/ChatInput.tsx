import { useState, useRef, KeyboardEvent } from 'react';
import { Send, Paperclip, X, FileText, Image as ImageIcon, Smile, Camera, Archive } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface ChatInputProps {
  onSend: (content: string) => void;
  onSendFile: (file: File, caption?: string) => void;
  disabled?: boolean;
}

const MAX_CHARS = 1000;
const ACCEPTED_IMAGE = 'image/jpeg,image/png,image/webp';
const ACCEPTED_DOC = '.pdf,.dwg,.dxf,.xlsx,.docx,.png,.jpg,.zip';

export function ChatInput({ onSend, onSendFile, disabled }: ChatInputProps) {
  const [text, setText] = useState('');
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingPreview, setPendingPreview] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileType, setFileType] = useState<'image' | 'doc'>('image');

  const charCount = text.length;
  const showCounter = charCount >= 900;
  const isActive = text.trim().length > 0 || !!pendingFile;

  const handleSend = () => {
    if (pendingFile) {
      onSendFile(pendingFile, text.trim() || undefined);
      setPendingFile(null);
      setPendingPreview(null);
      setText('');
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
      return;
    }
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText('');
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
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingFile(file);
    if (file.type.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPendingPreview(url);
    } else {
      setPendingPreview(null);
    }
    e.target.value = '';
  };

  const clearFile = () => {
    if (pendingPreview) URL.revokeObjectURL(pendingPreview);
    setPendingFile(null);
    setPendingPreview(null);
  };

  return (
    <div className="bg-white px-4 py-3" style={{ borderTop: '1px solid #e2e8f0' }}>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept={fileType === 'image' ? ACCEPTED_IMAGE : ACCEPTED_DOC}
        onChange={handleFileChange}
      />

      {/* File preview */}
      {pendingFile && (
        <div className="flex items-center gap-2 mb-2 p-2.5 rounded-lg" style={{ background: '#f0f2f5' }}>
          {pendingPreview ? (
            <img src={pendingPreview} alt="" className="h-12 w-12 rounded-lg object-cover" />
          ) : pendingFile.type === 'application/pdf' ? (
            <div className="h-10 w-10 rounded-lg flex items-center justify-center" style={{ background: '#fef2f2' }}>
              <FileText className="h-5 w-5" style={{ color: '#dc2626' }} />
            </div>
          ) : (
            <div className="h-10 w-10 rounded-lg flex items-center justify-center" style={{ background: '#eff6ff' }}>
              <FileText className="h-5 w-5" style={{ color: '#3b82f6' }} />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <span className="text-[13px] font-medium truncate block" style={{ color: '#0a0f1e' }}>{pendingFile.name}</span>
            <span className="text-[11px]" style={{ color: '#718096' }}>
              {(pendingFile.size / 1024).toFixed(0)} KB
            </span>
          </div>
          <button onClick={clearFile} className="p-1 rounded-full transition-colors" style={{ color: '#718096' }}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex items-end gap-2.5">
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
            placeholder={pendingFile ? 'Legenda (opcional)...' : 'Mensagem...'}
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
          {/* Emoji button */}
          <button
            className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
            style={{ color: '#a0aec0' }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#e8472a')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#a0aec0')}
          >
            <Smile className="h-5 w-5" />
          </button>
          {showCounter && (
            <span
              className="absolute right-10 bottom-2 text-[11px]"
              style={{ color: charCount >= 980 ? '#ef4444' : '#a0aec0' }}
            >
              {charCount}/{MAX_CHARS}
            </span>
          )}
        </div>

        {/* Send button */}
        <button
          onClick={handleSend}
          disabled={disabled || !isActive}
          className="h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-200"
          style={
            isActive
              ? {
                  background: 'linear-gradient(135deg, #1a2b5e, #2e5096)',
                  color: '#ffffff',
                  boxShadow: '0 4px 12px rgba(26,43,94,0.35)',
                  cursor: 'pointer',
                }
              : {
                  background: '#f0f2f5',
                  color: '#a0aec0',
                  cursor: 'default',
                }
          }
          onMouseEnter={(e) => {
            if (isActive) {
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(26,43,94,0.4)';
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            if (isActive) e.currentTarget.style.boxShadow = '0 4px 12px rgba(26,43,94,0.35)';
          }}
          onMouseDown={(e) => {
            if (isActive) e.currentTarget.style.transform = 'scale(0.94)';
          }}
          onMouseUp={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <Send className="h-[18px] w-[18px]" />
        </button>
      </div>
    </div>
  );
}
