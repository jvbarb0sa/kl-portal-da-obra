import { useState, useRef, KeyboardEvent } from 'react';
import { Send, Paperclip, X, FileText, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  };

  const triggerFileInput = (type: 'image' | 'doc') => {
    setFileType(type);
    // Need a tiny delay so the accept attribute updates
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
    // Reset so same file can be re-selected
    e.target.value = '';
  };

  const clearFile = () => {
    if (pendingPreview) URL.revokeObjectURL(pendingPreview);
    setPendingFile(null);
    setPendingPreview(null);
  };

  return (
    <div className="border-t border-border bg-card px-4 py-3">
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
        <div className="flex items-center gap-2 mb-2 p-2 bg-muted rounded-md">
          {pendingPreview ? (
            <img src={pendingPreview} alt="" className="h-12 w-12 rounded object-cover" />
          ) : pendingFile.type === 'application/pdf' ? (
            <FileText className="h-5 w-5 text-destructive flex-shrink-0" />
          ) : (
            <FileText className="h-5 w-5 text-primary flex-shrink-0" />
          )}
          <div className="min-w-0 flex-1">
            <span className="text-sm text-foreground truncate block">{pendingFile.name}</span>
            <span className="text-[10px] text-muted-foreground">
              {(pendingFile.size / 1024).toFixed(0)} KB
            </span>
          </div>
          <button onClick={clearFile} className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex items-end gap-2">
        {/* Attach button */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-foreground flex-shrink-0">
              <Paperclip className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-40">
            <DropdownMenuItem onClick={() => triggerFileInput('image')}>
              <ImageIcon className="h-4 w-4 mr-2" /> Imagem
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => triggerFileInput('doc')}>
              <FileText className="h-4 w-4 mr-2" /> PDF / Documento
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
            placeholder={pendingFile ? 'Legenda (opcional)...' : 'Mensagem... (Shift+Enter para nova linha)'}
            rows={1}
            disabled={disabled}
            className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 max-h-[120px]"
          />
          {showCounter && (
            <span className={`absolute right-2 bottom-1.5 text-[10px] ${charCount >= MAX_CHARS ? 'text-destructive' : 'text-muted-foreground'}`}>
              {charCount}/{MAX_CHARS}
            </span>
          )}
        </div>

        {/* Send button */}
        <Button
          size="icon"
          className="h-9 w-9 flex-shrink-0"
          onClick={handleSend}
          disabled={disabled || (!text.trim() && !pendingFile)}
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
