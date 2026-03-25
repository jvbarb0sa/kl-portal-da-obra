import { getStoreProjects, getStoreStages } from '@/stores/projectStore';
import { useTeamStore } from '@/stores/teamStore';
import { usePresence } from '@/hooks/usePresence';
import { useAuth } from '@/components/AuthProvider';
import { StatusBadge } from '@/components/StatusBadge';
import { Mail, UserCheck, Briefcase, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

const ClientTeam = () => {
  const { members } = useTeamStore();
  const { user } = useAuth();
  const onlineUsers = usePresence(user?.id);
  const projects = getStoreProjects();
  const stages = getStoreStages();

  const clientProjectIds = projects.map(p => p.id);
  const clientStages = stages.filter(s => clientProjectIds.includes(s.projectId));

  const activeStages = clientStages.filter(s => s.status === 'in_progress');
  const activeLeaderIds = new Set(activeStages.map(s => s.leaderId));

  const involvedMemberIds = new Set<string>();
  clientStages.forEach(s => {
    involvedMemberIds.add(s.leaderId);
    s.memberIds.forEach(id => involvedMemberIds.add(id));
  });

  const clientTeam = members.filter(m => involvedMemberIds.has(m.id));
  const activeMembers = clientTeam.filter(m => activeLeaderIds.has(m.id));
  const otherMembers = clientTeam.filter(m => !activeLeaderIds.has(m.id));
  const onlineCount = clientTeam.filter(m => onlineUsers.has(m.id)).length;

  return (
    <div className="p-5 md:p-8 max-w-[1100px] space-y-5">
      {/* Hero */}
      <div className="surface-hero px-6 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-title">Equipe Técnica</h1>
            <p className="page-subtitle">Profissionais responsáveis pelas suas obras</p>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Users className="h-3.5 w-3.5 text-muted-foreground/40" />
              <span className="text-[12px] text-muted-foreground">
                <span className="font-semibold text-foreground tabular-nums">{clientTeam.length}</span> profissionais
              </span>
            </div>
            {onlineCount > 0 && (
              <>
                <div className="w-px h-5 bg-border/50" />
                <div className="flex items-center gap-1.5">
                  <div className="h-2 w-2 rounded-full bg-status-success animate-pulse" />
                  <span className="text-[12px] text-muted-foreground">
                    <span className="font-semibold text-foreground tabular-nums">{onlineCount}</span> online
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Active now — Primary */}
      {activeMembers.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <div className="h-2 w-2 rounded-full bg-status-success animate-pulse" />
            <p className="section-label text-status-success">Ativos na obra</p>
          </div>
          <div className="surface-primary divide-y divide-border/40">
            {activeMembers.map(member => (
              <TeamRow
                key={member.id}
                member={member}
                stages={clientStages}
                projects={projects}
                isActive
                isOnline={onlineUsers.has(member.id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Others — Support */}
      {otherMembers.length > 0 && (
        <section>
          <p className="section-label mb-3">Demais profissionais</p>
          <div className="surface-support divide-y divide-border/30">
            {otherMembers.map(member => (
              <TeamRow
                key={member.id}
                member={member}
                stages={clientStages}
                projects={projects}
                isActive={false}
                isOnline={onlineUsers.has(member.id)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Empty */}
      {clientTeam.length === 0 && (
        <div className="surface-primary flex flex-col items-center justify-center py-20 text-center">
          <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <Briefcase className="h-6 w-6 text-muted-foreground/30" />
          </div>
          <h3 className="text-[15px] font-semibold text-foreground mb-1">Nenhum técnico atribuído</h3>
          <p className="text-[13px] text-muted-foreground/60 max-w-[340px]">
            Os profissionais aparecerão aqui quando forem atribuídos às etapas dos seus projetos.
          </p>
        </div>
      )}
    </div>
  );
};

function TeamRow({ member, stages, projects, isActive, isOnline }: {
  member: any;
  stages: any[];
  projects: any[];
  isActive: boolean;
  isOnline: boolean;
}) {
  const memberStages = stages.filter(s => s.leaderId === member.id || s.memberIds.includes(member.id));
  const activeStage = memberStages.find(s => s.status === 'in_progress');
  const activeProject = activeStage ? projects.find((p: any) => p.id === activeStage.projectId) : null;

  return (
    <div className="flex items-center gap-4 px-5 py-4">
      {/* Avatar */}
      <div className={cn(
        'relative h-10 w-10 rounded-xl flex items-center justify-center shrink-0',
        isActive ? 'bg-status-success/10' : 'bg-primary/8'
      )}>
        <span className={cn(
          'font-mono-data text-[12px] font-bold',
          isActive ? 'text-status-success' : 'text-primary/70'
        )}>
          {member.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
        </span>
        {isOnline && (
          <div className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-status-success border-2 border-card" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-[13px] font-semibold text-foreground truncate">{member.name}</p>
          {isOnline && <span className="text-[10px] text-status-success font-medium">online</span>}
        </div>
        <p className="text-[11px] text-muted-foreground/60">
          {member.role}
          {isActive && activeStage && activeProject && (
            <span className="text-status-success"> · {activeProject.name}, {activeStage.name}</span>
          )}
        </p>
      </div>

      {/* Responsibilities */}
      <div className="hidden md:flex items-center gap-2">
        {memberStages.slice(0, 2).map(stage => (
          <StatusBadge key={stage.id} status={stage.status} className="text-[9px]" />
        ))}
        {memberStages.length > 2 && (
          <span className="text-[10px] text-muted-foreground/40">+{memberStages.length - 2}</span>
        )}
      </div>

      {/* Contact */}
      <a
        href={`mailto:${member.email}`}
        className="shrink-0 h-8 w-8 rounded-lg bg-muted/40 hover:bg-muted flex items-center justify-center transition-colors"
      >
        <Mail className="h-3.5 w-3.5 text-muted-foreground/50" />
      </a>
    </div>
  );
}

export default ClientTeam;
