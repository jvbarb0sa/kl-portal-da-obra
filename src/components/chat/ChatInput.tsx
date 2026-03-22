import { useState, useRef, KeyboardEvent } from 'react';
import { Send, Paperclip, X, FileText, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

interface ChatInputProps {
  onSend: (content: string) => void;
  disabled?: boolean;
}

const MAX_CHARS = 1000;

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [text, setText] = useState('');
  const [filePreview, setFilePreview] = useState<{ name: string; type: string } | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const charCount = text.length;
  const showCounter = charCount >= 900;

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed && !filePreview) return;
    onSend(trimmed);
    setText('');
    setFilePreview(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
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
    // Auto-resize
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  };

  const handleFileSelect = (type: string) => {
    // Mock file selection
    setFilePreview({
      name: type === 'image' ? 'foto-obra.jpg' : 'documento.pdf',
      type,
    });
  };

  return (
    <div className="border-t border-border bg-card px-4 py-3">
      {/* File preview */}
      {filePreview && (
        <div className="flex items-center gap-2 mb-2 p-2 bg-muted rounded-md">
          {filePreview.type === 'image' ? (
            <ImageIcon className="h-4 w-4 text-primary" />
          ) : (
            <FileText className="h-4 w-4 text-destructive" />
          )}
          <span className="text-sm text-foreground flex-1 truncate">{filePreview.name}</span>
          <button onClick={() => setFilePreview(null)} className="text-muted-foreground hover:text-foreground">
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
            <DropdownMenuItem onClick={() => handleFileSelect('image')}>
              <ImageIcon className="h-4 w-4 mr-2" /> Imagem
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleFileSelect('pdf')}>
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
            placeholder="Mensagem... (Shift+Enter para nova linha)"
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
          disabled={disabled || (!text.trim() && !filePreview)}
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
