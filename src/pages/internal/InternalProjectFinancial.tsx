import { useParams, Link } from 'react-router-dom';
import { useProjectStore, getProjectStages } from '@/stores/projectStore';
import { getClient } from '@/stores/clientStore';
import { useInstallments, usePayments, useAddInstallment, useDeleteInstallment, useAddPayment, useUpdateInstallment } from '@/hooks/useProjectFinancial';
import { getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { FinancialSummary } from '@/components/financial/FinancialSummary';
import { InstallmentsTable } from '@/components/financial/InstallmentsTable';
import { PaymentTimeline } from '@/components/financial/PaymentTimeline';
import { ReceivablesChart } from '@/components/financial/ReceivablesChart';
import { RiskScoreCard } from '@/components/financial/RiskScoreCard';
import { PageHero } from '@/components/PageHero';
import { ArrowLeft, Wallet } from 'lucide-react';

const InternalProjectFinancial = () => {
  const { id } = useParams<{ id: string }>();
  const { projects } = useProjectStore();
  const project = projects.find(p => p.id === id);

  const { data: installments = [], isLoading: loadingInst } = useInstallments(id || '');
  const { data: payments = [], isLoading: loadingPay } = usePayments(id || '');
  const addInstallment = useAddInstallment();
  const deleteInstallment = useDeleteInstallment();
  const updateInstallment = useUpdateInstallment();
  const addPayment = useAddPayment();

  if (!project) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        <p>Projeto não encontrado.</p>
        <Link to="/internal/projects" className="text-primary hover:underline text-sm mt-2 inline-block">
          ← Voltar aos projetos
        </Link>
      </div>
    );
  }

  const client = getClient(project.clientId);
  const isLoading = loadingInst || loadingPay;
  const projectProgress = getProjectProgressWithChecklist(project.id);

  return (
    <div className="p-5 md:p-7 space-y-6">
      <div className="flex items-center gap-3 mb-1">
        <Link to={`/internal/projects/${id}`} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> {project.name}
        </Link>
      </div>

      <PageHero
        title="Financeiro da Obra"
        subtitle={`${project.name} • ${client?.company || 'Cliente'}`}
      />

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="panel p-5 animate-pulse">
              <div className="h-4 bg-muted rounded w-1/3 mb-3" />
              <div className="h-8 bg-muted rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <>
          <FinancialSummary
            installments={installments}
            payments={payments}
            budget={project.budget}
          />

          <RiskScoreCard
            installments={installments}
            payments={payments}
            projectProgress={projectProgress}
          />

          <InstallmentsTable
            installments={installments}
            payments={payments}
            projectId={project.id}
            budget={project.budget}
            onAddInstallment={(data) => addInstallment.mutate(data)}
            onDeleteInstallment={(data) => deleteInstallment.mutate(data)}
            onAddPayment={(data) => addPayment.mutate(data)}
            onUpdateInstallment={(data) => updateInstallment.mutate(data)}
            isAdding={addInstallment.isPending}
            isUpdating={updateInstallment.isPending}
           />

          <ReceivablesChart
            installments={installments}
            payments={payments}
          />

          <PaymentTimeline
            payments={payments}
            installments={installments}
          />
        </>
      )}
    </div>
  );
};

export default InternalProjectFinancial;
