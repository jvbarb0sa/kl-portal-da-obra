import { getStoreProjects, getStoreStages } from '@/stores/projectStore';
import { useTeamStore } from '@/stores/teamStore';
import { StatusBadge } from '@/components/StatusBadge';
import { Mail } from 'lucide-react';

const ClientTeam = () => {
  const { members } = useTeamStore();
  const projects = getStoreProjects();
  const stages = getStoreStages();

  // RLS already scopes projects — use all returned projects
  const clientProjectIds = projects.map(p => p.id);
  const clientStages = stages.filter(s => clientProjectIds.includes(s.projectId));

  const involvedMemberIds = new Set<string>();
  clientStages.forEach(s => {
    involvedMemberIds.add(s.leaderId);
    s.memberIds.forEach(id => involvedMemberIds.add(id));
  });

  const clientTeam = members.filter(m => involvedMemberIds.has(m.id));

  return (
    <div className="p-4 md:p-7 max-w-[1200px]">
      <div className="mb-6">
        <h1 className="text-[22px] font-bold text-foreground" style={{ letterSpacing: '-0.3px' }}>Técnicos</h1>
        <p className="text-[13px] text-muted-foreground mt-1">{clientTeam.length} profissionais envolvidos nos seus projetos</p>
      </div>
      <div className="border-b border-border mb-6" />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
        {clientTeam.map((member) => {
          const memberStages = clientStages.filter(s => s.leaderId === member.id || s.memberIds.includes(member.id));

          return (
            <div key={member.id} className="panel p-4 md:p-5">
              <div className="flex items-start gap-3 md:gap-4 mb-3 md:mb-4">
                <div className="h-10 w-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                  <span className="font-mono-data text-sm font-medium text-primary">
                    {member.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">{member.name}</p>
                  <p className="text-xs text-muted-foreground">{member.role}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3 md:mb-4">
                <Mail className="h-3 w-3" />
                <span className="truncate">{member.email}</span>
              </div>

              {memberStages.length > 0 && (
                <div className="border-t border-border pt-3">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">
                    Etapas ({memberStages.length})
                  </p>
                  <div className="space-y-2">
                    {memberStages.map((stage) => {
                      const project = projects.find(p => p.id === stage.projectId);
                      return (
                        <div key={stage.id} className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-xs text-foreground truncate">{stage.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{project?.name}</p>
                          </div>
                          <StatusBadge status={stage.status} className="text-[10px] shrink-0" />
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ClientTeam;
