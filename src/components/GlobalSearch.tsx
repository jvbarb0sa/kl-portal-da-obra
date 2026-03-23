import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, FolderKanban, Building2 } from 'lucide-react';
import { useProjectStore } from '@/stores/projectStore';
import { useClientStore } from '@/stores/clientStore';

interface GlobalSearchProps {
  basePath: string;
}

export function GlobalSearch({ basePath }: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { projects } = useProjectStore();
  const { clients } = useClientStore();

  const q = query.toLowerCase().trim();
  const matchedProjects = q ? projects.filter(p => p.name.toLowerCase().includes(q)).slice(0, 5) : [];
  const matchedClients = q ? clients.filter(c => c.company.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)).slice(0, 3) : [];
  const hasResults = matchedProjects.length > 0 || matchedClients.length > 0;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const go = (path: string) => {
    navigate(path);
    setQuery('');
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative w-full max-w-[240px]">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
      <input
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        placeholder="Buscar..."
        className="w-full h-[34px] pl-[34px] pr-3 text-[13px] rounded-lg border transition-all duration-150 outline-none"
        style={{
          background: 'hsl(214 20% 97%)',
          borderColor: 'hsl(214 20% 88%)',
          color: 'hsl(220 30% 9%)',
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = 'hsl(220 45% 15%)';
          e.currentTarget.style.background = '#fff';
          e.currentTarget.style.boxShadow = '0 0 0 3px rgba(15,31,61,0.08)';
          setOpen(true);
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = 'hsl(214 20% 88%)';
          e.currentTarget.style.background = 'hsl(214 20% 97%)';
          e.currentTarget.style.boxShadow = 'none';
        }}
      />
      {open && q && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-popover border border-border rounded-lg shadow-lg z-50 overflow-hidden">
          {!hasResults && (
            <p className="text-[12px] text-muted-foreground px-3 py-4 text-center">Nenhum resultado</p>
          )}
          {matchedProjects.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground px-3 pt-2 pb-1">Projetos</p>
              {matchedProjects.map(p => (
                <button
                  key={p.id}
                  onClick={() => go(`${basePath}/projects/${p.id}`)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-[13px] hover:bg-accent/60 transition-colors text-left"
                >
                  <FolderKanban className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <span className="truncate text-foreground">{p.name}</span>
                </button>
              ))}
            </div>
          )}
          {matchedClients.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-wider font-bold text-muted-foreground px-3 pt-2 pb-1">Empresas</p>
              {matchedClients.map(c => (
                <button
                  key={c.id}
                  onClick={() => go(`${basePath}/clients`)}
                  className="w-full flex items-center gap-2 px-3 py-2 text-[13px] hover:bg-accent/60 transition-colors text-left"
                >
                  <Building2 className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <span className="truncate text-foreground">{c.company}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}