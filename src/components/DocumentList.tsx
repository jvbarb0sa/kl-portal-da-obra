import { useState } from 'react';
import type { ProjectDocument } from '@/types';
import { StatusBadge } from '@/components/StatusBadge';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@/components/ui/tooltip';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { DownloadSimple, Eye, FileText } from '@phosphor-icons/react';

interface DocumentListProps {
  documents: ProjectDocument[];
  className?: string;
}

function isImageUrl(url: string) {
  return url.startsWith('blob:') || /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(url);
}

function isPdfUrl(url: string) {
  return /\.pdf$/i.test(url);
}

export function DocumentList({ documents, className }: DocumentListProps) {
  const [previewDoc, setPreviewDoc] = useState<ProjectDocument | null>(null);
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
            className="flex items-center gap-4 px-5 py-3.5 hover:bg-muted/40 transition-colors duration-150"
          >
            <div className="h-9 w-9 rounded-md bg-muted flex items-center justify-center shrink-0 overflow-hidden">
              {isImageUrl(doc.url) && doc.url !== '#' ? (
                <img src={doc.url} alt={doc.name} className="h-9 w-9 object-cover rounded-md" />
              ) : (
                <FileText className="h-4 w-4 text-muted-foreground" />
              )}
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
                    <DownloadSimple className="h-4 w-4" />
                  </a>
                </TooltipTrigger>
                <TooltipContent>Baixar</TooltipContent>
              </Tooltip>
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
    </TooltipProvider>
  );
}