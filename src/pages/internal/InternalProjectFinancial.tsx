import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProjectStore } from '@/stores/projectStore';
import { getClient } from '@/stores/clientStore';
import { useInstallments, usePayments, useAddInstallment, useDeleteInstallment, useAddPayment, useUpdateInstallment } from '@/hooks/useProjectFinancial';
import { getProjectProgressWithChecklist } from '@/stores/checklistStore';
import { FinancialHero } from '@/components/financial/FinancialHero';
import { InstallmentsTable } from '@/components/financial/InstallmentsTable';
import { PaymentTimeline } from '@/components/financial/PaymentTimeline';
import { ReceivablesChart } from '@/components/financial/ReceivablesChart';
import { ArrowLeft, CreditCard, Upload, FileSpreadsheet, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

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

  // Wizard open state lifted here so FinancialHero CTAs can trigger them
  const [addOpen, setAddOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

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
    <div className="p-5 md:p-7 space-y-5">
      {/* Breadcrumb */}
      <div className="flex items-center gap-3">
        <Link to={`/internal/projects/${id}`} className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> {project.name}
        </Link>
        <span className="text-[11px] text-muted-foreground/50">•</span>
        <span className="text-[11px] text-muted-foreground">{client?.company || 'Cliente'}</span>
      </div>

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
          {/* Financial Hero — replaces PageHero + FinancialSummary + RiskScoreCard */}
          <FinancialHero
            installments={installments}
            payments={payments}
            budget={project.budget}
            projectProgress={projectProgress}
            onAddClick={() => setAddOpen(true)}
            onImportClick={() => setImportOpen(true)}
          />

          {/* Empty state when no installments */}
          {installments.length === 0 ? (
            <div className="panel px-6 py-12 text-center space-y-4">
              <CreditCard className="h-10 w-10 text-muted-foreground/25 mx-auto" />
              <div>
                <p className="text-[14px] font-semibold text-foreground">Configure o financeiro deste projeto</p>
                <p className="text-[12px] text-muted-foreground mt-1 max-w-md mx-auto">
                  Adicione as parcelas do contrato para acompanhar recebimentos, vencimentos e regras operacionais.
                </p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <Button size="sm" className="h-9 text-[12px] gap-1.5" onClick={() => setAddOpen(true)}>
                  <Plus className="h-3.5 w-3.5" /> Criar parcela
                </Button>
                <Button size="sm" variant="outline" className="h-9 text-[12px] gap-1.5" onClick={() => setImportOpen(true)}>
                  <FileSpreadsheet className="h-3.5 w-3.5" /> Importar planilha
                </Button>
              </div>
            </div>
          ) : (
            <>
              {/* Installments Table */}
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
                externalAddOpen={addOpen}
                onExternalAddOpenChange={setAddOpen}
                externalImportOpen={importOpen}
                onExternalImportOpenChange={setImportOpen}
              />

              {/* Chart + Timeline: 2-column on desktop */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
                <div className="lg:col-span-3">
                  <ReceivablesChart installments={installments} payments={payments} />
                </div>
                <div className="lg:col-span-2">
                  <PaymentTimeline payments={payments} installments={installments} />
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default InternalProjectFinancial;
