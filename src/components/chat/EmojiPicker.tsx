import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useState } from 'react';

const QUICK_EMOJIS = ['👍', '😂', '😮', '❤️', '🎉', '✅'];

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
  children: React.ReactNode;
}

export function EmojiPicker({ onSelect, children }: EmojiPickerProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        side="top"
        align="center"
        className="w-auto p-1.5 rounded-xl border-none"
        style={{
          background: '#ffffff',
          boxShadow: '0 8px 24px rgba(0,0,0,0.16)',
        }}
      >
        <div className="flex items-center gap-0.5">
          {QUICK_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => {
                onSelect(emoji);
                setOpen(false);
              }}
              className="h-9 w-9 rounded-lg flex items-center justify-center text-[20px] transition-all hover:scale-125 hover:bg-[#f0f2f5]"
            >
              {emoji}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
