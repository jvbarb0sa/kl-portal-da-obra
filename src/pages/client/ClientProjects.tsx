import { useProjectStore } from '@/stores/projectStore';
import { useChecklistStore } from '@/stores/checklistStore';
import { ProjectCard } from '@/components/ProjectCard';
import { Button } from '@/components/ui/button';

const ClientProjects = () => {
  const { projects } = useProjectStore();
  useChecklistStore();

  return (
    <div className="p-4 md:p-7 max-w-[1200px]">
      <div className="mb-6">
        <h1 className="text-[22px] font-bold text-foreground tracking-tight">Minhas Obras</h1>
        <p className="text-[13px] text-muted-foreground mt-1">
          {projects.length} {projects.length === 1 ? 'obra vinculada' : 'obras vinculadas'}
        </p>
      </div>

      {projects.length === 0 ? (
        <p className="text-[13px] text-muted-foreground">Nenhuma obra vinculada ao seu perfil.</p>
      ) : (
        <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))' }}>
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ClientProjects;
