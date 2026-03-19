import { useProjectStore, addDocument } from '@/stores/projectStore';
import { getStoreProjects } from '@/stores/projectStore';
import { DocumentList } from '@/components/DocumentList';
import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Upload, FileText, Image as ImageIcon } from 'lucide-react';
import type { DocumentType } from '@/types';

const clientProjectIds = getStoreProjects().filter(p => p.clientId === 'c1').map(p => p.id);
const clientProjects = getStoreProjects().filter(p => p.clientId === 'c1');

const ClientDocuments = () => {
  const { documents } = useProjectStore();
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
  const typeLabels: Record<string, string> = {
    all: 'Todos',
    contract: 'Contratos',
    technical: 'Técnicos',
    report: 'Relatórios',
  };

  const filtered = filter === 'all'
    ? clientDocuments
    : clientDocuments.filter(d => d.type === filter);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setName(f.name);
    if (f.type.startsWith('image/')) {
      setPreview(URL.createObjectURL(f));
    } else {
      setPreview(null);
    }
  }

  function handleSubmit() {
    if (!file || !name || !projectId) return;
    addDocument({ projectId, name, type, file });
    toast({ title: 'Documento enviado', description: name });
    resetAndClose();
  }

  function resetAndClose() {
    setFile(null);
    setPreview(null);
    setName('');
    setType('technical');
    setOpen(false);
  }

  return (
    <div className="p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">Documentos</h1>
          <p className="text-sm text-muted-foreground mt-1">{clientDocuments.length} documentos disponíveis</p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Upload className="h-4 w-4 mr-1.5" /> Enviar Documento
        </Button>
      </div>

      {/* Filter */}
      <div className="flex gap-1 p-1 bg-muted rounded-md mb-6 w-fit">
        {types.map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`px-3 py-1.5 text-sm rounded-sm font-medium transition-colors ${
              filter === t
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {typeLabels[t]}
          </button>
        ))}
      </div>

      <div className="panel">
        <DocumentList documents={filtered} />
      </div>

      <Dialog open={open} onOpenChange={(v) => { if (!v) resetAndClose(); else setOpen(true); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Enviar Documento</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* File input */}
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

            {/* Preview */}
            {file && (
              <div className="flex items-center gap-3 p-3 rounded-md bg-muted/60">
                {preview ? (
                  <img src={preview} alt="preview" className="h-16 w-16 rounded-md object-cover" />
                ) : (
                  <div className="h-16 w-16 rounded-md bg-muted flex items-center justify-center">
                    <FileText className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {file.size < 1024 * 1024
                      ? `${(file.size / 1024).toFixed(0)} KB`
                      : `${(file.size / (1024 * 1024)).toFixed(1)} MB`}
                  </p>
                </div>
              </div>
            )}

            {/* Name */}
            <div>
              <Label>Nome do documento</Label>
              <Input className="mt-1.5" value={name} onChange={e => setName(e.target.value)} />
            </div>

            {/* Type */}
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

            {/* Project */}
            <div>
              <Label>Projeto</Label>
              <Select value={projectId} onValueChange={setProjectId}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {clientProjects.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={resetAndClose}>Cancelar</Button>
            <Button onClick={handleSubmit} disabled={!file || !name}>Enviar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ClientDocuments;
