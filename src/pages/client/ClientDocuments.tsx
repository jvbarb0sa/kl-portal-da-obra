import { documents, projects } from '@/data/mock';
import { DocumentList } from '@/components/DocumentList';
import { useState } from 'react';

// Client c1's documents
const clientProjectIds = projects.filter(p => p.clientId === 'c1').map(p => p.id);
const clientDocuments = documents.filter(d => clientProjectIds.includes(d.projectId));

const ClientDocuments = () => {
  const [filter, setFilter] = useState<string>('all');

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

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-display text-xl font-semibold text-foreground tracking-tight">Documentos</h1>
        <p className="text-sm text-muted-foreground mt-1">{clientDocuments.length} documentos disponíveis</p>
      </div>

      {/* Filter */}
      <div className="flex gap-1 p-1 bg-muted rounded-md mb-6 w-fit">
        {types.map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={`px-3 py-1.5 text-sm rounded-sm font-medium transition-colors ${
              filter === type
                ? 'bg-card text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {typeLabels[type]}
          </button>
        ))}
      </div>

      <div className="panel">
        <DocumentList documents={filtered} />
      </div>
    </div>
  );
};

export default ClientDocuments;
