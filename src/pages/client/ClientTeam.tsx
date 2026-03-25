import { getStoreProjects, getStoreStages } from '@/stores/projectStore';
import { useTeamStore } from '@/stores/teamStore';
import { usePresence } from '@/hooks/usePresence';
import { useAuth } from '@/components/AuthProvider';
import { StatusBadge } from '@/components/StatusBadge';
import { Mail, Phone, MessageCircle, UserCheck, Briefcase } from 'lucide-react';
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

  return (
    <div className="p-4 md:p-7 max-w-[1200px]">
      <div className="mb-6">
        <h1 className="text-[22px] font-bold text-foreground" style={{ letterSpacing: '-0.3px' }}>Técnicos</h1>
        <p className="text-[13px] text-muted-foreground mt-1">{clientTeam.length} profissionais envolvidos nos seus projetos</p>
      </div>

      {/* Active on-site now */}
      {activeMembers.length > 0 && (
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <div className="h-2 w-2 rounded-full bg-status-success animate-pulse" />
            <p className="text-xs font-semibold uppercase tracking-wider text-status-success">
              Ativos na obra agora
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeMembers.map(member => (
              <TeamCard
                key={member.id}
                member={member}
                stages={clientStages}
                projects={projects}
                isActive
                isOnline={onlineUsers.has(member.id)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Others */}
      {otherMembers.length > 0 && (
        <div>
          {activeMembers.length > 0 && (
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Demais profissionais
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {otherMembers.map(member => (
              <TeamCard
                key={member.id}
                member={member}
                stages={clientStages}
                projects={projects}
                isActive={false}
                isOnline={onlineUsers.has(member.id)}
              />
            ))}
          </div>
        </div>
      )}

      {clientTeam.length === 0 && (
        <div className="text-center py-16">
          <div className="h-14 w-14 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4">
            <Briefcase className="h-6 w-6 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium text-foreground mb-1">Nenhum técnico atribuído</p>
          <p className="text-xs text-muted-foreground">Os profissionais aparecerão aqui quando forem atribuídos às etapas.</p>
        </div>
      )}
    </div>
  );
};

function TeamCard({ member, stages, projects, isActive, isOnline }: {
  member: any;
  stages: any[];
  projects: any[];
  isActive: boolean;
  isOnline: boolean;
}) {
  const memberStages = stages.filter(s => s.leaderId === member.id || s.memberIds.includes(member.id));
  const activeStage = memberStages.find(s => s.status === 'in_progress');
  const activeProject = activeStage ? projects.find(p => p.id === activeStage.projectId) : null;

  return (
    <div className={cn(
      'panel p-4 md:p-5 transition-all',
      isActive && 'ring-1 ring-status-success/30'
    )}>
      <div className="flex items-start gap-3 md:gap-4 mb-3">
        <div className={cn(
          'relative h-11 w-11 rounded-xl flex items-center justify-center shrink-0',
          isActive ? 'bg-status-success/10' : 'bg-primary/10'
        )}>
          <span className={cn(
            'font-mono-data text-sm font-semibold',
            isActive ? 'text-status-success' : 'text-primary'
          )}>
            {member.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
          </span>
          {/* Online presence dot */}
          {isOnline && (
            <div className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-status-success border-2 border-card" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-semibold text-foreground">{member.name}</p>
            {isOnline && (
              <span className="text-[10px] text-status-success font-medium">online</span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">{member.role}</p>
          {isActive && activeStage && (
            <p className="text-[11px] text-status-success font-medium mt-0.5">
              {activeProject?.name} — {activeStage.name}
            </p>
          )}
        </div>
      </div>

      {/* Contact buttons */}
      <div className="flex gap-2 mb-3">
        <a
          href={`mailto:${member.email}`}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-2.5 py-1.5 rounded-md bg-muted/50 hover:bg-muted"
        >
          <Mail className="h-3 w-3" /> Email
        </a>
        <a
          href={`https://wa.me/?text=Olá ${member.name}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-2.5 py-1.5 rounded-md bg-muted/50 hover:bg-muted"
        >
          <MessageCircle className="h-3 w-3" /> WhatsApp
        </a>
      </div>

      {/* Stages */}
      {memberStages.length > 0 && (
        <div className="border-t border-border pt-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            Responsabilidades ({memberStages.length})
          </p>
          <div className="space-y-1.5">
            {memberStages.map((stage) => {
              const project = projects.find((p: any) => p.id === stage.projectId);
              const isLeader = stage.leaderId === member.id;
              return (
                <div key={stage.id} className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex items-center gap-1.5">
                    {isLeader && <UserCheck className="h-3 w-3 text-primary shrink-0" />}
                    <div className="min-w-0">
                      <p className="text-xs text-foreground truncate">{stage.name}</p>
                      <p className="text-[10px] text-muted-foreground truncate">{project?.name}</p>
                    </div>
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
}

export default ClientTeam;
