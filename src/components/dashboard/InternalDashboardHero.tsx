import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useAuth } from '@/components/AuthProvider';
import { usePresence } from '@/hooks/usePresence';

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}

interface InternalDashboardHeroProps {
  pendingApprovalsCount: number;
  riskProjectsCount: number;
  activeProjectsCount: number;
  avgProgress: number;
}

export function InternalDashboardHero({
  pendingApprovalsCount,
  riskProjectsCount,
  activeProjectsCount,
  avgProgress,
}: InternalDashboardHeroProps) {
  const { user, profile } = useAuth();
  const onlineUsers = usePresence(user?.id);
  const onlineCount = onlineUsers.size;

  const firstName = profile?.full_name?.split(' ')[0] || 'Gestor';
  const today = format(new Date(), "EEEE, dd 'de' MMMM", { locale: ptBR });

  let subtitle: string;
  if (pendingApprovalsCount > 0) {
    subtitle = `${pendingApprovalsCount} ${pendingApprovalsCount === 1 ? 'aprovação pendente' : 'aprovações pendentes'} aguardando sua decisão.`;
  } else if (riskProjectsCount > 0) {
    subtitle = `${riskProjectsCount} ${riskProjectsCount === 1 ? 'obra em risco' : 'obras em risco'} — requer atenção imediata.`;
  } else if (activeProjectsCount > 0) {
    subtitle = `${activeProjectsCount} ${activeProjectsCount === 1 ? 'obra ativa' : 'obras ativas'} com ${Math.round(avgProgress)}% de progresso médio.`;
  } else {
    subtitle = 'Nenhuma obra ativa no momento.';
  }

  return (
    <div
      className="relative overflow-hidden bg-card border border-border"
      style={{ borderRadius: 16 }}
    >
      <div
        className="h-[1.5px]"
        style={{ background: 'linear-gradient(90deg, #0f1f3d 0%, #e8472a 100%)' }}
      />
      <div className="px-6 py-5 md:px-7 md:py-6">
        <p className="text-muted-foreground" style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 8 }}>
          {today}
        </p>
        <h1 className="text-foreground" style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.01em', lineHeight: 1.2 }}>
          {getGreeting()}, {firstName}
        </h1>
        <p className="text-muted-foreground" style={{ fontSize: 13, marginTop: 6, maxWidth: 512 }}>{subtitle}</p>

        {onlineCount > 0 && (
          <div className="flex items-center gap-2 mt-4">
            <div className="h-2 w-2 rounded-full animate-pulse" style={{ background: '#10b981' }} />
            <p className="text-muted-foreground" style={{ fontSize: 11 }}>
              <span className="text-foreground" style={{ fontWeight: 600 }}>{onlineCount}</span>{' '}
              {onlineCount === 1 ? 'profissional online' : 'profissionais online'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
