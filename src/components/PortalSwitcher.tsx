import { useNavigate } from 'react-router-dom';
import { ArrowLeftRight } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';

export default function PortalSwitcher({ collapsed = false }: { collapsed?: boolean }) {
  const { portalRoles, activePortal, setActivePortal } = useAuth();
  const navigate = useNavigate();

  if (portalRoles.length <= 1) return null;

  const targetPortal = activePortal === 'internal' ? 'client' : 'internal';
  const label = targetPortal === 'client' ? 'Portal do Cliente' : 'Equipe Interna';
  const targetRoute = targetPortal === 'client' ? '/client/projects' : '/internal/dashboard';

  const handleSwitch = () => {
    setActivePortal(targetPortal);
    navigate(targetRoute);
  };

  return (
    <button
      onClick={handleSwitch}
      className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/60 transition-colors duration-150"
    >
      <ArrowLeftRight className="h-[18px] w-[18px]" />
      {!collapsed && <span>Ir para {label}</span>}
    </button>
  );
}
