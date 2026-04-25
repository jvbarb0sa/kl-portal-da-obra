import { useState } from 'react';
import type { ProjectDocument } from '@/types';
import { StatusBadge } from '@/components/StatusBadge';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@/components/ui/tooltip';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Download, Eye, FileImage, FileText, FileType2, Map, Ruler, Trash2 } from 'lucide-react';
import { useDeleteDocument } from '@/hooks/useSupabaseMutations';

interface DocumentListProps {
  documents: ProjectDocument[];
  className?: string;
  canDelete?: boolean;
}

function isImageUrl(url: string) {
  return url.startsWith('blob:') || /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(url);
}

function getDocumentVisual(doc: ProjectDocument) {
  const name = doc.name.toLowerCase();
  const isPlan = /planta|projeto|layout|as built|diagrama|unifilar|dwg|cad/.test(name);
  const isPdf = /\.pdf($|\?)/i.test(doc.url) || name.endsWith('.pdf');

  if (isImageUrl(doc.url) && doc.url !== '#') {
    return { icon: FileImage, label: 'Imagem', tone: 'bg-primary/10 text-primary' };
  }

  if (isPlan || doc.type === 'technical') {
    return { icon: isPlan ? Ruler : Map, label: 'Planta', tone: 'bg-accent/70 text-accent-foreground' };
  }

  if (isPdf || doc.type === 'contract' || doc.type === 'report') {
    return { icon: FileType2, label: isPdf ? 'PDF' : 'Documento', tone: 'bg-secondary text-secondary-foreground' };
  }

  return { icon: FileText, label: 'Arquivo', tone: 'bg-muted text-muted-foreground' };
}

export function DocumentList({ documents, className, canDelete = true }: DocumentListProps) {
  const [previewDoc, setPreviewDoc] = useState<ProjectDocument | null>(null);
  const [deleteDoc, setDeleteDoc] = useState<ProjectDocument | null>(null);
  const deleteMutation = useDeleteDocument();

  if (!documents.length) {
    return (
      <div className={cn('text-center py-12 text-muted-foreground text-sm', className)}>
        Nenhum documento disponível.
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className={cn('divide-y divide-border', className)}>
        {documents.map((doc) => (
          <div
            key={doc.id}
            className="flex flex-col gap-3 px-4 py-4 hover:bg-muted/40 transition-colors duration-150 sm:flex-row sm:items-center sm:px-5"
          >
            <div className="relative h-24 w-full overflow-hidden rounded-[6px] border border-border bg-muted sm:h-16 sm:w-24 sm:shrink-0">
              {isImageUrl(doc.url) && doc.url !== '#' ? (
                <img src={doc.url} alt={doc.name} className="h-full w-full object-cover" loading="lazy" />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-card">
                  {(() => {
                    const visual = getDocumentVisual(doc);
                    const Icon = visual.icon;
                    return <Icon className="h-7 w-7 text-muted-foreground" />;
                  })()}
                </div>
              )}
              {(() => {
                const visual = getDocumentVisual(doc);
                const Icon = visual.icon;
                return (
                  <div className={cn('absolute left-2 top-2 flex items-center gap-1 rounded-[6px] px-2 py-1 text-[10px] font-semibold', visual.tone)}>
                    <Icon className="h-3 w-3" />
                    {visual.label}
                  </div>
                );
              })()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">{doc.name}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <StatusBadge status={doc.type} />
                {doc.size && <span className="text-xs text-muted-foreground font-mono-data">{doc.size}</span>}
                <span className="text-xs text-muted-foreground">·</span>
                <span className="text-xs text-muted-foreground font-mono-data">
                  {format(new Date(doc.uploadedAt), 'dd/MM/yyyy')}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setPreviewDoc(doc)}
                    className="h-8 w-8 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Visualizar</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <a
                    href={doc.url}
                    download={doc.name}
                    className="h-8 w-8 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  >
                    <Download className="h-4 w-4" />
                  </a>
                </TooltipTrigger>
                <TooltipContent>Baixar</TooltipContent>
              </Tooltip>
              {canDelete && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={() => setDeleteDoc(doc)}
                      className="h-8 w-8 rounded-md flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>Excluir</TooltipContent>
                </Tooltip>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Preview Dialog */}
      <Dialog open={!!previewDoc} onOpenChange={(open) => { if (!open) setPreviewDoc(null); }}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="truncate">{previewDoc?.name}</DialogTitle>
          </DialogHeader>
          <div className="flex-1 min-h-0 overflow-auto rounded-md bg-muted/30">
            {previewDoc && isImageUrl(previewDoc.url) ? (
              <img
                src={previewDoc.url}
                alt={previewDoc.name}
                className="w-full h-auto max-h-[70vh] object-contain mx-auto"
              />
            ) : previewDoc ? (
              <iframe
                src={previewDoc.url}
                title={previewDoc.name}
                className="w-full h-[70vh] border-0 rounded-md"
              />
            ) : null}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!deleteDoc} onOpenChange={(open) => { if (!open) setDeleteDoc(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir documento</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir <span className="font-medium text-foreground">{deleteDoc?.name}</span>? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                disabled={deleteMutation.isPending}
                onClick={(e) => {
                  e.preventDefault();
                  if (!deleteDoc) return;
                  deleteMutation.mutate(
                    { 
                      id: deleteDoc.id, 
                      url: deleteDoc.url,
                      name: deleteDoc.name,
                      type: deleteDoc.type,
                      projectId: deleteDoc.projectId,
                    },
                    { onSuccess: () => setDeleteDoc(null) }
                  );
                }}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
              {deleteMutation.isPending ? 'Excluindo...' : 'Excluir'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </TooltipProvider>
  );
}
