import { Checkbox } from '@/components/ui/checkbox';
import { getTeamMembers } from '@/stores/teamStore';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface AttendeeSelectorProps {
  selected: string[];
  onChange: (ids: string[]) => void;
  className?: string;
}

export function AttendeeSelector({ selected, onChange, className }: AttendeeSelectorProps) {
  const members = getTeamMembers();

  function toggle(id: string) {
    onChange(
      selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]
    );
  }

  if (members.length === 0) {
    return (
      <p className="text-xs text-muted-foreground py-2">
        Nenhum membro cadastrado na equipe.
      </p>
    );
  }

  return (
    <ScrollArea className={cn('max-h-40', className)}>
      <div className="space-y-1">
        {members.map((m) => (
          <label
            key={m.id}
            className="flex items-center gap-3 rounded-md px-2 py-1.5 cursor-pointer hover:bg-accent/40 transition-colors"
          >
            <Checkbox
              checked={selected.includes(m.id)}
              onCheckedChange={() => toggle(m.id)}
            />
            <div className="flex items-center gap-2 min-w-0">
              <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <span className="text-[10px] font-semibold text-primary">
                  {m.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-sm text-foreground truncate">{m.name}</p>
                <p className="text-[10px] text-muted-foreground truncate">{m.role}</p>
              </div>
            </div>
          </label>
        ))}
      </div>
    </ScrollArea>
  );
}
