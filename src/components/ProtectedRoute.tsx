import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import { ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ProtectedRouteProps {
  expectedPortal: 'client' | 'internal';
  children: React.ReactNode;
}

export default function ProtectedRoute({ expectedPortal, children }: ProtectedRouteProps) {
  const { user, portalRole } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (portalRole !== expectedPortal) {
    const correctPath = portalRole === 'client' ? '/client/projects' : '/internal/dashboard';
    const portalLabel = portalRole === 'client' ? 'Portal do Cliente' : 'Painel Interno';

    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-8">
        <div className="max-w-sm text-center space-y-6">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-amber-100 flex items-center justify-center">
            <ShieldAlert className="h-7 w-7 text-amber-600" />
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-xl font-semibold text-foreground">Área incorreta</h1>
            <p className="text-sm text-muted-foreground">
              Você está logado como <strong>{portalRole === 'client' ? 'cliente' : 'equipe interna'}</strong>. Esta área é exclusiva para{' '}
              {expectedPortal === 'internal' ? 'a equipe interna' : 'clientes'}.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Button onClick={() => window.location.href = correctPath} className="w-full">
              Ir para o {portalLabel}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
