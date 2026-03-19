import { useState } from 'react';
import { getStoreProjects } from '@/stores/projectStore';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

interface ManageProjectsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  companyId: string;
  currentProjectIds: string[];
  onSave: (projectIds: string[]) => void;
}

export function ManageProjectsDialog({ open, onOpenChange, companyId, currentProjectIds, onSave }: ManageProjectsDialogProps) {
  const [selected, setSelected] = useState<string[]>(currentProjectIds);
  const companyProjects = getStoreProjects().filter((p) => p.clientId === companyId);

  function toggle(pid: string) {
    setSelected((s) => s.includes(pid) ? s.filter((x) => x !== pid) : [...s, pid]);
  }

  function handleSave() {
    onSave(selected);
    onOpenChange(false);
  }

  // Reset when opening
  const [prev, setPrev] = useState(currentProjectIds);
  if (currentProjectIds !== prev) {
    setPrev(currentProjectIds);
    setSelected(currentProjectIds);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Gerenciar Obras Vinculadas</DialogTitle>
        </DialogHeader>
        <div className="space-y-2 py-2">
          <Label>Selecione as obras</Label>
          <div className="space-y-2 max-h-48 overflow-y-auto border border-border rounded-md p-3">
            {companyProjects.length === 0 && (
              <p className="text-xs text-muted-foreground">Nenhuma obra encontrada para esta empresa.</p>
            )}
            {companyProjects.map((p) => (
              <label key={p.id} className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox checked={selected.includes(p.id)} onCheckedChange={() => toggle(p.id)} />
                {p.name}
              </label>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">{selected.length} obra(s) selecionada(s)</p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
