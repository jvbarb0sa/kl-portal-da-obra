import { motion } from 'framer-motion';
import { getStoreProjects, getStoreStages } from '@/stores/projectStore';
import { useTeamStore } from '@/stores/teamStore';
import { usePresence } from '@/hooks/usePresence';
import { useAuth } from '@/components/AuthProvider';
import { StatusBadge } from '@/components/StatusBadge';
import { PageHero, HeroStatChip } from '@/components/PageHero';
import { PageSkeleton } from '@/components/PageSkeleton';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useState, useMemo, useEffect } from 'react';
import { Briefcase, Mail, Search, Users } from 'lucide-react';

const container = {
  animate: { transition: { staggerChildren: 0.06 } },
};
const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.28, ease: 'easeOut' } },
};

const ClientTeam = () => {
  const { members } = useTeamStore();
  const { user } = useAuth();
  const onlineUsers = usePresence(user?.id);
  const projects = getStoreProjects();
  const stages = getStoreStages();
  const [search, setSearch] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setReady(true), 120);
    return () => clearTimeout(t);
  }, []);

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
  const onlineCount = clientTeam.filter(m => onlineUsers.has(m.id)).length;

  const { activeMembers, otherMembers } = useMemo(() => {
    const q = search.toLowerCase();
    const matchSearch = (m: any) => !search.trim() || m.name.toLowerCase().includes(q) || m.role.toLowerCase().includes(q);
    return {
      activeMembers: clientTeam.filter(m => activeLeaderIds.has(m.id)).filter(matchSearch),
      otherMembers: clientTeam.filter(m => !activeLeaderIds.has(m.id)).filter(matchSearch),
    };
  }, [clientTeam, activeLeaderIds, search]);

  if (!ready) return <PageSkeleton variant="cards" />;

  return (
    <div className="p-5 md:p-8 space-y-6">
      <motion.div {...fadeUp}>
        <PageHero title="Equipe Técnica" subtitle="Profissionais responsáveis pelas suas obras" icon={<Users />}>
          <div className="flex items-center gap-3">
            <HeroStatChip label="Profissionais" value={clientTeam.length} />
            {onlineCount > 0 && (
              <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-[6px] px-3.5 py-2">
                <div className="h-2 w-2 rounded-full animate-pulse bg-emerald-500" />
                <span className="tabular-nums text-foreground text-[13px] font-bold">
                  {onlineCount} <span className="text-muted-foreground text-[10px] font-semibold">online</span>
                </span>
              </div>
            )}
          </div>
        </PageHero>
      </motion.div>

      <motion.div variants={container} initial="initial" animate="animate" className="space-y-6">
        {/* Search */}
        {clientTeam.length > 0 && (
          <motion.div variants={fadeUp}>
            <div className="relative w-full md:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Buscar profissional…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9 h-9 text-[13px] bg-card border-border placeholder:text-muted-foreground"
              />
            </div>
          </motion.div>
        )}

        {activeMembers.length > 0 && (
          <motion.section variants={fadeUp}>
            <div className="flex items-center gap-2 mb-3">
              <div className="h-2 w-2 rounded-full animate-pulse bg-emerald-500" />
              <p className="text-[13px] font-bold uppercase tracking-[0.06em] text-emerald-500">
                Ativos na obra
              </p>
            </div>
            <motion.div variants={container} initial="initial" animate="animate" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeMembers.map(member => (
                <motion.div key={member.id} variants={fadeUp}>
                  <TeamCard member={member} stages={clientStages} projects={projects} isActive isOnline={onlineUsers.has(member.id)} />
                </motion.div>
              ))}
            </motion.div>
          </motion.section>
        )}

        {otherMembers.length > 0 && (
          <motion.section variants={fadeUp}>
            <p className="mb-3 text-muted-foreground text-[13px] font-bold uppercase tracking-[0.06em]">
              Demais profissionais
            </p>
            <motion.div variants={container} initial="initial" animate="animate" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {otherMembers.map(member => (
                <motion.div key={member.id} variants={fadeUp}>
                  <TeamCard member={member} stages={clientStages} projects={projects} isActive={false} isOnline={onlineUsers.has(member.id)} />
                </motion.div>
              ))}
            </motion.div>
          </motion.section>
        )}

        {clientTeam.length === 0 && (
          <motion.div variants={fadeUp}>
            <div className="border border-dashed border-border rounded-[6px] flex flex-col items-center justify-center py-20 text-center">
              <div className="h-14 w-14 rounded-[6px] bg-primary/5 flex items-center justify-center mb-4">
                <Briefcase className="h-7 w-7 text-primary/30" />
              </div>
              <h3 className="text-[15px] font-semibold text-foreground mb-1">
                Nenhum técnico atribuído
              </h3>
              <p className="text-[13px] text-muted-foreground max-w-[340px]">
                Os profissionais aparecerão aqui quando forem atribuídos às etapas dos seus projetos.
              </p>
            </div>
          </motion.div>
        )}

        {activeMembers.length === 0 && otherMembers.length === 0 && clientTeam.length > 0 && (
          <motion.div variants={fadeUp}>
            <div className="border border-dashed border-border rounded-[6px] flex flex-col items-center justify-center py-12 text-center">
              <Search className="h-5 w-5 text-muted-foreground/30 mb-2" />
              <p className="text-sm text-muted-foreground">Nenhum profissional corresponde à busca.</p>
            </div>
          </motion.div>
        )}
      </motion.div>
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
 <div className="bg-card border border-border transition-[border-color,background-color] duration-[120ms] ease-out hover:border-border/80 hover:bg-muted/40 active:scale-[0.985] group relative flex flex-col rounded-[6px] p-5 pb-4">
      <div className="flex items-start gap-3.5 mb-3">
        <div className="relative shrink-0">
          <div
            className={cn(
              "flex items-center justify-center w-14 h-14 rounded-[6px]",
              isActive ? "bg-emerald-500/8" : "bg-muted"
            )}
          >
            <span
              className={cn(
                "text-base font-extrabold",
                isActive ? "text-emerald-500" : "text-foreground"
              )}
            >
              {member.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
            </span>
          </div>
          {isOnline && (
            <div className="absolute -top-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-[2.5px] border-card" />
          )}
        </div>

        <div className="flex-1 min-w-0 pt-0.5">
          <div className="flex items-center gap-2">
            <p className="truncate text-foreground text-[15px] font-bold">{member.name}</p>
            {isOnline && (
              <span className="text-[10px] font-semibold text-emerald-500">online</span>
            )}
          </div>
          <p className="truncate text-muted-foreground text-[13px] font-medium mt-px">{member.role}</p>
          {isActive && activeStage && activeProject && (
            <p className="truncate text-emerald-500 text-xs font-medium mt-0.5">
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
            <span className="text-muted-foreground text-[11px] font-medium">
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
          <div className="flex items-center justify-center shrink-0 transition-colors bg-muted w-8 h-8 rounded-[6px]">
            <Mail className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <span className="truncate text-muted-foreground text-[12px]">
            {member.email}
          </span>
        </a>
      </div>
    </div>
  );
}

export default ClientTeam;
