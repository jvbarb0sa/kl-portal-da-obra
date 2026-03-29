import { useProjectStore } from '@/stores/projectStore';
import { DocumentList } from '@/components/DocumentList';
import { PageHero, HeroStatChip } from '@/components/PageHero';
import { AddDocumentDialog } from '@/components/AddDocumentDialog';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { FileDown, FolderOpen, Upload } from 'lucide-react';

const ClientDocuments = () => {
  const { documents, projects } = useProjectStore();
  const clientProjects = projects;
  const clientProjectIds = clientProjects.map(p => p.id);
  const clientDocuments = documents.filter(d => clientProjectIds.includes(d.projectId));

  const [filter, setFilter] = useState<string>('all');
  const [open, setOpen] = useState(false);

  const types = ['all', 'contract', 'technical', 'report'] as const;
  const typeLabels: Record<string, string> = { all: 'Todos', contract: 'Contratos', technical: 'Técnicos', report: 'Relatórios' };
  const typeCounts: Record<string, number> = {
    all: clientDocuments.length,
    contract: clientDocuments.filter(d => d.type === 'contract').length,
    technical: clientDocuments.filter(d => d.type === 'technical').length,
    report: clientDocuments.filter(d => d.type === 'report').length,
  };

  const filtered = filter === 'all' ? clientDocuments : clientDocuments.filter(d => d.type === filter);

  return (
    <div className="p-5 md:p-8 space-y-6">
      {/* Hero */}
      <PageHero variant="orange" title="Documentos" subtitle="Biblioteca operacional dos seus projetos" icon={<FolderOpen />}>
        <div className="flex items-center gap-3">
          <HeroStatChip label="Docs" value={clientDocuments.length} icon={<FileDown />} />
          <Button
            size="sm"
            onClick={() => setOpen(true)}
            className="gap-2 bg-white/[0.18] hover:bg-white/[0.28] text-white border-0 transition-all duration-150 hover:scale-[1.03] active:scale-[0.985]"
            style={{
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              border: '1px solid rgba(255,255,255,0.20)',
              borderRadius: 12,
              padding: '10px 20px',
              fontSize: 13,
              fontWeight: 600,
              boxShadow: '0 4px 16px -4px rgba(0,0,0,0.10)',
            }}
          >
            <Upload className="h-4 w-4" />
            Enviar
          </Button>
        </div>
      </PageHero>

      {/* Filter tabs */}
      <div className="flex gap-1 p-1 bg-muted/60 rounded-lg w-max">
        {types.map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`px-3.5 py-1.5 text-[12px] rounded-md font-medium transition-colors whitespace-nowrap ${
              filter === t
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground/60 hover:text-foreground'
            }`}
          >
            {typeLabels[t]}
            <span className="ml-1 tabular-nums text-[10px] text-muted-foreground/40">{typeCounts[t]}</span>
          </button>
        ))}
      </div>

      {/* Primary — Document list */}
      {filtered.length === 0 && clientDocuments.length === 0 ? (
        <div className="surface-primary flex flex-col items-center justify-center py-20 text-center">
          <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <FolderOpen className="h-6 w-6 text-muted-foreground/30" />
          </div>
          <h3 className="text-[15px] font-semibold text-foreground mb-1">Nenhum documento disponível</h3>
          <p className="text-[13px] text-muted-foreground/60 max-w-[380px]">
            Os documentos do seu projeto aparecerão aqui quando forem enviados pela equipe KL.
          </p>
        </div>
      ) : (
        <div className="surface-primary overflow-hidden">
          <DocumentList documents={filtered} />
        </div>
      )}

      <AddDocumentDialog
        open={open}
        onOpenChange={setOpen}
        projectId={clientProjects[0]?.id || ''}
      />
    </div>
  );
};

export default ClientDocuments;
