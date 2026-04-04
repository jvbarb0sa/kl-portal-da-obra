import { motion } from 'framer-motion';
import { useProjectStore } from '@/stores/projectStore';
import { DocumentList } from '@/components/DocumentList';
import { PageHero, HeroStatChip } from '@/components/PageHero';
import { AddDocumentDialog } from '@/components/AddDocumentDialog';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { FileDown, FolderOpen, Upload } from 'lucide-react';

const heroMotion = {
  initial: { opacity: 0, y: -10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

const contentMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, delay: 0.15, ease: 'easeOut' } },
};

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
      <motion.div {...heroMotion}>
        <PageHero title="Documentos" subtitle="Biblioteca operacional dos seus projetos" icon={<FolderOpen />}>
          <div className="flex items-center gap-3">
            <HeroStatChip label="Docs" value={clientDocuments.length} icon={<FileDown />} />
            <Button size="sm" onClick={() => setOpen(true)} className="gap-2">
              <Upload className="h-4 w-4" />
              Enviar
            </Button>
          </div>
        </PageHero>
      </motion.div>

      <motion.div {...contentMotion} className="space-y-6">
        {/* Filter tabs */}
        <div className="flex gap-1 p-1 bg-muted/60 rounded-[6px] w-max">
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-3.5 py-1.5 text-[12px] rounded-[6px] font-medium transition-colors whitespace-nowrap ${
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

        {/* Document list */}
        {filtered.length === 0 && clientDocuments.length === 0 ? (
          <div className="surface-primary flex flex-col items-center justify-center py-20 text-center">
            <div className="h-14 w-14 rounded-[6px] bg-muted flex items-center justify-center mb-4">
              <FolderOpen className="h-6 w-6 text-muted-foreground/30" />
            </div>
            <h3 className="text-[15px] font-semibold text-foreground mb-1">Nenhum documento disponível</h3>
            <p className="text-[13px] text-muted-foreground/60 max-w-[380px]">
              Os documentos do seu projeto aparecerão aqui quando forem enviados pela equipe KL.
            </p>
          </div>
        ) : (
          <>
            <div className="surface-primary overflow-hidden">
              <DocumentList documents={filtered} />
            </div>
            {filtered.length > 0 && filtered.length <= 3 && (
              <div className="flex items-center gap-3 bg-muted/40 border border-border/50 rounded-[6px] px-5 py-4 mt-4">
                <div className="h-9 w-9 rounded-[6px] bg-primary/8 flex items-center justify-center shrink-0">
                  <Upload className="h-4 w-4 text-primary/70" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-medium text-foreground">Precisa enviar um documento?</p>
                  <p className="text-[12px] text-muted-foreground/60">Clique em "Enviar" para fazer upload de contratos, projetos ou relatórios.</p>
                </div>
              </div>
            )}
          </>
        )}
      </motion.div>

      <AddDocumentDialog
        open={open}
        onOpenChange={setOpen}
        projectId={clientProjects[0]?.id || ''}
      />
    </div>
  );
};

export default ClientDocuments;
