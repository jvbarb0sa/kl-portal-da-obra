import { useProjectStore } from '@/stores/projectStore';
import { useChecklistStore, getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { ProjectCard } from '@/components/ProjectCard';
import { PageHero, HeroStatChip } from '@/components/PageHero';
import { Briefcase } from 'lucide-react';

const ClientProjects = () => {
  const { projects } = useProjectStore();
  useChecklistStore();

  const activeProjects = projects.filter(p => !['completed', 'lost'].includes(p.status));
  const completedProjects = projects.filter(p => ['completed', 'lost'].includes(p.status));
  const avgProgress = activeProjects.length > 0
    ? Math.round(activeProjects.reduce((sum, p) => sum + getProjectProgressWithChecklist(p.id), 0) / activeProjects.length)
    : 0;

  return (
    <div className="p-5 md:p-8 space-y-6">
      {/* Hero */}
      <PageHero
        variant="orange"
        title="Minhas Obras"
        subtitle={`${projects.length} ${projects.length === 1 ? 'obra vinculada' : 'obras vinculadas'} à sua conta`}
        icon={<Briefcase />}
      >
        {activeProjects.length > 0 && (
          <div className="flex items-center gap-3">
            <HeroStatChip label="Ativas" value={activeProjects.length} />
            <HeroStatChip label="Progresso" value={`${avgProgress}%`} />
          </div>
        )}
      </PageHero>

      {/* Active Projects — Primary */}
      {activeProjects.length > 0 && (
        <section>
          <p className="section-label mb-3">Em andamento</p>
          <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))' }}>
            {activeProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </section>
      )}

      {/* Completed — Secondary */}
      {completedProjects.length > 0 && (
        <section>
          <p className="section-label mb-3">Concluídas</p>
          <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))' }}>
            {completedProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        </section>
      )}

      {/* Empty */}
      {projects.length === 0 && (
        <div className="surface-primary flex flex-col items-center justify-center py-20 text-center">
          <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <Briefcase className="h-6 w-6 text-muted-foreground/30" />
          </div>
          <h3 className="text-[15px] font-semibold text-foreground mb-1">Nenhuma obra vinculada</h3>
          <p className="text-[13px] text-muted-foreground/60 max-w-[340px]">
            As obras vinculadas à sua conta aparecerão aqui quando forem atribuídas pela equipe KL.
          </p>
        </div>
      )}
    </div>
  );
};

export default ClientProjects;
