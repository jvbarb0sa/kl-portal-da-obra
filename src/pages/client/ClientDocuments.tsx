import { useProjectStore } from '@/stores/projectStore';
import { useAddDocument } from '@/hooks/useSupabaseMutations';
import { DocumentList } from '@/components/DocumentList';
import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Upload, FileText, Loader2, FolderOpen } from 'lucide-react';
import type { DocumentType } from '@/types';

const ClientDocuments = () => {
  const { documents, projects } = useProjectStore();
  const clientProjects = projects;
  const clientProjectIds = clientProjects.map(p => p.id);
  const clientDocuments = documents.filter(d => clientProjectIds.includes(d.projectId));

  const [filter, setFilter] = useState<string>('all');
  const [open, setOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [type, setType] = useState<DocumentType>('technical');
  const [projectId, setProjectId] = useState(clientProjects[0]?.id || '');
  const fileRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const types = ['all', 'contract', 'technical', 'report'] as const;
  const typeLabels: Record<string, string> = { all: 'Todos', contract: 'Contratos', technical: 'Técnicos', report: 'Relatórios' };

  const filtered = filter === 'all' ? clientDocuments : clientDocuments.filter(d => d.type === filter);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f); setName(f.name);
    setPreview(f.type.startsWith('image/') ? URL.createObjectURL(f) : null);
  }

  const addDocumentMutation = useAddDocument();

  function handleSubmit() {
    if (!file || !name || !projectId) return;
    addDocumentMutation.mutate({ projectId, name, type, file }, {
      onSuccess: () => {
        toast({ title: 'Documento enviado', description: name });
        resetAndClose();
      },
    });
  }

  function resetAndClose() { setFile(null); setPreview(null); setName(''); setType('technical'); setOpen(false); }

  return (
    <div className="p-4 md:p-7 max-w-[1200px]">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold text-foreground" style={{ letterSpacing: '-0.3px' }}>Documentos</h1>
          <p className="text-[13px] text-muted-foreground mt-1">{clientDocuments.length} documentos disponíveis</p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)} className="gap-1.5">
          <Upload className="h-4 w-4" />
          <span className="hidden sm:inline">Enviar Documento</span>
          <span className="sm:hidden">Enviar</span>
        </Button>
      </div>
      <div className="border-b border-border mb-6" />

      {/* Filter tabs */}
      <div className="overflow-x-auto -mx-4 px-4 md:mx-0 md:px-0 mb-5">
        <div className="flex gap-1 p-1 bg-muted rounded-lg w-max">
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-3.5 py-1.5 text-[13px] rounded-md font-medium transition-colors whitespace-nowrap ${
                filter === t
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {typeLabels[t]}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 && clientDocuments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="h-12 w-12 rounded-xl border border-border flex items-center justify-center mb-4">
            <FolderOpen className="h-6 w-6 text-muted-foreground/40" />
          </div>
          <h3 className="text-[15px] font-semibold text-foreground mb-1.5">Nenhum documento disponível ainda</h3>
          <p className="text-[13px] text-muted-foreground max-w-[380px] leading-relaxed">
            Os documentos do seu projeto aparecerão aqui quando forem enviados pela equipe KL.
          </p>
        </div>
      ) : (
        <div className="panel overflow-hidden">
          <DocumentList documents={filtered} />
        </div>
      )}

      <Dialog open={open} onOpenChange={(v) => { if (!v) resetAndClose(); else setOpen(true); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Enviar Documento</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Arquivo</Label>
              <input
                ref={fileRef}
                type="file"
                accept="image/*,.pdf,.doc,.docx,.xls,.xlsx"
                onChange={handleFileChange}
                className="mt-1.5 block w-full text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-primary-foreground hover:file:bg-primary/90 cursor-pointer"
              />
            </div>
            {file && (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/60">
                {preview ? (
                  <img src={preview} alt="preview" className="h-14 w-14 rounded-lg object-cover" />
                ) : (
                  <div className="h-14 w-14 rounded-lg bg-muted flex items-center justify-center">
                    <FileText className="h-5 w-5 text-muted-foreground" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-[13px] font-medium truncate">{file.name}</p>
                  <p className="text-[12px] text-muted-foreground">
                    {file.size < 1024 * 1024 ? `${(file.size / 1024).toFixed(0)} KB` : `${(file.size / (1024 * 1024)).toFixed(1)} MB`}
                  </p>
                </div>
              </div>
            )}
            <div><Label>Nome do documento</Label><Input className="mt-1.5" value={name} onChange={e => setName(e.target.value)} /></div>
            <div>
              <Label>Tipo</Label>
              <Select value={type} onValueChange={v => setType(v as DocumentType)}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="contract">Contrato</SelectItem>
                  <SelectItem value="technical">Técnico</SelectItem>
                  <SelectItem value="report">Relatório</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Projeto</Label>
              <Select value={projectId} onValueChange={setProjectId}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {clientProjects.map(p => (<SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={resetAndClose}>Cancelar</Button>
            <Button onClick={handleSubmit} disabled={!file || !name || addDocumentMutation.isPending}>
              {addDocumentMutation.isPending && <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />}
              Enviar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ClientDocuments;