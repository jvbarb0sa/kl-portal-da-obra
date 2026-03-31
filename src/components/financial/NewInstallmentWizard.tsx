import { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import {
  CalendarIcon, ChevronRight, ChevronLeft, Check, CreditCard,
  Ban, FileText, Zap, ArrowRight, Percent, AlertTriangle, Info
} from 'lucide-react';
import type { Installment } from '@/hooks/useProjectFinancial';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingInstallments: Installment[];
  projectId: string;
  budget: number;
  onAdd: (data: any) => void;
  isAdding: boolean;
}

type Step = 'template' | 'details' | 'rules' | 'review';

const TEMPLATES = [
  {
    id: 'custom',
    label: 'Personalizada',
    description: 'Definir valores manualmente',
  },
  {
    id: 'entrada',
    label: 'Entrada',
    description: 'Pagamento inicial do contrato',
    defaults: { description: 'Entrada', blocks_production: true },
  },
  {
    id: 'intermediaria',
    label: 'Intermediária',
    description: 'Parcela durante a execução',
    defaults: { description: 'Parcela intermediária' },
  },
  {
    id: 'final',
    label: 'Parcela Final',
    description: 'Pagamento na entrega da obra',
    defaults: { description: 'Parcela final', blocks_delivery: true },
  },
];

const STEPS: { key: Step; label: string }[] = [
  { key: 'template', label: 'Tipo' },
  { key: 'details', label: 'Valor e vencimento' },
  { key: 'rules', label: 'Regras' },
  { key: 'review', label: 'Revisão' },
];

export function NewInstallmentWizard({ open, onOpenChange, existingInstallments, projectId, budget, onAdd, isAdding }: Props) {
  const [step, setStep] = useState<Step>('template');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [form, setForm] = useState({
    description: '',
    amount: '',
    due_date: undefined as Date | undefined,
    blocks_production: false,
    blocks_delivery: false,
    notes: '',
  });

  const totalExisting = useMemo(
    () => existingInstallments.reduce((s, i) => s + Number(i.amount), 0),
    [existingInstallments]
  );

  const currentAmount = parseFloat(form.amount) || 0;
  const totalAfter = totalExisting + currentAmount;
  const pctOfBudget = budget > 0 ? (currentAmount / budget) * 100 : 0;
  const remaining = budget - totalExisting;
  const overBudget = totalAfter > budget && budget > 0;

  const stepIndex = STEPS.findIndex(s => s.key === step);

  const templateLabel = useMemo(() => {
    const tmpl = TEMPLATES.find(t => t.id === selectedTemplate);
    return tmpl?.label || 'Parcela';
  }, [selectedTemplate]);

  const resetAndClose = () => {
    setStep('template');
    setSelectedTemplate(null);
    setForm({ description: '', amount: '', due_date: undefined, blocks_production: false, blocks_delivery: false, notes: '' });
    onOpenChange(false);
  };

  const selectTemplate = (id: string) => {
    setSelectedTemplate(id);
    const tmpl = TEMPLATES.find(t => t.id === id);
    if (tmpl && 'defaults' in tmpl && tmpl.defaults) {
      setForm(prev => ({
        ...prev,
        description: tmpl.defaults!.description || prev.description,
        blocks_production: tmpl.defaults!.blocks_production || false,
        blocks_delivery: tmpl.defaults!.blocks_delivery || false,
      }));
    }
    setStep('details');
  };

  const canAdvanceDetails = form.description && form.amount && form.due_date;

  const handleSubmit = () => {
    if (!form.description || !form.amount || !form.due_date) return;
    onAdd({
      project_id: projectId,
      description: form.description,
      amount: parseFloat(form.amount),
      due_date: format(form.due_date, 'yyyy-MM-dd'),
      status: 'pending',
      order: existingInstallments.length,
      blocks_production: form.blocks_production,
      blocks_delivery: form.blocks_delivery,
      notes: form.notes || null,
    });
    resetAndClose();
  };

  return (
    <Dialog open={open} onOpenChange={v => { if (!v) resetAndClose(); }}>
      <DialogContent className="max-w-lg p-0 gap-0 overflow-hidden">
        {/* Progress bar + step label */}
        <div className="px-6 pt-5 pb-4">
          <div className="h-1 w-full bg-secondary rounded-full overflow-hidden mb-3">
            <div
              className="h-full bg-primary rounded-full transition-all duration-300"
              style={{ width: `${((stepIndex + 1) / STEPS.length) * 100}%` }}
            />
          </div>
          <DialogHeader className="p-0">
            <DialogTitle className="text-[11px] font-medium text-muted-foreground uppercase tracking-widest">
              Passo {stepIndex + 1} de {STEPS.length} · {STEPS[stepIndex].label}
            </DialogTitle>
          </DialogHeader>
        </div>

        <div className="border-t border-border" />

        {/* Step: Template */}
        {step === 'template' && (
          <div className="px-6 py-5 space-y-4">
            <div>
              <h3 className="text-[15px] font-semibold text-foreground">Qual tipo de parcela?</h3>
              <p className="text-[12px] text-muted-foreground mt-0.5">Escolha um modelo ou crie do zero</p>
            </div>

            <div className="space-y-1.5">
              {TEMPLATES.map(t => (
                <button
                  key={t.id}
                  onClick={() => selectTemplate(t.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3.5 py-3 rounded-lg text-left transition-all",
                    "border hover:bg-accent/50",
                    selectedTemplate === t.id
                      ? "border-primary bg-primary/5"
                      : "border-transparent hover:border-border"
                  )}
                >
                  <div className={cn(
                    "h-4 w-4 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors",
                    selectedTemplate === t.id
                      ? "border-primary bg-primary"
                      : "border-muted-foreground/30"
                  )}>
                    {selectedTemplate === t.id && (
                      <div className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-foreground">{t.label}</p>
                    <p className="text-[11px] text-muted-foreground">{t.description}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step: Details */}
        {step === 'details' && (
          <div className="px-6 py-5 space-y-5">
            {/* Header — parcel type name + step purpose */}
            <div>
              <h3 className="text-[15px] font-semibold text-foreground">{templateLabel}</h3>
              <p className="text-[12px] text-muted-foreground mt-0.5">Defina o valor e vencimento desta parcela</p>
            </div>

            {/* Context block — contract status */}
            {budget > 0 && (
              <div className="p-3 rounded-lg border border-border bg-muted/30">
                <div className="flex items-baseline justify-between">
                  <span className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">Contrato</span>
                  <span className="text-[11px] font-mono text-muted-foreground">
                    {formatCurrency(budget)}
                  </span>
                </div>
                <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      totalExisting >= budget ? "bg-emerald-500" : "bg-primary"
                    )}
                    style={{ width: `${Math.min((totalExisting / budget) * 100, 100)}%` }}
                  />
                </div>
                <div className="flex items-center justify-between mt-1.5 text-[10px] text-muted-foreground">
                  <span>
                    {formatCurrency(totalExisting)} alocado
                    {existingInstallments.length > 0 && ` · ${existingInstallments.length} parcela${existingInstallments.length !== 1 ? 's' : ''}`}
                  </span>
                  {remaining > 0 && (
                    <span className="font-semibold text-foreground font-mono">{formatCurrency(remaining)} disponível</span>
                  )}
                </div>
              </div>
            )}

            {/* PRIMARY: Value input */}
            <div>
              <Label className="text-[12px] font-semibold">Valor da parcela *</Label>
              <div className="relative mt-1.5">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-muted-foreground font-medium">R$</span>
                <Input
                  type="number"
                  value={form.amount}
                  onChange={e => setForm({ ...form, amount: e.target.value })}
                  placeholder="0,00"
                  className="h-11 text-[15px] font-semibold pl-10 pr-20 font-mono"
                  autoFocus
                />
                {budget > 0 && currentAmount > 0 && (
                  <span className={cn(
                    "absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono font-semibold",
                    overBudget ? "text-destructive" : "text-muted-foreground"
                  )}>
                    {pctOfBudget.toFixed(1)}% do contrato
                  </span>
                )}
              </div>

              {/* Quick fill actions */}
              {budget > 0 && remaining > 0 && (
                <div className="flex items-center gap-1.5 mt-2.5">
                  <span className="text-[10px] text-muted-foreground font-medium">Preencher rapidamente:</span>
                  {[10, 20, 30, 50].map(pct => {
                    const val = Math.round((budget * pct) / 100);
                    if (val > remaining + 1) return null;
                    const isActive = form.amount === String(val);
                    return (
                      <button
                        key={pct}
                        onClick={() => setForm({ ...form, amount: String(val) })}
                        className={cn(
                          "text-[10px] px-2.5 py-1 rounded-md border transition-colors font-medium",
                          isActive
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-muted/50 hover:bg-accent hover:border-border text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {pct}%
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setForm({ ...form, amount: String(Math.round(remaining)) })}
                    className={cn(
                      "text-[10px] px-2.5 py-1 rounded-md border transition-colors font-medium",
                      form.amount === String(Math.round(remaining))
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-muted/50 hover:bg-accent hover:border-border text-muted-foreground hover:text-foreground"
                    )}
                  >
                    Restante
                  </button>
                </div>
              )}

              {/* Running total feedback */}
              {budget > 0 && currentAmount > 0 && (
                <div className="mt-3 p-2.5 rounded-lg bg-muted/30 border border-border">
                  <div className="flex items-center justify-between text-[10px] mb-1">
                    <span className="text-muted-foreground">Total com esta parcela</span>
                    <span className={cn("font-mono font-semibold", overBudget ? "text-destructive" : "text-foreground")}>
                      {formatCurrency(totalAfter)} / {formatCurrency(budget)}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden flex">
                    <div
                      className="h-full bg-primary/60 transition-all"
                      style={{ width: `${Math.min((totalExisting / budget) * 100, 100)}%` }}
                    />
                    <div
                      className={cn(
                        "h-full transition-all",
                        overBudget ? "bg-destructive" : "bg-primary"
                      )}
                      style={{ width: `${Math.min(pctOfBudget, 100 - Math.min((totalExisting / budget) * 100, 100))}%` }}
                    />
                  </div>
                  {overBudget && (
                    <p className="text-[10px] text-destructive mt-1 flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3" />
                      Ultrapassa o orçamento em {formatCurrency(totalAfter - budget)}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Due date */}
            <div>
              <Label className="text-[12px]">Vencimento *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal h-9 text-[13px] mt-1",
                      !form.due_date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="h-3.5 w-3.5 mr-2" />
                    {form.due_date ? format(form.due_date, "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : 'Selecionar data'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={form.due_date}
                    onSelect={(d) => setForm({ ...form, due_date: d })}
                    disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                    initialFocus
                    className="p-3 pointer-events-auto"
                    locale={ptBR}
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Supporting: Description */}
            <div>
              <Label className="text-[11px] text-muted-foreground">Descrição</Label>
              <Input
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                placeholder="Ex: 1ª parcela — Início de obra"
                className="h-8 text-[12px] mt-1"
              />
            </div>

            {/* Supporting: Notes */}
            <div>
              <Label className="text-[11px] text-muted-foreground">Observações</Label>
              <Textarea
                value={form.notes}
                onChange={e => setForm({ ...form, notes: e.target.value })}
                placeholder="Condições especiais, referência de contrato..."
                className="text-[12px] min-h-[48px] mt-1"
              />
            </div>
          </div>
        )}

        {/* Step: Rules */}
        {step === 'rules' && (
          <div className="px-6 py-5 space-y-5">
            <div>
              <h3 className="text-[15px] font-semibold text-foreground">Regras operacionais</h3>
              <p className="text-[12px] text-muted-foreground mt-0.5">Defina se o atraso nesta parcela deve impactar a operação</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Ban className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    <span className="text-[13px] font-medium text-foreground">Bloqueia produção</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5 ml-6">
                    Se não paga, a produção da obra será considerada bloqueada.
                  </p>
                </div>
                <Switch
                  checked={form.blocks_production}
                  onCheckedChange={v => setForm({ ...form, blocks_production: v })}
                />
              </div>

              <div className="border-t border-border" />

              <div className="flex items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Ban className="h-4 w-4 text-red-600 dark:text-red-400" />
                    <span className="text-[13px] font-medium text-foreground">Bloqueia entrega</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground mt-0.5 ml-6">
                    Se não paga, a entrega final da obra será impedida.
                  </p>
                </div>
                <Switch
                  checked={form.blocks_delivery}
                  onCheckedChange={v => setForm({ ...form, blocks_delivery: v })}
                />
              </div>
            </div>

            {!form.blocks_production && !form.blocks_delivery && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/40 border border-border">
                <Info className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Sem regras de bloqueio, esta parcela não impacta a operação se ficar em atraso.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Step: Review */}
        {step === 'review' && (
          <div className="px-6 py-5 space-y-4">
            <div>
              <h3 className="text-[15px] font-semibold text-foreground">Revisar e confirmar</h3>
              <p className="text-[12px] text-muted-foreground mt-0.5">Confira os dados antes de salvar</p>
            </div>

            <div className="rounded-xl border border-border overflow-hidden">
              <div className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">Descrição</span>
                  <span className="text-[12px] font-medium text-foreground">{form.description}</span>
                </div>
                <div className="border-t border-border/50" />
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">Valor</span>
                  <div className="text-right">
                    <span className="text-[14px] font-bold text-foreground font-mono">{formatCurrency(currentAmount)}</span>
                    {budget > 0 && (
                      <span className="text-[10px] text-muted-foreground ml-1.5">({pctOfBudget.toFixed(1)}%)</span>
                    )}
                  </div>
                </div>
                <div className="border-t border-border/50" />
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">Vencimento</span>
                  <span className="text-[12px] font-medium text-foreground">
                    {form.due_date ? format(form.due_date, "dd/MM/yyyy") : '—'}
                  </span>
                </div>
                <div className="border-t border-border/50" />
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-muted-foreground">Nº da parcela</span>
                  <span className="text-[12px] font-medium text-foreground font-mono">#{existingInstallments.length + 1}</span>
                </div>
                {form.notes && (
                  <>
                    <div className="border-t border-border/50" />
                    <div className="flex items-start justify-between gap-4">
                      <span className="text-[11px] text-muted-foreground shrink-0">Observações</span>
                      <span className="text-[11px] text-foreground text-right">{form.notes}</span>
                    </div>
                  </>
                )}
              </div>

              {(form.blocks_production || form.blocks_delivery) && (
                <div className="px-4 py-2.5 bg-muted/30 border-t border-border flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] text-muted-foreground">Regras:</span>
                  {form.blocks_production && (
                    <Badge variant="outline" className="text-[10px] gap-1 bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-800/50">
                      <Ban className="h-3 w-3" /> Bloqueia produção
                    </Badge>
                  )}
                  {form.blocks_delivery && (
                    <Badge variant="outline" className="text-[10px] gap-1 bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-800/50">
                      <Ban className="h-3 w-3" /> Bloqueia entrega
                    </Badge>
                  )}
                </div>
              )}
            </div>

            {overBudget && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                <AlertTriangle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
                <p className="text-[11px] text-destructive font-medium">
                  O total de parcelas ({formatCurrency(totalAfter)}) ultrapassa o orçamento do projeto ({formatCurrency(budget)}).
                </p>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="border-t border-border px-6 py-3 flex items-center justify-between">
          <div>
            {step === 'template' ? (
              <button
                onClick={resetAndClose}
                className="text-[12px] text-muted-foreground hover:text-foreground transition-colors"
              >
                Cancelar
              </button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                className="text-[12px] gap-1"
                onClick={() => {
                  const prev = STEPS[stepIndex - 1];
                  if (prev) setStep(prev.key);
                }}
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Voltar
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            {step !== 'template' && step !== 'review' && (
              <button
                onClick={resetAndClose}
                className="text-[12px] text-muted-foreground hover:text-foreground transition-colors mr-1"
              >
                Cancelar
              </button>
            )}
            {step === 'review' ? (
              <Button size="sm" className="text-[12px] gap-1" onClick={handleSubmit} disabled={isAdding}>
                <CreditCard className="h-3.5 w-3.5" />
                {isAdding ? 'Salvando...' : 'Criar parcela'}
              </Button>
            ) : step !== 'template' ? (
              <Button
                size="sm"
                className="text-[12px] gap-1"
                onClick={() => {
                  const next = STEPS[stepIndex + 1];
                  if (next) setStep(next.key);
                }}
                disabled={step === 'details' && !canAdvanceDetails}
              >
                Próximo <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            ) : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
