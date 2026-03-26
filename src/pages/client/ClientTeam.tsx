import { getStoreProjects, getStoreStages } from '@/stores/projectStore';
import { useTeamStore } from '@/stores/teamStore';
import { usePresence } from '@/hooks/usePresence';
import { useAuth } from '@/components/AuthProvider';
import { StatusBadge } from '@/components/StatusBadge';
import { PageHero } from '@/components/PageHero';
import { Mail, Briefcase, Users } from 'lucide-react';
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
    <div className="p-5 md:p-8 max-w-[1100px] space-y-6">
      {/* Hero */}
      <div
        className="relative overflow-hidden bg-card border border-border"
        style={{ borderRadius: 16 }}
      >
        <div className="h-1.5" style={{ background: 'linear-gradient(90deg, #0f1f3d 0%, #e8472a 100%)' }} />
        <div className="px-6 py-5 flex items-center justify-between">
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: '#0d1829', letterSpacing: '-0.01em' }}>
              Equipe Técnica
            </h1>
            <p style={{ fontSize: 13, color: '#718096', marginTop: 2 }}>
              Profissionais responsáveis pelas suas obras
            </p>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Users className="h-3.5 w-3.5" style={{ color: '#a0aec0' }} />
              <span style={{ fontSize: 12, color: '#718096' }}>
                <span style={{ fontWeight: 700, color: '#0d1829' }} className="tabular-nums">{clientTeam.length}</span> profissionais
              </span>
            </div>
            {onlineCount > 0 && (
              <>
                <div className="w-px h-5" style={{ background: '#e2e8f0' }} />
                <div className="flex items-center gap-1.5">
                  <div className="h-2 w-2 rounded-full animate-pulse" style={{ background: '#10b981' }} />
                  <span style={{ fontSize: 12, color: '#718096' }}>
                    <span style={{ fontWeight: 700, color: '#0d1829' }} className="tabular-nums">{onlineCount}</span> online
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Active now */}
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
        </section>
      )}

      {/* Others — Support */}
      {otherMembers.length > 0 && (
        <section>
          <p className="mb-3" style={{ fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#a0aec0' }}>
            Demais profissionais
          </p>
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
        </section>
      )}

      {/* Empty */}
      {clientTeam.length === 0 && (
        <div
          className="bg-card border border-border flex flex-col items-center justify-center py-20 text-center"
          style={{ borderRadius: 16 }}
        >
          <div
            className="h-14 w-14 flex items-center justify-center mb-4"
            style={{ borderRadius: 14, background: '#f1f5f9' }}
          >
            <Briefcase className="h-6 w-6" style={{ color: '#a0aec0' }} />
          </div>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0d1829', marginBottom: 4 }}>
            Nenhum técnico atribuído
          </h3>
          <p style={{ fontSize: 13, color: '#a0aec0', maxWidth: 340 }}>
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
      {/* Top row: avatar + info */}
      <div className="flex items-start gap-3.5 mb-3">
        {/* Avatar */}
        <div className="relative shrink-0">
          <div
            className="flex items-center justify-center"
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: isActive ? 'rgba(16,185,129,0.08)' : 'rgba(15,31,61,0.06)',
            }}
          >
            <span
              className="font-mono-data"
              style={{
                fontSize: 16,
                fontWeight: 800,
                color: isActive ? '#10b981' : '#0f1f3d',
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
                border: '2.5px solid white',
              }}
            />
          )}
        </div>

        {/* Name + role */}
        <div className="flex-1 min-w-0 pt-0.5">
          <div className="flex items-center gap-2">
            <p className="truncate" style={{ fontSize: 15, fontWeight: 700, color: '#0d1829' }}>
              {member.name}
            </p>
            {isOnline && (
              <span style={{ fontSize: 10, fontWeight: 600, color: '#10b981' }}>online</span>
            )}
          </div>
          <p className="truncate" style={{ fontSize: 13, fontWeight: 500, color: '#4a5568', marginTop: 1 }}>
            {member.role}
          </p>
          {isActive && activeStage && activeProject && (
            <p className="truncate" style={{ fontSize: 12, color: '#10b981', fontWeight: 500, marginTop: 2 }}>
              {activeProject.name} · {activeStage.name}
            </p>
          )}
        </div>
      </div>

      {/* Stage badges */}
      {memberStages.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          {memberStages.slice(0, 3).map(stage => (
            <StatusBadge key={stage.id} status={stage.status} className="text-[10px]" />
          ))}
          {memberStages.length > 3 && (
            <span style={{ fontSize: 11, color: '#a0aec0', fontWeight: 500 }}>
              +{memberStages.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Divider + email */}
      <div className="mt-auto pt-3" style={{ borderTop: '1px solid #f1f5f9' }}>
        <a
          href={`mailto:${member.email}`}
          className="flex items-center gap-2 transition-colors group/email"
          style={{ textDecoration: 'none' }}
        >
          <div
            className="flex items-center justify-center shrink-0 transition-colors"
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: '#f8fafc',
            }}
          >
            <Mail className="h-3.5 w-3.5" style={{ color: '#a0aec0' }} />
          </div>
          <span className="truncate" style={{ fontSize: 12, color: '#a0aec0' }}>
            {member.email}
          </span>
        </a>
      </div>
    </div>
  );
}

export default ClientTeam;
