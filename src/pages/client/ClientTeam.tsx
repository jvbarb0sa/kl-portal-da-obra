import { getStoreProjects, getStoreStages } from '@/stores/projectStore';
import { useTeamStore } from '@/stores/teamStore';
import { usePresence } from '@/hooks/usePresence';
import { useAuth } from '@/components/AuthProvider';
import { StatusBadge } from '@/components/StatusBadge';
import { PageHero, HeroStatChip } from '@/components/PageHero';
import { cn } from '@/lib/utils';
import { Briefcase, Mail, Users } from 'lucide-react';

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
    <div className="p-5 md:p-8 space-y-6">
      <PageHero variant="orange" title="Equipe Técnica" subtitle="Profissionais responsáveis pelas suas obras">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Users className="h-3.5 w-3.5" style={{ color: 'rgba(255,255,255,0.50)' }} />
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.70)' }}>
              <span style={{ fontWeight: 700, color: '#ffffff' }} className="tabular-nums">{clientTeam.length}</span> profissionais
            </span>
          </div>
          {onlineCount > 0 && (
            <>
              <div className="w-px h-5" style={{ background: 'rgba(255,255,255,0.20)' }} />
              <div className="flex items-center gap-1.5">
                <div className="h-2 w-2 rounded-full animate-pulse" style={{ background: '#10b981' }} />
                <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.70)' }}>
                  <span style={{ fontWeight: 700, color: '#ffffff' }} className="tabular-nums">{onlineCount}</span> online
                </span>
              </div>
            </>
          )}
        </div>
      </PageHero>

      {activeMembers.length > 0 && (
        <section>
          <div className="flex items-center gap-2 mb-3">
            <div className="h-2 w-2 rounded-full animate-pulse" style={{ background: '#10b981' }} />
            <p style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#10b981' }}>
              Ativos na obra
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeMembers.map(member => (
              <TeamCard key={member.id} member={member} stages={clientStages} projects={projects} isActive isOnline={onlineUsers.has(member.id)} />
            ))}
          </div>
        </section>
      )}

      {otherMembers.length > 0 && (
        <section>
          <p className="mb-3 text-muted-foreground" style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Demais profissionais
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {otherMembers.map(member => (
              <TeamCard key={member.id} member={member} stages={clientStages} projects={projects} isActive={false} isOnline={onlineUsers.has(member.id)} />
            ))}
          </div>
        </section>
      )}

      {clientTeam.length === 0 && (
        <div className="bg-card border border-border flex flex-col items-center justify-center py-20 text-center" style={{ borderRadius: 16 }}>
          <div className="h-14 w-14 flex items-center justify-center mb-4 bg-muted" style={{ borderRadius: 14 }}>
            <Briefcase className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="text-foreground" style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>
            Nenhum técnico atribuído
          </h3>
          <p className="text-muted-foreground" style={{ fontSize: 13, maxWidth: 340 }}>
            Os profissionais aparecerão aqui quando forem atribuídos às etapas dos seus projetos.
          </p>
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
  const activeProject = activeStage ? projects.find((p: any) => p.id === activeStage.projectId) : null;

  return (
    <div
      className="bg-card border border-border transition-all duration-200 hover:shadow-md group relative flex flex-col"
      style={{ borderRadius: 14, padding: '20px 20px 16px' }}
    >
      <div className="flex items-start gap-3.5 mb-3">
        <div className="relative shrink-0">
          <div
            className="flex items-center justify-center"
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: isActive ? 'rgba(16,185,129,0.08)' : 'hsl(var(--muted))',
            }}
          >
            <span
              className="font-mono-data"
              style={{
                fontSize: 16,
                fontWeight: 800,
                color: isActive ? '#10b981' : 'hsl(var(--foreground))',
              }}
            >
              {member.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
            </span>
          </div>
          {isOnline && (
            <div
              className="absolute"
              style={{
                top: -2,
                right: -2,
                width: 12,
                height: 12,
                borderRadius: '50%',
                background: '#10b981',
                border: '2.5px solid hsl(var(--card))',
              }}
            />
          )}
        </div>

        <div className="flex-1 min-w-0 pt-0.5">
          <div className="flex items-center gap-2">
            <p className="truncate text-foreground" style={{ fontSize: 15, fontWeight: 700 }}>
              {member.name}
            </p>
            {isOnline && (
              <span style={{ fontSize: 10, fontWeight: 600, color: '#10b981' }}>online</span>
            )}
          </div>
          <p className="truncate text-muted-foreground" style={{ fontSize: 13, fontWeight: 500, marginTop: 1 }}>
            {member.role}
          </p>
          {isActive && activeStage && activeProject && (
            <p className="truncate" style={{ fontSize: 12, color: '#10b981', fontWeight: 500, marginTop: 2 }}>
              {activeProject.name} · {activeStage.name}
            </p>
          )}
        </div>
      </div>

      {memberStages.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          {memberStages.slice(0, 3).map(stage => (
            <StatusBadge key={stage.id} status={stage.status} className="text-[10px]" />
          ))}
          {memberStages.length > 3 && (
            <span className="text-muted-foreground" style={{ fontSize: 11, fontWeight: 500 }}>
              +{memberStages.length - 3}
            </span>
          )}
        </div>
      )}

      <div className="mt-auto pt-3 border-t border-border">
        <a
          href={`mailto:${member.email}`}
          className="flex items-center gap-2 transition-colors group/email"
          style={{ textDecoration: 'none' }}
        >
          <div
            className="flex items-center justify-center shrink-0 transition-colors bg-muted"
            style={{ width: 32, height: 32, borderRadius: 8 }}
          >
            <Mail className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <span className="truncate text-muted-foreground" style={{ fontSize: 12 }}>
            {member.email}
          </span>
        </a>
      </div>
    </div>
  );
}

export default ClientTeam;
