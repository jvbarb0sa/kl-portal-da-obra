import { motion } from 'framer-motion';
import { useProjectStore } from '@/stores/projectStore';
import { DocumentList } from '@/components/DocumentList';
import { PageHero, HeroStatChip } from '@/components/PageHero';
import { PageSkeleton } from '@/components/PageSkeleton';
import { AddDocumentDialog } from '@/components/AddDocumentDialog';
import { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FileDown, FolderOpen, Upload, Search, FileText } from 'lucide-react';

const container = {
  animate: { transition: { staggerChildren: 0.06 } },
};
const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: 'easeOut' } },
};

const ClientDocuments = () => {
  const { documents, projects } = useProjectStore();
  const clientProjects = projects;
  const clientProjectIds = clientProjects.map(p => p.id);
  const clientDocuments = documents.filter(d => clientProjectIds.includes(d.projectId));
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 120);
    return () => clearTimeout(t);
  }, []);

  const [filter, setFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);

  const types = ['all', 'contract', 'technical', 'report', 'photo', 'other'] as const;
  const typeLabels: Record<string, string> = { all: 'Todos', contract: 'Contratos', technical: 'Técnicos', report: 'Relatórios', photo: 'Fotos', other: 'Outros' };
  const typeCounts: Record<string, number> = {
    all: clientDocuments.length,
    contract: clientDocuments.filter(d => d.type === 'contract').length,
    technical: clientDocuments.filter(d => d.type === 'technical').length,
    report: clientDocuments.filter(d => d.type === 'report').length,
    photo: clientDocuments.filter(d => d.type === 'photo').length,
    other: clientDocuments.filter(d => d.type === 'other').length,
  };

  // Only show tabs that have documents (plus "all")
  const visibleTypes = types.filter(t => t === 'all' || typeCounts[t] > 0);

  const filtered = useMemo(() => {
    let docs = filter === 'all' ? clientDocuments : clientDocuments.filter(d => d.type === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      docs = docs.filter(d => d.name.toLowerCase().includes(q));
    }
    return docs;
  }, [clientDocuments, filter, search]);

  if (!ready) return <PageSkeleton variant="table" />;

  return (
    <div className="p-5 md:p-8 space-y-6">
      <motion.div {...fadeUp}>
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

      <motion.div variants={container} initial="initial" animate="animate" className="space-y-4">
        {/* Search + Filter row */}
        <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Buscar documento…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 h-9 text-[13px] bg-card border-border placeholder:text-muted-foreground"
            />
          </div>
          <div className="flex gap-1 p-1 bg-muted border border-border rounded-[6px] w-max overflow-x-auto">
            {visibleTypes.map((t) => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`px-3.5 py-1.5 text-[12px] rounded-[6px] font-medium transition-all whitespace-nowrap active:scale-[0.97] ${
                  filter === t
                    ? 'bg-card text-foreground border border-border'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {typeLabels[t]}
                <span className="ml-1 tabular-nums text-[10px] text-muted-foreground">{typeCounts[t]}</span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Document list or empty state */}
        <motion.div variants={fadeUp}>
          {filtered.length === 0 ? (
            <div className="border border-dashed border-border rounded-[6px] flex flex-col items-center justify-center py-20 text-center">
              <div className="h-14 w-14 rounded-[6px] bg-primary/5 flex items-center justify-center mb-4">
                <FileText className="h-7 w-7 text-primary/30" />
              </div>
              <h3 className="text-[15px] font-semibold text-foreground mb-1">
                {search || filter !== 'all' ? 'Nenhum documento encontrado' : 'Nenhum documento disponível'}
              </h3>
              <p className="text-[13px] text-muted-foreground/60 max-w-[380px]">
                {search || filter !== 'all'
                  ? 'Tente alterar os filtros ou a busca para encontrar o que procura.'
                  : 'Os documentos do seu projeto aparecerão aqui quando forem enviados pela equipe.'}
              </p>
            </div>
          ) : (
            <>
              <div className="surface-primary overflow-hidden">
                <DocumentList documents={filtered} canDelete={false} />
              </div>
              {filtered.length > 0 && filtered.length <= 3 && clientDocuments.length <= 3 && (
                <div className="flex items-center gap-3 bg-card border border-border rounded-[6px] px-5 py-4 mt-4">
                  <div className="h-9 w-9 rounded-[6px] bg-primary/10 flex items-center justify-center shrink-0">
                    <Upload className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-foreground">Precisa enviar um documento?</p>
                    <p className="text-[12px] text-muted-foreground">Clique em "Enviar" para fazer upload de contratos, projetos ou relatórios.</p>
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>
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
